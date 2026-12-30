---
name: What fine-tuning, RAG and prompting each solve
line: It didn’t understand, it hasn’t got the facts, or it hasn’t had the practice. Which is it?
need: Know about the context window and that models make things up
time: 30 min
out: A chart of what to try first
checked: 2026-12-30
---
## Explanation

You ask a friend over to cook dinner for the family. They’re a decent cook. The food arrives, and it isn’t right.

There are different ways of not being right. It’s too salty, but then you never mentioned that your dad’s off salt. You asked for Nan’s fish pie, and they’ve never eaten it or seen the recipe, so they made one from imagination. Or else you explained everything and gave them the recipe, and the pastry still comes out like a roof tile.

Three problems with three different cures. Pick the wrong one and you’ll be at it all evening, and it still won’t be nice to eat.

### It wasn’t said: change the prompt

In the first case they can do it. They just don’t know what you want. One sentence will fix it. Easy on the salt, five of us, on the table by seven.

With an AI that’s the answer that’s too long, the wrong tone, or a format that changes every time. Add some background, spell out the format, give two or three examples. It takes a few minutes, you see the result straight away, and if it’s worse you put it back.

There’s an easy way to tell. Show what you wrote to someone who knows nothing about it. If they get it wrong too, it wasn’t clear.

### It hasn’t got the facts: RAG

In the second case they could be a genius and still not guess what Nan put in. You have to find that page of the recipe book and prop it up beside the stove.

A model has read a lot of what’s public. It hasn’t read your body corporate’s rules about renovations, or the price list that changed yesterday. Ask it, and it’ll either say it doesn’t know or invent something plausible.

So look first and answer afterwards. Somebody asks a question, a program goes through your documents for the few passages that matter, and puts them in front of the model along with the question. Answer from these, please. That’s called **RAG**, for retrieval-augmented generation. Retrieval is fetching, augmented is adding, generation is writing. In plain words, **fetch it, add it, then write.**

It hasn’t learned anything. It’s reading from the page, and next time everything’s fetched and put there again. That sounds a bit dim, but it has its good side. When the rules change, you swap that document and you’re done. And you can have it say which rule it’s going by.

If there isn’t much, don’t go to the trouble. Two pages of rules can simply be pasted in whole. You only need to search because several hundred pages won’t fit, or cost too much if they do.

And don’t think that with RAG it can’t go wrong. If the wrong passage gets fetched, it’ll answer from the wrong passage, clearly and with reasons.

### It hasn’t had the practice: fine-tuning

The third needs practice. You collect hundreds or thousands of pairs, when this comes in, that should go out, and train the model once more. Afterwards the model itself is slightly different. That’s **fine-tuning**.

What it’s good at changing is the **manner**, not the **knowledge**. A very particular way of writing that you can’t pin down in a few sentences. Or one fixed decision, made tens of thousands of times a day, that you’d like a smaller model to make fast and steadily.

It’s not the way to have it learn rules by heart. What’s learned by heart gets mixed up. Ask where it read that and it can’t say. And when the rule changes, you train it all over again.

It’s also the most expensive, and not only in money. Somebody has to write those hundreds of good examples, one by one, and look them over and correct them. A lot of people get this far before discovering that they hadn’t worked out themselves what good looks like.

Nor does everyone offer it these days. Looked up on 30 December 2026, OpenAI closed its self-serve fine-tuning on 15 December, and the Claude API doesn’t offer it at present either. If you really want it, see first whose door’s still open.

### Side by side

| | Changes | Roughly how long | Good for | Not for |
|---|---|---|---|---|
| Prompt | What you say | Minutes | What wasn’t made clear | Things it’s never seen |
| RAG | What’s in front of it | Days | Your own facts, and ones that change | Tone and style |
| Fine-tuning | The model itself | Weeks | A manner that’s hard to describe, with plenty of examples | Facts that change |

There’s one more thing that gets lumped in with RAG and doesn’t belong there, and that’s **a number that’s only true right now.** What time it is, how late the train’s running, how many boxes are left in the storeroom. Put that in a document and it’s stale a minute later. For this, the model has to ask the system. It’s called tool use, and it gets topics of its own later.

### What to try first

Begin with whatever’s quickest to change. Have you said it clearly? Has it got the facts it needs in front of it? If both are true, how much is still missing?

After every step, put the same set of questions to it. Is it really better, or does it only feel better? Mostly the second step’s far enough.

The three don’t get in each other’s way. A help-desk bot usually has very clear instructions and fetches its facts fresh, and it’s a long, long time before anybody says the words fine-tuning.

Then again, some people walk in and open with, “Let’s take all the company’s files and train our own.” It does sound impressive. You could start by asking how many days’ carer’s leave it says in those files. Last year’s and this year’s don’t seem to agree.

## Topic · What fine-tuning, RAG and prompting each solve

### Before we start

