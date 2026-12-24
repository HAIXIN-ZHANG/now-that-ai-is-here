import Link from 'next/link';
import type { ReactNode } from 'react';
import { site } from '../../config/site.ts';
import {
  allPlaces, listPath, listPlaces, overviewPrompt, practiceFields, practiceList, practiceLists, practiceRoot, practiceTopic,
  stagesOf, stageTime, topicPath, type PaidService, type PracticeList, type PracticePath, type PracticeTopic,
} from '../../content/practice.ts';
import { pageColumn } from '../../styled-system/recipes/page-column.js';
import { practicePage } from '../../styled-system/recipes/practice-page.js';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { textAction } from '../../styled-system/recipes/text-action.js';
import { PlaceCard } from '../ui/place-card.tsx';
import { FoldRow, Row, RowList } from '../ui/row-list.tsx';
import {
  CopyLine, CopyPrompt, KnownCount, KnownMark, PracticeMark, ResumePractice, StartHere, TopicContents,
} from './practice-controls.tsx';

const paidTag: Record<PaidService, string> = { aws: '要 AWS 账户，可能收费', ai: '要 AI API，另外收费' };
// Readers use their own accounts. Say what it can cost before they start.
const paidNotice: Record<PaidService, string[]> = {
  aws: ['账户要你自己注册，要填手机号和付款方式。产生的费用由你自己承担。',
    '先选免费方案：升级之前不扣钱，满六个月或额度用完，账户会关。升级以后，超出额度就会扣钱。',
    '预算提醒只会通知你，不会帮你停下来，还会晚几个小时。',
    '练完一定要清理。没删的东西可能一直收钱，这笔钱也是你的。'],
  ai: ['API 和 Claude、ChatGPT 的月费分开收钱，要自己注册、自己充值。',
    '按用量扣，用完就停。充值一般不退。',
    '先设花费上限，关掉自动充值，再写代码。',
    '练完删掉不用的密钥。密钥泄露被人用掉的钱，也是你的。'],
};
const rescue = [
  ['跑偏了', '回到计划。我们在第几步？怎样算完成？'],
  ['太难了', '这里没听懂。先别往下走，换个例子再讲一次。'],
  ['隔了几天', '我隔了几天才回来。先问我三个小问题，帮我想起来，再接着这一步。'],
] as const;
const feedbackForm = ({ name, version }: PracticeTopic) => `反馈
主题：${name}
prompt 版本：${version}
用的是哪个 AI，免费版还是付费版：
卡在第几步，怎么卡的：
AI 讲错、漏讲或跑偏的地方：
实际花了多久：
还愿意再做一个吗，为什么：`;

/** What a topic can cost, shown above its steps. A new paid service only needs its own lines. */
function CostNotice({ service }: { service: PaidService }) {
  return <section className="practice-cost" aria-labelledby="cost">
    <h2 id="cost">这个主题要另外花钱</h2>
    <ul>{paidNotice[service].map(line => <li key={line}>{line}</li>)}</ul>
  </section>;
}

function TextLink({ href, label, children }: { href: string; label?: string; children: ReactNode }) {
  return <Link prefetch={false} className={textAction()} href={href} aria-label={label}>{children}</Link>;
}

const withCode = (text: string) => text.split('`').map((part, index) => index % 2 ? <code key={index}>{part}</code> : part);

function Page({ children, back, index, topic }: {
  children: ReactNode; back: { href: string; label: string }; index?: boolean; topic?: boolean;
}) {
  return <SeriesPage locale="zh">
    <ReaderLandingHeader locale="zh" practice={index ? 'page' : 'section'} />
    <div className={pageColumn() + ' ' + practicePage()} data-topic={topic || undefined}>
      <Link prefetch={false} className="page-back" href={back.href}><span aria-hidden="true">‹</span> {back.label}</Link>
      {children}
    </div>
  </SeriesPage>;
}

const goals: { name: string; note: string; links: [slug: string, label: string][] }[] = [
  { name: '前端', note: '喜欢界面和交互。', links: [['frontend', '看这份清单']] },
  { name: '后端', note: '喜欢数据和系统。', links: [['backend-node', '用 Node.js'], ['backend-python', '用 Python']] },
  { name: '全栈', note: '想自己做出一个完整应用。', links: [['full-stack', '看这份清单'], ['full-stack-with-ai', '再加上 AI']] },
  { name: '用好 AI 写代码', note: '会一点编程，想用得更稳。', links: [['coding-with-ai', '看这份清单']] },
];

