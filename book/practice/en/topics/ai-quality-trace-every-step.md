---
name: Trace every step
line: You know it took three seconds too long. You don’t know where.
need: Can write an `async` function, and know what RAG and tool calls are
time: 50 min
out: A tree of steps that shows what came first, what was slow and what went wrong
checked: 2026-12-30
---
## Explanation

You’re waiting for a parcel, so you open the tracking page. Yesterday 2:02 pm, picked up. Yesterday 10:40 pm, arrived at the sorting centre. Today 6:15 am, left the sorting centre.

And then nothing.

At least you know it isn’t lost. It’s stuck somewhere, and somewhere between the sorting centre and your front door. If all the page said was “on its way”, you’d just have to sit there and imagine things.

### One answer makes several stops

Someone asks a question and gets an answer. It looks like there and back. Inside, it may have searched the material, asked about the stock, had a think, searched again and then written it up.

It was slow. Which stop was slow? It was wrong. Did it find the wrong thing or write the wrong thing? If all you recorded was the question, the answer and “4 seconds”, you can sit there and imagine things.

There’s something harder to notice still. One of the stops was broken, the code quietly caught the error and went on, and it wrote a perfectly fluent answer just the same. Nothing in red, no complaints. It had been broken for three weeks.

### A stamp at every stop

You do what they do with parcels. For every step, write a line: what it’s called, when it started, how long it took and whether it worked.

A line like that is called a **span**. All the spans from one question together are a **trace**.

Laid out, they make a tree, something like this:

```text
answer            4,120 ms
├─ search           180 ms
├─ check stock    3,000 ms  no reply
└─ ask the model    910 ms  read 2,140
```

One look’s enough. It isn’t the model that was slow. Out of four seconds, three went on waiting for a stock system that never replied. And there’s your mistake, too. The answer says “in stock”, and it was written without anyone having found out.

### You have to know which belongs to which

There are dozens of people asking at once, and their lines come in all jumbled up. So each line carries three numbers as well:

| Number | What it’s for | On a parcel |
|---|---|---|
| The trace’s | Which question this was | The tracking number |
| Its own | This one step | The number on this stamp |
| Its parent’s | Who called it | Which stop it came from |

With the first you can gather up all the steps of one question. With the third you can make a tree, and see who called the search and who the search called in turn.

Put the first number on the page the user sees as well, in one small line. When someone says the answer just now was wrong, they give you the number and you go straight to it, without having to guess which one it was at about twenty past three.

### Don’t change anything while you’re writing it down

The code that does the recording goes round each step like a bag round a box. What’s in the box mustn’t change because there’s a bag round it.

It’s when something fails that this is easiest to get wrong. Write it down and then **pass the error on exactly as it was**. If you write it down and carry on as if nothing had happened, everyone outside thinks it worked. Then you’re the one who quietly caught the error.

Record the ones that worked too. If you keep only the failures, then one day it’ll feel slow, and you’ll have nothing to show you what normal looks like.

### What not to write down

Names of steps, numbers, whether it worked, which model, which version of the prompt, how many tokens in and out. Write all of that down as much as you like. Most of the time it’s enough to find the trouble.

What the user said and what was in the material, leave out to begin with. There’s someone’s illness in there, what they owe, where their children go to school. Records often get sent to a place that’s just for reading records, and more people can see into that than into your database.

Sometimes you really can’t find it without the words themselves. Then settle a few things first: cover up names and phone numbers, decide who can look, and after how many days it’s deleted. Even switching it on only when there’s trouble is better than leaving it on.

### Write your own, or install one?

You can write a small one in a few dozen lines. Do it once, and when you look at the ready-made tools afterwards you’ll know what they’re up to.

Those, Langfuse and MLflow for instance, store it for you, search it, draw nice pictures and tell you which step cost the most this month. There’s also a way of writing it down that everybody shares, called OpenTelemetry. Stick to that, and if you change to another tool later you don’t have to start again. Many AI packages have it built in. Flip a switch and it starts sending things out. Before you do, look up whether it includes people’s words by default.

When you get your first tree, look for two things: which step failed, and which was slowest. If you’ve got both, fix the failure first. If it’s slow, the user will chase you. If it’s wrong, they don’t know.

As for the parcel, it was next door all along. “Signed for by the recipient,” said the page.

## Topic · Trace every step

### Before we start

1. A user says, “The AI got it wrong just now.” Can you find out today what it did?
2. Have you used `try...finally`?

### Starting code

Have me make a new folder called ai-trace, or another name if there is one already, open it in VS Code and create app.mjs. Everything in it is fake and no AI gets called:

