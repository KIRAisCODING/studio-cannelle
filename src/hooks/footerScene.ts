/**
 * The footer's moving parts: a red-to-black field drawn by a small shader, whose black is drawn
 * up toward the pointer, a white copy of the wordmark that shows only where that black lies
 * behind the letters, and a horse galloping in a loop.
 */

const FRAMES = 125;
const FPS = 24;
const frameUrl = (i: number) => `/assets/horse-red/${String(i).padStart(3, '0')}.webp`;

const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

/* The field's shape is worked out once a frame in script, column by column, and shared by the
   shader and the wordmark, so the two can never drift apart. y runs from 0 at the top to 1. */
const COLUMNS = 96;
const LOW = -1.5;
const SPAN = 3.5;

/* Each texel holds the height of the middle of the fade (16 bits) and its half-width. */
const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform sampler2D uShape;

vec2 column(float i) {
  vec4 c = texture2D(uShape, vec2((i + 0.5) / ${COLUMNS}.0, 0.5));
  return vec2((c.r * 65280.0 + c.g * 255.0) / 65535.0 * ${SPAN.toFixed(1)} + (${LOW.toFixed(1)}), c.b);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uSize.x, 1.0 - gl_FragCoord.y / uSize.y);
  float at = clamp(uv.x * ${COLUMNS}.0 - 0.5, 0.0, ${COLUMNS - 1}.0);
  vec2 shape = mix(column(floor(at)), column(min(floor(at) + 1.0, ${COLUMNS - 1}.0)), fract(at));
  float t = smoothstep(shape.x - shape.y, shape.x + shape.y, uv.y);

  vec3 colour = mix(vec3(216.0, 33.0, 19.0) / 255.0, vec3(0.0), t);
  /* A trace of noise, so the long fade never bands. */
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  colour += grain / 255.0 * step(0.002, colour.r) * step(colour.r, 0.845);
  gl_FragColor = vec4(colour, 1.0);
}
`;

const smooth = (a: number, b: number, v: number) => {
  const k = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/* The height of the middle of the fade at rest: black below it, red above. */
const edge = (x: number, reveal: number, time: number) => {
  const r = smooth(0, 1, reveal);
  return (
    -0.55 + 1.04 * r +
    0.024 * Math.sin(x * 5.2 + time * 0.34 + reveal * 3) +
    0.017 * Math.sin(x * 9.3 - time * 0.27) +
    0.03 * Math.sin(x * 2.3 + time * 0.17 + reveal * 4) +
    /* While arriving, the red pours down furthest in the middle. */
    (1 - r) * r * 1.3 * Math.exp(-(((x - 0.5) / 0.27) ** 2))
  );
};

/* Where along the fade the wordmark starts to turn white, and where it is fully white. */
const WHITE_FROM = 0.68;
const WHITE_TO = 0.86;
/* The motto is small and thin, so it turns sooner and faster: a half-grey would be lost. */
const MOTTO_FROM = 0.46;
const MOTTO_TO = 0.56;
/* Width of each slice of the mask, in pixels: narrow enough that no steps show. */
const STRIP = 7;

export function createFooterScene(reduce: boolean) {
  const root = document.querySelector<HTMLElement>('#foot');
  const canvas = document.querySelector<HTMLCanvasElement>('#footGl');
  const horse = document.querySelector<HTMLCanvasElement>('#footHorse')?.getContext('2d');
  const gl = canvas?.getContext('webgl', { antialias: false, alpha: false });

  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  if (gl && canvas) {
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(program, 'p');
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [key, value] of [
        [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
        [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, key, value);
      uniforms = Object.fromEntries(
        ['uSize', 'uShape'].map((n) => [n, gl.getUniformLocation(program, n)])
      );
    } else canvas.style.display = 'none'; // the stylesheet's plain gradient shows instead
  } else if (canvas) canvas.style.display = 'none';

  /* The pointer, followed loosely so the field moves like something with weight. */
  const aim = { x: 0.5, y: 0.2, on: 0 };
  const mouse = { x: 0.5, y: 0.2, on: 0 };
  const point = (x: number, y: number) => {
    aim.x = x / window.innerWidth;
    aim.y = y / window.innerHeight;
    aim.on = 1;
  };
  const onMove = (e: PointerEvent) => point(e.clientX, e.clientY);
  const onTouch = (e: TouchEvent) => e.touches[0] && point(e.touches[0].clientX, e.touches[0].clientY);
  const release = () => (aim.on = 0);
  if (!reduce) {
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchend', release, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);
  }

  const frames: HTMLImageElement[] = [];
  let loading = false;
  const load = () => {
    if (loading) return;
    loading = true;
    for (let i = 0; i < (reduce ? 1 : FRAMES); i++) {
      const img = new Image();
      img.src = frameUrl(i);
      frames[i] = img;
    }
  };

  let clock = 0;
  let drawn = -1;

  const middle = new Float32Array(COLUMNS);
  const half = new Float32Array(COLUMNS);
  const texels = new Uint8Array(COLUMNS * 4);

  /* The wordmark, and its white twin laid exactly over it. */
  const name = document.querySelector<HTMLElement>('#brand .nm:not(.nmWhite)');
  const white = document.querySelector<HTMLElement>('#brand .nmWhite');

  /* The motto and its white twin. The scroll timeline moves the original; the twin copies it. */
  const motto = document.querySelector<HTMLElement>('#tag');
  const whiteMotto = document.querySelector<HTMLElement>('#tagWhite');

  /* Show an element only where the black of the field lies behind it. */
  const mask = (white: HTMLElement, from_ = WHITE_FROM, to_ = WHITE_TO) => {
    const box = white.getBoundingClientRect();
    const scale = box.width / white.offsetWidth || 1;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const images: string[] = [];
    const sizes: string[] = [];
    const places: string[] = [];
    const count = Math.ceil(W / STRIP);
    const height = white.offsetHeight;
    /* Where the fade reaches k of the way, at a point across the screen, in the name's own pixels.
       Read between the field's samples, so the edge runs smoothly. */
    const level = (screenX: number, k: number) => {
      const p = Math.max(0, Math.min(COLUMNS - 1.001, (screenX / W) * COLUMNS - 0.5));
      const j = Math.floor(p);
      const mid = middle[j] + (middle[j + 1] - middle[j]) * (p - j);
      const wide = half[j] + (half[j + 1] - half[j]) * (p - j);
      return ((mid - wide + 2 * wide * k) * H - box.top) / scale;
    };
    for (let s = 0; s < count; s++) {
      const from = Math.round((s * STRIP - box.left) / scale);
      const to = Math.round(((s + 1) * STRIP - box.left) / scale);
      if (to <= 0 || from >= white.offsetWidth) continue;
      /* Each slice leans with the edge, so neighbours meet without a step. */
      const left = level(s * STRIP, from_);
      const right = level((s + 1) * STRIP, from_);
      const slope = (right - left) / (to - from);
      const lean = Math.hypot(1, slope);
      const angle = Math.atan2(-slope, -1);
      const length = Math.abs((to - from) * Math.sin(angle)) + Math.abs(height * Math.cos(angle));
      const stop = (y: number) => (length / 2 + (y - height / 2) / lean).toFixed(1);
      const centre = (s + 0.5) * STRIP;
      images.push(
        `linear-gradient(${angle.toFixed(4)}rad,transparent ${stop(level(centre, from_))}px,#000 ${stop(level(centre, to_))}px)`
      );
      sizes.push(`${to - from}px 100%`);
      places.push(`${from}px 0`);
    }
    const style = white.style as CSSStyleDeclaration & Record<string, string>;
    for (const prefix of ['mask', 'webkitMask']) {
      style[`${prefix}Image`] = images.join();
      style[`${prefix}Size`] = sizes.join();
      style[`${prefix}Position`] = places.join();
      style[`${prefix}Repeat`] = 'no-repeat';
    }
  };

  const tint = (reveal: number) => {
    if (white && name) {
      white.style.display = 'flex';
      white.style.fontSize = name.style.fontSize;
      white.style.left = `${name.offsetLeft}px`;
      white.style.top = `${name.offsetTop}px`;
      /* Before the red has started there is nothing to see it against. */
      white.style.opacity = String(smooth(0, 0.08, reveal));
      mask(white);
    }
    if (whiteMotto && motto) {
      whiteMotto.style.cssText = motto.style.cssText;
      whiteMotto.style.display = 'flex';
      whiteMotto.style.color = '#fff';
      Array.from(whiteMotto.children).forEach((word, i) => {
        (word as HTMLElement).style.cssText = (motto.children[i] as HTMLElement).style.cssText;
      });
      mask(whiteMotto, MOTTO_FROM, MOTTO_TO);
    }
  };

  return {
    /** `reveal` (0–1) comes from the scroll; the horse and the drift run on their own time. */
    update(reveal: number, delta: number) {
      if (!root || root.style.visibility !== 'visible') {
        if (white) white.style.display = 'none';
        if (whiteMotto) whiteMotto.style.display = 'none';
        return;
      }
      if (!reduce) clock += delta / 1000;

      const i = Math.floor(clock * FPS) % FRAMES;
      const img = frames[i];
      if (horse && i !== drawn && img?.complete && img.naturalWidth) {
        horse.clearRect(0, 0, 624, 420);
        horse.drawImage(img, 0, 0);
        drawn = i;
      }

      const ease = (rate: number) => 1 - Math.exp(-delta / rate);
      mouse.x += (aim.x - mouse.x) * ease(130);
      mouse.y += (aim.y - mouse.y) * ease(130);
      mouse.on += (aim.on - mouse.on) * ease(260);

      /* Over the red the black is drawn up toward the pointer in a soft bell. Over the black
         there is nothing to draw, so it stays as it is. */
      const aspect = window.innerWidth / window.innerHeight;
      const lift = Math.max(0, edge(mouse.x, reveal, clock) - mouse.y + 0.08) * 0.85;
      const on = mouse.on * smooth(0.55, 1, reveal);
      for (let i = 0; i < COLUMNS; i++) {
        const x = (i + 0.5) / COLUMNS;
        const pull = on * Math.exp(-((((x - mouse.x) * aspect) / 0.34) ** 2));
        middle[i] = edge(x, reveal, clock) - pull * lift;
        half[i] = 0.42 * (1 - pull * 0.42 * Math.min(1, lift * 6));
        const packed = Math.round(Math.max(0, Math.min(1, (middle[i] - LOW) / SPAN)) * 65535);
        texels.set([packed >> 8, packed & 255, Math.round(half[i] * 255), 255], i * 4);
      }
      tint(reveal);

      if (!gl || !canvas || !uniforms.uSize) return;
      /* A soft field needs no more than this many pixels. */
      const scale = Math.min(window.devicePixelRatio || 1, 1.25);
      const width = Math.round(canvas.clientWidth * scale);
      const height = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, COLUMNS, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, texels);
      gl.uniform2f(uniforms.uSize, width, height);
      gl.uniform1i(uniforms.uShape, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    /** Fetch the horse ahead of the footer arriving. */
    preload: load,
    destroy() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', release);
      document.documentElement.removeEventListener('pointerleave', release);
    },
  };
}
