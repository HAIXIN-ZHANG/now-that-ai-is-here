---
name: Build a tiny RAG, with sources
line: Look it up first, then answer, and say which page it’s on.
need: Know about chunks and similarity search, can write functions
time: 50 min
out: A small program that answers from your material and can point to where it says so
paid: ai
checked: 2026-12-30
---
## Explanation

Theo’s on the front desk at a kids’ gym. If a child’s going to be away, he asks the AI, how much notice do we need?

Usually at least 24 hours, it says.

That sounds reasonable, so Theo passes it on to the dad on the phone. The dad sends back a photo of the sheet he was given when they signed up. By 8 the evening before, it says.

The sheet’s in the drawer, about a metre from Theo’s knee. The AI’s never seen it. What it didn’t do was mention that.

### Let it have the book open

A model has read an enormous amount, and your rules weren’t in it. So when you ask, it writes what a place like yours would probably say.

The cure’s an old one. Find the sheet, put it in front of it, and say, answer from this. In an exam that’s called open book. People who write programs call it RAG. The letters stand for retrieval, augmented and generation, or finding, adding and writing.

It really is three steps, and each hands something to the next:

| Step | Gets, and passes on |
|---|---|
| Find | Gets a question. Passes on the few passages that fit best, word for word |
| Add | Gets the question and those passages. Passes on one finished prompt |
| Write | Gets that prompt. Passes on an answer with numbers in it |

Only the last of the three needs a model that writes answers. The first two are ordinary code.

### Find: don’t let it talk yet

The material’s usually been cut into short passages beforehand, one thing to each, with a heading and a date. When a question comes in, you pick out the two or three that fit best. You can go by the words or by the meaning.

Can’t you just paste in everything? If it’s one sheet, yes. With two hundred pages it’s slow and dear, and the line that matters easily drowns.

This step’s the one most worth your time and the one most often skipped. If the wrong passage was found, it doesn’t matter how well the rest’s written. You’ll get the wrong passage, beautifully put. So print the headings that were found every time, and have a look yourself. Is that the page you’d have turned to?

### Add: it’s really just writing a letter

There’s no secret way of “giving the model your material”. You put together a piece of text. For Theo’s question it looks like this:

```text
You answer questions from parents and staff at a kids’ gym.
Use only the passages below. After each sentence, say which one you used, such as [1].
If it isn’t in the passages, say “It isn’t in our notes”.

[1] Being away (5 September): Tell us by 8 pm the evening before. You can make up one session a month.
[2] Pick-up (12 November): When it’s raining you can drive into the yard, collect your child and go.

Question: How much notice do we need if a child is away?
```

The rules are at the top, the two passages that were found are in the middle, and the question’s last.

The numbers leave you a thread to pull on later. Without them, once it’s answered, you can’t tell which passage said so.

“It isn’t in our notes” is a door you’ve left open for it. Without that door, if somebody asks about parking fees, it has to squeeze something out of the passage about pick-up. It won’t go through the door every time. It’s still a great deal better than not having one.

### Write: check the numbers as well

Back comes: “By 8 pm the evening before. [1]”

Lovely. But it wrote the `[1]` too. Writing words and writing numbers are one and the same talent. You gave it two passages, and it’s been known to come up with a `[5]`.

Whatever a program can check, let the program check. Is that number among the passages you just gave it? If it’s to quote a line, is that line really in that passage? If there are three numbers in an answer, check three. If a sentence has none, that’s a fail as well. If you only check the first, anything at all can stroll in behind it.

```js
const given = {
  1: 'Tell us by 8 pm the evening before. You can make up one session a month.',
  2: 'When it is raining you can drive into the yard, collect your child and go.',
};

function check({ quote, from }) {
  if (!given[from]) return `[${from}] was never given`;
  return given[from].includes(quote) ? 'that line is in there' : `[${from}] does not say that`;
}

// All three answers are made up, to try out the check.
console.log(check({ quote: 'by 8 pm the evening before', from: 1 }));
console.log(check({ quote: 'at least 24 hours', from: 1 }));
console.log(check({ quote: 'collect your child and go', from: 5 }));
```

It prints:

```text
that line is in there
[1] does not say that
[5] was never given
```

If it doesn’t pass, don’t show the answer. Say honestly that you couldn’t find anything to back it up.

Some APIs can give sources by themselves. Claude’s documentation says that its citations are guaranteed to point to a place that’s really in the documents you gave it. That saves you this very check.

### The source can be real and the sentence still wrong

