'use client';

import { useEffect, useState } from 'react';
import { track } from '../../lib/analytics';
import { ASSETS } from '../../data/content';

/** Counts the enquiry once, and gives the star a spin when it is pressed. */
export function ThankYouStar() {
  const [turns, setTurns] = useState(1);

  useEffect(() => {
    /* After the consent component has had the chance to switch analytics on. */
    const id = window.setTimeout(() => {
      try {
        if (sessionStorage.getItem('sc-counted')) return;
        sessionStorage.setItem('sc-counted', '1');
      } catch {
        /* Storage blocked: count it anyway. */
      }
      track('enquiry_submitted');
    }, 0);
    return () => clearTimeout(id);
  }, []);

  return (
    <button type="button" className="spinStar" aria-label="Spin the star" onClick={() => setTurns((t) => t + 1)}>
      <img src={ASSETS.star} alt="" style={{ rotate: `${turns * 360}deg` }} />
    </button>
  );
}
