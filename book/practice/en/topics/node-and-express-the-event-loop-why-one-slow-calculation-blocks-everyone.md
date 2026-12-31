---
name: The event loop: why one slow calculation blocks everyone
line: Someone in the office is exporting a report, and nobody else can open the sign-up page.
need: Using `async` and `await`, and opening two terminals
time: 40 min
out: A small server that works out a report and goes on answering while it does
where: signup-api
checked: 2026-12-27
---
## Explanation

It’s Sunday, and you’re by yourself in the kitchen. The soup’s on the stove and needs an hour.

The doorbell rings. You wipe your hands and go. The soup gets on with it, and doesn’t need you standing there.

Now something else. You’re peeling a big bowl of prawns, and both hands are covered. The doorbell rings. You can hear it, and you can’t go.

### Waiting and being busy are two different things

Node.js has only one pair of hands for running your code, too. And yet it can look after a lot of people at once, because most of the time it’s making soup: waiting for the database to answer, for a file to be read, for some other site. While it’s waiting, its hands are free.

Save this as `soup.mjs`:

```js
setTimeout(() => console.log('doorbell, off to the door'), 100);

console.log('soup is on the stove');
await new Promise((ok) => setTimeout(ok, 300));
console.log('soup is ready');
```

It prints:

```text
soup is on the stove
doorbell, off to the door
soup is ready
```

The doorbell got in between. When it comes to an `await`, it leaves that on the stove and turns round to see what else there is to do.

Now for the prawns. Save this as `prawns.mjs`. The line with `while` keeps it working for 300 milliseconds without a break:

```js
const start = Date.now();
setTimeout(() => {
  const late = Date.now() - start >= 300;
  console.log('doorbell, off to the door', late ? '(late)' : '');
}, 100);

console.log('starting on the prawns');
while (Date.now() - start < 300);
console.log('prawns are done');
```

It prints:

```text
starting on the prawns
prawns are done
doorbell, off to the door (late)
```

The doorbell was meant to ring at 100 milliseconds. Both hands were full, so it had to wait until the prawns were done.

### Look up and see

This is how it works. It finishes the piece it has in hand, then looks up. Whose time has come, whose answer’s arrived? It picks one, does that, and looks up again. Going round and round like that is called the event loop.

It has one habit. Until the piece in its hands is finished, it never looks up. Nobody can tap it on the shoulder and ask it to stop for a second.

So the 100 in `setTimeout` means “in 100 milliseconds at the earliest”, and not “at exactly that moment”.

### A hundred people at the door

When you’re playing with it on your own computer, you don’t notice 300 milliseconds of prawns.

Put it on a server, and for those 300 milliseconds everyone at the door is standing there. Somebody who only wants to know the opening hours, and could be answered in a word, has to wait for the prawns too. One person orders something slow, and it’s slow for all of them.

What’s odder is that when you go and look at the addresses that are slow, there’s nothing wrong with their code. It isn’t them that’s slow. It’s the bowl of prawns in front of them.

| They look much the same, but | Hands free | Hands full |
|---|---|---|
| Asking the database | While waiting for its answer | |
| Reading a file | `await readFile(…)` | `readFileSync(…)` |
| Working out a report with hundreds of thousands of rows | | From start to finish |
| `JSON.parse` on something of a few dozen MB | | From start to finish |

### Somebody has to peel the prawns

If there really is a bowl like that, there are roughly three ways:

- **Peel for a bit, then look up.** Split it into small heaps, and between heaps let it have a look at the door. It isn’t any faster altogether, but the others don’t have to wait the whole time.
- **Get someone in.** Start a worker thread. It does the peeling beside you, and you go on answering the door.
- **Don’t peel them now at all.** Work the report out in the middle of the night, and in the daytime just bring it to the table.

There’s one way many people think of first: put `async` in front of the function that does the peeling. It looks as if it’s making soup now. So are its hands free? Don’t guess. You’ll measure it in the exercise.

### Find out first which one it is

| What you see | Think first |
|---|---|
| Only one address is slow, and the others are as quick as ever | It’s most likely waiting. The soup takes a long time. Go and see who it’s waiting for. |
| As soon as one address runs, everything’s slow | The hands are full. Look for the piece that keeps on calculating. |
| A function with `Sync` in its name, in the place where requests are handled | It’ll keep the hands full. Using it once at start-up doesn’t matter, because the door isn’t open yet. |

## Topic · The event loop: why one slow calculation blocks everyone

### Before we start

1. A shop has only one person behind the counter. One customer's waiting for a delivery to arrive. Another wants a hundred pages copied out by hand on the spot. Which one makes a queue behind them?

### Starting code

This group shares one folder, `signup-api`. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and carry on. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make a new `slow.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import { createServer } from 'node:http';

// Pretends to work out a very big report: busy the whole time for 5 seconds
function makeReport() {
  const end = Date.now() + 5000;
  while (Date.now() < end) {
    // still working
  }
  return 'The report is ready';
}

const server = createServer(async (request, response) => {
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (request.url === '/report') {
    response.end(makeReport() + '\n');
  } else if (request.url === '/health') {
    response.end('Still alive\n');
  } else {
    response.statusCode = 404;
    response.end('No such address\n');
  }
});

const port = process.env.PORT ?? 3000;
server.listen(port, '127.0.0.1', () => console.log('Running: http://localhost:' + port + '/health'));
```

Run `node slow.js` and leave it running. Then open two more terminals, one to ask for `/report` and the other for `/health`. When you change the code, you have to stop it and run it again.

