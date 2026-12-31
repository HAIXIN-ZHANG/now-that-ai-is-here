'use client';

import { useId, useLayoutEffect, useRef } from 'react';
import { IconButton, SegmentedControl } from 'paperglass';
import { BareButton } from './ui/bare-button.tsx';
import type { Locale } from '../config/i18n.ts';
import type { ThemePreference } from '../theme/runtime.ts';
import { accentOptions } from '../theme/runtime.ts';
import { getMessages } from '../config/i18n.ts';
import { useTheme } from '../theme/use-theme.ts';
import { ReaderTextSettings } from './reading/reader-text-settings.tsx';
import { ReadingSizeControl } from './ui/reading-size-control.tsx';
import { footerTrigger } from '../styled-system/recipes/footer-trigger.js';
import { segments } from '../styled-system/recipes/segments.js';
import { textPopover } from '../styled-system/recipes/text-popover.js';

export function AppearanceControl({ locale, dock = false, footer = false, landing = false }: {
  locale: Locale; dock?: boolean; footer?: boolean; landing?: boolean;
}) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const openingRect = useRef<DOMRect | null>(null);
  const openingScroll = useRef<{ x: number; y: number } | null>(null);
  const { preference, resolvedTheme, accent, setPreference, setAccent } = useTheme();
  const m = getMessages(locale);
  const options: readonly [ThemePreference, string][] = [['system', m.systemTheme], ['light', m.dayTheme], ['dark', m.nightTheme]];
  const preferenceLabel = options.find(([value]) => value === preference)?.[1] ?? m.systemTheme;
  const effectiveLabel = resolvedTheme === 'dark' ? m.nightTheme : m.dayTheme;
  const settingsLabel = locale === 'zh' ? '阅读设置' : 'Text settings';
  function recordOpeningPosition() {
    openingScroll.current = { x: window.scrollX, y: window.scrollY };
    openingRect.current = trigger.current?.getBoundingClientRect() ?? null;
  }

  useLayoutEffect(() => {
    const dismiss = () => {
      if (!panel.current?.matches(':popover-open')) return;
      const returnFocus = panel.current?.contains(document.activeElement);
      panel.current?.hidePopover();
      if (returnFocus) trigger.current?.focus({ preventScroll: true });
    };
    const dismissOnScroll = (event: Event) => {
      if (event.target instanceof Node && panel.current?.contains(event.target)) return;
      if (!panel.current?.matches(':popover-open')) return;
      const rect = trigger.current?.getBoundingClientRect();
      // A queued scroll from revealing the trigger can arrive after the popover opens.
      // Dismiss only when its anchor actually moved; panel-internal scrolling is safe too.
      if (rect && openingRect.current && rect.top === openingRect.current.top && rect.left === openingRect.current.left &&
        openingScroll.current?.x === window.scrollX && openingScroll.current.y === window.scrollY) return;
      dismiss();
    };
    window.addEventListener('resize', dismiss);
    window.addEventListener('scroll', dismissOnScroll, { capture: true, passive: true });
    return () => {
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('scroll', dismissOnScroll, true);
    };
  }, []);

  function place() {
    const rect = trigger.current?.getBoundingClientRect();
    openingRect.current = rect ?? null;
    openingScroll.current = { x: window.scrollX, y: window.scrollY };
    if (rect && panel.current) {
      const gutter = Number.parseFloat(getComputedStyle(panel.current).getPropertyValue('--spacing-layout-gutter-narrow')) || 16;
      const panelWidth = Number.parseFloat(getComputedStyle(panel.current).width);
      const left = Math.max(gutter, Math.min(rect.right - panelWidth, window.innerWidth - gutter - panelWidth));
      const above = (dock || footer) && rect.top > window.innerHeight / 2;
      panel.current.style.top = above ? 'auto' : `${rect.bottom + 8}px`;
      panel.current.style.bottom = above ? `${window.innerHeight - rect.top + 8}px` : 'auto';
      panel.current.style.left = `${left}px`;
      if (dock) panel.current.style.transformOrigin =
        (rect.left + rect.width / 2 - left) + 'px ' + (above ? '100%' : '0%');
      panel.current.style.right = 'auto';
      panel.current.style.maxHeight = `${Math.max(44, (above ? rect.top : window.innerHeight - rect.bottom) - 8 - gutter)}px`;
    }
  }

  const footerLabel = locale === 'zh' ? '外观设置' : 'Appearance settings';
  const triggerLabel = footer ? footerLabel : dock ? settingsLabel
    : `${m.appearance}: ${preferenceLabel}; ${m.currentAppearance}: ${effectiveLabel}; ${m.accentColor}: ${m.accentNames[accent]}`;
  const opening = { ref: trigger, title: dock ? settingsLabel : m.appearance, popoverTarget: id, onClick: place };

  return (
    <div className="appearance-control">
      {dock || footer ? <BareButton {...opening} aria-label={triggerLabel}
        className={'appearance-trigger ' + (dock ? 'reader-dock-action' : footerTrigger())}>
        {dock ? <><span className="reader-aa" aria-hidden="true">Aa</span><span>{locale === 'zh' ? '阅读设置' : 'Settings'}</span></> : triggerLabel}
      </BareButton> : <IconButton {...opening} label={triggerLabel} className="appearance-trigger">
        {landing ? <span aria-hidden="true">Aa</span> : <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <g data-appearance-icon="dark"><path d="M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11Z" /></g>
          <g data-appearance-icon="light"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></g>
        </svg>}
      </IconButton>}
      <div id={id} ref={panel} popover="auto" aria-label={footer ? footerLabel : dock ? settingsLabel : m.appearance} className={dock ? 'appearance-panel ' + textPopover() : "appearance-panel"}
        onClickCapture={event => {
          // WebKit can blur a clicked radio to <main>, so Escape misses this popover.
          if (event.target instanceof Element) {
            event.target.closest<HTMLElement>('input, button')?.focus({ preventScroll: true });
          }
        }}
        onKeyDown={event => {
          if (event.key !== 'Escape') return;
          event.preventDefault(); event.stopPropagation();
          panel.current?.hidePopover(); trigger.current?.focus({ preventScroll: true });
        }}
        onToggle={event => {
          if (event.newState === 'open' && panel.current?.matches(':popover-open')) {
            panel.current.querySelector<HTMLInputElement>('input:checked')?.focus({ preventScroll: true });
          }
        }}>
        {dock ? <>
          <h2 className="reader-text-popover-title visually-hidden">{settingsLabel}</h2>
          <ReaderTextSettings locale={locale} onSizeChange={recordOpeningPosition} />
        </> : <>
        <div className="appearance-choice">
          <span aria-hidden="true">{m.appearance}</span>
          <SegmentedControl className={segments({ wide: true })} data-options={3} label={m.appearance} value={preference} onValueChange={value => setPreference(value as ThemePreference)}
            options={options.map(([value, label]) => ({ value, label }))} />
        </div>
        <fieldset>
          <legend>{m.accentColor}</legend>
          <div className="accent-options">{accentOptions.map(value => <label key={value} className="accent-option"
            data-accent-option={value} title={m.accentNames[value]}>
            <input className="visually-hidden" type="radio" name={`${id}-accent`} value={value}
              checked={accent === value} onChange={() => setAccent(value)} />
            <span className="accent-swatch" aria-hidden="true"><span className="accent-check">✓</span></span>
            <span>{m.accentNames[value]}</span>
          </label>)}</div>
        </fieldset>
        <ReadingSizeControl locale={locale} onChange={recordOpeningPosition} />
        <p className="appearance-hint">{preference === 'system' ? m.systemAppearanceHint : m.explicitAppearanceHint}</p>
        </>}
      </div>
    </div>
  );
}
