---
name: Why models make things up
line: It can be inventing just when it sounds most fluent.
need: Have used any AI chat and can look things up online
time: 35 min
out: Notes on something you caught it inventing, and three ways to guard against it
checked: 2026-12-30
---
## Explanation

Priya teaches maths and wanted a paper on why children are scared of fractions. She asked an AI. It gave her three, with title, author, year and journal, nothing missing.

The first one existed. The second had a real author who’d never written it. The third had a real journal, and a real issue from that year, and when she turned to the page it was about breeding trout.

She went back and said so. It apologised at once and gave her three new ones.

### It isn’t lying

To lie, you have to know what’s true and then say something else. What it does is simpler. It looks at the text so far, works out which small piece would fit best next, puts it there, looks again and adds another.

It got that way by reading an enormous amount, and while it was reading it did one thing over and over, which was guess the next piece. Guess often enough and you pick up grammar, and a good deal of common sense along with it. After “water boils at” it adds “a hundred degrees”, quickly and correctly, because it’s seen that line no end of times.

But at no point from beginning to end does it stop and look up whether it’s true. Most of the time, what fits and what’s true are the same thing, so you don’t notice.

### A tiny model that’s read three sentences

You can build this and watch it happen. The little thing below has read three sentences and nothing else. It counts what tends to come after each word, and when you ask, it adds the most common one.

```js
const read = ['Maths is upstairs', 'Drawing is upstairs', 'Coding is downstairs'];

const after = {};
for (const line of read) {
  const words = line.split(' ');
  for (let i = 1; i < words.length; i++) {
    after[words[i - 1]] ??= {};
    after[words[i - 1]][words[i]] = (after[words[i - 1]][words[i]] ?? 0) + 1;
  }
}
const goOn = start => {
  const last = start.split(' ').at(-1);
  return start + ' ' + Object.entries(after[last]).sort((a, b) => b[1] - a[1])[0][0];
};

console.log(goOn('Maths is'));
console.log(goOn('Pottery is'));
console.log(goOn('Coding is'));
```

It prints:

```text
Maths is upstairs
Pottery is upstairs
Coding is upstairs
```

The first is right.

For the second, there isn’t any pottery. It’s never read about any. But it knows what goes after “is”, so on it goes, in exactly the same tone as before.

The third’s the sad one. It has read that coding is downstairs. Only, upstairs turned up more often and downstairs just the once, and it got shouted down.

A real model is a great deal better than this. It looks at everything before, not only the last word, and it’s read rather more than three sentences. It makes the coding mistake far less often. But two things are still there. What it’s never seen, it can continue all the same. And what it’s seen only once or twice is easily drowned out by what’s common.

So it’s seldom wrong about things everybody knows. When the lane behind your house was sealed, the page number of an obscure paper, what the third parameter of some small tool is called, that’s where you’re most likely to get something that merely looks right.

### Nobody told it you can hand in a blank

Can’t it just say “I don’t know”? It can. It isn’t very keen to.

Some researchers at OpenAI wrote about this in September 2025, and compared it to a multiple-choice exam. If you don’t know and you guess, you might get a mark. Leave it blank and you certainly won’t. Most of the tests that models are scored on work that way too. A right answer counts, and a wrong one and none at all both come to zero. Go on testing like that and what you get is something that’s happy to guess.

They also say it isn’t fate. A model can learn not to answer when it’s unsure. Only, some questions have no answer you could look up, and no model, however good, will get everything right.

Seen like this, your question’s an exam paper as well. If it says “give me three papers”, three is what gets handed in.

### Getting it to invent less

**Leave it a way out.** Say so plainly. If you’re not sure, say you’re not sure. If you can’t find three, one will do, and so will none. It’ll be more willing to admit it, though not every time.

**Put the source in front of it.** Now it isn’t answering from memory but reading off a page. Have it add the sentence from the source to each point, and one search tells you whether it’s there. It can still copy wrong. Miss a single “not” and the meaning’s turned round, so do look at the sentence yourself.

**Let it look things up.** With web search on, it’ll usually search first and answer afterwards with links, which beats talking off the top of its head. But a real link doesn’t mean the page really says so. Click on it.

Claude’s own documentation puts the first two at the top of its list and says quite frankly that they reduce it a great deal and don’t get rid of it.

One thing that doesn’t help much is asking “are you sure?” To its ears that mostly sounds like “you’re wrong”. So it apologises and gives you a different answer, which was put together the same way as the first. You can even talk it out of one that was right.

### What to check first

If you checked everything, you might as well write it yourself. See which sentences would cause trouble if they were wrong, and start with those.

| It wrote | Where to check |
|---|---|
| A paper, a book, an article | Search for the title, open it, and see if it’s about this at all |
| Numbers, dates, prices | Find the page that said it first, ideally an official one |
| “You’re allowed to”, “the law says” | An official page or someone who knows, and also which country and which year |
| A piece of code, a command | Run it. If it deletes anything, understand it first |

