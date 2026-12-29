import { UpdatesPage, updatesMetadata } from '../../../../components/updates/updates-page.tsx';

export const metadata = updatesMetadata('zh');

export default function Updates() {
  return <UpdatesPage locale="zh" />;
}
