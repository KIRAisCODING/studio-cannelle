import { useMemo } from 'react';

export function HorseStage() {
  const speedLines = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        key: i,
        style: {
          top: `${30 + i * 6.5 + Math.random() * 3}%`,
          left: '62%',
          width: `${14 + Math.random() * 16}vw`,
          animationDuration: `${0.9 + Math.random() * 0.9}s`,
          animationDelay: `-${Math.random() * 2}s`,
          opacity: 0.25 + Math.random() * 0.4,
        },
      })),
    []
  );

  return (
    <div id="horse">
      <div id="hz">
        {speedLines.map((line) => (
          <i key={line.key} className="spd" style={line.style} />
        ))}
        <i className="gsh" />
        <div id="hb">
          <canvas id="ht" className="hl tr" width={900} height={746} />
          <div id="hm">
            <canvas id="hc" className="hl" width={900} height={746} />
          </div>
        </div>
      </div>
    </div>
  );
}
