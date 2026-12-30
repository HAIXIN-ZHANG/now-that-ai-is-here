---
name: Track usage and work out the cost of one call
line: If you only look when the bill comes, all you can do is wince.
need: Have made a first call, and know what input and output tokens are
time: 45 min
out: A small account book that fills itself in, and a switch that stops things at the limit
paid: ai
checked: 2026-12-30
---
## Explanation

The water bill’s come, and it’s four times what it was last quarter.

The whole family stands in the living room trying to think. Long showers? The garden? Nobody can say. In the end it turns out to be the toilet. It’s been running, ever so quietly, for twenty-six days.

The meter was turning all that time. It’s just that nobody went out to look.

### Every call comes with a receipt

Along with the answer, a model tells you what this one used, so many tokens read, so many written. The fields have different names from one provider to the next and mean much the same.

Many people take the answer and throw the receipt away without a glance. At the end of the month there’s one big number, and no telling who spent it.

Keep the receipts, one line for each call:

```text
{"time":"2026-12-28T09:14:02Z","feature":"spelling","model":"small-1","input":620,"output":580,"ok":true}
{"time":"2026-12-28T09:15:40Z","feature":"contract","model":"big-1","input":18200,"output":900,"ok":true}
{"time":"2026-12-28T09:16:11Z","feature":"contract","model":"big-1","input":18200,"output":0,"ok":false}
```

Each line’s a JSON of its own, added at the end of the file without touching what’s above. The format’s called JSONL. If one line gets damaged, the rest can still be read.

The box that matters most is `feature`, which part of your app it was for. Without that you know there’s a leak but not which tap.

Write down the failures too. The third line never got an answer, and you may well have been charged for what it read. Leave it out and your books will never add up.

**What the person said doesn’t go in.** This is an account book, not a diary. Once somebody’s contract, illness or address is in there, it’s something you have to keep under lock and key.

### What one call costs

Prices are given per million tokens, with one for reading and one for writing. The sums are the primary school kind:

```js
const price = { 'small-1': [0.8, 4], 'big-1': [4, 20] }; // made up, for practice only

const cost = (model, input, output) =>
  (input * price[model][0] + output * price[model][1]) / 1_000_000;

console.log('spelling $' + cost('small-1', 620, 580).toFixed(4));
console.log('contract $' + cost('big-1', 18200, 900).toFixed(4));
```

It prints:

```text
spelling $0.0028
contract $0.0908
```

Not quite ten cents for a contract. That doesn’t sound like much, and fixing some spelling is hardly worth mentioning.

Before you relax, see where the money goes. In the spelling line it reads and writes about the same amount, yet most of the money goes on the writing. In the contract line it’s the other way about. Not much gets written, and the money goes on reading those eighteen thousand. So if you want to save, you’d work in different places. For the first, have it hand back only the few spots it changed, and not copy out the whole text. For the second, don’t send the whole contract every time, only the clauses that matter.

### Multiply first, then call it cheap

| Feature | One call | How often | Thirty days |
|---|---|---|---|
| Spelling | $0.0028 each | 5,000 a day | $422 a month |
| Contract | $0.0908 each | 40 a day | $109 a month |

The monthly figures were multiplied from the numbers before rounding. Take 0.0028 and you get 420, more than two dollars off.

So over a month the dear one’s the cheap one. You’d never see that from a single call.

The shakiest thing in the table is how many a day. That’s a guess. So write it down where people can see it, and don’t bury it in the sums. Once you’re live, the real number’s in the book, and you can swap it in.

A few costs are easy to miss. With models that think first, the thinking’s usually charged as writing. Then there are the retries. And writing to a cache and reading from one have prices of their own. If your total doesn’t match the one on the provider’s page, look there first, and then see whether your prices are out of date.

### Fit a main tap

Keeping books tells you afterwards. During those twenty-six days, what would’ve helped is a valve that shuts by itself.

