import type { Metadata } from 'next';
import { ASSETS, SERVICES, TAG_WORDS } from '../../data/content';

export const metadata: Metadata = { title: 'Services — Studio Cannelle' };

export default function ServicesPage() {
  return (
    <main className="svcp">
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
        We do everything you need
        <br />
        To make your brand bloom
      </h1>
      <ol>
        {SERVICES.map((service) => (
          <li key={service.title}>
            <h2>{service.title}</h2>
            <div className="items">
              {service.items.map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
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
