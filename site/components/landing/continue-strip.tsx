'use client';

import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import type { PracticePlace } from '../../content/practice.ts';
import { useResume } from '../practice/practice-controls.tsx';
import { PracticePicture } from '../practice/practice-picture.tsx';
import { usePracticeReadAt } from '../practice/practice-progress.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { useLatestReading } from '../reading/latest-reading.ts';
import { placeLabel, ReadingLink } from '../reading/resume-card.tsx';
import type { ShelfItem } from '../reading/shelf-cards.tsx';
import { BookCover } from '../shelf/book-cover.tsx';
import { PlaceCard } from '../ui/place-card.tsx';
import { useLatestShelfPlace } from './use-latest-shelf-place.ts';

const local = (href: string) => withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH);
type Props = { locale: Locale; books: readonly ShelfItem[]; practice?: { places: readonly PracticePlace[]; pictures: Record<string, string> } };

function BookStrip({ locale, latest: { id, saved, book, label } }: { locale: Locale; latest: NonNullable<ReturnType<typeof useLatestReading>> }) {
  return <ReadingLink locale={locale} href={local(saved.href)} onClick={saved.onContinue}
    card={{ saved, place: book + ' · ' + label, picture: <ReaderBookCover book={id} locale={locale} eager /> }} />;
}

function ShelfStrip({ latest: { id, locale, saved, book } }: { latest: NonNullable<ReturnType<typeof useLatestShelfPlace>> }) {
  const chapter = saved.chapter.title, label = placeLabel({ id, chapters: book.chapters }, locale, saved.chapter);
  return <ReadingLink locale={locale} href={local(saved.href)} onClick={saved.onContinue}
    card={{ saved, title: book.title, place: chapter === book.title ? label : label + ' · ' + chapter,
      picture: <BookCover book={{ id, author: book.author, cover: book.cover }} title={book.coverTitle} eager /> }} />;
}

/** The one place to go on from: the book, the checklist or the shelf book this device used last. A place without a time comes after the others. */
export function ContinueStrip({ locale, books, practice }: Props) {
  const reading = useLatestReading(books.filter(({ home }) => home), locale);
  const shelf = useLatestShelfPlace(locale);
  const topic = useResume(practice?.places ?? []).next, practisedAt = usePracticeReadAt();
  const [latest] = [
    ...reading ? [{ readAt: reading.readAt, strip: <BookStrip key={reading.id + reading.saved.href} locale={locale} latest={reading} /> }] : [],
    ...shelf ? [{ readAt: shelf.readAt, strip: <ShelfStrip key={shelf.id + shelf.saved.href} latest={shelf} /> }] : [],
    ...topic ? [{ readAt: practisedAt, strip: <PlaceCard key={topic.href} action="接着来" place={topic.place} title={topic.title} href={topic.href}
      picture={<span className="resume-model"><PracticePicture model={practice!.pictures[topic.list]} /></span>} /> }] : [],
  ].sort((a, b) => b.readAt - a.readAt);
  return latest?.strip ?? null;
}
