import { CookieSettings } from '../../components/site/CookieSettings';
import { LegalPage } from '../../components/site/LegalPage';
import { LEGAL } from '../../config/site';
import { pageMetadata } from '../../lib/metadata';

export const metadata = pageMetadata({
  title: 'Privacy Policy — StudioCannelle',
  description:
    'What StudioCannelle collects through its enquiry form and website, how cookies and analytics are handled, and how to ask for your details to be removed.',
  path: '/privacy',
  noindex: !LEGAL.reviewed,
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={`This policy describes how ${LEGAL.entity}, trading as StudioCannelle (“we”), handles information about visitors to this website.`}
      clauses={[
        {
          title: 'What you give us',
          body: (
            <>
              <p>The enquiry form asks for your name, email address, the service you are interested in and a description of your project. A WhatsApp or phone number is optional.</p>
              <p>If you email, call or message us, we receive what you choose to send. “Refer a brand” opens your own email app; nothing is sent until you send it.</p>
            </>
          ),
        },
        {
          title: 'How we use it',
          body: <p>To answer your enquiry, discuss and prepare a project, and keep the records a project needs. Legal basis for processing: [TO BE CONFIRMED].</p>,
        },
        {
          title: 'Where it goes',
          body: (
            <>
              <p>The website sends each enquiry on to us through {LEGAL.mailProvider}. The website itself has no enquiry database.</p>
              <p>The site is hosted by {LEGAL.hosting}. A host usually keeps technical logs, such as IP address and browser, and the form also holds IP addresses in memory for a few minutes to stop floods of messages.</p>
              <p>Other sharing: [TO BE CONFIRMED: who else receives enquiry details, and any transfer outside your country].</p>
            </>
          ),
        },
        {
          title: 'Cookies and storage',
          body: (
            <>
              <p>Strictly necessary: your cookie choice, stored in your browser for six months, and a ten-minute cookie that lets the thank-you page confirm your enquiry.</p>
              <p>Analytics: optional, and loaded only after you accept it. Provider: [TO BE CONFIRMED]. We do not send your name, email or enquiry text to analytics.</p>
              <p>No advertising trackers are installed. The site’s fonts, images and videos are served from the site itself.</p>
              <p><CookieSettings /></p>
            </>
          ),
        },
        { title: 'How long we keep it', body: <p>{LEGAL.retention}.</p> },
        {
          title: 'Security',
          body: <p>[TO BE CONFIRMED: the measures actually in place for the inbox and any tools that hold enquiries]. No method of sending or storing information is completely secure.</p>,
        },
        {
          title: 'Your choices and rights',
          body: <p>You can ask to see, correct or delete the details we hold about you, or withdraw consent, by writing to us. Which statutory rights apply depends on {LEGAL.jurisdiction}.</p>,
        },
        {
          title: 'Changes',
          body: <p>If this policy changes, the new version will be published on this page with a new effective date.</p>,
        },
      ]}
    />
  );
}
