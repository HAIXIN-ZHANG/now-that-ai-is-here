import { withBasePath } from '../config/deployment.ts';
import type { Locale } from '../config/i18n.ts';
import { volumeOneDownloadLinks } from '../content/downloads.ts';

export function VolumeOneDownload({ locale = 'zh', compact = false }: { locale?: Locale; compact?: boolean }) {
  const [revised, first] = volumeOneDownloadLinks(locale);
  const link = ({ edition, path, label }: typeof revised | typeof first) =>
    <a className="text-link" data-pdf-edition={edition}
      href={withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH)} download>{label}</a>;
  const other = locale === 'zh' ? '其他版本' : 'Other editions';
  if (compact) return <details className="chapter-pdfs" onToggle={event => {
    const panel = event.currentTarget;
    if (panel.open) panel.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }}>
    <summary>A5 PDF<span className="visually-hidden"> · {other}</span></summary>
    {link(revised)}
    {link(first)}
  </details>;
  return <div className="volume-one-downloads">
    {link(revised)}
    <details>
      <summary className="text-link">{other}</summary>
      {link(first)}
    </details>
  </div>;
}
