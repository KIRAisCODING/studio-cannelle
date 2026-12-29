'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { SITE } from '../config/site';
import { LEAD_MARK } from '../lib/analytics';
import { SERVICE_OPTIONS } from '../data/content';
import { LIMITS, readEnquiry, validateEnquiry, type Enquiry, type EnquiryErrors } from '../lib/validation';

const SERVICES = SERVICE_OPTIONS.map((o) => o.value);
const EMPTY: Enquiry = { name: '', email: '', service: '', message: '', contact: '' };
const ORDER: (keyof Enquiry)[] = ['name', 'email', 'service', 'message', 'contact'];

const PROBLEMS: Record<string, string> = {
  not_configured: 'Our form isn’t connected to an inbox yet, so this was not sent.',
  delivery_failed: 'We couldn’t deliver your enquiry. Nothing was sent. Please try again.',
  slow_down: 'Too many tries in a short while. Please wait a few minutes.',
  offline: 'We couldn’t reach the server. Check your connection and try again.',
  bad_request: 'Something was wrong with that request, so it was not sent.',
};

const mailto = (e: Enquiry) =>
  `mailto:${SITE.email}?subject=${encodeURIComponent(`Enquiry: ${e.name}`)}&body=${encodeURIComponent(
    `Name: ${e.name}\nEmail: ${e.email}\nService: ${e.service}\nWhatsApp: ${e.contact}\n\n${e.message}`
  )}`;