export function PracticeIndex() {
  return <Page index back={{ href: '/zh/', label: '首页' }}>
    <h1>动手做</h1>
    <p className="practice-dek">书里的事，自己做一遍。这里有该学什么的清单，和能直接贴给 AI 的 prompt。</p>
    <ResumePractice places={allPlaces()} />
    <section aria-labelledby="goals">
      <h2 id="goals">你想往哪儿走？</h2>
      <ul className="practice-goals">{goals.map(goal => <li key={goal.name}>
        <h3>{goal.name}</h3>
        <p>{goal.note}</p>
        <div>{goal.links.map(([slug, label]) =>
          <TextLink key={slug} href={listPath(slug)} label={`${goal.name} · ${label}`}>{label}</TextLink>)}</div>
      </li>)}</ul>
    </section>
    <section aria-labelledby="fields">
      <h2 id="fields">只想补一样？</h2>
      <RowList>{practiceFields.map((field, index) => {
        const lists = practiceLists.filter(list => list.field === field);
        return <FoldRow key={field} title={field} more={lists.length + ' 份'} less="收起" open={index === 0}>
          {lists.map(list => <TextLink key={list.slug} href={listPath(list.slug)}>{list.name}</TextLink>)}
        </FoldRow>;
      })}</RowList>
    </section>
    <div className="practice-notes">
      <p>推荐用付费版的 Codex 或 Claude。免费版和别的 AI 也可以试，用量可能不够一次做完。AWS 和 AI API 另外收费，清单里会标出来。</p>
      <p>现在写的是基础。中级、高级和求职以后写。</p>
    </div>
  </Page>;
}

export function PracticePathPage({ path }: { path: PracticePath }) {
  const lists = path.lists.map(practiceList);
  const ids = lists.flatMap(list => list.topics.map(topic => topic.id));
  return <Page back={{ href: practiceRoot, label: '动手做' }}>
    <h1>{path.name}</h1>
    <p className="practice-dek">{path.note}。</p>
    <p className="practice-note">{lists.length} 份清单，{ids.length} 个主题。<KnownCount ids={ids} />会的跳过，不用全做。</p>
    {path.overview && <section aria-labelledby="overview">
      <h2 id="overview">先看全貌</h2>
      <p className="practice-note">贴给 AI，聊 20–30 分钟，先知道这些东西怎么连在一起。</p>
      <div className="practice-links"><CopyPrompt source={{ text: overviewPrompt(path) }}>复制全貌 prompt</CopyPrompt></div>
    </section>}
    <StartHere places={lists.flatMap(listPlaces)} />
    {stagesOf(path, '顺序').map(stage => <section key={stage.start} aria-labelledby={'stage-' + stage.start}>
      <h2 id={'stage-' + stage.start}>{stage.name}</h2>
      <RowList start={stage.start}>{lists.slice(stage.start - 1, stage.end).map((list, index) => {
        const written = list.shared ? list.topics.length : listPlaces(list).length;
        return <Row key={list.slug} number={stage.start + index} title={list.name} href={listPath(list.slug)}
          meta={written === list.topics.length ? <>{written} 个主题<KnownCount inline ids={list.topics.map(topic => topic.id)} /></>
            : written ? `写好 ${written} 个` : 'prompt 正在写'} />;
      })}</RowList>
    </section>)}
  </Page>;
}

export function PracticeListPage({ list }: { list: PracticeList }) {
  const shared = list.shared ? practiceTopic(list.shared) : null;
  return <Page back={{ href: practiceRoot, label: '动手做' }}>
    <h1>{list.name}</h1>
    {list.overview && <>
      <p className="practice-dek">{list.overview.line}</p>
      <div className="practice-links"><CopyPrompt source={{ text: overviewPrompt(list) }}>先看全貌，复制这段 prompt</CopyPrompt></div>
    </>}
    <p className="practice-note">{list.topics.length} 个主题。<KnownCount ids={list.topics.map(topic => topic.id)} />会的在右边打勾，跳过就行。</p>
    {shared && <PlaceCard caption="这一组先共用一份 prompt" title={shared.name} href={topicPath(list, shared.id)} action="打开" />}
    {stagesOf(list).map(stage => {
      const time = stageTime(list, stage);
      const rows = <RowList start={stage.start}>{list.topics.slice(stage.start - 1, stage.end).map((topic, index) => {
        const written = practiceTopic(topic.id);
        return <Row key={topic.id} number={stage.start + index} title={topic.title} note={topic.paid && paidTag[topic.paid]}
          meta={written?.time ?? (shared ? undefined : '正在写')} href={written ? topicPath(list, topic.id) : undefined}
          end={<PracticeMark kind="known" id={topic.id} label={topic.title + '，我会了'} />} />;
      })}</RowList>;
      if (!stage.name) return <div key={stage.start} className="practice-stage">{rows}</div>;
      return <section key={stage.start} aria-labelledby={'stage-' + stage.start}>
        <div className="practice-stage-heading">
          <h2 id={'stage-' + stage.start}>{stage.name}</h2>
          <small>{stage.end - stage.start + 1} 个{time && ' · ' + time}</small>
        </div>
        {rows}
      </section>;
    })}
  </Page>;
}

