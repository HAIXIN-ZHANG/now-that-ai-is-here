import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { practiceLists, practiceProject, practiceTopic } from './practice.ts';

// When each practice topic was first published, and when its steps or goals last changed for a reader.
// `npm run updates` writes the file. A unit test fails while it is behind the topics.
export const practiceLogFile = 'site/content/practice-updates.json';

/** One day. Within a day, what went live last comes first. */
export type PracticeRelease = { date: string; new: string[]; changed: string[] };
/** The fingerprints say which steps and goals the log already knows. */
export type PracticeLog = { releases: PracticeRelease[]; fingerprints: Record<string, string> };

const isDay = (value: string) => /^\d{4}-\d\d-\d\d$/.test(value) && new Date(value + 'T00:00:00Z').toJSON()?.slice(0, 10) === value;

/** Every topic a reader can follow, by checklist. The project's own topics come last. */
export function topicFingerprints(): Record<string, string> {
  return Object.fromEntries([...practiceLists, practiceProject].flatMap(list => list.topics).flatMap(({ id }) => {
    const topic = practiceTopic(id);
    if (!topic) return [];
    const parts = JSON.stringify([topic.steps, topic.goals.map(({ text }) => text)]);
    return [[id, createHash('sha256').update(parts).digest('hex').slice(0, 8)]];
  }));
}

export function readPracticeLog(json = readFileSync(practiceLogFile, 'utf8')): PracticeLog {
  const log = JSON.parse(json) as PracticeLog, seen = new Set<string>();
  const fail = (reason: string) => { throw new Error(`${practiceLogFile}: ${reason}`); };
  log.releases.forEach(({ date, new: added, changed }, index) => {
    if (!isDay(date)) fail('not a day: ' + date);
    if (index && log.releases[index - 1].date <= date) fail('each day appears once, the latest first: ' + date);
    if (!added.length && !changed.length) fail('nothing happened on ' + date);
    for (const id of [...added, ...changed]) if (!log.fingerprints[id]) fail('unknown topic: ' + id);
    if (new Set([...added, ...changed]).size !== added.length + changed.length) fail('a topic appears twice on ' + date);
    for (const id of added) { if (seen.has(id)) fail('new twice: ' + id); seen.add(id); }
  });
  for (const id of Object.keys(log.fingerprints)) if (!seen.has(id)) fail('no first day for ' + id);
  return log;
}

export function compareTopics({ fingerprints }: PracticeLog, today: Record<string, string>) {
  return {
    added: Object.keys(today).filter(id => !fingerprints[id]),
    changed: Object.keys(today).filter(id => fingerprints[id] && fingerprints[id] !== today[id]),
    gone: Object.keys(fingerprints).filter(id => !today[id]),
  };
}

const inOrder = (fingerprints: Record<string, string>, today: Record<string, string>) =>
  Object.fromEntries(Object.keys(today).flatMap(id => fingerprints[id] ? [[id, fingerprints[id]]] : []));

function chosen(waiting: string[], only: readonly string[]) {
  const unknown = only.filter(id => !waiting.includes(id));
  if (unknown.length) throw new Error('These topics have nothing to record: ' + unknown.join(', '));
  return only.length ? waiting.filter(id => only.includes(id)) : waiting;
}

/** Add what went live on one day. A topic that is new that day is not also changed. Names limit it to those topics. */
export function recordRelease(log: PracticeLog, today: Record<string, string>, date: string, only: readonly string[] = []): PracticeLog {
  if (!isDay(date)) throw new Error('Not a day: ' + date);
  const { added, changed, gone } = compareTopics(log, today), taken = chosen([...added, ...changed], only);
  if (!taken.length && !gone.length) throw new Error('No topic has changed, so there is nothing to record.');
  const kept = log.releases.map(release => ({ ...release, new: release.new.filter(id => !gone.includes(id)), changed: release.changed.filter(id => !gone.includes(id)) }));
  if (kept[0] && kept[0].date > date) throw new Error(`The log already has a later day, ${kept[0].date}.`);
  const same = kept[0]?.date === date ? kept.shift()! : { new: [], changed: [] };
  const fresh = [...taken.filter(id => added.includes(id)), ...same.new];
  const revised = [...new Set([...taken.filter(id => changed.includes(id)), ...same.changed])].filter(id => !fresh.includes(id));
  return {
    releases: [{ date, new: fresh, changed: revised }, ...kept].filter(release => release.new.length || release.changed.length),
    fingerprints: inOrder({ ...log.fingerprints, ...Object.fromEntries(taken.map(id => [id, today[id]])) }, today),
  };
}

/** Accept new wording without an entry, because readers have nothing to redo. */
export function recordWording(log: PracticeLog, today: Record<string, string>, only: readonly string[] = []) {
  const topics = chosen(compareTopics(log, today).changed, only);
  if (!topics.length) throw new Error('No topic has changed, so there is nothing to record.');
  return { topics, log: { ...log, fingerprints: { ...log.fingerprints, ...Object.fromEntries(topics.map(id => [id, today[id]])) } } };
}

/** What a release still has to record, or null. */
export function practiceLogBehind(log = readPracticeLog(), today = topicFingerprints()): string | null {
  const { added, changed, gone } = compareTopics(log, today);
  const lines = [['New', added], ['Changed', changed], ['No longer there', gone]] as const;
  const waiting = lines.filter(([, ids]) => ids.length).map(([name, ids]) => `${name} (${ids.length}): ${ids.join(', ')}`);
  return waiting.length ? ['Practice topics differ from the update log.', ...waiting,
    'For readers to see it:      npm run updates <day of the release, such as 2027-01-05>',
    'Only the wording changed:   npm run updates wording'].join('\n') : null;
}
