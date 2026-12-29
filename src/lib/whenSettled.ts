/*
 * For what the first screen does not show: run once the page has had a moment after loading, or at
 * the visitor's first sign of moving on, whichever comes first. Returns a cancel function.
 */
const SIGNS = ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
const AFTER_LOAD_MS = 2500;

export function whenSettled(run: () => void) {
  let timer = 0;
  const cancel = () => {
    clearTimeout(timer);
    window.removeEventListener('load', wait);
    SIGNS.forEach((s) => window.removeEventListener(s, go));
  };
  const go = () => {
    cancel();
    run();
  };
  const wait = () => {
    timer = window.setTimeout(go, AFTER_LOAD_MS);
  };
  SIGNS.forEach((s) => window.addEventListener(s, go, { passive: true }));
  if (document.readyState === 'complete') wait();
  else window.addEventListener('load', wait);
  /* Arriving part-way down (a reload, or /#services): it is needed now. */
  if (window.scrollY > 0 || window.location.hash) timer = window.setTimeout(go, 0);
  return cancel;
}
