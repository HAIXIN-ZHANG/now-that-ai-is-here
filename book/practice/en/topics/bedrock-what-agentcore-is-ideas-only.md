---
name: What AgentCore is, ideas only
line: Your agent runs on your own computer. What’s missing before it can go online?
need: Have done the back and forth of a tool call
time: 30 min
out: A drawing: what your own agent needs to go online, and which parts can be rented
checked: 2026-12-30
---
## Explanation

You make a very good lemon slice. All your friends say so, and that you ought to have a stall at the Saturday market.

By the end of the first morning you’ve understood that baking’s only one of the jobs. You need a pitch, and an esky. You have to remember who’s paid and who can’t have nuts. And if somebody’s ill afterwards, you’ve got to be able to say when those eggs were bought.

An agent that moves from your own computer to the internet goes through the same sort of morning.

### In the kitchen, and at the market

An agent that looks things up and does things, on your own computer, is a loop of a few dozen lines. Ask the model, it wants a tool, do it, hand back the result, ask again. You’re the only one using it, and if it breaks off, you start it again.

Now two hundred people use it. Those few dozen lines are still a few dozen lines, and all the bother’s outside them:

| At the market | For an agent, and its name in AgentCore |
|---|---|
| The pitch | **Runtime.** Where it runs, with no two conversations getting mixed up, and without breaking off after ten minutes |
| Knowing your regulars | **Memory.** How far you’d got this time, and what they said last month |
| Where the ingredients come from | **Gateway.** Turning interfaces you already have into tools it can use |
| Who may open the cash tin | **Identity.** Whose errand it’s on, and what it may touch |
| When the eggs were bought | **Observability.** What each step did, how long it took and where it went wrong |

AgentCore is a ready-made set of those from AWS, and it rents them to you one by one. You can take just one, and it doesn’t mind which framework you wrote your agent with or whose model it uses.

And they keep adding to it. On 30 December 2026 [the official overview](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html) also had a browser that can open web pages, a sandbox where code can run without doing harm, rules for which tools it mayn’t use, and something called Harness, which even runs the loop for you. You needn’t learn the names by heart. When you see a new one, ask which job at the market it’s doing.

### How it differs from the rest of Bedrock

It’s all in one console, and the names are alike, so it’s easy to get lost:

- **The models on Bedrock** are the part that thinks. One question, one answer, and it remembers nothing.
- **Knowledge Bases and Guardrails** are two ready-made things for it to use. One looks things up in your files, and the other checks what’s said.
- **AgentCore** is its place of work.
- **Frameworks like Strands** are packages you use while you’re writing an agent. You can put the finished thing on AgentCore, or somewhere else.

You’ll also come across an old name, Bedrock Agents. It’s called Agents Classic now, and hasn’t taken new customers since 30 July 2026. If you’re following an old guide step by step and get stuck where you’re meant to make a new one, it’s most likely not that you clicked the wrong thing. Look at the date of the article first, and then at which of the two it’s about.

### Before you rent, see what’s in the garage

The five jobs in that table weren’t invented for agents. If you’ve already got a back end, a database can keep the conversations. You sorted out who’s who long ago, with the sign-in. For a record of each step, write a few more lines to the log. Use what you’ve got first, and then see what’s still missing.

What’s really a bit special is that an agent runs for a long time and goes a different way every time. An ordinary request’s over in half a second. This one may take several minutes, use six tools on the way and stop to wait for somebody to say yes. An ordinary back end isn’t quite used to guests like that, and that’s where renting’s most likely to be worth it.

You pay for what you use, with no fee to get started. Don’t look at that line alone when you add it up, though. What the model costs is on another one, and it’s often the bigger half.

There’s something to pay back as well. The way it wants things written, its permissions, the shape it keeps its memories in: they all grow into your code little by little. If you want to move out some day, it’s not just a matter of switching it off.

### Some things don’t need a stall

Turning yesterday’s orders into an email every morning goes in a fixed order. Write it as an ordinary program that runs once at the set time. One step in the middle has to sound like a person wrote it, so ask a model for that step. There’s nowhere that it has to make up its own mind, so it doesn’t need a place of work either.

Once there are really people using it, and one thing’s really got on your nerves for the third time, come back to that table and rent that one.

