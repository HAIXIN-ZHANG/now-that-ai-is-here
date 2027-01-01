---
name: First time on a server: work out which one it is, then find the logs
line: All you get is a black window. The front desk says it went wrong at eight last night, and at eight there’s nothing in the log.
need: Can look for words in files with grep and a pipe. Docker’s installed, and you’ve started a container with it
time: 45 min
out: A small map of this server, and two messages you could really send
where: courts-server
checked: 2026-12-31
---
## Explanation

It was properly dark by the time Mim got to the weather station on the hill. Col, who looks after it, had gone down to have a tooth out and asked her to mind it for three days. There was a note. Key’s under the flowerpot. Anything you need’s in the book.

There are two huts up there, exactly alike, twenty steps apart. She opened the door, felt around, and found a lawnmower.

The key fits both.

### See which hut you’re in

When you log in to a server, what you see is a black window. Log in to another one, and it’s another black window. One’s being used by everybody, and one’s only for trying things on. They won’t mention it.

So ask three things on the way in:

```text
$ hostname
hill-2
$ whoami
mim
$ date +%Z
UTC
```

What’s this one called, who am I, and which place’s time is its clock on? The first two are often in the prompt already, `mim@hill-2:~$`. You just stop seeing them once you’ve looked at them every day.

The day you’ve got three windows open is the day you type in the wrong one. Before you change anything, type `hostname` again. It takes a second.

### Where things are kept

There’s no light in the hut, but Col puts things where they belong. The settings are pinned to the wall, the book’s on the table, and whatever Col carried up the hill is in the cupboard.

Linux servers have had habits like that for a long time too:

| Place | What’s usually in it |
|---|---|
| `/etc` | Settings. Who each thing listens to, which port it’s on, where it writes its log |
| `/var/log` | Logs |
| `/srv`, `/opt` | Programs somebody put on later |
| `/home` | A folder for each person |
| `/tmp` | Things put down for a moment. One day they’re gone |

They’re habits, not locks. Some people like to write the log next to the program, and nobody stops them. So when you can’t find something, look at the settings first. They often tell you:

```text
$ cat /etc/weather/weather.conf
STATION=2
LOG_DIR=/var/log/weather
```

### Start from the last page

It’s a thick book. If you want to know what just happened, you don’t start on page one.

```text
$ tail -n 2 /var/log/weather/weather.log
2026-12-14T21:10:00Z WARN fog, cannot see the mast
2026-12-14T23:40:00Z INFO fog gone
```

`tail` only shows the last few lines. With `tail -f` it stays there and prints each new line as it comes. When you’ve seen enough, press Ctrl + C. That stops you looking. It doesn’t stop anything being written.

To go back and forth, use `less`. The space bar goes down, `/` and a word looks for it, and `q` gets you out. Some machines are so small they haven’t even got that, and say `command not found`. Then use `tail`, `head` and `grep`. Don’t open a very big log with `cat`. It’ll print the whole thing from beginning to end and won’t leave out a word.

### The older books

```text
$ ls -l /var/log/weather
total 12
-rw-r----- 1 root adm 152 Dec 14 23:40 weather.log
-rw-r----- 1 root adm  67 Dec 14 00:00 weather.log.1
-rw-r----- 1 root adm  95 Dec 13 00:00 weather.log.2.gz
```

When a day’s full there’s a new book. Yesterday’s gets called `.1`, the one before moves back a place, and it’s been squashed to save room, so there’s a `.gz` on it. The bigger the number, the older it is. The oldest one gets thrown out when its time comes.

You can’t read a squashed one straight off. `zcat` spreads it out for you, and `zgrep` can look inside without that. It’ll take the ones that aren’t squashed too:

```text
$ zgrep WARN /var/log/weather/weather.log*
/var/log/weather/weather.log:2026-12-14T21:10:00Z WARN fog, cannot see the mast
/var/log/weather/weather.log.2.gz:2026-12-12T22:10:00Z WARN rain gauge stuck
```

Look only at the book on the table, and you’d say it happened once. The time with the rain gauge is in the cupboard.

### The clock on the wall

The book says that on the 14th, at ten past nine at night, there was fog and you couldn’t see the mast.

Mim thought about that. At nine that night she’d been at the bottom of the hill, looking up at more stars than she could count.

The `Z` at the end of the line means UTC, the time the whole world’s agreed on. Servers often keep that one, so that machines in different places don’t all tell a different story. Mim’s watch is on Perth time, eight hours ahead:

