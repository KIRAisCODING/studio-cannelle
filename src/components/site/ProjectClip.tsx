'use client';

import { useEffect, useRef, useState } from 'react';
import { track } from '../../lib/analytics';

/** A project's screen recording: its poster first, the video only when it is on screen. */
export function ProjectClip({ video, poster, label, project }: { video: string; poster: string; label: string; project: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle');
  const [manual, setManual] = useState(false);

  /* A project counts as viewed after a second mostly on screen, once per page load. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (!entry.isIntersecting) return;
        timer = window.setTimeout(() => {
          track('portfolio_view', { project });
          seen.disconnect();
        }, 1000);
      },
      { threshold: 0.6 }
    );
    seen.observe(el);
    return () => {
      clearTimeout(timer);
      seen.disconnect();
    };
  }, [project]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setManual(true);
      return;
    }
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return el.pause();
        if (!el.currentSrc) setState('loading');
        if (!el.src) el.src = video;
        el.play().catch(() => setManual(true));
      },
      { threshold: 0.35 }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [video]);

  return (
    <div className={`clip${state === 'loading' ? ' loading' : ''}`}>
      <video
        ref={ref}
        src={manual ? video : undefined}
        poster={poster}
        controls={manual}
        muted
        loop
        playsInline
        preload="none"
        width={1280}
        height={720}
        aria-label={label}
        onWaiting={() => setState('loading')}
        onPlaying={() => setState('ready')}
        onCanPlay={() => setState('ready')}
        onError={() => setState('failed')}
      />
      {state === 'loading' && <span className="clipNote" role="status"><i className="spin" aria-hidden="true" /> Loading video</span>}
      {state === 'failed' && <span className="clipNote" role="status">This video couldn’t load.</span>}
    </div>
  );
}
