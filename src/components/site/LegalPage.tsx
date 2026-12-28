import type { ReactNode } from 'react';
import { LEGAL, SITE } from '../../config/site';
import { PageShell } from './PageShell';

export interface Clause {
  title: string;
  body: ReactNode;
}

export function LegalPage({ title, intro, clauses }: { title: string; intro: string; clauses: Clause[] }) {
  return (
    <PageShell>
      <article className="legal">
        <h1>{title}</h1>
        {!LEGAL.reviewed && (
          <p className="draft" role="note">
            <strong>Draft, not yet in force.</strong> This text has not had legal review. Items marked
            [TO BE CONFIRMED] are still missing.
          </p>
        )}
        <p>Effective date: {LEGAL.effective}</p>
        <p>{intro}</p>
        {clauses.map((clause, i) => (
          <section key={clause.title}>
            <h2>{i + 1}. {clause.title}</h2>
            {clause.body}
          </section>
        ))}
        <section>
          <h2>{clauses.length + 1}. Contact</h2>
          <p>
            Write to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Business: {LEGAL.entity}. Address: {LEGAL.address}.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
