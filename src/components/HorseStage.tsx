import type { CSSProperties } from 'react';
import { FRAME_HEIGHT, FRAME_WIDTH } from '../hooks/inkHorse';

/** Fixed values (not random) so the server and browser render the same speed lines. */
const SPEED_LINES: CSSProperties[] = Array.from({ length: 9 }, (_, i) => ({
  top: `${30 + i * 6.5 + ((i * 7) % 3)}%`,
  left: '62%',
  width: `${14 + ((i * 11) % 16)}vw`,
  animationDuration: `${0.9 + ((i * 5) % 9) / 10}s`,
  animationDelay: `-${((i * 13) % 20) / 10}s`,
  opacity: 0.25 + ((i * 3) % 9) / 22,
}));

/** Ink-brush horse; motion lives in hooks/inkHorse.ts and the scroll timeline. */
export function HorseStage() {
  return (
    <>
      <svg width="0" height="0" aria-hidden="true">
        <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence id="tb" type="fractalNoise" baseFrequency=".016 .02" numOctaves={2} seed={4} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={7} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation=".6" />
        </filter>
      </svg>
      <div id="horse" aria-hidden="true">
        <div id="hz">
          {SPEED_LINES.map((style, i) => (
            <i key={i} className="spd" style={style} />
          ))}
          <div id="hb">
            <canvas id="ht" className="hl tr" width={FRAME_WIDTH} height={FRAME_HEIGHT} />
            <div id="hm">
              <canvas id="hc" className="hl" width={FRAME_WIDTH} height={FRAME_HEIGHT} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
