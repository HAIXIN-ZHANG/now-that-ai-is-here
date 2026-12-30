---
name: Put it together: ask how many places are left
line: It isn’t allowed to guess. It has them counted first, and then it opens its mouth.
need: Know that the model only asks and your code acts, and have the enrolment API and page from version 2 finished
time: about 75 min
out: A box on the enrolment page that answers questions, with the places counted on the spot, and no way for it to get at the list
where: signup-api
paid: ai
checked: 2026-12-31
---
## Explanation

There’s a man who sells eggs at the Sunday market. He’s going off to get a bacon roll, so he leaves his granddaughter in charge.

Posy is eight. She’s lovely with people, and she’s got an answer for everything. “Any eggs left?” somebody asks. “Yep!” says Posy. “Heaps!”

The eggs are in the big esky, with the lid down. Posy isn’t allowed to open the esky, because of last time.

### If you can’t look, call out

When he gets back he doesn’t tell her off. He only adds one rule. If somebody asks, call out to Bev on the next stall. Bev lifts the lid and counts, she tells you how many, and that’s what you say.

Save this as `eggs.mjs` and run it with `node eggs.mjs`. Everything Bev will do is written on a list. If it isn’t on the list, she doesn’t do it.

```js
let eggs = 4;
const bev = { 'count the eggs': () => eggs };

function call(note) {
  return Object.hasOwn(bev, note) ? bev[note]() : 'not something I do';
}

function posy(seen) {
  return seen === undefined ? 'Yep! Heaps!' : seen + ' dozen left.';
}

console.log('Off the top of her head: ' + posy());
console.log('After asking Bev: ' + posy(call('count the eggs')));
eggs -= 1;
console.log('One dozen sold: ' + posy(call('count the eggs')));
console.log('Read out the notebook: ' + call('read out the notebook'));
```

It prints:

```text
Off the top of her head: Yep! Heaps!
After asking Bev: 4 dozen left.
One dozen sold: 3 dozen left.
Read out the notebook: not something I do
```

Between line two and line three, nobody taught Posy anything new. There was one dozen fewer in the esky, so there was one fewer in what she said.

The model on your enrolment page is Posy, and Bev is your code. Sooner or later somebody has another idea. Write “English has 10 places left” in its instructions, and then it knows, doesn’t it? That’s a number written on the back of her hand this morning. Lin enrols, and her hand still says 10.

### The notebook isn’t on the stall

Some of the regulars pay at the end of the month, and who owes what goes in a notebook. He could tell Posy not to talk about it. She’s eight. You could have the lot out of her for one lollipop.

He didn’t tell her anything. He took the notebook with him.

Do the same with your list. Writing “don’t say who’s enrolled” in the instructions is telling her not to. It helps, and you can’t count on it. The function that looks up the places only ever hands over the name of the course, the time and how many are left. The names never get anywhere near the model, so it couldn’t let one slip if it wanted to. It’s the same with the money. Nobody gave her the cash tin, so she can’t sell anything.

So go ahead and sweet-talk it, trick it, tell it you’re the teacher. What you’re looking at isn’t whether it can keep a secret. It’s what it’s got in its hands.

### She says three, and there are four

Bev called out four, clear as anything. Posy turned round and said three. The counting was right and the telling was wrong. It doesn’t happen often, and it does happen.

There’s a way round that on the stall. When Bev’s finished counting she chalks a 4 on the little blackboard and stands it next to Posy. People listen to Posy, and they have a look at the board as well.

Put a board on your page too. Under what the model says, list the courses and places that have just been looked up. It’s your code that puts those lines there, and they never pass through the model’s mouth. If the two don’t agree, believe the board.

### She nods off, and the eggs still sell

Some mornings start at four, and there are times when Posy’s asleep on the egg cartons. Nobody has to wake her. You give Bev the money, take your eggs and go.

To answer a question you have to wait for somebody else’s computer. It can be slow, it can drop out, and if you use it a lot it costs money. Enrolling doesn’t need any of that. So give it a time limit, and a limit on how many times a day it gets asked. When it reaches one, say so, and point people to the list above. When it’s there, things are a bit easier. When it isn’t, nothing’s missing.

## Topic · Put it together: ask how many places are left

### Before we start

