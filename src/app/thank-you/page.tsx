import { cookies } from 'next/headers';
import { PageShell } from '../../components/site/PageShell';
import { ThankYouStar } from '../../components/site/ThankYou';
import { pageMetadata } from '../../lib/metadata';

export const metadata = pageMetadata({
  title: 'Thank You — StudioCannelle',
  description: 'Confirmation for enquiries sent to StudioCannelle.',
  path: '/thank-you',
  noindex: true,
});

export default async function ThankYouPage() {
  /* Set by the server only when it has accepted an enquiry. */
  const sent = (await cookies()).has('sc_sent');

  if (!sent)
    return (
      <PageShell sticky={false}>
        <div className="lede centre">
          <h1>Nothing sent yet.</h1>
          <p>This page appears after an enquiry reaches us. Yours can start here.</p>
          <div className="ctaRow">
            <a className="cta solid" href="/contact" data-cta="thankyou-start">Start a project ↗</a>
            <a className="cta" href="/">Back home</a>
          </div>
        </div>
      </PageShell>
    );

  return (
    <PageShell sticky={false}>
      <div className="lede centre thanks">
        <ThankYouStar />
        <h1>That’s a good start.</h1>
        <p>Your enquiry has reached StudioCannelle. Thank you for bringing us something interesting. We’ll be in touch.</p>
        <p className="next">
          <strong>What happens next:</strong> we read what you sent, then reply to your email, usually
          to set up a first conversation.
        </p>
        <div className="ctaRow">
          <a className="cta solid" href="/work" data-cta="thankyou-explore-work">Explore our work ↗</a>
          <a className="cta" href="/">Back home</a>
        </div>
      </div>
    </PageShell>
  );
}
