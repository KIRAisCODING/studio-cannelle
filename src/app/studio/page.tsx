import { JsonLd } from '../../components/site/JsonLd';
import { PHILOSOPHY_STOPS } from '../../components/philosophy/stops';
import { PageShell } from '../../components/site/PageShell';
import { INTRO_TEXT, PROCESS_STEPS } from '../../data/content';
import { pageMetadata } from '../../lib/metadata';

const PAGE = {
  path: '/studio',
  name: 'About StudioCannelle — Independent Creative Studio',
  description:
    'Meet StudioCannelle, a creative studio in Mumbai. What we believe about brands, and the four steps we take from the first conversation to launch.',
};

export const metadata = pageMetadata({ title: PAGE.name, description: PAGE.description, path: PAGE.path });

const intro = INTRO_TEXT.replace(/ \{\d\}/g, '');

export default function StudioPage() {
  return (
    <PageShell current="STUDIO">
      <JsonLd {...PAGE} type="AboutPage" crumb="Studio" />
      <div className="lede">
        <h1>The studio</h1>
        <p>{intro}</p>
      </div>
      <figure className="horseFig">
        <img
          src="/assets/philosophy/horse/1280/000.webp"
          alt="A black horse, the studio’s recurring motif"
          width={1280}
          height={720}
          decoding="async"
        />
      </figure>
      <section aria-labelledby="believe">
        <h2 id="believe" className="label">Philosophy</h2>
        <ul className="statements">
          {PHILOSOPHY_STOPS.map((stop) => (
            <li key={stop.name}>
              <h3>{stop.headline}</h3>
              <p>{stop.description}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="how">
        <h2 id="how" className="label">Process</h2>
        <ol className="steps">
          {PROCESS_STEPS.map((step) => (
            <li key={step.num}>
              <h3>{step.num} {step.name}</h3>
              <p className="tagline">{step.tagline}</p>
              {step.col2.map((line) => <p key={line}>{line}</p>)}
            </li>
          ))}
        </ol>
      </section>
      <div className="ctaRow">
        <a className="cta solid" href="/contact" data-cta="studio-work-with-us">Work with us ↗</a>
      </div>
    </PageShell>
  );
}
