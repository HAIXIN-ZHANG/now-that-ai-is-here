---
name: The disk’s full, the memory’s full: first see who’s taking it up
line: The name’s been wiped off the board, and the locker still won’t open.
need: Can log in to a server and read its logs, and have started a container with Docker
time: 55 min
out: 33 MB freed, one booking record put right, and a way to know next time before it’s full
where: courts-full
checked: 2026-12-31
---
## Explanation

There’s a whiteboard as you come into the change rooms at the council pool. Whoever takes a locker writes their name next to the number.

On Saturday afternoon Neville, who looks after the change rooms, has a look at the board, and half of it’s empty. But people keep telling him the lockers are all shut, and they can’t get into a single one.

### Count the board, or count the lockers

There are two ways of counting on a server’s disk as well. `du` goes by the names of the files and adds them up one by one. It’s counting the board. `df` asks the disk how much room there is. It’s counting the lockers.

Most days they’re about the same. One day they’re a long way apart:

```text
$ df -h /srv/pool
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           8.0M  4.7M  3.4M  59% /srv/pool
$ du -sh /srv/pool
0	/srv/pool
```

Nearly five megabytes are gone, and add it up by name and there’s next to nothing.

Then Neville remembers. The board was such a mess this morning that he’d wiped off a few people who’d been in the water for hours.

The names were gone. The people were still in the pool, with the keys on their wrists.

When you delete a file, what you wipe off is the name. If a program’s got it open, everything in it is still there and still takes up room, and it’s only really free once that program lets go. That’s how you can delete the biggest log on the machine and the disk doesn’t budge.

### Whose wrist is the key on

Linux keeps track of which files every program has open. If the name’s been wiped off, it writes `(deleted)` after it:

```text
$ find /proc/[0-9]*/fd -lname '*(deleted)' -printf '%p -> %l\n' 2>/dev/null
/proc/16/fd/17 -> /srv/pool/towels.log (deleted)
```

Program number 16’s still got hold of it. On a machine with `lsof` installed, `lsof +L1` shows you too.

What you do is ask them to come out of the water and give the locker back. Restart the program, and it lets go. Some programs understand if you say “start a new book”, and then you don’t even have to stop them.

Better still, don’t go wiping names off to begin with. If you need the room, tip out what’s inside and leave the name where it is: `: > towels.log`. Most programs that write a log carry on from wherever the end is, so once it’s been emptied, it starts again from the top.

### Full, in the middle of a sentence

When there aren’t enough lockers, people go home. When there’s not enough disk, the program doesn’t always go home. It may be in the middle of saying something.

It’s writing down a record. Twenty letters in, there’s no more room, and that’s where it stops. When there’s room again, the next one carries straight on, and the two are stuck together in one line. So you’re not finished when you’ve made room. Go and see what was being written while it was full.

Sometimes `df` says there’s still room, and you still can’t make a new file. That’s most likely too many little files. It’s run out of numbered tags to give them. `df -i` shows that.

### Too many people in the water

Memory’s another matter. That’s not the lockers, it’s the pool.

A pool holds so many people. If somebody else jumps in, somebody’s got to come out. Linux doesn’t discuss it. It picks one, most likely whoever’s taking up the most room, and lifts them straight out. The program doesn’t get to say anything. There are no last words in the log. In the window where it was typed there’s one word:

```text
Killed
```

The exit code’s 137. When you see 137, your first thought should be that somebody lifted it out. Then go and ask whether it was about memory. The machine keeps a record.

The one who’s lifted out isn’t always the one who caused the trouble. There’s somebody by the edge on a very large lilo who’s been floating there all afternoon without a sound. They’re taking up the most room too.

When you’re looking at how much is left, don’t go by the number under `free`. Linux uses spare memory to hold on to files it’s just looked at, and gives it back the moment anybody needs it, so `free` is small all year round. The one to look at is `available`, how much it could still come up with.

### After you’ve made room

There’s room now, and the log’s still growing. Same day next month it’ll be full again. Somebody has to start a new book every so often and only keep the last few. And if anything’s picking up a whole year’s records in one armful, change it so that it writes a page, hands it over, and writes the next.

Put up a sign as well: at eight tenths, call somebody. Don’t wait until it’s full.

Towards closing time the last swimmer climbs out, slides the key off their wrist, and opens locker seventeen. Their towel’s still in it.

They look at the whiteboard. Where’s my name gone?

## Topic · The disk’s full, the memory’s full: first see who’s taking it up

### Before we start

1. Am I on a Mac or on Windows? Does `docker version` print both a Client and a Server part?
2. Has my computer ever told me it's running out of space? What did I delete first?
3. Would a program say the same thing for `Permission denied` as for a full disk?

