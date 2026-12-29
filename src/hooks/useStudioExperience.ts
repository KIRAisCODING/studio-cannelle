'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/content';
import { createGradientReveal } from './gradientReveal';
import { PHILOSOPHY_PROGRESS, PHILOSOPHY_SEEK } from '../components/philosophy/events';
import { createFooterScene } from './footerScene';
import { createGallopHorse } from './gallopHorse';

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

/** Size of the brand name once it has settled at the top of the page. */
const HEADER_SCALE = 0.345;

const snap = (v: number) => {
  const f = Math.floor(v);
  const x = Math.min(1, Math.max(0, (v - f - 0.35) / 0.3));
  return f + x * x * (3 - 2 * x);
};

/** Master timeline time shift applied to everything after the first 77 units. */
const SHIFT = 14;
/** Extra length given to the philosophy section so each of its four stops has room. */
const EXTRA = 46;

/** Room added before Services, and before Process, for their section transitions. */
const SERVICES_ROOM = 7;
const PROCESS_ROOM = 10;
/** Where each of those rooms is opened, in the time that exists when it is added. */
const SERVICES_FROM = 120;
const PROCESS_FROM = 243.5;
/** When the colour starts to spread, in final time. */
const SERVICES_REVEAL = 116;
const PROCESS_REVEAL = 242;
/** Where the enquiry form is fully in. */
const ENQUIRY_AT = 209 + EXTRA + SHIFT + SERVICES_ROOM + PROCESS_ROOM;
/** Seconds the animation takes to catch up with the scroll. */
const SCRUB = 1.6;
/** Without motion, Philosophy simply fades out this long after PROCESS_REVEAL. */
const SPREAD_REDUCED = 10;

/** Timeline length of one section transition. */
const SPREAD = 11.5;

/** Pre-shift timeline ranges (post-shift times are these + SHIFT). */
const PROC_RANGE: [number, number] = [177, 195];

