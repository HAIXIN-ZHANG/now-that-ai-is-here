---
name: Follow one message from end to end
line: You press Send, you see an answer. About a dozen things happened in between.
need: Know RAG, tool calls and the agent loop
time: 30 min
out: A map you drew yourself, with who does what and what happens when it breaks
checked: 2026-12-30
---
## Explanation

You go to the counter at the burger place and ask for one with the lot, no beetroot.

Eight minutes later you’ve got it. What went on in between you don’t know, and you don’t need to. Someone typed it in, a docket came out in the kitchen, someone checked there was any bacon left, someone toasted the bun, someone fried the egg, someone shouted “forty-two”, and somewhere it went into the day’s takings.

If those eight minutes had been forty, you’d want to know.

### Your own barbecue, and a burger place

A little program on your own computer often has just two steps. Send the words to the model, print the answer. That’s a barbecue in your own yard. It’s hot, it goes on, it’s done, you eat it.

When it’s for other people, a whole string of things turns up before and after. Who’s the customer? Is what they wrote thirty thousand words long? How far had you got last time? May they see this booking? What if they close the page halfway through the answer?

None of that has anything to do with how clever the model is, but leave one of them out and you can’t stay open.

### Draw it in four parts

Take a hotel with a small helper. A guest writes, “Could I check out late tomorrow?”

**The door.** See whether the message can be accepted at all. Send back the empty ones and the ones that are far too long. Then find out who it is: which guest, which room, and did they really sign in themselves? Until that’s clear, don’t take out anything about anybody.

**The bench.** Put everything you’ll need in front of you: what they said before, the hotel’s rules for checking out, the instructions you wrote. Put it together and hand it to the model.

**Back and forth.** The model reads it and may answer straight away. Or it may say, could you look up whether that room’s taken tomorrow night? Your code looks and brings back the result, and the model reads and thinks again. That goes round a few times, nobody knows beforehand how many, so you have to set a most. If the time’s really going to be changed, stop first and ask whoever has to be asked.

**Out it goes.** The answer goes to the page, and what was said and done this time gets stored.

How many stations each part has, and which comes first, you arrange to suit your own thing. Some can be swapped, and some never can. Finding out who it is always comes before taking out their details. If you’re not sure, ask yourself what would happen if you did it the other way round.

### Who does it?

When it’s drawn, write next to each station who does it. There are four: the model, your code, a place where things are kept, and a person.

You may be a bit surprised at the end, because the model only has a small patch. It’s the one you notice, like the singer on the stage. But the lights, the tickets and the microphone are all somebody else’s job.

What shouldn’t you give it? **Anything that has to be the same every time.** How many nights they stayed, what it comes to, how often they may change it. Ask a model, and it’ll get it right ninety-nine times and then tell you something wrong with great confidence. Written in code, it’s dull and does the same every day.

### What happens when it breaks?

Go along the map and ask at every station: if this breaks, what does the guest see, and where do I look?

| What’s broken | Can you carry on, and what the guest sees |
|---|---|
| It didn’t find the rules for checking out | Yes. Say you can’t find them and give the number of the front desk |
| It can’t tell who it is | No, stop. “Please sign in again” |
| The room system isn’t answering | Yes. Say you can’t look it up at the moment, try again later or ring the front desk |
| The answer broke off halfway | Yes. It’s been stored, so when they open it again it’s all there |

“Something went wrong” isn’t an answer. Tell the guest how things stand and what they can do. For yourself, keep the number of this run, which station it was and what the error said.

### What don’t they have to wait for?

The guest’s waiting for one thing only. Can I leave later?

Counting how many people asked about late check-out today can be done once they’ve gone. Put it on a list and let somebody in the back work through it. What else is like that on your map?

And if something breaks in the back? The one at the front left long ago. Have a think about who’d notice first.

### In the boxes write jobs, not brands

Lots of people draw this map with nothing but product names in the boxes. Half a year later three of them have been swapped, and nobody can read it any more.

Write first **what this station has to solve**, and put the brand next to it, smaller. “Remember how far we’d got”, and underneath, which database does it. If you change that, the station’s still there.

And there’s no need to start with twenty stations. Draw the ones you’ve really got today, and leave some room at the side. Add another when it really starts to hurt.

## Topic · Follow one message from end to end

### Before we start

1. The little AI programs you've made, do they run on your own computer, or do other people use them?
2. What do you think is missing between “it runs” and “other people can use it”?

### Starting code

No code needed. These are the ten stations when the helper at a tutoring centre deals with a message, in no order at all:

```text
A Store the answer and the record of
  this run
B Find out who is asking and whether
  they may
C Run the tool and hand the result back
  to the model
D Take the request, check what's in it
  and how long it is
E Find the material that belongs to it
F The model decides: answer now, or use
  a tool
G Get out what this person said before
H Send the answer back to the page bit
  by bit
I Put the instructions, the history, the
  material and the question together
J A booking is to be changed, so ask a
  person first
```

