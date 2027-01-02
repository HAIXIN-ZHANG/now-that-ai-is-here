'use client';

import { useRef, useState } from 'react';
import { Button } from 'paperglass';
import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { signUpCard } from '../../styled-system/recipes/sign-up-card.js';

const places = 3;

/** An enrolment card that works, and goes on working when nothing is left. The mistake is the lesson: do not mend it here. */
export function SignUpCard({ locale }: { locale: PracticeLocale }) {
  const [seats, setSeats] = useState(places), enrol = useRef<HTMLButtonElement>(null);
  const { preview: { course, when, action }, card } = practiceWords[locale];
  return <div className={signUpCard()} role="group" aria-label={card.label}>
    <strong>{course}</strong>
    <Button variant="plain" disabled={seats >= 0} onClick={() => { setSeats(places); enrol.current?.focus(); }}>{card.again}</Button>
    <small>{when}</small>
    <p role="status">{card.left(seats)}</p>
    <Button ref={enrol} variant="secondary" size="lg" onClick={() => setSeats(seats - 1)}>{action}</Button>
  </div>;
}
