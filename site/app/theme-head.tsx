import { getPassageSizeBootstrap } from '../theme/reading-size.ts';
import { getThemeBootstrap } from '../theme/runtime.ts';

export function ThemeHead() {
  return (
    <head>
      <script id="btf-passage-size-bootstrap" dangerouslySetInnerHTML={{ __html: getPassageSizeBootstrap() }} />
      <script id="btf-theme-bootstrap" dangerouslySetInnerHTML={{ __html: getThemeBootstrap() }} />
    </head>
  );
}