export function useStudioExperience(
  onProjectChange: (index: number) => void,
  onServiceChange: (index: number) => void
) {
  useEffect(() => {
    let disposed = false;
    const $ = <T extends Element = HTMLElement>(s: string): T => {
      const el = document.querySelector<T>(s);
      if (!el) throw new Error(`Studio experience: missing element "${s}"`);
      return el;
    };
    const $$ = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];

    const brand = $('#brand');
    const nm = $('.nm');
    const gap = $('.gap');
    const star = $('#star');
    const car = $('#carousel');
    const info = $('#info');
    const hit = $('.hit');
    const cur = $('#cur');
    const starImg = $<HTMLImageElement>('#star img');
    const page = $('#page');
    const frame = $('#frame');
    const enq = $('#enq');
    const tag = $('#tag');
    const nav = $('nav');

    document.documentElement.style.setProperty('--st', `url("${starImg.src}")`);

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduce = reducedQuery.matches;

    const horse = createGallopHorse();
    const footer = createFooterScene(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    /** How far the footer's red has come down, scrubbed by scroll. */
    const scene = { r: 0 };

    /* WebGL Carousel */
    const cr = { v: 0 };
    let cgl: {
      r: THREE.WebGLRenderer;
      sc: THREE.Scene;
      cam: THREE.OrthographicCamera;
      u: Record<'uPos' | 'uVel' | 'uTime', THREE.IUniform<number>>;
      geometry: THREE.PlaneGeometry;
      material: THREE.ShaderMaterial;
    } | null = null;
    let lastI = -1;
    let pos = 0;
    let pv = 0;
    let vel = 0;
    const videos: HTMLVideoElement[] = [];
    const textures: THREE.Texture[] = [];

    /** True where the browser cannot draw WebGL: the carousel then shows plain posters. */
    let flat = false;

    function initGL() {
      const canvas = $<HTMLCanvasElement>('#cg');
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: false,
          alpha: true,
        });
      } catch {
        flat = true;
        car.dataset.flat = '';
        onProjectChange(0);
        return;
      }
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0, 0);

      const tx = PROJECTS.map((project, i) => {
        const v = document.createElement('video');
        /* The poster stands in until the video has been fetched and is playing. */
        const still = new THREE.TextureLoader().load(project.poster);
        textures.push(still);
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = 'none';
        videos.push(v);

        const t = new THREE.VideoTexture(v);
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.generateMipmaps = true;
        t.anisotropy = 8;
        textures.push(t);
        v.addEventListener(
          'playing',
          () => {
            if (cgl) (cgl.u as unknown as Record<string, THREE.IUniform>)[`t${i}`].value = t;
          },
          { once: true }
        );
        return still;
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

    /* The four videos are fetched as the visitor moves towards them, not on arrival. */
    let fetching = false;
    function fetchVideos() {
      if (fetching) return;
      fetching = true;
      videos.forEach((v, i) => {
        v.src = PROJECTS[i].video;
        v.play().catch(() => {});
      });
    }

    function drawGL() {
      if (flat) {
        const shown = ((Math.round(snap(cr.v)) % 4) + 4) % 4;
        if (shown !== lastI) {
          lastI = shown;
          onProjectChange(shown);
        }
        return;
      }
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
      info.style.opacity = String(Math.max(0, 1 - vel * 7));
    }

    initGL();

    const glTicker = () => {
      if (tl && tl.time() > 40) fetchVideos();
      const o = +gsap.getProperty(car, 'opacity');
      hit.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      if (o > 0.01) drawGL();
    };
    gsap.ticker.add(glTicker);

    /* Timeline & layout */
    const home = { x: 0, y: 0 };
    let fs = 100;
    let tl: gsap.core.Timeline | null = null;
    const ctx = gsap.context(() => {});

    function fit() {
      nm.style.fontSize = '100px';
      fs = (100 * (window.innerWidth * 0.95)) / nm.offsetWidth;
      nm.style.fontSize = fs + 'px';
      home.x = brand.offsetLeft + nm.offsetLeft + gap.offsetLeft + gap.offsetWidth / 2;
      home.y = brand.offsetTop + nm.offsetTop + gap.offsetTop + gap.offsetHeight / 2;

      // The header the brand settles into: tagline under the name, content below both.
      const vh = window.innerHeight / 100;
      const tagTop = brand.offsetTop - 3.6 * vh + nm.offsetHeight * HEADER_SCALE + 0.8 * vh;
      tag.style.top = tagTop + 'px';
      document.documentElement.style.setProperty('--hdr', tagTop + tag.offsetHeight + vh + 'px');
    }

    /* The footer lockup: the whole brand comes to the middle of the screen at full size. */
    const stacked = () => window.matchMedia('(max-width: 760px) and (orientation: portrait)').matches;
    const footerBrand = {
      /* Where the wordmark's middle settles, from the top of the screen. */
      y: () => window.innerHeight * (stacked() ? 0.27 : 0.47) - home.y,
      mottoSize: () => Math.max(11, window.innerWidth * 0.0112),
      /* The motto above it, measured from where it sits in the header. */
      motto: () => {
        const middle = window.innerHeight * (stacked() ? 0.27 : 0.47);
        const above = middle - fs * 0.37 - Math.max(window.innerHeight * 0.1, 30);
        return above - tag.offsetTop - tag.offsetHeight / 2;
      },
    };
    function footerNavY() {
      return -(window.innerHeight * 0.915 - nav.offsetHeight);
    }

    /* Where the single star sits at each part of the story. */
    function starPositions() {
      const X = window.innerWidth;
      const Y = window.innerHeight;
      const top = brand.offsetTop;

      /* In the wordmark's gap, with the brand scaled by s and moved by tx, ty. */
      const G = (s: number, tx: number, ty: number) => ({
        x: X / 2 + tx + (home.x - X / 2) * s,
        y: top + ty + (home.y - top) * s,
        w: 0.66 * fs * s * (s < 1 ? 1.5 : 1),
      });

      return {
        K0: { x: X / 2, y: Y / 2, w: X * 0.36 },
        K1: { x: X * 0.955, y: Y * 0.935, w: X * 0.062 },
        K2: G(1, 0, 0),
        K3: { x: X * 0.2, y: Y * 0.56, w: X * 0.296 },
        K4: { x: X * 0.5, y: Y * 0.875, w: X * 0.073 },
        K5: G(HEADER_SCALE, 0, -0.036 * Y),
        /* The footer: the gap at full size, the star grown to match the artwork. */
        K6: { ...G(1, 0, footerBrand.y()), w: 0.66 * fs * 2.1 },
        P: (k: { x: number; y: number; w: number }) => ({ x: k.x, y: k.y, scale: k.w / 100 }),
      };
    }

    /* The section transitions: one reveal, set up three times with the incoming page's colour.
       `r` is how far each has spread; the scroll timeline drives it. */
    const reveals = (
      [
        ['#revealShowcase', [0, 0, 0], '#000000'],
        ['#revealReferral', [255, 255, 255], '#ffffff'],
        ['#revealPhilosophy', [216, 33, 19], '#d82113'],
        ['#revealServices', [0, 0, 0], '#000000'],
        ['#revealProcess', [216, 33, 19], '#d82113'],
      ] as const
    ).map(([id, rgb, page]) => ({
      id,
      page,
      r: 0,
      layer: createGradientReveal(document.querySelector<HTMLCanvasElement>(id), [...rgb]),
    }));
    const [toShowcase, toReferral, toPhilosophy, toServices, toProcess] = reveals;
    const revealTicker = () => reveals.forEach((v) => v.layer.draw(v.r));
    gsap.ticker.add(revealTicker);

    function build() {
      if (disposed) return;
      fit();
      const Y = window.innerHeight;
      const { K0, K1, K2, K3, K4, K5, K6, P } = starPositions();

      /* The stylesheet has been fading the star in; carry on from wherever it has got to. */
      const shown = +getComputedStyle(star).opacity;
      star.dataset.on = '';
      gsap.set(star, { xPercent: -50, yPercent: -50, opacity: shown, ...P(K0) });
      gsap.to(star, { opacity: 1, duration: 1.4 * (1 - shown), delay: shown ? 0 : 0.3 });
      gsap.set('.nm .w i', { opacity: 1, yPercent: 115 });
      gsap.set('#hero .l1 span,#hero .l2 span', { opacity: 1, yPercent: 120 });
      gsap.set(nav, { opacity: 1, yPercent: 500 });
      /* Flip targets hidden edge-on until their section is entered. */
      gsap.set('#phil .h2,#proc .h2', { rotationX: -90, transformOrigin: '50% 100%' });

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '#scroller',
          start: 'top top',
          end: 'bottom bottom',
          scrub: SCRUB,
        },
      });

      const S = (t: number, d: number, k: Parameters<typeof P>[0], e?: string) =>
        timeline.to(star, { ...P(k), duration: d, ease: e || 'power3.inOut' }, t);
      const pulse = (t: number) =>
        timeline
          .to('#veil', { '--b': '28px', duration: 3, ease: 'power2.in' }, t)
          .to('#veil', { '--b': '0px', duration: 3, ease: 'power2.out' }, t + 3);
      const bg = (c: string, t: number, cc: string) => {
        timeline.to('#stage', { backgroundColor: c, duration: 6 }, t).to('#cur', { '--cc': cc, duration: 6 }, t);
        pulse(t);
      };
      const sec = (s: string, a: number, b: number, f = 1) => {
        timeline.set(s, { visibility: 'visible' }, a - 0.2);
        if (f) {
          timeline.fromTo(
            s,
            { opacity: 0, filter: 'blur(22px)' },
            { opacity: 1, filter: 'blur(0px)', duration: 3 },
            a
          ).to(s, { opacity: 0, filter: 'blur(22px)', duration: 3 }, b);
        } else {
          timeline.set(s, { opacity: 1 }, a - 0.2);
        }
        timeline.set(s, { visibility: 'hidden' }, b + 3);
      };

      const WH = 'rgb(255,255,255)';
      const BK = 'rgb(5,5,5)';

      /* The colour spreads behind the departing section. Only once it covers the screen does the
         page itself take that colour and the layer step aside. */
      const reveal = (v: (typeof reveals)[number], at: number) =>
        timeline
          .set(v.id, { visibility: 'visible' }, at - 0.2)
          .to(v, { r: 1, duration: SPREAD, ease: 'none' }, at)
          .set('#stage', { backgroundColor: v.page }, at + SPREAD + 0.1)
          .set(v.id, { visibility: 'hidden' }, at + SPREAD + 0.5);

      /* 1 star moves to the corner, the horse appears and gallops with the scroll */
      timeline.to('#hint', { opacity: 0, duration: 2 }, 0);
      S(0, 6, K1);
      timeline
        .fromTo(
          '#hz',
          { opacity: 0, scale: 1.15, yPercent: 10 },
          { opacity: 1, scale: 1, yPercent: 0, duration: 6, ease: 'power2.out' },
          3
        )
        .fromTo('#hz', { xPercent: -5 }, { xPercent: 3, duration: 15 }, 9)
        .to('#hz', { scale: 1.08, duration: 15 }, 9)
        .to('#hz', { scale: 0.74, yPercent: 5, duration: 6, ease: 'power2.inOut' }, 24);
      /* 2 hero */
      timeline
        .to('.nm .w i', { yPercent: 0, stagger: 0.12, duration: 5, ease: 'power3.out' }, 30);
      S(31, 7, K2, 'expo.inOut');
      timeline.to('#meta', { opacity: 1, duration: 2 }, 35)
        .to('#hero .l1 span,#hero .l2 span', { yPercent: 0, stagger: 0.8, duration: 3, ease: 'power3.out' }, 34)
        .to('nav', { yPercent: 0, duration: 4, ease: 'power3.out' }, 36)
        .to('#hero p', { opacity: 1, duration: 3 }, 37)
        /* 3 header state: the brand settles at the top and stays there (reverses with scroll) */
        .to(
          brand,
          {
            scale: HEADER_SCALE,
            y: -Y * 0.036,
            duration: 7,
            ease: 'power3.inOut',
          },
          48
        );
      /* The star rides the brand name up into the header. */
      S(48, 7, K5);
      timeline.to('#meta,#hero', { opacity: 0, duration: 3 }, 48)
        .to('#hz', { opacity: 0, scale: 0.55, duration: 5 }, 49)
        .to('#tag', { opacity: 1, duration: 3 }, 53)
        .to('nav', { opacity: 0, duration: 2 }, 54);
      /* 4 red -> white : intro */
      bg('#ffffff', 55, BK);
      sec('#intro', 59, 77);
      S(58, 8, K3, 'expo.inOut');
      timeline.fromTo('#lead', { y: 60 }, { y: 0, duration: 4, ease: 'power3.out' }, 59).fromTo(
        '#lead .wd,#lead .pill',
        { rotationX: -100, y: 50, opacity: 0, transformOrigin: '50% 100%' },
        { rotationX: 0, y: 0, opacity: 1, stagger: 0.22, duration: 3.5, ease: 'back.out(1.4)' },
        59.5
      );
      /* 5 white -> black : carousel (its reveal is added below, after the shift) */
      S(77, 8, K4);
      timeline.fromTo('#carousel', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 6, ease: 'power3.out' }, 82)
        .fromTo(cr, { v: 0 }, { v: 3.98, duration: 26, ease: 'none' }, 82)
        .to('#wl', { opacity: 1, duration: 2 }, 85)
        .to('#wl', { opacity: 0, duration: 2 }, 102);
      /* 6 services: centred list, scroll highlights one */
      sec('#svc', 107, 131, 0);
      /* Out of the way of the list's See all link, then back. */
      /* On a phone, lifted clear of the Start a project bar. */
      S(105, 4, window.innerWidth <= 760 ? { ...K1, y: Math.min(K1.y, Y - 88) } : K1);
      S(131, 4, K4);
      /* The statement rises word by word as the section arrives. */
      timeline.fromTo(
        '#svc h2 .hw > span',
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, stagger: 0.18, duration: 2.6, ease: 'power3.out' },
        107.6
      )
        .to('#svc h2', { opacity: 0, duration: 2 }, 127);
      const svcState = { i: 0 };
      timeline.to(
        svcState,
        {
          i: SERVICES.length,
          duration: 16,
          ease: 'none',
          onUpdate: () => {
            onServiceChange(Math.min(SERVICES.length - 1, Math.floor(svcState.i)));
          },
        },
        110
      );
      /* 7 black -> white : referral (its reveal is added below, after the shift) */
      sec('#ref', 135, 149);
      timeline.fromTo('.cpn', { y: () => window.innerHeight * 0.3, rotation: -30 }, { y: 0, rotation: -11, duration: 5, ease: 'power3.out' }, 136);
      /* 8 white -> red : philosophy, star returns to the title. The brand name and motto stay
         black; only the nav turns light, since it crosses the black horse. */
      /* The red is complete before the horse starts. */
      reveal(toPhilosophy, 145);
      timeline.to('#cur', { '--cc': WH, duration: 5 }, 150);
      timeline.to('nav a', { color: '#f0ede5', duration: 5 }, 150);
      S(151, 8, K5);
      timeline.to('nav', { opacity: 1, duration: 3 }, 155);
      /* It does not fade out: Process's red spreads over it (added below). */
      timeline
        .set('#phil', { visibility: 'visible' }, 155.8)
        .fromTo('#phil', { opacity: 0, filter: 'blur(22px)' }, { opacity: 1, filter: 'blur(0px)', duration: 3 }, 156);
      /* Process stays fully visible while the page shrinks. */
      timeline.set('#proc', { visibility: 'visible', opacity: 1 }, 176.8)
        .set('#proc', { visibility: 'hidden' }, 199.2);
      timeline.fromTo(
        '#proc .row',
        { x: -60, opacity: 0 },
        { x: 0, opacity: 1, stagger: 0.5, duration: 3, ease: 'power3.out' },
        177.5
      );
      /* 9 red -> black : Process → Enquiry.
         The page shrinks into a window and scrolls up, a dark panel rises through it,
         the form follows, then the window opens back to full screen. */
      const win = { s: 1 };
      const out = { c: 0 };
      const applyWindow = () => {
        const c = out.c;
        gsap.set(page, {
          scale: win.s,
          y: -c * win.s * Y,
          clipPath: c ? `inset(${c * 100}% 0% 0% 0%)` : 'none',
        });
        gsap.set(frame, { scale: win.s });
      };
      timeline.eventCallback('onUpdate', applyWindow);
      timeline.set('#page', { backgroundColor: '#d82113' }, 191.5)
        .set('#stage', { backgroundColor: '#000000' }, 192)
        .set('#frame', { visibility: 'visible', opacity: 1 }, 192)
        .to('#cur', { '--cc': WH, duration: 3 }, 192)
        .to('#brand,#tag', { color: '#fff', duration: 3 }, 192.2)
        .to('nav', { opacity: 0, duration: 2 }, 192.2)
        /* The brand lockup, star and motto stay up, in white, over the enquiry form. */
        .to(win, { s: 0.6, duration: 8, ease: 'power2.inOut' }, 192.2)
        .fromTo('.xmark', { opacity: 0, rotation: -45 }, { opacity: 1, rotation: 0, duration: 3 }, 194)
        .to('.xmark', { rotation: 180, duration: 9, ease: 'power1.inOut' }, 197)
        .to(out, { c: 0.35, duration: 4.5, ease: 'power2.inOut' }, 194)
        .set('#enqWipe', { visibility: 'visible' }, 193.9)
        .fromTo('#enqWipe', { yPercent: 50 }, { yPercent: -15, duration: 7.5, ease: 'power1.inOut' }, 194)
        .set('#enq', { visibility: 'visible', opacity: 1 }, 196.4)
        .fromTo('#enq', { yPercent: 100 }, { yPercent: 0, duration: 5, ease: 'power2.inOut' }, 196.5)
        .set('#page', { visibility: 'hidden' }, 201.6)
        .to(win, { s: 1, duration: 5.5, ease: 'power3.inOut' }, 202.5)
        .to('.xmark', { opacity: 0, duration: 2 }, 204.5)
        .to('#enq', { opacity: 0, duration: 2 }, 213.8)
        .set('#enqWipe', { visibility: 'hidden' }, 214)
        .set('#enq', { visibility: 'hidden' }, 216);
      timeline.fromTo(
        '#enq .ey,#enqf>*',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.4, duration: 3, ease: 'power3.out' },
        197.5
      );
      /* 10 footer: the form leaves, the black holds, then red pours in as the brand travels down
         to the middle and the rest of the scene gathers around it. */
      const down = { duration: 11, ease: 'power2.inOut' };
      timeline.set('#foot', { visibility: 'visible', opacity: 1 }, 216)
        .to(scene, { r: 1, duration: 12, ease: 'none' }, 216)
        .to(brand, { scale: 1, y: footerBrand.y, ...down }, 217)
        .to(star, { ...P(K6), ...down }, 217)
        .to(brand, { '--fade': 1, duration: 7 }, 221)
        .to('#brand', { color: '#050505', duration: 3 }, 218)
        .to('#tag', { opacity: 0, duration: 1.5 }, 216)
        .set('#tag', { y: footerBrand.motto, color: '#050505', fontSize: footerBrand.mottoSize }, 217.6)
        .set('#tag span', { opacity: 0, y: 14 }, 217.6)
        .set('#tag', { opacity: 1 }, 217.7)
        .to('#tag span', { opacity: 1, y: 0, stagger: 0.35, duration: 2.5, ease: 'power2.out' }, 224)
        .set(nav, { y: () => footerNavY() }, 217)
        .set('nav a', { color: '#050505' }, 217)
        .to('nav', { opacity: 1, duration: 4 }, 222)
        .fromTo('#footHorse', { opacity: 0, yPercent: 14 }, { opacity: 1, yPercent: 0, duration: 7, ease: 'power2.out' }, 223)
        .fromTo('.footContact p', { opacity: 0, x: -34 }, { opacity: 1, x: 0, stagger: 0.7, duration: 4, ease: 'power2.out' }, 224)
        .fromTo('.footSocial li', { opacity: 0, x: 34 }, { opacity: 1, x: 0, stagger: 0.55, duration: 4, ease: 'power2.out' }, 224)
        .set('#foot', { pointerEvents: 'auto' }, 228)
        .to({}, { duration: 4 }, 230);

      /* From the first word of the sentence, finishing as the showcase's black starts to rise. */
      timeline.to('#lead .wd .ff', { color: '#000', stagger: { amount: 19 }, duration: 3, ease: 'none' }, 64);
      /* Everything after the philosophy section moves along to make room for it. */
      timeline.shiftChildren(EXTRA, true, 176);
      timeline.shiftChildren(SHIFT, true, 77);

      /* These two are placed in final time, each starting a little before its section leaves, as
         the Philosophy one does. The brand and cursor change once the colour has reached the top. */
      reveal(toShowcase, 73 + SHIFT);
      timeline
        .to('#brand,#tag', { color: '#fff', duration: 1.8 }, 79 + SHIFT)
        .to('#cur', { '--cc': WH, duration: 3 }, 78 + SHIFT);
      reveal(toReferral, 127 + SHIFT);
      timeline
        .to('#svc', { opacity: 0, duration: 3 }, 131 + SHIFT)
        .to('#brand,#tag', { color: '#050505', duration: 1.8 }, 133 + SHIFT)
        .to('#cur', { '--cc': BK, duration: 3 }, 132 + SHIFT);

      /* Showcase → Services: both black, so the soft edge shows against the work it covers. */
      timeline.shiftChildren(SERVICES_ROOM, true, SERVICES_FROM);
      reveal(toServices, SERVICES_REVEAL);
      timeline
        .to('#carousel', { scale: 1.15, duration: SPREAD, ease: 'power1.in' }, SERVICES_REVEAL)
        .set('#carousel', { opacity: 0 }, SERVICES_REVEAL + SPREAD + 0.2);

      /* Philosophy → Process, once the horse has finished: the clip ends at PHIL_TO. */
      timeline.shiftChildren(PROCESS_ROOM, true, PROCESS_FROM);
      reveal(toProcess, PROCESS_REVEAL);
      timeline
        .set('#phil', { pointerEvents: 'none' }, PROCESS_REVEAL + 1)
        .to('nav a', { color: '#050505', duration: 1 }, PROCESS_REVEAL + 1)
        .to('#cur', { '--cc': BK, duration: 1 }, PROCESS_REVEAL + 1)
        /* Opacity too: the statement on screen declares itself visible, whatever its parent says. */
        .set('#phil', { visibility: 'hidden', opacity: 0 }, PROCESS_REVEAL + SPREAD + 0.2);
      tl = timeline;
    }

    /* Reduced motion: the same scroll sequence, opacity fades only, horse still. */
    function buildReduced() {
      if (disposed) return;
      fit();
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '#scroller',
          start: 'top top',
          end: 'bottom bottom',
          scrub: SCRUB,
        },
      });
      const WH = 'rgb(255,255,255)';
      const BK = 'rgb(5,5,5)';

      gsap.set('#phil .h2,#proc .h2', { rotationX: 0 });
      const { K1, K2, K3, K4, K5, K6, P } = starPositions();
      scene.r = 1;
      star.dataset.on = '';
      gsap.set(star, { xPercent: -50, yPercent: -50, opacity: 1, ...P(K2) });
      /* No flights: the same star fades out in one place and in at the next. */
      const move = (k: typeof K1, t: number) =>
        timeline
          .to(star, { opacity: 0, duration: 1 }, t - 1)
          .set(star, P(k), t)
          .to(star, { opacity: 1, duration: 1, immediateRender: false }, t);
      gsap.set(nav, { opacity: 0 });
      gsap.set('#hero', { opacity: 0 });
      gsap.set('.nm .w i', { opacity: 1, yPercent: 0 });
      gsap.set('#hero .l1 span,#hero .l2 span', { opacity: 1 });
      gsap.set('#hero p', { opacity: 1 });
      gsap.set('#meta', { opacity: 0 });
      gsap.set('#tag', { opacity: 0 });
      gsap.set(frame, { opacity: 1, background: 'transparent', scale: 1, borderRadius: '0px' });
      gsap.set(enq, { opacity: 0 });
      gsap.set('#foot', { opacity: 0 });

      const show = (s: string, a: number, b: number) => {
        timeline.set(s, { visibility: 'visible' }, a - 0.2)
          .to(s, { opacity: 1, duration: 2 }, a)
          .to(s, { opacity: 0, duration: 2 }, b)
          .set(s, { visibility: 'hidden' }, b + 2);
      };

      timeline.to('#hint', { opacity: 0, duration: 2 }, 0)
        .fromTo('#hz', { opacity: 0 }, { opacity: 1, duration: 3 }, 3)
        .to('#hz', { opacity: 0, duration: 3 }, 48)
        .to('#hero', { opacity: 1, duration: 2 }, 34)
        .to('#hero', { opacity: 0, duration: 2 }, 48)
        .to('#meta', { opacity: 1, duration: 2 }, 35)
        .to('#meta', { opacity: 0, duration: 2 }, 48)
        .set(brand, { scale: HEADER_SCALE, y: () => -window.innerHeight * 0.036 }, 50)
        .to('#tag', { opacity: 1, duration: 2 }, 50)
        .to('#brand,#tag', { color: '#fff', duration: 3 }, 77)
        .to('#brand,#tag', { color: '#050505', duration: 3 }, 131)
        .to('#brand,#tag', { color: '#fff', duration: 3 }, 192)
        .to('#brand,#tag', { color: '#050505', duration: 2 }, 214)
        .to(nav, { opacity: 1, duration: 2 }, 36)
        .to(nav, { opacity: 0, duration: 2 }, 54);

      timeline.to('#stage', { backgroundColor: '#ffffff', duration: 3 }, 55)
        .to('#cur', { '--cc': BK, duration: 3 }, 55);
      show('#intro', 59, 77);

      timeline.to('#stage', { backgroundColor: '#000000', duration: 3 }, 77)
        .to('#cur', { '--cc': WH, duration: 3 }, 77)
        .to('#carousel', { opacity: 1, duration: 3 }, 82)
        .to('#carousel', { opacity: 0, duration: 3 }, 104);

      /* Same places as the full sequence: by the intro text, the foot of the page, the corner
         during services, and back in the wordmark from the philosophy section on. */
      move(K5, 50);
      move(K3, 59);
      move(K4, 80);
      move(K1, 107);
      move(K4, 133);
      move(K5, 152);
      show('#svc', 107, 131);
      timeline.fromTo('#svc h2', { opacity: 0 }, { opacity: 1, duration: 2 }, 109)
        .to('#svc h2', { opacity: 0, duration: 2 }, 127);
      const svcState = { i: 0 };
      timeline.to(
        svcState,
        {
          i: SERVICES.length,
          duration: 16,
          ease: 'none',
          onUpdate: () => {
            onServiceChange(Math.min(SERVICES.length - 1, Math.floor(svcState.i)));
          },
        },
        109
      );

      timeline.to('#stage', { backgroundColor: '#ffffff', duration: 3 }, 131)
        .to('#cur', { '--cc': BK, duration: 3 }, 131);
      show('#ref', 135, 149);

      timeline.to('#stage', { backgroundColor: '#d82113', duration: 3 }, 150)
        .to('#cur', { '--cc': WH, duration: 3 }, 150)
        .to(nav, { opacity: 1, duration: 2 }, 155)
        .to('nav a', { color: '#f0ede5', duration: 3 }, 150)
        .to('#stage', { backgroundColor: '#d82113', duration: 1 }, 176);
      timeline.to('#lead .wd .ff', { color: '#000', stagger: { amount: 19 }, duration: 3 }, 64);

      timeline.set('#proc', { visibility: 'visible', opacity: 1 }, 176.8)
        .set('#proc', { visibility: 'hidden' }, 196);

      /* Process → Enquiry: fade only. */
      timeline.to('#stage', { backgroundColor: '#000000', duration: 3 }, 192)
        .to('#cur', { '--cc': WH, duration: 3 }, 192)
        .to('#page', { opacity: 0, duration: 3 }, 193)
        .set('#page', { visibility: 'hidden' }, 196)
        .set('#enq', { visibility: 'visible' }, 200)
        .to('#enq', { opacity: 1, duration: 3 }, 200)
        .to('#enq', { opacity: 0, duration: 2 }, 213.5)
        .set('#enq', { visibility: 'hidden' }, 216);

      timeline.to('#brand,#tag', { opacity: 0, duration: 2 }, 213.5)
        .to(star, { opacity: 0, duration: 2 }, 213.5)
        .set(brand, { scale: 1, y: footerBrand.y, '--fade': 1, color: '#050505' }, 216)
        .set('#tag', { y: footerBrand.motto, color: '#050505', fontSize: footerBrand.mottoSize }, 216)
        .set(star, { ...P(K6) }, 216)
        .to('#brand,#tag', { opacity: 1, duration: 3 }, 218)
        .to(star, { opacity: 1, duration: 3 }, 218);
      timeline.to('nav', { opacity: 0, duration: 2 }, 192.5)
        .set('#foot', { visibility: 'visible' }, 215.8)
        .to('#foot', { opacity: 1, duration: 4 }, 216)
        .set('#foot', { pointerEvents: 'auto' }, 222)
        .set(nav, { y: () => footerNavY() }, 217)
        .to('nav', { opacity: 1, duration: 3 }, 218)
        .to({}, { duration: 4 }, 230);
      timeline.shiftChildren(EXTRA, true, 176);
      timeline.shiftChildren(SHIFT, true, 77);
      timeline.shiftChildren(SERVICES_ROOM, true, SERVICES_FROM);
      timeline.shiftChildren(PROCESS_ROOM, true, PROCESS_FROM);
      /* In final time, so that it fades just as Process appears. */
      show('#phil', 156 + SHIFT + SERVICES_ROOM, PROCESS_REVEAL + SPREAD_REDUCED);
      timeline.to('nav a', { color: '#050505', duration: 1 }, PROCESS_REVEAL + SPREAD_REDUCED);
      tl = timeline;
    }

    document.fonts.ready.then(() => {
      if (disposed) return;
      ctx.add(() => {
        if (reduce) buildReduced();
        else build();
      });
      ScrollTrigger.refresh();
      if (window.location.hash === '#services') scrollToTime(112 + SHIFT + SERVICES_ROOM, 'auto');
      if (window.location.hash === '#enquiry') scrollToTime(ENQUIRY_AT, 'auto');
    });

    /* "Philosophy" / "Process" 3D flip: X -90° → 0°, 0.8s, re-armed every visit. */
    const flipEls = $$('#phil .h2,#proc .h2');
    const flipRanges: [number, number][] = [
      [156 + SHIFT + SERVICES_ROOM, PROCESS_REVEAL + SPREAD],
      [PROCESS_REVEAL + SPREAD, PROC_RANGE[1] + EXTRA + SHIFT + SERVICES_ROOM + PROCESS_ROOM],
    ];
    const flipped = [false, false];
    const flipTicker = () => {
      if (!tl || reduce) return;
      const t = tl.time();
      flipRanges.forEach(([from, to], i) => {
        const el = flipEls[i];
        if (!el) return;
        if (t >= from && t <= to && !flipped[i]) {
          flipped[i] = true;
          gsap.fromTo(
            el,
            { rotationX: -90 },
            {
              rotationX: 0,
              duration: 0.8,
              ease: 'power3.out',
              transformPerspective: 900,
              transformOrigin: '50% 100%',
              overwrite: 'auto',
            }
          );
        } else if ((t < from - 1 || t > to + 1) && flipped[i]) {
          flipped[i] = false;
          gsap.set(el, { rotationX: -90 });
        }
      });
    };
    gsap.ticker.add(flipTicker);

    /* The philosophy clip follows the scroll position itself (not the smoothed timeline), and a
       drag or a number there scrolls the page: one value, so the two can never disagree. */
    const PHIL_FROM = 158 + SHIFT + SERVICES_ROOM;
    const PHIL_TO = 174 + EXTRA + SHIFT + SERVICES_ROOM;
    const scrollRoom = () => document.documentElement.scrollHeight - window.innerHeight;
    let philAt = -1;
    const philTicker = () => {
      if (!tl) return;
      const t = (window.scrollY / scrollRoom()) * tl.duration();
      /* The phone bar stays off the first screens, the enquiry form and the footer. */
      const cta = t >= 46 && t < ENQUIRY_AT - 21 ? 'bar' : 'none';
      if (document.documentElement.dataset.cta !== cta) document.documentElement.dataset.cta = cta;
      /* A menu that has faded out must not still be clickable or tabbable. */
      const shown = +gsap.getProperty(nav, 'opacity') > 0.05 ? '' : 'hidden';
      if (nav.style.visibility !== shown) nav.style.visibility = shown;
      const at = Math.max(0, Math.min(1, (t - PHIL_FROM) / (PHIL_TO - PHIL_FROM)));
      if (at === philAt) return;
      philAt = at;
      window.dispatchEvent(new CustomEvent(PHILOSOPHY_PROGRESS, { detail: at }));
    };
    gsap.ticker.add(philTicker);
    const onPhilSeek = (e: Event) =>
      scrollToTime(PHIL_FROM + (e as CustomEvent<number>).detail * (PHIL_TO - PHIL_FROM), 'auto');
    window.addEventListener(PHILOSOPHY_SEEK, onPhilSeek);

    const W0 = window.innerWidth;
    const H0 = window.innerHeight;
    /* Phone toolbars change the height while scrolling, so only mouse screens rebuild for it. */
    const fine = window.matchMedia('(pointer:fine)').matches;
    let resizeTimer: number | undefined;
    const onResize = () => {
      if (window.innerWidth !== W0 || (fine && window.innerHeight !== H0)) {
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => window.location.reload(), 300);
      }
    };
    window.addEventListener('resize', onResize);

    const onMotionPref = () => window.location.reload();
    reducedQuery.addEventListener('change', onMotionPref);

    /* "View" in the service list scrolls to the enquiry form. */
    function scrollToTime(time: number, behavior: ScrollBehavior) {
      if (!tl) return;
      const d = tl.duration();
      if (!d) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.min(1, time / d) * max, behavior });
    }
    const onGotoEnquiry = () => scrollToTime(ENQUIRY_AT, reduce ? 'auto' : 'smooth');
    window.addEventListener('studio:enquiry', onGotoEnquiry);

    const horseTicker = () => {
      if (tl && !reduce) horse.update(tl.time());
    };
    gsap.ticker.add(horseTicker);

    /* Custom cursor */
    const qx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' });
    const qy = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
    const onMouseMove = (e: MouseEvent) => {
      qx(e.clientX);
      qy(e.clientY);
      const t = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-c]') : null;
      if (t && t.dataset.c) {
        cur.textContent = t.dataset.c;
        cur.classList.add('t');
      } else {
        cur.textContent = '';
        cur.classList.remove('t');
      }
    };
    window.addEventListener('mousemove', onMouseMove);
    if (window.matchMedia('(pointer:coarse)').matches) {
      cur.style.display = 'none';
    }

    const footerTicker = (_: number, delta: number) => {
      if (!tl) return;
      /* Fetch the horse while the visitor is still on the form. */
      if (tl.time() > ENQUIRY_AT - 73) footer.preload();
      footer.update(scene.r, delta);
    };
    gsap.ticker.add(footerTicker);

    return () => {
      disposed = true;
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('studio:enquiry', onGotoEnquiry);
      reducedQuery.removeEventListener('change', onMotionPref);
      gsap.ticker.remove(glTicker);
      gsap.ticker.remove(horseTicker);
      gsap.ticker.remove(philTicker);
      gsap.ticker.remove(revealTicker);
      delete document.documentElement.dataset.cta;
      window.removeEventListener(PHILOSOPHY_SEEK, onPhilSeek);
      gsap.ticker.remove(flipTicker);
      gsap.ticker.remove(footerTicker);
      footer.destroy();
      horse.destroy();
      ctx.revert();
      if (tl) {
        if (tl.scrollTrigger) tl.scrollTrigger.kill();
        tl.kill();
      }
      ScrollTrigger.getAll().forEach((st) => st.kill());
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
  }, [onProjectChange, onServiceChange]);
}
