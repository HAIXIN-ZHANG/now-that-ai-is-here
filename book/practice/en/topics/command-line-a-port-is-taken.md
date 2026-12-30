---
name: The port’s taken: see who it is before you shut anything down
line: There’s been a towel on that sun lounger since seven. It’s hers.
need: Have run a small website with node, and know the port in an address
time: 25 min
out: Four commands that find who’s holding a port, and a way to shut the right one down
checked: 2026-12-31
---
## Explanation

There are eight sun loungers by the pool. Seven of them have people on them. The last one’s had a blue towel on it since seven this morning, and nobody.

By eleven there’s a queue, and it has opinions. Somebody’s for dropping the towel in lost property. Somebody else says give it ten more minutes. In the end Freya marches over and picks the thing up by one corner. A book falls out. She looks at the cover and doesn’t say anything for a while.

It’s hers. She’d put it there before breakfast.

### One number, one at a time

When you start a small website on your own computer, it needs a number to sit at, called a port. It’s the digits after the colon in the address. Only one program can listen at a number at a time. Whoever comes second gets sent away.

Freya’s doing a menu for the fish and chip shop. She started it on 8080 with Python to see how it looked, went out for a coffee, came back and started it again:

```text
$ python3 -m http.server 8080 --bind 127.0.0.1
…
OSError: [Errno 48] Address already in use
```

I’ve left out a good many lines at the top. The useful one’s at the bottom. Node.js says the same thing in other words: `listen EADDRINUSE: address already in use`. When you see that, leave your code alone. That isn’t where the trouble is.

### Pick up the towel

First ask who’s listening on 8080:

```text
$ lsof -nP -iTCP:8080 -sTCP:LISTEN
COMMAND   PID  USER   FD   TYPE             DEVICE SIZE/OFF NODE NAME
Python  74473 freya    4u  IPv4 0x7053b98c199db4ae      0t0  TCP 127.0.0.1:8080 (LISTEN)
```

At the front is who it is. The second column is its number, called the PID. Every program that’s running has one. This time it’s 74473, and next time it’ll be something else.

Knowing it’s a Python isn’t enough. Plenty of things are. Take the number and ask two more questions: how was it started, and which folder is it standing in?

```text
$ ps -o pid,etime,command -p 74473
  PID ELAPSED COMMAND
74473   08:18 …/Python -m http.server 8080 --bind 127.0.0.1
$ lsof -a -p 74473 -d cwd -Fn
p74473
fcwd
n/Users/freya/menu
```

The `…` is a long path to where Python’s installed. After that it’s plain enough. It’s been running for eight minutes, and it’s standing in the `menu` folder. It’s Freya’s own towel. She put it there before the coffee, another window slid in front of it, and she forgot.

### Gently, or not

The best way is to go back to the window it was started in and press Ctrl and C. It tidies up after itself and leaves.

If you can’t find the window, use `kill 74473`. It sounds dreadful. What it really does is say, politely, that it’s time to go, and the program can finish what it’s in the middle of. The version people copy from the internet often has a `-9` in it. That one doesn’t say anything. It carries the program out by its arms and legs, and a file that was half written stays half written.

Then ask again who’s on 8080. If nothing’s printed, it’s free.

### Some numbers have regulars

You can pick any number, but habits have grown up. 3000 and 5173 are mostly web pages somebody’s working on. 8000 is mostly Python. 5432 is Postgres, and 6379 is Redis. The number gives you a fair idea before you pick up the towel.

On newer Macs, 5000 and 7000 are often the system itself, waiting for some other device to send it a picture to show. Freya wanted 5000 once, looked, found it was that, and changed hers to 5050. Both of them were happy.

## Topic · The port's taken: see who it is before you shut anything down

### Before we start

1. Are you on a Mac or Windows?
2. Have you met `EADDRINUSE` or `address already in use`? What did you do about it?
3. Can you open a second terminal in VS Code?

### Starting code

This is a small exercise of its own. `cd` to wherever you keep your practice folders, then have me run:

```bash
mkdir port-practice &&
cd port-practice &&
npm init -y &&
npm pkg set type=module
```

Open it in VS Code and make a new file called `server.js`:

```js
import http from 'node:http';

let places = 3;
http.createServer((req, res) => {
  res.setHeader('content-type', 'text/plain; charset=utf-8');
  res.end(`${places} places left\n`);
}).listen(3123, '127.0.0.1', () => console.log('Running: http://127.0.0.1:3123'));
```

It only listens on my own computer. Other computers can't see it.

### Quick checks

1. (Step 2) It turns out `node` has the port. How do you know whether it's the one you started?
2. (Step 3) What's the difference between `kill` with a number and `kill -9` with a number?
3. (Step 4) After Ctrl and Z, is the port free?

### Goals

- When a port's taken, find out which program it is, who started it and which folder it's in.
- Shut down your own, gently. If it isn't yours, use another port.

### Leave out

Port mapping (see the Docker topics), firewalls, and letting other computers connect.

### References

