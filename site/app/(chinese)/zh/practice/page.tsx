import { PracticeIndex } from '../../../../components/practice/practice-pages.tsx';
import { practiceMetadata } from '../../../../content/practice-metadata.ts';
import { practiceRoot } from '../../../../content/practice.ts';

export const metadata = practiceMetadata(practiceRoot, '动手做', '该学什么的清单，和能直接贴给 AI 的 prompt。');

export default function Practice() { return <PracticeIndex />; }