To see how many seconds it took, use this line and change the address as you need:

`curl -w 'took %{time_total} s\n' http://localhost:3000/health`

### Quick checks

1. (Step 1) Two people ask for the 5-second report at the same moment. How long does the second one wait?
2. (Step 2) Three people each ask for something that spends 5 seconds waiting for the database. How long until all three have an answer?
3. (Step 3) If you put a slow calculation in an `async` function, does it stop holding people up?

### Goals

- Tell "waiting" from "calculating", and say which one blocks everyone.
- Move a slow calculation off to the side.

### Leave out

The name and order of every part of the event loop, running several processes together, and task queues.

### References

<https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop>
<https://nodejs.org/learn/asynchronous-work/overview-of-blocking-vs-non-blocking>
<https://nodejs.org/docs/latest-v24.x/api/worker_threads.html>
<https://nodejs.org/docs/latest-v24.x/api/timers.html#timers-promises-api>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask for `/health` alone and note how long it takes. Then ask for `/report`, and straight away ask for `/health` in the other terminal | Alone there's hardly any wait. The second time it takes several seconds. You can say what `/health` was waiting for |
| 2 | Add an address `/wait` that calculates nothing, and only waits 5 seconds before it answers. Again ask for it and for `/health` at the same time | `/wait` takes 5 seconds too, and `/health` answers at once |
| 3 | Add an address `/async` that puts `makeReport` in an `async` function and uses `await` on it. Guess first, then try | You've seen that `/health` still has to wait. You can say that `async` didn't help |
| 4 | Move the calculation into `report-worker.js` and add an address `/worker` that uses it | `/worker` still takes 5 seconds, and `/health` answers at once |

### Tutor notes and answer key (for the AI only)

**Step 1**

`/report` pretends to work out a big report, and its hands don't stop for 5 seconds. After asking for it, ask for `/health` within two or three seconds. The JavaScript you write all runs on one thread, which does one thing at a time. Only when it's finished what it has in hand does it turn to see who's next, and going round like that is called the event loop.

If I'm stuck: `/health` has only one line of code. Is it slow itself? When it was asked for, what was the thread busy with? The sooner you ask, the longer you wait. Try it.

Ask before moving on: What if a hundred more people come at this moment?

Listen for: They're all in the queue. One person exports a report, and nobody can open anything.

**Step 2**

Waiting for a database and waiting for another site are both "waiting". Here a timer plays that part.

If I haven't used it, show me how it's written first: at the very top add `import { setTimeout as sleep } from 'node:timers/promises';`, and to wait 2 seconds write `await sleep(2000);`.

When it comes to an `await`, it puts this one to the side and the thread goes and looks after other people. When the time's up, it comes back and carries on.

If I'm stuck: add an `else if` like the one for `/health`. Call `response.end` when the waiting's over. The function round it already has `async`, so you can `await` straight away.

Ask before moving on: It's 5 seconds both times. What's the difference?

Listen for: While it's waiting its hands are free, and while it's calculating they're full.

**Step 3**

A lot of people change it this way first. Have me write down a guess. All `async` says is "there may be waiting in this function". If there's nothing in it to wait for, only calculation, it still runs from start to finish on the same thread.

If I'm stuck: is there any line in `makeReport` that waits? Use the same method, asking for it and for `/health` at once. If you don't believe it, try it twice more.

Ask before moving on: Your AI says, "Add `async` and it won't block any more." How do you check?

Listen for: Let it run and ask another address meanwhile, and see whether you have to wait. Look at what happens, not at how it's written.

**Step 4**

If one thread can't keep up, start another one just for the calculating. That's called a worker. It's new, so show me what it looks like and let me connect it up. `report-worker.js`:

```js
import { parentPort } from 'node:worker_threads';
// calculate here
parentPort.postMessage('the finished result');
```

In `slow.js`, import `Worker` from `node:worker_threads`, then write:

```js
function reportInWorker() {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./report-worker.js', import.meta.url));
    worker.once('message', resolve);
    worker.once('error', reject);
  });
}
```

All the main thread does now is wait for the worker to say "done", so it's back to "waiting".

If I'm stuck: move the `while` piece over there, and send the result back with `postMessage`. In `/worker` you need `await reportInWorker()`. If it says `is not defined`, see whether it's been imported at the top.

Ask before moving on: So is it best to move everything into workers?

Listen for: No. Starting a thread takes effort too. Asking a database or another site is waiting already, and there's no need to move it. Measure first that it's the calculation that's slow, then touch it.

**Watch for**

Testing by asking for the same address in two browser tabs. The browser may queue them itself, so you can't trust it. Use `curl`. Using `readFileSync` or `JSON.parse` on something very big. That's calculating too, and it blocks other people as well. Blaming the database as soon as something's slow. See first whether it's waiting or calculating.

### Quick check answers (for the AI only)

1. About 10 seconds. One thread runs your JavaScript, so the second report can't start until the first is finished.
2. About 5 seconds, not 15. Its hands are free while it waits, so the three waits run side by side.
3. No. It's still calculating on the same thread, and `async` doesn't let anybody in until there's something to wait for.

### Explain it back

1. Now and then the whole site freezes for a few seconds, and every address is slow together. What do you suspect first?
2. Why can one slow request block everyone in Node.js?

For the AI only: Some calculation has taken over the thread. If only one address were slow and the rest quick, that address would most likely be waiting for something. Node.js runs JavaScript on one main thread. A long calculation keeps that thread busy, so other requests have to wait. Waiting for a database doesn't block it.

### Next

Write a server with the built-in http module