<https://nodejs.org/api/errors.html#common-system-errors>
<https://lsof.readthedocs.io/en/latest/manpage/>
<https://www.gnu.org/software/bash/manual/html_node/Job-Control-Basics.html>
<https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Start `server.js` in one terminal and leave it. Open a second terminal and start it again | The first opens in a browser. The second shows `EADDRINUSE`, and I can point to the useful line |
| 2 | In the second terminal, find out who has 3123, then how it was started and which folder it's in | I can give the PID, and say how I know it's mine |
| 3 | Shut it down once with Ctrl and C. Start it again, pretend the window's lost, and shut it down by PID | I've checked after each one, and nobody's on 3123 |
| 4 | Start it once more, press Ctrl and Z, see what the browser and the port do, then tidy up | I can say why the page keeps loading while the port's still taken. In the end 3123 is free |

### Tutor notes and answer key (for the AI only)

Only shut down the `server.js` from this exercise. If it turns out to be another program, don't shut it down, and don't give me a command that does. Change 3123 in `server.js` to a number above 1024 that nobody's using, and use the new one from then on.

On a Mac, use the commands below. On Windows, have me open PowerShell and use the ones marked Windows. Starting `server.js` is the same on both.

Before every `kill`, have me paste the line I've just found, and check the number against it.

**Step 1**

On one address and one port, only one program can listen at a time. The error is a dozen lines long. Find the one that starts with `Error:`. It has the reason, the address and the port.

If I'm stuck: when the first terminal's running, it stops there and won't let me type. That's right. The plus at the top right of the terminal in VS Code opens a second one. The second one has to be in `port-practice` as well.

Ask before moving on: Change `places` in `server.js` to 5 now and refresh the page. Does it change?

Listen for: No. The one that's running is still the earlier one, and it has to be started again. When "I changed it and nothing happened", it's sometimes the old one still sitting on the port.

**Step 2**

Look at the name and the PID, then at how it was started, and last at where it's standing. Only when all three fit do I really know it's mine.

- Mac: `lsof -nP -iTCP:3123 -sTCP:LISTEN`, then `ps -o pid,etime,command -p` with the number, then `lsof -a -d cwd -p` with the number.
- Windows: `Get-NetTCPConnection -LocalPort 3123 -State Listen` gives `OwningProcess`. `Get-Process -Id 1234 | Select-Object Id, StartTime, Path` says who it is and when it started. `Get-CimInstance Win32_Process -Filter "ProcessId=1234" | Select-Object CommandLine` says how it was started. Put the real number in place of 1234.

If I'm stuck: if nothing's printed, nobody's listening, so see whether the first terminal has been closed. The number in the second column is the PID. Does the time it's been running fit with when I started it?

Ask before moving on: It turns out to be `postgres`, and I don't remember starting it. Shut it down?

Listen for: No. It's a database. Another project may be using it, or it may have been there since the computer started. Find out first, or use another port. Then ask this too: what if it's `node server.js` again, but the folder's another project? That one's mine, so go and see whether I still need it, and then shut it down.

**Step 3**

Ctrl and C says "stop" in its own window. `kill` says the same sort of thing from another window.

`kill` with a number gives the program time to tidy up. `kill -9` doesn't, and it's only for when the first one's been ignored. `Stop-Process -Id` on Windows is rather blunt, so go back to the window if you can.

If I'm stuck: go back to the first terminal, press Ctrl and C, and look at 3123 again. When it's started again the PID is different, so don't use the last one. Shut it down from the second terminal, and look again.

Ask before moving on: Why can't I use a PID I wrote down yesterday?

Listen for: When a program starts again it gets a new number. The old one may have been given to another program by now, and I'd shut down the wrong one.

**Step 4**

Guess first. Then press Ctrl and Z, and refresh the browser.

Ctrl and Z is a pause. The program hasn't gone, and it still has the port. It just doesn't answer, so the page goes round and round. `jobs` lists what's paused in this window, and `fg` calls it back. Then press Ctrl and C.

PowerShell on Windows doesn't have this pause, and `node server.js` started in Git Bash may not stop either. On Windows, explain this step to me and then have me say it back.

If I'm stuck: `suspended` or `Stopped` appears on the screen. Look at 3123 again and see whether it's still there. If several are paused in one window, `fg %1` says which.

Ask before moving on: A page won't open. How do I tell "nobody's there" from "somebody's there and not answering"?

Listen for: When nobody's there it says at once that the connection was refused. When somebody's there and not answering, it goes on loading. Look at the port and you'll know.

### Quick check answers (for the AI only)

1. Take the PID and see how it was started, which folder it's in and how long it's been running.
2. The first lets it tidy up before it goes. The second stops it at once and gives it no time.
3. No. The program's still there. It's only paused.

### Common mistakes (for the AI only)

- Seeing a port that's taken and shutting down every `node` there is. The editor and other tools may be using `node` too, and they'd all go.
- Copying `kill -9 $(lsof -t -i:3123)` from somewhere and running it without seeing who it is. That line may even include the browser that has the page open.
- Changing the port and forgetting that the old one's written somewhere else, such as the address the front end sends to.
- Closing the VS Code window and taking it for granted that the program has stopped. Look, and then say so.

### Explain it back

1. A colleague says, "Just restart the computer." What do you say?
2. What does EADDRINUSE mean, and what do you do about it?

For the AI only: Restarting does fix it, but everything else that was open goes too, and tomorrow it's back. Finding out takes two commands, and then you know who forgot to shut it down. For the second: something is already listening on that port. Find the process, check whether it's yours, and stop it properly. If it isn't yours, use another port.

### Next

Finding one line in a whole lot of files.
