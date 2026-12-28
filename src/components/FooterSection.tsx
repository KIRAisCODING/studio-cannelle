import { FOOTER_CONTACTS, FOOTER_EMAIL, SOCIAL_LINKS } from '../data/content';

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
          <a href={`mailto:${FOOTER_EMAIL}`} data-c="">
            {FOOTER_EMAIL}
          </a>
        </p>
      </address>

      <ul className="footSocial">
        {SOCIAL_LINKS.map((link) => (
          <li key={link.label}>
            {/* Without an address yet, the name shows but is not a link. */}
            <a href={link.href || undefined} target="_blank" rel="noreferrer" data-c="">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
