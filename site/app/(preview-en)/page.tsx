import { LandingPage } from '../../components/landing/landing-page.tsx';
import { homeMetadata } from '../../components/book-entrance.tsx';

export const metadata = homeMetadata('en');

export default function Home() {
  return <LandingPage locale="en" />;
}
