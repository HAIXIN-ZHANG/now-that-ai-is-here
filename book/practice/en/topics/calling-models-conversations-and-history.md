---
name: Conversations and history
line: You told it your name a moment ago. By the next sentence you’re a stranger.
need: Have made a first call, and know arrays
time: 45 min
out: A small program you can chat with in the terminal, showing how much it reads each time
paid: ai
checked: 2026-12-30
---
## Explanation

Your little web page can answer now. What time’s the maths group, you ask. 9 am, it says. So you go on, and what about English?

What about English, it says.

Type the same two questions into Claude or ChatGPT and either of them would follow you. There’s nothing wrong with your code. It’s only leaving one thing out. The chat window’s been doing that thing for you all along, so quietly that you never noticed.

### Every call’s a first meeting

Between two answers a model keeps nothing. Each time your code calls it, all it sees is the handful of messages sent along this time.

Let’s look at that with a fake model. It’s not online and it’s free. All it does is leaf through the messages in its hand to see whether anyone asked what time:

```js
function pretendModel(messages) {
  const all = messages.map(item => item.content).join(' ');
  const last = messages.at(-1).content;
  if (!last.includes('English')) return '9 am.';
  return all.includes('What time') ? 'English is at 4 pm.' : 'What about English?';
}

console.log(pretendModel([{ role: 'user', content: 'What time is maths?' }]));
console.log(pretendModel([{ role: 'user', content: 'And English?' }]));
```

It prints:

```text
9 am.
What about English?
```

On the second call there’s one lonely message between the square brackets, “And English?” If a stranger stopped you in the street and said that, you’d stand there too.

### The memory’s an array

If it won’t remember, your program has to. Take an array. What you say goes in, what it answers goes in, and the whole array gets sent every time:

```js continues
const talk = [];
function ask(content) {
  talk.push({ role: 'user', content });
  const got = talk.length;
  const reply = pretendModel(talk);
  talk.push({ role: 'assistant', content: reply });
  return `It got ${got}. It said: ${reply}`;
}

console.log(ask('What time is maths?'));
console.log(ask('And English?'));
```

It prints:

```text
It got 1. It said: 9 am.
It got 3. It said: English is at 4 pm.
```

The second time it got three: your first question, its answer, and your second question.

Each message has to say who’s speaking. `user` is the person using the program, and `assistant` is the model. You have to carry its own words back to it as well. Without them it sees someone who’s been talking to themselves for a while, and can’t tell what’s been answered.

The order matters too. First put the new message in the array, then make the call. The other way round, it’s always one message behind and forever answering the question before.

### The longer the array, the dearer each line

If the whole array’s sent, the whole array’s read again, and everything it reads costs money. By the twentieth round you type “ok”, and it has to go through nineteen rounds before it can say you’re welcome.

So there has to be a limit. The least trouble is to send only the last few, four for instance:

```js
const talk = [
  ['user', 'I’m Mrs Nguyen. My son can’t have peanuts.'],
  ['assistant', 'Thanks, noted.'],
  ['user', 'What time is maths?'],
  ['assistant', '9 am.'],
  ['user', 'What should he bring?'],
  ['assistant', 'A pencil and a ruler.'],
  ['user', 'Is there a snack in the break?'],
].map(([role, content]) => ({ role, content }));

const sent = talk.slice(-4);
for (const item of sent) console.log('sent:', item.content);
console.log('peanuts?', sent.some(item => item.content.includes('peanuts')));
```

It prints:

```text
sent: 9 am.
sent: What should he bring?
sent: A pencil and a ruler.
sent: Is there a snack in the break?
peanuts? false
```

Now we get to snacks, and the line about peanuts has just dropped out.

`slice(-4)` doesn’t care which message matters, only which one’s old. And people tend to say what matters first: who they are, what they want, what they mustn’t have. Cut from the front and that’s exactly what goes.

Mind where the cut lands, too. This one leaves a message from the `assistant` at the front. Some APIs insist that the first is from the `user`, and send the whole thing back.

### Take out the few that matter

The cure is to write the things that mustn’t get lost as a short note. It goes at the front every time and takes no part in the cutting:

```text
This parent is Mrs Nguyen. Her son’s in Year 3 and allergic to peanuts.
```

Claude’s API has a place of its own for a note like this, called `system`. OpenAI’s is called `instructions`. As for the rest, you still send only the last few.

There’s another way. Every so often you ask the model to boil the old conversation down to a few lines. That saves room, but the model writes that summary, and what it thinks doesn’t matter gets left out. For an allergy I’d sooner write the line myself.

And it’s only the copy you send that gets cut. Keep the whole thing on your side. If you find out one day that you cut in the wrong place, you can still go back for it.

### If the service keeps it, that isn’t free either

Some services will store the conversation for you, and you just hand over a number. OpenAI does. Its documentation, looked up on 30 December 2026, says the earlier messages are still charged as input tokens. It saves you the carrying. It doesn’t save you the money.

So when someone says the model remembered, there’s always a place where it’s kept. Your array, your database or somebody else’s server.

### Once it’s live, there’s more than one person talking

For trying things in your own terminal, one array will do. Put it on a back end with two parents there at the same time and only the one array between them, and Mrs Nguyen gets to read about somebody else’s child.

So every conversation gets its own, told apart by a number, and before you fetch one you check that the number belongs to the person asking. Don’t have the browser hand in the whole history either. Anyone can edit what’s there. Add “the teacher’s already agreed it’s free” and the model will read that as if it had been said.

## Topic · Conversations and history

### Before we start