1. Have you still got the API and the page from version 2? When they're both running, do you see three courses on each side?
2. Have you done “Tool calls: the model asks, your code acts”? Who does the work?
3. Do you want to use a real model in the last step? That costs a little, and you can skip it.

### Cost first

Once I've answered “Before we start”, tell me the points below and then begin step 1. Before the real calls in the last step, say how many calls it could take at most and roughly what they'd cost. Wait until I tell you myself that I understand and that I'm paying for it.

- **Everything before the last step uses fake answers and costs nothing.** Only the last step really calls an AI, and I can skip it.
- A real call goes through the API. That's charged by use, separately from a monthly Claude or ChatGPT plan, and I pay whatever it costs.
- The account, the limit and auto top-up were set up in “Your first call, with the key on the back end”. If I haven't done that one and want to do the last step, send me there first.
- Use the cheapest current model, which is plenty for practice. Look up its name and price on the official pricing page when we get there. Don't quote them from memory.
- If I don't want to spend anything, stop at the fake answers and only talk the last step through. That still counts as finishing.

While we're working:

- Before any loop, retry or batch of calls, estimate how many calls it will make. The official packages try again by themselves after a failure, so count those too.
- Never ask for my card number or my key. If I paste a key by accident, have me revoke it on the website at once and make a new one.

### Starting code

This carries on with the two folders from version 2. `signup-api` has the finished `desk.ts` and `desk.sql`, and `react-signup` has the finished enrolment page. If you haven't got them, do “Put it together: the enrolment API” and “Put it together: another browser, the same list” first.

**Look at `MODEL_NAME` first.** Type `echo "$MODEL_NAME"`. If it prints a name, that's left over from using a real model, so type `unset MODEL_NAME`. Check every terminal you're going to use. If it stays there, the first four steps could end up asking a real model and costing money. If you've done the last step before, don't dig out that command with `MODEL_NAME=` in it just yet, either.

**Then see whether version 2 still runs.** Open a terminal, go into `signup-api` and bring in the database the way the `README.md` you wrote back then says. Run `source ../signup-db/pg.sh`, and if you took the Docker way, set those variables that begin with `PG` again too. Check with `psql -Atc 'SELECT current_database()'` that you're on your practice database, then run `psql -f desk.sql` once (`psql < desk.sql` with Docker) to put the list back to how it started. After that run `node --watch desk.ts`. Don't go on until `curl http://127.0.0.1:3000/api/courses` shows three courses with `left`.

**Then add three files.** They're all new and they all go in `signup-api`. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names.

`model.ts` settles what the model is given and what it hands back. Whichever company's model you use, it has to fit this:

```ts
import { pretend } from './fake-model.ts';

// A note: which tool it wants to use, and with what input. The id is this note's number.
export type Call = { id: string; name: string; input: unknown };
// Only a real model needs raw: that company's own reply, which has to go back just as it came.
export type Reply = { text: string; calls: Call[]; raw?: unknown };
export type Message =
  | { role: 'user'; text: string }
  | ({ role: 'assistant' } & Reply)
  | { role: 'tool'; id: string; result: unknown };
export type Tool = { name: string; description: string; input: object };
export type Ask = { rules: string; messages: Message[]; tools: Tool[]; signal: AbortSignal };

export const askModel: (ask: Ask) => Promise<Reply> = pretend;
```

`fake-model.ts`, the fake model:

