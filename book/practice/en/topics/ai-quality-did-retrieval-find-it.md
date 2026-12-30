---
name: Did retrieval find it?
line: If the answer’s wrong, don’t blame the model yet. See which pages it was given.
need: Have built a tiny RAG, and know arrays
time: 45 min
out: A score sheet for your search that shows which kind of question drags it down
checked: 2026-12-30
---
## Explanation

It was an open-book exam, so you could take the book in. One boy wrote two full pages, well argued and beautifully neat, and got nought.

You were on the wrong page, the teacher told him. I asked about the Tudors. This is the Romans.

He checked. He’d copied every word correctly.

### Two stops, and the first comes first

An AI that answers from your material makes two stops. First it looks for a few passages, and then it writes from those.

When what it writes is wrong, the writer tends to get the blame. So people go and get a dearer model and fiddle with the prompt for a week. But the answer wasn’t on the pages it was handed. Nobody, however gifted, can get the Tudors out of a page on the Romans.

So look at the two apart. For the questions it got wrong, open them up and see which passages it had. If the answer’s in there, it’s the second stop. If it isn’t, it’s the first. That one look can save you the week.

### A very simple ruler

Write some questions, and for each one have a person settle beforehand which passage has the answer. Then let the search go and look, and see **whether that passage is among the first few**.

How many the first few are is called k. If you only look at the top 3, k is 3. Say there are twenty questions, and for sixteen of them the right passage is in the top three. That’s sixteen out of twenty, or 80 per cent. It’s called the hit rate.

Settle the answers first, and search afterwards. If you search first and then decide that this one would sort of do as well, you’re marking your own exam.

### How big should k be?

Take enough passages and you’re bound to fish up the right one. Here’s a made-up score sheet, for a pile of four hundred passages:

| How many you look at | Found |
|---|---|
| Top 1 | 11 of 20 questions |
| Top 3 | 16 of 20 |
| Top 5 | 17 of 20 |
| Top 20 | 19 of 20 |

Going from 1 to 3 gets you five more questions, which is worth having. Going from 5 to 20 means reading fifteen more passages for two more questions. Everything it reads costs money and time, and the nineteen that have nothing to do with it may lead it astray.

Three or five is about right, then. You won’t win back the rest by taking more. You have to find out why they weren’t found.

There’s one that isn’t there even among twenty. Look at that one first. The ranking’s probably not to blame. The text may have been spoiled when it was pulled out of the file or cut up, or it really isn’t in your material.

### There are different people under that total

Somebody changes the search and the total goes from sixteen to seventeen. Before you celebrate, split the questions by kind:

| Kind of question | Found before | Found after |
|---|---|---|
| Ordinary wording | 9 of 10 before | 9 after |
| Put another way | 3 of 6 before | 6 after |
| With a clause number | 4 of 4 before | 2 after |

The ones put another way are all fixed, and half of those with a clause number are broken. The people who ask what clause 7.2 says may be just the three in Legal. They ask it fifty times a day, though, and they’ll be at your door in the morning.

An average’s good at keeping things to itself. So when you write a question, note down what kind it is. You don’t need many kinds. Three or four, going by the people you have.

With a table like that, you can also see what to do next. You don’t have to put the old search back. You want both, by searching for the words and for the meaning, say, and joining the two lists. Then measure again, with the same questions and the same k. If k changes as well, you can’t compare the two.

### Where the questions come from

Don’t go through your material writing one question for each passage. Those questions are made of the material’s own words, and any search will get full marks.

Look at how real people ask. They misspell things, they use whatever word they grew up with, and “reimbursement” becomes “how do I get that money back”. Take out the names and phone numbers and you’ve got good questions.

Keep a few that your material has no answer to. They don’t count towards the hit rate, since no passage would be right. They’re there to test the second stop: when there’s nothing to be found, does it make something up?

When the material changes, look through the questions as well. If a passage has moved and your answer still gives the old place, you’ll be marking down a search that did nothing wrong.

### Don’t let full marks fool you

There are six passages altogether and you look at the top five. The hit rate’s very high. Of course it is, you’ve taken nearly all of them.

There are only five questions, so a single one is worth 20 per cent. Have a look at it by all means, but don’t take it into a meeting.

And finding the page isn’t the same as getting the answer right. With the Tudors open in front of it, it can still skip a line. That needs another ruler.

The boy sat the exam again the next year. This time he’d stuck little notes all through the book, red, green and yellow, and he was turning pages at a great rate. The teacher walked past and had a look. On every one of them it said “Important”.

## Topic · Did retrieval find it?

### Before we start

1. A RAG gives a wrong answer. Where would you look first?
2. Can you use `filter` and `includes`?

### Starting code

Have me make a new folder called check-retrieval, or another name if there is one already, open it in VS Code and create cases.mjs. want is the passage with the answer, settled by a person. before and after are the top five found before and after a change to the search:

