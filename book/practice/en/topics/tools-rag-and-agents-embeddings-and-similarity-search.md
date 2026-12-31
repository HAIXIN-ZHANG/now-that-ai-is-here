---
name: Embeddings and similarity search
line: Not one word in common, and it still finds it.
need: Know arrays and `sort`
time: 45 min
out: A small search that goes by meaning
paid: ai
checked: 2026-12-30
---
## Explanation

There’s a list of common questions pinned in the parents’ group chat, thirty of them. Somebody asks what they need to bring. You press Ctrl + F and look for “bring”. Nothing. You try “need”. Nothing. It’s probably not in there, you say, better wait for the teacher.

Number seven says: Pencils and rulers are not provided.

A computer looks for words, and neither “bring” nor “need” is anywhere in that sentence. A person sees at once that it’s the same thing, because people look for the meaning.

### Give the meaning an address

A computer can’t compare meanings, but it’s very good at comparing numbers. So the trick is to turn a sentence into a few numbers, in such a way that sentences with similar meanings get similar numbers. The row of numbers you end up with is called an embedding, or a vector.

Let’s make up the smallest one we can. Each sentence gets just two numbers. The first is how much it has to do with time, and the second how much with things:

| Sentence | Time, then things |
|---|---|
| We start at 9 on Saturday | 0.9 and 0.1 |
| Pencils and rulers are not provided | 0.1 and 0.8 |
| What do we need to bring? | 0.1 and 0.6 |

Take a sheet of paper, with time going across and things going up, and mark the three. The last two are next to each other, and the first’s away at the other end. They don’t share a word, and they live in the same street.

Real embeddings are worked out by a model, so nobody has to sit there giving marks. There are a lot more numbers, too. Looked up on 30 December 2026, OpenAI’s two models give 1,536 and 3,072 by default, and most of Voyage’s give 1,024. These numbers have no names. Nobody can tell you what number 500 stands for. Only together do they make an address.

### Compare the direction, not the length

How do you work out how alike two rows of numbers are? From the bottom left corner of the paper, draw an arrow to each point. The closer two arrows are in direction, the closer the meaning. The usual way to work it out is called cosine similarity. Multiply the numbers that go together, add those up, and divide by the lengths of the two arrows.

Do it by hand once, with `[3, 4]` and `[6, 8]`:

1. Multiply and add: 3 × 6 + 4 × 8 = 50.
2. The length of the first: 3 × 3 + 4 × 4 = 25, and the square root is 5. The second works out as 10 in the same way.
3. 50 ÷ (5 × 10) = 1.

You get 1, which means exactly the same direction, although the second’s twice as long. If you didn’t divide and just went by the 50, big numbers would always have the edge. It’d be a case of whoever shouts loudest.

Now a few other arrows, and then back to the table. This one only does two numbers, which is just enough here:

```js
const like = (a, b) => (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b));

console.log('same direction', like([3, 4], [6, 8]).toFixed(2));
console.log('right angle', like([3, 4], [4, -3]).toFixed(2));

const ask = [0.1, 0.6]; // What do we need to bring?
console.log('pencils and rulers', like(ask, [0.1, 0.8]).toFixed(2));
console.log('start at 9', like(ask, [0.9, 0.1]).toFixed(2));
```

It prints:

```text
same direction 1.00
right angle 0.00
pencils and rulers 1.00
start at 9 0.27
```

`Math.hypot` is step two from above, square them, add them and take the root. A right angle gives 0, meaning that the two have nothing to do with each other.

The pencils and rulers show 1.00. It’s really 0.999, which doesn’t fit into two decimals. It only comes out so nicely because someone made the numbers up. Real scores are squeezed closer together, and each model squeezes them in a different place. You can’t compare a 0.6 from one with a 0.6 from another.

### Finding things is just making a queue

Once you’ve got scores, all that’s left of searching is the legwork. Take the arrow of the question, compare it with every entry, line them up from high to low and take the first few.

Only it never says “nothing”. Ask it what the teacher’s name is, which none of the thirty mentions, and it gives you a first place all the same:

```js continues
const name = [0.5, 0.5]; // What is the teacher called? (not much to do with either)
const list = [
  ['Start at 9', [0.9, 0.1]],
  ['Pencils and rulers', [0.1, 0.8]],
].map(([text, vector]) => [text, like(name, vector).toFixed(2)]);

for (const [text, score] of list.sort((a, b) => b[1] - a[1])) console.log(score, text);
```

It prints:

```text
0.79 Pencils and rulers
0.78 Start at 9
```

0.79 doesn’t look bad. But nobody’s going to tell you that the teacher’s called Pencils and Rulers.

