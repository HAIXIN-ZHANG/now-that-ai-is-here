---
name: When a framework helps
line: Say what’s missing first. Then go and buy the tool.
need: Have written an agent loop by hand
time: 30 min
out: A comparison table, and a decision with its reason written down
checked: 2026-12-30
---
## Explanation

Somebody decides to go camping. For the first time, it’ll be one night at the caravan park just down the road.

They go to the shop first. A tent, a sleeping bag, a stove, a water filter, climbing rope, and a folding saw. All the serious people use this one, says the man in the shop.

That evening the tent takes two hours. There’s a tap next to every site. At ten the manager comes round with a torch to mention the total fire ban.

### The loop was never long

When you let a model do things step by step, there’s one loop in the middle of it. Show it how things stand, it says which tool it wants, the code does it, the result goes back, and you ask again. When it’s finished, you stop.

Written by hand, that’s a few dozen lines. How many steps at most, what to do when something goes wrong and asking before it acts are another few dozen.

A framework is that loop, written by somebody else, with a great deal of other stuff attached. It won’t make the model any cleverer. It’s the same model in there. What it looks after is everything around the model.

So the question isn’t whether you ought to use a framework. It’s what you’re missing.

### Where the real trouble is

| What may come up | How hard it is by yourself |
|---|---|
| The server restarts at step seven, and you’d like to carry on from step seven | Hard. Every step has to be saved, and you need to know which ones have been done |
| It has to wait for someone’s yes, and they’re not in until the day after tomorrow | Hard. You can’t leave a program running for two days |
| It sends its progress to the page as it goes | Middling |
| Several different roles hand work to each other | Middling, and it’s often better not to do that yet |
| Changing to another model provider | Not hard. Put a layer in between |
| A question, an answer, two or three tools | A few dozen lines |

If the ones at the top are really coming your way, a framework is worth the money. Just “carry on where it broke off” has a lot of holes to fall into if you want to get it right by yourself, and somebody else has fallen into them for you.

If none of them is, and all you’ve got is the last line, then you’re carrying climbing rope to a caravan park.

And don’t get stuck on “we might need it one day”. Write it down: when there’s a second thing that has to wait for someone’s yes, we’ll look again.

### See what it says about itself

Open the overview page of a framework, and don’t copy the example yet. Look for two sentences. What does it say it takes care of, and what does it say it doesn’t?

LangGraph, for instance. Its overview talks about agents that run for a long time and have to keep track of where they are, that can carry on after a break and can stop to wait for a person. What your prompts say and how the whole thing’s put together, it leaves to you (looked up on 30 December 2026). If that’s exactly what you’re missing, good. If your headache is that the answers are wrong, it can’t help you.

Permissions mostly aren’t its business either. Whether somebody can have a refund, and how much, that sort of rule belongs in your own code.

### Having it costs something too

**You have to learn its language.** The same thing is a node here, a step there and a chain somewhere else. Once you’ve learnt one, you change over and start again.

**It changes.** Things like this move fast. Type in a guide from two years ago, and the very first line gives you an error. Ask an AI, and what it learnt is often the old way too. Before you install it, look up when the last big change was.

**When something goes wrong, there are layers in between.** If the model gives an odd answer, the first thing to look at is what was really sent to it. In your own code you print it and there it is. In a framework you may have to dig through several layers to find it, and sometimes you’ll come across two sentences in there that you never wrote. Make sure you can get to see that, and then decide.

There’s one way to make it hurt less if you change your mind. Write your tools as plain functions, keep the rules in your own code, and let the framework be no more than the shell around them. If you don’t want it any more, take the shell off, and what’s inside is still yours.

### Even if you don’t use it, read it

Reading the documentation is like being handed a list of all the trouble other people have run into. Go back to your own few dozen lines after that, and you’ll quite often add two.

There’s another case. You’re looking for work, and the ads ask for it. Then learn it. That’s a perfectly respectable reason. Just don’t write it down as “the project needed it”. The project’s innocent.

It works the other way round as well. Some people are very proud of having written everything by hand. Then they wrote carrying on after a break by hand, and queues by hand, and three months by hand. What they made in the end was another framework, with one person in the world who can use it.

## Topic · When a framework helps

### Before we start

1. Have you heard names like LangChain or LangGraph? What do you think they do?
2. In the loop you wrote by hand, what are you least easy about?

### Starting code

