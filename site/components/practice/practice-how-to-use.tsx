import { listPlaces, practiceProject, practiceRoot } from '../../content/practice.ts';
import { PrimaryLink } from '../ui/primary-link.tsx';
import { PracticeFrame } from './practice-pages.tsx';
import { withCode } from './topic-text.tsx';

const steps = ['挑一个主题，按“复制 prompt”', '打开 Codex 或 Claude，开一个新对话，贴进去', '回答它开头的几个问题，照着做'];
const step = '【第一次提交 · 第 2 步 / 共 3 步】';
// An illustration. The page says so, because every AI words it differently.
const chat: { from: 'ai' | 'reader'; lines: string[] }[] = [
  { from: 'ai', lines: [step, '文件建好了，先别急着往下。敲一下 `git status`，把看到的贴给我。'] },
  { from: 'reader', lines: ['我保存过了，不就记下来了吗？'] },
  { from: 'ai', lines: [step, '保存是放在硬盘上，Git 还没记。你看 `Untracked files` 下面写了什么？'] },
  { from: 'reader', lines: ['`index.html, README.md`'] },
  { from: 'ai', lines: [step, '都看见了，还没记。下一步来记。', '进度：第一次提交，做完第 2 步，下一步是第 3 步，带法是新手'] },
];
const assistants = [
  ['推荐', '付费版的 Codex 或 Claude。'],
  ['也可以试', '它们的免费版，还有 Gemini、Grok。用量可能不够一次做完。'],
  ['能选的话', '选会思考的模型，推理强度选中等，打开联网。'],
];
const costs = [
  ['AI', 'Codex、Claude 的月费，你自己付。'],
  ['另外收费', 'AWS 和 AI API。要自己注册账户，费用也由你自己承担。'],
  ['练完', '一定要清理。没删的东西可能一直收钱，这笔钱也是你的。'],
];

function InfoRows({ rows }: { rows: string[][] }) {
  return <dl className="practice-info">{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}

export function PracticeHowToUse() {
  return <PracticeFrame back={{ href: practiceRoot, label: '动手做' }}>
    <h1>怎么用</h1>
    <p className="practice-dek">这里没有老师，也没有视频。带你做的是你自己的 AI，我们给它写好了怎么带。</p>
    <h2>三步就开始</h2>
    <ol className="practice-steps">{steps.map(text => <li key={text}><span>{text}</span></li>)}</ol>
    <h2>大概是这样聊的</h2>
    <p className="practice-note">示意。你的 AI 说法会不一样。</p>
    <ol className="practice-chat">{chat.map(({ from, lines }, index) => <li key={index} data-from={from}>
      <span className="visually-hidden">{from === 'ai' ? 'AI 说：' : '你说：'}</span>
      {lines.map(line => <p key={line}>{withCode(line)}</p>)}
    </li>)}</ol>
    <p className="practice-note">我们跟它说好了：不替你写完，没看到你的结果，不说“对了”。它忘了，你就提醒一句。</p>
    <h2>用哪个 AI</h2>
    <InfoRows rows={assistants} />
    <h2>做到一半停了</h2>
    <p className="practice-text">每做完一步，它会写一行进度，存下来。回来时开一个新对话，先贴 prompt，再贴那一行。</p>
    <h2>哪里会花钱</h2>
    <InfoRows rows={costs} />
    <p className="practice-note">会另外花钱的主题，页面上都标了出来。</p>
    <h2>别贴进去</h2>
    <p className="practice-text">密码和密钥，公司的代码和资料，自己的证件号。贴出去就收不回来了。</p>
    <h2>怎样算会了</h2>
    <p className="practice-text">过一周再来，不看 AI，把最关键的一小段重做一遍，五分钟就够。做不出来，就回去再走那一步。</p>
    <h2>它讲错了怎么办</h2>
    <p className="practice-text">会有这种时候。和官方文档不一样，就信官方文档。每个主题最下面都能把错处告诉我。</p>
    <div className="practice-copy"><PrimaryLink href={listPlaces(practiceProject)[0].href}>去做第一个主题</PrimaryLink></div>
  </PracticeFrame>;
}
