/* The enquiry rules, shared by the form in the browser and the server that receives it. */

export interface Enquiry {
  name: string;
  email: string;
  service: string;
  message: string;
  contact: string;
}

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

export const LIMITS = { name: 80, email: 254, message: 2000, contact: 40 };

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/;

/** Anything at all in; a trimmed, typed enquiry out. */
export function readEnquiry(input: unknown): Enquiry {
  const data = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const text = (key: string) => (typeof data[key] === 'string' ? (data[key] as string).trim() : '');
  return {
    name: text('name'),
    email: text('email'),
    service: text('service'),
    message: text('message'),
    contact: text('contact'),
  };
}

export function validateEnquiry(e: Enquiry, services: readonly string[]): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!e.name) errors.name = 'Please tell us your name.';
  else if (e.name.length < 2 || e.name.length > LIMITS.name) errors.name = `Use 2 to ${LIMITS.name} characters.`;
  if (!e.email) errors.email = 'Please add your email so we can reply.';
  else if (e.email.length > LIMITS.email || !EMAIL.test(e.email)) errors.email = 'That email doesn’t look complete, like name@company.com.';
  if (!services.includes(e.service)) errors.service = 'Please pick a service from the menu.';
  if (!e.message) errors.message = 'Tell us a little about your project.';
  else if (e.message.length < 10) errors.message = 'A few more words, please (10 characters or more).';
  else if (e.message.length > LIMITS.message) errors.message = `Keep it under ${LIMITS.message} characters.`;
  if (e.contact) {
    const digits = e.contact.replace(/\D/g, '').length;
    if (e.contact.length > LIMITS.contact || !/^[\d\s()+.-]+$/.test(e.contact) || digits < 7)
      errors.contact = 'Use a phone number, like +91 98765 43210, or leave it empty.';
  }
  return errors;
}
