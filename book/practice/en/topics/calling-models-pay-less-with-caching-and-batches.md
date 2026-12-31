---
name: Pay less with caching and batches
line: It’s read the same instructions from the top three hundred times today, and charged for every one.
need: Can work out the cost of a call, and write loops and functions
time: 50 min
out: A table with the sums done, showing which way of asking saves money and which costs more
paid: ai
checked: 2026-12-30
---
## Explanation

You ring the phone company. You give your name, then the account number, then you tell the whole story from the beginning. I’ll just put you through, they say. Someone new comes on, with a lovely voice. “Hello, how can I help you today?” And you’re back to spelling your surname.

Every call a model gets is one of those. It doesn’t remember the last one. You’ve put six thousand tokens of enrolment rules at the front, and behind them a single question, can we park there on Sunday? It has to read all six thousand before it hears it. Each person who asks is another six thousand, and each time you pay.

There are two ways to save. One is not to hang up and to keep talking. The other’s for things that aren’t urgent. You write a letter.

### Same beginning? Carry on from there

The first one’s called prompt caching. The provider works through your beginning and keeps the result for a little while. If the next call begins in exactly the same way, it carries on from what it kept, and reading that part costs a good deal less.

Keeping it often costs a bit extra. You spend first and save later, so it’s worth working out when you’re back to even. Say writing it down costs 1.25 times the normal price, and reading it back 0.1 times. For those six thousand:

```js
const start = 6000;
for (const times of [1, 2, 10]) {
  const plain = times * start;
  const cached = start * 1.25 + (times - 1) * start * 0.1;
  console.log(times, 'time(s):', plain, 'becomes', cached);
}
```

It prints:

```text
1 time(s): 6000 becomes 7500
2 time(s): 12000 becomes 8100
10 time(s): 60000 becomes 12900
```

Ask once and you’ve lost, because you paid extra for something nobody came back to use. By the second time you’re ahead, and with ten most of the cost is gone.

So you can tell what it’s good for. A long piece at the front that never changes, a short one at the back that always does, and questions that come close together. Leave it too long and the other end’s hung up, and the next caller starts from the top.

### It compares from the very first letter

And exactly means exactly. It compares from the front, and at the first difference everything after that no longer counts. Someone means well and puts what day it is at the very top:

```js
function sameStart(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  return i;
}

const rules = 'Rain or shine. Come ten minutes early. Late? Use the back door. ';
console.log(sameStart('It’s Monday. ' + rules, 'It’s Tuesday. ' + rules));
console.log(sameStart(rules + 'It’s Monday.', rules + 'It’s Tuesday.'));
```

It prints:

```text
5
69
```

With the day in front, only “It’s” and a space are the same, and all of the rules are wasted. Move it to the back and 69 characters carry over.

What stays the same goes first, and what changes goes last. The date, the name and this person’s question all go to the back of the queue. The list of tools counts as part of the beginning too. Put it in a different order today, or add one tomorrow, and it starts from the top.

### Did it catch? Look at the receipt

You can’t tell from the screen whether the cache was used, because the answer’s no different. You have to look at the usage. The names differ between providers, but there are roughly three numbers: read the normal way, written to the cache, and read from the cache.

| On the receipt | Most likely |
|---|---|
| A big number read from the cache | It worked. |
| Written every time, never read | Something at the beginning differs each time, or the calls are too far apart. This is the dearest of all, more than not using it. |
| Written and read both 0 | The beginning’s too short to reach the minimum. Or this provider wants you to mark it, and you didn’t. It won’t give you an error. |

Watch one thing when you do the sums. With some providers “input” already includes what was read from the cache, and with others it doesn’t. If it’s the first sort and you simply add them, you’ve counted the same part twice.

As of 30 December 2026, Anthropic keeps your beginning only if you mark it in the request, while OpenAI’s newer models do it by default. The price depends on whose it is and how long it’s kept. On 31 December it was this. With Claude, writing costs 1.25 times the normal price for 5 minutes, and twice for an hour. With OpenAI from GPT-5.6 on, it’s 1.25 times for 30 minutes and 2.5 times for 12 hours, and the models before that charge nothing extra for writing. Reading is a tenth with Claude, and less on some of the newest. With OpenAI it’s mostly a tenth or less too, and more on the old GPT-4 ones. The minimum is anything from a few hundred to a few thousand tokens, depending on the model. These numbers go stale, so look at the providers’ own pages before you start: [caching with Claude](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) and [caching with OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching).

