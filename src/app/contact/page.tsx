import { JsonLd } from '../../components/site/JsonLd';
import { EnquiryForm } from '../../components/EnquiryForm';
import { ContactDetails } from '../../components/site/ContactDetails';
import { PageShell } from '../../components/site/PageShell';
import { pageMetadata } from '../../lib/metadata';

const PAGE = {
  path: '/contact',
  name: 'Start a Project — StudioCannelle',
  description:
    'Tell StudioCannelle about your branding, packaging, website or content project. Send an enquiry, email us, or call the studio in Mumbai.',
};

export const metadata = pageMetadata({ title: PAGE.name, description: PAGE.description, path: PAGE.path });

export default function ContactPage() {
  return (
    <PageShell current="CONTACT" sticky={false}>
      <JsonLd {...PAGE} type="ContactPage" crumb="Contact" />
      <div className="lede">
        <h1>Start a project</h1>
        <p>Let’s make some good stuff together. Fill out the form and we’ll get back to you soon.</p>
      </div>
      <div className="contactCols">
        <EnquiryForm submitLabel="Send an enquiry →" />
        <ContactDetails />
      </div>
    </PageShell>
  );
}
