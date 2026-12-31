---
name: Shut a server down gracefully
line: The site stopped for a moment to be updated. Lin’s place was taken off the count, and Lin isn’t on the list.
need: Having written routes with Express, and opening two terminals
time: 30 min
out: A server that finishes what it has in hand before it closes
where: signup-api
checked: 2026-12-27
---
## Explanation

Six in the evening at the show, and the Ferris wheel’s closing for the day.

The man on the gate hooks the chain across and waves off whoever’s still in the queue. Come back tomorrow. The wheel doesn’t stop. It still has to go round once, to let down the people in the cabins at the top, one after another.

You could also close by pulling the big switch. It’d take a second. It’s just that there are people up there.

### There’s always somebody at the top

A server doesn’t stay open for ever. Every time the code’s updated, the old one’s stopped and the new one started, several times a day.

At that moment, there’s usually somebody sitting up there. The money’s been taken and the order isn’t written down yet. A file’s half uploaded. Pull the switch, and they’re left hanging. All they see is that the connection was cut, and they don’t know whether it counted or not.

### Chain, people down, lights out

Closing has an order. Act it out with the most ordinary code, and save it as `wheel.mjs`:

```js
import { setTimeout as turn } from 'node:timers/promises';

const riders = new Set();
let closing = false;

async function ride(name, time) {
  if (closing) return console.log(name, 'come back tomorrow');
  const seat = (async () => {
    console.log(name, 'goes up');
    await turn(time);
    console.log(name, 'comes down');
  })();
  riders.add(seat);
  await seat;
  riders.delete(seat);
}

async function close() {
  closing = true;
  console.log('chain across, still up there:', riders.size);
  await Promise.all(riders);
  console.log('lights out');
}

ride('Lin', 60);
ride('May', 120);
await turn(20);
const done = close();
ride('Zhou', 60);
await done;
```

It prints:

```text
Lin goes up
May goes up
chain across, still up there: 2
Zhou come back tomorrow
Lin comes down
May comes down
lights out
```

Three steps, and you can’t change the order. First let nobody new on, then wait for the ones up there to come down, and turn the lights out last.

If you waited for people to come down first and put the chain across after, then for every one who got off another would get on, and nobody would be going home today.

A server in Node.js can put the chain across by itself, without you counting the cabins. Which line does it, and whether it looks after the people already sitting up there, you’ll try in the exercise.

### Who gives the word to close?

How does a program know that it’s time to stop? Somebody passes it a word, and that’s called a signal. There are three you’ll often meet:

| Signal | Who’s saying it | Can it be heard? |
|---|---|---|
| `SIGINT` | You pressed Ctrl and C in the terminal | Yes, and you can tidy up first |
| `SIGTERM` | The program that looks after the machine, when it updates or restarts | Yes, and you can tidy up first |
| `SIGKILL` | Somebody who’s tired of waiting | No, it just pulls the switch |

With the first two, somebody walks over and says, “Time to close.” If you haven’t arranged for anyone to listen, Node.js stops on the spot, which isn’t much different from pulling the switch. If you have, it leaves the matter to you entirely, and you have to remember to turn the lights out yourself.

The third doesn’t discuss it with you. Nobody can arrange for anyone to listen to that one.

### There’s one who won’t come down

Sooner or later you get one who’s sitting at the top taking photos, and won’t come down however you call. In code, that’s a request that never gets an answer.

You can wait. But whoever looks after the machine has a watch too. They say “time to close” and start counting, and if you haven’t gone by the end of the count, they pull the switch. Docker usually counts to ten.

So you need a number in your own head as well. When it comes to that, note down who didn’t come down, and go. Should that number be longer than theirs, or shorter? What happens if it’s a bit longer, and what if it’s a bit shorter?

### When closing doesn’t go well

| What you see | Most likely |
|---|---|
| With every update a few people say they got an error | Nobody’s listening for `SIGTERM`, and every time it’s the switch. |
| It closes nicely on your computer and doesn’t online | Pressing Ctrl and C and an update online don’t pass on the same word. Listen for both. |
| It’s been closing for ages and the lights are still on | Somebody hasn’t come down, or there’s something else still open, a database connection or a job on a timer. |
| You tidied up as well as you could, and it was still cut off once | It happens, and machines lose power too. So anything important has to stand being done a second time. |

## Topic · Shut a server down gracefully

### Before we start

1. The restaurant's about to close, and there's still one table eating. What's the difference between switching the lights off and locking the door straight away, and what you'd do?

### Starting code

This group shares one folder, `signup-api`. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and carry on. If it isn't installed there yet, run `npm install express` inside it. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make a new `shutdown.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import express from 'express';
import { setTimeout as sleep } from 'node:timers/promises';

const app = express();

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.post('/signups', async (req, res) => {
  console.log('1 The place is taken off');
  await sleep(5000);
  console.log('2 The name is on the list');
  res.status(201).json({ message: "You're signed up" });
});

// Pretend one request is stuck and never gets an answer
app.get('/stuck', () => {
  console.log('Someone is stuck');
});

const port = process.env.PORT ?? 3000;
const server = app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://localhost:' + port + '/health');
});
```

Run `node shutdown.js`, without `--watch` this time, so you can see clearly who stopped it. Signing up takes 5 seconds to finish. In another terminal type `curl -i -X POST http://localhost:3000/signups`.

