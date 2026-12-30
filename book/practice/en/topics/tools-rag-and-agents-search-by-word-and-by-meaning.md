---
name: Search by word and by meaning, then sort again
line: An error code and “it won’t turn on” need two different kinds of looking.
need: Have built a tiny RAG, know similarity search
time: 50 min
out: A score sheet for four ways of searching, and a choice with a reason
checked: 2026-12-30
---
## Explanation

There are two people behind the counter at the hardware shop.

One goes strictly by the words. Ask for an M6 hex bolt and his hand’s on it before you’ve finished. Ask for the thing that holds a picture up without wrecking the wall, and he shakes his head. We don’t stock that.

The other one gets what you mean. For the picture she’s straight off to the stick-on hooks. But ask her for an M6 and she hands you an M8. Near enough, she says.

### Two ways of looking, two ways of going wrong

**Searching by word** looks for entries that have your words in them. For numbers, models, names and error codes, there’s nothing better. Say it another way and it comes back empty-handed. The shelf says “stick-on hooks”, you ask for “no drilling”, and not a word matches.

**Searching by meaning** first turns what you say into a row of numbers, and similar meanings get similar numbers. Say it however you like, it understands. But to it, M6 and M8 are two much-of-a-muchness things. They’re both bolts, aren’t they? With part numbers, near enough is precisely what isn’t good enough.

So it isn’t that one’s more modern than the other. It depends how your people ask.

### Send them both

Send both of them off, then. Each brings back a list, and you make the two into one.

How? You can’t just add up the scores. One says “three words matched”, and the other says “0.83 alike”. That’s like adding three kilos to eighty centimetres.

There’s a simple way that works well. Don’t look at the scores at all, only at the **places**. Whoever’s near the top gets a bit more, whoever’s further down gets a bit less, and you add up the two lists. Anything that’s high on both floats to the top by itself. It’s called RRF, reciprocal rank fusion:

```js
const byWord = ['M6 hex bolt', 'M6 flat screw', 'M6 nut'];
const byMeaning = ['M8 hex bolt', 'M6 hex bolt', 'hex key'];

const points = {};
for (const list of [byWord, byMeaning]) {
  list.forEach((name, i) => { points[name] = (points[name] ?? 0) + 1 / (60 + i + 1); });
}
for (const [name, score] of Object.entries(points).sort((a, b) => b[1] - a[1])) {
  console.log(name, score.toFixed(4));
}
```

It prints:

```text
M6 hex bolt 0.0325
M8 hex bolt 0.0164
M6 flat screw 0.0161
M6 nut 0.0159
hex key 0.0159
```

The one that was on both lists came first. Those on only one list are still there, and nothing’s been thrown away.

The 60 is just what people have got used to. It keeps first place from being miles ahead of second.

### Still not right? Have someone take a proper look at a few

That combined list’s still a rough pick. Both of them only ran an eye along the shelf. Nobody’s put what you said next to that particular item and thought about it.

You can add one more step. Take the first few, read each side by side with the question, give it a new score, and sort once more. That’s called reranking, and there are separate models that do only that.

It’s a lot more accurate, and a lot slower and dearer too. So it only looks at the few that made the rough pick. You can’t have the whole shop carried out for comparison.

And that means there’s one thing it can’t do. What the rough pick didn’t bring, it never sees. If the right one was in thirtieth place and you only show it the first five, then however carefully it sorts, it’s choosing the best-looking of five wrong ones.

Is it worth it? In 2024 Anthropic published an article on retrieval with measurements on its own material. Adding some context to each chunk and combining the two searches meant 49% fewer cases where the right thing wasn’t found. With reranking on top, it was 67% fewer. That’s their material and their method. What it comes to with yours, you’ll have to measure.

### One layer at a time, and measure every time

| Your material and questions | Try this first |
|---|---|
| All part numbers, models and clause numbers | By word is enough |
| Everyday language, asked every which way | By meaning |
| Some of each | Both lists combined |
| Combined, and the right one keeps coming third or fourth | Add reranking |

Before you start, collect a few dozen real questions and write down which entry each should find. Add a layer, measure, and see how many more are right, and also whether it’s broken any that used to be right. No layer comes free. It’s a bit slower, a bit dearer, and one more thing that can break.

And if it turns out that by word alone you get 98 out of 100, pack up and go home. Spend the time you’ve saved on finding out what the other two are.

By the way, Postgres can do a bit of both. It has full-text search built in, and with pgvector it can search by meaning as well, so you needn’t bring in anything new to start with. Only mind the language. Its own full-text search doesn’t split Chinese into words, for instance, so for that you’d need something extra.

## Topic · Search by word and by meaning, then sort again

### Before we start

1. Which sort of question goes wrong when you search by meaning? Take a guess.
2. Can you add up scores in an object?

### Starting code

Have me make a new folder called better-search, or another name if there is one already, open it in VS Code and create data.mjs. No AI is called. The places from searching by meaning and the scores from reading each entry are already filled in:

```js
export const docs = {
  a: 'Pick up marked worksheets a week later',
  b: 'Projector error E17: the lamp is too hot, switch off the power first',
  c: 'Projector error E71: the signal cable is loose',
  d: 'Cancel within 6 hours of the start and half is refunded',
  e: 'Two parking spaces at the front door',
};
// want is the right entry. meaning is the order from searching by meaning. read is the score after reading the first few one by one.
export const questions = [
  { text: 'How soon do I get my test back?', want: 'a', meaning: ['a', 'd', 'e'], read: { a: 9, d: 2, e: 0 } },
  { text: 'What do I do about E17?', want: 'b', meaning: ['c', 'b', 'a'], read: { b: 9, c: 3, a: 0 } },
  { text: "I can't come, do I get my money back?", want: 'd', meaning: ['d', 'a', 'e'], read: { d: 9, a: 1, e: 0 } },
  { text: 'Where can I leave my car?', want: 'e', meaning: ['e', 'd', 'a'], read: { e: 9, d: 0, a: 0 } },
  { text: 'Can I get my worksheets within 6 hours?', want: 'a', meaning: ['d', 'a', 'e'], read: { a: 8, d: 4, e: 0 } },
];
```