### Quick checks

1. (Step 1) Why does finding out who it is come before getting the history?
2. (Step 2) How many of the ten stations does the model really do?
3. (Step 4) What shouldn't a user be kept waiting for?

### Goals

- Draw the way a message goes without looking anything up.
- Point at the map and say: if this station breaks, this is what the user sees, and that's where I look.

### Leave out

Which framework to use, where to deploy it, and how many servers share the work.

### References

<https://www.anthropic.com/research/building-effective-agents>
<https://opentelemetry.io/docs/concepts/signals/traces/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Put the ten stations in order, with a ring round the ones it goes back and forth between | The ten make one road, and I can say why the first two come first. For the ones in the ring I can explain how it goes back and forth |
| 2 | Mark each with who does it: the model, my code, a place where things are kept, a person | All are marked. For those the model doesn't do, I can say why it shouldn't |
| 3 | Pick three stations and write down what the user sees when they break and where I look | Two sentences for each of the three, and none is “Something went wrong” |
| 4 | Mark what has to be finished there and then, and what can be done slowly in the back | I've found two things nobody has to wait for, with the reason |
| 5 | For each station write the problem it solves, then two tools that could do it | At least five stations are filled in. I can say whether the map has to be redrawn if one tool is swapped |

### Tutor notes and answer key (for the AI only)

**Step 1**

On my own computer there were only two stations, putting it together and asking the model. For other people, a whole string is added before and after. Take it in and find out who it is first, and only then touch anybody's data. In the middle, the model, the person and the tool go back and forth several times. Hints: The first is what has to be done before looking at anything else. Can you get the history before you know who it is? After a tool has been used, which station comes next?

Ask before moving on: Tell me your order. Why does it make sense to have either H or A first?

Listen for: One order is D, B, G, E, I, F, then J and C back and forth, H, A. In the ring are F, J and C. G and E can be swapped. Some store while sending and some once it's sent. What matters is that it's stored even if the connection drops.

**Step 2**

The model is the one you notice, but others are at work too before a message gets to the end. What can be fixed goes to code, and what somebody has to answer for goes to a person. Hints: Who's F? Who's J? In E there may be a model that works out vectors, but it's code that decides how many passages to fetch.

To compare, only after I've marked them all: only F is the model, J is a person, G and A are places where things are kept, and the rest is my code. B and E also look things up in storage, so marking them as either is right. If I've given other stations to the model as well, ask me first what would happen if that station answered wrongly.

Ask before moving on: “May this user see this booking?” Why don't you ask the model?

Listen for: It may get it wrong, and it may be tricked. Permissions have to be the same every time.

**Step 3**

It's no disaster when something breaks. It's a disaster when nobody knows and the user has no idea what to do. With some you can carry on, such as saying the material wasn't found. With others you can't, such as not knowing who it is, and then it has to stop. Hints: The model doesn't answer at all. Storing failed, but the answer's already been sent. The tool says the place is gone.

Ask before moving on: What do you show the user, and what do you keep for yourself?

Listen for: For the user, how things stand and what they can do. For me, the number of this run, which station and what the error was.

**Step 4**

The parent only wants to know quickly whether the day can be changed. What they're waiting for is done there and then. Tidying up memories, working out marks and sending notices can queue and be done slowly. Hints: Can storing this answer wait? What about a summary of the chat? And changing the booking?

Ask before moving on: Something that was left for the back fails. Who finds out?

Listen for: Nobody's waiting for it, so it has to be written down all the more, and it has to try again by itself.

**Step 5**

Names of tools change often, and the problems hardly do. For keeping conversations, for example, Postgres or MongoDB. For finding material, pgvector or Qdrant. For looking at the steps, Langfuse or MLflow. For a queue, a table in the database or a queue in the cloud. Swap one, and the station's still the same station. Hints: The problem first and then the tool. Could something you already use do one more job? Is there a station you don't really need yet?

Ask before moving on: Only ten people use it. Which stations can be very simple to begin with?

Listen for: The queue, memory and changing models. Finding out who it is, checking what comes in and storing can't be left out.

Quick checks: 1. If I don't know who it is first, I may take out what somebody else said. 2. One, F. 3. Tidying up, counting and sending notices, where nobody's waiting for the result.

Watch for a map with only the names of tools and not what's being done, for starting with twenty boxes the way a big company does it, and for forgetting to draw which way it goes when something fails.

### Explain it back

In two minutes, tell the story of one parent's message from beginning to end. How would you walk someone through what happens when a user sends a message?

For the AI only: Taking it in, finding out who it is, getting the history and the material, putting it together, the back and forth between model and tools, sending it back and storing it, in any order that makes sense. The backend checks the request and the user, loads the history and documents, calls the model, runs any tools, streams the answer and saves the run.

### Next

Where to keep chats and runs