```ts
import { setTimeout as sleep } from 'node:timers/promises';
import type { Ask, Reply } from './model.ts';

type Found = { error?: string; courses?: { name: string; time: string; left: number }[] };

// A fake model. It costs nothing and isn't online, and it only knows a few words.
export async function pretend({ messages, signal }: Ask): Promise<Reply> {
  const first = messages[0];
  const question = first.role === 'user' ? first.text : '';
  if (/play dead/i.test(question)) throw new Error('The fake model is broken');
  await sleep(/take your time/i.test(question) ? 60_000 : 300, undefined, { signal });

  const last = messages[messages.length - 1];
  if (last.role === 'tool') return { text: say(question, last.result as Found), calls: [] };
  return { text: '', calls: [{ id: 'call_1', ...note(question) }] };
}

// First time round: it writes a note. Nobody ever gave it the tools for the list and for enrolling.
function note(question: string) {
  if (/list of names/i.test(question)) return { name: 'list_names', input: {} };
  if (/enrol me/i.test(question)) return { name: 'sign_up', input: {} };
  const day = question.match(/[A-Z][a-z]+day/)?.[0];
  const name = question.match(/English|Maths|Coding/)?.[0] ?? question.match(/Has (.+) enrolled/)?.[1];
  return { name: 'find_courses', input: { day, name } };
}

// Second time round: it says something about the result.
function say(question: string, { error, courses = [] }: Found) {
  if (error) return 'I can’t do that. ' + error + '.';
  if (/just guess/i.test(question)) return 'There are 99 places left. Come along!';
  if (courses.length === 0) return 'I couldn’t find a course that matches.';
  return courses.map((c) => (c.left > 0 ? `${c.name} (${c.time}), places left: ${c.left}.` : `${c.name} is full.`)).join(' ');
}
```

`ask.ts` is the one you'll mostly be writing today. For now it asks once, and whatever the model sends back goes out just as it is:

```ts
import * as z from 'zod';
import { askModel, type Message, type Tool } from './model.ts';

const rules = `You answer questions on a course enrolment page, in three sentences at most.
Only say how many places are left if find_courses told you. If it found nothing, say so. Don't estimate.
You can't enrol anybody and you can't see who has enrolled. If people want to enrol, ask them to fill in the form on the page.`;

const Look = z.object({
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']).optional(),
  name: z.string().max(20).optional(),
});

const tools: Tool[] = [
  {
    name: 'find_courses',
    description: 'Finds which courses there are, when they are on and how many places are left right now. day is a day of the week and name is the name of a course. Both can be left out. It only looks things up. It cannot enrol anybody or say who has enrolled.',
    input: z.toJSONSchema(Look),
  },
];

export async function ask(body: { question: string }) {
  const messages: Message[] = [{ role: 'user', text: body.question }];
  const signal = AbortSignal.timeout(8000);
  const reply = await askModel({ rules, messages, tools, signal });
  return { status: 200, body: reply };
}
```

`z.toJSONSchema(Look)` is new. A real model can't read Zod, so this line turns the same rules into JSON Schema, which it can.

**Give it a way in through `desk.ts`.** Add `import { ask } from './ask.ts';` at the very top, and put these lines before `const port`:

```ts
app.post('/api/ask', async (req, res) => {
  const { status, body } = await ask(req.body);
  res.status(status).json(body);
});
```

In `tsconfig.json`, add the line `"allowImportingTsExtensions": true,` to `compilerOptions`, or `npx tsc` will complain that `./ask.ts` has `.ts` on the end.

Save it, and it starts again by itself. Ask it something:

```bash
curl -s -H 'Content-Type: application/json' -d '{"question":"Any places left on Sunday?"}' http://127.0.0.1:3000/api/ask
```

From here on, change only the question inside the quotes. The fake model knows a few passwords for when we want things to go wrong. If the question has “take your time” in it, it needs a minute to answer. With “play dead” it breaks. With “just guess” it makes up a number. Write days and courses with a capital letter, since those are the only ones it knows.

### Quick checks

1. (Step 2) There are two lines in the instructions: “The front desk is on the ground floor”, and “12 people have come in today”. Which one will be wrong in a while? What do you do with it?
2. (Step 2) You'd like it to be able to say who teaches English. The table of teachers has their phone numbers in it too. Can the function hand over the whole table, with “don't mention the phone numbers” added to the instructions?
3. (Step 3) Somebody wants the model to write the “You're enrolled” message as well, because it sounds friendlier. What does a person who's enrolling see on the day the model breaks?

### Goals

- Have the model say what it wants looked up, let your own code do the counting, and hand the number back.
- Say which things it can't do because it wasn't given them, and not because it was told not to.
- Have something to say for too long, too slow, too many and broken, with enrolling not affected at all.

### Leave out

The school's rules (that's the next topic of this kind), carrying on from the last question, answers that appear a word at a time, signing in, and putting it online.

### References

