import type { CSSProperties } from 'react';
import Link from 'next/link';
import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { sectionName } from '../../config/site-sections.ts';
import { updatesName, updatesPath } from '../../config/updates-address.ts';
import { practiceUpdates } from '../../content/all-updates.ts';
import {
  allPlaces, howToUsePath, listPath, listState, practiceFields, practiceList, practiceLists, practiceProject, type PracticeList,
} from '../../content/practice.ts';
import { directionLinks, placePictures } from '../../content/practice-directions.ts';
import { practiceIndex } from '../../styled-system/recipes/practice-index.js';
import { textAction } from '../../styled-system/recipes/text-action.js';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { TextLink } from '../ui/text-link.tsx';
import { monthAndDay, UpdateChange } from '../updates/update-text.tsx';
import { OpenProject, PracticeField, ResumePractice } from './practice-controls.tsx';
import { PracticePicture } from './practice-picture.tsx';
import { SignUpPreview } from './sign-up-preview.tsx';

type InLocale = { locale: PracticeLocale };

function fieldState(lists: PracticeList[], locale: PracticeLocale) {
  const { front, notWritten } = practiceWords[locale];
  const written = lists.filter(list => listState(list) === 'written').length;
  if (written) return front.writtenLists(written);
  return lists.some(list => listState(list) === 'started') ? front.startedLists : notWritten;
}

function StartingPoints({ places, locale }: { places: ReturnType<typeof allPlaces> } & InLocale) {
  const words = practiceWords[locale].front;
  const { slug, versions } = practiceProject;
  return <section aria-labelledby="where">
    <h2 id="where">{words.where}</h2>
    <div className="practice-choices">
      <div className="practice-start">
        <div>
          <h3>{words.fromZero}</h3>
          <p>{words.fromZeroLine}</p>
          <ol className="practice-track">{versions.map(({ name }) => <li key={name}>{name}</li>)}</ol>
          <OpenProject list={slug} href={listPath(slug)} places={places} locale={locale} />
        </div>
        <SignUpPreview locale={locale} />
      </div>
      <div className="practice-gap">
        <h3>{words.fillGap}</h3>
        <p>{words.fillGapLine}</p>
        <ul className="practice-topics">{['git-and-github', 'sql-and-postgres', 'debugging'].map(practiceList).map(list =>
          <li key={list.slug}><TextLink href={listPath(list.slug)}>{list.name}</TextLink></li>)}</ul>
        <a className={textAction()} href="#fields">{words.pickOne} <span aria-hidden="true">›</span></a>
      </div>
    </div>
    <p className="practice-later">{words.later}</p>
  </section>;
}

function Field({ name, open, locale }: { name: string; open: boolean } & InLocale) {
  const lists = practiceLists.filter(list => list.field === name);
  return <li style={{ '--lists': lists.length } as CSSProperties}><PracticeField name={name} state={fieldState(lists, locale)} open={open}>
    <ul className="practice-topics">{lists.map(list => <li key={list.slug}>{listState(list) === 'empty' ? <span>{list.name}<small>{practiceWords[locale].notWritten}</small></span>
      : <TextLink href={listPath(list.slug)}>{list.name}</TextLink>}</li>)}</ul>
  </PracticeField></li>;
}

function NewestUpdates({ locale }: InLocale) {
  const words = practiceWords[locale].front;
  return <section aria-labelledby="updates">
    <h2 id="updates">{words.updates}</h2>
    <ul className="practice-updates">{practiceUpdates().map(row => <li key={row.date + row.href}><Link prefetch={false} href={row.href}>
      <strong>{row.name}</strong>{' '}
      <span className="update-change"><UpdateChange row={row} /></span>{' '}
      <time dateTime={row.date}>{monthAndDay(row.date, locale)}</time>
    </Link></li>)}</ul>
    <TextLink href={updatesPath(locale, 'practice')}>{words.allUpdates(sectionName('practice', locale), updatesName[locale])} <span aria-hidden="true">›</span></TextLink>
  </section>;
}

/** The first page of 动手做. Accepted Figma frames 1284:4394, 1284:4746 and 1284:4959. */
export function PracticeIndex({ locale }: InLocale) {
  const words = practiceWords[locale].front;
  const places = allPlaces();
  return <SeriesPage className={practiceIndex()} locale={locale}>
    <ReaderLandingHeader locale={locale} section="practice" entrance />
    <div className="practice-body">
      <div className="practice-opening">
        <div>
          <h1>{words.title}</h1>
          <p>{words.lead}</p>
          <TextLink href={howToUsePath}>{words.howToUse}</TextLink>
        </div>
        <ResumePractice places={places} pictures={placePictures(places)} locale={locale} />
      </div>
      <StartingPoints places={places} locale={locale} />
      <section aria-labelledby="directions">
        <h2 id="directions">{words.hasDirection}</h2>
        <ul className="practice-directions">{directionLinks().map(({ model, name, links }) => <li key={name}>
          <PracticePicture model={model} />
          <h3>{name}</h3>
          <p>{links.map(({ href, label }) => <TextLink key={href} href={href} label={`${name} · ${label}`}>{label}</TextLink>)}</p>
        </li>)}</ul>
      </section>
      <section aria-labelledby="fields">
        <h2 id="fields">{words.onlyOne}</h2>
        <ul className="practice-fields">{practiceFields.map((name, i) => <Field key={name} name={name} open={i === 0} locale={locale} />)}</ul>
      </section>
      <NewestUpdates locale={locale} />
      <p className="practice-notes">{words.costs}</p>
    </div>
  </SeriesPage>;
}
