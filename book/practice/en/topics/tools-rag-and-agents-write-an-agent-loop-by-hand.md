---
name: Write an agent loop by hand
line: Take it apart and it’s a loop that knows when to stop.
need: Have done tool calls, can write `for` and `async` functions
time: 55 min
out: A small agent that moves a booking, knows when to stop and leaves a record
checked: 2026-12-30
---
## Explanation

You install an agent framework, copy ten lines from the example, and it really runs. It looks up three things and gives you an answer. Pleased with that, you ask it something else, and off it goes. It looks things up, and looks them up again, and ten minutes later it’s still at it.

You’d like it to stop. You read those ten lines from top to bottom, and there isn’t one that has anything to do with stopping.

The framework’s tucked the loop away out of sight. It’s not a long loop. Write one yourself, once, and you’ll know where to put your hand.

### Ask, do it, ask again

One round of a tool call goes like this. The model writes a note to say which tool it wants, your code does it, and the result goes back. An agent is that same round inside a loop. Having seen the result, the model can write another note, until it stops writing notes and gives you a sentence instead.

Let’s have it find somebody to cover a shift at a café. The model’s a fake and so are the tools, and nobody really got a message:

```js
// A fake model: it looks at the last message and decides what to do next.
function pretendModel(messages) {
  const last = messages.at(-1);
  if (last.role === 'user') return { tool: 'whoIsFree', input: { day: 'Wednesday' } };
  if (last.tool === 'whoIsFree') return { tool: 'askPerson', input: { name: last.result[0] } };
  if (!last.result.yes) return { tool: 'askPerson', input: { name: 'Nina' } };
  return { text: `${last.result.name} can cover Wednesday.` };
}

const tools = {
  whoIsFree: () => ['Hassan', 'Nina'],
  askPerson: ({ name }) => ({ name, yes: name === 'Nina' }),
};

function run(model, maxSteps) {
  const messages = [{ role: 'user', content: 'I am sick on Wednesday, find someone to cover for me' }];
  for (let step = 1; step <= maxSteps; step++) {
    const next = model(messages);
    if (next.text) return next.text;
    const result = tools[next.tool](next.input);
    console.log(step, next.tool, JSON.stringify(result));
    messages.push({ role: 'assistant', content: next }, { role: 'tool', tool: next.tool, result });
  }
  return `Tried ${maxSteps} steps and found nobody yet. Please ring around yourself.`;
}

console.log(run(pretendModel, 8));
```

It prints:

```text
1 whoIsFree ["Hassan","Nina"]
2 askPerson {"name":"Hassan","yes":false}
3 askPerson {"name":"Nina","yes":true}
Nina can cover Wednesday.
```

There isn’t a line in `run` that says to ask Nina if Hassan can’t. It only looks after three things: ask the model what’s next, do it, put the result back. Who gets asked first and who after that, the model decided from what it saw.

The line that puts the result back into `messages` is the least striking of the lot. Leave it out, and all the model ever sees is that first sentence, so it’ll be taking its first step for the rest of its life. A real model’s no different. It doesn’t remember things. When it “thinks further”, that’s only because you’ve laid out everything that went before.

### Two ways out, and it needs both

There are two places where the loop can end.

One is `if (next.text)`. It doesn’t want another tool, it’s given you a sentence, and that means it’s finished.

The other is `maxSteps`. The steps are used up and it hasn’t managed. Try it with a more stubborn model, one that only ever looks up who’s free:

```js continues
const stubborn = () => ({ tool: 'whoIsFree', input: { day: 'Wednesday' } });
console.log(run(stubborn, 3));
```

It prints:

```text
1 whoIsFree ["Hassan","Nina"]
2 whoIsFree ["Hassan","Nina"]
3 whoIsFree ["Hassan","Nina"]
Tried 3 steps and found nobody yet. Please ring around yourself.
```

If that said `while (true)`, it’d still be looking. With a real model, every time round costs money, and what it has to read gets longer each time.

Going out by the second door, it has to say something as well. If it just ends without a word, the person at home with the fever thinks it’s all arranged and goes back to sleep.

### Spot it going round in circles

Three steps will stop it, and so will eight, but then the last few are money for nothing. The same tool with the same input gives the same result. There’s no news the third time round.

So make a note of what it’s done. Put the tool’s name and its input together in one string, as a fingerprint of that step, and count. When the same fingerprint turns up too often, don’t do it again. Stop there.

