'use client';

import { useState } from 'react';
import { PHILOSOPHY } from '../data/content';

export function PhilosophySection() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <section className="sec" id="phil">
      <div className="h2">PHILOSOPHY</div>
      <div className="boxes" onMouseLeave={() => setActiveIdx(null)}>
        {PHILOSOPHY.map((item, i) => {
          const isOn = activeIdx === i;
          return (
            <div
              key={item.num}
              className={`bx${isOn ? ' on' : ''}`}
              onMouseEnter={() => setActiveIdx(i)}
            >
              <div className="im">
                <img src={item.image} alt="" />
              </div>
              <div className="t">
                {item.label} <em>{item.num}</em>
              </div>
              <div className="cap" style={{ opacity: isOn ? 1 : 0 }}>
                <h3>{item.title}</h3>
                {item.body}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
