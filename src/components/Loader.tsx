'use client';

import { useEffect, useState } from 'react';
import { ASSETS } from '../data/content';

const MIN_MS = 1600;
const MAX_MS = 5000;

/** Opening screen: the chrome star on red, until the page has loaded. */
export function Loader() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const start = performance.now();
    let timer: number | undefined;
    const finish = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => setDone(true), Math.max(0, MIN_MS - (performance.now() - start)));
    };
    const fallback = window.setTimeout(() => setDone(true), MAX_MS);
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish);
    return () => {
      clearTimeout(timer);
      clearTimeout(fallback);
      window.removeEventListener('load', finish);
    };
  }, []);

  return (
    <div id="loader" className={done ? 'done' : undefined} aria-hidden="true">
      <img src={ASSETS.star} alt="" />
    </div>
  );
}
