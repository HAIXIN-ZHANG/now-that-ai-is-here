---
name: What an agent is, and when you don’t need one
line: If the road’s on the map already, you needn’t send out a scout.
need: Know how a tool call works
time: 25 min
out: A table with a choice for six jobs, and a reason for each
checked: 2026-12-30
---
## Explanation

The boss comes back from a conference. Everybody’s got agents now, he says, so we’re getting one too. It can send me the timesheets every Friday at five.

You look into frameworks for three days. On the third, the woman from operations walks past, hears what it’s about, writes one line for a scheduled job and goes home.

Nobody has to think about anything there. Friday comes round, five o’clock comes round, and the timesheets are where they always are.

### Who decides what comes next?

Programs with an AI in them go by a lot of names. Some call it an assistant, some call it a copilot, and some call everything an agent. To tell them apart, one question’s enough. When this step’s done, who decides what the next one is?

If that was settled when the code was written, it’s an ordinary program, whether or not it calls a model along the way. If the model looks at what just came back and decides on the spot, then it’s an agent.

Think of sending someone to the shops. Write a list, “two dozen eggs and a bottle of milk”, and whoever goes comes back with the same two things. Say “get something nice, there’ll be four of us tonight”, and it’s different. The prawns look good, so it’s prawns, and once the prawns are in the basket they remember there’s no lemon at home. That kind of list gets written on the way round.

Take an agent apart and there’s nothing mysterious in it. There’s a model, a few tools it can use, and a loop. The model says which tool it wants, the program does it, the model gets to see the result and names the next one, until it says it’s finished or somebody calls a halt. It may be the very same model you chat with every day. It hasn’t got any cleverer. It’s only got tools within reach, and more than one go.

Anthropic published an article on building agents in December 2024 that divides them up in the same way. If the route’s written into the code beforehand, it’s a workflow. If the model decides for itself how to go, it’s an agent. Not everyone uses the words like that, so ask at the start of the meeting. It can save half an hour.

### Start counting from the easiest

Take a small tutoring business. There are four ways to go about things there:

| Way of doing it | Who decides the next step |
|---|---|
| Ordinary code | You do, once and for all. Send the timesheets every Friday at five |
| One call to a model | You do, and leave the model one box to fill in. Boil a parent’s long voice message down to a sentence |
| A few fixed steps | You do, and the model fills in several boxes. Mark the spelling in an essay, then write a comment, then check the comment isn’t too harsh |
| An agent | The model does, from what it’s just seen. Someone’s sick tonight, find a tutor for tomorrow |

It’s the third that people get wrong most often. All three steps use a model, so it sounds a lot like an agent. But once the spelling’s marked, the comment comes next, and the model has no say in it. An assembly line’s an assembly line, however long it is.

With the fourth, you couldn’t write the list if you tried. See who’s free tomorrow. Hassan is, so ask him. He says yes, but only until four. Then what about the rest of the afternoon? Do you look for a second person, or ask the parents whether they can finish early? Each step hangs on the last answer. If you did want to write it all down beforehand, you’d need dozens of “ifs”, and you’d still miss one.

Count upwards, and stop at the first one that’ll do.

### What it costs to let it find its own way

Letting it choose the route sounds restful. Do the sums, though.

**It’s slow, and it’s dear.** Every step’s another question to the model, and each time it reads everything that’s gone before all over again. What three fixed steps would have done, it may do in eight.

**It goes a different way each time.** Yesterday it looked up who’s free and then asked. Today it asks first and looks up after. Mostly it gets there. But on the day it goes wrong and you’d like to see exactly that again, it won’t oblige.

**Mistakes add up.** Even if it’s 97% sure of every step, the chance of twenty steps without a single mistake is only about 54%, which is what you get when you multiply twenty 0.97s together. That’s a rough sum that treats every step as if it had nothing to do with the others. A real agent may notice that something went wrong and come back round. It may also follow one mistake all the way down.

So if you can write the route down, don’t send a scout. There’s nothing wrong with agents. You’d just be paying someone to look for a road you’re already standing on.

### When you don’t need one

- When one rule covers it. Look at the date, look at the number, look whether it’s been paid. Code doesn’t forget, and it doesn’t suddenly get creative either.
- When the steps are the same every time. Write them as fixed steps, and you’ll see at a glance which one went wrong.
- When a wrong step can’t be taken back and nobody’s watching. Deleting files, refunding money, messaging every parent. What’s hard there isn’t the judging. It’s who answers for it.

It’s the agent’s turn when three things come together. You can’t say beforehand how to go about it, you can see at once whether it’s right, and you can step back if it isn’t. That’s why AI tools that change code have caught on. They’ve got all three. Nobody knows which files will need opening, running the tests shows whether it worked, and if it didn’t, you go back to the version before.

### Put up the fence before you let it out

Say you do give the job of finding a stand-in to an agent. Write four lines first:

- **How many steps at most**, or how long at most. If it hasn’t managed by then, it stops and says so.
- **How much money at most.**
- **Only the tools it needs.** Looking up who’s free and messaging tutors will do. The one that changes the pay sheet stays out of reach.
- **Where a person has to nod.** It can look up who’s free as often as it likes. Before the shift’s really handed over, it asks the one who’s sick.

