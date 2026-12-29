'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ASSETS, mailtoHref } from '../data/content';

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

  /* A real mail link; the click just must not also tear the coupon. */
  const handleRefer = (e: MouseEvent) => e.stopPropagation();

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
          <p className="off">10%</p>
          <p className="per">Off for each referral</p>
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
          <a href={mailtoHref('Referral — Studio Cannelle')} id="refer" data-c="SEND" onClick={handleRefer}>
            REFER A BRAND →
          </a>
        </div>
        <span className="rip">RIP HERE</span>
      </div>
      <div className="rt2">
        <h2>For Brands</h2>
        <p>
          Design &amp; Development for daring brands who seek something beyond
          extraordinary
        </p>
      </div>
    </section>
  );
}
