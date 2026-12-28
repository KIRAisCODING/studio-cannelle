/**
 * The footer's moving parts: a red-to-black field drawn by a small shader, which leans toward
 * the pointer over the red and opens around it over the black, and a horse galloping in a loop.
 */

const FRAMES = 125;
const FPS = 24;
const frameUrl = (i: number) => `/assets/horse-red/${String(i).padStart(3, '0')}.webp`;

const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

/* y runs from 0 at the top to 1 at the bottom. */
const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uReveal, uTime, uOn;
uniform vec2 uMouse, uTrail;

/* The height of the middle of the fade: black below it, red above. */
float edge(float x) {
  float r = smoothstep(0.0, 1.0, uReveal);
  float b = mix(-0.55, 0.49, r);
  b += 0.024 * sin(x * 5.2 + uTime * 0.34 + uReveal * 3.0)
     + 0.017 * sin(x * 9.3 - uTime * 0.27)
     + 0.03 * sin(x * 2.3 + uTime * 0.17 + uReveal * 4.0);
  /* While arriving, the red pours down furthest in the middle. */
  b += (1.0 - r) * r * 1.3 * exp(-pow((x - 0.5) / 0.27, 2.0));
  return b;
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uSize.x, 1.0 - gl_FragCoord.y / uSize.y);
  float aspect = uSize.x / uSize.y;
  float b = edge(uv.x);
  float w = 0.42;

  /* 0 with the pointer over the red, 1 over the black, soft between. */
  float side = smoothstep(-0.07, 0.07, uMouse.y - edge(uMouse.x));
  float on = uOn * smoothstep(0.55, 1.0, uReveal);

  /* Over the red: the black is drawn up toward the pointer in a soft bell. */
  float bell = exp(-pow((uv.x - uMouse.x) * aspect / 0.34, 2.0));
  float pull = (1.0 - side) * on * bell;
  b -= pull * max(0.0, edge(uMouse.x) - uMouse.y + 0.08) * 0.85;
  w *= 1.0 - pull * 0.42;

  /* Over the black: it is pushed back, and the red shows through where it parts. */
  vec2 q = vec2((uv.x - uMouse.x) * aspect, uv.y - uMouse.y);
  /* Two wandering warps, so the opening is never a plain circle. */
  q += 0.075 * vec2(sin(q.y * 9.0 + uTime * 1.2), cos(q.x * 7.0 - uTime * 0.9));
  q += 0.035 * vec2(sin(q.y * 19.0 - uTime * 1.7), cos(q.x * 23.0 + uTime * 1.4));
  q.y *= 1.22;
  vec2 tail = vec2((uTrail.x - uMouse.x) * aspect, uTrail.y - uMouse.y);
  float along = clamp(dot(q, tail) / max(dot(tail, tail), 0.0001), 0.0, 1.0);
  float away = length(q - tail * along * 0.9);
  float opening = exp(-pow(away / 0.2, 2.0)) + 0.35 * exp(-pow(away / 0.42, 2.0));
  b += side * on * bell * 0.07;

  float t = smoothstep(b - w, b + w, uv.y);
  t *= 1.0 - side * on * min(1.0, opening) * 0.9;

  vec3 colour = mix(vec3(216.0, 33.0, 19.0) / 255.0, vec3(0.0), t);
  /* A trace of noise, so the long fade never bands. */
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  colour += grain / 255.0 * step(0.002, colour.r) * step(colour.r, 0.845);
  gl_FragColor = vec4(colour, 1.0);
}
`;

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
      uniforms = Object.fromEntries(
        ['uSize', 'uReveal', 'uTime', 'uOn', 'uMouse', 'uTrail'].map((n) => [n, gl.getUniformLocation(program, n)])
      );
    } else canvas.style.display = 'none'; // the stylesheet's plain gradient shows instead
  } else if (canvas) canvas.style.display = 'none';

  /* The pointer, followed loosely so the field moves like something with weight. */
  const aim = { x: 0.5, y: 0.2, on: 0 };
  const mouse = { x: 0.5, y: 0.2, on: 0 };
  const trail = { x: 0.5, y: 0.2 };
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

  return {
    /** `reveal` (0–1) comes from the scroll; the horse and the drift run on their own time. */
    update(reveal: number, delta: number) {
      if (!root || root.style.visibility !== 'visible') return;
      if (!reduce) clock += delta / 1000;

      const i = Math.floor(clock * FPS) % FRAMES;
      const img = frames[i];
      if (horse && i !== drawn && img?.complete && img.naturalWidth) {
        horse.clearRect(0, 0, 624, 420);
        horse.drawImage(img, 0, 0);
        drawn = i;
      }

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
      const ease = (rate: number) => 1 - Math.exp(-delta / rate);
      mouse.x += (aim.x - mouse.x) * ease(130);
      mouse.y += (aim.y - mouse.y) * ease(130);
      mouse.on += (aim.on - mouse.on) * ease(260);
      trail.x += (mouse.x - trail.x) * ease(220);
      trail.y += (mouse.y - trail.y) * ease(220);
      gl.uniform2f(uniforms.uSize, width, height);
      gl.uniform1f(uniforms.uReveal, reveal);
      gl.uniform1f(uniforms.uTime, clock);
      gl.uniform1f(uniforms.uOn, mouse.on);
      gl.uniform2f(uniforms.uMouse, mouse.x, mouse.y);
      gl.uniform2f(uniforms.uTrail, trail.x, trail.y);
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
