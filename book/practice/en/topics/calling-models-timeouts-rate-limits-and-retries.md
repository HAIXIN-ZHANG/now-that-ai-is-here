---
name: Timeouts, rate limits and retries
line: It says it’s busy. Keep nagging and it’ll be busier.
need: Have made a first call, can use `try...catch` and know what a status code is
time: 50 min
out: A calling function that knows when to try again and when to give up
paid: ai
checked: 2026-12-30
---
## Explanation

Among the people waiting for a lift there’s always one who presses the button again.

It’s lit already. They can see that. A few seconds later they press it once more, and then somebody next to them reaches over and has a go too. The lift’s still on the twelfth floor, taking its time.

A program has a good deal more patience than that. It can press a thousand times a second.

### First look at how it’s saying no

Asking a model means sending your words to someone else’s computer and waiting for theirs to come back. Things can go wrong on the way, and at the other end. When they do, you get a number. There are two kinds: the ones that might be all right in a moment, and the ones that won’t be all right by next year.

| What comes back | Roughly means | Try again? |
|---|---|---|
| 400 | Something’s wrong with what you sent. Bad format, or too long | No use. Fix it first |
| 401, 403 | Wrong key, or you’re not allowed | No use |
| 429 | Too fast, or more than your limit | Wait a bit, and it’ll probably work |
| 500, 503 | Something’s broken at their end | Wait a bit, and it may work |
| 529 | Claude’s way of saying everyone’s here at once | Wait a bit, and it may work |
| Nothing at all | The network’s down, or it’s still thinking | It may work |

There’s another sort hiding among these. The money’s gone, or you’ve reached the month’s spending limit. No amount of waiting helps with that, so read the reason inside. OpenAI sends 429 for it. With Claude, going by the documentation on 30 December 2026, the monthly cap on your account comes back as a 429 that doesn’t say when to try again, and a limit you set yourself comes back as a 400.

### No answer at all, so you set the end yourself

Being told no isn’t the worst of it. Being told nothing is. The little circle goes round and round, and whoever’s watching doesn’t know whether to wait or leave.

So every call has to say how long you’ll wait at most. When the time’s up you stop waiting and treat it as a failure. How long depends on the job. For a long piece of writing two minutes may be fair. For suggestions in a search box three seconds is too many. And if the answer’s streamed, you can go by how long it’s been since the last word came.

That you’ve stopped waiting is something the other end may not know, though. It may be on its last sentence. It finishes, and you pay for it.

### How long before you try again

Trying again the moment it fails is pressing the button on the lift. They’re busy, and you’ve just given them something else to do.

There are three rules for waiting well.

**If it tells you, do as it says.** Sometimes there’s a `retry-after` in the reply with a number of seconds. Wait at least that long.

**If it doesn’t, wait longer each time.** One second, two, four. The first time may have been bad luck. Three in a row means it really is busy, and you’d do well to keep out of the way.

**Add a little chance.** This is the one people forget. A hundred users get turned away at the same moment, they all wait exactly 2 seconds, and then all hundred are back at the door together. Spread them out a little, and look at how many there are at the very worst moment:

```js
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function mostAtOnce(waits) {
  const slots = {};
  for (const wait of waits) slots[Math.floor(wait * 10)] = (slots[Math.floor(wait * 10)] ?? 0) + 1;
  return Math.max(...Object.values(slots));
}

const people = Array.from({ length: 100 });
console.log('All wait 2 seconds:', mostAtOnce(people.map(() => 2)), 'at once');
console.log('Wait 1 to 3 seconds:', mostAtOnce(people.map(() => 1 + random() * 2)), 'at once');
```

It prints:

```text
All wait 2 seconds: 100 at once
Wait 1 to 3 seconds: 12 at once
```

“At once” here means within the same tenth of a second. There’s not one person fewer, and yet you can get through the door.

### Knowing when to leave it