It has to include the input. Asking Hassan and then asking Nina is the same tool twice, and yet it’s getting somewhere. If you only go by the name of the tool, you’ll stop the ones that are doing a good job as well.

### A mistake is a kind of result too

There’s a soft spot in that loop. If the model writes down a tool that doesn’t exist, `tools[next.tool]` is empty, and as soon as you run it, the whole program falls over. The steps before were all for nothing.

When a person gets a name wrong, you say, “There’s nobody here called that. There’s Hassan and there’s Nina.” Do the same for the model:

```js continues
function runTool({ tool, input }) {
  if (!Object.hasOwn(tools, tool)) return { error: `no ${tool}. There is: ${Object.keys(tools).join(', ')}` };
  try {
    return tools[tool](input);
  } catch {
    return { error: `${tool} did not work, try another way` };
  }
}

console.log(runTool({ tool: 'findPerson', input: {} }));
console.log(runTool({ tool: 'askPerson' }));
```

It prints:

```text
{ error: 'no findPerson. There is: whoIsFree, askPerson' }
{ error: 'askPerson did not work, try another way' }
```

Change the line in `run` that does the work to `runTool(next)`, and a mistake turns into an ordinary result that goes back like any other. The model sees it, and next time round it’ll most likely pick a better one.

Keep what goes back short and useful. Don’t stuff a whole page of error into it. That’s long and dear, and there may be file paths in there, and other things it has no business seeing.

### Stop before you touch anything

`whoIsFree` only looks. It can look a hundred times and nobody’ll ever know. `askPerson` is different. Make it a real one, and Hassan’s phone buzzes.

Write a list of all the tools that send something, change something or spend money. Before the loop does anything, it glances at the list. If the tool’s on it, it stops and asks a person, and only goes on if they agree. If they don’t, don’t let the program break off. Hand “they didn’t agree” back as a result, and let the model finish up and tell people plainly what hasn’t been done.

That check belongs in the loop. If you count on the model to think of asking, it’ll mostly remember. The one time it forgets will be at midnight.

### Keep a log

Every step printed a line just now, and that wasn’t for show. An agent goes a different way each time. When something’s gone wrong and all you’ve got is the last sentence, you can’t find out a thing.

Which step it was, what it used, what went in and what came out, put it all in an array. When somebody asks why it was Nina, turn to step two. Hassan was asked first, and he couldn’t.

### With a framework, find three things first

Swap in a real model and the bones of the loop stay the same. What changes is how you hand over the list of tools, how you read the note, and what you do when two notes come at once. Most of what a framework does for you is the same again, plus saving, retrying and drawing pictures of it.

So before you use one, look in its documentation for three things. Where do I set the most steps it may take? Where can I stop it and ask a person? And where’s the log?

## Topic · Write an agent loop by hand

### Before we start

1. Can you say what happens in one round of a tool call?
2. What does `node -v` print?

### Starting code

Have me make a new folder called tiny-agent, or another name if there is one already, open it in VS Code and create two files.

fake-model.mjs:

```js
// A fake model: it looks at the last result and then decides on the next step. It costs nothing and isn't online.
export async function askModel(messages, mood) {
  const last = messages.at(-1);
  if (mood === 'circles') return { tool: 'getSeats', input: { day: 'Saturday' } };
  if (last.role === 'user') return { tool: mood === 'typo' ? 'getSeat' : 'getSeats', input: { day: 'Saturday' } };
  if (last.tool === 'getSeats' && last.result.seats > 0) return { tool: 'moveBooking', input: { name: 'Sam', day: last.result.day } };
  if (last.tool === 'getSeats') return { tool: 'getSeats', input: { day: 'Sunday afternoon' } };
  if (last.tool === 'moveBooking') return { text: last.result.ok ? `All moved. See you on ${last.result.day}.` : `Not moved yet: ${last.result.error}` };
  return { tool: 'getSeats', input: { day: 'Saturday' } };
}
```

agent.mjs:

```js
import { askModel } from './fake-model.mjs';

const seats = { Saturday: 0, 'Sunday afternoon': 2 };
const tools = {
  getSeats: ({ day }) => ({ day, seats: seats[day] ?? 0 }),
  moveBooking: ({ name, day }) => {
    seats[day] -= 1;
    return { ok: true, name, day };
  },
};

const mood = process.argv[2]; // leave it out, or write circles or typo
const messages = [{ role: 'user', content: "I can't come on Sunday morning, please move me" }];
const next = await askModel(messages, mood);
console.log(next);
```

Run it with `node agent.mjs`.

### Quick checks