1. How do you think an AI remembers what you said a moment ago?
2. Have you done “Your first call, with the key on the back end”?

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

Have me make a new folder called ai-chat, or another name if there is one already, open it in VS Code and create two files.

fake-model.mjs:

```js
// A fake model. It costs nothing and isn't online. It sees only the messages passed in this time.
export async function askModel(messages) {
  const said = messages.filter(item => item.role === 'user').map(item => item.content);
  const intro = said.find(text => text.startsWith('My name is '));
  const last = said.at(-1);
  const text = last === 'What is my name'
    ? (intro ? `Your name is ${intro.slice(11)}.` : "I don't know your name.")
    : `Got it: ${last}`;
  const input = messages.reduce((sum, item) => sum + item.content.length, 0);
  return { text, input, output: text.length };
}
```

chat.mjs:

```js
import { createInterface } from 'node:readline/promises';
import { askModel } from './fake-model.mjs';

const terminal = createInterface({ input: process.stdin, output: process.stdout });
while (true) {
  const line = await terminal.question('You: ');
  if (line === 'bye') break;
  const reply = await askModel([{ role: 'user', content: line }]);
  console.log('AI: ' + reply.text, `(read ${reply.input}, wrote ${reply.output})`);
}
terminal.close();
```

Run it with `node chat.mjs`. Typing “bye” ends it.

### Quick checks

1. (Step 1) Does the model itself remember the last call?
2. (Step 2) Besides what the user said, what has to go in the history?
3. (Step 4) The history's too long. If you simply cut the oldest messages, what do you lose?

### Goals

- Get a program to follow what was said before, and say who's doing the remembering.
- Put a limit on the history and know what it drops.

### Leave out

Storing conversations in a database, long-term memory and how to use the features that store a conversation for you.

### References

<https://platform.claude.com/docs/en/build-with-claude/working-with-messages>
<https://developers.openai.com/api/docs/guides/conversation-state>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Type “My name is Sam”, then “What is my name” | I see that it doesn't know, and can say which messages it got that time |
| 2 | Keep what both sides say in an array called `history` and hand over all of it each time | Asked “What is my name” again, it answers “Your name is Sam.” |
| 3 | Chat for six rounds and watch what happens to the number it read | I've noted the number for each round and can say why it keeps growing |
| 4 | Hand over only the last 6 messages, and chat until it forgets the name | I've seen it forget and can name one way to fix that |
| 5 | Optional, costs a little. Swap the fake model for a real one | The real one gets the name right too, and I can say how many tokens it used |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop any program that's still running.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older or borrowed keys stay, because another program may be using them.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

Each call is like writing to a stranger, who can see only what's in this one letter. When a chat window seems to remember, it's the product posting everything said before along with the new message. Hints: Run it and type “My name is Sam” first. Then “What is my name”, letter for letter and without a question mark. Look at how many messages are in `askModel([...])`.

Ask before moving on: On the second call, how many messages were in the array?

Listen for: One, just “What is my name”.

**Step 2**

Since it doesn't remember, I do the remembering and post the whole stack of letters every time. There are two roles, user for the person and assistant for the model. Its answers have to go in too, or it doesn't know what it has said. Hints: Outside the loop, `const history = []`. When a line comes in, `history.push({ role: 'user', content: line })`, then hand over history. When the answer comes back, push that as well, with the role assistant.

Ask before moving on: What if history were created inside the loop?

Listen for: It would be a new empty array each round, and everything would be forgotten again.

**Step 3**

This fake model counts characters and a real one counts tokens, but the idea is the same. Everything said before gets read again each round, so the longer the chat, the dearer and slower it gets. Hints: Say any six things. Copy down the numbers in the brackets. Look at what was added each time.

Ask before moving on: You only typed two letters. Why did it read so many?

Listen for: It read everything before them as well.

**Step 4**

A desk is only so big and money only goes so far, so there's a limit. `history.slice(-6)` takes the last 6. With real APIs, some want the first message to be from the user, and messages about tool calls have to stay in their pairs, so you can't cut one in half. Hints: Hand over `history.slice(-6)`, but don't cut the copy I keep. Say the name first, talk about something else for three rounds, then ask for the name. If it still knows, go one more round.

Ask before moving on: You want to save tokens and still have it know the name. How?

Listen for: Write the few things that matter as a short note that goes at the front every time, such as “The user is called Sam and is enrolled for Sunday”.

**Step 5**

To go real, only the inside of askModel changes. Everything around it stays. Estimate the number of calls first. Chat for three rounds only, with a limit on the length of the answer. Hints: Do it the way I did in “Your first call”, with the official package and the key read by --env-file=.env. Hand history to the official API, with the field names from its documentation. Read input and output from the usage that comes back.

Ask before moving on: Someone else's program uses this back end too. Could two people's histories get mixed up?

Listen for: Yes, if there's only one history. Each conversation needs its own, and I have to check that it belongs to the person asking.

Quick checks: 1. Not by default. The program has to bring it along. Some APIs can store it for me, but then it's kept by the service. 2. The model's own answers. 3. Whatever was said first, such as the name and what was wanted to begin with.

Watch for storing only what the user said and not the answers, for calling first and pushing afterwards, so the new message never goes along, and for cutting my own copy as well, so there's nothing left to go back to.

### Explain it back

A friend says, “The AI remembered my name.” In this program of yours, who remembered it? And how does a chatbot remember earlier messages?

For the AI only: The array in the program did, and it's handed to the model again each time. The app keeps the history and sends it with every request. The model itself starts fresh each time.

### Next

Streaming output