```js
import { setTimeout as wait } from 'node:timers/promises';

async function search() {
  await wait(120);
  return ['cancellation rules'];
}
async function getSeats() {
  await wait(60);
  throw new Error('the database did not reply');
}
async function askModel(input) {
  await wait(400);
  return { text: 'You get half back.', input: input.length * 100, output: 12 };
}

async function answer(question) {
  const found = await search(question);
  await getSeats().catch(() => null); // failed, and quietly let go
  return askModel([question, ...found]);
}

const start = Date.now();
const reply = await answer('What do I get back if I cancel 4 hours before?');
console.log(reply.text, Date.now() - start, 'ms');
```

Run it with `node app.mjs`.

### Quick checks

1. (Step 1) Why isn't the total time enough?
2. (Step 3) How do you know which steps belong to the same question?
3. (Step 4) Should what the user said be recorded?

### Goals

- Record each step's name, time, result and parent, and lay them out as a tree.
- Say where a run was slow and where it failed, and know what shouldn't be recorded.

### Leave out

Installing a tracing system, drawing charts and traces that run through several services.

### References

<https://opentelemetry.io/docs/concepts/signals/traces/>
<https://langfuse.com/docs>
<https://mlflow.org/docs/latest/genai/tracing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it once and see what I can know and what I can't | I can say that one step failed and that the output shows no sign of it |
| 2 | Write `span(name, work)` and put it round each step, recording the name, the milliseconds and the result | All three steps are recorded, and the one for `getSeats` says that it failed and why |
| 3 | Add numbers for this question, this step and its parent, and print it indented | A tree with `answer` at the top and three steps below |
| 4 | Add the usage to the model's step, then decide what isn't recorded | I can see how much it read and wrote, and a search of the records doesn't find the user's words |
| 5 | Answer three questions from the tree, then look at what the ready-made tools take care of | Which step was slowest, which failed and what I'd fix first, and I can say what a ready-made tool adds |

### Tutor notes and answer key (for the AI only)

**Step 1**

The answer looks fine, and yet one step in the middle was broken. Those are the hardest to notice. All the steps one question goes through are called a trace, and one of them is a span. Hints: Does the output mention the database? Who swallowed the error? It took around six hundred milliseconds. Can you tell which step they went on?

Ask before moving on: Checking for places has been broken for a week. Would anyone know?

Listen for: Probably not, until somebody notices that the number of places is wrong.

**Step 2**

Wrap each step in a layer of paper: look at the clock when it starts and again when it ends. Failures are recorded too, and then the error's thrown again. The original behaviour mustn't change. Hints: `async function span(name, work)`, with an array called spans outside it. In try, `return await work()`. In catch, record error.message and then throw. Work out the milliseconds in finally, so it happens whether it worked or not.

Ask before moving on: What if you leave out await and write `return work()`?

Listen for: The time's taken before the work is done, so it's nearly 0, and the error isn't caught either.

**Step 3**

When several people ask at once the records get mixed up, so each question gets a number. There are three: traceId for this question, id for this step and parentId for whoever called it. With the parent, it can be laid out as a tree. Hints: Use `randomUUID()` from node:crypto. The simplest way is for work to be given its own id, which it passes on to the span below. When printing, put two more spaces in front of anything with a parent.

Ask before moving on: One of the steps calls the model twice. What does that look like in the tree?

Listen for: Two more lines below that step, indented further.

**Step 4**

The more you record, the easier it is to find things, and the easier it is to end up storing other people's business. Numbers, ids, which model and which prompt version are fine. What people said isn't recorded by default. If it has to be, cover up names and phone numbers first and settle who can see it and for how many days. Hints: Let work add things to its own record, by passing it a note object, say. Add input and output. Turn spans into text and search for “4 hours”. The error message is stored as well, and sometimes has someone's words or a number in it, so search that too.

Ask before moving on: You don't record what was said. How do you look into a complaint?

Listen for: Find the record with the number of that question, then ask the person what they'd asked. If it really has to be stored, settle the rules first as we said.

**Step 5**

These few dozen lines already do what most tracing tools do. OpenTelemetry is a shared way of writing it down, so the records can go to different places. Tools such as Langfuse, MLflow and Phoenix store, search and draw, and some can score as well. Any of them will do, so look first at what it saves me. Hints: Which of the three steps has the most milliseconds? Which one says it failed? Open any of the references, find its picture of steps and compare it with my tree.

Ask before moving on: Do you fix the slow one first or the failed one?

Listen for: The failed one. It's quietly giving people incomplete results.

Quick checks: 1. It doesn't show which step was slow, or that something failed in between. 2. All the steps of one question carry the same number. 3. Not by default. If it has to be, cover up personal details first and settle how long it's kept.

Watch for recording in catch without throwing again, which changes what the program does, for keeping the current parent in a global variable, which gets mixed up when two people ask at once, and for recording only failures, so there's nothing to compare with when it feels slow.

### Explain it back

What's the difference between a log and a trace? And what does a trace tell you that a log line doesn't?

For the AI only: Logs are single lines. A trace connects every step of the same question, so you can see the order and who called whom. It shows every step of one request, how long each took, which one failed, and what called what.

### Next

Change the model or the prompt without getting worse
