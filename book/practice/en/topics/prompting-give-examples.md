---
name: Give examples
line: You can explain all day and it doesn’t get it. Show it three and it does.
need: Can state a task, its background and its format clearly
time: 30 min
out: A prompt with examples, and eight messages sorted into kinds
checked: 2026-12-30
---
## Explanation

You’re in the chair at the hairdresser’s, and they ask what you’d like.

Shorter at the sides, you say, leave it on top, not too short, sort of natural. They nod. Twenty minutes later you look in the mirror and find that you and they don’t mean quite the same thing by natural.

Next time you bring a photo.

### If you can’t say it, show it

Some requirements you’d recognise at a glance and couldn’t put into words. How friendly is friendly? How short is short? One example’s worth half a page of explaining.

Say a body corporate gets a lot of repair requests and wants an AI to put each one on a single line. You could write long instructions. First the place, then the problem, then how urgent, with a bar in between and nothing else added. Or you could do this.

```text
Put each repair request on one line, like these.

Request: Kitchen pipe's been dripping for three days, there's a bucket under it
Line: kitchen | leak | soon

Request: The light on the stairs keeps flickering, it makes me dizzy
Line: stairs | light faulty | in turn

Request: The lift's stuck on the third floor AND THERE'S SOMEONE IN IT!!
Line: lift | person trapped | now

Here's the one to do:
Request: Our balcony door won't shut properly and it's draughty at night
Line:
```

Which sort of bar to use, how many words for the problem, how many levels of urgency there are, none of that was explained. It saw it all.

This is called **few-shot** prompting. With no examples at all, it’s **zero-shot**.

### It learns more than you meant it to

Whatever keeps turning up in your examples, it may copy, whether you intended that or not.

If all three are short, it writes short. If all three have exclamation marks, it gets excited too. And if all three up there said “now”, that balcony door might very well come out as “now”, and somebody would drive over in the middle of the night to look at a gap.

So choose examples that are **like the real thing and not like each other**. One long one, one messy one, and every level shows its face once. Claude’s documentation suggests three to five (looked up on 30 December 2026). More isn’t better. Each one takes up room, and each one’s paid for every time.

Check them one by one as well. If your instructions say “write now for anything urgent”, and the example has a person stuck in a lift down as “in turn”, it’ll probably believe the example. One wrong example and everything after it is wrong too.

### The ones worth putting in are the confusing ones

What anybody could sort needs no teaching. Leave it out, and it still gets it right.

The valuable ones are those that make even a person stop and think. “The air con isn’t cold and we’ve got a newborn.” Going by the air con alone, it’s “in turn”. With a baby that small, you’ve agreed on “soon”. A rule like that is easily missed in the instructions. Put in one example with half a sentence of reason after it, and it knows which way to lean.

```text
Request: The air con isn't cold and we've got a newborn
Line: air con | not cooling | soon (baby or elderly person at home, one level up)
```

If you don’t want it to add brackets of its own, move the reason into the instructions. It really will copy them.

Around here you often discover something else, namely that you hadn’t worked it out either. What about when the baby’s turned one? That isn’t the AI’s problem. The rule hasn’t been made yet. Make it first, and then write the example.

### Don’t use exam questions as examples

To find out whether your examples help, you have to test them. Take a batch of requests and write down the answers yourself. Run them once without examples and once with, and compare how many are right.

Nothing from that batch may appear among the examples. If it does, all it has to do is copy. The marks look lovely and prove nothing.

And change only one example at a time. If you swap three at once and it gets better, you don’t know which to thank. If it gets worse, you don’t know which to blame.

Once you’ve fiddled until this whole batch is right, find another that it’s never seen. After all, you’ve been correcting that first lot with the answers next to you.

### When not to bother

Try it without first. Translating a sentence or fixing a few typos works perfectly well if you explain it clearly, and an example would only box it in.

When you want ideas, go easy on them too. Say “find a name for the café, something like The Blue Door”, and you’ll get The Red Gate, The Green Window and The Yellow Step. Perhaps what you wanted was something else entirely. But there it sits, looking at your photo.

## Topic · Give examples

### Before we start

