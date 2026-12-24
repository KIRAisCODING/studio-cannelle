import { ASSETS, NAV_ITEMS, openMailto } from '../data/content';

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

export function Navigation() {
  const handleCta = (e) => {
    e.preventDefault();
    openMailto('Start a collaboration');
  };

  return (
    <>
      <a id="cta" href="#" data-c="" onClick={handleCta}>
        <span>START COLLABORATION</span>
        <span>CONTACT</span>
      </a>
      <nav>
        {NAV_ITEMS.map((item) => (
          <a key={item}>{item}</a>
        ))}
      </nav>
    </>
  );
}
