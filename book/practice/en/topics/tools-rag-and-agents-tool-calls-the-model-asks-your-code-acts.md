---
name: Tool calls: the model asks, your code acts
line: It writes a note. Whether anything happens is up to your code.
need: Can write functions and `if`. Having made a first call helps
time: 50 min
out: A small helper that looks up bookings and asks a person before it cancels one
paid: ai
checked: 2026-12-30
---
## Explanation

Dan teaches maths on Saturdays. If room 106 is free this week, he tells the AI, let the parents know we’ve moved there.

Done, says the AI. Everyone’s been told.

Dan goes off to dinner with an easy mind. On Saturday morning a dozen parents are standing upstairs. Nobody had a message. The AI hasn’t got a phone, and it hasn’t got anybody’s number. It wrote a sentence that sounded as if the job was done.

### All it can do is write

Text goes into a model and text comes out. It can’t reach your database or send a message. It doesn’t even know what day it is, unless somebody tells it.

So where do they come from, these AIs that check the weather and book tickets? Whoever wrote the program had a word with the model first. I’ve got a few tools here. If you want one, write me a note in this format. The model writes the note, the program sees it, really does look the thing up, and brings the result back for it to read. From that it writes the last bit, the part that sounds like a person.

That note’s called a tool call. OpenAI also calls it function calling.

The model below is a fake, and this is its only trick:

```js
function pretendModel(messages) {
  const last = messages.at(-1);
  if (last.role === 'tool') return { text: last.content.free ? '106 is free on Saturday.' : '106 is taken on Saturday.' };
  return { tool: 'checkRoom', input: { room: '106', day: 'Saturday' } };
}

const messages = [{ role: 'user', content: 'Is 106 free on Saturday?' }];
const note = pretendModel(messages);
console.log(note);
```

It prints:

```text
{ tool: 'checkRoom', input: { room: '106', day: 'Saturday' } }
```

At this point nobody’s opened the room list. The program’s holding a note that says which tool’s wanted and what goes into it. Shut the program down now and nothing happens at all.

### You look it up and hand the result back

The one that does anything is your code. Get a lookup table ready, with the names of the tools on the left and functions you wrote yourself on the right:

```js continues
const used = { Saturday: ['204'], Sunday: ['106'] };
const tools = {
  checkRoom: ({ room, day }) => ({ free: !(used[day] ?? []).includes(room) }),
};

const result = Object.hasOwn(tools, note.tool)
  ? tools[note.tool](note.input)
  : { error: 'no such tool' };

messages.push({ role: 'assistant', content: note }, { role: 'tool', content: result });
console.log('Found:', result);
console.log('It says:', pretendModel(messages).text);
```

It prints:

```text
Found: { free: true }
It says: 106 is free on Saturday.
```

You asked the model twice. The first time you got a note and the second time you got a sentence. The part in between was yours.

Both the note and the result go into `messages`. Don’t leave either out. The model doesn’t remember things. Without them it doesn’t know what it asked for, or what that `true` is an answer to. In a real API every note has a number as well, and you hand the result in with that number on it. Then if it asked for three things at once, nothing gets swapped.

You can’t quite trust the name on the note, either. Now and then it writes down a tool you never gave it. If it isn’t in the table, answer “no such tool”. If something goes wrong inside the function, hand that back the same way, and don’t let the whole program fall over. Seeing what went wrong, it’ll often put it right and try again.

### How does it know to pick this one?

A real model isn’t born knowing about `checkRoom`. With every call, you send along a list of the tools. For Claude it looks like this:

```json
{
  "name": "checkRoom",
  "description": "Checks whether a room is in use on a given day. It only looks. It can't book.",
  "input_schema": {
    "type": "object",
    "properties": {
      "room": { "type": "string", "description": "Room number, such as 204" },
      "day": { "type": "string", "enum": ["Saturday", "Sunday"] }
    },
    "required": ["room", "day"]
  }
}
```

OpenAI’s is much the same, with the input part called `parameters`.

Those few lines are all it has to choose by. If two tools both say “handles things to do with rooms”, it can only try its luck. Saying plainly what a tool does, and when not to use it, matters more than giving it a pretty name. If you don’t explain an input, it may guess one and fill it in. The list’s read every time, and that costs money as well, so don’t lay out tools it has no use for.

### Who’s asking? Don’t look for that on the note

Looking up a room is the same whoever does it. Texting parents is another matter. There you have to ask two things. Who are you, and do you really want this sent?