1. Is there something you can tell is right or wrong at a glance but can't explain?
2. Have you ever given an AI examples?

### Starting code

No code needed. Have me sort these eight messages into kinds myself first and keep my answers to one side. The AI in the experiment doesn't get to see them:

```text
1 are there places left on sunday
2 can't make it that day, can I do next week
3 not coming after all, how do I get my money back
4 is there parking
5 please put my friend down as well
6 have last week's tests been marked yet
7 move me to the afternoon, and if that's not possible I want a refund
8 it's too hard, I don't want to do it any more
```

There are four kinds, enrolment, change of time, refund and other.

### Quick checks

1. (Step 2) Are examples mainly for teaching it facts, or for showing it what you want things to look like?
2. (Step 3) All three examples are “enrolment”. What happens?
3. (Step 4) How do you know the examples really help?

### Goals

- Pick two or three useful examples and know which ones would lead it astray.
- Check with questions it hasn't seen whether examples help.

### Leave out

Working with dozens of examples, choosing examples automatically and fine-tuning.

### References

<https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices>
<https://developers.openai.com/api/docs/guides/prompt-engineering>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Have the AI sort the eight without examples and compare with my answers | I've noted how many were wrong, which ones, and whether the format was consistent |
| 2 | Write three examples that aren't among the eight, format included | Sorted again in a new chat, and all eight lines look like the examples |
| 3 | On purpose, give three examples that are all “enrolment” and try again | I can say whether the result was led astray or not |
| 4 | For what's still wrong, add one easily confused example and sort again | All four attempts are in one table and I can say which version I'd use |

### Tutor notes and answer key (for the AI only)

**Step 1**

First see how it does without examples. Sometimes that's good enough and none are needed. My own answers have to be written down beforehand, or I'll follow its without noticing. Hints: Explain what each of the four kinds means. Ask for “number kind” on each line. Decide for yourself where 7 and 8 belong.

Ask before moving on: Number 7 wants both a change and a refund. Which did you choose, and what's the rule?

Listen for: My own rule, such as “try the change first and only then refund, so it's a change of time”. Without a rule I can't blame it for getting it wrong.

**Step 2**

Examples don't teach it facts. They show it what I want, how to decide and what format to write. An example mustn't be an exam question. That would be giving it the answer, and I couldn't tell whether it can do it. Hints: Write it like this, `Message: can I bring my little one along` and on the next line `Kind: other`. Three examples from three kinds. Put a clear line between the examples and the real ones, such as “Now sort these”.

Ask before moving on: One of your examples has the wrong kind. What happens?

Listen for: It follows the mistake. Examples weigh more than instructions, so check them first.

**Step 3**

It learns whatever repeats in the examples, including what I didn't mean it to learn. So examples need variety, long and short and from different kinds. Hints: Make all three “enrolment”. Leave everything else alone. See whether more of them turn into “enrolment”.

Ask before moving on: Besides the kind, what else might it pick up from the examples?

Listen for: Length, tone, punctuation, whether there's an explanation. If all the examples are very short, its answers will be too. If it wasn't led astray, I note that honestly. Newer models resist this better, though with many kinds it can still happen.

**Step 4**

The example most worth having is the one that's easily confused, not the most typical. Add one at a time and run it again, or I don't know what helped. Hints: Which two kinds does it still mix up? Write a sentence that's very like it but isn't one of the eight. You may add half a sentence of reason after the example.

Ask before moving on: All eight are right. Can you trust it with a thousand?

Listen for: Not yet. I've already been correcting with these eight, so I need a batch it hasn't seen.

Quick checks: 1. Mainly for showing what I want. 2. Other messages may be more likely to end up as enrolment too. 3. Compare before and after with questions that aren't in the examples.

Watch for exam questions used as examples, examples that don't agree among themselves, with a full stop on one and none on the next, and blaming it for a mistake when I never made a rule.

### Explain it back

When don't you need examples? How do you pick examples for a prompt?

For the AI only: When the instructions are clear enough and I've tested that it gets things right. Examples take up room and are paid for every time. I pick a few that differ from each other and include a tricky one, and I test with cases that aren't in the examples.

### Next

Split a complex job into steps