Then create search.mjs:

```js
import { docs, questions } from './data.mjs';

const wordsOf = text => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

// Searching by word: each word that's the same counts once. Entries with none are left out.
export function byWord(text) {
  const words = wordsOf(text);
  return Object.entries(docs)
    .map(([id, doc]) => [id, words.filter(word => wordsOf(doc).includes(word)).length])
    .filter(([, count]) => count > 0)
    .sort((x, y) => y[1] - x[1])
    .map(([id]) => id);
}

for (const question of questions) console.log(question.text, byWord(question.text));
```

Run it with `node search.mjs`.

### Quick checks

1. (Step 1) Why does searching by meaning mix up “E17” and “E71” so easily?
2. (Step 3) Can you add the scores of the two searches together?
3. (Step 4) Reading each one closely is so accurate. Why not do it for all the material?

### Goals

- Say what searching by word and by meaning are each good at, and make one list out of two.
- Decide by the score whether to add a step, and not by feel.

### Leave out

The BM25 formula, installing a search engine and training a ranking model.

### References

<https://www.anthropic.com/research/contextual-retrieval>
<https://www.postgresql.org/docs/current/textsearch-intro.html>
<https://github.com/pgvector/pgvector>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Work out for how many questions searching by word gets first place right | 1 of 5 questions, and I can say which kind it does best |
| 2 | Work out for how many questions searching by meaning gets first place right | 3 of 5 questions, and I can say why the other two went wrong |
| 3 | Combine the two lists by place | 4 of 5 questions. The one about `E17` has been saved |
| 4 | Take the first three of the combined list and sort them again by the scores in `read` | All 5 questions, and I can say what it cost |
| 5 | Write down which layers my own project would use, and what I go by | There's a choice, a score, a cost, and when I'd look at it again |

### Tutor notes and answer key (for the AI only)

**Step 1**

Get a ruler first: is first place right? All four ways get measured with the same one. Searching by word is very accurate for numbers, names and models, and finds nothing when it's said another way. Hints: Write `score(rank)`, where rank is a function that takes a question and returns a list of ids. It's right if `rank(question)[0] === question.want`. Give it `question => byWord(question.text)` first.

Ask before moving on: Why did “How soon do I get my test back?” find nothing at all?

Listen for: The entry says “worksheets” and the question says “test”. Not one word is the same.

**Step 2**

The order from searching by meaning is already there in meaning, so just use it. Codes don't have a meaning as such, and to it E17 and E71 are about the same. That's its weak spot. Hints: `score(question => question.meaning)`. Print the ones it got wrong. Look at which entry it put first.

Ask before moving on: Someone fixes E17 by the instructions for E71. What happens?

Listen for: They fiddle with the signal cable without switching the power off, and may burn themselves. This is one that mustn't go wrong.

**Step 3**

With two lists, whatever is near the top of both is more likely to be right. The two scores have different units and can't be added, so use only the places. In each list first place gets 1/61, second 1/62 and so on, and then add the two lists. It's called RRF. The 61 is the usual 60 plus 1. Show me how it's written first. Hints: `const points = {}`. Go through each of the two lists: `points[id] = (points[id] ?? 0) + 1 / (61 + index)`. Sort by points and take the ids.

Ask before moving on: One question is still wrong. Why didn't combining save it?

Listen for: “Can I get my worksheets within 6 hours?” looks like the rule on cancelling, both in its words and in its meaning, so it's near the top of both lists.

**Step 4**

What we did before was a rough pick, quick but only at a glance. Now the first three are put next to the question, read one by one and sorted again. That's called reranking. A separate model does the reading, and every entry takes time and money, so it only gets the few from the rough pick. What isn't in the rough pick, it can't save. Hints: Take the first three of the combined list. Sort by `question.read[id] ?? 0` from high to low. Measure the score again.

Ask before moving on: The right entry is in 20th place in the rough pick and you only read the first 3 closely. What happens?

Listen for: It's never seen. Either take more, or make the rough pick better first.

**Step 5**

Every layer means a bit more waiting, a bit more money and one more thing to look after. Five questions are only practice. For real, use a few dozen of my own and measure again. Hints: Are there numbers, models or names in your material? What kind does your search get wrong now? Which layer would cure exactly that?

Ask before moving on: Your search gets 49 of 50 right. Do you still add something?

Listen for: See first how much harm the one wrong answer does. Probably not.

Quick checks: 1. A code has no meaning to compare. They look alike and are about the same sort of thing. 2. No, the units are different. Combine them by place. 3. It's too slow and too dear.

Watch for changing one thing and checking one question, when all five should be measured together, for counting only the entries on both lists and losing those on just one, and for taking the 5 against 4 in this exercise as proof that adding a layer always helps.

### Explain it back

Why do people say “pick roughly first, then read closely”? And why combine keyword and vector search?

For the AI only: Close reading is accurate and slow, and a rough pick is fast and coarse. Cut the number down first and then be careful, and you get both. Keyword search is good at exact codes and names, and vector search is good at different wording. Together they miss less.

### Next

What to say when the answer isn't there