### No hurry? Write a letter

With the other sort of job, nobody’s waiting. Overnight you want labels on three hundred messages from parents, and tomorrow morning’s soon enough. Ring up for each of them, and you pay the express price three hundred times.

A batch is the letter. You put all three hundred in one parcel, hand it over, and agree to have it back within a day. Looked up on 30 December, both Anthropic and OpenAI charge half price and allow 24 hours. It’s often done well before that.

Letters have rules of their own. The replies don’t have to come in the order you sent them, so each needs a number of its own to match them up by. A few may have run out of time or gone wrong, and those you pick out and send again. Don’t see one big “completed” and call it a day. It means that this parcel’s finished. It doesn’t say every letter in it was answered.

Don’t use a batch if someone’s sitting in front of a screen. “Your answer will be delivered within twenty-four hours,” says the chat window, to an empty chair.

### First ask whether it’s worth saving

If a feature gets used twenty times a day, and you spend an afternoon adding a cache, what you save won’t buy you a bottle of water. Look in the account book first. Find the biggest figure, and see whether it’s because the beginning’s long, or it’s called so often, or it needn’t be done right now at all.

Very often the best saving is neither of the two. It’s taking those six thousand tokens of rules and cutting them to two.

## Topic · Pay less with caching and batches

### Before we start

1. How would you work out the cost of one call? Do input and output have the same price?
2. Does any feature you've built send a long set of instructions along, word for word the same every time?

### Cost first

Once I've answered “Before we start”, tell me the points below and then begin step 1. Before the real call in the last step, say how many calls it could take at most and roughly what they'd cost. Wait until I tell you myself that I understand and that I'm paying for it.

- **Everything before the last step uses fake answers and costs nothing.** Only the last step really calls an AI, and I can skip it.
- A real call goes through the API. That's charged by use, separately from a monthly Claude or ChatGPT plan, and I pay whatever it costs.
- The account, the limit and auto top-up were set up in “Your first call, with the key on the back end”. If I haven't done that one and want to do the last step, send me there first.
- Use the cheapest current model, which is plenty for practice. Look up its name and price on the official pricing page when we get there. Don't quote them from memory.
- If I don't want to spend anything, stop at the fake answers and only talk the last step through. That still counts as finishing.

While we're working:

- Before any loop, retry or batch of calls, estimate how many calls it will make. The official packages try again by themselves after a failure, so count those too.
- Never ask for my card number or my key. If I paste a key by accident, have me revoke it on the website at once and make a new one.

### Starting code

Have me make a new folder called ai-cache, or another name if there is one already, open it in VS Code and create two files.

fake-model.mjs:

```js
// A fake model that only gives you the usage. It costs nothing and isn't online.
// One character counts as one token. The rules are made up, but of a common kind:
// a beginning of at least 1000, seen again unchanged within 5 minutes, is read from the cache.
const seen = new Map();

export function askModel({ start, rest, minute }) {
  const usage = { input: rest.length, cacheWrite: 0, cacheRead: 0, output: 60 };
  const last = seen.get(start);
  if (start.length < 1000) usage.input += start.length;
  else if (last !== undefined && minute - last <= 5) usage.cacheRead = start.length;
  else usage.cacheWrite = start.length;
  seen.set(start, minute);
  return { text: '(a fake answer)', usage };
}

// US dollars per million tokens, also made up.
export const prices = { input: 1, cacheWrite: 1.25, cacheRead: 0.1, output: 5 };
```

run.mjs:

```js
import { askModel } from './fake-model.mjs';

const rules = 'Eight to open. '.repeat(200); // 3000 characters, pretending to be long enrolment rules
const calls = [
  { minute: 0, name: 'Sam', question: 'Any seats Sunday?' },
  { minute: 1, name: 'Mia', question: 'Can I come later?' },
  { minute: 2, name: 'Leo', question: 'Where do we park?' },
];

for (const { minute, name, question } of calls) {
  const reply = askModel({ start: rules, rest: `${name}: ${question}`, minute });
  console.log(minute, reply.usage);
}
```

Run it with `node run.mjs`. minute pretends to be the time in minutes, so there's no real waiting.

### Quick checks

1. (Step 2) Writing to a cache costs more than normal. Why might it still save money?
2. (Step 3) What happens if you put the person's name at the very front?
3. (Step 4) The batch results are back. Can you match them up by their order?

