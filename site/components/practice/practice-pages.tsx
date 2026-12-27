import Link from 'next/link';
import type { ReactNode } from 'react';
import { site } from '../../config/site.ts';
import { localEntries } from '../../content/local-edition.ts';
import { chapterNumber, chapterPath } from '../../content/manifest.ts';
import {
  allPlaces, howToUsePath, listPath, listPlaces, listState, overviewPrompt, placeId, practiceFields, practiceFolder, practiceList, practiceLists,
  practiceProject, practiceRoot, practiceTopic, roughTime, stagesOf, stageTime, topicPath, writtenTopics,
  type PaidService, type PracticeList, type PracticePath, type PracticeTopic,
} from '../../content/practice.ts';
import { writtenTopicsOn } from '../../content/practice-directions.ts';
import { pageColumn } from '../../styled-system/recipes/page-column.js';
import { practicePage } from '../../styled-system/recipes/practice-page.js';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { textAction } from '../../styled-system/recipes/text-action.js';
import { BackLink } from '../ui/back-link.tsx';
import { FoldRow, LinksRow, Row, RowList } from '../ui/row-list.tsx';
import {
  CopyLine, CopyPrompt, KnownCount, KnownMark, NextTopic, OpenProject, PracticeMark, ProjectAction, ResumePractice, StartHere, TopicContents,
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

export const withCode = (text: string) => text.split('`').map((part, index) => index % 2 ? <code key={index}>{part}</code> : part);

export function PracticeFrame({ children, back, index, topic }: {
  children: ReactNode; back: { href: string; label: string }; index?: boolean; topic?: boolean;
}) {
  return <SeriesPage locale="zh">
    <ReaderLandingHeader locale="zh" practice={index ? 'page' : 'section'} />
    <div className={pageColumn() + ' ' + practicePage()} data-topic={topic || undefined}>
      <BackLink href={back.href}>{back.label}</BackLink>
      {children}
    </div>
  </SeriesPage>;
}

// A drawing of what version 1 looks like, not a form.
function SignUpPreview() {
  return <div className="practice-preview" role="img" aria-label="示意图：一张课程卡片，陶艺课，周日 10:00，还剩 3 个位子，下面填名字，按报名">
    <strong>陶艺课</strong>
    <span>周日 10:00</span>
    <span className="practice-preview-seats">还剩 3 个位子</span>
    <span className="practice-preview-label">名字</span>
    <span className="practice-preview-field">小林</span>
    <span className="practice-preview-action">报名</span>
  </div>;
}

const directions: { name: string; links: [slug: string, label: string][] }[] = [
  { name: '前端', links: [['frontend', '看这份清单']] },
  { name: '后端', links: [['backend-node', '用 Node.js'], ['backend-python', '用 Python']] },
  { name: '全栈', links: [['full-stack', '看这份清单'], ['full-stack-with-ai', '再加上 AI']] },
  { name: 'AI Engineer', links: [['ai-engineer', '看这份清单']] },
  { name: '只想用好 AI 写代码', links: [['coding-with-ai', '看这份清单']] },
];

function fieldState(lists: PracticeList[]) {
  const written = lists.filter(list => listState(list) === 'written').length;
  if (written) return `写好 ${written} 份`;
  return lists.some(list => listState(list) === 'started') ? '写了开头' : '还没写';
}

export function PracticeIndex() {
  const project = practiceProject;
  const places = allPlaces();
  return <PracticeFrame index back={{ href: '/zh/', label: '首页' }}>
    <h1>动手做</h1>
    <p className="practice-dek">书里的事，自己做一遍。挑一个主题，把 prompt 贴给你的 AI，它一步一步带你做。</p>
    <TextLink href={howToUsePath}>第一次来？先看怎么用</TextLink>
    <ResumePractice places={places} />
    <section aria-labelledby="where">
      <h2 id="where">你现在在哪一步？</h2>
      <div className="practice-start">
        <div>
          <h3>从零开始</h3>
          <p>做一个课程报名系统。先做出能打开的网页，再一版一版加。</p>
          <ol className="practice-track">{project.versions.map(version => <li key={version.name}>{version.name}</li>)}</ol>
          <OpenProject list={project.slug} href={listPath(project.slug)} places={places} />
        </div>
        <SignUpPreview />
      </div>
      <div className="practice-gap">
        <h3>会一点，想补缺的</h3>
        <p>学过，但 Git、SQL 总有一块不踏实。</p>
        <a className={textAction()} href="#fields">挑一样来补</a>
      </div>
      <p className="practice-note">以后写：想做得稳、想练取舍、在找工作。</p>
    </section>
    <section aria-labelledby="directions">
      <h2 id="directions">已经有方向了？</h2>
      <RowList>{directions.map(({ name, links }) => <LinksRow key={name} title={name}>{links.map(([slug, label]) =>
        <TextLink key={slug} href={listPath(slug)} label={`${name} · ${label}`}>{label}</TextLink>)}</LinksRow>)}</RowList>
    </section>
    <section aria-labelledby="fields">
      <h2 id="fields">只想补一样？</h2>
      <RowList>{practiceFields.map((field, index) => {
        const lists = practiceLists.filter(list => list.field === field);
        return <FoldRow key={field} title={field} more={fieldState(lists)} empty={lists.every(list => listState(list) === 'empty')} less="收起" open={index === 0}>
          {lists.map(list => listState(list) === 'empty' ? <small key={list.slug}>{list.name}（还没写）</small>
            : <TextLink key={list.slug} href={listPath(list.slug)}>{list.name}</TextLink>)}
        </FoldRow>;
      })}</RowList>
    </section>
    <p className="practice-notes">推荐用付费版的 Codex 或 Claude。免费版和别的 AI 也可以试，用量可能不够一次做完。AWS 和 AI API 另外收费，清单里会标出来。</p>
  </PracticeFrame>;
}

export function PracticeProjectPage() {
  const project = practiceProject;
  const [first, ...later] = project.versions;
  const count = project.topics.length;
  const written = listPlaces(project);
  const time = roughTime(project, { start: 1, end: count });
  const chapters = project.chapters.map(id => {
    const entry = localEntries.find(item => item.id === id);
    if (!entry) throw new Error('Unknown project chapter: ' + id);
    return entry;
  });
  return <PracticeFrame back={{ href: practiceRoot, label: '动手做' }}>
    <h1>{project.name}</h1>
    <p className="practice-dek">从一个能打开的网页，做到出了错也靠得住。一共五版，停在哪一版都能用。</p>
    <section className="practice-version" aria-labelledby="version-1">
      <div>
        <p>第 1 版</p>
        <h2 id="version-1">{first.name}</h2>
        <p>{first.line}</p>
        <p>{count} 个主题，{time ?? `写好了 ${written.length} 个`}。<br />做完前 {project.stages[0].end} 个，就有一个能发给别人的网址。</p>
      </div>
      <div className="practice-version-look"><SignUpPreview /><small aria-hidden="true">第 1 版大概长这样</small></div>
      <div className="practice-version-action"><ProjectAction places={written.map(({ topic, ...place }) =>
        ({ ...place, position: project.topics.findIndex(item => item.id === topic) + 1 }))} /></div>
    </section>
    <section aria-labelledby="route">
      <h2 id="route">第 1 版怎么走</h2>
      <p className="practice-note"><KnownCount ids={project.topics.map(topic => topic.id)} />会的在右边打勾，跳过就行。</p>
      <RowList>{project.stages.map((stage, index) => {
        const total = stage.end - stage.start + 1;
        const ready = written.filter(({ topic }) => project.topics.slice(stage.start - 1, stage.end).some(item => item.id === topic)).length;
        const estimate = roughTime(project, stage);
        return <FoldRow key={stage.name} rows title={stage.name} note={stage.result + (estimate ? ' · ' + estimate : '')} open={index === 0}
          more={ready === total ? `${total} 个` : ready ? `写好 ${ready} 个` : '还没写'} empty={!ready} less="收起">
          <TopicRows list={project} start={stage.start} end={stage.end} />
        </FoldRow>;
      })}</RowList>
    </section>
    <section aria-labelledby="chapters">
      <h2 id="chapters">书里对应的几章</h2>
      <p className="practice-note">先读后做，先做后读，都行。</p>
      <RowList>{chapters.map(entry => <Row key={entry.id} number={chapterNumber(entry)!} title={entry.title} href={chapterPath(entry)}
        meta={<span aria-hidden="true">›</span>} />)}</RowList>
    </section>
    <section aria-labelledby="later">
      <h2 id="later">后面四版</h2>
      <p className="practice-note">第 1 版有人做完了，再写下一版。</p>
      <ol className="practice-steps practice-versions" start={2}>{later.map(version => <li key={version.name}><div>
        <h3>{version.name}</h3><small>还没写</small>
        <p>{version.line}</p>
        <p>{version.uses}</p>
      </div></li>)}</ol>
    </section>
  </PracticeFrame>;
}

/** One row for each topic, with its tick. A topic without a prompt yet still shows its name. */
function TopicRows({ list, start, end }: { list: PracticeList; start: number; end: number }) {
  return <RowList start={start}>{list.topics.slice(start - 1, end).map((topic, index) => {
    const written = practiceTopic(topic.id);
    return <Row key={topic.id} number={start + index} title={topic.title} note={topic.paid && paidTag[topic.paid]}
      meta={written?.time ?? '还没写'} href={written ? topicPath(list, topic.id) : undefined}
      end={<PracticeMark kind="known" id={topic.id} label={topic.title + '，我会了'} />} />;
  })}</RowList>;
}

export function PracticePathPage({ path }: { path: PracticePath }) {
  const lists = path.lists.map(practiceList);
  const ids = lists.flatMap(list => list.topics.map(topic => topic.id));
  const open = writtenTopicsOn(path.slug);
  return <PracticeFrame back={{ href: practiceRoot, label: '动手做' }}>
    <h1>{path.name}</h1>
    <p className="practice-dek">{path.note}。</p>
    <p className="practice-note">{lists.length} 份清单，{ids.length} 个主题{open < ids.length && `，写好了 ${open} 个`}。<KnownCount ids={ids} />会的跳过，不用全做。</p>
    {path.overview && <section aria-labelledby="overview">
      <h2 id="overview">先看全貌</h2>
      <p className="practice-note">贴给 AI，聊 20–30 分钟，先知道这些东西怎么连在一起。</p>
      <div className="practice-links"><CopyPrompt source={{ text: overviewPrompt(path) }}>复制全貌 prompt</CopyPrompt></div>
    </section>}
    <StartHere places={lists.flatMap(listPlaces)} />
    {stagesOf(path, '顺序').map(stage => <section key={stage.start} aria-labelledby={'stage-' + stage.start}>
      <h2 id={'stage-' + stage.start}>{stage.name}</h2>
      <RowList start={stage.start}>{lists.slice(stage.start - 1, stage.end).map((list, index) => {
        const written = writtenTopics(list);
        return <Row key={list.slug} number={stage.start + index} title={list.name} href={listPath(list.slug)}
          meta={written === list.topics.length ? <>{written} 个主题<KnownCount inline ids={list.topics.map(topic => topic.id)} /></>
            : written ? `写好 ${written} 个` : '还没写'} />;
      })}</RowList>
    </section>)}
  </PracticeFrame>;
}

export function PracticeListPage({ list }: { list: PracticeList }) {
  return <PracticeFrame back={{ href: practiceRoot, label: '动手做' }}>
    <h1>{list.name}</h1>
    {list.overview && <>
      <p className="practice-dek">{list.overview.line}</p>
      <div className="practice-links"><CopyPrompt source={{ text: overviewPrompt(list) }}>先看全貌，复制这段 prompt</CopyPrompt></div>
    </>}
    <p className="practice-note">{list.topics.length} 个主题。<KnownCount ids={list.topics.map(topic => topic.id)} />会的在右边打勾，跳过就行。</p>
    {stagesOf(list).map(stage => {
      const time = stageTime(list, stage);
      const rows = <TopicRows list={list} start={stage.start} end={stage.end} />;
      if (!stage.name) return <div key={stage.start} className="practice-stage">{rows}</div>;
      return <section key={stage.start} aria-labelledby={'stage-' + stage.start}>
        <div className="practice-stage-heading">
          <h2 id={'stage-' + stage.start}>{stage.name}</h2>
          <small>{stage.end - stage.start + 1} 个{time && ' · ' + time}</small>
        </div>
        {rows}
      </section>;
    })}
  </PracticeFrame>;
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
  // The next one that can be opened. Topics still being written are passed over.
  const next = single ? list.topics.findIndex((item, index) => index > position && practiceTopic(item.id)) : -1;
  const place = placeId(list, topic.id);
  return <PracticeFrame topic back={{ href: listPath(list.slug), label: list.name }}>
    {single && <Contents list={list} current={position} />}
    <article>
      <header className="practice-opener">
        <p>{list.name}</p>
        {single && <p className="practice-number"><span aria-hidden="true">{position + 1}</span><span className="visually-hidden">第 {position + 1} 个</span></p>}
        {/* Break a long title after its punctuation, not inside a phrase. */}
        <h1>{topic.name.split(/(?<=[，：])/).map(part => <span key={part}>{part}</span>)}</h1>
        <p>{topic.time}（估计）</p>
      </header>
      <p className="practice-line">{topic.line}</p>
      <dl className="practice-facts">
        <div><dt>适合</dt><dd>{withCode(topic.need)}</dd></div>
        <div><dt>做完有</dt><dd>{withCode(topic.out)}</dd></div>
        {topic.where && <div><dt>在哪做</dt><dd>{withCode(practiceFolder(topic.where))}</dd></div>}
      </dl>
      {topic.paid && <CostNotice service={topic.paid} />}
      <h2>会走这几步</h2>
      <ol className="practice-steps">{topic.steps.map(step => <li key={step}><span>{withCode(step)}</span></li>)}</ol>
      <div className="practice-copy"><CopyPrompt primary source={{ from: 'prompt-text' }} place={place}>复制 prompt</CopyPrompt></div>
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
      <ul className="practice-goal-list">{topic.goals.map(goal =>
        <li key={goal.id}><PracticeMark kind="checked" id={topic.id + ':' + goal.id} place={place}>{withCode(goal.text)}</PracticeMark></li>)}</ul>
      <h2>哪里不对，告诉我</h2>
      <p className="practice-note">AI 讲错了，卡住了，中途不想做了，都算。填好发给介绍你来的人，或者贴到 GitHub。不要写名字、公司、密码和密钥。</p>
      <div className="practice-links">
        <CopyLine source={{ text: feedbackForm(topic) }}>复制反馈格式</CopyLine>
        <a className={textAction()} href={site.issues}>去 GitHub 提问 <span aria-hidden="true">↗</span></a>
      </div>
      {single && <div className="practice-after">
        <PracticeMark kind="known" id={topic.id} place={place}>这个我会了</PracticeMark>
        {next > 0 && <NextTopic from={place} to={placeId(list, list.topics[next].id)} href={topicPath(list, list.topics[next].id)}>
          <span><small>下一个 · {next + 1}</small><strong>{list.topics[next].title}</strong></span><span aria-hidden="true">›</span>
        </NextTopic>}
      </div>}
    </article>
  </PracticeFrame>;
}
