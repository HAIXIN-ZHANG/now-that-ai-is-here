---
name: What’s running, and how to stop it properly: the same text message, twice
line: The jasmine’s nearly drowned. There’s nothing wrong with the timer by the tap.
need: Can log in to a server, and know what a port is
time: 50 min
out: The extra one stopped properly, and one sentence on why there were two
where: courts-running
checked: 2026-12-31
---
## Explanation

The jasmine in the greenhouse is going yellow, a leaf at a time. The soil’s wet. You could wring it out.

Gwen, who looks after the greenhouse, goes and looks at the timer by the tap. Once a day, six in the morning. Nothing wrong with that. She makes it run half as long. Three days later the soil’s still wet.

In the end she drops her secateurs, crouches down to get them, and there’s another timer under the bench.

### See how many there are

When something seems wrong on a server, keep your hands still for a minute and see what’s running. `ps` lists it:

```text
$ ps -eo pid,ppid,user,etime,args | grep '[b]ash water'
    208       1 gwen           00:05 bash water.sh
    214       1 garden         00:03 bash water.sh
```

The number at the front is the PID. Every running program has one, and next time it starts it’ll be a different one. The second is the number of whatever started it. After that there’s whose name it’s running under, how long for, and what was typed.

They’ve got the same name, both of them `water.sh`. And there are two.

### Two, but not the same two

You can’t guess which one to stop. With two that look alike, three questions will tell them apart.

Whose is it? One’s `gwen`. The other’s `garden`, the account that’s only for the greenhouse.

Which folder is it standing in? `/proc/NUMBER/cwd` points to where it is:

```text
$ readlink /proc/208/cwd
/home/gwen/try
$ readlink /proc/214/cwd
/srv/garden
```

And who started it? The one by the tap’s plugged in behind the main switch, and the main switch looks after it. The one under the bench goes straight into the wall, with nobody looking after it at all.

Then it comes back to her. In spring, before the new timer came, she’d tried out an old one for a couple of days. The new one went in, and nobody unplugged the old one. It’s been watering ever since.

That’s how it goes with something you only started to have a look. The window’s been closed, you’ve gone home, and it’s still running. If you don’t go looking for it, it won’t mention it.

### Saying something, and pulling the plug

`kill` is an alarming word for passing on a message. Leave the rest out, and the message is `TERM`, which means it’s time to stop. The program hears it, finishes what it’s got in its hands, tidies up, and goes.

`kill -9` doesn’t pass anything on. The program’s just gone. It was halfway through watering with the tap open, and that’s how it stays.

So say something first, wait a few seconds, and look whether it’s still there. Only if it really won’t answer do you use the `-9`. Then go and see what’s been left half done: a file with half a line in it, a lock nobody took off, a text message that went out and never got written down.

How a program tidies up after it’s heard depends on whether somebody wrote that part. How to write it is in the topic about shutting a server down gently.

### Stopped, and back again

Some programs you stop, and two seconds later there’s another one, with a new number.

That’s because somebody’s looking after it. Their whole job is to notice when there’s one missing and start another. Telling a program like that to stop won’t get you anywhere. You have to go and tell whoever’s looking after it. Look at the PPID, follow it upwards, and what you find is where you should’ve gone. On a lot of servers the thing that does this job is called systemd. Tell that to stop it, and it really does stop, and won’t be started again.

Watch out for the opposite, too. You stop it, it’s nice and quiet, and it never comes back. That may be because nobody was ever looking after it. One day the machine restarts and it’s gone, and nobody’ll notice.

### One more thing after it’s stopped

The day she pulled the plug, Gwen put a label on the old timer. TRIED IN SEPTEMBER. OFF. Then she went round asking whether anybody else had tried something in spring and not unplugged it.

Next door in the orchids they said, oh.

It was another month before the jasmine put out new leaves. When Gwen does the watering, she still crouches down first and has a look under the bench.

## Topic · What’s running, and how to stop it properly: the same text message, twice