Somebody gets a loop wrong, there’s nobody about at night, and it goes on calling until morning. So **before** each call, look at what’s been spent today. If it’s over the limit, don’t make the call. Tell the person that today’s share’s used up, and tell yourself as well.

This valve isn’t a tight one. It looks at what’s been spent and doesn’t count the call it’s about to make. With one cent left before the line, along comes a nine-cent contract, and it’s waved through. Ten requests arrive together, all see that there’s still room, and all go through. So what it promises is no more calls once you’re over the line. It doesn’t promise you’ll never go over.

If you must never go over, you have to book a seat first. Before the call, take the length of what’s going in and the longest answer you allow, and work out the most this could cost. Put that in the book. If it fits, make the call, and afterwards change it to what it really was. If that’s more trouble than you want, leave some room and draw the line a little below the real one.

You can set a limit on the provider’s website too. That’s the last line of defence, and do set it. Only look closely, because some of them stop and some just send you an email. And if auto top-up’s on, nothing stops at all. It’ll very thoughtfully fill the tank again for you.

If one person uses far too much, you can give them a valve of their own. They needn’t be up to anything. Perhaps they left a tab open, and the page has been sitting there refreshing itself.

### Start early

All of this together is a few dozen lines of code. Put it in while you’re building your first feature. It’s a lot easier than sitting there three months later with one big number, trying to guess your way back.

## Topic · Track usage and work out the cost of one call

### Before we start

1. Do you know roughly what one use of a feature you've built costs?
2. Can you read and write files from code?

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

Have me make a new folder called ai-cost, or another name if there is one already, open it in VS Code and create two files.

fake-model.mjs:

```js
// A fake model that only gives you the usage. It costs nothing and isn't online.
const sizes = { sort: [350, 5], notice: [200, 400], lookup: [4000, 250] };

export async function askModel(feature) {
  const [input, output] = sizes[feature];
  return { text: '(a fake answer)', model: 'practice-small', usage: { input, output } };
}

// US dollars per million tokens. Both numbers are made up, for practice only.
export const prices = { 'practice-small': { input: 1, output: 5 } };
```

run.mjs:

```js
import { askModel } from './fake-model.mjs';

for (const feature of ['sort', 'sort', 'notice', 'lookup']) {
  const reply = await askModel(feature);
  console.log(feature, reply.usage);
}
```

Run it with `node run.mjs`. The feature called sort puts a message in a category, notice writes a notice, and lookup answers from some reference material.

### Quick checks

1. (Step 1) Should the account book record what the person said?
2. (Step 2) 4000 input tokens or 250 output tokens, which costs more? Can you just compare the numbers?
3. (Step 4) Can the limit set on the provider's page take the place of one in your own program?

### Goals

- Say roughly what one use of each feature costs.
- Have the program stop itself before it has spent too much.

### Leave out

Discounts for caching and batches, which are the next topic, charging your own users, and splitting costs within a company.

### References

<https://platform.claude.com/docs/en/about-claude/pricing>
<https://developers.openai.com/api/docs/pricing>
<https://nodejs.org/api/fs.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | After each call, add a line to `usage.jsonl` | One run adds four lines, each with time, feature, model, input and output, and nothing that was said |
| 2 | Write `cost(model, usage)` and work out what one call costs in dollars | sort is 0.000375, notice 0.0022 and lookup 0.00525 |
| 3 | Read the book and add it up by feature. Then estimate a month | There's a small table, and the sum for the month shows how many times a day |
| 4 | Set a limit for the day and look in the book before each call. Then write a second version that also counts the most this call could cost | Both start from an empty book with a limit of 0.001. The first lets three calls through and spends 0.00295, the second only two and spends 0.00075, and I can say why |
| 5 | Optional, costs a little. Make one real call and compare with the provider's page | Prices are the ones I looked up today, and my sum is close to the usage page or I can say where the difference is |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop any program that's still running.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older or borrowed keys stay, because another program may be using them.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

