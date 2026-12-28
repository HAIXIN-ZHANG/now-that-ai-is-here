import type { CSSProperties } from 'react';
import Link from 'next/link';
import { sectionName } from '../../config/site-sections.ts';
import { updatesName, updatesPath } from '../../config/updates-address.ts';
import { practiceUpdates } from '../../content/all-updates.ts';
import {
  allPlaces, howToUsePath, listPath, listState, practiceFields, practiceList, practiceLists, practiceProject, type PracticeList,
} from '../../content/practice.ts';
import { directionLinks, placePictures, practiceHeadings } from '../../content/practice-directions.ts';
import { practiceIndex } from '../../styled-system/recipes/practice-index.js';
import { textAction } from '../../styled-system/recipes/text-action.js';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { TextLink } from '../ui/text-link.tsx';
import { monthAndDay, UpdateChange } from '../updates/update-text.tsx';
import { OpenProject, PracticeField, ResumePractice } from './practice-controls.tsx';
import { PracticePicture } from './practice-picture.tsx';
import { SignUpPreview } from './sign-up-preview.tsx';

const [title, where, fromZero, fillGap, hasDirection, onlyOne] = practiceHeadings;

function fieldState(lists: PracticeList[]) {
  const written = lists.filter(list => listState(list) === 'written').length;
  if (written) return `写好 ${written} 份`;
  return lists.some(list => listState(list) === 'started') ? '写了开头' : '还没写';
}

function StartingPoints({ places }: { places: ReturnType<typeof allPlaces> }) {
  const { slug, versions } = practiceProject;
  return <section aria-labelledby="where">
    <h2 id="where">{where}</h2>
    <div className="practice-choices">
      <div className="practice-start">
        <div>
          <h3>{fromZero}</h3>
          <p>做一个课程报名系统。先做出能打开的网页，再一版一版加。</p>
          <ol className="practice-track">{versions.map(({ name }) => <li key={name}>{name}</li>)}</ol>
          <OpenProject list={slug} href={listPath(slug)} places={places} />
        </div>
        <SignUpPreview />
      </div>
      <div className="practice-gap">
        <h3>{fillGap}</h3>
        <p>学过，但 Git、SQL 总有一块不踏实。</p>
        <ul className="practice-topics">{['git-and-github', 'sql-and-postgres', 'debugging'].map(practiceList).map(list =>
          <li key={list.slug}><TextLink href={listPath(list.slug)}>{list.name}</TextLink></li>)}</ul>
        <a className={textAction()} href="#fields">挑一样来补 <span aria-hidden="true">›</span></a>
      </div>
    </div>
    <p className="practice-later">以后写：想做得稳、想练取舍、在找工作。</p>
  </section>;
}

function Field({ name, open }: { name: string; open: boolean }) {
  const lists = practiceLists.filter(list => list.field === name);
  return <li style={{ '--lists': lists.length } as CSSProperties}><PracticeField name={name} state={fieldState(lists)} open={open}>
    <ul className="practice-topics">{lists.map(list => <li key={list.slug}>{listState(list) === 'empty' ? <span>{list.name}<small>还没写</small></span>
      : <TextLink href={listPath(list.slug)}>{list.name}</TextLink>}</li>)}</ul>
  </PracticeField></li>;
}

function NewestUpdates() {
  return <section aria-labelledby="updates">
    <h2 id="updates">最近更新</h2>
    <ul className="practice-updates">{practiceUpdates().map(row => <li key={row.date + row.href}><Link prefetch={false} href={row.href}>
      <strong>{row.name}</strong>{' '}
      <span className="update-change"><UpdateChange row={row} /></span>{' '}
      <time dateTime={row.date}>{monthAndDay(row.date, 'zh')}</time>
    </Link></li>)}</ul>
    <TextLink href={updatesPath('zh', 'practice')}>{sectionName('practice', 'zh')}的{updatesName.zh} <span aria-hidden="true">›</span></TextLink>
  </section>;
}

/** The first page of 动手做. Accepted Figma frames 1284:4394, 1284:4746 and 1284:4959. */
export function PracticeIndex() {
  const places = allPlaces();
  return <SeriesPage className={practiceIndex()} locale="zh">
    <ReaderLandingHeader locale="zh" section="practice" entrance />
    <div className="practice-body">
      <div className="practice-opening">
        <div>
          <h1>{title}</h1>
          <p>书里的事，自己做一遍。挑一个主题，把 prompt 贴给你的 AI，它一步一步带你做。</p>
          <TextLink href={howToUsePath}>第一次来？先看怎么用</TextLink>
        </div>
        <ResumePractice places={places} pictures={placePictures(places)} />
      </div>
      <StartingPoints places={places} />
      <section aria-labelledby="directions">
        <h2 id="directions">{hasDirection}</h2>
        <ul className="practice-directions">{directionLinks().map(({ model, name, links }) => <li key={name}>
          <PracticePicture model={model} />
          <h3>{name}</h3>
          <p>{links.map(({ href, label }) => <TextLink key={href} href={href} label={`${name} · ${label}`}>{label}</TextLink>)}</p>
        </li>)}</ul>
      </section>
      <section aria-labelledby="fields">
        <h2 id="fields">{onlyOne}</h2>
        <ul className="practice-fields">{practiceFields.map((name, i) => <Field key={name} name={name} open={i === 0} />)}</ul>
      </section>
      <NewestUpdates />
      <p className="practice-notes">推荐用付费版的 Codex 或 Claude。免费版和别的 AI 也可以试，用量可能不够一次做完。AWS 和 AI API 另外收费，清单里会标出来。</p>
    </div>
  </SeriesPage>;
}