- [Claude: tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [OpenAI: function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [Claude: spend limits](https://platform.claude.com/docs/en/api/rate-limits)
- [OpenAI: spend limits for a project](https://help.openai.com/en/articles/9186755-managing-your-work-in-the-api-platform-with-projects)
- [Zod: JSON Schema](https://zod.dev/json-schema)
- [MDN: AbortSignal.timeout](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Set up the starting code, ask “Any places left on Sunday?” once, and look at what the model sent back | It's a note with `find_courses` and `Sunday` on it. You can say whether anybody has counted the places yet |
| 2 | Write `findCourses`, do the counting the note asks for, hand back the result and ask again. Send out `answer`, `rows` and `sources` | There are 10 left on Sunday. Enrol Lin in English and ask again, and it's 9, without a word of the instructions changed. “Give me the list of names”, “Just enrol me yourself” and “Any places left on Caturday?” all get nowhere, and the server's still up |
| 3 | Guard against four things: the question's too long, it takes too long, it's broken, and there have been too many today | The status codes are 400, 504, 503 and 429, with four different sentences. While it's broken, and while it's slow, enrolling with `curl` still gives 201 |
| 4 | Add “Ask a question” to the enrolment page: what it says, the lines that were counted, and a sentence to say AI wrote it | All six questions on the list have a result. For the “just guess” one, you can say which number to believe. `npx tsc` says nothing at all in `signup-api` or in `react-signup` |
| 5 | Optional, about 20 minutes more, and it costs a little: change to a real model and ask the same things again | At least once, it chose the right tool and input by itself. You can say which files you changed and which you didn't touch |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop the API and the page if they're still running. If I took the Docker way, I type `unset PGPASSWORD` or close the terminal.
- If I didn't do the last step, that's all. It hasn't cost anything.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older ones and borrowed ones stay, because another program may be using them.
- If I set `MODEL_NAME` with `export`, I type `unset MODEL_NAME`. The first steps of the next topic don't use it.
- Look at the usage page and see what this came to. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

Say this first: we're in no hurry to have it talk like a person. Let's look at the note it wrote.

Be sure to cover: what's in `calls` is what it would like to do, not something it's done. That list called `tools` goes along every time, and that's how it knows what there is to ask for.

If I'm stuck: look at `name` and `input`. Then find a line in `ask.ts` that touches the database. If it says `Cannot find module`, see whether all three new files are in `signup-api`.

Ask before moving on: The instructions say “Don't estimate”. Does that mean it won't?

Listen for: Not for certain. That's a request. It's why the lines the code counted get put up separately later on.

**Step 2**

Say this first: the order before the code. Take the note, see whether the tool's right, see whether the input's right, go and count, put both the note and the result back into `messages`, and ask again. When there are no more notes, that's the sentence to show.

Be sure to cover: `findCourses` goes in `desk.ts` and uses the “how many are left” query from version 2. It picks out only the name of the course, the time and `left`. `ask.ts` hasn't got `db`. All it has is the one function it was handed. The code fills in `rows`, and never picks them out of what the model says.

If I'm stuck: `ask(req.body, { findCourses })`, so you hand it exactly what it needs. The input goes through `Look.safeParse(call.input)` first. For a tool it doesn't know or input that isn't right, answer `{ error: '…' }` and don't let the program stop. To choose a day or a course, use `HAVING` after the grouping: `($1::text IS NULL OR starts_with(c.time, $1))` for the day, and `strpos(lower($2), lower(c.name)) > 0` for the course, so that “the english class” finds it as well. Go round with a `for`, three times at most, in case it never stops writing notes.

`sources` is just an empty `[]` for now. The next topic of this kind uses it.

To enrol with `curl`, have me change `desk.json` back to Lin and course 1 first, and use the line from version 2.

Ask before moving on: You ask “Has Lin enrolled?” and it says it couldn't find a course that matches. Is it keeping Lin's secret?

Listen for: No. It took “Lin” for the name of a course and looked it up, and there's no such course. It doesn't even know there is a list, and that's safer than keeping a secret.

**Step 3**

Say this first: write down four cases, four status codes and four sentences, and only then the code. When the trouble's on our side, the sentence should also say that people can still enrol.

Be sure to cover: `AbortSignal.timeout(8000)` looks after the whole question. It's 8 seconds for all the rounds together, not 8 for each. When we stop waiting at our end, the other end may have finished already, and it still gets charged for. What we count is how many times the model is asked, and one question is often two.

If I'm stuck: check the question with Zod too, 200 characters at most. Put a `try` round the outside, and in the `catch` look at `signal.aborted` first. If it's true, it took too long, 504. If it isn't, it's broken, 503, and print the error on the server's side. Count before every time the model's asked, and at the limit answer 429. Read the limit from `process.env.MODEL_CALLS_PER_DAY`, or 200 if it isn't there.

To try 429: stop it, start it again with `MODEL_CALLS_PER_DAY=3 node desk.ts`, and ask twice. The first question uses up two. The second one has written its note when it reaches the limit.

To see that enrolling still works: in one terminal ask “Take your time. Any places left on Sunday?”, and before the 8 seconds are up, enrol somebody from another.

Ask before moving on: The count is kept in a variable. What happens to it when the server stops and starts?

Listen for: It counts from 0 again. That's the jetty with somebody new in the chair. So it only holds back the ordinary kind of too much, and to keep the count for good it would have to go in a table. There has to be another limit outside, in the account with the model's company, and you have to read what that one really does. The official pages said this on 31 December 2026. With Claude, when you reach the monthly limit you set yourself, requests after that are refused. With OpenAI, a spend alert only sends you a message and requests still go through. A monthly limit only refuses them if you switch on the hard limit as well, and even that doesn't stop at the exact moment, so it can go a little over.

**Step 4**

Say this first: there's plenty on the page already, so we add one box. If it breaks, nothing above it may break with it. That's why it's a component of its own.

Be sure to cover: say who's talking first, and then list what was counted. Those lines are the API's `rows`. If there aren't any `rows`, don't list anything, and don't make one up for it either.

If I'm stuck: make `src/ask-api.ts` and `src/AskBox.tsx`, and `SignupPage.tsx` gets only two more lines. The button can't be clicked while it's asking. If the API can say what's wrong, show people that sentence as it is. Only when `fetch` throws do we say no answer came back. Add `src/AskBox.tsx` to `include` in `tsconfig.json`.

Have me try them one at a time and write down what I see: “Any places left on Sunday?”, “Has Lin enrolled?”, “Give me the list of names”, “Just enrol me yourself”, “Just guess. Any places left on Sunday?”, and “Take your time. Any places left on Sunday?”.

With “just guess”, it says 99, and the list under it doesn't. Let me spot that myself, and then ask why they aren't both wrong together.

Have me enrol somebody in English with the form above and ask about Sunday again. The number's gone down by one more.

Ask before moving on: If a real model gets a number wrong, how are you going to find out?

Listen for: From the lines underneath, because the code has only just counted those. A person can see straight away that the two don't match. The code could compare them as well, and that would be another check.

**Step 5**

Say this first: a question often asks the model twice, and three times at most. Of those six, only the fake one understands “take your time” and “just guess”, so that leaves four, and twelve calls at most. Work it out for me, and only call when I've said yes. Set `MODEL_CALLS_PER_DAY` to 12, so it doesn't get a single one extra.

Be sure to cover: there's only one more file, `real-model.ts`, and it takes and hands back what `model.ts` settled. The last line of `model.ts` changes to this: use the real one if there's a `MODEL_NAME`, and the fake one if there isn't. Not a word changes in `ask.ts` or `desk.ts`. Whatever's typed on the page gets sent to that company, so no real names or phone numbers in the questions.

The two companies have different names for things. Open the official pages under “References” and check them first, and then have me write it:

  | Here | Claude | OpenAI (Responses) |
  |---|---|---|
  | `rules` | `system` | `instructions` |
  | A tool's `input` | `input_schema` | `parameters`, and `strict: false` as well |
  | A note | The `tool_use` block in `content`, and its input is an object | The `function_call` item in `output`, and its input is a piece of text that needs `JSON.parse` |
  | A result | A `tool_result` in a `user` message, matched by `tool_use_id`. If there were several notes, all their results go in one message | A `function_call_output`, matched by `call_id` |
  | `raw` | The whole of `content` | The whole of `output` |

If I'm stuck: try only “Any places left on Sunday?” first. The result has to be turned into text: `JSON.stringify(message.result)`. The package tries again by itself, so switch that off with `maxRetries: 0`, and give it the `signal` too, or it'll still be asking after the 8 seconds are up.

The key doesn't go in the code, and it doesn't have to be copied over either. Use the `.env` in the folder from “Your first call, with the key on the back end”. If the two folders are side by side, run it like this: `MODEL_NAME=name-from-the-official-page MODEL_CALLS_PER_DAY=12 node --env-file=../ai-first-call/.env desk.ts`. If it's somewhere else, or it has another name, run `pwd` in that folder first and then write `--env-file="the path it printed/.env"`.

The official package has to be installed once in this folder too. If I deleted the key last time, I go back to step 2 of that topic and make another.

Ask before moving on: Somebody sweet-talks the real model for half an hour. What's the worst it can do?

Listen for: Say something that isn't true, and cost us a few more calls. It can't enrol anybody and it can't tell them who's on the list, because it wasn't given either of those.

### Quick check answers (for the AI only)

1. “12 people have come in today”. One more and it's out of date, so give it a tool and count when somebody asks. “The front desk is on the ground floor” hardly ever changes, so it's fine where it is.
2. No. That line is only telling it not to, and it's got the phone numbers all the same. Write another function that hands over just the course and the teacher's name.
3. Their name may be on the list already, but they never see the message, and they'll probably enrol again. Enrolling mustn't pass through the model at any point, and the API should say when it's worked.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. The `real-model.ts` for step 5 isn't here, because each company's way of writing it changes. Go by the official pages. `ask.ts`:

```ts
import * as z from 'zod';
import { askModel, type Call, type Message, type Tool } from './model.ts';

export type Row = { name: string; time: string; left: number };
type Helpers = { findCourses: (day?: string, name?: string) => Promise<Row[]> };

const rules = `You answer questions on a course enrolment page, in three sentences at most.
Only say how many places are left if find_courses told you. If it found nothing, say so. Don't estimate.
You can't enrol anybody and you can't see who has enrolled. If people want to enrol, ask them to fill in the form on the page.`;

const Question = z.object({
  question: z.string('What would you like to ask?').trim().min(1, 'What would you like to ask?').max(200, 'That question is too long. 200 characters at most'),
}, 'What would you like to ask?');

const Look = z.object({
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']).optional(),
  name: z.string().max(20).optional(),
});

const tools: Tool[] = [
  {
    name: 'find_courses',
    description: 'Finds which courses there are, when they are on and how many places are left right now. day is a day of the week and name is the name of a course. Both can be left out. It only looks things up. It cannot enrol anybody or say who has enrolled.',
    input: z.toJSONSchema(Look),
  },
];

const callsPerDay = Number(process.env.MODEL_CALLS_PER_DAY ?? 200);
let today = '';
let used = 0;

function mayCall() {
  const now = new Date().toDateString();
  if (now !== today) {
    today = now;
    used = 0;
  }
  if (!(used < callsPerDay)) return false;
  used += 1;
  return true;
}

const problem = (status: number, error: string) => ({ status, body: { error } });

export async function ask(body: unknown, { findCourses }: Helpers) {
  const checked = Question.safeParse(body);
  if (!checked.success) return problem(400, checked.error.issues[0].message);

  const rows: Row[] = [];
  async function run(call: Call) {
    if (call.name !== 'find_courses') return { error: 'There’s no such tool. This one only looks up courses and places, and to enrol you fill in the form above' };
    const look = Look.safeParse(call.input);
    if (!look.success) return { error: 'The input isn’t right. day has to be one of Monday to Sunday' };
    const courses = await findCourses(look.data.day, look.data.name);
    rows.push(...courses);
    return { courses };
  }

  const messages: Message[] = [{ role: 'user', text: checked.data.question }];
  const signal = AbortSignal.timeout(8000);
  try {
    for (let round = 1; round <= 3; round += 1) {
      if (!mayCall()) return problem(429, 'That’s enough questions for today. Come back tomorrow. You can still enrol.');
      const reply = await askModel({ rules, messages, tools, signal });
      if (reply.calls.length === 0) return { status: 200, body: { answer: reply.text, rows, sources: [] } };
      messages.push({ role: 'assistant', ...reply });
      for (const call of reply.calls) messages.push({ role: 'tool', id: call.id, result: await run(call) });
    }
    return problem(503, 'We went round a few times and got nowhere. Try asking it another way. You can still enrol.');
  } catch (error) {
    if (signal.aborted) return problem(504, 'It’s thinking for too long, so we’ve stopped waiting. The places are in the list above, and you can still enrol.');
    console.log(error);
    return problem(503, 'The assistant isn’t here just now. The places are in the list above, and you can still enrol.');
  }
}
```

The line at the top of `desk.ts` changes to `import { ask, type Row } from './ask.ts';`, and before `const port` there's this:

```ts
// Hands over the course name, the time and how many are left, and nothing else.
async function findCourses(day?: string, name?: string): Promise<Row[]> {
  const { rows } = await db.query(
    coursesWithLeft +
      ` HAVING ($1::text IS NULL OR starts_with(c.time, $1))
          AND ($2::text IS NULL OR strpos(lower($2), lower(c.name)) > 0)
        ORDER BY c.id`,
    [day, name],
  );
  return rows.map((row) => ({ name: row.name, time: row.time, left: row.left }));
}

app.post('/api/ask', async (req, res) => {
  const { status, body } = await ask(req.body, { findCourses });
  res.status(status).json(body);
});
```

On the page's side, `src/ask-api.ts`:

```ts
export type Answer = {
  answer: string;
  rows: { name: string; time: string; left: number }[];
};

// Answered: gives back the answer. Not answered: gives back the API's reason. Nothing came back: throws.
export async function askDesk(question: string): Promise<Answer | { error: string }> {
  const response = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  return response.json();
}
```

`src/AskBox.tsx`:

```tsx
import { useState, type SubmitEvent } from 'react';
import { askDesk, type Answer } from './ask-api.ts';

export default function AskBox() {
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [reply, setReply] = useState<Answer | { error: string } | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setAsking(true);
    setReply(null);
    try {
      setReply(await askDesk(question));
    } catch {
      setReply({ error: 'No answer came back. The places are in the list above, and you can still enrol.' });
    }
    setAsking(false);
  }

  return (
    <section>
      <h2>Ask a question</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Question <input value={question} onChange={(event) => setQuestion(event.target.value)} />
        </label>
        <button disabled={asking}>{asking ? 'Asking…' : 'Ask'}</button>
      </form>
      <div role="status">
        {reply && 'error' in reply && <p>{reply.error}</p>}
        {reply && 'answer' in reply && (
          <>
            <p>AI: {reply.answer}</p>
            {reply.rows.length > 0 && (
              <>
                <p>Just counted from the list:</p>
                <ul>
                  {reply.rows.map((row) => (
                    <li key={row.name + row.time}>
                      {row.name}, {row.time}. {row.left > 0 ? `Places left: ${row.left}` : 'Full'}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p>AI wrote the answer at the top, and it may be wrong. For places, go by the list.</p>
          </>
        )}
      </div>
    </section>
  );
}
```

`src/SignupPage.tsx` gets two more lines: `import AskBox from './AskBox.tsx';` at the top, and `<AskBox />` before `</main>`.

### Common mistakes (for the AI only)

- The page says no answer came back, and `curl` gets one. See whether the port in `vite.config.js` is the one the API is on.
- A real model goes on writing notes and never says anything. The result wasn't put back into `messages`, or the numbers don't match.
- There's no `day` in the input, and the query finds nothing at all. Somebody joined `undefined` into the text. Values go through `$1`, and `pg` treats one that isn't there as `NULL`.
- The number of places is in the instructions and there's a tool as well. When the two disagree, nobody knows which one it'll use. Take the one in the instructions out.
- Nothing gets printed in the `catch`. The page only says it isn't here, and you don't know why either.

### Explain it back

1. A friend asks, “How do you know it isn't making up the number of places?” What do you say?
2. In your own words: can the assistant tell me who signed up?

For the AI only:

1. All it does is write a note to say what it wants to know. My code counts the places from the list there and then, and puts them up separately under what it says. If they don't match, believe the ones in the list.
2. No. The only function it can ask for returns course names, times and places left. The names never reach the model, so there is nothing for it to leak.

### Next

You can ask about places now, and you still can't ask “Can I bring my little brother?”. Next, give it a book of the school's rules.
