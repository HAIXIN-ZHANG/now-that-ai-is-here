---
name: Keep a program running: somebody to pick it up, and back after a restart
line: They say the lamp in the hall hasn’t gone out in three hundred years. It goes out a few times a month.
need: Can log in to a server, and have done “What’s running, and how to stop it properly”
time: 60 min
out: A .service file you wrote yourself, tried with a crash and with a restart of the machine
where: courts-systemd
checked: 2026-12-31
---
## Explanation

There’s a lamp in the temple up on the hill that’s never allowed to go out. Three hundred years, says the guide, and it never has.

Hui, who looks after the lamp, heard that and laughed. It goes out a few times every month. There’s a wind, the wick’s crooked, the oil’s run dry. It’s just that every time it does, there’s somebody there to light it.

### It never goes out because somebody’s watching

Type `node app.mjs` on a server, and the site’s up. Close the window, and it’s often gone. Put `nohup` in front, and it stays when the window closes. But if it falls over by itself in the night, nobody lights it. If the machine restarts, nobody lights it then either.

On most Linux servers there’s already somebody there who can watch it, and that’s systemd. It’s the first program to run when the machine comes on, and it starts all the others. You write it a note, and it does what the note says.

### What goes on the note

Hui’s note is stuck to a pillar, so that anybody new can follow it. Where the lamp is, who lights it, and how long to wait before lighting it again. One for systemd looks much the same:

```ini
[Unit]
Description=The lamp in the hall
StartLimitIntervalSec=60
StartLimitBurst=3

[Service]
ExecStart=/bin/bash /srv/lamp/lamp.sh
Restart=on-failure
RestartSec=2

[Install]
WantedBy=multi-user.target
```

`ExecStart` is the line that lights the lamp, and it has to be written out from the beginning. It’s `/bin/bash`. Write only `bash`, and don’t count on it guessing which one you usually mean. `Restart=on-failure` says that if it went down because of an error, start it again. `RestartSec=2` means after two seconds.

There’s one line that isn’t on this note, and it’s `User=`. Leave that out, and the program runs as root. If somebody finds a way in through the site, the whole machine’s theirs. So on the note for a site, you do write it.

### Water in the oil

Once the lamp was lit, and three breaths later it was out. Lit again, and out again. The youngest one there kept at it all night, got through two boxes of matches, and reported in the morning that there’d been somebody with the lamp the whole time.

There was water in the oil.

The note above was really run, with a `lamp.sh` that goes down three seconds after it’s lit:

```text
21:37:57 systemd[1]: Started lamp.service - The lamp in the hall.
21:38:00 bash[245]: Water in the oil
21:38:02 systemd[1]: lamp.service: Scheduled restart job, restart counter is at 1.
21:38:07 systemd[1]: lamp.service: Scheduled restart job, restart counter is at 2.
21:38:12 systemd[1]: lamp.service: Scheduled restart job, restart counter is at 3.
21:38:12 systemd[1]: lamp.service: Start request repeated too quickly.
21:38:12 systemd[1]: Failed to start lamp.service - The lamp in the hall.
```

A few lines have been left out in the middle. It was started three times within a minute, and the fourth time it wouldn’t. It just lies there and says `failed`. That’s what `StartLimitBurst` asked for.

It’s actually a good thing that it stopped lighting it, because now somebody will come and look at the oil. If the gaps were a bit longer, and it never got to three in a minute, it’d go on lighting it for ever. From a distance it looks lit, and every few seconds somebody walks into the dark. So somebody has to count how often it’s been picked up as well.

### Lit now, and lit tomorrow morning

There are two things here that sound like one.

`systemctl start` lights it now. `systemctl enable` lights it every time the doors open from here on.

Do only the first, and today’s fine. Two months later the machine restarts, the lamp’s dark, and nobody can think why. So once you’ve written it, find a time when nobody’s about, really restart the machine, and see whether it comes back by itself.

And the other way round: if you tell it to stop, it stops, and nobody picks it up. It can tell the difference between something that fell over and something that was put down.

### Hui’s book

