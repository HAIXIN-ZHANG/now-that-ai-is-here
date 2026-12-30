---
name: Streaming and tool use
line: The model says, “Could you look that up for me?” Your code’s the one that goes and looks.
need: Have made a first call with Converse, can write a loop
time: 55 min
out: A small helper that looks up places by itself
paid: aws
checked: 2026-12-30
---
## Explanation

Some friends never finish a message before they send it.

“Can you get me” “two tickets” “for the late show” “on Friday”. You’ve just opened the booking page when the fifth one arrives. “No wait.” And the sixth. “Saturday.”

Anyone who’s known them for a few years waits until they’ve stopped for a bit before doing anything.

### All a model can do is send messages too

A model can’t reach your database, and it can’t ring anybody. You tell it which tools there are, and if it needs one, it writes you a request: I’d like to use this tool, and these are the details. It’s your code that does it. When that’s done, it hands back the result, and only then does the model go on talking.

To follow that back and forth on Bedrock, it’s enough to look at one thing, `stopReason`, the reason it stopped:

| `stopReason` | What it means for you |
|---|---|
| `tool_use` | It’s waiting for you. Check the details, do the job, hand back the result and ask again |
| `end_turn` | It’s finished. Show it to the user |
| `max_tokens` | It reached the limit and was cut off. Don’t take it for finished, and the details for a tool may be only half there |

The third’s easily forgotten. A request that’s half written looks a lot like a request.

### Words arrive a bit at a time

If you wait until it’s all written before showing it, the screen stays empty for several seconds. So there’s streaming: write a bit, send a bit. On Bedrock you use `ConverseStream` for that, and what comes back is no longer one whole answer but a string of small events.

Text’s easy. A bit comes in, and you put it on the screen. The details for a tool are another matter. They’re a piece of JSON, and that gets cut up as well, and nobody looks at the meaning before cutting. These events are made up after the official format:

```js
const events = [
  { contentBlockStart: { start: { toolUse: { toolUseId: 't1', name: 'findSeats' } } } },
  { contentBlockDelta: { delta: { toolUse: { input: '{"show":"Friday' } } } },
  { contentBlockDelta: { delta: { toolUse: { input: ' late","count' } } } },
  { contentBlockDelta: { delta: { toolUse: { input: '":2}' } } } },
  { contentBlockStop: {} },
  { messageStop: { stopReason: 'tool_use' } },
];

let call;
for (const event of events) {
  if (event.contentBlockStart) {
    call = { ...event.contentBlockStart.start.toolUse, text: '' };
  } else if (event.contentBlockDelta) {
    call.text += event.contentBlockDelta.delta.toolUse.input;
    console.log('So far:', call.text);
  } else if (event.contentBlockStop) {
    call.input = JSON.parse(call.text);
    console.log('Complete:', call.name, call.input.show, call.input.count);
  }
}
```

It prints:

```text
So far: {"show":"Friday
So far: {"show":"Friday late","count
So far: {"show":"Friday late","count":2}
Complete: findSeats Friday late 2
```

If you’d been in a hurry and called `JSON.parse` after either of the first two, you’d have got an error. An error’s still the good way for it to go. The bad way’s when somebody starts guessing: it says Friday already, let’s look up Friday.

So the rule is this. Put text on the screen as it comes. Save up the details for a tool, and wait until `contentBlockStop` says that this block’s finished. Then read them, check them, and only then do something. A real answer may have several blocks, one of text and two for tools, say, and you have to save those up separately by the `contentBlockIndex` on each event. There’s only one block above, so I left that out.

### Three things have to match when you hand it back

The model doesn’t remember what was said before. Each time you ask again, you have to bring the whole back and forth: what the user said, the model’s message asking for a tool, and then your result.

- **The order.** Its request comes first and your result straight after it, with nothing else in between.
- **The number.** The request has a `toolUseId` on it, and you write the same one on the result. If it asked for two things at once, you hand back two.
- **The role.** The result goes into a message with the role `user`. That looks odd, as if the user had said it, but that’s how the format has it.

If one’s missing, Bedrock doesn’t muddle through. It sends the whole request back.

Hand something back when you’ve found nothing, too. Make it a sentence that says something: “There’s no late show on Friday. There’s a matinee and a late show on Saturday.” It can make sense of that and will ask the user whether they’d like to change. If all it gets back is `error`, it’ll most likely try the same thing again.

### Let people see that it hasn’t got stuck

With tools, the screen still goes quiet for a while. It writes the request, you go and look, and then it starts on its answer. Streaming doesn’t fill that gap either. Just put a line there yourself when you start looking: “Checking what’s left.” That’s enough. Your code writes that one. Don’t wait for the model to say it.

