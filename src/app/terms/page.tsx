import { LegalPage } from '../../components/site/LegalPage';
import { LEGAL } from '../../config/site';
import { pageMetadata } from '../../lib/metadata';

export const metadata = pageMetadata({
  title: 'Terms & Conditions — StudioCannelle',
  description:
    'The terms for working with StudioCannelle: proposals, payments, revisions, ownership of the work, cancellation and support after launch.',
  path: '/terms',
  noindex: !LEGAL.reviewed,
});

const p = (...lines: string[]) => <>{lines.map((line) => <p key={line}>{line}</p>)}</>;

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      intro={`These terms set out how ${LEGAL.entity}, trading as StudioCannelle (“the studio”), works with its clients. A signed proposal or agreement takes priority where it says something different.`}
      clauses={[
        { title: 'Services', body: p('Creative direction, branding, UI/UX and website design and development, content, packaging design and automation. The exact scope, deliverables and timeline for a project are set out in its proposal.') },
        { title: 'Proposals and acceptance', body: p('Work begins once the proposal has been accepted in writing and any deposit has been received. Proposals are valid for [TO BE CONFIRMED: number of days].') },
        { title: 'Fees, invoices and payment', body: p('Fees are stated in the proposal. Invoices are due within [TO BE CONFIRMED: payment period]. Taxes are added where they apply. Late payment: [TO BE CONFIRMED].') },
        { title: 'Deposits and milestones', body: p('A deposit of [TO BE CONFIRMED: percentage] is due before work starts, with further payments at the milestones in the proposal. Whether a deposit is refundable: [TO BE CONFIRMED].') },
        { title: 'Revisions', body: p('Each proposal states how many rounds of revisions are included. Further rounds are charged at [TO BE CONFIRMED: rate].') },
        { title: 'Changes to scope', body: p('Requests outside the agreed scope are quoted separately and start once approved in writing. They may move the timeline.') },
        { title: 'Delays and client responsibilities', body: p('The client provides content, access, feedback and approvals on time, and confirms it has the right to use everything it supplies. Delays on the client’s side move the delivery dates.') },
        { title: 'Cancellation and termination', body: p('Either party may end a project with [TO BE CONFIRMED: notice period] written notice. Work done up to that date is payable.') },
        { title: 'Intellectual property', body: p('Ownership of the final approved deliverables passes to the client once all fees have been paid. Unused concepts, working files and the studio’s own tools and methods remain the studio’s. [TO BE CONFIRMED: assignment or licence.]') },
        { title: 'Portfolio use', body: p('The studio may show completed work in its portfolio and publicity unless the client asks otherwise in writing before the project starts.') },
        { title: 'Confidentiality', body: p('Each party keeps the other’s non-public information confidential and uses it only for the project.') },
        { title: 'Third-party assets and software', body: p('Fonts, stock material, plug-ins, hosting and other third-party items remain under their own licences and terms. Their costs are the client’s unless the proposal says otherwise.') },
        { title: 'Maintenance and support', body: p('Fixes for faults in the studio’s own work are included for [TO BE CONFIRMED: period] after launch. Ongoing maintenance and new features are agreed separately.') },
        { title: 'Liability', body: p('To the extent the law allows, the studio is not liable for indirect or consequential loss, and its total liability for a project is limited to [TO BE CONFIRMED: cap, for example the fees paid for that project].') },
        { title: 'Disputes and governing law', body: p('The parties first try to settle any dispute by discussion. These terms are governed by ' + LEGAL.jurisdiction + '.') },
      ]}
    />
  );
}
