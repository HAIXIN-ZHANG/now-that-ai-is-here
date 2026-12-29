import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { readingMetadata, updatesPageText } from '../../config/page-metadata.ts';
import { chosenSection, updatesPath } from '../../config/updates-address.ts';
import { allUpdates, byDay, updateSections, type UpdateRow } from '../../content/all-updates.ts';
import { updatesData } from '../../content/structured-data.ts';
import { updatesPage } from '../../styled-system/recipes/updates-page.js';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { StructuredData } from '../structured-data.tsx';
import { TextLink } from '../ui/text-link.tsx';
import { ColumnNames } from './column-names.tsx';
import { monthAndDay, monthAndYear, shortMonth, UpdateChange } from './update-text.tsx';
import { UpdatesChoice } from './updates-choice.tsx';

const columns = { zh: ['日期', '在哪里', '名称', '改了什么'], en: ['Date', 'Where', 'Title', 'What changed'] } as const;
const countText = (rows: number, locale: Locale) => locale === 'zh' ? `${rows} 条` : rows === 1 ? '1 update' : `${rows} updates`;
const fullDate = (date: string) => `${date.slice(0, 4)} 年 ${monthAndDay(date, 'zh')}`;
type Sections = ReturnType<typeof updateSections>;

const other = (locale: Locale): Locale => locale === 'zh' ? 'en' : 'zh';

export const updatesMetadata = (locale: Locale) => readingMetadata(locale, 'series', {
  kind: 'updates', route: updatesPath(locale), alternate: updatesPath(other(locale)), ...updatesPageText[locale],
});

function Row({ row, section }: { row: UpdateRow; section?: string }) {
  const { href, name, place, mark } = row;
  return <li data-section={row.section}><Link prefetch={false} href={href} data-mark={mark}>
    <span className="update-name">{name}</span>{' '}
    <span className="update-place">{section && <span className="update-section">{section}</span>}{place.map(part => <span key={part}> {part}</span>)}</span>{' '}
    <span className="update-change"><UpdateChange row={row} /></span>
  </Link></li>;
}

function Days({ rows, sections, locale }: { rows: readonly UpdateRow[]; sections: Sections; locale: Locale }) {
  return byDay(rows).map(({ date, rows: today }) => <section key={date} className="updates-day">
    {/* The year and the month are in the heading above. A phone shows the month again, because that heading scrolls away. */}
    <h3><time dateTime={date}>{locale === 'en' ? <>{Number(date.slice(8))}<span> {monthAndDay(date, 'en').replace(/^\d+ /, '')}</span></>
      : <><span>{shortMonth(date, 'zh')} </span>{Number(date.slice(8))}<small> 日</small></>}</time></h3>
    <ul>{today.map(row => <Row key={row.href + row.name} row={row} section={locale === 'zh' ? sections.find(({ id }) => id === row.section)!.name : undefined} />)}</ul>
  </section>);
}

/** One text for each choice. The styles show the one that fits, so a choice needs no new page. */
function EachChoice({ sections, text }: { sections: Sections; text: (section?: Sections[number]) => ReactNode }) {
  return <><span data-for="all">{text()}</span>{sections.map(section => <span key={section.id} data-for={section.id}>{text(section)}</span>)}</>;
}

function Month({ rows, fold, open, sections, choices, locale }: {
  rows: readonly UpdateRow[]; fold: boolean; open: boolean; sections: Sections; choices: Sections; locale: Locale;
}) {
  const [{ date }] = rows;
  const heading = <><h2>{monthAndYear(date, locale)}</h2>
    <p><EachChoice sections={choices} text={section => countText(section ? rows.filter(row => row.section === section.id).length : rows.length, locale)} /></p></>;
  const content = <><ColumnNames names={columns[locale]} month={shortMonth(date, locale)} /><Days rows={rows} sections={sections} locale={locale} /></>;
  return fold ? <details className="updates-month" open={open}><summary>{heading}</summary>{content}</details>
    : <section className="updates-month"><div className="updates-month-heading">{heading}</div>{content}</section>;
}

/** Runs where it stands, before the rows below it are drawn, so that a shared link never shows the other sections first. */
function ChosenBeforeFirstPaint({ offered }: { offered: readonly string[] }) {
  const script = `{const chosen=(${chosenSection.toString()})(location.search,${JSON.stringify(offered)});` +
    'if(chosen){const table=document.currentScript.closest("[data-updates]");table.dataset.chosen=chosen;' +
    'for(const button of table.querySelectorAll("[data-option]"))button.setAttribute("aria-pressed",button.dataset.option===chosen)}}';
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

const openMonths = 2;

/** The table of all updates in either language. Accepted design: Figma page 1331:7650. */
export function UpdatesPage({ locale, rows = allUpdates(locale) }: { locale: Locale; rows?: readonly UpdateRow[] }) {
  const zh = locale === 'zh', sections = updateSections(rows, locale), choices = zh ? sections : [];
  const months = Object.values(Object.groupBy(rows, ({ date }) => date.slice(0, 7))) as UpdateRow[][];
  const count = (id?: string) => countText(id ? rows.filter(row => row.section === id).length : rows.length, locale);
  return <SeriesPage className={updatesPage()} locale={locale}>
    <StructuredData data={updatesData(locale)} />
    <ReaderLandingHeader locale={locale} section={null} language={updatesPath(other(locale))} />
    <div className="updates-body" data-updates="" suppressHydrationWarning>
      <div className="updates-opening">
        <h1>{updatesPageText[locale].name}</h1>
        {zh && <>
          <UpdatesChoice all={{ id: '', name: '全部', rows: count() }} options={sections.map(({ id, name }) => ({ id, name, rows: count(id) }))} />
          <ChosenBeforeFirstPaint offered={sections.map(({ id }) => id)} />
        </>}
      </div>
      {months.map((month, index) => <Month key={month[0].date.slice(0, 7)} rows={month} fold={months.length > openMonths} open={index < openMonths}
        sections={sections} choices={choices} locale={locale} />)}
      {zh ? <p className="updates-end"><EachChoice sections={sections} text={section => !section ? `这张表从 ${fullDate(rows.at(-1)!.date)}记起。`
        : section.since && `${section.name}从 ${fullDate(section.since)}记起。`} /></p>
        : <div className="updates-end"><p>These are the updates you can read in English. The Chinese list has more.</p>
          <TextLink href={updatesPath('zh')} hrefLang="zh">Open in Chinese <span aria-hidden="true">›</span></TextLink></div>}
    </div>
  </SeriesPage>;
}