/** The enquiry form, on the home page and on /contact. Success is only what the server confirms. */
export function EnquiryForm({ submitLabel = 'Send enquiry →' }: { submitLabel?: string }) {
  const [values, setValues] = useState<Enquiry>(EMPTY);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [ddOpen, setDdOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [problem, setProblem] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    const close = () => setDdOpen(false);
    window.addEventListener('click', close);
    /* Coming back from the thank-you page restores this page as it was left. */
    const restore = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      busy.current = false;
      setStatus('idle');
      setValues(EMPTY);
    };
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  const set = (key: keyof Enquiry, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setProblem('');
    /* An error clears as soon as the field is put right. */
    setErrors((e) => {
      if (!e[key]) return e;
      const next = validateEnquiry(readEnquiry({ ...values, [key]: value }), SERVICES)[key];
      return { ...e, [key]: next };
    });
  };

  const focusFirst = (found: EnquiryErrors) => {
    const key = ORDER.find((k) => found[k]);
    if (key) form.current?.querySelector<HTMLElement>(`#enq-${key}`)?.focus({ preventScroll: true });
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy.current) return;
    const enquiry = readEnquiry(values);
    const found = validateEnquiry(enquiry, SERVICES);
    setErrors(found);
    setProblem('');
    if (Object.keys(found).length) return focusFirst(found);

    busy.current = true;
    setStatus('sending');
    const company = new FormData(e.currentTarget).get('company');
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...enquiry, company }),
        signal: AbortSignal.timeout(20_000),
      });
      const body = await res.json().catch(() => null);
      if (res.ok && body?.ok === true) {
        setStatus('sent');
        try {
          sessionStorage.setItem(LEAD_MARK, '1');
        } catch {
          /* Storage blocked: the enquiry is sent, it just goes uncounted. */
        }
        window.location.assign('/thank-you');
        return;
      }
      if (body?.errors) {
        setErrors(body.errors);
        focusFirst(body.errors);
      } else setProblem(body?.code in PROBLEMS ? body.code : 'delivery_failed');
    } catch {
      setProblem('offline');
    }
    busy.current = false;
    setStatus('idle');
  };

  const pick = (value: string) => {
    set('service', value);
    setDdOpen(false);
    form.current?.querySelector<HTMLElement>('#enq-service')?.focus({ preventScroll: true });
  };

  const toggle = (e: MouseEvent) => {
    e.stopPropagation();
    setDdOpen((open) => !open);
  };

  /* Arrows move through the menu, Escape closes it. */
  const menuKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const options = [...e.currentTarget.querySelectorAll<HTMLElement>('.ddo')];
    const at = options.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape' && ddOpen) {
      setDdOpen(false);
      e.currentTarget.querySelector<HTMLElement>('.ddt')?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!ddOpen) setDdOpen(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      const next = at < 0 ? 0 : (at + step + options.length) % options.length;
      /* The menu has to be visible before it can take focus. */
      requestAnimationFrame(() => options[next]?.focus({ preventScroll: true }));
    }
  };

  const field = (key: keyof Enquiry) => ({
    id: `enq-${key}`,
    name: key,
    value: values[key],
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `enq-${key}-error` : undefined,
  });

  const error = (key: keyof Enquiry) =>
    errors[key] ? (
      <span className="err" id={`enq-${key}-error`}>
        <b aria-hidden="true">!</b> {errors[key]}
      </span>
    ) : null;

  return (
    <form id="enqf" ref={form} onSubmit={submit} noValidate aria-busy={status === 'sending'}>
      <div className="fld">
        <label htmlFor="enq-name">Name</label>
        <input {...field('name')} placeholder="Your Name" autoComplete="name" maxLength={LIMITS.name} required onChange={(e) => set('name', e.target.value)} />
        {error('name')}
      </div>
      <div className="fld">
        <label htmlFor="enq-email">Email</label>
        <input {...field('email')} type="email" placeholder="Your email" autoComplete="email" maxLength={LIMITS.email} required onChange={(e) => set('email', e.target.value)} />
        {error('email')}
      </div>
      <div className={`fld lb dd${ddOpen ? ' open' : ''}${values.service ? ' has' : ''}`} onKeyDown={menuKeys}>
        <span id="enq-service-label">Services</span>
        <button
          type="button"
          className="ddt"
          id="enq-service"
          data-c="MENU"
          aria-haspopup="listbox"
          aria-expanded={ddOpen}
          aria-labelledby="enq-service-label ddv"
          aria-invalid={errors.service ? true : undefined}
          aria-describedby={errors.service ? 'enq-service-error' : undefined}
          onClick={toggle}
        >
          <span id="ddv">{values.service || 'Select from the menu…'}</span>
          <i aria-hidden="true">+</i>
        </button>
        <div className="ddp" role="listbox" aria-labelledby="enq-service-label">
          <div className="ddh" aria-hidden="true">
            <span>THE MENU</span>
            <span>PICK ONE</span>
          </div>
          {SERVICE_OPTIONS.map((opt) => (
            <button
              type="button"
              key={opt.num}
              className="ddo"
              role="option"
              aria-selected={values.service === opt.value}
              data-c="PICK"
              onClick={(e) => {
                e.stopPropagation();
                pick(opt.value);
              }}
            >
              <b aria-hidden="true">{opt.num}</b>
              <span>{opt.value}</span>
              <em aria-hidden="true">{opt.meta}</em>
            </button>
          ))}
        </div>
        {error('service')}
      </div>
      <div className="fld">
        <label htmlFor="enq-message">About your project</label>
        <textarea {...field('message')} rows={2} placeholder="What are we cooking up?" maxLength={LIMITS.message} required onChange={(e) => set('message', e.target.value)} />
        {error('message')}
      </div>
      <div className="fld">
        <label htmlFor="enq-contact">
          Messenger contact <small>(optional)</small>
        </label>
        <input {...field('contact')} type="tel" placeholder="Your WhatsApp" autoComplete="tel" maxLength={LIMITS.contact} onChange={(e) => set('contact', e.target.value)} />
        {error('contact')}
      </div>
      {/* Hidden from people; scripts that fill every field give themselves away. */}
      <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="send">
        <button type="submit" data-c="SEND" disabled={status !== 'idle'}>
          {status === 'idle' ? submitLabel : <><i className="spin" aria-hidden="true" /> Sending…</>}
        </button>
        <p className="consent-note">
          We use these details only to answer you. <a href="/privacy">Privacy</a>
        </p>
      </div>
      <p className="problem" role="alert">
        {problem && (
          <>
            <b aria-hidden="true">!</b> {PROBLEMS[problem]}{' '}
            <a href={mailto(readEnquiry(values))}>Send it by email instead</a>
          </>
        )}
      </p>
    </form>
  );
}
