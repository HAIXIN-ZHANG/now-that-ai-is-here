---
name: Your first call, with the key on the back end
line: Get your own code to ask an AI one question.
need: Know a little JavaScript, how to run Node.js and what `.gitignore` is for
time: 50 min
out: A small back end that answers questions, with a key the browser never sees
paid: ai
checked: 2026-12-30
---
## Explanation

You pay for Claude or ChatGPT every month, and the two of you get along fine. Today you’d like your own little web page to answer questions as well. You type in the example, run it, and one line comes back. No credit.

But they took the money on Tuesday.

### Chat is one account, the API’s another

The chat page and the phone app are finished products. You pay by the month, sit down and use them. The API’s a door for programs. Your code sends in some text, waits a bit and gets some text back, and you pay for what you use. The two are set up separately and billed separately. Some plans come with a little API credit each month. Whether yours does, and how much, is on your billing page.

Before your first call there has to be money in the account. OpenAI’s help page, looked up on 30 December 2026, says the least you can put in is US$5, that it expires after a year, and that it generally isn’t refunded. Numbers like these change without asking you, so look again before you pay.

More important than how much goes in is what makes it stop. Three things look very much alike:

| What it’s called | When you get to the number |
|---|---|
| Alert | You get an email. The spending goes on |
| Limit | Calls start to fail. It may take a little while, so you can go slightly over |
| Auto top-up | When the balance runs low, it charges your card by itself |

Leave auto top-up off for now. OpenAI has it switched on when you set up a way to pay, so you have to turn it off yourself. Claude’s monthly limit is set in its Console. With OpenAI, an ordinary alert won’t stop anything, and the hard limit is a separate setting. Its help page also says that calls may not stop the moment the balance is gone. You can go a little below zero, and that comes out of your next top-up.

### A key is a string that can spend your money

A program has no face and can’t type a password. It proves it’s you with a long string of characters, called an API key. Whoever has it can ask questions at your expense.

You usually see the whole of it only once, so put it somewhere good the moment it’s made. That’s a file called `.env`, one to a line, with no spaces around the equals sign:

```text
ANTHROPIC_API_KEY=the-long-string-goes-here
```

Put `.env` into `.gitignore` first, and only then put the key into `.env`. Do it the other way round, commit once in between because your fingers were quick, and it’s in Git’s history. You can delete the file later and it’ll still be there to find.

If a key does get out, first go to the website and revoke it, then make a new one. Deleting the message you posted it in comes later. Anyone who’s seen it has seen it.

### Some text goes out, some text comes back, with a receipt

Here’s what one call looks like, using Claude’s JavaScript package. It needs a key and it costs money, so it wasn’t run here. Just look at the shape:

```js not-run
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic(); // it reads ANTHROPIC_API_KEY by itself
const message = await client.messages.create({
  model: 'a-name-copied-from-the-official-models-page',
  max_tokens: 300,
  messages: [{ role: 'user', content: 'Explain a fraction in one sentence.' }],
});

for (const block of message.content) {
  if (block.type === 'text') console.log(block.text);
}
console.log(message.usage.input_tokens, message.usage.output_tokens);
```

Three things go out: which model you want, how long the answer may be, and what you said. The `content` that comes back is a row of blocks, because there may be more in it than the answer. Some models put a block of thinking first. So you pick out the `text` ones and print those. The last line’s the receipt, with how many tokens it read and how many it wrote.

OpenAI’s package looks much the same. It’s `client.responses.create`, the question goes in `input`, and the answer’s in `response.output_text`.

How do you turn a receipt into money? Reading and writing have different prices, usually given per million tokens. Let’s make up two that are easy to work with, $2 for reading and $10 for writing. This call read 31 and wrote 90:

```js
const readPrice = 2 / 1_000_000;
const writePrice = 10 / 1_000_000;
const once = 31 * readPrice + 90 * writePrice;

console.log('once: $' + once.toFixed(6));
console.log('5,000 times: $' + (once * 5000).toFixed(2));
```

It prints:

```text
once: $0.000962
5,000 times: $4.81
```

