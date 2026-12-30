---
name: Hand over, or share the work
line: Someone else looks after you now, or someone’s been asked to help. That isn’t the same thing.
need: Know the agent loop
time: 30 min
out: A plan for five requests, each with what goes along when it’s handed over
checked: 2026-12-30
---
## Explanation

Your knee hurts, so you go to your GP.

There are two ways this can go. In one, she writes out a slip and sends you off for a blood test. The result goes back to her, and a couple of days later it’s still she who tells you what’s the matter.

In the other, she says that this is one for the orthopaedic surgeon, writes a letter and passes you on. From then on, the person who talks to you is the surgeon.

### First ask who’ll be talking to you next

When one agent can’t manage, or it isn’t its business, there are the same two ways.

**Sharing out a piece**, or delegation. That’s the blood test. Someone in the back’s asked to do one clearly described thing and brings it back. The first one’s still there and is still the one who talks to you.

**Handing over**, or a handoff. That’s the surgeon. Someone else takes over, and the first one steps back.

If you can’t tell which it is, ask just that: who’s talking next?

| Way of doing it | What it means |
|---|---|
| Shared out: does the user notice? | Mostly not |
| Shared out: what goes along | One clearly described job, and what sort of result you want |
| Shared out: who answers for it in the end | The first one |
| Shared out: good for | Several pieces that have nothing to do with each other, or work that takes up a lot of room |
| Handed over: does the user notice? | Yes, the tone’s different, and so is what it can do |
| Handed over: what goes along | How far the whole matter has got |
| Handed over: who answers for it in the end | Whoever took over |
| Handed over: good for | When there are other rules, other permissions and other things to know |

### The letter that goes with you

Anyone who’s been passed on knows what’s most tiring, which is telling it all again from the beginning. Since when it’s been hurting, whether it’s worse going up or down stairs, whether there’s been an X-ray. By the third time you hardly believe it yourself.

What about just handing over the whole chat? The next one has to read for ages, and in there’s also what you mentioned in passing about your family, which is none of their business.

Write a short one. Four things are enough:

```text
Wants:  right knee has hurt for three
        weeks, can she go on running?
Known:  hurts going downstairs, no fall,
        X-ray done and attached
Done:   two weeks' rest, no better,
        already taking painkillers
Open:   ligaments not looked at yet
```

When you’ve written it, show it to somebody who hasn’t heard any of what came before. Do they know what to do next?

And one thing mustn’t come along: **more permissions.** Being handed over doesn’t mean getting to see more. If going round a corner gets you to something you couldn’t reach before, sooner or later somebody’ll find that corner.

With a piece that’s shared out, it has to be clear as well. “Have a look at this material for me” mostly brings back something you can’t use. Say what to look at, what to look for, whether you want a table or three sentences, and what to say if there’s nothing. It hasn’t heard the conversation. All it can see is the few lines you gave it.

### More people aren’t always faster

With three of them at it at the same time, you do wait less. It takes as long as the slowest.

But they’ll use a good deal more. Each has to read the instructions and the material first, and when they’re done, somebody has to turn three pieces into one. Three of them each looking up the weather in one city is well worth it. Three writing one letter together is worse than one.

Whether they can work at the same time depends on whether any piece is waiting for another.

### How it gets into a mess

The usual way is passing the parcel. A says it’s B’s job, B looks at it and says it’s A’s, and round it goes, and nobody says stop. So make a rule: passed on twice at most, and after that a person gets it.

The other messes you have to think of beforehand too, one by one. The piece that was shared out never comes back. What then? Two of them change the same appointment. Whose counts? For each one you think of, write a sentence that stops it.

### Mostly one’s enough

“Customer service”, “Accounts” and “Warehouse” sounds just like a company, and it looks nice when you draw it.

But with each one more, there’s one more set of instructions to write, one more place where something gets lost on the way, and one more place where it can go wrong. Try one first. Give it all the tools it needs and write the instructions clearly. Very often that’s it.

When should you split it? When the instructions have got so long that they contradict each other, when there are so many tools that it keeps picking the wrong one, or when permissions really have to be kept apart. Whatever handles money shouldn’t be the same one that chats with everybody.

And when you’ve split it, don’t celebrate yet. That the drawing looks better doesn’t mean it works better. That has to be measured separately.

## Topic · Hand over, or share the work

### Before we start

1. You ring customer service and get put through again and again. What's the most annoying thing about it?
2. Have you heard of multi-agent systems? What do you think is good about them?

### Starting code

No code needed. These are five things the helper at a tutoring centre should deal with:

```text
1 "Where can I park on Sunday?"
2 First asked about parking, then: "I want
  my money back. The notes I was sent last
  time had pages missing."
3 Write the monthly report: count the
  bookings, sort the messages, add up the
  cost of books. The three have nothing
  to do with each other
4 Halfway through a refund: "Oh, and is
  there a group next week?"
5 Read fifty messages and pick out the
  ones a teacher has to answer personally
```

