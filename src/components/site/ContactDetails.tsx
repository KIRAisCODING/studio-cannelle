import { SITE } from '../../config/site';
import { FOOTER_CONTACTS, SOCIAL_LINKS } from '../../data/content';

export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, '')}`;

export function ContactDetails() {
  const social = SOCIAL_LINKS.filter((link) => link.href);
  return (
    <address className="contactList">
      <p>
        <span>Mail us at</span>
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
      </p>
      {FOOTER_CONTACTS.map((person) => (
        <p key={person.name}>
          <span>{person.name}</span>
          <a href={telHref(person.phone)}>{person.phone}</a>
        </p>
      ))}
      <p>
        <span>{SITE.address ? 'Studio address' : 'Based in'}</span>
        {SITE.address || SITE.city}
      </p>
      {social.length > 0 && (
        <p>
          <span>Elsewhere</span>
          {social.map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
              {link.label}{' '}
            </a>
          ))}
        </p>
      )}
    </address>
  );
}
