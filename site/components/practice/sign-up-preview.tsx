import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';

/** A drawing of what version 1 looks like, not a form. */
export function SignUpPreview({ locale }: { locale: PracticeLocale }) {
  const { described, course, when, seats, name, someone, action } = practiceWords[locale].preview;
  return <div className="practice-preview" role="img" aria-label={described}>
    <strong>{course}</strong>
    <span>{when}</span>
    <span className="practice-preview-seats">{seats}</span>
    <span className="practice-preview-label">{name}</span>
    <span className="practice-preview-field">{someone}</span>
    <span className="practice-preview-action">{action}</span>
  </div>;
}
