import { UpdatesPage, updatesMetadata } from '../../../components/updates/updates-page.tsx';

export const metadata = updatesMetadata('en');

export default function Updates() {
  return <UpdatesPage locale="en" />;
}