And one more, which is what it says when it stops. “I asked Hassan. He can only stay until four, and there’s nobody for the rest yet.” The person at home with a fever can carry on from there. With “Task failed” they’d have to start ringing round from the beginning.

## Topic · What an agent is, and when you don’t need one

### Before we start

1. When someone says “I've built an agent”, what do you picture?
2. Have you used an AI tool that changes code by itself?

### Starting code

No code needed. A tutoring business wants to hand these six jobs to a program:

```text
1 Every evening at 8, send a reminder to everyone who's booked for tomorrow
2 Sort a message into enrolment, change of time, refund or other
3 Answer from the handbook how much is refunded when someone cancels
4 A message comes in: sort it, write a reply, then translate the reply into Vietnamese
5 Sam can't come on Sunday: see which days suit Sam and which have a place, agree on one, then move the booking
6 Throw away the tests nobody has picked up after three months
```

### Quick checks

1. (Step 1) A program calls a model. Does that make it an agent?
2. (Step 3) Three fixed steps, each of which calls a model. Is that an agent?
3. (Step 4) What limits does an agent need at the very least?

### Goals

- Tell ordinary code, one call, a fixed workflow and an agent apart by who decides the next step.
- Say when an agent isn't needed.

### Leave out

How to write the code, which framework to use, and several agents at once.

### References

<https://www.anthropic.com/research/building-effective-agents>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write in my own words how an agent differs from an ordinary program in who decides the next step | One sentence, with “the next step” and “who decides” in it |
| 2 | Find the jobs that don't need a model at all | For each I can say why it doesn't need one. If a mistake can't be undone, I can say why it should stop first |
| 3 | Sort the rest into three kinds: one call, a few fixed steps, an agent | Each has a kind, and the reason says who decides the next step |
| 4 | Write four limits for the one that's an agent | Steps or time, money, the tools it may use, and where a person has to say yes |

### Tutor notes and answer key (for the AI only)

**Step 1**

In an ordinary program, whoever wrote the code settled the next step beforehand. In an agent, the model looks at the result of the last step and decides what to do next, until it's done or told to stop. Taken apart it's three things: a model, a few tools and a loop. Hints: Who decides whether an automatic door opens? You ask someone to do the shopping and there are no tomatoes. Who decides what to get? Put the difference between those two in one sentence.

Ask before moving on: Is a bot that only chats and has no tools an agent?

Listen for: Not the way we use the word here. It doesn't go and do anything, and it doesn't choose its own steps. Not everyone uses the word in the same way. What matters is saying who decides the next step.

**Step 2**

If one rule covers it, write the rule. It's fast, cheap and the same every time. For comparison once I've chosen: the ones that need no model are 1 and 6. For 1 the time is enough. For 6 the date finds them, and a person decides what happens to them. Wait until I've chosen before saying that what makes 6 difficult isn't the technology. It can't be undone. Contact the person first, and then a person decides. Hints: Which one only has to look at the time? Which can't be made good if it goes wrong? Is that one hard to judge, or hard to answer for?

Ask before moving on: What's wrong with using an AI to decide whether it's 8 o'clock?

Listen for: It costs more, it's slower, and it may be wrong.

**Step 3**

Start counting from the simplest and stop at what's enough. Say the rest only when I've finished sorting. Job 2 is one call. Job 3 looks something up and then answers, and those steps are fixed as well. Job 4 is three fixed steps, each with a model, which the article calls a workflow. Only 5 is an agent, because what to do next depends on which day has a place. Hints: Can you write the steps down beforehand? Will job 4 ever change its mind halfway? In job 5, once Saturday turns out to be full, can you fix in advance what to ask next?

Ask before moving on: Could you do job 3 with an agent as well?

Listen for: Yes, but it'd be slower and dearer, go a different way each time and be harder to trace when it's wrong.

**Step 4**

If it's going to find its own way, put up the fence first. Four things: how many steps at most, how much money at most, only the tools it needs, and ask a person before it changes anything. Hints: Looking up places or moving a booking, which needs a yes? It keeps on “just checking once more”. When does it stop? Once it's stopped, what does it tell Sam?

Ask before moving on: The chance of getting a step right is 95%. What's left after ten steps with none wrong?

Listen for: About 60%, 0.95 multiplied ten times. The more steps, the more easily something goes wrong, so there have to be places where it's checked. It's a rough sum that takes each step as independent.

Quick checks: 1. Not necessarily. It depends on whether it decides the next step. 2. Not the way we use the word here, because a person set the steps. 3. Steps, money, tools and where a person has to say yes.

Watch for calling everything an agent because it sounds impressive, for thinking an agent is a stronger kind of model when it can be the same one, and for thinking only of what it can do and not of how it stops when it goes wrong.

### Explain it back

Your boss says, “We need agents too.” Which two questions do you ask first? And when would you not use an agent?

For the AI only: For example, can the steps be written down beforehand, and what happens if one goes wrong? I wouldn't use one when I can write the steps down in advance. A fixed workflow is cheaper, faster and easier to debug.

### Next

Write an agent loop by hand