One go comes to less than a tenth of a cent, so there’s no need to be shy about trying things. What you want to be afraid of is a loop someone forgot to stop. It isn’t shy at all, and it doesn’t sleep.

### The browser’s someone else’s place

Your page wants to ask the model something. The easy way would be to make the call right there in the page’s code. But then the key has to travel with the page to everyone’s computer. They press F12 and there it is. Giving it another name or hiding it in a bundled file changes nothing. If the browser can read it, so can a person.

So a back end of your own has to stand in between. The page gives it the question, it takes the key and asks, and it sends the answer back. This one runs. The model’s a fake, and so is the key:

```js
import { createServer } from 'node:http';

const key = 'pretend-key-123';
async function askPretendModel(question, key) {
  return key ? 'Some equal parts of one whole.' : 'No key';
}

const server = createServer(async (request, response) => {
  if (request.url === '/') return response.end('<button>Ask</button>');
  response.end(await askPretendModel('What is a fraction?', key));
});
await new Promise(ready => server.listen(0, '127.0.0.1', ready));

const home = 'http://127.0.0.1:' + server.address().port;
const page = await (await fetch(home + '/')).text();
const answer = await (await fetch(home + '/ask')).text();
console.log('page:', page);
console.log('answer:', answer);
console.log('is the key in there?', (page + answer).includes(key));
server.close();
```

It prints:

```text
page: <button>Ask</button>
answer: Some equal parts of one whole.
is the key in there? false
```

The key was used, and it never took one step out of the back end.

That’s half the job. Nobody can steal the key now, but they can still come and knock as often as they like, and you pay for every knock. Before this goes on the internet it needs a sign-in, a limit on how many questions a person gets in a day, and a limit on how long a question can be. Otherwise someone will paste in a whole book and ask you for a summary.

### When it goes wrong, first find out which kind of wrong

- **401.** It doesn’t know you. Most likely the key wasn’t read, or a piece got lost in the copying. Print whether it was found, and never the key itself.
- **Something about credit or a limit.** The code isn’t broken. Look at your billing page.
- **Model not found.** The name’s misspelled, or that model has retired. Copy a new one from the official page.
- **The answer stops in mid-sentence.** It ran into `max_tokens`.

So now your page can answer. Ask it to name two kinds of fraction and it will. Then ask, “And the second one, what’s that for?” It’ll ask you, the second what?

## Topic · Your first call, with the key on the back end

### Before we start

1. What does `node --version` print?
2. Do you mostly use Claude or ChatGPT? Have you ever used an API?

### Cost first

Once I've answered “Before we start”, tell me the points below. Wait until I tell you myself that I understand and that I'm paying for it. Only then begin step 1.

- This topic calls an AI from code. **That goes through the API, which is billed separately from a monthly Claude or ChatGPT plan.** Some plans include a little API credit, so go by what my own billing page says.
- I have to add credit first. It's charged by use, and when it's gone calls fail until I add more. The smallest amount we found was US$5, which expires after a year and generally isn't refunded. Amounts change, so check the official page before I pay.
- **Auto top-up goes off first.** With it on, a low balance charges my card again by itself. OpenAI has it on by default when a payment method is set up, so I have to turn it off.
- Which provider? The one I already use. Either will do, and the ideas are the same.
- Use the cheapest current model, which is plenty for practice. Look up names and prices on the official pricing page when we get there. Don't quote them from memory.
- Whatever it costs is mine to pay. If I don't want to add credit, only explain, and let me practise the code with an answer written in advance.

While we're working:

- Before any loop, retry or batch of calls, estimate how many calls it will make.
- Never ask for my card number or my key. If I paste a key by accident, have me revoke it on the website at once and make a new one.

### Starting code

If I don't have a practice repository that suits, have me run this somewhere new:

```bash
mkdir ai-first-call &&
cd ai-first-call &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
npm init -y &&
npm pkg set type=module &&
printf ".env\nnode_modules/\n" > .gitignore &&
git add . &&
git commit -m "Start the project"
```

### Quick checks

1. You pay for Claude or ChatGPT every month. Can you use the API as much as you like?
2. Why mustn't code in the browser call the model directly?
3. What happens when the credit runs out?

### Goals