A container plays the server. It gets a disk of only 40 MB and 256 MB of memory, so both are easy to fill. There's nothing to pay, and it won't fill up my own computer. If `node:24-slim` hasn't been used here before, it has to be downloaded first, over 300 MB.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Omar (front desk): nobody can book. Everybody gets "try again later".
The site opens all right.

Priti: the disk's full. There's a debug.log that's the biggest. If I
delete that it'll be fine, won't it?

Lou: hang on. The bookings are on that disk too, and we can't lose a
single line.
And another thing. The program that makes the end-of-year receipts
got halfway last night and was just gone. It didn't say anything.
Have a look at that while you're there.
```

`cd` to wherever you keep your practice folders and make a folder called `courts-full`. If there's one already, look at what's in it first and don't overwrite it. Three files go in it.

`Dockerfile`:

```dockerfile
FROM node:24-slim
COPY app.mjs receipts.mjs /srv/courts/
CMD ["node", "/srv/courts/app.mjs"]
```

`receipts.mjs`:

```js
// It's the end of the year. One receipt for every booking, 4 KB each
const pages = [];
for (let n = 1; n <= 60000; n += 1) {
  pages.push(Buffer.alloc(4096, 'Receipt ' + n + ' '));
}
for (const page of pages) process.stdout.write(page);
```

The long first part only fills up the disk, and there's no need to look at it closely. The last two parts are worth reading. `app.mjs`:

```js
import { appendFileSync, mkdirSync, openSync, closeSync, writeSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';

const home = '/var/lib/courts';
const line = (n) => '2026-12-' + String(n % 16 + 1).padStart(2, '0') + ' court=' + (n % 8 + 1) + ' who=m' + (n * 11 % 900 + 100) + ' ok\n';

// Set up the machine: the bookings, three backups, and a debug log that never stops
mkdirSync(home + '/backups', { recursive: true });
mkdirSync(home + '/logs', { recursive: true });
const book = Array.from({ length: 60000 }, (_, n) => line(n)).join('');
writeFileSync(home + '/bookings.txt', book);
for (const day of [13, 14, 15]) writeFileSync(home + '/backups/bookings-12-' + day + '.txt', book);
let log = openSync(home + '/logs/debug.log', 'a');
try {
  for (;;) writeSync(log, 'DEBUG nobody reads this line '.repeat(40) + '\n');
} catch (error) {
  console.log('cannot write to the log any more: ' + error.code);
}
let today = 0;
try {
  for (;; today += 1) appendFileSync(home + '/bookings.txt', '2026-12-16 court=' + (today % 8 + 1) + ' who=m' + (today * 7 % 900 + 100) + ' ok\n');
} catch (error) {
  console.log(today + ' bookings today, and the next one did not go in: ' + error.code);
}

createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.url !== '/book') return res.end('Badminton hall, online booking\n');
  try {
    appendFileSync(home + '/bookings.txt', '2026-12-16 court=3 who=m777 ok\n');
    res.end('Booked\n');
  } catch (error) {
    console.log('a booking did not go in: ' + error.code);
    res.end('Try again later\n');
  }
}).listen(3000, () => console.log('open'));

// On HUP, open the log again as a new one
process.on('SIGHUP', () => {
  closeSync(log);
  log = openSync(home + '/logs/debug.log', 'a');
  console.log('started a new log');
});
```

First see whether anybody's using the name `courts-full`. Both commands should only show headings:

```bash
docker ps -a --filter "name=^courts-full$"
docker images courts-full
```

If there's one from the last time you did this page, clear it up as in “Clean-up” below and start again. If it's something else, don't start it and don't delete it. Choose another name, and change it everywhere below.

Then:

```bash
docker build -t courts-full .
docker run -d --init --name courts-full --hostname courts-1 --tmpfs /var/lib/courts:size=40m -m 256m --memory-swap 256m -p 127.0.0.1:3500:3000 courts-full
docker logs courts-full
```

Opening `http://localhost:3500/book` in the browser makes one booking. At the moment it says “Try again later”. To log in, use `docker exec -it -w /var/lib/courts courts-full bash`. If it says 3500 is taken, change it to 3501, run `docker rm courts-full`, and start it again.

That 40 MB disk is really made out of memory. When the container stops, everything on it is gone. So until you've finished, don't stop it and don't restart it.

### Quick checks

1. (Step 2) You delete a 2 GB log, and `df` doesn't change at all. What's the most likely reason?
2. (Step 3) The disk was full for ten minutes. There's room now, and the site's fine. What else do you go and look at?
3. (Step 4) A program's suddenly gone, its log stops halfway, and the exit code's 137. What do you think of first?

### Goals

- Use `df` to see whether it's full and `du` to find what's doing it, and when the two don't agree, find who's still holding on.
- Before making room, tell what can be deleted from what you have to ask about and what you mustn't touch.
- See 137, find the evidence that memory ran out, and change the program so that it doesn't hold everything at once.