No code needed, and nothing to install. Open the agent.mjs I wrote by hand. If I haven't got one, look at this list first:

```text
Already there: the loop, a list of tools, a limit on steps, errors handed back, asking before acting, a record of the steps
Maybe missing: carrying on after a shutdown, showing progress as it goes, waiting two days for a yes, changing model provider, lots of people at once
```

### Quick checks

1. (Step 1) Can a framework make the model cleverer?
2. (Step 2) What do you look at first in a framework's documentation?
3. (Step 4) If you use a framework, do you still have to understand the loop?

### Goals

- Match what a framework offers to what I'm really missing.
- Say what it costs to use one and what it costs not to.

### Leave out

How to write code for a particular framework, since “Write a small agent with Strands” does one, which is best, and how to arrange several agents.

### References

<https://docs.langchain.com/oss/javascript/langgraph/overview>
<https://www.anthropic.com/research/building-effective-agents>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Circle what my own project will really run into from “maybe missing” | A few are circled, each with a note on when it would come up |
| 2 | Open a framework's overview page and find what it says it takes care of | Next to each one I circled it says “it does”, “it doesn't” or “couldn't tell” |
| 3 | Write down what it would cost | At least three things: what to learn, what will change, and what's hard to trace when it goes wrong |
| 4 | Decide, in four lines | Yes or no, for which one thing, where to try it on a small scale, and when to look at it again |

### Tutor notes and answer key (for the AI only)

**Step 1**

A framework is the troublesome parts that a lot of people have had to write, written for you beforehand. List what's missing first. If nothing is, I'm only finding myself one more thing to learn. Hints: How many people use it now? Is there anything that has to wait two days for a yes? If it breaks off halfway, does running it again do any harm?

Ask before moving on: “Other companies all use it.” Is that a reason?

Listen for: Half of one. It makes hiring and finding answers a bit easier, but doesn't say which of my problems it solves. Learning it to find work is a separate and respectable reason, so write that down separately.

**Step 2**

An overview page usually has a passage on what it does and doesn't do. Read that first and don't be in a hurry to copy the example. Take LangGraph: when this prompt was written, it said it looks after the running, which means carrying on after a break, showing progress as it goes and stopping to wait for a person. What the prompts say isn't its business. Hints: Look for durable execution, which means carrying on after a break. Look for human-in-the-loop, which means waiting for someone's yes. Fill in what I circled, one by one. If I already use another framework, look at that one in the same way.

Ask before moving on: Is there one that you circled and it doesn't look after?

Listen for: It depends. Common ones are checking permissions and whether the answers are right. Those I still have to do myself.

**Step 3**

What's been written for me has also been decided for me. There are three kinds of cost. I have to learn its way of saying things. It changes quickly, and old guides often don't work. And when something's wrong, I have to dig through several of its layers to see what was really sent to the model. Hints: See how many big versions there were in the last year. How would you get to see the prompt that's really sent? If you want to change to something else later, how much has to change?

Ask before moving on: Every tool is written the framework's way, and the refund rules are in there too. In six months you want another one. What has to change?

Listen for: Every tool, and the rules have to move as well. If the tools are plain functions and the business rules are in my own code, only the outer layer changes.

**Step 4**

Not using one is a decision, and so is trying it on something small. Write down what would make me look again, or we'll have the same argument every month. Hints: Only for the one thing I circled. Choose the smallest workflow to try it on. What makes me look again has to be something I can see, such as a second thing that has to wait for a yes.

Ask before moving on: You use the framework and it gives a wrong answer. Where do you look first?

Listen for: Still at the record of the steps. What was it given, which tool did it ask for, what came back? Just as when I wrote it by hand.

Quick checks: 1. No, it looks after what's around the model. 2. What it says it solves and what it leaves to me. 3. Yes. Otherwise I don't know where to look when it goes wrong.

Watch for following an old guide with a new version installed, which gives an error straight away, for wrapping a whole framework around a small feature that makes one call, and for a comparison table with twenty rows and not one thing in it that I'm really missing.

### Explain it back

An interviewer asks, “Why didn't you use a framework?” How do you answer with confidence? And how do you decide whether to use one?

For the AI only: I say that I wrote the loop myself in a few dozen lines and it does the job, and that I'd think about changing the day it has to carry on after a break or wait days for a person. I list what my own loop is missing. If the framework solves a real gap, I try it on one small flow first.

### Next

Prompt injection
