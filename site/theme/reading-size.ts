export const roles = ['body', 'title', 'heading', 'code', 'notes'] as const;
export type ReadingRole = typeof roles[number];
export const sizes = ['small', 'standard', 'large'] as const;
export type ReadingSize = typeof sizes[number];
export const readingScales = [0.9, 1, 1.15, 1.3, 1.45] as const;
export type ReadingScale = typeof readingScales[number];
export type ReadingSizes = { preset?: ReadingSize; scale?: ReadingScale } & Partial<Record<ReadingRole, ReadingSize>>;
export const storageKey = 'vctw.reading-sizes.v1';

const measures = {
  body: [1, 1.125, 1.375], title: [1.75, 2, 2.375], heading: [1.25, 1.4375, 1.75],
  code: [.875, 1, 1.1875], notes: [.8125, .9375, 1.125],
};

const readingSizeConfig = { roles, sizes, readingScales, measures };
type ReadingSizeConfig = typeof readingSizeConfig;

// These two functions are also serialized into the document head. Their
// configuration travels as an argument so the emitted script needs no imports.
function parseStoredSizes(raw: string | null, { roles, sizes, readingScales }: ReadingSizeConfig): ReadingSizes {
  let data: unknown;
  try { data = JSON.parse(raw ?? '{}'); } catch { return {}; }
  if (!data || typeof data !== 'object') return {};
  const entries = Object.entries(data).filter(([key, value]) =>
    key === 'scale' ? readingScales.some(scale => scale === value) :
      (key === 'preset' || roles.some(role => role === key)) && sizes.some(size => size === value));
  return Object.fromEntries(entries);
}

function applyStoredSizes(root: HTMLElement, values: ReadingSizes, { roles, sizes, measures }: ReadingSizeConfig) {
  if (values.scale === undefined) {
    root.style.removeProperty('--reader-scale');
    delete root.dataset.readerScale;
  } else {
    root.style.setProperty('--reader-scale', String(values.scale));
    root.dataset.readerScale = String(values.scale);
  }
  for (const role of roles) {
    const size = values[role] ?? (values.scale === undefined ? values.preset : undefined);
    const property = '--reader-size-' + role;
    root.toggleAttribute('data-reader-' + role, Boolean(size) || values.scale !== undefined);
    if (size) root.style.setProperty(property, measures[role][sizes.indexOf(size)] + 'rem');
    else root.style.removeProperty(property);
  }
}

export function parseSizes(raw: string | null): ReadingSizes {
  return parseStoredSizes(raw, readingSizeConfig);
}

export function applySizes(root: HTMLElement, values: ReadingSizes) {
  applyStoredSizes(root, values, readingSizeConfig);
}

export function getPassageSizeBootstrap(): string {
  // Apply the saved geometry before the browser restores a passage fragment or
  // its scroll history. There is no scripted scroll or change to history.
  return `(function(config){
    if (!/^#passage-[a-f0-9]{24}(?:-[0-9]+)?$/.test(window.location.hash)) return;
    try {
      const values = (${parseStoredSizes.toString()})(window.localStorage.getItem(${JSON.stringify(storageKey)}), config);
      (${applyStoredSizes.toString()})(document.documentElement, values, config);
    } catch {}
  })(${JSON.stringify(readingSizeConfig)});`;
}