1. Have you heard of RAG or fine-tuning? What do you think they do?
2. Is there something you'd like AI to do that it keeps doing badly?

### Starting code

No code needed. Have me start a separate new chat with web search off. We use it in step 2.

### Quick checks

1. (Step 1) Why doesn't a model know my company's leave policy?
2. (Step 3) The policy changes next month. Does it belong in fine-tuning?
3. (Step 4) Which of the three do you try first?

### Goals

- Look at a problem and say whether it lacks instructions, facts or practice.
- Explain what the three letters of RAG stand for.

### Leave out

How fine-tuning is done, how vectors are calculated and the code for RAG.

### References

<https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview>
<https://developers.openai.com/api/docs/guides/model-optimization>
<https://developers.openai.com/api/docs/deprecations>
<https://platform.claude.com/docs/en/about-claude/glossary>
<https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-it-works.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Think of a new colleague and say what each of the three is like | All three comparisons are my own, each with an example |
| 2 | Try “no facts” and “with the facts”. Ask about a rule it can't possibly know, then paste the rule in and ask again | The two answers are side by side and I can say how they differ |
| 3 | Sort six problems into missing instructions, missing facts or missing practice | All six are sorted, each with a sentence saying why |
| 4 | Draw a chart. When an answer's bad, what do I ask first, and then what? | I've followed it with a problem of my own and reached a conclusion |

### Tutor notes and answer key (for the AI only)

**Step 1**

A new colleague starts work. If they get it wrong because I didn't say what I wanted, I change the prompt. If they haven't seen the company handbook, I open it at the right pages for them, and that's RAG. If I've explained it all and given them the handbook and the result still varies, they practise many times, and that's fine-tuning. RAG is retrieval-augmented generation, finding material, putting it on the desk and writing from it. Fine-tuning trains again on many examples, and it's the model itself that changes. Hints: Think of a real new colleague. When they do something badly, what do you do first? Which of the three is quickest and which slowest?

Ask before moving on: You showed them the page, but they've forgotten it by the time they go home. What about tomorrow?

Listen for: Show them again. RAG fetches the material afresh for every question.

**Step 2**

Make up a rule nobody could know, or the test shows nothing. If it gets it right once the rule's pasted in, it lacked the facts, not the ability. Hints: For example, “Blue Whale Swim School: cancel less than 6 hours before the start and get half back.” First, without pasting it, ask “How much does Blue Whale Swim School refund if I cancel 4 hours before?” Then paste the rule in and ask the same thing.

Ask before moving on: The handbook has 500 pages. Can you paste that in too?

Listen for: It won't fit, or it costs too much. So first find the few passages that matter and paste only those.

**Step 3**

First see where it goes wrong, then choose the cure. The six are:

1. The answers are too long.
2. It doesn't know how many places are left today.
3. It doesn't know the company's refund rules.
4. The format's different every time.
5. It has to write thousands of pieces a day in a very particular style, and it still varies although the instructions are detailed.
6. It said “all of it back” instead of “half”, and nobody had given it the rule.

Facts that change don't belong in fine-tuning. Every change means training again, and it can't tell you where it got something. Hints: Would one more sentence fix it? If not, is there something it's never seen? Only when it has all that and still varies is it practice.

Ask before moving on: Is number 2 RAG, or something else?

Listen for: 1, instructions. 2, facts, but ones that have to be fetched from the system right then, called tool use, which comes later. 3, facts. 4, instructions, so fix the format and add examples. 5 is the only one that looks like fine-tuning. 6, facts.

**Step 4**

Start with what's cheapest and quickest to change. The order is to say it clearly and add examples, then supply the facts, and only then think about fine-tuning. After each step compare with the same questions, and it only counts if it's better. Not everyone offers fine-tuning now. OpenAI's self-serve version closed on 15 December 2026, and the Claude API doesn't offer it at present, so check first who still does. Hints: The first question is “would someone get this right from what I wrote alone?” The second is “are the facts it needs on the desk?” The third is “with both of those done, how much is still missing?”

Ask before moving on: Why does fine-tuning come last?

Listen for: It takes a lot of good examples, time and money, and to change anything I'd have to do it again.

Quick checks: 1. It's internal, so it wasn't in what the model learned from. 2. No, every change means training again. Keep it in the documents and fetch it each time. 3. Say it more clearly.

Watch for calling for fine-tuning at the first bad answer, thinking RAG stops it inventing when a wrong passage still gives a wrong answer, and putting “places left today” in the documents, where it's stale tomorrow.

### Explain it back

Somebody says “let's train our own model on the company's files”. What do you ask first? When would you use RAG instead of fine-tuning?

For the AI only: How often do the files change, do the answers need sources, and is the trouble that it doesn't know or that it says it badly? Mostly you'd build RAG first. I'd use RAG when the model lacks facts, especially ones that change. Fine-tuning helps with a consistent style, not with new facts.

### Next

Go to the next list, Prompting, and start with “State the task, the background and the format”.