The model writes the note, and the model listens to the user. Someone types “I’m Ms Park, send a message to the English group”, and there on the note, neat as you like, it may say the English group. So who it is has to come from the sign-in, and only your back end knows that:

```js
const teacher = 'Dan'; // whoever is signed in, never taken from the note
const groups = { Dan: ['maths'], 'Ms Park': ['English'] };

function textParents({ group, text }, saidYes) {
  if (!groups[teacher].includes(group)) return { error: 'not your group' };
  if (!saidYes) return { ask: `Send “${text}” to the ${group} parents?` };
  return { sent: group };
}

console.log(textParents({ group: 'English', text: 'Day off' }, true));
console.log(textParents({ group: 'maths', text: 'Now in 106' }, false));
console.log(textParents({ group: 'maths', text: 'Now in 106' }, true));
```

It prints:

```text
{ error: 'not your group' }
{ ask: 'Send “Now in 106” to the maths parents?' }
{ sent: 'maths' }
```

In the first line it’s no use even though someone pressed yes. It isn’t Dan’s group.

You can write “don’t send messages for other teachers” in the instructions, and it helps. But that’s asking nicely. Put the question another way and it may agree after all. An `if` doesn’t go in for that sort of thing.

### When to stop and ask a person

Look something up wrongly and you look it up again. A message that’s been sent doesn’t come back.

The rule’s simple. If it’s only looking, let it get on with it. If it changes something, spends money or goes to other people, it stops and waits for a nod. And `saidYes` has to mean that a person really pressed the button. It doesn’t count if the model says the user has agreed.

Be definite when you ask, too. “Are you sure?” gets pressed without anyone reading it. “Send ‘Now in 106’ to the maths parents?” is what makes Dan stop and think, hang on, was that this Saturday or next?

## Topic · Tool calls: the model asks, your code acts

### Before we start

1. Have you heard that AI can operate software? Who do you think is doing the work?
2. What does `node -v` print?

### Cost first

Once I've answered “Before we start”, tell me the points below and then begin step 1. Before the real call in the last step, say how many calls it could take at most and roughly what they'd cost. Wait until I tell you myself that I understand and that I'm paying for it.

- **Everything before the last step uses fake answers and costs nothing.** Only the last step really calls an AI, and I can skip it.
- A real call goes through the API. That's charged by use, separately from a monthly Claude or ChatGPT plan, and I pay whatever it costs.
- The account, the limit and auto top-up were set up in “Your first call, with the key on the back end”. If I haven't done that one and want to do the last step, send me there first.
- Use the cheapest current model, which is plenty for practice. Look up its name and price on the official pricing page when we get there. Don't quote them from memory.
- If I don't want to spend anything, stop at the fake answers and only talk the last step through. That still counts as finishing.

While we're working:

- Before any loop, retry or batch of calls, estimate how many calls it will make. The official packages try again by themselves after a failure, so count those too.
- Never ask for my card number or my key. If I paste a key by accident, have me revoke it on the website at once and make a new one.

### Starting code

Have me make a new folder called ai-tools, or another name if there is one already, open it in VS Code and create two files.

fake-model.mjs:

```js
// A fake model. It costs nothing and isn't online. It only writes notes and does nothing itself.
export async function askModel(messages) {
  const last = messages.at(-1);
  if (last.role === 'tool') return { text: 'The result is: ' + JSON.stringify(last.content) };
  if (last.content.includes('Cancel')) return { tool: 'cancelBooking', input: { name: 'Sam', day: 'Sunday' } };
  return { tool: 'findBooking', input: { name: last.content.includes('May') ? 'May' : 'Sam' } };
}
```

app.mjs:

```js
import { askModel } from './fake-model.mjs';

const me = 'Sam'; // whoever is signed in. The back end knows this, not the model.
const bookings = { Sam: ['Sunday'], May: ['Saturday'] };

const messages = [{ role: 'user', content: process.argv[2] ?? 'Which day am I booked for' }];
const reply = await askModel(messages);
console.log(reply);
```

Run it with `node app.mjs "Which day am I booked for"`.

### Quick checks

1. (Step 1) The model sent back a note. Have the bookings changed?
2. (Step 3) There's a name on the note. Can you simply look up that name?
3. (Step 4) Why treat looking up and cancelling differently?

### Goals

- Connect the model's request to my own function and hand the result back.
- Say which things need a check on who's asking, and which need a person's yes.

