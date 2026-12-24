import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { PROJECTS } from '../data/projects';
import { HORSE_DATA } from '../data/horseFrames';

gsap.registerPlugin(ScrollTrigger);

const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const FS = `precision highp float;varying vec2 vUv;uniform sampler2D t0,t1,t2,t3;uniform vec2 uRes;uniform float uPos,uVel,uTime;
vec4 S(float i,vec2 uv){if(i<.5)return texture2D(t0,uv);if(i<1.5)return texture2D(t1,uv);if(i<2.5)return texture2D(t2,uv);return texture2D(t3,uv);}
void main(){float asp=uRes.x/uRes.y;vec2 p=(vUv-.5)*2.;p.x*=asp;float xn=clamp(p.x/asp,-1.,1.),v=uVel;
 float cw=1.04*asp,ch=cw/1.82,pitch=cw*1.16;
 float hv=ch*.5*(1.+v*(.95*xn*xn-.38+.1*sin(xn*3.+uTime*1.4)));
 float s=p.x*(1.-.32*v*xn*xn)+uPos*pitch;float k=floor(s/pitch+.5),lx=s-k*pitch;
 float ux=lx/cw+.5,uy=clamp(p.y/hv*.5+.5+v*.05*sin(xn*4.+uTime),0.,1.),idx=mod(k,4.);
 float sp=v*.07*xn*xn,ca=v*.03*xn*xn;vec3 col=vec3(0.);
 for(int n=-2;n<=2;n++){float o=float(n)*sp*.5;col.r+=S(idx,vec2(ux+ca+o,uy)).r;col.g+=S(idx,vec2(ux+o,uy)).g;col.b+=S(idx,vec2(ux-ca+o,uy)).b;}
 col/=5.;col+=v*.16*xn*xn*vec3(sin(xn*7.+uTime),sin(xn*7.+2.1+uTime),sin(xn*7.+4.2+uTime))*.4;col=mix(col,vec3(.05),v*.3*xn*xn);
 float aC=smoothstep(cw*.5,cw*.5-.008,abs(lx)),aW=smoothstep(hv,hv-.012,abs(p.y));gl_FragColor=vec4(col,aC*aW);}`;

const snap = (v) => {
  const f = Math.floor(v);
  const x = Math.min(1, Math.max(0, (v - f - 0.35) / 0.3));
  return f + x * x * (3 - 2 * x);
};

const tri = (p) => 1 - Math.abs((p % 2) - 1);