First place means that out of these few, this one’s the most like it. Whether it’s like it enough to be any use, it doesn’t say. So either a person has a look at what was found, or you tell the model plainly: if the answer isn’t in here, say it isn’t. You can also draw a line and drop anything below it. Where to draw it you have to try out with your own questions. Copying someone else’s number won’t work.

### Opposites may well live next door

“Dogs are allowed in the building” and “Dogs are not allowed in the building” are about the same thing, with one small word between them. Their vectors are often very close, because what an embedding mostly notes is what you’re talking about, and much less which side you’re on.

Names, numbers and dates are weak spots too. Look for “room 106” and it may very helpfully give you 204. There, plain old searching by word does better. Each way’s blind in its own fashion, and so people took to using them together.

### What you work out beforehand and what you don’t

Working out an embedding is a call to a model as well. It takes time and costs a little. Luckily the entries don’t change very often.

Work out all thirty once and store them. When a question comes in, you only work out that one, and compare it with the thirty you’ve stored. If you change number seven, work out number seven again.

The entries and the questions have to be done by the same model. Two models draw two different maps, and what’s High Street on one may be a river on the other. So if you ever change models, all the stored ones have to be done again, every last one.

For a few hundred or a few thousand, keep them in an array and compare them one by one. The computer doesn’t mind. Only when there are more than that is it time for a database that can store vectors and find them quickly.

## Topic · Embeddings and similarity search

### Before we start

1. Have you ever pressed Ctrl + F, found nothing, and then seen that it was only worded differently?
2. Have you sorted an array before?

### Cost first

Once I've answered “Before we start”, tell me the points below and then begin step 1. Before the real call in the last step, say how many calls it could take at most and roughly what they'd cost. Wait until I tell you myself that I understand and that I'm paying for it.

- **Everything before the last step uses fake answers and costs nothing.** Only the last step really calls an AI, and I can skip it.
- A real call goes through the API. That's charged by use, separately from a monthly Claude or ChatGPT plan, and I pay whatever it costs.
- The account, the limit and auto top-up were set up in “Your first call, with the key on the back end”. If I haven't done that one and want to do the last step, send me there first.
- If that was Claude, take note: Anthropic has no embedding model of its own, so the last step needs another provider. That means another account and another key, with its own costs, limit and clean-up. If I don't want that, only talk the last step through.
- Use the cheapest current model, which is plenty for practice. Look up its name and price on the official pricing page when we get there. Don't quote them from memory.
- If I don't want to spend anything, stop at the fake answers and only talk the last step through. That still counts as finishing.

While we're working:

- Before any loop, retry or batch of calls, estimate how many calls it will make. The official packages try again by themselves after a failure, so count those too.
- Never ask for my card number or my key. If I paste a key by accident, have me revoke it on the website at once and make a new one.

### Starting code

Have me make a new folder called ai-embed, or another name if there is one already, open it in VS Code and create data.mjs. The three numbers were written by hand. In order, they say how much a sentence has to do with sessions, money and cars:

```js
export const docs = [
  { text: 'Cancel within 6 hours of the start and half is refunded', vector: [0.3, 0.9, 0] },
  { text: 'Two parking spaces at the front door', vector: [0, 0.1, 0.95] },
  { text: 'Extra session on Sunday afternoon', vector: [0.95, 0.1, 0] },
  { text: 'Pick up marked worksheets a week later', vector: [0.6, 0, 0.1] },
];
export const questions = [
  { text: 'Can I get my money back?', vector: [0.2, 0.95, 0] },
  { text: 'Is it easy to come by car?', vector: [0.1, 0, 0.9] },
  { text: 'How old is the owner?', vector: [0.3, 0.3, 0.3] },
];
```

### Quick checks

1. (Step 1) Why does searching by word not find the one about the refund?
2. (Step 3) Does the entry with the highest score always have the answer?
3. (Step 5) You change to another embedding model. Can you still use the vectors you stored?

### Goals

- Explain in my own words what an embedding is, and work out how alike two vectors are.
- Know that similarity search always gives some result, even when the answer isn't there.

### Leave out

The mathematics behind vectors, algorithms for approximate search, and how to install a vector database, which comes in “Keep the vectors in Postgres”.

### References