Hui has a book for when the lamp goes out. So does systemd. It keeps every line a program prints on the screen. `journalctl -u` and the name will show you, with the time in front.

There’s a line in Hui’s book from three years back. Two in the morning, out, wind. One minute past two, lit.

So has it gone out in three hundred years, or hasn’t it? the guide wants to know.

It was lit when you got here, says Hui, wasn’t it?

## Topic · Keep a program running: somebody to pick it up, and back after a restart

### Before we start

1. How have I kept a site running on a server up to now? `nohup`, `pm2` and leaving the window open all count.
2. Am I on a Mac or on Windows? Does `docker version` print both a Client and a Server part?
3. Have I ever seen a file that ends in `.service`?

A container plays the server, with the real systemd running in it, and there's nothing to pay. systemd has to look after processes, mounts and memory limits. An ordinary container won't let it, so this one needs `--privileged`. That takes away nearly all the layers that keep a container apart. Only start one like that for this exercise, don't connect any folder of your own computer to it, and delete it when you've finished. Don't add it when you're running an ordinary site. If `node:24-slim` hasn't been used here before, it has to be downloaded first, over 300 MB, and making the image installs a few tools, around 20 MB.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. Priti's ticket:

```text
The data centre restarted the machine at two last night, and nobody
noticed the site was down until eight in the morning.
Last week it fell over by itself as well, and was down for forty
minutes.

At the moment I log in and type node app.mjs &, and every time
somebody has to remember.
What we want: if it falls over it gets up by itself, if the machine
restarts it comes back by itself, and we can look up what happened.
```

`cd` to wherever you keep your practice folders and make a folder called `courts-systemd`. If there's one already, look at what's in it first and don't overwrite it. Three files go in it.

`app.mjs`:

```js
import { appendFileSync } from 'node:fs';
import { createServer } from 'node:http';

if (!process.env.HALL) {
  console.error('There is no HALL, so I do not know which hall this is');
  process.exit(1);
}
let booked = 0;
createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.url === '/crash') { console.error('For practice: falling over'); process.exit(1); }
  if (req.url === '/book') { booked += 1; appendFileSync('/var/lib/courts/bookings.txt', new Date().toISOString() + '\n'); }
  res.end(process.env.HALL + ', online booking. Bookings since it last started: ' + booked + '\n');
}).listen(3000, () => console.log('open, my number is ' + process.pid));
process.on('SIGTERM', () => { console.log('asked to stop, all tidied up'); process.exit(0); });
```

`courts.env`:

```text
HALL=East badminton hall
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends systemd systemd-sysv procps && rm -rf /var/lib/apt/lists/*
RUN useradd --system courts && mkdir -p /srv/courts /etc/courts
COPY app.mjs /srv/courts/
COPY courts.env /etc/courts/
CMD ["/sbin/init"]
```

First see whether anybody's using the name `courts-systemd`. Both commands should only show headings:

```bash
docker ps -a --filter "name=^courts-systemd$"
docker images courts-systemd
```

If there's one from the last time you did this page, clear it up as in “Clean-up” below and start again. If it's something else, don't start it and don't delete it. Choose another name, and change it everywhere below.

Then:

```bash
docker build -t courts-systemd .
docker run -d --name courts-systemd --hostname courts-1 --privileged --tmpfs /run --tmpfs /tmp courts-systemd
docker exec -it courts-systemd bash
```

Once you're in, type `systemctl is-system-running`. If it says `running` or `degraded`, you can go on. If it says `starting`, wait a few seconds.

### Quick checks

1. (Step 1) A `.service` says `ExecStart=node server.js`. It works when you type it in the terminal, and systemd says it can't find the file. What's the difference?
2. (Step 2) A program that sends letters falls over ten seconds after every start, and it's set to be started again for ever. Next morning, what are you most worried about?
3. (Step 3) `systemctl status` says `active (running)`, and also `disabled`. What happens the next time the machine restarts?

### Goals

- Write a `.service` yourself, and say what every line's there for.
- Try four things and say what happens in each: it falls over, it keeps falling over, it's told to stop, and the machine restarts.
- From `systemctl status` and `journalctl`, say what time it fell over and why.