You needn’t throw out the whole answer because one thing was invented. Take them one by one and keep whatever stands up.

And don’t go by the tone. When people make something up, their eyes wander and their voice drops a little. It doesn’t do that. Right or wrong, it’s all equally well turned out.

Priya still uses it to look for papers. She’s changed one thing. Don’t give me titles, she says now. Tell me what to search for.

## Topic · Why models make things up

### Before we start

1. Have you ever caught an AI being wrong? How did you find out?
2. Can you turn off web search in the AI you use?

### Starting code

No code needed. Have me start a separate new chat with **web search turned off**. All the experiments happen there, and I paste the results back here. You only guide me. You aren't the one being tested.

### Quick checks

1. (Step 1) When a model answers, is it looking the answer up in a database?
2. (Step 3) How can you ask so that it invents less?
3. (Step 4) If you give it the source, will it certainly not invent anything?

### Goals

- Explain why models make things up without saying “it's lying to us”.
- Take an answer and know which few things to check first.

### Leave out

How models are trained in detail, and rankings of how often each one invents things.

### References

<https://openai.com/index/why-language-models-hallucinate/>
<https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | No experiments yet. Say how you think it “knows” something | I've said what I think, and I've understood “adding one piece after another” |
| 2 | In a new chat with search off, ask about something very obscure and ask for sources. Then look them up | At least three sources checked, each marked real, false or doesn't match |
| 3 | Ask the same question again and add “If you're not sure, say you don't know. Don't guess” | The two answers are side by side and I can say what changed |
| 4 | Paste in a text and ask it to answer from that alone, with the sentence quoted for each point. Then ask something the text doesn't cover | I can find every quoted sentence. For the missing one, did it say so? If it didn't, I've noted that |
| 5 | Write a checking list. When I get an answer, which three things do I check first? | For all three I can write down where I'd check |

### Tutor notes and answer key (for the AI only)

**Step 1**

A model looks at the text so far, works out which small piece is most likely next and adds pieces one after another. It's learned from a great deal of text, so it's often right. While it's adding, it doesn't check whether things are true, and it can't always tell “sounds true” from “is true”. Hints: How does your phone's keyboard guess the next word? What if the one guessing had read half the internet? And what about things that weren't in what it read?

Ask before moving on: Why does it often get famous things right and local things wrong?

Listen for: Famous things came up again and again in the text it learned from. Obscure ones hardly did, and it'll still put together an answer that looks right.

**Step 2**

What gets invented most easily is small and specific, such as titles of papers, web addresses, numbers, dates and names. A web address that opens doesn't mean the page says what it claims, so I have to read it. Hints: Pick something small you know well, a back street in your suburb or a little-used library. Ask for three sources with addresses. Open each one, or search for its title. If all three are real, try something more obscure once. If they're still real, note that honestly and don't force it.

Ask before moving on: How does the invented one look different from the real ones?

Listen for: Often it doesn't. Format and tone are much the same, so a feeling isn't enough.

**Step 3**

In an exam a blank scores nothing and a guess might score. Researchers think models are often shaped by that sort of marking. Say clearly that not knowing is allowed and it'll admit it more often, but not every time. Hints: Start another chat, or it'll follow its earlier answer. Add only that sentence and change nothing else. Compare how many items there are, the tone and whether it says it's unsure.

Ask before moving on: Why change only one thing at a time?

Listen for: If I change several, I can't tell which one made the difference.

**Step 4**

Answering from a text is like an open-book exam. Asking for the sentence makes checking quick. People copy wrongly and miss things in open-book exams too, so I still check the sentence myself. Hints: Paste something you can follow, a few hundred words. Add “Answer only from the text above. After each point quote the sentence. If it isn't there, write 'not in the text'”. Use your browser's search to find the quotes.

Ask before moving on: You can't find its “quote” in the text. What does that mean?

Listen for: Even the quotation was invented or altered. That point can't be used.

**Step 5**

Not every sentence needs checking. The ones that would cause trouble do. Start with whatever I'd base a decision on, numbers, sources and whether something's allowed. Hints: Think of something you did with AI lately. Which sentence would have been worst to get wrong? Where's the official source for it?

Ask before moving on: Does having the same AI go over it again count as checking?

Listen for: It catches some mistakes, but it may be wrong in the same place again. For what matters I go to the source.

Quick checks: 1. No, it puts the answer together piece by piece. It only looks things up if it has web search or documents. 2. Allow it to say it doesn't know, give it the source and ask for the sentences. 3. No. Far less often, but it can still miss things or go too far.

Watch for doing step 2 in a chat with web search on, so that it searches and the experiment fails, for writing off a whole answer because one thing was invented, and for asking “are you sure?” and believing whatever it changes to.

### Explain it back

A friend says “it even listed the papers, so it must be true”. What do you say? And why do language models make things up?

For the AI only: Titles and addresses can be put together too. Open them and see whether they really say that. Models predict likely text one piece at a time. Likely isn't the same as true, so I check the sources.

### Next

Same question, different answers. Why?