### Before we start

1. Am I on a Mac or on Windows? Does `docker version` print both a Client and a Server part?
2. On my own computer I've stopped programs with Ctrl + C. How do I stop one whose window's already been closed?
3. Have I heard of `kill -9`? Where did I see it?

A container plays the server, so there's nothing to pay. The text messages are pretend and only write a line in a log. If `node:24-slim` hasn't been used here before, it has to be downloaded first, over 300 MB, and making the image installs two small tools, ten or twenty MB.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Omar (front desk): quite a few members say they get the same reminder
twice.

Lou: there should only be one program sending reminders, the one in
/srv/courts. Stop the extra one.
Don't cut off the message it's in the middle of, or we won't know
whether that person got it.
Leave the site alone, people are booking.

Priti: I think I may have tried something on Monday...
```

`cd` to wherever you keep your practice folders and make a folder called `courts-running`. If there's one already, look at what's in it first and don't overwrite it. Five files go in it.

This one sends the reminders, `remind.mjs`:

```js
import { appendFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

// Remind one member every three seconds. Sending takes two, and only then does it write "sent"
const log = (text) => appendFileSync('/var/log/courts/remind.log', new Date().toISOString().slice(11, 19) + ' ' + text + '\n');
let closing = false;
process.on('SIGTERM', () => { closing = true; log('asked to stop, will go after this one'); });
while (!closing) {
  const who = 'm' + (100 + Math.floor(Date.now() / 3000) % 900);
  log('sending ' + who);
  await sleep(2000);
  log('sent ' + who);
  await sleep(3000 - (Date.now() % 3000));
}
```

The site, `site.mjs`:

```js
import { createServer } from 'node:http';

createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Badminton hall, online booking\n');
}).listen(3000);
```

This one looks after the reminders, `keep.sh`:

```bash
# When the reminders stop, whatever the reason, start them again after two seconds
cd /srv/courts
while true; do
  node remind.mjs
  sleep 2