### Goals

- Tell from the usage whether the cache was written, read or not used at all.
- Work out whether caching saved anything, and say when it costs more.
- Tell which jobs suit a batch, match the results by their ids and pick out the ones to redo.

### Leave out

Storing answers myself so I don't ask again, really submitting a batch, and marking several cache points in one conversation.

### References

<https://platform.claude.com/docs/en/build-with-claude/prompt-caching>
<https://platform.claude.com/docs/en/build-with-claude/batch-processing>
<https://platform.claude.com/docs/en/about-claude/pricing>
<https://developers.openai.com/api/docs/guides/prompt-caching>
<https://developers.openai.com/api/docs/guides/batch>
<https://developers.openai.com/api/docs/pricing>

If I use another provider, look for caching and batches on its own site. If it has none, it has none. Don't apply the rules of these two to it.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `run.mjs` and read the three lines of usage | I can point to the call that wrote and the ones that read, and how much each, and say what the 3000 is |
| 2 | Write `cost(usage)` and add up the three calls. Then work out what they'd cost with no cache | 0.005316 with the cache, 0.009966 without |
| 3 | Try three bad versions: the name moved to the very front, ten minutes between calls, and only 900 characters of rules | The first two cost a bit over 0.012 each, more than no cache at all. The third costs the same as no cache. I can give the reason for each |
| 4 | Sort six jobs into “someone's waiting” and “nobody's waiting”. Then write `batch.mjs`, which matches up results that came back in a different order | All six have a reason. The four messages each have their own label, and `note-4` is picked out to be redone |
| 5 | Optional, costs a little. Look up the provider I use, fill in a table of its rules, and ask twice with long instructions of my own | Every box has a source I found today, and the second usage shows a number read from the cache, or I can say why it doesn't |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop any program that's still running.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older or borrowed keys stay, because another program may be using them.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.
- The cache disappears by itself when its time is up, so there's nothing to delete.

### Tutor notes and answer key (for the AI only)

**Step 1**

Until now a receipt had two numbers, read and written. With a cache, reading splits into three. input is read the normal way, cacheWrite is read and kept as well, and cacheRead carries on from what was kept. A model reads from the top every time, and what caching saves is the cost of reading the same beginning again. Hints: In which line is cacheWrite not 0? Where did the 3000 go in the other two? What's `rules.length`?

The answer: the first call writes 3000 and the other two read 3000 each. All three have an input of 22, which is the name and the question.

Ask before moving on: Does the answer itself change because a cache was used?

Listen for: No, it only saves on reading the beginning. So looking at the answer won't tell me whether it was used.

**Step 2**

Four sorts of token, four prices. Multiply each, add them up and divide by a million. For the version with no cache, all three sorts of reading are charged at the normal price. Hints: First call: 22 times 1, plus 3000 times 1.25, plus 60 times 5, is 4072. Second: 22, plus 3000 times 0.1, plus 300, is 622. With no cache every call is 3022 plus 300, which is 3322.

The three come to 5316 and 9966. Divided by a million, those are the two numbers in the table. If the last decimals look odd, use toFixed(6).

Ask before moving on: If only one person ever asked, would the cache save money or lose it?

Listen for: Lose it. 4072 is more than 3322, and nobody came to read what was written.

**Step 3**

Have me guess first for each whether it saves, loses or makes no difference, then change it and run. Change one thing at a time and put it back afterwards. A cache compares from the first letter, with no difference allowed anywhere. So what stays the same goes first and what changes goes last. Hints: For the name in front, write start as `` `${name}: ` + rules `` and leave only the question in rest. For ten minutes, change minute to 0, 10 and 20. For too short, `rules.slice(0, 900)`.

The answers: name in front 0.012220 and ten minutes apart 0.012216, where all three calls write. Too short 0.003666, with nothing written or read, the same as without a cache.

Ask before moving on: The receipt shows it writing every time and never reading. What do you check first?

Listen for: Whether something at the beginning changes each time, such as a time, a name, an id or the order of the tools. Then how long there is between two calls.

**Step 4**

A batch hands over a pile of jobs that aren't urgent all together, to be collected later, at a lower price. The six jobs: a parent asks about parking on the web page, labels for three hundred messages overnight, the confirmation right after someone enrols, last year's notices translated into Vietnamese, autocomplete while typing, a weekly summary of feedback. For reference, someone's waiting for the first, third and fifth, and nobody for the second, fourth and sixth. Any good reason will do.