export function useStudioExperience(onProjectChange) {
  useEffect(() => {
    let disposed = false;
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];

    const brand = $('#brand');
    const nm = $('.nm');
    const gap = $('.gap');
    const star = $('#star');
    const car = $('#carousel');
    const info = $('#info');
    const hit = $('.hit');
    const tb = $('#tb');
    const hcEl = $('#hc');
    const htEl = $('#ht');
    const cur = $('#cur');
    const dc = $('#dust');
    const starImg = $('#star img');

    if (starImg) {
      document.documentElement.style.setProperty('--st', `url("${starImg.src}")`);
    }

    /* WebGL Carousel */
    const cr = { v: 0 };
    let cgl = null;
    let lastI = -1;
    let pos = 0;
    let pv = 0;
    let vel = 0;
    const videos = [];
    const textures = [];

    function initGL() {
      const canvas = $('#cg');
      if (!canvas) return;
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: true,
      });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0, 0);

      const tx = PROJECTS.map((project) => {
        const v = document.createElement('video');
        v.src = project.video;
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = 'auto';
        v.play().catch(() => {});
        videos.push(v);

        const t = new THREE.VideoTexture(v);
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.generateMipmaps = true;
        t.anisotropy = 8;
        textures.push(t);
        return t;
      });

      const uniforms = {
        t0: { value: tx[0] },
        t1: { value: tx[1] },
        t2: { value: tx[2] },
        t3: { value: tx[3] },
        uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uPos: { value: 0 },
        uVel: { value: 0 },
        uTime: { value: 0 },
      };

      const scene = new THREE.Scene();
      const geometry = new THREE.PlaneGeometry(2, 2);
      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      scene.add(new THREE.Mesh(geometry, material));

      cgl = {
        r: renderer,
        sc: scene,
        cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
        u: uniforms,
        geometry,
        material,
      };
      onProjectChange(0);
    }

    function drawGL() {
      if (!cgl) initGL();
      if (!cgl) return;
      pos += (snap(cr.v) - pos) * 0.12;
      const sp = Math.abs(pos - pv);
      pv = pos;
      vel += (Math.min(1, sp * 10) - vel) * 0.15;

      const U = cgl.u;
      U.uPos.value = pos;
      U.uVel.value = vel;
      U.uTime.value = performance.now() / 1000;
      cgl.r.render(cgl.sc, cgl.cam);

      const k = ((Math.round(pos) % 4) + 4) % 4;
      if (k !== lastI) {
        lastI = k;
        onProjectChange(k);
      }
      if (info) {
        info.style.opacity = Math.max(0, 1 - vel * 7);
      }
    }

    initGL();

    const glTicker = () => {
      if (!car || !hit) return;
      const o = +gsap.getProperty(car, 'opacity');
      hit.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      if (o > 0.01) drawGL();
    };
    gsap.ticker.add(glTicker);

    /* Horse frames */
    const HI = HORSE_DATA.frames.map((frame) => {
      const img = new Image();
      img.src = frame.src;
      return img;
    });
    const NF = HORSE_DATA.frames.length;
    const fp = { v: 0 };
    const hc = hcEl.getContext('2d');
    const ht = htEl.getContext('2d');
    let sd = 1;
    let ls = 0;
    let pp = 1;

    const paint = (cx, k) => {
      cx.clearRect(0, 0, HORSE_DATA.W, HORSE_DATA.H);
      const im = HI[k];
      if (im && im.complete && im.naturalWidth) {
        cx.drawImage(im, HORSE_DATA.frames[k].x, HORSE_DATA.frames[k].y);
      }
    };

    function gallop(dt, t) {
      const lo = Math.round(0.45 * NF);
      const hi = NF - 1;
      let k;
      if (t < 24) {
        k = Math.round((fp.v / 0.8) * hi);
        pp = 1;
      } else {
        pp += (dt * 30) / (hi - lo);
        k = Math.round(lo + (hi - lo) * tri(pp));
      }
      k = Math.max(0, Math.min(hi, k));
      paint(hc, k);
      paint(ht, Math.max(0, k - 3));

      const n = performance.now();
      if (n - ls > 85) {
        ls = n;
        sd = (sd % 30) + 1;
        tb.setAttribute('seed', sd);
      }
    }

    /* Timeline & layout */
    const home = { x: 0, y: 0 };
    let fs = 100;
    let tl = null;
    const clonedSlices = [];
    const ctx = gsap.context(() => {});

    function fit() {
      nm.style.fontSize = '100px';
      fs = (100 * (window.innerWidth * 0.95)) / nm.offsetWidth;
      nm.style.fontSize = fs + 'px';
      home.x = brand.offsetLeft + nm.offsetLeft + gap.offsetLeft + gap.offsetWidth / 2;
      home.y = brand.offsetTop + nm.offsetTop + gap.offsetTop + gap.offsetHeight / 2;
    }

    function build() {
      if (disposed) return;
      fit();
      const X = window.innerWidth;
      const Y = window.innerHeight;
      const top = brand.offsetTop;

      const G = (s, tx, ty) => ({
        x: X / 2 + tx + (home.x - X / 2) * s,
        y: top + ty + (home.y - top) * s,
        w: 0.66 * fs * s * (s < 1 ? 1.5 : 1),
      });

      const K0 = { x: X / 2, y: Y / 2, w: X * 0.36 };
      const K1 = { x: X * 0.955, y: Y * 0.935, w: X * 0.062 };
      const K2 = G(1, 0, 0);
      const K3 = { x: X * 0.2, y: Y * 0.56, w: X * 0.296 };
      const K4 = { x: X * 0.5, y: Y * 0.875, w: X * 0.073 };
      const K5 = G(0.345, 0, -0.036 * Y);
      const K6 = G(0.345, 0.32 * X, 0.085 * Y);
      const P = (k) => ({ x: k.x, y: k.y, scale: k.w / 100 });

      gsap.set(star, { xPercent: -50, yPercent: -50, opacity: 0, ...P(K0) });
      gsap.to(star, { opacity: 1, duration: 1.4, delay: 0.3 });
      gsap.set('.nm .w i', { opacity: 1, yPercent: 115 });
      gsap.set('#hero .l1 span,#hero .l2 span', { opacity: 1, yPercent: 120 });
      gsap.set('nav', { opacity: 1, yPercent: 200 });

      const gz = [];
      $$('.sv').forEach((b) => {
        const H = b.offsetHeight;
        const L = b.offsetLeft;
        const T = b.offsetTop;
        const N = 26;
        const sh = H / N;
        const r = b.getBoundingClientRect();
        const dx = K4.x - (r.left + r.width / 2);
        const dy = K4.y - r.top;
        const st = [];
        const cl = gsap.utils.clamp(0, 1);

        for (let k = 0; k < N; k++) {
          const c = b.cloneNode(true);
          c.classList.add('gs');
          c.style.cssText = `left:${L}px;top:${T}px;clip-path:inset(${k * sh}px 0 ${Math.max(0, H - (k + 1) * sh - 1)}px 0);transform-origin:50% ${(k + 0.5) * sh}px`;
          b.parentNode.appendChild(c);
          st.push(c);
          clonedSlices.push(c);
        }

        const o = { m: 1 };
        const ap = () => {
          const m = o.m;
          b.style.opacity = m <= 0.001 ? 1 : 0;
          st.forEach((c, k) => {
            const u = cl(m * 1.9 - 0.9 * (1 - (k + 0.5) / N));
            const lm = u * u * (3 - 2 * u);
            c.style.opacity = m <= 0.001 ? 0 : 1 - cl((lm - 0.85) / 0.15);
            c.style.transform = `translate(${dx * lm}px,${(dy - (k + 0.5) * sh) * lm}px) scaleX(${1 - 0.96 * lm})`;
          });
        };
        gz.push({ o, ap });
      });

      tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '#scroller',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.1,
        },
      });

      const S = (t, d, k, e) => tl.to(star, { ...P(k), duration: d, ease: e || 'power3.inOut' }, t);
      const pulse = (t) =>
        tl
          .to('#veil', { '--b': '28px', duration: 3, ease: 'power2.in' }, t)
          .to('#veil', { '--b': '0px', duration: 3, ease: 'power2.out' }, t + 3);
      const bg = (c, t, cc) => {
        tl.to('#stage', { backgroundColor: c, duration: 6 }, t).to('#cur', { '--cc': cc, duration: 6 }, t);
        pulse(t);
      };
      const sec = (s, a, b, f = 1) => {
        tl.set(s, { visibility: 'visible' }, a - 0.2);
        if (f) {
          tl.fromTo(
            s,
            { opacity: 0, filter: 'blur(22px)' },
            { opacity: 1, filter: 'blur(0px)', duration: 3 },
            a
          ).to(s, { opacity: 0, filter: 'blur(22px)', duration: 3 }, b);
        } else {
          tl.set(s, { opacity: 1 }, a - 0.2);
        }
        tl.set(s, { visibility: 'hidden' }, b + 3);
      };

      const WH = 'rgb(255,255,255)';
      const BK = 'rgb(5,5,5)';

      /* 1 logo -> corner, ink horse appears, runs */
      tl.to('#hint', { opacity: 0, duration: 2 }, 0);
      S(0, 6, K1);
      tl.fromTo(
        '#hz',
        { opacity: 0, scale: 1.15, yPercent: 10 },
        { opacity: 1, scale: 1, yPercent: 0, duration: 6, ease: 'power2.out' },
        3
      )
        .to(fp, { v: 0.8, duration: 15 }, 9)
        .fromTo('#hz', { xPercent: -5 }, { xPercent: 3, duration: 15 }, 9)
        .to('#hz', { scale: 1.08, duration: 15 }, 9)
        .to('#hz', { scale: 0.74, yPercent: -4, duration: 6, ease: 'power2.inOut' }, 24)
        /* 2 hero */
        .to('.nm .w i', { yPercent: 0, stagger: 0.12, duration: 5, ease: 'power3.out' }, 30);
      S(31, 7, K2, 'expo.inOut');
      tl.to('#meta', { opacity: 1, duration: 2 }, 35)
        .to('#hero .l1 span,#hero .l2 span', { yPercent: 0, stagger: 0.8, duration: 3, ease: 'power3.out' }, 34)
        .to('nav', { yPercent: 0, duration: 4, ease: 'power3.out' }, 36)
        .to('#hero p', { opacity: 1, duration: 3 }, 37)
        /* 3 header state */
        .to(brand, { scale: 0.345, y: () => -window.innerHeight * 0.036, duration: 7, ease: 'power3.inOut' }, 48);
      S(48, 7, K5);
      tl.to('#meta,#hero', { opacity: 0, duration: 3 }, 48)
        .to('#hz', { opacity: 0, scale: 0.55, duration: 5 }, 49)
        .to('#tag', { opacity: 1, duration: 3 }, 53)
        .to('nav', { opacity: 0, duration: 2 }, 54);
      /* 4 red -> white : intro */
      bg('#ffffff', 55, BK);
      sec('#intro', 59, 77);
      S(58, 8, K3, 'expo.inOut');
      tl.fromTo('#lead', { y: 60 }, { y: 0, duration: 4, ease: 'power3.out' }, 59).fromTo(
        '#lead .wd,#lead .pill',
        { rotationX: -100, y: 50, opacity: 0, transformOrigin: '50% 100%' },
        { rotationX: 0, y: 0, opacity: 1, stagger: 0.22, duration: 3.5, ease: 'back.out(1.4)' },
        59.5
      );
      /* 5 white -> black : carousel */
      bg('#000000', 77, WH);
      tl.to('#brand,#tag', { color: '#fff', duration: 5 }, 77);
      S(77, 8, K4);
      tl.fromTo('#carousel', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 6, ease: 'power3.out' }, 82)
        .fromTo(cr, { v: 0 }, { v: 3.98, duration: 26, ease: 'none' }, 82)
        .to('#wl', { opacity: 1, duration: 2 }, 85)
        .to('#wl', { opacity: 0, duration: 2 }, 102)
        .to('#carousel', { scale: 2.6, opacity: 0, duration: 5, ease: 'power3.in' }, 104);
      /* 6 services out of the logo */
      sec('#svc', 107, 131, 0);
      tl.to('#brand,#tag', { opacity: 0, duration: 2 }, 107)
        .fromTo('#svc h2', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 3 }, 109)
        .to('#svc h2', { opacity: 0, duration: 2 }, 127);
      gz.forEach((g, i) => {
        tl.fromTo(g.o, { m: 1 }, { m: 0, duration: 7, ease: 'power2.out', onUpdate: g.ap }, 110 + i * 0.7).to(
          g.o,
          { m: 1, duration: 6, ease: 'power2.in', onUpdate: g.ap },
          125 + i * 0.4
        );
      });
      /* 7 black -> white : referral */
      bg('#ffffff', 131, BK);
      sec('#ref', 135, 149);
      tl.fromTo('.cpn', { y: () => window.innerHeight * 0.3, rotation: -30 }, { y: 0, rotation: -11, duration: 5, ease: 'power3.out' }, 136);
      /* 8 white -> red : philosophy, logo returns to the title */
      bg('#d82113', 150, BK);
      tl.to('#brand,#tag', { opacity: 1, duration: 3 }, 151).to('#brand,#tag', { color: '#050505', duration: 4 }, 150);
      S(151, 8, K5);
      tl.to('nav', { opacity: 1, duration: 3 }, 155);
      sec('#phil', 156, 176);
      sec('#proc', 177, 195);
      tl.fromTo('#phil .bx', { y: 80, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.6, duration: 3, ease: 'power3.out' }, 156.5).fromTo(
        '#proc .row',
        { x: -60, opacity: 0 },
        { x: 0, opacity: 1, stagger: 0.5, duration: 3, ease: 'power3.out' },
        177.5
      );
      /* 9 red -> black : enquiry */
      bg('#000000', 196, WH);
      tl.to('#brand,#tag,nav', { opacity: 0, duration: 2 }, 196).to(star, { opacity: 0, duration: 2 }, 196);
      sec('#enq', 200, 213);
      tl.fromTo('#enq .ey,#enqf>*', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.4, duration: 3, ease: 'power3.out' }, 200.5);
      /* 10 footer */
      tl.set(brand, { x: () => window.innerWidth * 0.32, y: () => window.innerHeight * 0.085 }, 199)
        .set(star, { ...P(K6) }, 199)
        .fromTo('#foot', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 6, ease: 'power3.inOut' }, 214)
        .fromTo('#foot .ph', { scale: 1.15, yPercent: 8 }, { scale: 1, yPercent: 0, duration: 10, ease: 'power2.out' }, 214)
        .set('#foot', { pointerEvents: 'auto' }, 220)
        .set('nav', { y: () => -(window.innerHeight * 0.915 - $('nav').offsetHeight) }, 217)
        .to('#brand,nav', { opacity: 1, duration: 3 }, 218)
        .to(star, { opacity: 1, duration: 3 }, 218)
        .to('#cta', { opacity: 1, duration: 3 }, 222)
        .set('#cta', { pointerEvents: 'auto' }, 223)
        .to({}, { duration: 4 }, 224);

      tl.to('#lead .wd:not(.k) .ff', { color: '#000', stagger: 0.95, duration: 3, ease: 'none' }, 69);
      tl.shiftChildren(14, true, 77);
    }

    document.fonts.ready.then(() => {
      if (disposed) return;
      ctx.add(() => {
        build();
      });
      ScrollTrigger.refresh();
    });

    const W0 = window.innerWidth;
    let resizeTimer;
    const onResize = () => {
      if (window.innerWidth !== W0) {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => window.location.reload(), 300);
      }
    };
    window.addEventListener('resize', onResize);

    let tm = performance.now();
    const horseTicker = () => {
      const n = performance.now();
      const dt = (n - tm) / 1000;
      tm = n;
      const t = tl ? tl.time() : 0;
      if (t > 1 && t < 57) gallop(dt, t);
    };
    gsap.ticker.add(horseTicker);

    /* Custom cursor */
    const qx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' });
    const qy = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
    const onMouseMove = (e) => {
      qx(e.clientX);
      qy(e.clientY);
      const t = e.target.closest && e.target.closest('[data-c]');
      if (t && t.dataset.c) {
        cur.textContent = t.dataset.c;
        cur.classList.add('t');
      } else {
        cur.textContent = '';
        cur.classList.remove('t');
      }
    };
    window.addEventListener('mousemove', onMouseMove);
    if (window.matchMedia('(pointer:coarse)').matches && cur) {
      cur.style.display = 'none';
    }

    /* Footer drift & dust particles */
    const footTween = gsap.to('#foot .ph', {
      backgroundPositionX: '58%',
      duration: 9,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });

    const dx = dc.getContext('2d');
    let PT = [];
    const rs = () => {
      dc.width = window.innerWidth;
      dc.height = window.innerHeight;
      PT = Array.from({ length: 70 }, () => ({
        x: Math.random() * dc.width,
        y: dc.height * (0.5 + Math.random() * 0.5),
        r: Math.random() * 2 + 0.4,
        v: Math.random() * 0.6 + 0.2,
      }));
    };
    rs();

    const dustTicker = () => {
      if (!tl || tl.time() < 228) return;
      dx.clearRect(0, 0, dc.width, dc.height);
      dx.fillStyle = '#ff9a4a';
      dx.globalAlpha = 0.5;
      PT.forEach((p) => {
        p.x -= p.v * 2;
        p.y -= p.v * 0.3;
        if (p.x < 0) {
          p.x = dc.width;
          p.y = dc.height * (0.5 + Math.random() * 0.5);
        }
        dx.beginPath();
        dx.arc(p.x, p.y, p.r, 0, 7);
        dx.fill();
      });
    };
    gsap.ticker.add(dustTicker);

    return () => {
      disposed = true;
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      gsap.ticker.remove(glTicker);
      gsap.ticker.remove(horseTicker);
      gsap.ticker.remove(dustTicker);
      footTween.kill();
      ctx.revert();
      if (tl) {
        if (tl.scrollTrigger) tl.scrollTrigger.kill();
        tl.kill();
      }
      ScrollTrigger.getAll().forEach((st) => st.kill());
      clonedSlices.forEach((node) => node.remove());
      $$('.sv').forEach((b) => {
        b.style.opacity = '';
      });
      videos.forEach((v) => {
        v.pause();
        v.removeAttribute('src');
        v.load();
      });
      textures.forEach((t) => t.dispose());
      if (cgl) {
        cgl.geometry.dispose();
        cgl.material.dispose();
        cgl.r.dispose();
      }
    };
  }, [onProjectChange]);
}