Three tries altogether is about right. More than that and the person’s long gone while you’re still pressing the button for them.

Work out the worst case. Each try waits 20 seconds at most, with breaks of 1 and 2 seconds in between. If none of the three gets an answer, that’s 63 seconds. Could you sit through that yourself? If not, shorten the wait or try fewer times.

When you’ve run out of tries, say so properly. “Error 529” isn’t a sentence. “A lot of people are using this just now. What you wrote is still here. Give it a few minutes and press the button again.” That is. And whatever happens, don’t lose what they typed.

### Don’t retry on two floors

The official packages mostly do all this for you already. Claude’s TypeScript package, looked up on 30 December 2026, tries twice more by default, so three times in all. Its default time limit is ten minutes. For a web page that’s far too long, so set your own.

Suppose you don’t know that, and wrap it in retries of your own, up to four. Four times three, and one person pressing one button has you knocking twelve times. Pick one layer to do it and switch the other off.

### Some things go wrong if you do them twice

Ask again what a letter means, and the worst that happens is you pay a little more. But suppose that in this step the model can also place an order or send an email. No answer doesn’t mean it wasn’t done. Do it again and there are two orders and two emails.

With those, check first whether the last one went through. Or give each job a number, and let any one number be done only once.

## Topic · Timeouts, rate limits and retries

### Before we start

1. Have you ever been told “too many requests, please try again later”? What did you do?
2. Which of these have you seen: 429, 400, 503?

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

Have me make a new folder called ai-retry, or another name if there is one already, open it in VS Code and create two files.

fake-model.mjs:

```js
// A fake model whose job is to go wrong. It costs nothing and isn't online.
import { setTimeout as wait } from 'node:timers/promises';

const plans = { busy: [429, 429, 200], down: [503], stuck: ['stuck'], wrong: [400] };
let calls = 0;

export async function askModel(kind, { signal } = {}) {
  const plan = plans[kind];
  const now = plan[Math.min(calls++, plan.length - 1)];
  console.log(`call ${calls}`);
  if (now === 'stuck') {
    try { await wait(60_000, undefined, { signal }); } catch { throw signal.reason; }
  }
  if (now === 200) return 'There are 3 places left on Sunday.';
  throw Object.assign(new Error('failed with ' + now), { status: now, retryAfter: now === 429 ? 1 : undefined });
}
```

ask.mjs:

```js
import { askModel } from './fake-model.mjs';

const kind = process.argv[2] ?? 'busy';
console.log(await askModel(kind));
```

Run it with `node ask.mjs busy`. The other kinds are down, stuck and wrong. If it's stuck, press Ctrl + C.

### Quick checks

1. (Step 1) Between 400 and 429, which might work on another try?
2. (Step 3) What's wrong with trying again the moment something fails?
3. (Step 5) Do the official packages retry by themselves?

### Goals

- Look at an error and decide whether to try again.
- Put a limit on both the waiting time and the number of tries.

### Leave out

Queues, switching to another provider as a backup, and circuit breakers.

### References

<https://platform.claude.com/docs/en/api/errors>
<https://platform.claude.com/docs/en/api/rate-limits>
<https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript>
<https://developers.openai.com/api/docs/guides/error-codes>
<https://developers.openai.com/api/docs/guides/rate-limits>
<https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run each of the four kinds once and fill in a table: what I saw, and whether trying again might help | All four rows are filled in, and the one for `wrong` says it won't |
| 2 | Give each call a time limit of 2 seconds | `stuck` comes to an end after about 2 seconds without Ctrl + C |
| 3 | Write `askWithRetry`. It retries only what's worth retrying, 3 tries at most in all, with a wait in between | `busy` succeeds on the 3rd try, `down` stops after 3, and `wrong` is tried only once |
| 4 | Turn the three failures into words for the person using it | Each says how things stand and what they can do, with no status codes |
| 5 | Optional, costs a little. Change to an official package, without my own retries around it | I can say how often this package tries and how long it waits by default, I've set my own limits, and one real call worked |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop any program that's still running.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older or borrowed keys stay, because another program may be using them.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