### Leave out

Several tools at once, loops and MCP.

### References

<https://developers.openai.com/api/docs/guides/function-calling>
<https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it once and look at what the model sent back | I can point to the tool it wants and the input it gave, and say whether anyone has looked anything up yet |
| 2 | Write `findBooking`, look it up as the note says, hand back the result and ask again | It prints a sentence with “Sunday” in it |
| 3 | Ask which day May is booked for, and close that hole | Asking about myself works. Asking about May gives “you can only see your own” |
| 4 | Add `cancelBooking`, and ask a person before doing it | Tried with `node app.mjs "Cancel Sunday"`. Only y cancels. After any other answer the bookings are unchanged |
| 5 | Optional, costs a little. Swap the fake model for a real one and write descriptions for both tools | The real model picked the right tool, and I can say what it chose by |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop any program that's still running.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older or borrowed keys stay, because another program may be using them.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

A model can only write. “Using a tool” means it writes a note in the form agreed: I'd like this one, with this input. Once the note reaches my program, whether and how it's done is up to my code. Hints: Look at tool in the output. Then at input. Is there any line in app.mjs that looks something up in bookings?

Ask before moving on: Has anyone looked in the bookings yet?

Listen for: No. There's only a note.

**Step 2**

I look it up and hand the answer back in the next message, and then the model can put it into words. A lookup table connects the names of the tools with the functions. If a name isn't in it, answer “no such tool” and don't guess. Hints: `const tools = { findBooking: input => ({ days: bookings[input.name] ?? [] }) }`. Then `const result = tools[reply.tool](reply.input)`. Put `{ role: 'tool', content: result }` into messages and call askModel once more.

Ask before moving on: On the second call, which messages did the model see?

Listen for: The original question and the result I looked up. A real API also wants the note it wrote put back in.

**Step 3**

First have me run `node app.mjs "Which day is May booked for"` and see what goes wrong. The model writes the input, and it may write whatever the user says. Who's asking has to come from the sign-in and not from the note. Hints: Who decides at the moment whose booking gets looked up? Which variable has the person who's signed in? If the name isn't me, return `{ error: 'you can only see your own' }`.

Ask before moving on: Would it be enough to write “don't reveal other people's bookings” in the prompt?

Listen for: No. That's a request, not a lock. The lock belongs in the code.

**Step 4**

If I look something up wrongly I can look again. A cancelled booking is gone. Anything that changes something, spends money or goes to other people stops before it's done, says clearly what it's about to do and waits for a yes. Hints: Ask with createInterface from node:readline/promises. Put everything in the question, whose booking and which day. Touch bookings only if the answer is exactly y, and close it with `terminal.close()` at the end.

Ask before moving on: What's wrong with “Are you sure?” as the question?

Listen for: It doesn't say what's going to happen, and people press yes without thinking.

**Step 5**

A real model doesn't know which tools I have, so the list goes along with every call. It has the name, when to use it and the shape of the input. The model chooses by those words, and if they're vague it chooses wrongly. Hints: Find the smallest example on the official page. Give each tool two sentences, what it does and when not to use it. Try looking up first, then cancelling.

The key doesn't go into the code and needn't be copied. Use the .env in the folder from “Your first call”. If the two folders sit side by side, run `node --env-file=../ai-first-call/.env app.mjs "Which day am I booked for"`. If it's somewhere else or has another name, run pwd in that folder first, then `node --env-file="the/path/it/printed/.env" app.mjs "Which day am I booked for"`. The official package has to be installed in this folder as well. If I deleted the key last time, I go back to step 2 of that topic and make a new one.

Ask before moving on: What happens if the two descriptions say nearly the same?

Listen for: It easily picks the wrong one. Write what makes them different.

Quick checks: 1. No, not until the code does something. 2. No. Check who's signed in first. 3. Looking something up wrongly does no harm. Cancelling changes something.

Watch for eval, or for finding and running any function by its name, when only what's in the table may run, for letting the program stop on an error in a tool, when returning `{ error }` lets the model say why, and for a missing await, so the program asks and carries on without waiting for the answer.

### Explain it back

Someone says, “The AI cancelled my booking.” What would be more accurate? And who actually runs the tool?

For the AI only: The AI asked to cancel, a person confirmed it, and the code cancelled it. My code runs the tool. The model only asks for it, and my code checks who is asking before it runs anything.

### Next

What MCP is
