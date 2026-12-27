import { LandingPage } from '../../../components/landing/landing-page.tsx';
import { homeMetadata } from '../../../components/preview-entry.tsx';

export const metadata = homeMetadata('zh');

export default function Home() {
  return <LandingPage />;
}
