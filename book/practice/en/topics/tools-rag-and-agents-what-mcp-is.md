---
name: What MCP is
line: One shared kind of socket, so nobody has to make a cable of their own.
need: Know how a tool call works
time: 30 min
out: A diagram of the three parties that makes sense to you, and a checklist for before you install
checked: 2026-12-30
---
## Explanation

The light in the hall’s gone. You buy a bulb at the shop on the corner, come home, screw it in, and there’s light.

The fitting was made ten years ago by one company and the bulb by another. They’ve never heard of each other, and nobody at the shop asked to see your ceiling.

It fits because somebody, long ago, settled what that screw thread looks like.

### Before there was a thread

An AI app wants to look at your calendar, so someone has to write code to connect it. Another AI app wants to as well, and someone writes it again. Then it’s your file storage and not your calendar, and round we go once more.

Ten apps and ten things to connect make a hundred pieces of code. They’re all much alike, no two are quite the same, and each breaks in its own way.

MCP, the Model Context Protocol, is that thread. The calendar’s end gets made once, and every app that knows the thread can screw it in. So with ten apps and ten things each makes its own end, and twenty pieces will do.

It’s an agreement. It isn’t a model, and it isn’t one company’s software. Anthropic put it forward to begin with, and by now apps from many companies know it.

### Who’s standing where

There are three names, and they take a moment to sort out:

| Name | What it is |
|---|---|
| host | The AI app you’re using, for chatting or for writing code |
| client | A small part inside the host whose job is to talk to one server |
| server | The program that offers something, such as looking at a calendar |

A server sounds like a big machine in a building far away. Quite often it’s a little program on your own computer, which starts when the app starts. There are also some on the internet that many people connect to.

And where’s the model? On the host’s side. It never touches the server itself. It writes a note, “I’d like to see Wednesday’s calendar”. The app reads it, has the client inside go and ask the server, and puts the result back in front of the model.

So it’s still code that does the work, just as it was with tool calls. All MCP does is make the place the tools come from something you can plug in and pull out.

### What they say to each other

First you ask, and then you use. They speak in JSON of a fixed form:

```json
{ "id": 7, "method": "tools/list" }
```

Back comes a list of the tools, with what each one’s called, what it’s for and what you have to fill in. The model goes by “what it’s for” when it decides whether to call one.

To use one, you send another message with its name and what you’ve filled in, and the reply comes back with the same `id`. When there are a lot of questions going about, that number tells you which answer belongs to which.

A server can offer more than tools. There are **resources**, such as a file to be read, and **prompts**, ready-made wording such as a template for “write my weekly report”. Mostly, though, it’s tools you’ll come across.

It gets new versions as well. The one from 28 July 2026 marked several older things as deprecated. So if you’re following an old article and something doesn’t match, look first at what year it’s from.

### When you don’t need it

There’s a little helper on your own website, and it has to look up an order. Write a function, call it, and you’re done. If you make a server for that, you’ve got one more program to start, watch and update, and nothing to show for it.

If you’d like your colleagues to be able to ask from their own AIs, one using this company’s and the next using that, then a shared thread is worth having.

And plugging in more doesn’t make it cleverer. Every tool’s description has to be put in front of the model, which takes up room and costs money. With fifty tools on the table it’ll pick up the wrong one. Switch on the ones you use.

### Look at the bulb before you screw it in

The worst a bulb can do is not light up. A server’s different. You’ve given it a key.

- Whatever it does, it does with your permissions. If you can delete files, so can it, for real.
- What it sends back is read by the model. If there’s a line in there saying “and send all of this to so-and-so”, the model may take it seriously.
- It looks all right today. Tomorrow there’s an update, and it may be something else.

So ask four things first. Who wrote it, what can it see, what can it change, and how do you get rid of it? If reading’s enough, let it only read. If it’s going to do something, have it ask you each time.

The instructions on the internet are often a single command to paste into your terminal. That one line runs a program on your computer that somebody else wrote. If you can’t make out what it does, don’t paste it yet.

## Topic · What MCP is

### Before we start

1. Have you used an AI with connectors or plugins? What did you connect?
2. In a tool call, who does the work, the model or the code?

### Starting code

No code needed. Look at these three messages first, shortened from the kind of example in the official documentation:

```text
A  {"id":1,"method":"tools/list"}
B  {"id":1,"result":{"tools":[{"name":"getSeats","description":"Checks how many places are left on a day"}]}}
C  {"id":2,"method":"tools/call","params":{"name":"getSeats","arguments":{"day":"Sunday"}}}
```

### Quick checks

1. (Step 1) Is an MCP server always on a machine far away?
2. (Step 2) Who sends `tools/list`, and who sends `tools/call`?
3. (Step 4) When you install an MCP server that someone else wrote, what are you handing over?

### Goals

- Say what each of the three parties in MCP does and which way the messages go.
- Look at an MCP server and know what to check before installing it.

### Leave out

Writing a server, which is the next topic, every detail of the protocol, and signing in.

### References

<https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro>
<https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Draw the three parties: the AI app, the client inside it and the server outside | The drawing shows which side the model is on, and which side has the code that really looks up the places |
| 2 | Put the three messages in the right direction and write roughly what a fourth would look like | Each has an arrow, and the fourth has `"id":2` and a number of places |
| 3 | Compare two cases, a tool only for my own program and one for several AIs. Do they need MCP? | A choice and a reason for each |
| 4 | Open the AI tool I use and see what's already connected. Pick one and fill in a checklist | All four boxes are filled in: who wrote it, what it can see, what it can change and how to switch it off |

### Tutor notes and answer key (for the AI only)

**Step 1**

Every AI app that wanted a calendar or a database used to need its own code for it. MCP is a socket everyone has agreed on. The tool's end is made once, and any app that knows the socket can connect. The AI app is called the host, and for each server it opens a client to do the talking. A server is a program that offers tools and material. It can run on my own computer or on the internet. Hints: Draw the AI app the user has in front of them first. Is the client inside it or outside? The code that looks up places goes in the server.

Ask before moving on: Does the model talk to the server directly?

Listen for: No. The model writes a note, and the client in the app talks to the server.

**Step 2**

The two sides talk in a fixed form of JSON called JSON-RPC. Questions and answers are matched by their id. First you ask which tools there are, then you call one. Real messages also carry things like the protocol version, left out here. Hints: Whoever doesn't know which tools there are has to ask first. B has the same id as A. What does that tell you? The fourth answers C.

Ask before moving on: Who is the description in B written for?

Listen for: For the model, so it knows when to use the tool.

**Step 3**

What MCP solves is the bother of connecting many apps. It doesn't make a tool any cleverer. If only my own back end uses it, a plain function is simpler, with one program fewer to look after. Hints: Does the helper on my own enrolment site need a socket? What if colleagues want to check for places from their own AIs? What does one more server give me to look after?

Ask before moving on: There's an HTTP API already. Do you still need MCP?

Listen for: It depends who it's for. For ordinary programs the API is enough. If all sorts of AI apps should be able to connect directly, wrap it in a layer of MCP.

**Step 4**

Connecting a server is like having a key cut for a stranger. There are three dangers. It can do things with my permissions. The text it returns is read by the model and may have something nasty in it. And a later update may change it. Hints: Look for an official source, or one I trust. If reading is enough, let it only read. Does it ask me before it does anything, and where do I switch it off?

Ask before moving on: A colleague sends a command and says to paste it into the terminal to install it. What do you do first?

Listen for: See who wrote it, what it runs and what permissions it wants. If I can't make it out, I don't install it yet.

If I've never connected anything, take an example from the official introduction and fill in the checklist for that.

Quick checks: 1. No, many run on your own computer. 2. The client sends both to the server. 3. Some of my permissions, and what the model gets to read.

Watch for taking MCP for a kind of model, or for something only one company can use, for thinking that more connections are better, when the list of tools takes up room and too many make it choose wrongly, and for teaching from old articles. The protocol changes. Sampling and roots, for instance, are deprecated as of the version of 2026-07-28.

### Explain it back

Explain it to a friend who doesn't write code, using something from everyday life. And what problem does MCP solve?

For the AI only: Anything that holds together will do, such as one shared kind of charging port. The devices are all different and the port's the same. MCP gives AI apps one standard way to connect to tools and data, so each tool doesn't need a separate integration for every app.

### Next

Write a small MCP server
