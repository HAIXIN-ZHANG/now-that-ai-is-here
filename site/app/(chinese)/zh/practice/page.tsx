import { PracticeIndex } from '../../../../components/practice/practice-pages.tsx';
import { practiceMetadata } from '../../../../content/practice-metadata.ts';
import { practiceRoot } from '../../../../content/practice.ts';

export const metadata = practiceMetadata(practiceRoot, '动手做', '书里的事，自己做一遍。挑一个主题，把 prompt 贴给你的 AI，它一步一步带你做。');

export default function Practice() { return <PracticeIndex />; }