On Windows, do it in the terminal in VS Code, and see whether it gets a chance to speak after Ctrl and C.

### Quick checks

1. (Step 1) You listen for `SIGINT`, and all your function does is print "closing". You press Ctrl and C. Does the server stop?
2. (Step 2) Does `server.close()` interrupt the requests that are being handled?
3. (Step 3) One request can never be finished. Can the server still be closed?

### Goals

- When the signal to stop comes, take nothing new, finish what's in hand, and then go.
- Set a limit on the waiting.

### Leave out

How to update without any downtime, database transactions, and background jobs in a queue.

### References

<https://nodejs.org/docs/latest-v24.x/api/process.html#signal-events>
<https://nodejs.org/docs/latest-v24.x/api/http.html#serverclosecallback>
<https://expressjs.com/en/advanced/healthcheck-graceful-shutdown.html>
<https://docs.docker.com/reference/cli/docker/container/stop/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Sign up once and wait until it's finished. Sign up again, and as soon as you see "1 The place is taken off", press Ctrl and C on the server's side | The first time both lines are there. The second time there's only line 1, and `curl` says `Empty reply from server`. You can say who's missing from the list |
| 2 | Listen for `SIGINT` and `SIGTERM`, and close when one comes: take nothing new, and finish what's in hand before going. Try the same thing again | After pressing you still see "2 The name is on the list", `curl` gets 201, and only then does the server stop by itself. Ask for `/health` in between, and you can't connect |
| 3 | In the other terminal ask for `/stuck` first, then press Ctrl and C and see whether it stops. Add a limit, and wait 8 seconds at most | Before, it never stops, and you have to close it some other way. After, it stops at about 8 seconds and says why |

### Tutor notes and answer key (for the AI only)

**Step 1**

The 5 seconds are pretend. Really writing to a database or sending mail takes time too, only less. Ctrl and C sends the program a signal called `SIGINT`. If nobody's listening, Node.js stops on the spot, and doesn't care about what's half done. When the code's updated or the machine restarts, what comes is usually `SIGTERM`, and the result's the same.

If I'm stuck: what happened between line 1 and line 2? Did `curl` get a status code? Do the places and the list match now?

Ask before moving on: Lin sees an error. What will Lin do?

Listen for: Most likely sign up again, and another place comes off.

**Step 2**

`app.listen` gives back a `server`, and that's what you close with.

If I haven't used it, show me how it's written first: `process.on('SIGINT', () => { console.log('heard it'); });`.

Once you're listening for the signal yourself, Node.js doesn't stop for you any more, and you have to finish up. `server.close(who to call when it's done)`: from now on take nothing new, and let those who are already in finish. When everything's done and there's nothing else going on, the program ends by itself.

If I'm stuck: the two signals do the same thing, so write one function and use it for both. In the function say "Got it" first, then close. Pressed it and nothing happened? The one in hand isn't finished yet, so wait a moment.

Ask before moving on: Why not simply call `process.exit()` when the signal comes?

Listen for: That's leaving on the spot, the same as step 1, and what's half done is cut off again.

**Step 3**

Try first what happens with no limit. If it really won't stop, press Ctrl and C in the terminal that asked for `/stuck`. Once that one's gone, the server can close too. The program that looks after the machine won't wait for ever either. When Docker stops a container, for example, it sends `SIGTERM`, waits 10 seconds by default, and then stops it by force. Your own limit has to be shorter than that. Here it's 8 seconds: there's time for the 5 that a sign-up needs, and it's before you'd be stopped by force.

If I'm stuck: use `setTimeout`, and when the time's up say so, then `process.exit(1)`. If everything was finished long ago, this timer shouldn't hold it up, so add `.unref()` to it. Press Ctrl and C twice in a row, and will it be called twice? Use a variable to remember "already closing".

Ask before moving on: Why `exit(1)` and not `exit(0)`?

Listen for: 0 means it finished normally. This time it left something unfinished, and the program that started it has to be able to see that.

**Watch for**

Starting it with `npm run`. The signal goes to npm first, and what you see may be different. Try it by running it directly with `node` first. Windows doesn't support other programs sending `SIGTERM`, and stops it at once. Ctrl and C in the terminal does work. If I don't see "Got it", write what's on the screen in the progress card, and don't count it against me. Thinking nothing can go wrong now. With a power cut, or no memory left, it'll still be cut off halfway. For the places and the list to succeed together or fail together, you need a database transaction.

### Quick check answers (for the AI only)

1. No. Once you're listening, it's all left to you. It prints the word and carries on, so you have to do the closing yourself.
2. No. It stops taking new ones, and the ones already there get finished.
3. Not if you only wait. Set a time limit, and when it's up, write down what wasn't finished and exit.

### Explain it back

1. Every time the site's updated, one or two people say signing up failed. What do you check first?
2. What does a graceful shutdown do?

For the AI only: How the old server's stopped during an update: whether it listens for `SIGTERM`, whether what's in hand gets finished, and whether the waiting time's long enough. When the server is told to stop, it takes no new requests, finishes the ones in progress, then exits, with a time limit in case something hangs.

### Next

That's the end of this group. You've got a small server now that you can leave open day after day. The list's still kept in memory, and it's gone when you restart. What comes after this is putting it in a database. Have a rest first, or write one for a small project of your own, the way you did in this group.
