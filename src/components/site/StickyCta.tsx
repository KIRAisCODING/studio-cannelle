/** Phones only. On the home page the scroll decides when it shows (html[data-cta]). */
export function StickyCta({ home = false }: { home?: boolean }) {
  return (
    <a className={`stickyCta${home ? ' onHome' : ''}`} href="/contact" data-cta="sticky-start-a-project" data-c="">
      Start a project <span aria-hidden="true">↗</span>
    </a>
  );
}