### Leave out

Running things at set times (systemd timers), several copies on one machine, and putting in a new version without stopping. If a site runs in Docker or Kubernetes, they're the ones that pick it up, and it doesn't need one of these as well.

### References

<https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html>
<https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html>
<https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html>
<https://www.freedesktop.org/software/systemd/man/latest/systemctl.html>
<https://www.freedesktop.org/software/systemd/man/latest/journalctl.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `courts.service`, put it in, start it, and make one booking | `status` says `active (running)`. What it runs as is `courts`, not root |
| 2 | Make it fall over once, then make it keep falling over. Find the reason in the log, and fix it | You can say how many seconds it took to come back, and after how many falls in a row it stopped trying |
| 3 | Tell it to stop, and see whether it comes back. Then restart the machine, add the one line that's missing, and restart again | After the first restart the site didn't come back. After the second it did, by itself |
| 4 | Answer Priti's ticket | It says which four things you tried, and what this still can't stop |

### Clean-up

It costs nothing, but the container's still running. `exit` first, and on your own computer run `docker rm -f courts-systemd` and `docker rmi courts-systemd`. Delete only those two, both made this time.

### Tutor notes and answer key (for the AI only)

**All the way through**

- I write the `.service` on my own computer, and when it's done, `docker cp courts.service courts-systemd:/etc/systemd/system/courts.service`.
- Every change needs both lines: `systemctl daemon-reload`, then `systemctl restart courts`. Leave out the first, and it goes by the old note.
- Before trying each thing, have me guess first.
- There's no `curl` in there. To make a booking, type `node -e "fetch('http://127.0.0.1:3000/book').then(r => r.text()).then(console.log, e => console.log('Nobody answered'))"`.

**Step 1**

Say first: there are three parts. `[Unit]` says what it is, `[Service]` says how to run it, and `[Install]` says whether to bring it along at start-up.

Have me write the fewest lines first, `User`, `EnvironmentFile`, `ExecStart` and `StateDirectory`, and then add to it from the finished version below.

Once it's in, check it first: `systemd-analyze verify /etc/systemd/system/courts.service`. If it says nothing about this file, it hasn't found anything wrong with it. It can't tell whether the program's going to fall over.

I should see: `systemctl status courts --no-pager` says `active (running)`, with the number, how much memory it's using and the last few lines of the log. If `ps -o user,args -C node` finds nothing, use `ps -eo user,args | grep '[a]pp.mjs'`.

Hints in order: `ExecStart` has to begin at `/`, and `command -v node` shows where it is. The settings go in `courts.env` and not in the `.service`. A real password goes in a file like that too, one that only whoever needs it can read. `StateDirectory=courts` makes `/var/lib/courts` for you, and `courts` is the owner.

Ask before moving on: Take out `User=courts` and it still runs. Why write it?

Listen for: Without it, it's root. A site's there for people outside to knock on. The day somebody gets in, all they can touch is what `courts` can touch.

**Step 2**

To make it fall over once: change `/book` in that line to `/crash`. Look straight away, and nobody answers. Two seconds later it's back, and the bookings count from 0 again, because that number's only kept in memory.

The log: in `journalctl -u courts --no-pager` I should see `For practice: falling over`, `status=1/FAILURE` and `Scheduled restart job, restart counter is at 1`.

To make it keep falling over: `echo > /etc/courts/courts.env`, then `systemctl restart courts`. Wait ten seconds or so. `status` says `failed` and `Start request repeated too quickly`, and further up in the log there's `There is no HALL, so I do not know which hall this is`.

To fix it: inside, type `echo 'HALL=East badminton hall' > /etc/courts/courts.env`, then `systemctl start courts`. If it says it's been started too quickly and refuses, run `systemctl reset-failed courts` first.

Hints in order: the restarts I tried earlier count towards that minute as well, so it won't necessarily be exactly five. The last line of `status` only says too quickly, and the reason comes before it. `systemctl show courts -p NRestarts` shows how many times it's picked it up by itself.

