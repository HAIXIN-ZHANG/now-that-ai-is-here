import type { ReactNode } from 'react';

/** One white section of the landing page. */
export function LandingPanel({ id, title, line, children }: { id: string; title: string; line?: ReactNode; children: ReactNode }) {
  return <section className="landing-panel" id={id} aria-labelledby={id + '-title'}>
    <div className="landing-panel-opening" data-arrive="">
      <h2 id={id + '-title'}>{title}</h2>
      {line && <p>{line}</p>}
    </div>
    {children}
  </section>;
}
