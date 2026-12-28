'use client';

import { useEffect, useState } from 'react';
import { SERVICES } from '../data/content';
import { ServicesHeadline } from './ServicesHeadline';

interface ServicesProps {
  /** Service highlighted by scroll progress; hover overrides it. */
  activeIndex?: number;
}

export function ServicesSection({ activeIndex = 0 }: ServicesProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? activeIndex;

  useEffect(() => setHovered(null), [activeIndex]);

  const goToEnquiry = () => {
    window.dispatchEvent(new CustomEvent('studio:enquiry'));
  };

  return (
    <section className="sec" id="svc">
      <h2>
        <ServicesHeadline />
      </h2>
      <div className="svc-stage">
        <div className="svc-media" aria-hidden="true">
          {SERVICES.map((service, i) =>
            service.image ? (
              <img
                key={service.title}
                src={service.image.src}
                alt=""
                className={i === active ? 'on' : undefined}
                loading="eager"
                decoding="async"
              />
            ) : null
          )}
        </div>
        <ul className="svc-list" onMouseLeave={() => setHovered(null)}>
          {SERVICES.map((service, i) => {
            const label = service.title.toUpperCase();
            const on = i === active;
            return (
              <li
                key={label}
                className={`svc-row${on ? ' on' : ''}`}
                onMouseEnter={() => setHovered(i)}
              >
                <button type="button" className="svc-hit" onClick={goToEnquiry}>
                  <span className="svc-name">{label}</span>
                </button>
                <span className="svc-view" aria-hidden={!on}>
                  View
                </span>
              </li>
            );
          })}
        </ul>
        <a className="svc-all" href="/services">
          See all
        </a>
      </div>
    </section>
  );
}
