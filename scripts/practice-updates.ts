// npm run updates                            what differs between the practice topics and their update log
// npm run updates 2027-01-05 [topic …]       record it for readers under the day of the release
// npm run updates wording [topic …]          accept new wording without telling readers
// Name topics to limit either command to them. A day already in the log takes more topics.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { practiceLogBehind, practiceLogFile, readPracticeLog, recordRelease, recordWording, topicFingerprints, type PracticeLog } from '../site/content/practice-log.ts';

const save = (log: PracticeLog) => writeFileSync(practiceLogFile, JSON.stringify(log, null, 2) + '\n');

function main([command, ...topics]: string[]) {
  const log = readPracticeLog(), today = topicFingerprints();
  if (!command) return console.log(practiceLogBehind(log, today) ?? 'The update log has every topic.');
  if (command === 'wording') {
    const result = recordWording(log, today, topics);
    save(result.log);
    console.log(`Accepted as wording only, with no entry (${result.topics.length}): ${result.topics.join(', ')}`);
  } else {
    const next = recordRelease(log, today, command, topics), entry = next.releases.find(({ date }) => date === command);
    save(next);
    console.log(`${command}: ${entry?.new.length ?? 0} new, ${entry?.changed.length ?? 0} changed`);
  }
  const waiting = practiceLogBehind(readPracticeLog(), today);
  if (waiting) console.log('\n' + waiting);
}

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
try { main(process.argv.slice(2)); } catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
