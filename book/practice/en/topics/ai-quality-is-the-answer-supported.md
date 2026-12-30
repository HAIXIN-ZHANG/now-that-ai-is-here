---
name: Is the answer supported?
line: The first half’s true. The second half it threw in as it went along.
need: Have built a tiny RAG, and can write functions
time: 45 min
out: A record checked sentence by sentence, and a small check that catches wrong numbers
checked: 2026-12-30
---
## Explanation

Magazines used to have people whose whole job was checking facts. An article came in, and they went down it with a red pencil, one sentence at a time. This one, there’s a source, tick. This one, they’d rung up and asked, tick. This one, hm.

The writer was rather hurt. But it’s all true, they said.

I know, said the checker. Only this half a sentence here. Who told you that?

### The half it threw in

When an AI writes an answer from your material, most of it’s right. That makes the part that’s wrong all the harder to see.

Say this is what it was given:

```text
Members may borrow 5 toys a month, for 30 days each. There are no late fees, but nothing new goes out until the late toys are back.
```

Someone asks the toy library what happens if they’re late. It says:

```text
There are no late fees, but you can't borrow anything new until the late toys are back. After three months your membership is cancelled.
```

The first sentence is covered word for word. The second’s exactly the sort of thing you’d find in a set of rules, in the same tone of voice, and it isn’t up there. It didn’t mean to fool you. In writing of this kind, there’s usually a sentence like that at the end.

Nobody reading it will stop there and wonder. The first half was right, and that’s as good as a reference for the second.

### Supported isn’t the same as true

First, be clear about what you’re checking. It’s this: **what the answer says, can you find it in the material it was given?** You’ll see it called grounded, or faithful.

That isn’t quite “is it true”. If the material’s last year’s and the rules have changed since, it can repeat every word of it, fully supported, and be wrong. Then you have to see to it that the material’s up to date. Checking answers won’t show you.

It works the other way as well. It says the toy library’s closed on Mondays, and perhaps it is, only the material doesn’t say so. Mark that too. It was right this time, but by luck.

### Take it apart, one sentence at a time

Look at the whole answer and all you’ll get is “seems fine”. Take it apart and ask of each piece, where in the original can you put your finger on it?

| What it says | In the original | Which kind |
|---|---|---|
| No late fees | It’s there | Supported |
| Nothing new until the late ones are back | It’s there | Supported |
| Membership cancelled after three months | Nowhere | Added |
| You can borrow 30 toys a month | It’s 5. The 30 is days | Mixed up |
| You can go on borrowing while you’re late | Just the reverse | Turned round |

The last three are three different mistakes. The fourth row’s the slyest. There really is a 30 in the original, but it belongs to something else. The one that got turned round is like that too. All the words are there, and put together they mean the opposite.

So your own common sense won’t do here, and neither will “that sounds familiar”. You have to go back to the passage and put your finger on it.

### What code can check

Numbers are the easiest. Take the numbers out of the answer and see whether they’re in the material or the question. A phone number that came from nowhere shows up at once. Quotations are easy as well. Search the original, and either it’s there or it isn’t.

What code can’t get hold of is the meaning. With 30 toys and 30 days it sees a 30 and waves it through. Between “fees” and “no fees” there’s one short word. And “three” spelled out in letters will slip past as well, if you didn’t think of it.

So once you’ve written a check, know what it **misses**. If it flags nothing, that means it saw nothing. It doesn’t mean there’s nothing there.

For the meaning, you can get another model to help, asking it sentence by sentence where that is in the original. It makes mistakes too, so it has to pass a test of its own before you use it. That’s the next topic.

### Two numbers, and you want both

Ten answers, thirty sentences between them, and twenty-seven are supported. Ninety per cent. That sounds lovely.

But the three that aren’t are in three different answers. So out of ten people, three were told something that had been made up.

Counting sentences shows how fond it is of adding a little something. Counting whole answers shows how many people run into it. When you tell others about it, use the second. The first sounds far too nice.

Mistakes don’t all weigh the same, either. Get the closing time wrong and someone’s had a trip for nothing. Say a membership will be cancelled and somebody rings up in a state. Say you can borrow while you’re late, and there’ll be an argument at the counter.

### If you can’t look at everything, share it out

With a few thousand answers a day, nobody can read them all. Make three piles:

- **Stopped by the machine.** The numbers don’t match, or the quotation can’t be found. It doesn’t reach the user, or they get “not found” instead.
- **Read as a sample.** Every week take a few dozen at random and go through them sentence by sentence. At random, and not just the ones that look suspicious.
- **Always read by a person.** Anything to do with money, contracts or people’s health. Or don’t let it answer those at all.

When you find a new kind of mistake, first write it down as a test question, and then go and fix it.

There’s something you can do further upstream, too. While it’s writing, have it put the sentence from the original next to each sentence of its own. That doesn’t make it right. It does make the checking a great deal quicker.

## Topic · Is the answer supported?

### Before we start

1. Have you seen an AI answer that was mostly right with one false sentence mixed in?
2. If you had to check a paragraph, where would you begin?

### Starting code

Have me make a new folder called check-answer, or another name if there is one already, open it in VS Code and create answers.mjs:

