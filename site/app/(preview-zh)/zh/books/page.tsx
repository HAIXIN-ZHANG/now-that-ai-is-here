import { LandingPage } from '../../../../components/landing/landing-page.tsx';
import { homeMetadata } from '../../../../components/preview-entry.tsx';

// The home page's old address. It shows the same page and names the home page as canonical.
export const metadata = homeMetadata('zh', true);

export default function Books() {
  return <LandingPage locale="zh" />;
}
