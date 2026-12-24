import { PracticeHowToUse } from '../../../../../components/practice/practice-how-to-use.tsx';
import { practiceMetadata } from '../../../../../content/practice-metadata.ts';
import { howToUsePath } from '../../../../../content/practice.ts';

export const metadata = practiceMetadata(howToUsePath, '怎么用 · 动手做', '挑一个主题，把 prompt 贴给你自己的 AI，照着做。用哪个 AI、哪里会花钱、做到一半怎么接着来。');

export default function HowToUse() { return <PracticeHowToUse />; }