function Contents({ list, current }: { list: PracticeList; current: number }) {
  return <TopicContents position={`${current + 1} / ${list.topics.length}`}>
    <nav aria-label={list.name + '目录'}>{stagesOf(list).map(stage => <div key={stage.start}>
      {stage.name && <p>{stage.name}</p>}
      <ol start={stage.start}>{list.topics.slice(stage.start - 1, stage.end).map((topic, index) => {
        const position = stage.start - 1 + index;
        const row = <><span aria-hidden="true">{position + 1}</span><span>{topic.title}</span><KnownMark id={topic.id} /></>;
        return <li key={topic.id}>{practiceTopic(topic.id)
          ? <Link prefetch={false} href={topicPath(list, topic.id)} aria-current={position === current ? 'page' : undefined}>{row}</Link>
          : <div>{row}</div>}</li>;
      })}</ol>
    </div>)}</nav>
  </TopicContents>;
}

export function PracticeTopicPage({ list, topic }: { list: PracticeList; topic: PracticeTopic }) {
  const position = list.topics.findIndex(item => item.id === topic.id);
  const single = position >= 0;
  const following = single ? list.topics[position + 1] : undefined;
  const next = following && practiceTopic(following.id);
  return <Page topic back={{ href: listPath(list.slug), label: list.name }}>
    {single && <Contents list={list} current={position} />}
    <article>
      <header className="practice-opener">
        <p>{list.name}</p>
        {single && <p className="practice-number" ><span aria-hidden="true">{position + 1}</span><span className="visually-hidden">第 {position + 1} 个</span></p>}
        {/* Break a long title after its punctuation, not inside a phrase. */}
        <h1>{topic.name.split(/(?<=[，：])/).map(part => <span key={part}>{part}</span>)}</h1>
        <p>{topic.time}（估计）</p>
      </header>
      <p className="practice-line">{topic.line}</p>
      <dl className="practice-facts">
        <div><dt>适合</dt><dd>{withCode(topic.need)}</dd></div>
        <div><dt>做完有</dt><dd>{withCode(topic.out)}</dd></div>
      </dl>
      {topic.paid && <CostNotice service={topic.paid} />}
      <h2>会走这几步</h2>
      <ol className="practice-steps">{topic.steps.map(step => <li key={step}><span>{withCode(step)}</span></li>)}</ol>
      <div className="practice-copy"><CopyPrompt primary source={{ from: 'prompt-text' }} topic={topic.id}>复制 prompt</CopyPrompt></div>
      <ol className="practice-how">
        <li>打开 Codex 或 Claude，开一个新对话。能选的话，选会思考的模型，推理强度选中等，打开联网。</li>
        <li>贴进去，回答它开头的几个问题。</li>
      </ol>
      <h2>卡住了，贴一句过去</h2>
      <p className="practice-note">贴在原来那个对话里。对话找不到了，就开新的，重贴 prompt，再说你做到第几步。</p>
      <RowList className="practice-rescue">{rescue.map(([when, line]) => <li key={when}>
        <small>{when}</small><p>{line}</p><CopyLine source={{ text: line }} label={`复制“${when}”这一句`}>复制</CopyLine>
      </li>)}</RowList>
      <details className="practice-full">
        <summary className={textAction()}>看 prompt 全文（里面有答案）</summary>
        <pre id="prompt-text" tabIndex={0} aria-label="prompt 全文">{topic.prompt}</pre>
      </details>
      <h2>做完了，自己查一遍</h2>
      <p className="practice-note">不看聊天记录，说得出、做得到的再打勾。</p>
      <ul className="practice-goal-list">{topic.goals.map((goal, index) =>
        <li key={goal}><PracticeMark kind="checked" id={topic.id + ':' + index}>{withCode(goal)}</PracticeMark></li>)}</ul>
      <h2>哪里不对，告诉我</h2>
      <p className="practice-note">AI 讲错了，卡住了，中途不想做了，都算。填好发给介绍你来的人，或者贴到 GitHub。不要写名字、公司、密码和密钥。</p>
      <div className="practice-links">
        <CopyLine source={{ text: feedbackForm(topic) }}>复制反馈格式</CopyLine>
        <a className={textAction()} href={site.issues}>去 GitHub 提问 <span aria-hidden="true">↗</span></a>
      </div>
      {single && <div className="practice-after">
        <PracticeMark kind="known" id={topic.id}>这个我会了</PracticeMark>
        {next && <Link prefetch={false} rel="next" href={topicPath(list, next.id)}>
          <span><small>下一个 · {position + 2}</small><strong>{next.name}</strong></span><span aria-hidden="true">›</span>
        </Link>}
      </div>}
    </article>
  </Page>;
}