1. (Step 2) How does the loop know the job is done?
2. (Step 3) A tool wants a date and the model fills in “next week”. Should the program stop?
3. (Step 4) Is it enough to limit the number of steps?

### Goals

- Write the core loop of an agent without a framework.
- Have a way of dealing with it when it goes round in circles, makes a mistake or wants to change something.

### Leave out

Several tools at once, long-term memory, several agents, and carrying on after a power cut.

### References

<https://www.anthropic.com/research/building-effective-agents>
<https://developers.openai.com/api/docs/guides/function-calling>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Go one round by hand: run the tool it wants, put the result into `messages` and ask again | It now wants to look at “Sunday afternoon” |
| 2 | Turn it into a loop that ends when text comes back, with 6 steps at most | It prints “All moved. See you on Sunday afternoon.” |
| 3 | Try `typo`. If the name of the tool is wrong or something goes wrong inside it, hand the error back | The program doesn't break off. It picks a tool that exists and gets there in the end |
| 4 | Try `circles`. The same tool with the same input stops the third time | It stops the third time, I can say why, and there's a sentence for the user |
| 5 | Ask a person before `moveBooking` does anything, and put every step into `trace` | After an n the number of places is unchanged. At the end it prints a record of the steps that I can read |

### Tutor notes and answer key (for the AI only)

**Step 1**

No loop yet. Push it one step by hand to see what's passed along. The model doesn't remember anything. It can “think further” because I put the result into messages. Hints: `const result = tools[next.tool](next.input)`. `messages.push({ role: 'tool', tool: next.tool, result })`. Call `askModel(messages, mood)` once more.

Ask before moving on: Why does it want to look at Sunday afternoon this time?

Listen for: It saw that Saturday has 0 places. With a real API, the note it wrote has to go back in as well.

**Step 2**

What I just pushed by hand, a loop now pushes. There are two ways out. If it gives text, it's done. If the steps run out, it hasn't managed, and then it has to say something too. Hints: `for (let step = 1; step <= 6; step++)`. If next.text has something in it, print it and break. Put the loop in a function and it's clearer to leave with return.

Ask before moving on: Why not write `while (true)`?

Listen for: If it never gives any text, it never stops, and neither does the money.

**Step 3**

When a person gets a name wrong, you tell them it doesn't exist. You don't walk out. It's the same with the model. An explanation of what went wrong is a result too. Hand it back, and it can often put itself right. Hints: See first whether `tools[next.tool]` exists. If not, `result = { error: 'no such tool. There is: getSeats, moveBooking' }`. If it does, wrap running it in try...catch.

Ask before moving on: Is it a good idea to hand back the whole error with the file paths?

Listen for: No. It's too long and may carry things it shouldn't see. One useful sentence is enough.

**Step 4**

Sometimes it looks up the same thing over and over. 6 steps would stop it, but noticing earlier is cheaper. Put the tool's name and input together in one string and count how often it's turned up. Hints: `const key = JSON.stringify([next.tool, next.input])`. Count with an object. The third time, don't run it and return a sentence instead.

Ask before moving on: When it stops, what does it tell Sam?

Listen for: How far it got, what it couldn't do and who to ask now. “Something went wrong” isn't enough.

**Step 5**

It can look up places freely. Before it touches someone's booking, a person has to say yes. Make a list of the tools that need asking and check it in the loop, in one place. Don't leave it to the model to ask. Hints: `const needsYes = new Set(['moveBooking'])`. Put everything in the question: Move Sam to Sunday afternoon, OK? If the answer's no, the result is `{ ok: false, error: 'the user did not agree' }`. For each step, `trace.push({ step, tool, input, result })`.

Ask before moving on: What questions can you answer with this trace?

Listen for: Which steps it took, why it moved the booking to Sunday afternoon and at which step it stopped.

Quick checks: 1. The model sends back text and doesn't ask for another tool. 2. No, hand back what was wrong and let it put that right. 3. No. Look at the money, the time and whether it's going round in circles too.

Watch for not putting the result back into messages, so it starts from the beginning each time, for asking a person only after it's been done, and for ending quietly at the limit, so the user sees nothing.

### Explain it back

Without looking at the code, draw the loop and mark the three places where it stops. And how does an agent loop work?

For the AI only: When it's done, when the steps run out, and when it's going round in circles. If the user doesn't agree, the change isn't made and the loop still goes on to its last sentence. The model picks a tool, my code runs it and sends the result back, and it repeats until the model is done or hits a limit.

### Next

When a framework helps