### Leave out

Making a disk in the cloud bigger, LVM, tuning swap, and setting Node.js's own memory limit.

### References

<https://man7.org/linux/man-pages/man1/df.1.html>
<https://man7.org/linux/man-pages/man1/du.1.html>
<https://man7.org/linux/man-pages/man2/unlink.2.html>
<https://man7.org/linux/man-pages/man8/logrotate.8.html>
<https://man7.org/linux/man-pages/man1/free.1.html>
<https://nodejs.org/api/stream.html#event-drain>
<https://docs.docker.com/engine/containers/resource_constraints/>
<https://docs.kernel.org/admin-guide/cgroup-v2.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Only look, and delete nothing. How full is the disk, and with what? List it from big to small, and next to each write: can delete, have to ask, or mustn't touch | All four things are sorted. You can say why the site opens and nobody can book |
| 2 | Do what Priti says and delete `debug.log`, but first guess what `df` will turn into. If it doesn't budge, find who's holding on, and get them to let go without stopping the site | `df` goes from 100% to below 20%, and the site's up the whole time |
| 3 | Make another booking, then look at the last few lines of `bookings.txt`. Put the broken one right, and keep a copy from before you do | Every line's complete. You can say which booking only has half a line left |
| 4 | Run `node /srv/courts/receipts.mjs` once, with `wc -c` after it to count the bytes. It'll disappear partway. Find out why, and change it until it gets to the end. Then write Lou a few sentences | It prints 245760000. You can say how to know next time before it's full |

### Clean-up

It costs nothing, but the container's still running. `exit` first, and on your own computer run `docker rm -f courts-full` and `docker rmi courts-full`. Delete only those two, both made this time.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Before deleting anything, have me say what it is, whether there's a second copy, and who's using it.
- No `rm -rf`. Here it's one file at a time.
- If I want to restart the container, stop me. This disk's made of memory, and once it stops the bookings are gone. On a real server a restart would leave what's on the disk where it is, and whoever's holding on would let go, but the site would be down for a while.

**Step 1**

Say first: find out which disk it is and how full. A machine often has several.

Always do: `df -h .`, then `du -ah . | sort -rh | head`.

I should see: 40M, 100% used. `logs/debug.log` is 33M, the three backups are 1.8M each, and `bookings.txt` is 1.8M.

Sorting them: the debug log can be emptied. The backups are a question for Lou: which days they are, and whether there are any somewhere else. `bookings.txt` mustn't be touched.

The site opens because the front page doesn't need to write anything. A booking has to write a line, and can't. `docker logs courts-full` has `ENOSPC` in it, which means there's no room left.

Hints in order: `du` from `/` takes ages, so start from a folder on the disk that's full. Have a look at `df -i .` too. Only about one per cent is used, so it isn't the numbered tags this time.

Ask before moving on: Deleting the three backups would free up 5 MB as well. Why not delete those first?

Listen for: While something's going wrong is exactly when you're most likely to need a backup. Start with what nobody's going to use.

**Step 2**

Have me guess first, then type `rm logs/debug.log`.

I should see: `df` still says 100%, and `du` is down to around 7.2M. There are 33 MB between the two.

Always do: `find /proc/[0-9]*/fd -lname '*(deleted)' -printf '%p -> %l\n' 2>/dev/null`. In the path it prints, the number after `/proc/` is the program's number. It's a very small one, and mine may be different.

This site understands `HUP`. When it hears that, it opens the log again as a new one. That's in the last part of `app.mjs`. So `kill -HUP THAT_NUMBER`. It's called `kill`, but it only passes on a message, and the message here is `HUP`, not stop.

I should see: `df` goes to 18%, and `logs/debug.log` is there again, empty. The site never stopped.

Hints in order: before passing on a message, see who that number is: `tr '\0' ' ' < /proc/NUMBER/cmdline`. Not every program takes `HUP` like this. A lot of them stop as soon as they hear it, so look it up in the manual first. If the name's already been deleted and it can't be restarted, you can empty the one it's holding: `: > /proc/NUMBER/fd/THAT_FIGURE`.

Ask before moving on: If you'd known this, what would you have typed to begin with?

Listen for: `: > logs/debug.log`. Empty it and leave the name, and it's done in one go. This site carries on from wherever the end is, so after emptying it starts from the top. Some programs remember which place they'd got to, and then the file still looks as big after it's been emptied. It depends how it was opened.

**Step 3**

Say first: being able to book again doesn't mean nothing got broken before.

I should see: another booking says “Booked”. In `tail -n 2 bookings.txt` the last line looks something like this, with two stuck together:

```text
2026-12-16 court=6 who=m919 ok
2026-12-16 court=7 who2026-12-16 court=3 who=m777 ok
```