```text
$ TZ=Australia/Perth date -d '2026-12-14T21:10:00Z' '+%d %b %H:%M'
15 Dec 05:10
```

So it was ten past five the next morning. She’d been asleep.

When somebody gives you a time, it’s the time on their watch. Change it over before you go looking in a log. Where there’s daylight saving, the difference isn’t even the same in summer and winter, so have `date` work it out, and don’t do it in your head.

### It says keep out

Some files say `Permission denied` when you open them. They’re not broken. It means they weren’t meant for you, and there’s most likely a password in them. Write down what it’s called, and if you really need it, ask. You’ve been asked in to look at the logs. Nobody’s asked you to force the cupboard.

There’s another reason for not finding a log. The program didn’t write one to a file. It told systemd, which looks after starting and stopping things on a lot of Linux machines. Ask there: `journalctl -u NAME --since "1 hour ago"`, with `-f` to stay and watch. Everything else above was typed in a small container. There’s no systemd in one of those, so this line wasn’t.

Col came back on the third day with half a face still swollen, and went straight for the book.

For the first two days there was wind, rain and temperature, with every box filled in. The third day had one more line. Found the light switch. It’s in with the lawnmower.

## Topic · First time on a server: work out which one it is, then find the logs

### Before we start

1. Am I on a Mac or on Windows? Does `docker version` print both a Client and a Server part?
2. Have I ever logged in to somebody else's server? What did I type first?
3. Have I used `grep`? If not, have me do the topic about finding one line in a pile of files first.

A container plays the server here, so there's nothing to rent and nothing to pay. The first time, `node:24-slim` has to be downloaded, over 300 MB. You'd usually get on to a real server with `ssh`, and once you're in, you type the same things.

### Starting code

This is a booking site for a badminton hall in Sydney. The people and the data are made up. Today's 16 December 2026. From the group chat:

```text
Omar (front desk): somebody rang just after eight last night and said
they couldn't book. They'd tried a few times, and it kept saying "try
again later". This morning they tried again and it was fine. What
happened? Was it only them?

Lou: the site's on the machine called courts-1. I'm on a plane today,
so I've made you an account called helper.
Look, but don't change anything, and don't restart anything. When
you've worked it out, write to me and Priti. Priti's on duty today and
can change it.
```

First run `node -v`. It has to be 22.18 or later. `cd` to wherever you keep your practice folders, make a file called `make-courts.mjs`, and save this in it exactly as it is:

```js
import { mkdirSync, writeFileSync } from 'node:fs';

const root = 'courts-server';
mkdirSync(root); // If the folder is there already, stop here and overwrite nothing

writeFileSync(root + '/Dockerfile', `FROM node:24-slim
RUN useradd --system courts && useradd --create-home --shell /bin/bash --groups adm helper
COPY app.mjs /srv/courts/app.mjs
COPY fill.mjs /tmp/fill.mjs
RUN node /tmp/fill.mjs && rm /tmp/fill.mjs
WORKDIR /home/helper
USER courts
CMD ["node", "/srv/courts/app.mjs"]
`);

// The site itself. Every time somebody opens it, it writes a line in the log
writeFileSync(root + '/app.mjs', `import { appendFileSync } from 'node:fs';
import { createServer } from 'node:http';