Give me this data. I write the part that matches them up:

```js
const jobs = [
  { id: 'note-1', text: 'The teacher goes slowly, which is good' },
  { id: 'note-2', text: 'The room is too cold' },
  { id: 'note-3', text: 'We would like to move to Sunday' },
  { id: 'note-4', text: 'We never got the worksheet' },
];
// Fake batch results. The order is mixed up, and one ran out of time.
const results = [
  { id: 'note-3', status: 'succeeded', label: 'change of time' },
  { id: 'note-1', status: 'succeeded', label: 'praise' },
  { id: 'note-4', status: 'expired' },
  { id: 'note-2', status: 'succeeded', label: 'room' },
];
```

The order they come back in isn't guaranteed, so they're matched by the ids I gave them. That the whole batch has ended doesn't mean each one worked. Hints: `const byId = new Map(results.map((result) => [result.id, result]))`. For each job, `byId.get(job.id)`. Anything whose status isn't succeeded goes on a separate list.

Ask before moving on: Three hundred messages, 350 read and 5 written each, at the made-up prices. What does that cost normally, and at half price?

Listen for: 0.1125 dollars normally and 0.05625 at half price. What you save is a proportion, so it only shows when there's a lot of it.

**Step 5**

The rules so far were made up. For the real provider, open its official page now, and note the date and the page beside every box. The table has these boxes: whether I have to mark it myself, the shortest beginning, how long it's kept, how many times the normal price writing and reading cost, what the numbers in the usage are called, whether “input” includes what was read from the cache, and for batches the discount, the time limit and how long results are kept.

The easiest one to get the sums wrong with is whether “input” includes the cache. When this was written, Claude's input_tokens left the cached part out and OpenAI's input_tokens included it.

Estimate first. Two calls, plus one more in case nothing was read, so take three with nothing read from the cache and an answer limit of 50. Tell me that figure and make the calls only when I agree. The instructions have to be comfortably longer than that provider's minimum, and made up by me, not a company document. Don't change a letter between the two calls, and ask the second only after the first has finished. Hints: Print the whole usage that comes back and don't guess at field names. If both are 0, check the length first and then whether it's marked. If it meets the rules and still wasn't read, wait a few seconds and try once more. That's the third call and costs money too, so say so first. If there's still nothing, stop there and write down the reason. The providers themselves say a hit isn't guaranteed every time.

The key doesn't go into the code and needn't be copied. Use the .env in the folder from “Your first call”. If the two folders sit side by side, run `node --env-file=../ai-first-call/.env your-file.mjs`. If it's somewhere else or has another name, run pwd in that folder first, then `node --env-file="the/path/it/printed/.env" your-file.mjs`. The official package has to be installed in this folder as well. If I deleted the key last time, I go back to step 2 of that topic and make a new one.

The batch is only for looking at, not submitting. Find the id in the official example. It's called custom_id.

Ask before moving on: Roughly what would a cache save your feature in a month, and is it worth the change?

Listen for: The sum from step 2 for one call, times the calls per day, times the days it's used in a month. If nobody uses it at weekends, not times 30. A sum with its assumptions is enough, and “not worth it” is a good answer too.

Quick checks: 1. It's written once and read cheaply every time after that. With enough reads, the extra comes back. 2. Everyone's beginning is different, so it's written again every time and costs more than no cache. 3. No, the order isn't guaranteed. Match them by the ids you gave them.

Watch for leaving out what was written and read when working out the version with no cache, for changing the fake-model.mjs from the starting code to make the numbers fit, when it doesn't need touching, for padding the instructions just so that they get cached, when the extra words cost money to read every time, and for taking a batch to mean running calls in parallel. That's several phone calls at once at the normal price. A batch is handed over and waited for.

### Explain it back

A colleague says, “We turned caching on and the bill went up.” Which two things do you ask first? And when does prompt caching save money, and when does a batch?

For the AI only: Is the beginning exactly the same every time, with nothing in it that changes, such as a time or a name? And how long is there between two calls, is it still there to be read? Then see on the receipt whether more was written or read. Caching saves money when many calls share the same long start within a short time. A batch saves money when nobody is waiting for the answer.

### Next

Tell people it's written by AI and may be wrong