- Open an API account and keep the spending under control.
- Call a model once from the back end and read what it used.
- Explain why a key can't go in the front end.

### Leave out

Streaming, conversations over several turns, retries and frameworks.

### References

<https://platform.claude.com/docs/en/get-started>
<https://platform.claude.com/docs/en/about-claude/pricing>
<https://platform.claude.com/docs/en/api/rate-limits>
<https://developers.openai.com/api/docs/quickstart>
<https://developers.openai.com/api/docs/pricing>
<https://developers.openai.com/api/docs/guides/rate-limits>
<https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Pick a provider, open an API account, add the smallest amount and set a limit | I can say how much I added, whether auto top-up is off and at what amount it stops |
| 2 | Make a key and put it in `.env` | The key is in `.env`, and `git status` doesn't show that file |
| 3 | Write `ask.js`. Ask the model one thing and print the answer and the usage | The terminal shows an answer, and how many tokens went in and came out |
| 4 | Write a small back end. The page sends it the question and it asks the model | The answer shows in the browser, and the key is nowhere to be found under Network or Sources in the developer tools |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop the local back end.
- If I'm carrying on with these topics, I keep the key and note what it's called. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older ones stay, because another program may be using them.
- Look at the usage page and see what this came to. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

An API account and a chat account are two separate accounts. The limit gets set before any code is written. On some sites a “limit” is only an alert, so check that it really stops. Hints: Go in through the official getting started page, not through an ad. Find auto top-up on the billing page and leave it off for now. With Claude, set the monthly limit under spend limits. With OpenAI, switch on the hard limit, because the other kind only tells me.

Ask before moving on: There's a mistake in the code, and overnight a loop makes ten thousand calls. What happens?

Listen for: When the credit or the limit is used up, calls start to fail, though perhaps not at that exact moment, so it can go slightly over. What's spent doesn't come back. With auto top-up on, it goes on charging.

**Step 2**

A key is a password that can spend my money, and it's usually shown in full only once. It goes in .env and nowhere else, and .gitignore comes before the key. Hints: The starting code already put .env in .gitignore, so check that first. Claude's variable is called ANTHROPIC_API_KEY and OpenAI's is OPENAI_API_KEY. Write it as `NAME=value` with no spaces.

Ask before moving on: The key has gone into a group chat by accident. What's the very first thing to do?

Listen for: Revoke it on the website, then make a new one.

**Step 3**

My code sends some text, waits, and gets back text and a small receipt. The receipt is the usage, and both input and output cost money. Hints: Install the official package, `@anthropic-ai/sdk` or `openai`. Follow the smallest example on the official getting started page, with the cheapest current model. Run it with `node --env-file=.env ask.js`, which needs no other package.

Ask before moving on: Roughly what did this call cost, and how did you work it out?

Listen for: Input and output tokens each times their own price, then added together. Prices come from the official pricing page.

**Step 4**

The browser belongs to someone else, and whatever goes in there can be seen. The back end is my own place. The key stays there, and the page only ever talks to my own back end. Hints: Use Node's own node:http, with one address for the page and one that takes the question. Only the back end's code reads the key. Limit how long a question can be, because if someone sends a book, I pay for it.

Ask before moving on: With the key hidden on the back end, can nobody spend your money any more?

Listen for: They still can, by sending request after request to my back end. Before it goes online it needs a sign-in and a limit on how often.

Quick checks: 1. No, the API is billed separately. 2. Anyone who opens the page can see the key and spend my money with it. 3. Calls fail. With auto top-up on, the card gets charged again instead.

Watch for a 401, which usually means the key wasn't read or was copied wrongly, so print whether it was found and never the key itself. Watch for “not enough credit” being taken for broken code, when the billing page has the answer. And watch for a key in the front end, or in an environment variable that gets bundled into it. That one has to be revoked and replaced at once.

### Explain it back

Why can't the browser ask the model directly? And where do you keep your API key?

For the AI only: The key would be out in the open, anyone could spend my money with it, and there'd be nowhere to limit how often. It lives on the server in an environment variable. It never goes to the browser or into Git, and there's a spending limit in case it leaks.

### Next

Conversations and history
