import { ASSETS } from '../data/content';

export function FooterSection() {
  return (
    <section className="sec" id="foot">
      <div
        className="ph"
        style={{ backgroundImage: `url(${ASSETS.footerSunset})` }}
      />
      <canvas id="dust" />
    </section>
  );
}