### Quick checks

1. (Step 1) Handed over, or a piece shared out: who talks to the user in the end?
2. (Step 2) When handing over, is it good to pass on the whole chat?
3. (Step 3) Is it always better with one more agent?

### Goals

- Tell the two ways of working together apart, and when to use which.
- Write a handover so that nobody has to ask from the beginning.

### Leave out

Which framework to use, protocols between agents, and dividing up work automatically.

### References

<https://www.anthropic.com/research/building-effective-agents>
<https://openai.github.io/openai-agents-js/guides/handoffs/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Choose for each of the five: one is enough, hand over, or share out a piece | All three were used. For each I can say who talks to the user in the end |
| 2 | Write the handover note for number 2 | Whoever takes over needn't ask about the missing pages again, and doesn't get to see what they don't need |
| 3 | Count for number 3: one doing all of it, or three sharing it. How many calls to a model each? | Two numbers, and I can say what was saved and what was spent |
| 4 | Think of three ways it could get into a mess, and write a rule for each | Round and round, nobody finishes it, and done twice: each has a rule that stops it |
| 5 | Look back. Which would also work with one agent and a few more tools? | At least one was changed, or I can say why not |

### Tutor notes and answer key (for the AI only)

**Step 1**

Handing over means that someone else goes on talking to the customer. Sharing out means that someone does a piece in the back and brings it back, and the first one goes on talking. The words are handoff or routing for the one, and delegation for the other. First ask who's talking to the user next. Hints: Do you need two for number 1? Number 2 turns into a different matter with different rules. The three pieces of number 3 don't wait for each other and have to be put into one at the end.

Ask before moving on: What did you do with number 4?

Listen for: Several ways make sense. The simplest is that whoever does refunds can also look up groups. If it's handed over, note first where the refund had got to, and come back afterwards.

Number 5 can be split into several lots at the same time, or simply be several calls to a model. It doesn't have to be called an agent.

**Step 2**

What's most annoying is a new person and starting all over again. Four things go along: what they want, what's known already, what's been done already, and what's still open. What isn't needed stays behind, and the permissions mustn't grow either. Hints: Does the parking go along? Which pages were missing, are there photos, has anybody asked? Was anything promised?

Ask before moving on: The first one said “You'll get all of it back”, and that was wrong. What do you do in the handover?

Listen for: Write down that it was said and hasn't been checked. Whoever takes over looks up the rules first and then clears it up with the customer.

**Step 3**

Three can work at the same time, so the wait is shorter. Each has to read the instructions and the material again, and in the end somebody has to put it together, so it mostly uses more. Hints: One doing all of it is one call for each piece and one to put it together. With three, it's at least two or three rounds each, plus handing out the work and putting it together. The time depends on the slowest.

Ask before moving on: If adding up the books needs the number of bookings first, can they still work at the same time?

Listen for: No, one has to come after the other. They can only work at the same time if none waits for another.

**Step 4**

With several of them, each thinks somebody else is doing it. Three useful rules: how often something may be passed on, one of them finishes each matter, and only one has permission to change things. Hints: A hands it to B, and B hands it back to A. Who stops it? A piece that was shared out never comes back. How long do you wait? Two of them change the same booking?

Ask before moving on: Something went wrong. How do you know which one it was?

Listen for: Everything for one question carries the same number, and each step by each of them is recorded in the same tree.

**Step 5**

One more agent means one more set of instructions, one more handover and one more place to go wrong. Try one first and give it enough tools. Split it when the instructions contradict each other, when it often picks the wrong tool, or when the permissions really have to be kept apart. Hints: Could number 2 do with just a refund tool? How long are the rules for refunds? Do permissions have to be kept apart?

Ask before moving on: How would you show that it really is better after splitting?

Listen for: Run the same set of questions before and after, and compare what's right, what it costs and how long it takes.

Quick checks: 1. If it was handed over, the one who took over. If a piece was shared out, still the first one. 2. Not really. It's long and may have things in it they shouldn't see, so give them a handover note. 3. Not necessarily. Compare with questions.

Watch for making agents after the departments of a company and not looking at the work, for sharing out a piece with nothing but “Have a look at the messages” and not saying what sort of result is wanted, and for one who takes over with more permissions than the one before, which becomes a way round the checks.

### Explain it back

With the tutoring centre as the example, explain handing over and sharing out. And what's the difference between a handoff and delegation?

For the AI only: Handing over: whoever does refunds goes on talking to the customer about the refund. Sharing out: someone's asked to count the bookings and brings the number back, and the first one still writes the report. In a handoff, another agent takes over the conversation. In delegation, another agent does part of the work and returns the result.

### Next

Change the model provider without touching the rest