Ask before moving on: If we took the limit out and let it keep trying, would that be steadier?

Listen for: It'd look steadier. A bad setting doesn't get better by itself. Keep trying, and the log soon fills up, and nobody knows it's broken. Better to stop, and have somebody called to look.

**Step 3**

Tell it to stop: `systemctl stop courts`, wait three seconds, and `systemctl is-active courts` says `inactive`. It hasn't come back. Then start it again.

What about `kill -9`? It comes back. That isn't you telling systemd to stop.

Restart the machine: `exit` first, run `docker restart courts-systemd` on my own computer, wait a few seconds and log in again. It says `inactive`.

Add what's missing: `systemctl enable --now courts`, which says it's made a link. Restart once more, and it says `active`.

Hints in order: `systemctl is-enabled courts` tells you in one go. If `enable` says there's nothing to install, the `[Install]` part has been left out.

Ask before moving on: After the restart, is the booking from before still there?

Listen for: It's still in `/var/lib/courts/bookings.txt`, because that's written on the disk. The number on the page went back to nought. A number that matters can't only be kept in memory.

**Step 4**

What the ticket can look like: “I've written a `courts.service`, and tried four things. When the program falls over with an error, it's back in two seconds. When the settings are bad, it falls over a few times in a row, then stops and says failed. When it's told to stop, it stays stopped. When the machine restarts, it comes back by itself. The log's in `journalctl -u courts`. What it can't stop: if the program hasn't fallen over but it's stuck and not answering, this doesn't know. If it falls over fewer than five times a minute, this goes on picking it up and nobody gets told. And if the whole machine breaks, there's nothing it can do. The first two need an alert that watches from outside. Please don't log in and type `node app.mjs &` any more, or there'll be an extra one.”

Ask before moving on: The data centre says it restarted at two last night. Next time, how will you know what time the site came back?

Listen for: In `journalctl -u courts`, the time in front of that `Started`. If the older ones can't be found, see whether the log's kept on the disk, and whether there's a `/var/log/journal`.

### Quick check answers (for the AI only)

1. It has to be written in full, from `/`. It works in the terminal because when you logged in, it was set up where to look. systemd hasn't got the same list.
2. Some letters may have gone out hundreds of times. Every time it starts, it does it all again from the beginning.
3. It won't start by itself. Running now and running next time are two different things.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `courts.service`:

```ini
[Unit]
Description=Badminton hall booking site
After=network.target
StartLimitIntervalSec=60
StartLimitBurst=5

[Service]
User=courts
WorkingDirectory=/srv/courts
EnvironmentFile=/etc/courts/courts.env
ExecStart=/usr/local/bin/node /srv/courts/app.mjs
Restart=on-failure
RestartSec=2
StateDirectory=courts
ProtectSystem=strict
NoNewPrivileges=yes

[Install]
WantedBy=multi-user.target
```

With `ProtectSystem=strict` it can't write anywhere except in a few places, and the one from `StateDirectory` is still one of them. With `NoNewPrivileges=yes` it can't turn into another user.

### Common mistakes (for the AI only)

- Changing the `.service` without `daemon-reload`, and thinking the change did nothing.
- Only `start` and no `enable`, and never really restarting once.
- `Restart=always` with a very long gap, so it's broken for a week and nobody knows.
- Writing the password in the `.service`, where anybody can see it.
- Putting `&` or `nohup` in `ExecStart`.

### Explain it back

1. Tell Lou: the site gets up by itself now, so why do we still need an alert?
2. How do you make sure a service comes back after a crash or a reboot?

For the AI only: It only picks up what's fallen over. It can't see one that's stuck and not answering, and if it falls over dozens of times a day, it picks it up dozens of times without a word. What the customers run into has to be watched from outside. For the second: I write a systemd unit with a restart policy and a short delay, run it as its own user, and enable it so it starts at boot. Then I test it: I crash it, break its config, stop it on purpose and reboot the machine. A restart policy won't notice a process that hangs, so I still need a check from outside.

### Next

Everything's in order indoors, and the front door's wide open. The next topic is the first ten minutes on a new server: keys, a firewall and updates.
