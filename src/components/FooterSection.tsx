import { SITE } from '../config/site';
import { FOOTER_CONTACTS, SOCIAL_LINKS } from '../data/content';
import { LegalLinks } from './site/LegalLinks';

/** The closing scene. Its gradient and horse are drawn by hooks/footerScene.ts. */
export function FooterSection() {
  return (
    <section className="sec" id="foot">
      <canvas id="footGl" aria-hidden="true" />
      <canvas id="footHorse" width={624} height={420} role="img" aria-label="A red horse galloping" />

      <address className="footContact">
        {FOOTER_CONTACTS.map((person) => (
          <p key={person.name}>
            <span>{person.name}</span>
            <a href={`tel:${person.phone.replace(/\s/g, '')}`} data-c="">
              {person.phone}
            </a>
          </p>
        ))}
        <p>
          <span>Mail us at</span>
          <a href={`mailto:${SITE.email}`} data-c="">
            {SITE.email}
          </a>
        </p>
        <p className="footPlace">{SITE.address || SITE.city}</p>
      </address>

      <ul className="footSocial">
        {SOCIAL_LINKS.map((link) => (
          <li key={link.label}>
            {/* Without an address yet, the name shows but is not a link. */}
            {link.href ? (
              <a href={link.href} target="_blank" rel="noreferrer" data-c="">
                {link.label}
              </a>
            ) : (
              <span data-c="">{link.label}</span>
            )}
          </li>
        ))}
      </ul>

      <LegalLinks />
    </section>
  );
}