<https://developers.openai.com/api/docs/guides/embeddings>
<https://platform.claude.com/docs/en/build-with-claude/embeddings>
<https://github.com/pgvector/pgvector>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look for “money” with `includes`, then see which entry a person would choose | Searching by word finds nothing, and I can say what makes a person choose the refund |
| 2 | Write `similarity(a, b)`, which works out how close two vectors are in direction | One compared with itself is about 1. The first question against the refund is above 0.95 |
| 3 | Write `search(question)`, which sorts by score from high to low and takes the first two | The first place is right for the first two questions. The third gets a result as well, and I can say why not to believe it |
| 4 | Think through how a real system stores this, what's worked out beforehand and what each time | I can say how many have to be worked out for one new entry and for one new question |
| 5 | Optional, costs a little. Change to real embeddings and try three questions of my own | I can say how many numbers a real vector has and what each of the three questions found |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop any program that's still running.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older or borrowed keys stay, because another program may be using them.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.
- If I opened an account with another provider for the last step, go through its key, usage and payment settings in the same way.

### Tutor notes and answer key (for the AI only)

**Step 1**

Searching by word needs the same word. People go by meaning. An embedding turns a piece of text into a row of numbers, and texts with similar meanings get similar numbers. That row is called a vector. Hints: `docs.filter(doc => doc.text.includes('money'))`. Which one has to do with getting money back? Look at its three numbers. Which is the biggest?

Ask before moving on: These three numbers were written by a person. In a real one, does each number have a name too?

Listen for: No. A model learned them, often a few hundred to a few thousand, and a single one doesn't mean anything you could name.

**Step 2**

Think of a vector as an arrow. The closer two arrows are in direction, the more alike the meaning. The way to work it out is called cosine similarity: multiply the numbers that go together, add them up and divide by the lengths of the two arrows. Show me the formula first. I needn't learn it by heart. Hints: Write dot first: `a.reduce((sum, value, i) => sum + value * b[i], 0)`. The length is `Math.sqrt(dot(a, a))`. Divide the sum by the two lengths multiplied.

Ask before moving on: Why divide by the lengths?

Listen for: So only the direction is compared, and big numbers don't get an advantage.

**Step 3**

Finding the most similar means comparing them all and making a queue. It always gives a first place. The most similar may still not be similar at all. Hints: `docs.map(doc => ({ ...doc, score: similarity(question.vector, doc.vector) }))`. Then `sort((a, b) => b.score - a.score)`. Then `slice(0, 2)`, printing the score as well.

Ask before moving on: The first place for the third question has a score above 0.7. Can you answer with it?

Listen for: No, it doesn't say anything about anyone's age. Scores can't be compared between models either. I have to judge with my own questions.

**Step 4**

The entries rarely change, so work them out beforehand and store them. Questions are different every time, so work each out as it comes. With few entries, comparing them one by one like this is fine. With more, put them in a database that can store vectors. Postgres with pgvector is common, and there are special ones such as Qdrant. They all solve the same problem. Hints: For a hundred entries, how many have to be worked out at the start? How many more for one question? And if one entry changes?

Ask before moving on: You use Postgres already. Do you need a special vector database straight away?

Listen for: Not yet. That's one thing fewer to look after. See about it when it gets slow or there's a lot more.

**Step 5**

A real embedding is an API call too. Text goes in and a row of numbers comes out. It's much cheaper than writing an answer, but it does cost money. Questions and entries have to be done by the same model. Numbers from different models can't be mixed. Hints: See on the official page which one is recommended now. Anthropic has none of its own, and its page points to another provider. Send the four entries in one call. Print `vector.length` and not the whole row.

The key doesn't go into the code and needn't be copied. Use the .env in the folder from “Your first call”. If the two folders sit side by side, run `node --env-file=../ai-first-call/.env your-file.mjs`. If it's somewhere else or has another name, run pwd in that folder first, then `node --env-file="the/path/it/printed/.env" your-file.mjs`. The official package has to be installed in this folder as well. If I deleted the key last time, I go back to step 2 of that topic and make a new one.

If I opened an account with another provider, its key goes into the same .env on a line of its own, with the variable name from that provider's official page.

Ask before moving on: You'd like to change to a newer embedding model. What do you have to do?

Listen for: Work out all the entries again, then compare with the same set of questions.

Quick checks: 1. The word “money” isn't in that sentence. 2. No, it's only the most similar of these few. 3. No, all of them have to be done again.

Watch for sorting the wrong way round, so the least similar comes first, for using one model for the entries and another for the questions, and for taking similar to mean correct. “Full refund” and “no refund” mean the opposite, and their vectors may be very close.

### Explain it back

How do you explain “searching by meaning” to someone who isn't technical? And what is an embedding?

For the AI only: For example, every piece of text has a place on a big map, and similar meanings live close together. It's a list of numbers that represents the meaning of a text. Texts with similar meanings end up close together.

### Next

Get text out of a PDF
