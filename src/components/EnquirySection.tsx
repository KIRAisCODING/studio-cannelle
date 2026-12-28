import { EnquiryForm } from './EnquiryForm';

export function EnquirySection() {
  return (
    <section id="enq">
      <div className="enq-in">
        <div className="ey">
          <h2>Let’s make some good stuff together</h2>
          <p>Fill out the form below and we’ll get back to you soon!</p>
        </div>
        <EnquiryForm />
      </div>
    </section>
  );
}