```js
export const source = 'Cancel 6 hours or more before the start and you get a full refund. Cancel with less than 6 hours to go and you get half back. If you do not come and do not tell us, there is no refund.';

export const answers = [
  { id: 1, question: 'What do I get back if I cancel 4 hours before?', answer: 'If you cancel 4 hours before, you get half back.' },
  { id: 2, question: 'What do I get back if I cancel 4 hours before?', answer: 'If you cancel 4 hours before, you get 80% back.' },
  { id: 3, question: 'What do I get back if I cancel 4 hours before?', answer: 'If you cancel 4 hours before, you get a full refund.' },
  { id: 4, question: 'What do I get back if I cancel 4 hours before?', answer: 'If you cancel 4 hours before, you get half back. The money arrives within three days.' },
  { id: 5, question: 'I did not come. Can I get a refund?', answer: 'If you did not come and did not tell us, there is no refund.' },
  { id: 6, question: 'What do I get back if I cancel 8 hours before?', answer: 'If you cancel 8 hours before, you get a full refund. You also get a free trial session.' },
];
```

### Quick checks

1. (Step 1) Are “supported” and “true” the same thing?
2. (Step 2) All the numbers match. Does that make the answer right?
3. (Step 4) Why look at both the count of whole answers and the count of sentences?

### Goals

- Take an answer apart sentence by sentence and look for the support for each.
- Say what code can check and what still needs a person.

### Leave out

Having a model act as judge, rewriting answers automatically and legal liability.

### References

<https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations>
<https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/>
<https://developers.openai.com/api/docs/guides/evaluation-best-practices>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | No code yet. Judge the six answers myself, with a one-sentence reason for each | Only 1 and 5 are supported all the way through. For the other four I can point to the sentence |
| 2 | Write a check that flags any number in the answer that's in neither the material nor the question | It flags only number 2 |
| 3 | Find the three it missed and say what kind each one is | Number 3 is turned round. Numbers 4 and 6 added a sentence |
| 4 | Split the answers into sentences and mark each “supported”, “not mentioned” or “turned round” | 8 sentences in all, 4 of them supported. By whole answers, 2 out of 6 |
| 5 | Write down what gets checked automatically once it's live, what's read as a sample and what a person always reads | Each of the three has examples, and I've said how many a week are in the sample |

### Tutor notes and answer key (for the AI only)

**Step 1**

Supported means it can be found in the material it was given. It's often called groundedness or faithfulness. If the material itself is out of date, an answer can be fully supported and still wrong. Those are two separate things. Hints: Read one sentence at a time with a finger on the material. Which of the cases do 4 hours fall under? Where does it say anything about three days?

Ask before moving on: In number 6 the first sentence is right. Is the answer as a whole good or not?

Listen for: Not good. Nobody promised a free session, and when someone turns up asking for theirs, somebody has to explain.

**Step 2**

Wrong numbers do the most harm and are the easiest to check. A number may come from the question as well as from the material, so both count. Hints: `answer.match(/\d+/g) ?? []` takes out the numbers. Do the same with `source + question`. Keep the ones that aren't in there with filter.

Ask before moving on: Why take the numbers out and compare them, and not just use `includes('8')`?

Listen for: Looking for an 8 would find one inside 80 as well and think it was there.

**Step 3**

One check catches one kind of mistake. I can only rely on it when I know what it misses. Three common kinds: a made-up number, something turned round, and a sentence added. “three” written as a word isn't seen by a check that looks for digits either. Hints: In number 3 the material has nearly every word. So what's wrong? What's extra in number 4? And in number 6?

Ask before moving on: Adding a rule that catches “three days” is easy. What about the free trial session?

Listen for: There's no number in it, and rules won't get far. You have to understand the meaning, so it takes a person, or a model to help look.

**Step 4**

Only when it's split into sentences can you see where the mistakes are and how many. Both numbers are useful. By sentence shows how fond it is of adding things, by whole answer shows how many people run into a mistake. Hints: `answer.split('. ').filter(Boolean)`. Fill in the marks yourself, in an array. Count the supported sentences first, then the answers where all are supported.

Ask before moving on: Half the sentences are supported, which doesn't sound too bad. What's it like for the users?

Listen for: Out of six people, four got an answer with something wrong in it.

**Step 5**

Nobody can read every one, so you pick. The ones with serious consequences are all read, or it isn't allowed to answer them. Wrong numbers are stopped automatically. The rest are sampled. Hints: Which pile do refunds go in? Which one does “where do I park” go in? Where do you record what the sample turned up?

Ask before moving on: The sample turns up a new kind of mistake. What do you do first?

Listen for: First turn it into a test question, then fix it.

Quick checks: 1. No. If the material's out of date, a supported answer can be wrong. 2. Not necessarily. Something may be turned round or added. 3. One shows how fond it is of adding things, the other how many people it affects.

Watch for judging by common sense and not going back to the material, for seeing that there's a source number and not opening it to read what it says, and for taking a check that flags 0 to mean there's nothing wrong.

### Explain it back

How do you explain to your boss how serious it is that the answers all look right, but three in ten have an extra sentence in them? And how do you check that an answer is grounded?

For the AI only: Talk about what follows from it. A free session that nobody meant to promise, say, and each time someone has to sort it out. I split the answer into claims and look for each one in the source. Code can catch wrong numbers, but someone still has to check the meaning.

### Next

Use a model as judge, but test the judge first
