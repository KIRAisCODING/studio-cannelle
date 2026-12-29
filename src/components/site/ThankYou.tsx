'use client';

import { useEffect, useState } from 'react';
import { LEAD_MARK, track } from '../../lib/analytics';
import { ASSETS } from '../../data/content';

/** Counts the lead once, and gives the star a spin when it is pressed. */
export function ThankYouStar() {
  const [turns, setTurns] = useState(1);

  useEffect(() => {
    /* After the consent component has had the chance to switch analytics on. */
    const id = window.setTimeout(() => {
      /* The form leaves this mark only when the server accepted an enquiry. Taking it away here
         means a reload, or a visit by address, is never counted as a lead. */
      try {
        if (!sessionStorage.getItem(LEAD_MARK)) return;
        sessionStorage.removeItem(LEAD_MARK);
      } catch {
        return;
      }
      track('generate_lead');
    }, 0);
    return () => clearTimeout(id);
  }, []);

  return (
    <button type="button" className="spinStar" aria-label="Spin the star" onClick={() => setTurns((t) => t + 1)}>
      <img src={ASSETS.star} alt="" style={{ rotate: `${turns * 360}deg` }} />
    </button>
  );
}