One JSON to a line is called JSONL. It only ever gets added to, so nothing above changes, and one damaged line does no harm to the others. Record numbers, not what was said. There may be other people's private matters in it. If the content really has to be kept, first work out who can see it and for how long. Hints: `import { appendFileSync } from 'node:fs'`. For the time, `new Date().toISOString()`. Then `appendFileSync('usage.jsonl', JSON.stringify(row) + '\n')`.

Ask before moving on: Why record which feature it was?

Listen for: Otherwise I only know that too much was spent and not where to change something.

**Step 2**

Prices are per million tokens, so divide by a million after multiplying. Input and output each have their own price, worked out separately and added. Hints: Do sort by hand first. 350 times 1, plus 5 times 5, is 375. Divide by 1000000. Make it a function and check all three.

Ask before moving on: notice uses 600 tokens in all and lookup 4250. Is that seven times as dear?

Listen for: No, a bit over twice. A notice has more output, and output costs more.

**Step 3**

One call's cheap. Multiplied, perhaps not. An estimate has to show its assumptions, how many people a day and how many times each. If one's wrong, it's easy to change. Hints: Read the file, split it at the line breaks, drop the empty lines and JSON.parse each one. Add up by feature in an object. The cost of one, times the calls per day, times 30.

Ask before moving on: You want to spend half as much. Which feature do you start with, and its input or its output?

Listen for: The biggest figure in the table. For lookup, say, the input's long, so paste in fewer passages.

**Step 4**

A loop gone wrong can make tens of thousands of calls in a night, so I need a valve of my own. Look in the book first, then call. The provider's limit gets set too, as the last line of defence. Before starting, have me rename the usage.jsonl from the earlier steps and begin with an empty one.

The first version looks only at what's already spent. Hints: For today's total, `row.time.startsWith(today)`. The time is in UTC, so today has to be in UTC as well. At the limit, throw or return a message. Set the limit to 0.001, run the same four calls and see at which one it stops and what was spent. Have me guess before I look. Two sorts come to 0.00075, which is under the line, so the third call goes through and takes it to 0.00295. That's “stop once you're over”, not “never go over”.

The second version adds, before the call, the most this one could cost: the length of the input plus the limit set for the answer, through the same cost function. For practice, take the two numbers from sizes in fake-model.mjs, with export in front of it. If what's spent plus the most this could cost is over the limit, don't call. Run it again with a new book. With a real API the length of the input can only be estimated beforehand, so guess high, and always put the limit on the answer into the request.

Ask before moving on: The limit's 1 dollar and 0.95 is spent. Ten requests come in at the same time, and each costs 0.02. How much might be spent in the end?

Listen for: About 1.15. They all see 0.95 and all go through. The second version doesn't stop it either, since each of the ten thinks that adding its own still fits. Each has to book its cost in the account first, one after the other, call only if there's room, and correct it to the real figure afterwards. If that's too fiddly, leave some room and rely on the provider's limit as well.

**Step 5**

Make just one call, with a limit on the length of the answer. The figures on the provider's page may be a little late, and its time zone may differ. Hints: Find the usage in what comes back, with the field names from the documentation. Look up the prices now and write the date beside them. Find this call on the usage page.

Ask before moving on: Every day the provider's figure is a bit higher than yours. What do you suspect first?

Listen for: Whether my prices are out of date, and whether some sort of token gets left out each time, such as the thinking of a model that thinks first, or the cached part.

Quick checks: 1. Generally not, only numbers. 2. Not directly. The prices differ, so multiply first. 3. No. Have both, and some of the provider's are only alerts.

Watch for forgetting to divide by a million, which gives quite a fright, for usage.jsonl being committed to Git when it belongs in .gitignore, and for failures and retries that weren't recorded, so the books never add up.

### Explain it back

Someone asks what this AI feature will cost a month. What do you ask them first? And how do you keep AI costs under control?

For the AI only: How many people a day, how many times each, and roughly how much each one reads and writes. I log tokens for every call, work out the cost per feature, and stop calling once we reach a daily limit.

### Next

Pay less with caching and batches
