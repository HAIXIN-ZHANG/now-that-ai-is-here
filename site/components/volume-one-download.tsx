import { withBasePath } from '../config/deployment.ts';
import type { Locale } from '../config/i18n.ts';
import { volumeOneDownloadLinks } from '../content/downloads.ts';

export function VolumeOneDownload({ locale = 'zh' }: { locale?: Locale }) {
  const [revised, first] = volumeOneDownloadLinks(locale);
  const link = ({ edition, path, label }: typeof revised | typeof first) =>
    <a className="text-link" data-pdf-edition={edition}
      href={withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH)} download>{label}</a>;
  return <div className="volume-one-downloads">
    {link(revised)}
    <details>
      <summary className="text-link">{locale === 'zh' ? '其他版本' : 'Other editions'}</summary>
      {link(first)}
    </details>
  </div>;
}
