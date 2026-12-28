import { LandingPage } from '../../components/landing/landing-page.tsx';
import { homeMetadata } from '../../components/preview-entry.tsx';

export const metadata = homeMetadata('en');

export default function Home() {
  return <LandingPage locale="en" />;
}