```js
export const cases = [
  { id: 1, kind: 'common', want: 'cancel', before: ['cancel', 'parking', 'worksheet', 'textbook', 'projector'], after: ['cancel', 'worksheet', 'parking', 'textbook', 'projector'] },
  { id: 2, kind: 'common', want: 'parking', before: ['parking', 'cancel', 'textbook', 'worksheet', 'projector'], after: ['parking', 'cancel', 'textbook', 'worksheet', 'projector'] },
  { id: 3, kind: 'reworded', want: 'worksheet', before: ['cancel', 'worksheet', 'textbook', 'parking', 'projector'], after: ['worksheet', 'cancel', 'textbook', 'parking', 'projector'] },
  { id: 4, kind: 'reworded', want: 'textbook', before: ['worksheet', 'parking', 'cancel', 'textbook', 'projector'], after: ['worksheet', 'textbook', 'parking', 'cancel', 'projector'] },
  { id: 5, kind: 'code', want: 'projector', before: ['projector', 'worksheet', 'cancel', 'parking', 'textbook'], after: ['worksheet', 'cancel', 'parking', 'projector', 'textbook'] },
  { id: 6, kind: 'reworded', want: 'cancel', before: ['worksheet', 'textbook', 'parking', 'projector', 'cancel'], after: ['cancel', 'worksheet', 'parking', 'projector', 'textbook'] },
  { id: 7, kind: 'common', want: 'worksheet', before: ['worksheet', 'cancel', 'parking', 'textbook', 'projector'], after: ['worksheet', 'cancel', 'parking', 'textbook', 'projector'] },
  { id: 8, kind: 'code', want: 'projector', before: ['projector', 'parking', 'worksheet', 'cancel', 'textbook'], after: ['textbook', 'projector', 'worksheet', 'parking', 'cancel'] },
];
```

A question of the kind code has something like an error code in it. Then make an empty score.mjs, to be written in step 1.

### Quick checks

1. (Step 1) Why measure “did it find it” and “did it answer it” separately?
2. (Step 2) Taking more passages raises the score. What does that cost?
3. (Step 4) The total's gone up. What else do you look at?

### Goals

- Work out how often the right passage is among the first few, and say what that number means.
- Read the results by kind of question and find the kind that has the trouble.

### Leave out

Formulas for other ranking measures, generating questions automatically and tuning a vector database.

### References

<https://developers.openai.com/api/docs/guides/evaluation-best-practices>
<https://www.anthropic.com/research/contextual-retrieval>
<https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `hit(which, k)`: is the right passage in the top k? | Before the change, 5 questions are right in the top 1 and 6 in the top 3 |
| 2 | For before the change, see how many are right in the top 1, 3 and 5, and choose a k | 5, 6 and 8, and I can say which I'd choose and why not simply 5 |
| 3 | Work out the same for after the change | Still 5 in the top 1, but 7 in the top 3 |
| 4 | Split the results by `kind` and decide whether to use the new search | I find that `code` has got worse, and I've written down my decision and the next step |
| 5 | Write five questions for some material of my own, settling first which passage has the answer | Of the five, one is reworded, one has a number or a name in it, and one isn't in the material |

### Tutor notes and answer key (for the AI only)

**Step 1**

Finding material is the first stop and answering is the second. If the first brings back the wrong thing, no cleverness at the second will help. We ask only one thing here: was the right passage among the top k? This is often called the hit rate. When each question has just one right passage, it's the same number as recall. Hints: `item[which].slice(0, k)` takes the top k. Then `.includes(item.want)`. Count the questions with filter.

Ask before moving on: In question 6 the right passage comes 5th. If the model only gets the top 3, can it answer?

Listen for: No, it never saw it. A better model wouldn't change that.

**Step 2**

Take a few more passages and you're bound to fish up the right one. But the more you take, the more gets read. It's dearer and slower, and things that don't belong come along and can lead it astray. Hints: Put the three numbers in one line. How many more questions do you get from 3 to 5? What do two more passages each time cost over a month?

Ask before moving on: There are only five passages and the top 5 gets everything right. Does that show the search is good?

Listen for: No. All five were taken, so of course it's in there. k only means something next to the total number of passages.

**Step 3**

The same questions and the same ruler, measured once more. If the top 1 hasn't moved, that doesn't mean nothing has. Some may have got better and others worse. Hints: `hit('after', 1)` and `hit('after', 3)`. List which ones got better and which got worse in the top 1. See which questions they are.

Ask before moving on: Which questions got better in the top 1, and which got worse?

Listen for: 3 and 6 got better, 5 and 8 got worse.

**Step 4**

An average can hide one group's trouble. Seen by kind, the reworded ones got better and those with a code got worse. It looks very much as if someone switched to searching by meaning only. Hints: Start with `filter(item => item.kind === 'code')`. Look at the top 3 for each of the three kinds. Think whether there's a way to have both.

Ask before moving on: The total went from 6 to 7. Would you switch?

Listen for: It depends on how much the questions with a code matter. A better next step is to join the two ways of searching and measure again.

**Step 5**

Good questions come from how real people ask, not from rewording the material. Settle which passage has the answer first and search afterwards. Settling it by looking at the results is giving yourself full marks. Hints: How would a user get a name wrong? If it isn't in the material, write null for want, leave it out of this score and keep it to test whether answers get made up. Take names and phone numbers out of real messages first.

Ask before moving on: The material changes. Do these questions have to change?

Listen for: They need a look. If a passage has moved or gone, its want is out of date.

Quick checks: 1. Only then do I know whether to change the search or the prompt and the model. 2. It's dearer and slower, and brings in things that don't belong. 3. The results by kind, to see whether one has got worse.

Watch for judging the search by whether the answer was right, which counts a lucky guess by the model, for writing only common questions, where every search gets full marks, and for changing k back and forth until two results with different k get compared.

### Explain it back

A colleague says, “Our RAG doesn't work very well.” What's the first thing you ask? And how do you test retrieval?

For the AI only: Whether the right passage was found. If it was, look at the answering. If it wasn't, look at the search. I write questions with a known source passage, then check how often that passage is in the top few results, split by question type.

### Next

Is the answer supported?
