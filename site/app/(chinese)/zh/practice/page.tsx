import { PracticeIndex } from '../../../../components/practice/practice-index.tsx';
import { StructuredData } from '../../../../components/structured-data.tsx';
import { practiceIndexData } from '../../../../content/structured-data.ts';
import { practiceMetadata } from '../../../../content/practice-metadata.ts';
import { practiceRoot, practiceTitle } from '../../../../content/practice.ts';

export const metadata = practiceMetadata(practiceRoot, practiceTitle,
  '按前端、后端、全栈和 AI 方向挑一条路，把 prompt 贴给自己的 AI，一次做一件小事，做完有东西能打开给人看。写给刚入门和准备找工作的人。');

export default function Practice() { return <><StructuredData data={practiceIndexData()} /><PracticeIndex locale="zh" /></>; }