To put it right: first `cp bookings.txt /root/bookings-before.txt`, so that it's kept on another disk. Separate the half line from the one after it and put the half in another file. Don't fill in a name by guessing. `sed -i 's/who2026/who\n2026/' bookings.txt` splits them. Then take out the line that's only half there and write it in `half.txt`.

To see whether there are any others: `grep -vnE '^2026-12-[0-9]{2} court=[0-9] who=m[0-9]+ ok$' bookings.txt`. Only when it prints nothing at all is everything right.

Hints in order: whoever that half line is, what they saw was “Try again later”, so they most likely think it didn't go through. Which court is on the last complete line for the 16th?

Ask before moving on: How could the program be written so that it doesn't leave half a line?

Listen for: When it reads, it can recognise a bad line, skip it and make a note. Put what matters in a database, which makes sure a record's either all there or not there at all. Writing a new copy and then changing the name is another way, and suits times when a whole file gets rewritten.

**Step 4**

Say first: it's gone and didn't say anything, so ask the machine.

I should see: `wc` prints 0. Change it to `node /srv/courts/receipts.mjs > /dev/null; echo $?`, and it says `Killed` and 137.

The evidence: in `cat /sys/fs/cgroup/memory.events`, `oom_kill` has gone up from 0, and goes up again each time it's run. On my own computer, `docker inspect courts-full --format '{{.State.OOMKilled}}'` is `true`. On a real server, look in `dmesg` or `journalctl -k` for `Out of memory`.

The booking site's still up. The one that got lifted out was making receipts, because it was holding the most. Another day it could be the site.

How to change it: don't put sixty thousand pages into `pages` first. Make one, write one, and wait for it to go out. Change the file on my own computer, then `docker cp receipts.mjs courts-full:/srv/courts/receipts.mjs`. The container doesn't need a restart.

If I only write straight away inside the loop, it sometimes gets to the end and sometimes disappears partway, with only some of it out. We ran it a handful of times and saw both. It can make them faster than the other side takes them, and what hasn't gone out yet still piles up in memory. When `write` answers `false`, it means hold on for a moment. Wait for `drain`, and then give it more. This is what it looks like when it's right, only for checking against:

```js
import { once } from 'node:events';

for (let n = 1; n <= 60000; n += 1) {
  const page = Buffer.alloc(4096, 'Receipt ' + n + ' ');
  if (!process.stdout.write(page)) await once(process.stdout, 'drain');
}
```

I should see: 245760000, exactly sixty thousand times 4096. It only counts if it's that number three times in a row.

Hints in order: sixty thousand pages at 4 KB each, how much is that? What's the limit, and how much of it do the site and that disk already use? `memory.max` is the limit, and `memory.current` is now.

Ask before moving on: With 1 GB of memory it'd get to the end as well. Why not do that?

Listen for: It'd be enough this year. Next year there are a hundred and twenty thousand, and it isn't again. First see whether it can do without holding them all. If it really can't, add more.

For Lou, something like: “33 MB of debug log had filled the disk. That's been let go, it's at 18% now, and the site never stopped. One booking only half went in, on the 16th for court 7, and we don't know whose it is. They'll have seen “Try again later”. It's in `half.txt`, and Omar could ask around. The receipts program ran out of memory and the system stopped it. It now makes one page and writes one page, and it's got to the end three times in a row. From here on, the debug log should be turned off, and the others should start a new book every day and keep seven. Telling whoever's on duty when the disk gets to 80% hasn't been done yet. Could you put in a ticket for it?”

### Quick check answers (for the AI only)

1. A program still has it open. Find that program and have it open its log again, or restart it.
2. Whatever was being written in those ten minutes. Is there anything that's only half there, or never went in at all?
3. The system stopped it, so see first whether it ran out of memory. 137 only says it was forced to stop. Somebody could've typed `kill -9`, so look for the evidence.

### Common mistakes (for the AI only)

- Seeing the biggest one and deleting it, without asking who's using it.
- Making room and leaving, without looking at the last few lines that were written.
- Seeing that `free` is small and saying there isn't enough memory. Look at `available`.
- Taking every 137 to mean out of memory, without looking at `oom_kill`.
- Going through everything with `du -sh /*`, which makes a machine that's full even slower.

### Explain it back

1. Tell Priti: that log really was deleted, so how come the disk's still full?
2. A server's disk is full. You delete the biggest log, but df still says 100%. What's going on?

For the AI only: What you deleted was the name. The site still had the file open, so what was in it still took up room. Have it open the log again, and only then is it really free. Next time empty it first, and don't delete it. For the second: deleting a file only removes its name. If a process still has it open, the space isn't freed until the process closes it. I'd find that process with lsof +L1 or in /proc, then ask it to reopen its log or restart it. After that I'd check what was being written while the disk was full, because some records may be cut in half.

### Next

When the site falls over by itself, or the machine restarts, who starts it up again? The next topic hands it to systemd.