When you packed up on the first Saturday, you’d sold eleven slices. Your friends had bought nine of them.

## Topic · What AgentCore is, ideas only

### Before we start

1. In your own words, what is an agent?
2. Have you come across an old guide to Bedrock Agents?

### Starting code

No code needed, and we don't open any service either, so it costs nothing. Have me open the first page under “References”.

### Quick checks

1. (Step 1) You put a loop with a few tools online. What goes wrong first?
2. (Step 2) Is AgentCore an agent?
3. (Step 3) An old guide uses Bedrock Agents. Can you still start with that?

### Goals

- Say what else an agent needs besides a model once it's online.
- When I come across a name in AgentCore, say which job it does for me.

### Leave out

How to deploy it, what each part costs, and which framework to use.

### References

<https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/agents-classic-maintenance-mode.html>
<https://www.anthropic.com/research/building-effective-agents>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Take the helper that looks up places, and list what can go wrong when a hundred people use it at once | At least five things, each with what would come of it |
| 2 | Match each with one of these: a place to run, memory, a way in for tools, identity, tracing | All five are matched, each with a sentence of my own |
| 3 | Read the official note about not taking new customers, and decide whether an old guide can still be followed | I can say from which day it can't be started any more and what to look at now |
| 4 | Decide for my own helper: does it need this now? | A decision, two reasons for it, and when I'd think about it again |

### Tutor notes and answer key (for the AI only)

**Step 1**

On my own computer there's one user, and if it breaks off I run it again. Online, somebody has to look after all that. Compared with an ordinary website, it runs for longer and goes a different way every time, so it's harder to trace. Hints: What if two people's conversations get mixed up? What if the machine restarts halfway? It gave a wrong answer, so how do you find out what it did?

Ask before moving on: Which of them can you solve with ordinary back-end knowledge?

Listen for: Quite a few, such as keeping the conversations or checking who's who. Not everything needs something new.

**Step 2**

AgentCore isn't an agent. It's a set of services for agents, and each can be used by itself. The names are Runtime for the place to run, Memory for memory, Gateway for turning existing interfaces into tools, Identity for identity and Observability for tracing. There's Harness as well, where I only write the configuration and it runs the loop. Hints: Open the table on the overview page. Look only for these five and skip the rest for now. Say one sentence for each that begins “It looks after …”.

Ask before moving on: The agent was written with another framework, and its model isn't on Bedrock. Can it still go there?

Listen for: AWS says yes, it isn't tied to a framework or a model. Look up which ones exactly before using it.

**Step 3**

This part changes fast, and a guide that's two years old may point to a page that isn't there any more. What used to be Bedrock Agents is now called Agents Classic. Since 30 July 2026 it hasn't been open to new customers, while existing ones can go on using it. AWS points anyone starting now to AgentCore. Knowledge Bases and Guardrails aren't affected. Hints: Look at the date of the article first. See whether the menus in its screenshots still exist. Check against the official page.

Ask before moving on: What in an old guide is still of use?

Listen for: The ideas: tools, material, one step at a time. The buttons and the code have to be new.

**Step 4**

What ordinary code can do in a fixed order needs no agent, and so nothing for an agent to run on. Have real users and a real nuisance first, and then rent something. Hints: How many people use it now? Which of the five things from step 1 have really happened? Can the back end you already have do for the time being?

Ask before moving on: You take the managed one. What do you get, and what do you give?

Listen for: A lot less to write and look after. It costs money, there are rules to learn, and moving away later is harder.

Quick checks: 1. Anything that makes sense, such as conversations getting mixed up or a run that stopped halfway without anybody knowing. 2. No, it's a set of services for agents. 3. Not as a new customer. It's now called Agents Classic.

Watch for trying to learn all the names of the services by heart, when knowing the five needs is enough, and for giving a small tool with one user the full set so it looks good on a CV.

### Explain it back

In an interview they ask how you'd get your agent online. Where do you start? And what does an agent need in production?

For the AI only: Where it runs, where its state is kept, who may use which tool, how to see what it did, and how the cost is kept in check. A place to run, somewhere to keep state, controlled access to tools, traces of each step, and limits on time and cost.

### Next

Write a small agent with Strands