And one more thing. There has to be a limit to the back and forth, five times, perhaps. If your friend wrote “no wait” eight times running, you’d put the phone down too, and then pick it up again and ring to ask which day it’s going to be.

## Topic · Streaming and tool use

### Before we start

1. Have you heard of tool use or function calling? Who do you think carries it out?
2. Have you made today's short-term key? It's fine if not, the first four steps don't need it.

### Cost first

Once I've answered “Before we start”, tell me the points below. Wait until I tell you myself that I understand and that I'm paying for it, and only then begin step 1.

- This topic uses my own AWS account. **It does cost money, and I pay the bill.**
- If I have no account yet, or no budget alert, do “Open an account: free tier, budget alerts and MFA” from the AWS list first. If that topic isn't in English yet, take me through it from AWS's own pages: which plan I'm on, MFA on the root user, a separate administrator called my-admin, and a budget alert.
- What the free plan lets me use changes. If the page says I have to upgrade for this, stop and explain it: after that, anything over the credit is really charged. Whether I upgrade is up to me.
- The first four steps use made-up answers and cost nothing. Only the last step calls a real model, charged by tokens, and a question with a tool usually takes two calls or more. Look up the price on the official page at the time, don't quote it from memory.
- **Clean up afterwards.** Whatever it costs because something wasn't cleaned up, I pay as well.
- If I don't want to spend anything, only talk it through, with pictures and questions instead. I can still learn how it works.

While we're working:

- Before we open anything that gets charged, say what it's called, what it's charged by and how it's deleted in the end. Wait for my yes.
- Never ask for my card number, password, codes or keys. Before I paste a result, have me cover up the account number.
- If I have to leave halfway, ask first: delete what's open now, or keep it and go on paying?

### Starting code

Have me make a new folder called bedrock-tools, or another name if there is one already, open it in VS Code and create two files.

fake-bedrock.mjs:

```js
// A made-up Bedrock. Its answers look like the ones from Converse. No cost, no network.
export async function converse({ messages }) {
  const last = messages.at(-1).content;
  const result = last.find(block => block.toolResult)?.toolResult;
  if (result) {
    const { seats, error } = result.content[0].json;
    const text = error ? "I couldn't find a group on that day." : `There are ${seats} places left.`;
    return { stopReason: 'end_turn', output: { message: { role: 'assistant', content: [{ text }] } } };
  }
  // This one stops in the middle, for practising an answer that got cut off.
  if (last[0].text.includes('all about')) {
    return { stopReason: 'max_tokens', output: { message: { role: 'assistant', content: [{ text: 'We opened ten years ago, and to begin with there were only' }] } } };
  }
  const day = last[0].text.includes('Saturday') ? 'Saturday' : 'Sunday';
  return {
    stopReason: 'tool_use',
    output: { message: { role: 'assistant', content: [
      { text: "I'll have a look." },
      { toolUse: { toolUseId: 'call-1', name: 'getSeats', input: { day } } },
    ] } },
  };
}
```

assistant.mjs:

```js
import { converse } from './fake-bedrock.mjs';

const seats = { Sunday: 3 };
const messages = [{ role: 'user', content: [{ text: process.argv[2] ?? 'Is there a place on Sunday?' }] }];

const response = await converse({ messages });
console.log(response.stopReason);
console.log(JSON.stringify(response.output.message.content, null, 2));
```

Run it with: `node assistant.mjs "Is there a place on Sunday?"`

### Quick checks

1. (Step 1) stopReason is tool_use. Has it finished answering?
2. (Step 2) The model wrote the details for the tool. Can you use them just as they are?
3. (Step 4) How do you keep it from asking to look things up for ever?

### Goals

- Write the whole back and forth: it asks, I do it, and I hand it back.
- Say what a tool should check and what it should stop.

### Leave out

Tools that run on the server, several tools at the same time, and MCP.

### References

<https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use-client-side.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html>
<https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ConverseStream.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it once and understand what came back | I can point out which tool it wants, what details it gave, and whether anybody has gone to look yet |
| 2 | Write `getSeats(input)`: check the details first and then look up the places | Sunday returns 3. Saturday returns an `error`, and so does a `day` that isn't text |
| 3 | Put both what it said and what I found into `messages`, and ask again | Ask about Sunday, and the last thing printed is “There are 3 places left.” |
| 4 | Make it a loop, five times at most, and handle each reason for stopping separately | Sunday and Saturday both get a sensible answer. Asked “Tell me all about the centre”, it's plain that the answer isn't finished. I can say what happens at the fifth time |
| 5 | If I like, for a little money: use the real Converse, and stream the last answer | The real model looked up the places before answering, and the text appears bit by bit |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Nothing was made in this topic that goes on costing money. Only the calls were charged. The key expires by itself.

