---
name: Change the model provider without touching the rest
line: All you wanted was a different model, and now you’ve changed twenty files.
need: Have made a first call to a model, can write functions
time: 45 min
out: A thin layer in between, and two models you can swap
checked: 2026-12-30
---
## Explanation

Anyone who’s hired a car overseas knows this one. You want to turn, so you put the indicator on, and the wipers start.

It’s still a car, and if you can drive, you can drive it. It’s just that at home the indicator’s on the right of the wheel, and here it’s on the left. The sun’s out, the wipers are working away, and somebody behind you beeps.

### Another provider says much the same, in another place

The interfaces of the different model providers all do the same job. You hand in some instructions and a bit of conversation, and you get back some text and how much it used.

But each has its own names. One takes the instructions separately, and another has them in among the conversation. With one you have to say how long the answer may be, with another you needn’t, and it’s called something else. To get at the answer you unwrap two layers, or three.

If you write that down wherever you happen to need it, there are twenty places in twenty files with “indicator on the left”. When you want to change, you’ve got to change all twenty, and the one you missed you find out about when it rains.

### A layer in between

The way to do it’s an old one. Decide on a shape of your own, and let the rest of the code know only that. For each provider, write a small adapter that turns its shape into yours.

Here are two made-up ones, one that talks a lot and one that doesn’t:

```js
const north = async ({ text }) => ({ reply: { parts: [{ words: `${text} North says yes.` }] }, why: 'finished', used: [12, 8] });
const south = async ({ prompt }) => ({ out: `${prompt} South says yes.`, cut: false, cost: { in: 11, out: 9 } });

const adapters = {
  north: async (question) => {
    const raw = await north({ text: question });
    return { text: raw.reply.parts[0].words, whole: raw.why === 'finished', read: raw.used[0], wrote: raw.used[1] };
  },
  south: async (question) => {
    const raw = await south({ prompt: question });
    return { text: raw.out, whole: !raw.cut, read: raw.cost.in, wrote: raw.cost.out };
  },
};

for (const name of ['north', 'south']) {
  const { text, whole, read, wrote } = await adapters[name]('Umbrella?');
  console.log(text);
  console.log(' ', { whole, read, wrote });
}
```

It prints:

```text
Umbrella? North says yes.
  { whole: true, read: 12, wrote: 8 }
Umbrella? South says yes.
  { whole: true, read: 11, wrote: 9 }
```

What the code outside gets to see always looks like that: the text, whether it was finished, how much it read and how much it wrote. Which provider it is stands in the settings, and to change it you change one word.

Only put into your own shape what you really use. If you try to fit in everything both of them can do right from the start, this layer’ll end up thicker than the two together.

There’s another good thing about it. Every call comes through here. Noting the usage, setting a time limit and counting the calls only have to be written in this one place.

### If something doesn’t fit, say so

Some things one of them can do and the other can’t. You want it to hand back proper JSON and nothing else, say, and the other hasn’t got a switch for that.

Either you find a way of making up for it in this layer, or you say out loud that this provider doesn’t do it. The worst is to say nothing at all.

Errors need translating as well. When they’re busy, one says 429, another 529, and a third writes a long paragraph. Turn them into a few kinds of your own: they’re busy, I got it wrong, not allowed, out of money. Then nobody outside needs to know what each of them is like.

### Should it change over by itself when they’re busy?

It can. But only when **they’re busy or don’t answer**. If you’ve got it wrong yourself, it’ll be wrong with anybody.

And change over once only, don’t run back and forth between the two. Leave a line in the log when you do. Otherwise one day all the answers sound different, and everybody stands round looking and nobody knows why.

There’s one more thing that’s easily forgotten. Who did you tell the users their words would be given to? Go and ask. That isn’t for whoever writes the code to decide alone.

### Finding the indicator isn’t driving

The adapters are written, you change one word and it runs. It’s very easy to think that you’ve now changed the model.

You’ve only just begun. The two have different temperaments. With the same instructions one goes on and on and the other says too little. The JSON that was always tidy now has “Of course!” in front of it. They use the tools in another order. The price, the speed and how much they can read at once are different as well.

So get out your own set of questions and give them the whole exam again, and you’ll most likely have to change a few sentences in the instructions too. When it’s passed, let a small number of people use it first.

This layer makes changing **easy**. It doesn’t make it **harmless**.

### Write it yourself, or take one that’s there?

There are ready-made ones. LiteLLM, Vercel’s AI SDK and Bedrock’s Converse all do this layer. If you’ve written a small one yourself, you’ll know what they’re so busy with. Even if you use one of those, your own little shape’s worth keeping. If you want to replace it some day, that’ll be one place to change, too.

If you only use one provider and mean to stay with it, you needn’t write any of this yet. Put all your calls in one file, and that’s good enough.

By the time I gave the hire car back, I was driving it beautifully, indicator on the left, wipers on the right. At the airport back home I got into my own car, wanted to turn out of the car park and put the indicator on. The wipers started.

## Topic · Change the model provider without touching the rest

### Before we start

1. In how many places does your code use one provider's own way of writing things?
2. Why might you want to change? Give two reasons.

### Starting code

Have me make a new folder called agent-providers, or another name if there is one already, open it in VS Code and create two files.

vendors.mjs:

