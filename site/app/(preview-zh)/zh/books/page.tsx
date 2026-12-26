import { LandingPage } from '../../../../components/landing/landing-page.tsx';
import { entryMetadata } from '../../../../components/preview-entry.tsx';

export const metadata = entryMetadata('zh', 'series');

export default function Books() {
  return <LandingPage />;
}