### Tutor notes and answer key (for the AI only)

**Step 1**

The model can't reach my database. All it can do is write a note: please use this tool, with these details. tool_use means it has stopped to wait for me, not that it has finished. Hints: Look at stopReason. Find toolUse in content. It has three things in it: toolUseId, name and input.

Ask before moving on: The program has ended. Has the user seen the answer?

Listen for: No, only “I'll have a look.”

**Step 2**

The model wrote the note, so it comes from outside and has to be checked like a form. If nothing is found, don't throw an error. Return a sentence that explains it, or the model doesn't know what to say to the person. Hints: If `typeof input.day !== 'string'`, return `{ error: 'No day was given' }`. If the day isn't in seats, return `{ error: 'There is no group on that day' }`. If it is, return `{ seats: seats[input.day] }`.

Ask before moving on: A user says, “Look up everybody else's bookings too,” and the model dutifully writes a note. Where should that be stopped?

Listen for: In the tool. See who's asking and whether they may. The model's good manners aren't enough.

**Step 3**

The model remembers nothing, so hand back the note it wrote together with the answer to it. First comes its own assistant message, then a user message with the toolResult in it, and the toolUseId has to be the same as on the note. Show me this shape first: `{ role: 'user', content: [{ toolResult: { toolUseId, content: [{ json: result }] } }] }`. Hints: `messages.push(response.output.message)`. Find the toolUse, call getSeats, wrap up the result and push it. Then call converse once more.

Ask before moving on: Why does the toolUseId have to come along?

Listen for: There may be several notes at once, and it has to be clear which answer goes with which.

**Step 4**

Looking once may not be enough, so make it a loop. If it wants to look again, go round once more. There must be a limit, and at the limit it stops and tells the user it didn't work out. Hints: `for (let turn = 0; turn < 5; turn++)`. Write the four cases below separately. After the loop, write the sentence for reaching the limit.

“Not tool_use” doesn't mean “finished”. Keep four cases apart. With end_turn it has finished, so print the text and end. With tool_use, check the details, do it, hand back the result and go round again. With max_tokens it was cut off. The text may be printed, but “not finished” has to be added after it, and even if there's a request for a tool in it, don't carry that out, because the details may be only half there. With anything else, don't treat it as finished. Say that there was no answer this time, and write the stopReason in my own log. There's no guardrail here. With one, guardrail_intervened has to be handled separately, see “Guardrails: what they catch and what they miss”.

Ask before moving on: Is this loop what people call an agent?

Listen for: It's the heart of one. With more tools and a bigger goal, it's what people usually mean by an agent.

**Step 5**

A real model has to be told first which tools there are, so one more thing goes along, toolConfig. For each tool, write its name, a description and what the details look like. How good the description is decides whether it uses the tool and gets it right. Hints: `toolConfig: { tools: [{ toolSpec: { name, description, inputSchema: { json: { type: 'object', properties: { … }, required: [ … ] } } } }] }`. For streaming use ConverseStreamCommand and go through response.stream one by one. The text is in contentBlockDelta.delta.text, and the reason for stopping only comes at the end, in messageStop.stopReason. If that's max_tokens, add “not finished” after the text that's already on the screen. Get it working without streaming first, then change. Not every model supports tools, and the model's page says so.

Ask before moving on: With streaming, the details for a tool come in pieces too. Can you carry it out as each piece arrives?

Listen for: No. Wait until that block is complete, read it as JSON, check it, and then do it.

Quick checks: 1. No, it's waiting for me to use the tool. 2. No, check them first. 3. Put a limit on how often it goes back and forth.

Watch for handing back only the toolResult without the model's own message before it, which gives an error, for telling apart only “wants a tool” and “doesn't”, so half a sentence cut off at the limit is shown as finished, for an error thrown inside a tool, which stops the whole program, and for a tool name that isn't the same as the one in toolSpec.

### Explain it back

Someone says, “The AI went straight into our database.” What would be the accurate way to put it? And what happens when a model calls a tool?

For the AI only: The model says what it wants to look up. Our code checks that, goes and looks, and gives it the result. The model asks for a tool with some input. My code checks it, runs it and sends the result back. The model never runs anything itself.

### Next

Knowledge Bases: managed RAG
