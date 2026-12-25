import { withBasePath } from '../../config/deployment.ts';

type MaskIconName = 'message' | 'search' | 'section-list';

// A decorative icon drawn as a mask, so it takes the current text colour.
// Its size belongs to the class that places it.
export function MaskIcon({ name, className }: { name: MaskIconName; className: string }) {
  const file = withBasePath(`/icons/reader/${name}.svg`, process.env.NEXT_PUBLIC_BASE_PATH);
  return <span className={className} aria-hidden="true" style={{ maskImage: `url("${file}")` }} />;
}
