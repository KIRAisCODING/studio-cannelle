import { JsonLd } from '../../components/site/JsonLd';
import { Navigation } from '../../components/Navigation';
import { ServiceRowsActivator } from '../../components/ServiceRowsActivator';
import { ServicesHeadline } from '../../components/ServicesHeadline';
import { LegalLinks } from '../../components/site/LegalLinks';
import { SiteCursor } from '../../components/site/SiteCursor';
import { StickyCta } from '../../components/site/StickyCta';
import { pageMetadata } from '../../lib/metadata';
import { ASSETS, SERVICES, TAG_WORDS } from '../../data/content';

const PAGE = {
  path: '/services',
  name: 'Branding & Digital Experiences — StudioCannelle',
  description:
    'Creative direction, branding, UI/UX and website design, content and packaging design. See what StudioCannelle can make for your brand.',
};

export const metadata = pageMetadata({ title: PAGE.name, description: PAGE.description, path: PAGE.path });

export default function ServicesPage() {
  return (
    <main className="svcp hasSticky">
      <JsonLd {...PAGE} crumb="Services" />
      <ServiceRowsActivator />
      <header>
        <a className="wordmark" href="/">
          STUDIO
          <span className="gap">
            <img src={ASSETS.star} alt="" />
          </span>
          CANNELLE
        </a>
        <div className="tags">
          {TAG_WORDS.map((word) => (
            <span key={word}>{word}</span>
          ))}
        </div>
      </header>
      <h1>
        <ServicesHeadline />
      </h1>
      <ol>
        {SERVICES.map((service) => (
          // Focusable so keyboard users get the same reveal as a mouse.
          <li key={service.title} tabIndex={service.image ? 0 : undefined}>
            <div>
              <h2>{service.title}</h2>
              <p className="blurb">{service.blurb}</p>
            </div>
            <div className="items">
              {service.items.map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
            {service.image && (
              <figure className="shot">
                <img
                  src={service.image.src}
                  width={service.image.width}
                  height={service.image.height}
                  alt={service.image.alt}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            )}
          </li>
        ))}
      </ol>
      <div className="actions">
        <a href="/#services">← Back</a>
        <a href="/contact" data-cta="services-discuss-your-project">Discuss your project →</a>
      </div>
      <footer className="pageFoot">
        <LegalLinks />
      </footer>
      <StickyCta />
      <Navigation current="SERVICES" className="siteNav" />
      <SiteCursor />
    </main>
  );
}
