'use client';

import { useEffect, useState, type FormEvent, type MouseEvent } from 'react';
import { SERVICE_OPTIONS, openMailto } from '../data/content';

export function EnquirySection() {
  const [ddOpen, setDdOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');

  useEffect(() => {
    const close = () => setDdOpen(false);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name');
    const email = formData.get('email');
    const svc = formData.get('svc');
    const wa = formData.get('wa');
    openMailto(
      'Enquiry — ' + name,
      `Name: ${name}\nEmail: ${email}\nService: ${svc}\nWhatsApp: ${wa}`
    );
  };

  const toggleDropdown = (e: MouseEvent) => {
    e.stopPropagation();
    setDdOpen((prev) => !prev);
  };

  const selectOption = (e: MouseEvent, value: string) => {
    e.stopPropagation();
    setSelectedService(value);
    setDdOpen(false);
  };

  return (
    <section id="enq">
      <div className="enq-in">
        <div className="ey">
          <h2>Let’s make some good stuff together</h2>
          <p>Fill out the form below and we’ll get back to you soon!</p>
        </div>
        <form id="enqf" onSubmit={handleSubmit}>
          <label>
            Name
            <input name="name" placeholder="Your Name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" placeholder="Your email" required />
          </label>
          <div
            className={`lb dd${ddOpen ? ' open' : ''}${selectedService ? ' has' : ''}`}
          >
            Services
            <input type="hidden" name="svc" id="dsv" value={selectedService} />
            <button
              type="button"
              className="ddt"
              data-c="MENU"
              onClick={toggleDropdown}
            >
              <span id="ddv">{selectedService || 'Select from the menu…'}</span>
              <i>+</i>
            </button>
            <div className="ddp">
              <div className="ddh">
                <span>THE MENU</span>
                <span>PICK ONE</span>
              </div>
              {SERVICE_OPTIONS.map((opt) => (
                <div
                  key={opt.num}
                  className="ddo"
                  data-v={opt.value}
                  data-c="PICK"
                  onClick={(e) => selectOption(e, opt.value)}
                >
                  <b>{opt.num}</b>
                  <span>{opt.value}</span>
                  <em>{opt.meta}</em>
                </div>
              ))}
            </div>
          </div>
          <label>
            Messenger contact
            <input name="wa" placeholder="Your WhatsApp" />
          </label>
          <button type="submit" data-c="SEND">
            Send enquiry →
          </button>
        </form>
      </div>
    </section>
  );
}