const log = (text) => appendFileSync('/var/log/courts/app.log', new Date().toISOString().slice(0, 19) + 'Z ' + text + '\\n');
createServer((req, res) => {
  log('INFO GET ' + req.url.slice(0, 80) + ' 200');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Badminton hall, online booking\\n');
}).listen(3000, () => log('INFO started'));
`);

// Set up the server: its settings, and a few days of logs
writeFileSync(root + '/fill.mjs', `import { execSync } from 'node:child_process';
import { mkdirSync, utimesSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const put = (name, text, time) => { writeFileSync(name, text); utimesSync(name, new Date(time), new Date(time)); };
const two = (n) => String(n).padStart(2, '0');
const logs = '/var/log/courts';
mkdirSync(logs, { recursive: true });
mkdirSync('/etc/courts');

put('/etc/courts/courts.env', \`PORT=3000
LOG_DIR=/var/log/courts
# Back up at nine every morning, the hall opens at ten
BACKUP_AT=09:00
\`, '2026-12-14T01:20:00Z');
put('/etc/courts/secret.env', 'DB_PASSWORD=made-up-only\\n', '2026-10-02T03:00:00Z');

for (const day of [13, 14, 15, 16]) {
  const lines = [];
  const add = (h, m, s, text) => lines.push('2026-12-' + day + 'T' + two(h) + ':' + two(m) + ':' + two(s) + 'Z ' + text);
  const last = day === 16 ? 3 : 24;
  const backup = day === 13 ? 17 : 9;
  for (let i = 0; i < last * 12; i += 1) {
    const h = Math.floor(i / 12);
    const m = (i % 12) * 5;
    const s = (i * 7) % 60;
    const who = 'm' + ((i * 11 + day) % 60 + 10);
    const court = (i * 5 + day) % 8 + 1;
    const busy = h === backup && m < 25;
    if (day === 14 && h === 1 && m === 20) add(1, 20, 0, 'INFO settings loaded BACKUP_AT=09:00');
    if (h === backup && m === 0) add(h, 0, 0, 'INFO backup started');
    if (h === backup && m === 25) add(h, 25, 0, 'INFO backup finished');
    if (busy && day !== 13) {
      for (let n = 0; n < (day === 15 ? 3 : 1); n += 1) add(h, m + 1 + n, s, 'ERROR booking failed court=' + ((court + n) % 8 + 1) + ' who=m' + (20 + (m / 5 * 2 + n * 3 + day) % 9) + ' reason=locked');
    } else if (h > 12 && h < 20) {
      if (i % 6 === 0) add(h, m, s, 'INFO GET / 200');
    } else if (i % 10 === 3) add(h, m, s, 'INFO booking failed court=' + court + ' who=' + who + ' reason=taken');
    else if (i % 3 === 1) add(h, m, s, 'INFO booking ok court=' + court + ' who=' + who);
    else add(h, m, s, 'INFO GET /courts/' + court + ' 200');
  }
  const text = lines.join('\\n') + '\\n';
  const end = day === 16 ? '2026-12-16T02:55:00Z' : '2026-12-' + (day + 1) + 'T00:00:00Z';
  if (day === 16) put(logs + '/app.log', text, end);
  if (day === 15) put(logs + '/app.log.1', text, end);
  if (day === 14) put(logs + '/app.log.2.gz', gzipSync(text), end);
  if (day === 13) put(logs + '/app.log.3.gz', gzipSync(text), end);
}
execSync('chown -R courts:adm /var/log/courts && chmod 750 /var/log/courts && chmod 640 /var/log/courts/* && chmod 600 /etc/courts/secret.env');
`);
console.log('Done. Now: cd ' + root);
```

First see whether anybody's using the names `courts` and `courts-server`. Both commands should only show headings:

```bash
docker ps -a --filter "name=^courts$"
docker images courts-server
```

If there's one from the last time you did this page, clear it up as in “Clean-up” below and start again. If it's something else, don't start it and don't delete it. Choose another name, and change it everywhere below.

Then type these one line at a time:

```bash
node make-courts.mjs
cd courts-server
docker build -t courts-server .
docker run -d --init --name courts --hostname courts-1 -p 127.0.0.1:3100:3000 courts-server
docker exec -it -u helper courts bash
```

The last one's you logging in, and the prompt turns into `helper@courts-1:~$`. If it says the name `courts` is already taken, look with `docker ps -a` first to see whether it's one you left behind last time. If it says 3100 is taken, change it to 3101, run `docker rm courts`, and start it again. On Windows, use PowerShell. To come out, type `exit`. The server goes on running.

### Quick checks

1. (Step 2) There's `shop.log`, `shop.log.1` and `shop.log.5.gz`. Which is the oldest?
2. (Step 3) The server's on UTC, and Perth is eight hours ahead. A customer in Perth says it went wrong at seven this morning. What time do you look for in the log?
3. (Step 4) The line before the error says “started sending the report”. Can you say that sending the report broke it?

### Goals

- On a server you've never seen, say which one it is, who you are and which place's time its clock is on, before anything else.
- Start from `/etc` and `/var/log` and find a program's settings and logs, the old and squashed ones too.
- Change the time somebody gave you into the time in the log, and only then go looking.

### Leave out

How to connect with SSH (that's in the topic about SSH keys), changing permissions, seeing which programs are running, and log platforms.

### References

<https://man7.org/linux/man-pages/man7/hier.7.html>
<https://man7.org/linux/man-pages/man1/tail.1.html>
<https://man7.org/linux/man-pages/man1/less.1.html>
<https://man7.org/linux/man-pages/man8/logrotate.8.html>
<https://man7.org/linux/man-pages/man1/journalctl.1.html>
<https://docs.docker.com/reference/cli/docker/container/exec/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Log in, and work out which machine it is, who you are and which time its clock is on. Watch the log, and open `http://localhost:3100` once in the browser on your own computer | Your own line turns up in the log. You can say what time it has, and how far that is from your watch |
| 2 | Start from the name `courts` and find the settings, the program and the logs. How many logs are there, and which day is each? | A small map, six lines or fewer. You can say which file won't open, and whether that matters |
| 3 | Turn “just after eight last night” into the time in the log, and find that part. Then see whether it happened on the days before | You can say which minutes, how many times and how many people. Omar's “was it only them?” has an answer |
| 4 | Look at what's before and after that part, and at the settings, and say what the cause looks like. Write two messages, one to Omar, and one to Lou and Priti | Omar's has no jargon in it. Priti's says what time it has to be changed by |

### Clean-up

It costs nothing, but the container's still running. `exit` first, and on your own computer run `docker rm -f courts` and `docker rmi courts-server`. Delete only those two, both made this time. You can keep the folder `courts-server`. If you'd like to do it again, start from `docker build`.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Until I say I've worked it out, don't tell me the cause, and don't remind me to look at the backup.
- `make-courts.mjs` sets the puzzle, and the answers are in it. Have me copy it. I don't need to read it.
- I type the commands myself. I only look and don't change anything. This account couldn't anyway.

**Step 1**

Say first: until you know where you're standing, don't go looking for things.

Always do: `hostname`, `whoami`, `date`. Then `tail -f /var/log/courts/app.log`, and open the web page while that's running.

I should see: `courts-1`, `helper`, and UTC in what `date` says. When the page opens there's one more line, `INFO GET / 200`. The browser may come back for `/favicon.ico`, and that's another line. The time on it is UTC, with today's date. The lines before it stop on 16 December, because those were made up.

Hints in order: Ctrl + C gets you out of `tail -f`. `less` says there's no such command, because this container's small and hasn't got it, and there's no need to install it. If my watch happens to be on UTC as well and I can't see a difference, have me run `TZ=Australia/Sydney date` to see what time it is at the hall.

Ask before moving on: When you pressed Ctrl + C, did the site stop?

Listen for: No, `tail` did. Open the page again and it still works.

**Step 2**

Say first: a name's enough to go looking with. The habits tell you where to try first.

Always do: `ls -d /*/courts /var/*/courts`. The star stands for anything at all.

I should see: `/etc/courts`, `/srv/courts` and `/var/log/courts`. The settings have `PORT`, `LOG_DIR` and `BACKUP_AT` in them. There are four logs: `app.log` starts at midnight on the 16th, `.1` is the 15th, `.2.gz` is the 14th and `.3.gz` is the 13th, each from midnight to midnight UTC.

`/etc/courts/secret.env` won't open and says `Permission denied`. You can tell from the name that it's a password. We don't need it this time, so it doesn't matter, and there's no need to ask for it.

Hints in order: use `cat` for the settings, because they're short. To see which day a log is, `head -n 1` shows the first line, and for a squashed one it's `zcat FILE | head -n 1`. The date in `ls -l` is when it was last written to, not the date of the first line.

Ask before moving on: What if we'd like to see 10 December?

Listen for: It's gone. The oldest is the 13th. Somebody decided how long logs are kept, and after that they're not there, so when something goes wrong, come and look early.

If I notice something in the settings, have me write it down, and talk about it in step 4.

**Step 3**

Say first: the time Omar gave is the one on the wall at the hall.

Always do: `date -d 'TZ="Australia/Sydney" 2026-12-15 20:00'`, which prints `Tue Dec 15 09:00:00 UTC 2026`. So look for `T09:`, in `app.log.1`.

I should see: `grep -c ERROR app.log.1` is 15. The first is at 09:01:36 and the last at 09:23:04, which is 20:01 to 20:23 by the hall's clock. They all say `reason=locked`. It's 9 people altogether.

The days before: `zgrep -c ERROR app.log*`. There are 5 on the 14th, 5 people, also between nine and half past, and nobody rang about those. The 13th and the 16th have 0.

Hints in order: if you look for `T20:` straight away, there's just one failure, with `reason=taken`. That court had already been booked. It happens every day, and it isn't what went wrong. To count people, use `grep ERROR app.log.1 | grep -oE 'who=m[0-9]+' | sort -u | wc -l`. Count `ERROR` and `INFO booking failed` separately.

Ask before moving on: If you'd only looked at yesterday's, what would you have told Omar?

Listen for: That it was only last night. In fact it was there the night before too. It plainly comes at a set time, and it'll most likely come again tonight.

**Step 4**

Say first: on both days it starts at about the same time and stops at about the same time. When something comes at a set time, look for whatever runs at a set time.

Always do: `grep -B 1 -m 1 ERROR app.log.1`. The line before the first error is `backup started`, at 09:00, and `backup finished` is at 09:25. The settings say `BACKUP_AT=09:00`, and above it, “Back up at nine every morning, the hall opens at ten”. Whoever wrote that was thinking of nine in the morning in Sydney. Nine on the server is eight in the evening in Sydney, just when the most people are booking.

When was it changed? `zgrep settings app.log.2.gz` says these settings came in at 01:20 on the 14th, and `ls -l /etc/courts` has the same time. On the 13th the backup was still at 17:00, which is four in the morning in Sydney.

Hints in order: read what comes after the hash in the settings again. Whose nine o'clock does it mean? What time was the backup on the 13th? Write “it looks like”, not “it is”. The times match and `locked` means something was locked, but nobody's really turned off the backup and tried again.

For Omar, something like: “It wasn't only them. Between 8:01 and 8:23 last night, 9 people couldn't book, and at the same time the night before there were 5 more. It may happen again at 8 tonight. I've asked Priti to change it before then. If anybody rings tonight, ask them to try again in half an hour, or write it down for them.”

For Lou and Priti, something like: “Up to the 13th the backup ran at 17:00 UTC. On the 14th it was changed to 09:00. The comment says nine in the morning, but the server's on UTC, and that's eight in the evening in Sydney. On the 14th and 15th, all the `locked` errors in bookings are within the 25 minutes from when the backup starts to when it finishes, 5 of them and 15. It looks as if the backup locks the table. I haven't tried turning it off. I'd suggest changing it back to 17:00 before 8 tonight, and putting UTC in the comment. The commands I used are below. I haven't changed anything.”

Ask before moving on: If the `helper` account could change the settings, would you just change them while you're there?

Listen for: No. I was asked to look, not to change it. It'd need a restart as well, and people are using it. Write it down clearly and get the person on duty. It's ten minutes' work.

One more to ask: Once it's back at 17:00, have we found out what's wrong?

Listen for: No. Nobody books at four in the morning, so you couldn't tell whether anything's locked. It only means it isn't in anybody's way for now. Why the table gets locked is another ticket.

### Quick check answers (for the AI only)

1. `shop.log.5.gz`. The bigger the number, the older.
2. 23:00 the day before.
3. No, only that it looks like it. One coming after the other doesn't mean it caused it. See whether it's like that every time, and it's best to turn it off and try again.

### Common mistakes (for the AI only)

- Looking for “eight o'clock” as it is, not finding it, and saying there's nothing in the log.
- Looking only at `app.log`, and forgetting that yesterday's has been moved to another book.
- Counting `reason=taken` as well, and saying there were dozens of failures.
- Seeing `Permission denied` and going off to find out how to become root.
- Pasting a whole log to an AI. In a real log there are things about customers. Choose the lines you need, read them, and then paste.
- Not seeing a folder called `courts` in the container. Either `-u helper` was left out, or I'm still on my own computer. Type `hostname`.

### Explain it back

1. Tell Omar: when you were looking into it, why did you first have to ask which place's eight o'clock it was?
2. You've just logged in to a server you've never seen. What do you do first?

For the AI only: The server's clock keeps another time, eleven hours behind the hall. Eight in the evening for Omar is nine in the morning in that log. If you don't change it over first, you end up in another part of it and think everything was fine. For the second: I check which machine I'm on, which user I am, and what time zone its clock uses. Then I look in /etc for the settings and /var/log for the logs, including the older compressed ones. I only read until I know what's going on, and I ask before I change anything.

### Next

There was a file this time that wouldn't open. The next topic is about who may touch which file, and why there's that row of dashes and letters at the front of `ls -l`.