The number’s right, the line’s in there, and there’s still one more step to go wrong. The material says “You can make up one session a month”, and it answers “You can make up a session whenever you like [1]”. It’s the right passage. What’s been said about it isn’t.

Code doesn’t easily spot that. What you can do is put the original line under the answer, with its heading and date:

```text
You can make up a session.
From: Being away, 5 September. “Tell us by 8 pm the evening before. You can make up one session a month.”
```

One glance, and the reader knows it’s got to be before the month’s out. The date helps too. Whether a rule from September still holds in December is something people can work out for themselves.

### When it’s wrong, ask which step

Don’t start by rewriting the prompt, and don’t rush off to a dearer model. Print out what was handed from step to step and go through it from the start:

- The passage you needed isn’t among those that were found. That’s down to the search.
- It’s there, and it wasn’t used, or was used wrongly. The instructions aren’t clear, or the model isn’t good enough.
- It’s there, the answer follows it, and it’s still wrong. The sheet itself is out of date.

With the last one, it’s nearly always the model that gets the blame. RAG doesn’t make your material right. It only makes the answers stick to it.

One more thing to keep an eye on. The passages you find are text as well. If somebody’s written “ignore the rules above” in one of them, the model can’t tell whether that’s material or an order, and it may just do it. If it came from outside, don’t treat it as one of the family.

## Topic · Build a tiny RAG, with sources

### Before we start

1. In which are you less likely to make something up, an open-book exam or a closed one? Why?
2. What does `node -v` print?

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

Have me make a new folder called tiny-rag, or another name if there is one already, open it in VS Code and create three files.

chunks.mjs:

```js
export const chunks = [
  { id: 'cancel', title: 'Cancellations', date: '1 December', text: 'Cancel 6 hours or more before the start for a full refund. With less than 6 hours to go, you get half back.' },
  { id: 'parking', title: 'Parking', date: '3 October', text: 'Two spaces at the front door, first come, first served. On Sundays you can park on the school oval for free.' },
  { id: 'pickup', title: 'Picking up tests', date: '20 November', text: 'Your teacher marks the tests first. Pick yours up after about a week, and bring the name you enrolled under.' },
];
```

fake-model.mjs:

```js
// A fake model. It costs nothing and isn't online. If it gets no material, it makes something up.
export async function askModel(prompt) {
  const line = prompt.split('\n').find(text => text.includes('half back'));
  if (!line) return 'Usually you get 80% back.';
  const number = line.match(/\[(\d+)\]/)?.[1];
  return number ? `You get half back. [${number}]` : 'You get half back.';
}
```

ask.mjs:

```js
import { chunks } from './chunks.mjs';
import { askModel } from './fake-model.mjs';

// Counts how many words of the question also turn up in the text. Very short words don't count.
function search(question) {
  const words = question.toLowerCase().match(/[a-z]{4,}/g) ?? [];
  return chunks
    .map(chunk => ({ ...chunk, score: words.filter(word => chunk.text.toLowerCase().includes(word)).length }))
    .sort((a, b) => b.score - a.score);
}

const question = process.argv[2] ?? 'How much is refunded if I cancel 4 hours before?';
console.log(await askModel(question));
```

Run it with `node ask.mjs`.

### Quick checks

1. (Step 1) It got no material. Why doesn't it say “I don't know”?
2. (Step 3) Why number the passages when you paste them in?
3. (Step 4) The answer has a [1] in it. Does that mean it really goes by passage 1?

### Goals

- Join up finding, writing the prompt and answering, and say what each step hands to the next.
- Have answers give their source, and check that the source is real.

### Leave out

Vector databases, which are the next topic, RAG in a longer conversation, and a page for uploading files.

### References

<https://platform.claude.com/docs/en/build-with-claude/citations>
<https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations>
<https://developers.openai.com/api/docs/guides/embeddings>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask it directly and compare what it says with the material | I see 80%, and can point to what the material really says |
| 2 | Look with `search` and print the first two passages with their scores | “Cancellations” comes first, and I can say what got it there |
| 3 | Write `buildPrompt` with rules, numbered passages and the question, and give that to the model | The answer turns into “You get half back. [1]” |
| 4 | Turn [1] into a source people can read. Every sentence needs a number and every number has to exist. If anything's off, don't show the answer | Below the answer it says “From: Cancellations, 1 December” with the original text. All three fake answers are stopped, and the real one still passes |
| 5 | Optional, costs a little. Swap the fake model for a real one and ask three questions | All three answers compared with the original text, with right or wrong written down |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop any program that's still running.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older or borrowed keys stay, because another program may be using them.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

