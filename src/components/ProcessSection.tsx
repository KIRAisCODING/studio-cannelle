'use client';

import { useState } from 'react';
import { PROCESS_STEPS } from '../data/content';

export function ProcessSection() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <section className="sec" id="proc">
      <div className="h2">PROCESS</div>
      <div className="rows" onMouseLeave={() => setActiveIdx(null)}>
        {PROCESS_STEPS.map((step, i) => (
          <div
            key={step.num}
            className={`row${activeIdx === i ? ' on' : ''}`}
            onMouseEnter={() => setActiveIdx(i)}
            onFocus={() => setActiveIdx(i)}
            tabIndex={0}
          >
            <div className="hd">
              <span className="v">{step.verb}</span>
              <span className="n">{step.num}</span>
              <span className="nm2">{step.name}</span>
            </div>
            <div className="bd">
              <div>
                <strong>{step.heading}</strong>
                {step.tagline}
              </div>
              <div>
                {step.col2[0]}
                <br />
                <br />
                {step.col2[1]}
              </div>
              <div>{step.col3}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