Failures come in two kinds, those that may pass if you wait and those that never will. 429 means I asked too fast or hit a limit. 5xx means trouble at their end. 400 means I sent something wrong. 401 means the key's wrong. With some services running out of credit is a 429 as well, and trying again is no use there, so look at the reason in the error. Hints: Run them one at a time. With stuck, wait ten seconds and press Ctrl + C. In the last column write only yes or no.

Ask before moving on: You get a 429, and the message says this month's spending limit has been reached. What happens if you wait and retry as with any other 429?

Listen for: The waiting's for nothing, and more tries give the same. So the status code isn't enough. Look at the code and message in the error, sort these out from the rest and tell whoever looks after the account.

**Step 2**

No answer is more trouble than a clear no. So I decide myself how long to wait. `AbortSignal.timeout(2000)` gives a signal that calls a stop by itself after 2 seconds. Real models are slow and need longer. The 2 seconds are for practice. Hints: Hand it over with `askModel(kind, { signal: AbortSignal.timeout(2000) })`. Put a try...catch around it and print `error.name`. It should be TimeoutError.

Ask before moving on: The first try timed out and the second worked. How many charges might there be for this one question?

Listen for: Perhaps two. I stopped waiting for the first, but the other end may have finished it. It just never reached me, and it's charged all the same.

**Step 3**

When many people are turned away at once and all come back at once, they're turned away again. So wait, wait longer each time, and spread out. How long? If there's a retryAfter, at least that. If not, 1 second, then 2, doubling, plus a little chance. When the last try fails, throw the error straight away without waiting. Hints: Write the test first: `error.name === 'TimeoutError' || error.status === 429 || error.status >= 500`. Use `for (let turn = 1; turn <= 3; turn++)` and return on success. In catch, if it isn't worth a retry or turn is 3, `throw error`. Otherwise wait.

Ask before moving on: Why does each call need a new AbortSignal.timeout?

Listen for: The old one has already gone off. Used again, it's stopped from the start.

**Step 4**

Nobody using the page cares about 503. They want to know what to do now. What they typed mustn't be lost. If it takes a while, show that it's still trying. Hints: Busy means try again in a while. A timeout may be a slow network. A 400 is our own mistake, and no amount of trying helps them, so we record it and fix it.

Ask before moving on: If all three tries fail, how long has the person waited at most?

Listen for: The time limit of each try plus the waits between. With these numbers, if all of them time out, about 2+1+2+2+2, so a bit over 9 seconds.

**Step 5**

The official package most likely does all this already. Another layer of my own multiplies the tries. When this was written, the TypeScript packages from Claude and OpenAI both tried 2 more times by default, so 3 at most. Numbers change, so check the documentation now. Hints: Look for retries and timeout in the official documentation. Give the client my own maxRetries and time limit. Take my askWithRetry out first, then make the call.

Ask before moving on: My layer tries 3 times and the package inside tries 3 times. How many calls at most?

Listen for: 9.

Quick checks: 1. 429 might. 400 won't. 2. The other side gets busier, I'm more likely to go on being turned away, and it costs more. 3. Most do. Read the documentation first and don't stack them.

Watch for retrying every error, so that 400 is tried three times as well, for a missing await on the waiting line, so it doesn't wait at all, and for retrying things such as charging a card or sending an email, so they're done twice. Before any retry, think whether doing it twice does harm.

### Explain it back

Is a rate limit there to make your life hard? Who does it protect? And how do you handle a 429 from an AI API?

For the AI only: It protects the service and its other users, and it also keeps me from spending a lot all at once. I wait as long as it asks, retry a couple of times with longer waits, and then show a clear message.

### Next

Track usage and work out the cost of one call