done
```

This one sets the machine up the way it was when things went wrong, `start.sh`:

```bash
# Sets up the machine. No need to read this
runuser -u priti -- bash -c 'cd /home/priti/try && exec nohup node remind.mjs >/dev/null 2>&1' &
sleep 1
runuser -u courts -- bash -c 'cd /srv/courts && exec node site.mjs' &
runuser -u courts -- bash /srv/courts/keep.sh &
exec sleep infinity
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends procps iproute2 && rm -rf /var/lib/apt/lists/*
RUN useradd --system courts && useradd --create-home --shell /bin/bash priti
RUN mkdir -p /srv/courts /home/priti/try /var/log/courts && touch /var/log/courts/remind.log && chmod 666 /var/log/courts/remind.log
COPY site.mjs remind.mjs keep.sh /srv/courts/
COPY remind.mjs /home/priti/try/
COPY start.sh /root/
CMD ["bash", "/root/start.sh"]
```

First see whether anybody's using the name `courts-running`. Both commands should only show headings:

```bash
docker ps -a --filter "name=^courts-running$"
docker images courts-running
```

If there's one from the last time you did this page, clear it up as in “Clean-up” below and start again. If it's something else, don't start it and don't delete it. Choose another name, and change it everywhere below.

The two `.sh` files need LF line endings. If VS Code says `CRLF` at the bottom right, click it, change it to `LF` and save again. Then:

```bash
docker build -t courts-running .
docker run -d --init --name courts-running --hostname courts-1 --cap-add SYS_PTRACE courts-running
docker exec -it courts-running bash
```

`--cap-add SYS_PTRACE` lets root in the container see which folder other people's programs are standing in. On a real server root can see that anyway.

### Quick checks

1. (Step 1) There are two rows in `ps` that both say `node worker.js`. Can you just stop either one? What do you look at first?
2. (Step 2) A program was halfway through writing when it was stopped with `kill -9`. What do you look at before starting it again?
3. (Step 3) You stop a program, and two seconds later there's another with a different number. What do you do next?

### Goals

- Use `ps` and `ss` to say what's running on this machine, whose it is, who started it and which port it's on.
- Tell two programs apart that look the same, and stop the extra one properly, without cutting off what it's in the middle of.
- When one's stopped and comes back, find what's looking after it.

### Leave out

What to write for when a program hears `TERM` (that's in the topic about shutting a server down gently), how to set up systemd (that's in the one about keeping a program running), and a port that's taken on your own computer (that has a topic of its own).

### References

<https://man7.org/linux/man-pages/man1/ps.1.html>
<https://man7.org/linux/man-pages/man8/ss.8.html>
<https://man7.org/linux/man-pages/man1/kill.1.html>
<https://man7.org/linux/man-pages/man7/signal.7.html>
<https://man7.org/linux/man-pages/man5/proc_pid_cwd.5.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Only look, and stop nothing. Does the log really show everything twice? List what's running and draw it as a tree. Which one's the site? | For every `node` you can say whose it is, what's above it and where it's standing |
| 2 | Stop the extra one properly, and let it finish the message it's on | In the log you can see it say it'll go after this one, and after that everything's there once. The site's still up |
| 3 | Lou says the text message company's doing repairs tonight, so all reminders have to stop. Stop it once and see, then stop it for real, and bring it back at the end | You can say why it came back by itself. It stayed stopped, with ten seconds of nothing sent and the site still up. After a restart of the machine there's only one |
| 4 | Write two messages, one to Omar and one to Lou. Then ask Priti one thing | They say why there were two, and how not to have it again |

### Clean-up

It costs nothing, but the container's still running. `exit` first, and on your own computer run `docker rm -f courts-running` and `docker rmi courts-running`. Delete only those two, both made this time.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Every time before I type `kill`, have me read out the number, whose it is and where it's standing. Only when all three are right do I press Return.
- The numbers are different every time something starts. The ones below only show what it looks like. If a while's gone by before stopping, look the number up again. By then the old one may belong to another program.
- Don't use `killall node`. The site's a `node` too.

**Step 1**

Say first: Omar says twice. Let's see in the log whether it is.

Always do: `tail -n 8 /var/log/courts/remind.log`. For each member there are two lines with `sending` and two with `sent`.

List them: `ps -eo pid,ppid,user:12,etime,args --forest`. I should see three `node`: a `remind.mjs` with the user `priti` and a `runuser` above it, a `site.mjs`, and a `remind.mjs` with the user `courts` and `bash /srv/courts/keep.sh` above it.

Where they're standing: `readlink /proc/NUMBER/cwd` gives `/home/priti/try` for one and `/srv/courts` for the other.

The site: `ss -ltnp` shows who's listening on 3000. The name may say `MainThread` and not `node`. That's what newer versions of Node.js call themselves, so go by the `pid=` after it.

Hints in order: `pgrep -x node` finds nothing, and that's because of the name as well. Use `pgrep -af 'node remind'`, which looks at the whole line. In the lines that `--forest` draws, go up and to the left to see who started it. The rows with `runuser` are only for running something as somebody else, and don't matter.

Ask before moving on: Which of the two `remind.mjs` are you going to stop, and how do you know?

Listen for: The one that's `priti`. It's standing in a folder for trying things, and nobody's looking after it. Lou said the one to keep is in `/srv/courts`.

**Step 2**

Say first: say something, wait, and look.

Always do: open another terminal, log in, and keep the log open with `tail -f`. In this one, `kill NUMBER`, with no other figure.

I should see: a line in the log that says `asked to stop, will go after this one`, then a `sent`, and from there on every member's there only once. It's gone from `ps`, and no new one comes back.

The site's still there: `node -e "fetch('http://127.0.0.1:3000').then(r => r.text()).then(console.log)"`.

Hints in order: just after typing it, it's still there. Don't rush to type it again, because one message takes two seconds. If it's still there after ten seconds, see whether it was the wrong number.

Ask before moving on: If it'd been `kill -9`, what would be different in the log?

Listen for: There'd be a `sending` and no `sent`. The message may have gone out, or it may not. Nobody could say, and we'd have to ask that member.

**Step 3**

Have me guess first: if we type `kill` for the one in `/srv/courts` too, what happens?

I should see: it goes after the message it's on, and two seconds later there's another with a new number, and it carries on sending. That's what `keep.sh` is for.

To really stop it: stop `keep.sh` first, and then `remind.mjs`. The other way round, it starts another in the two seconds between. `pgrep -af keep.sh` shows two rows. One's a `runuser`. Stop the one that says `bash /srv/courts/keep.sh`.

Stopping only `keep.sh` isn't enough. The `remind.mjs` it started is still sending. There's just nobody to pick it up the next time it falls over.

I should see: after ten seconds there's nothing new in the log, and `pgrep -af '^node'` shows only `site.mjs`.

Before bringing it back, have me guess: if the machine restarts now, how many will there be? On my own computer, `docker restart courts-running`, log in again and look, and there are two. Priti's is written in `start.sh`, which runs when the machine starts. What we stopped was only the one that was running.

Take it out of where it's started: on my own computer, delete the line in `start.sh` with `priti` in it and the `sleep 1` below it, `docker cp start.sh courts-running:/root/start.sh`, and restart once more. Now there's only one.

Hints in order: follow the PPID upwards. If systemd were looking after it, `systemctl stop NAME` would do it in one line, and I wouldn't have to get the order right myself.

Ask before moving on: Why isn't it a bad thing that it comes back after being stopped?

Listen for: If it falls over by itself in the middle of the night, somebody picks it up. It's only that when you do want it to stop, you have to tell whoever's picking it up.

**Step 4**

For Omar, something like: “Found it. There was one too many of the program that sends reminders. It's been stopped, and from now on they only go out once. Don't worry about the ones that came twice. Members don't need to do anything.”

For Lou, something like: “The extra one was in `/home/priti/try`. It was tried out on Monday and it's the same program, so everything went out twice. I let it finish the one it was on before it stopped, so none were cut off. It was also written into `start.sh`, which runs at start-up. I've taken it out there too, restarted once, and there's only one. I'd suggest that when we try things, we don't connect to the real text messages, and don't leave anything on the server overnight.”

For Priti, something like: “Did you start anything else on Monday, besides this one?”

Ask before moving on: How could it be written so that even with two running, nothing goes out twice?

Listen for: Before sending, write down “I'm sending this one”, and only send if you managed to write it. If two come at the same time, only one manages. That's a job for the database, and we're not doing it here.

### Quick check answers (for the AI only)

1. No. First see whose each one is, which folder it's in and what's above it. There may even be meant to be two.
2. What it was writing. Is there half a line, a lock that's still on, or something that was done and never written down?
3. Find what started it, by its PPID, and tell that one to stop.

### Common mistakes (for the AI only)

- Seeing two rows the same, stopping the top one, and it was the wrong one.
- `killall node`, and the site's gone as well.
- Going straight for `-9` because that's what everybody online writes.
- Stopping something with a number written down yesterday.
- Stopping it and leaving, without looking at where it gets started.

### Explain it back

1. Tell Priti: you closed the window on Monday, so how come it was still running?
2. How do you stop a process on a server safely?

For the AI only: It was the window that got closed. When it was started, it was told to stay running in the background. The window went, and it stayed, until somebody told it to stop. For the second: first I make sure it's the right one. I check the user, the command, the folder it runs from and its parent. Then I send a normal TERM signal and give it a few seconds to finish what it's doing. I only use kill -9 if it doesn't respond, and then I check for half-finished work. If it comes back, something is restarting it, so I stop it through that instead.

### Next

The program's stopped as it should be, and now the site says it can't save anything again. In the next topic the disk's full.
