import type { Metadata } from 'next';
import { ServiceRowsActivator } from '../../components/ServiceRowsActivator';
import { ServicesHeadline } from '../../components/ServicesHeadline';
import { ASSETS, SERVICES, TAG_WORDS } from '../../data/content';

export const metadata: Metadata = { title: 'Services — Studio Cannelle' };

export default function ServicesPage() {
  return (
    <main className="svcp">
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
                  alt={`${service.title} work sample`}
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
        <a href="/#enquiry">Start a project →</a>
      </div>
    </main>
  );
}