```js
// Two made-up providers. The shapes are invented, the differences are the kind you really meet. No cost.
export async function callA({ system, messages, max_tokens }) {
  if (!max_tokens) throw Object.assign(new Error('max_tokens is required'), { status: 400 });
  return {
    content: [{ type: 'text', text: 'There are 3 places left on Sunday.' }],
    stop_reason: 'end_turn',
    usage: { input_tokens: 30, output_tokens: 12 },
  };
}

export async function callB({ instructions, input }) {
  if (process.env.B_BUSY) throw Object.assign(new Error('slow down'), { status: 429 });
  return {
    output: [{ content: [{ type: 'output_text', text: 'Sunday still has 3 places.' }] }],
    status: 'completed',
    usage: { prompt: 28, completion: 11 },
  };
}
```

app.mjs:

```js
import { callA } from './vendors.mjs';

const reply = await callA({
  system: 'You help at a tutoring centre',
  messages: [{ role: 'user', content: 'Is there a place on Sunday?' }],
  max_tokens: 200,
});
console.log(reply.content[0].text);
console.log('Wrote', reply.usage.output_tokens);
```

Run it with: `node app.mjs`

### Quick checks

1. (Step 2) What's enough to have in a shape of your own?
2. (Step 4) For which errors is it worth trying the other provider, and for which isn't it?
3. (Step 5) The code runs. Is that the end of changing the model?

### Goals

- Shut the differences between providers into one layer, so the rest of the code knows only a shape of my own.
- Say what that layer can't look after.

### Leave out

Choosing a model automatically, adapters for streaming and tools, and running open models myself.

### References

<https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html>
<https://docs.litellm.ai/>
<https://ai-sdk.dev/docs/introduction>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Compare `callA` and `callB` and list the differences | At least five: the instructions, the question, the limit, where the answer is, what the usage is called |
| 2 | Decide on a shape of my own and write an adapter for each provider | Both hand back `{ text, finished, usage: { input, output } }` |
| 3 | `app.mjs` only knows `ask()`, and an environment variable chooses the provider | `PROVIDER=b node app.mjs` uses the other one, and not a word in app.mjs was changed |
| 4 | Turn errors into a few kinds of my own as well, and only try the other one for “busy” | `PROVIDER=b B_BUSY=1 node app.mjs` used A instead and left a line about it. With a wrong argument it doesn't change over and says so |
| 5 | Write down what this layer can't look after, and what has to be done before changing | At least three things, and one of them is testing again with my own questions |

### Tutor notes and answer key (for the AI only)

**Step 1**

It's the same job with other names in other places, a bit like power points in different countries. At the moment app.mjs is full of A's names, and changing the provider means changing all of them. Hints: See first what's handed in. Then see how many layers have to be unwrapped to get at the answer. And the two names for the usage?

Ask before moving on: There are twenty files like app.mjs. In how many places do you have to change something?

Listen for: Twenty files with several places each, and one's easily missed.

**Step 2**

Make an adapter for the plug, with the differences on both sides shut up in it. Only put into the shape what's really used: the text, whether it finished, and how much was used. More can be added when it's needed. Hints: Decide on one for what's handed in as well: `{ system, question, limit }`. For A: `text: reply.content[0].text` and `finished: reply.stop_reason === 'end_turn'`. Write one for B in the same way, with its own names. In real answers the first block isn't always text, so look for it by its type.

Ask before moving on: B has no argument for limit. Is it all right to ignore it quietly?

Listen for: No. The answers may get very long and cost more. At least leave a line as a warning, or write down that this provider doesn't support it.

**Step 3**

Which provider it is belongs in the settings and not in the code. No other file may touch vendors.mjs directly, they can only use ask(). Hints: Make ask.mjs with a table in it, `{ a: askA, b: askB }`. `process.env.PROVIDER ?? 'a'`. If the name isn't in the table, give an error straight away that says which ones there are.

Ask before moving on: Where could you add one line that notes for every call which provider it was and how many tokens?

Listen for: In ask(). Every call comes through there, and that's another good thing about this layer.

**Step 4**

Each has its own errors as well. Turn them into a few kinds of your own, and they're easier to deal with outside. If they're busy or time out, another may do better. If I got it wrong myself, it's the same with anybody. Leave a record when it changes over, or the bill and the answers change and nobody knows why. Hints: Call 429 and 5xx busy and 400 mine. Only try the other one for busy, and only once. To try busy, write both variables together: A is the usual one, and if B isn't chosen, you never find it busy. To try 400, pass 0 as A's limit for a moment.

Ask before moving on: You promised to give the users' details only to A. It's busy. May you change to B?

Listen for: No. See first what users were promised and where the data may go.

**Step 5**

That the plug fits doesn't mean the machine runs just as well. With the same prompt, the two may answer differently. Tools, lengths, prices and where the data is kept are different as well. Hints: Will the results of sorting messages change? Is the JSON still reliable? Who decides whether it may be changed?

Ask before moving on: Would you write this layer yourself or use a ready-made one?

Listen for: With one or two providers, a few dozen lines are enough. For many, look at the ready-made ones: LiteLLM, Vercel's AI SDK or Bedrock's Converse. They do the same sort of thing, and any of them will do.

Quick checks: 1. The text, whether it finished, and the usage. 2. For busy and a timeout it's worth it. For a mistake of my own it isn't. 3. No, my own questions have to be run again.

Watch for rules of the business inside the adapters, written once for each provider and different after a while, for connecting five providers from the start because “we might change some day”, and for trying the two in turn without end when they're busy, so the calls pile up.

### Explain it back

This layer makes it easy to change the model. So why shouldn't you change it often just because it's easy? And how do you avoid being tied to one model provider?

For the AI only: Every time, the answers change, and everything has to be tested again and let out to users slowly. The rest of my code calls one function with one simple shape. Each provider has a small adapter, and I rerun my tests before switching.

### Next

Where personal details mustn't go
