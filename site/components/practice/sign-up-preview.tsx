import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';

/** A picture of what version 1 looks like: a small page lying down like the models, so that nobody takes it for a form. Figma page 29, LV · 01. */
export function SignUpPreview({ locale }: { locale: PracticeLocale }) {
  const { described, course, when, seats, someone, action } = practiceWords[locale].preview;
  return <div className="practice-preview" role="img" aria-label={described}>
    <div>
      <i />
      <strong>{course}</strong>
      <span>{when}</span>
      <span>{seats}</span>
      <em>{someone}</em>
      <b>{action}</b>
    </div>
  </div>;
}