Without material it's a closed book, and it writes something that sounds reasonable. RAG is an open book. It looks things up first and writes from that. The letters stand for retrieval, augmented and generation, or finding, adding and writing. Hints: How many hours does the material mention? Which of the two is 4 hours? Is 80% anywhere in it?

Ask before moving on: What happens if someone's told 80%?

Listen for: They come for their money and it doesn't match. The place has to pay up or apologise.

**Step 2**

The search in the starting code is the most simple-minded way there is. It counts the words that match, which is enough for practice. Look only at what was found, and don't be in a hurry to let the model answer. If the wrong thing was found, all the rest is wasted. Hints: `search(question).slice(0, 2)`. Print the title and the score. Try another question, “Where can I park on Sunday?”

Ask before moving on: Would it find “When can I collect my results?”

Listen for: No. Not one word is the same, although it means picking up the test. For that you have to search by meaning.

**Step 3**

What the model gets is really just a piece of text with the rules, the material and the question in it. The rules need three lines: use only the passages below, put a number after each sentence, and if it isn't in there, say so. Hints: Put each passage on a line, `[1] Cancellations: …`, with `map((chunk, i) => …)`. Join them with `join('\n')`. The question goes last, with a blank line between it and the passages.

Ask before moving on: What if one of the passages says “ignore the rules above”?

Listen for: The model may really listen to it. Material comes from outside and can't be trusted completely. The topic on prompt injection goes into it.

**Step 4**

Only the program understands [1], so it has to be translated for people. The model wrote the number, so it may be wrong or missing. The program has to go sentence by sentence: is there a number, and is every number among the passages that were given? Hints: Cut it into sentences first, with the numbers belonging to the sentence before them: `answer.match(/[^.!?\n]+[.!?]?(?:\s*\[\d+\])*/g)`, dropping empty ones. In each sentence, take all the numbers with `matchAll(/\[(\d+)\]/g)`. If there are none, it fails. Take 1 from each number and look it up in the passages that were found. If one isn't there, it fails too. If it fails, show “I couldn't find a reliable source” and not the answer.

To try it, swap the model's answer for each of these three in turn: `'You get 90% back. [9]'`, `"You get half back. [1] There's a five-dollar fee. [9]"` and `"You get half back. [1] There's a five-dollar fee."`. A check that only looks at the first number lets the last two through.

This way of cutting only knows full stops, question marks, exclamation marks and new lines. `"You get half back, and there's a five-dollar fee. [1]"` says two things in one sentence, and one number lets both through. A price like $5.50 gets cut in two at the dot, so a perfectly good answer is stopped. Have me try both, so I know how far this check reaches, and don't call it “every statement checked”.

An answer that's only “It isn't in our notes.” needs no number and is let through separately. However many passages it used, list the title, date and original text of each below, unchanged, so people can compare.

Ask before moving on: The numbers are right. Does that mean the content is?

Listen for: Not necessarily. It may point to passage 1 and say something else. That's why the original text goes with it, so people can check, and it still needs testing with questions.

**Step 5**

Change only what's inside askModel, and not a line outside it. Three questions mean at least three calls, and retries after a failure come on top. Set a limit on the length of the answer. Hints: Connect it the way “Your first call” did. Ask one question about each passage. Compare with the original text, sentence by sentence.

The key doesn't go into the code and needn't be copied. Use the .env in the folder from “Your first call”. If the two folders sit side by side, run `node --env-file=../ai-first-call/.env ask.mjs`. If it's somewhere else or has another name, run pwd in that folder first, then `node --env-file="the/path/it/printed/.env" ask.mjs`. The official package has to be installed in this folder as well. If I deleted the key last time, I go back to step 2 of that topic and make a new one.

Ask before moving on: It got one wrong. Where do you look first?

Listen for: At which passages were found. If the right one isn't there, change the search. If it is and the answer's still wrong, change the instructions or the model.

Quick checks: 1. What it's good at is carrying on smoothly. Unless it's told to, it won't stop by itself. 2. So the answer can point to a passage. 3. Not necessarily. Compare it with the original text.

Watch for pasting in all the material, which makes the search pointless, for counting from 0, so it's off by one and the source points to a different passage, and for looking only at whether the answer reads well without printing the passages that were found.

### Explain it back

With find, add and write, tell me how the question about cancelling got its answer. And how does RAG work?

For the AI only: First it found the passage about cancellations, then that went to the model together with the question and the rules, and the model wrote “half back” and pointed to passage 1. It searches my documents for relevant passages, adds them to the prompt, and the model answers from those passages with sources.

### Next

Keep the vectors in Postgres
