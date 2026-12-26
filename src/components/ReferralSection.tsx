'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ASSETS, openMailto } from '../data/content';

export function ReferralSection() {
  const [torn, setTorn] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleRip = () => {
    setTorn(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setTorn(false), 2400);
  };

  const handleRefer = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openMailto('Referral — Studio Cannelle');
  };

  return (
    <section className="sec" id="ref">
      <div className={`cpn${torn ? ' torn' : ''}`} data-c="RIP IT" onClick={handleRip}>
        <div className="a">
          <span className="tp">&apos;26</span>
          <span className="vt">R—K Referrals</span>
          <img src={ASSETS.couponMark} alt="" />
        </div>
        <div className="b">
          <div className="tp">
            <span>COUPON</span>
            <span>TYPE #232-A-REFER</span>
          </div>
          <h5>10%</h5>
          <h6>Off for each referral</h6>
          <ol>
            <li>
              <b>01</b>Refer a brand you believe in
            </li>
            <li>
              <b>02</b>They sign with Studio Cannelle
            </li>
            <li>
              <b>03</b>You save 10% on your next project
            </li>
          </ol>
          <div className="bar" />
          <a href="#" id="refer" data-c="SEND" onClick={handleRefer}>
            REFER A BRAND →
          </a>
        </div>
        <span className="rip">RIP HERE</span>
      </div>
      <div className="rt2">
        <h3>For Brands</h3>
        <p>
          Design &amp; Development for daring brands who seek something beyond
          extraordinary
        </p>
      </div>
    </section>
  );
}
