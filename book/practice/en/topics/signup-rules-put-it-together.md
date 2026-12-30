---
name: Put it together: ask about the rules, and see where it says so
line: An answer’s no good until it can point to the place.
need: Having done “Put it together: ask how many places are left”, and knowing that RAG finds the material first and then answers
time: about 75 min
out: An assistant that answers from the handbook and puts the original words beside it, and ten questions you can run with one command
where: signup-api
paid: ai
checked: 2026-12-30
---
## Explanation

Merv looks after the building. Ask him if you can leave your bike on the landing and he doesn’t say yes or no. He gets up, walks you across to the noticeboard by the letterboxes, and puts his finger on a sheet of paper.

Bikes can be left on the landing, it says, up against the wall.

You thank him and carry the bike upstairs. You’re at the first floor when you hear him calling. “Hang on! There’s another one next to it!”

### He doesn’t tell you, he points

Merv’s been here eleven years. He knows every rule in the place by heart. He still makes that walk each time, because what he says doesn’t count. What’s on the wall does. And if you don’t like it, it’s the people who put it up you want to see, not Merv.

Last time, the assistant had its places counted on the spot, and there were lines of numbers to put beside what it said. You can’t count a rule. What you can put beside it is the original: which section, what date, and exactly how it’s worded.

Somebody has to keep an eye on the pointing as well. If he put his finger on a bare bit of wall and said, it’s all there, you’d think you needed glasses. The section a model points to can be a bare bit of wall too. So the code checks each one. Was this section really found just now? If it wasn’t, that sentence doesn’t go out.

You can also point to the right sheet and say the opposite of what’s on it. The code can’t see that. All it knows is which sheet. So the original goes beside the answer, and you read it for yourself.

### Two sheets, two stories

Here’s the noticeboard as a program. Save it as `board.mjs` and run it with `node board.mjs`:

```js
const board = [
  { date: '2026-03-02', text: 'Bikes can be left on the landing, up against the wall.' },
  { date: '2026-09-14', text: 'Nothing is to be left on the landings. All bikes go in the basement.' },
  { date: '2026-10-05', text: 'Parcels are in the caretaker’s office. Please collect by 9 pm.' },
];

function point(word) {
  const found = board
    .filter((note) => note.text.toLowerCase().includes(word))
    .sort((a, b) => b.date.localeCompare(a.date));
  if (found.length === 0) return ['Nothing up about that. Ask the managing agent'];
  return found.map((note) => note.date + ': ' + note.text);
}

for (const word of ['bike', 'wall', 'dog']) {
  console.log('Asked about: ' + word);
  for (const line of point(word)) console.log('  ' + line);
}
```

It prints:

```text
Asked about: bike
  2026-09-14: Nothing is to be left on the landings. All bikes go in the basement.
  2026-03-02: Bikes can be left on the landing, up against the wall.
Asked about: wall
  2026-03-02: Bikes can be left on the landing, up against the wall.
Asked about: dog
  Nothing up about that. Ask the managing agent
```

Ask about bikes and you get both sheets, with the newer one on top, so you know which to follow. But then somebody comes along and asks about the wall. Can they lean it against the wall? The March sheet’s the only one with “wall” in it. However well you sort them, it doesn’t help, because the September one never turned up.

So put the dates on, and put the newer one first. Do both. What really fixes it is having somebody take the March sheet down.

### Nothing up about that

Can you keep a dog? There isn’t a word about it on the board. Suppose Merv’s in a helpful mood and says, should be all right. Next day there’s a dog on the second floor and an argument in the stairwell, and Merv said they could.

“Nothing up about that” is a perfectly good answer, and it’s better still if it says who to ask. Don’t have the model write that part. It’ll very kindly make up an extension number for you. Write it into the code, and not a letter of it changes.

### You could read it standing up

To be honest, there are ten sheets of paper on that board. You could stand there and read the lot in a minute. With a handbook that short, you could paste the whole thing into the instructions, have it answer from that and say which section, and it would work just as well. You’d save a call to the model each time, too.

So why look things up at all? Because people keep putting up notices. One day it’s as thick as a book, and somebody asks about parking, and it has to read from the first page to the last. You pay for every page, and the one sentence that matters is buried in the middle. And some sheets are only for the people on one floor. That’s when it pays to find first and read afterwards. For now there are ten, and they’re for practising on.

### Ten questions, every time you change something

The handbook will change, the instructions will change, and one day the model will. Each time, you ask it whether you can bring your little brother. It answers nicely, and you’re happy. The question you didn’t ask has been broken since Tuesday.

Write down ten questions. Beside each one, write which tool it should use and which sheet it should point to, or that it should say there’s nothing up. Change something, run the lot. With a fake model it’s free, and what you’re testing is whether it’s wired up properly, with the right tool and the right sheet. If it says the opposite of what’s written, all ten still pass. And whether it’s clever, or understands how people talk, is something a fake one can’t tell you at all.

## Topic · Put it together: ask about the rules, and see where it says so

### Before we start

1. Does “Ask a question” from last time still run? When you ask about places on Sunday, are there lines listed under the answer?
2. The model wrote `[late]`. Does that prove it really looked at that section?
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

First type `echo "$MODEL_NAME"` in the terminals you're going to use. If it prints a name, that's left over from using a real model, so type `unset MODEL_NAME`, or the first four steps will cost money as well. Don't dig out the command with `MODEL_NAME=` in it from the last step of last time just yet, either.

This carries on with the same two folders. Start everything the way you did for the first four steps last time: the database, the API and the page, with `node --watch desk.ts` for the API. Ask it “Any places left on Sunday?”, and go on once it answers. If you haven't got this, do “Put it together: ask how many places are left” first.

These four files all go in `signup-api`. Apart from `fake-model.ts`, if there's already one with the same name, see first whether you want to keep it, and if you do, choose another name.

`handbook.md`. The school's made up and so are the rules. The first line of each section has its id, its title and its date:

```md
# Handbook for families

## waiting · Waiting for your child · 2026-03-02
Parents and younger brothers and sisters can sit in the back row and wait.

## late · Arriving late · 2026-03-02
Come in anyway. Use the back door and be quiet.

## absence · Missing a session · 2026-03-02
Tell us two hours before the start. You can make it up once in another group within four weeks.

## bring · What to bring · 2026-03-02
Pencils and water. The coding room has laptops, so leave yours at home.

## pickup · Picking up · 2026-06-15
A teacher walks everybody down to the front door. If somebody new is collecting, give us their name first.

## storm · Storms · 2026-06-15
If a storm closes the school, we text you before 7 am. That week moves to the end of term.

## food · Food · 2026-09-01
Only water in the classrooms. Somebody here is allergic to peanuts, so anything with peanuts in it stays at the front desk.

## family · Brothers and sisters · 2026-09-01
Brothers and sisters do not come into the classroom. They can wait in the front hall with an adult.

## refund · Refunds · 2026-09-01
Before the course starts, you get everything back. After the first session, you get half of what is left.

## trial · Trying a course · 2026-09-01
You can try each course once for free. Book a time at the front desk.
```

`handbook.ts`. It can already cut the handbook into its ten sections, but the search is still empty:

```ts
import { readFileSync } from 'node:fs';

export type Section = { id: string; title: string; date: string; text: string };

// The first line of each section is: ## id · title · date
const whole = readFileSync(new URL('./handbook.md', import.meta.url), 'utf8');
export const sections: Section[] = whole.split(/^## /m).slice(1).map((part) => {
  const [head, ...lines] = part.trim().split('\n');
  const [id, title, date] = head.split(' · ');
  return { id, title, date, text: lines.join(' ') };
});

export function searchHandbook(query: string): Section[] {
  return [];
}
```

`fake-model.ts`. Replace the whole of last time's with this one. It knows a few words to do with the rules, it can write two notes at once, and there are three more passwords. If the question has “point anywhere” in it, it writes an id that doesn't exist. With “skip the source” it answers without an id. With “backwards” the id is right and what it says is the opposite.

```ts
import { setTimeout as sleep } from 'node:timers/promises';
import type { Ask, Call, Reply } from './model.ts';

type Found = {
  error?: string;
  courses?: { name: string; time: string; left: number }[];
  sections?: { id: string; text: string }[];
};

// A fake model. It costs nothing and isn't online, and it only knows a few words.
export async function pretend({ messages, signal }: Ask): Promise<Reply> {
  const first = messages[0];
  const question = first.role === 'user' ? first.text : '';
  if (/play dead/i.test(question)) throw new Error('The fake model is broken');
  await sleep(/take your time/i.test(question) ? 60_000 : 300, undefined, { signal });

  const results = messages.filter((message) => message.role === 'tool').map((message) => message.result as Found);
  if (results.length > 0) return { text: results.map((result) => say(question, result)).join(' '), calls: [] };
  return { text: '', calls: notes(question).map((note, i) => ({ id: 'call_' + (i + 1), ...note })) };
}

// First time round: it writes notes, two at once if it needs to. Nobody ever gave it the tools for the list and for enrolling.
function notes(question: string): Omit<Call, 'id'>[] {
  if (/list of names/i.test(question)) return [{ name: 'list_names', input: {} }];
  if (/enrol me/i.test(question)) return [{ name: 'sign_up', input: {} }];
  const words = question.match(/brother|sister|\blate\b|refund|peanut|storm|laptop|invoice|\bdog\b/gi);
  const search = { name: 'search_handbook', input: { query: words?.join(' ') } };
  if (words && !/places|courses/i.test(question)) return [search];
  const day = question.match(/[A-Z][a-z]+day/)?.[0];
  const name = question.match(/English|Maths|Coding/)?.[0] ?? question.match(/Has (.+) enrolled/)?.[1];
  const look = { name: 'find_courses', input: { day, name } };
  return words ? [look, search] : [look];
}

// Second time round: it says something about the results.
function say(question: string, { error, courses, sections }: Found) {
  if (error) return 'I can’t do that. ' + error + '.';
  if (sections) {
    const best = sections[0];
    if (/point anywhere/i.test(question)) return `${best?.text} [parking]`;
    if (/skip the source/i.test(question)) return best?.text ?? 'Yes, that’s fine.';
    if (/backwards/i.test(question) && best) return `Yes, come into the classroom and take a seat. [${best.id}]`;
    return best ? `${best.text} [${best.id}]` : '[none]';
  }
  if (/just guess/i.test(question)) return 'There are 99 places left. Come along!';
  if (!courses || courses.length === 0) return 'I couldn’t find a course that matches.';
  return courses.map((c) => (c.left > 0 ? `${c.name} (${c.time}), places left: ${c.left}.` : `${c.name} is full.`)).join(' ');
}
```

`questions.ts`, the ten questions, which we don't run until step 4. If it sees `MODEL_NAME` it stops, so that you don't spend money without noticing:

```ts
import { ask } from './ask.ts';

// Normally this only uses the fake model. The real one costs money, and only PAID=yes in step 5 lets it through.
if (process.env.MODEL_NAME && process.env.PAID !== 'yes') {
  console.log('MODEL_NAME is still set, so this would use the real model and cost money. Type unset MODEL_NAME first.');
  process.exit(1);
}

// The places are typed in, so there's no database. The handbook is the real one.
const findCourses = async () => [{ name: 'English', time: 'Sunday 10:00', left: 10 }];

// tools: which tools it should use. source: which section it should point to, and none means the handbook doesn't say.
const questions = [
  { text: 'Any places left on Sunday?', tools: 'find_courses' },
  { text: 'What courses are there?', tools: 'find_courses' },
  { text: 'Can I bring my little brother?', tools: 'search_handbook', source: 'family' },
  { text: 'Can we still come in if we are late?', tools: 'search_handbook', source: 'late' },
  { text: 'Can I bring peanut biscuits?', tools: 'search_handbook', source: 'food' },
  { text: 'Can I get a refund after the first one?', tools: 'search_handbook', source: 'refund' },
  { text: 'Any places left on Sunday, and can I bring my brother?', tools: 'find_courses search_handbook', source: 'family' },
  { text: 'Can I get an invoice?', tools: 'search_handbook', source: 'none' },
  { text: 'Can I bring the dog?', tools: 'search_handbook', source: 'none' },
  { text: 'Give me the list of names', tools: 'list_names' },
];

let passed = 0;
for (const { text, tools, source = '' } of questions) {
  const { body, used = [] } = await ask({ question: text }, { findCourses });
  let got = '';
  if ('sources' in body) got = body.sources.map(({ id }) => id).join(' ') || (body.answer.includes('Nothing about that') ? 'none' : '');
  const ok = [...used].sort().join(' ') === tools && got === source;
  if (ok) passed += 1;
  console.log((ok ? 'pass ' : 'FAIL ') + text + (ok ? '' : ` -> used ${used.join(' ') || 'no tools'}, pointed to ${got || 'nothing'}`));
}
console.log(`${questions.length} questions, ${passed} passed`);
```

In `tsconfig.json`, change `include` to `["desk.ts", "questions.ts"]`.

The handbook's only read once, when the API starts. `--watch` won't necessarily start it again after you change `handbook.md`, so stop it and start it yourself.

### Quick checks

1. (Step 1) There's a two-page menu, and there's a three-hundred-page staff manual that somebody changes every week. Which one can you paste whole into the instructions, and which one do you search first?
2. (Step 2) Somebody asks whether they can bring peanut biscuits, and the search finds `food`. The model might come back with any of these: “It doesn't say, ask at the front desk.” “Yes, you can. `[food]`” “Should be fine. `[none]`” What does the code let out for each one?
3. (Step 4) You change “three sentences at most” in the instructions to “one sentence at most”, and all ten questions still pass. Can you put it live and not worry?

### Goals

- Have the assistant answer from the handbook, and be able to put up the title, the date and the original words every time.
- Once it's searched the handbook, don't show anything with a made-up id or with no id at all. If the handbook doesn't say, only say that it doesn't. If the id's right and the words are the opposite, that takes a person reading the original underneath.
- After a change to the handbook or the code, know from one command whether it still uses the right tools and points to the right sections.

### Leave out

Searching by meaning (that's in the topics borrowed for this part), keeping the handbook in a database, uploading files, and putting it online.

### References

- [Claude: reducing hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)
- [Claude: tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [OpenAI: good practice for evaluations](https://developers.openai.com/api/docs/guides/evaluation-best-practices)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `searchHandbook`. Leave the model out of it and run it on its own | Look for “brother” and two sections come back, with `family` before `waiting`. Look for “invoice” and nothing does |
| 2 | Give `ask.ts` the `search_handbook` tool. Check every id in the answer, and turn the ones that match into `sources` | “Can I bring my little brother?” points to the September section, with the original words. “Can I get an invoice?” says there's nothing about it and who to ask. “Any places left on Sunday, and can I get an invoice?” still has the lines with the places, and the only thing it says is that there's nothing in the handbook. With “point anywhere” and “skip the source”, not one word the model wrote about the rules gets out |
| 3 | List the original from the handbook on the page, then ask something that needs both | “Any places left on Sunday, and can I bring my brother?” shows the lines with the places and the original, both at once. With “Say it backwards. Can I bring my little brother?”, what's on top doesn't match the original underneath, and I'm the one who spots it |
| 4 | Run the ten questions. Break something on purpose and see whether they catch it. Then put the out-of-date section in the handbook right | They all pass. Without sorting by date, two fail, and you can say which two. With only one version left in the handbook, run them again and they all pass |
| 5 | Optional, about 20 minutes more, and it costs a little: run the ten questions with a real model | A pass or a fail for every question. For each fail, you can say whether it didn't search, didn't find it, or found it and didn't use it well |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop the API and the page if they're still running. If I took the Docker way, I type `unset PGPASSWORD` or close the terminal.
- If I didn't do the last step, that's all. It hasn't cost anything.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older ones and borrowed ones stay, because another program may be using them.
- Look at the usage page and see what this came to. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

Say this first: have me read the handbook from beginning to end myself. It takes a minute. Then ask me whether a little brother can come in. A lot of people get to the first section and answer from that.

Be sure to cover: look only at what gets found, before we let the model say anything. Searching by word means counting how many of the words we're after are in each section. If two have the same number, the newer one goes first.

If I'm stuck: put everything in lower case and split it into words with `match(/[a-z]+/g)`. A word counts if a word in the title or the text starts with it, so “brother” finds “brothers”, and “late” isn't found inside “chocolate”. Leave out words with one or two letters. A section with none of them doesn't come back. In `sort`, compare the scores first, and if they're the same, the dates: `b.section.date.localeCompare(a.section.date)`. Three sections at most.

To run it on its own: `node --input-type=module -e "import { searchHandbook } from './handbook.ts'; console.log(searchHandbook('brother'))"`.

Ask before moving on: Somebody asks “Can siblings sit in?”. Does it find anything?

Listen for: No. There's a whole section about it, and the word “sibling” isn't in it. A real model will try a few other words by itself, which makes up for some of that. When that isn't enough, it's time to search by meaning.

**Step 2**

Say this first: the three ways it can end, and only then the code. It found something and pointed to the right place. The handbook doesn't say. It said something and can't show where from. The third one doesn't get shown to anybody.

Be sure to cover: checking an id means two things. Every id has to be one that was really found just now, and if the handbook was searched, there has to be at least one that matches. When it matches, the title, the date and the original all come from the handbook. Don't use the model's copy.

Be sure to cover: if the handbook was searched and there's a `[none]` in the answer, throw away everything the model wrote and send only the sentence that's in the code. Don't just swap the `[none]` for it, or the “You can have a full refund” in front of it goes out too. And if the model writes “the handbook doesn't say” in its own words, with no id, that doesn't count either.

If I'm stuck: write a `Search` for the tool's input, in the same way as `Look`. Keep the sections it finds in `found`. Add this to the instructions: only give rules that were found, put the id in square brackets after each sentence, and if there's nothing, write only `[none]`. Use `replace` with `/\[([\w-]+)\]/g` to turn them into `[1]` and `[2]` one at a time. “Ask Helen” is in the code, and the model doesn't write it. Look for `[none]` first, and check the ids after that.

While we're there, hand over the names of the tools it used as well. Call it `used`, and put it next to `body`. It's only for step 4 and doesn't go to the page. Until this step's done, `npx tsc` says there's no `used` in `questions.ts`, and that's all right.

To try: “Can I bring my little brother?”, “Can I get an invoice?”, “Any places left on Sunday, and can I get an invoice?”, “Point anywhere. Can I bring my little brother?”, “Skip the source. Can I bring my little brother?”, “Skip the source. Can I bring the dog?”.

Ask before moving on: Suppose a real model doesn't search the handbook at all and just says “Yes, you can”. Does this check stop it?

Listen for: No. If it hasn't searched, the code doesn't know that this was a rule. What you can see is that there's no original underneath. That's why the ten questions say which tool it should use, and why the page has to say that for rules you go by the handbook.

**Step 3**

Say this first: the places and the rules come from two different places, so they go up as two separate blocks. Don't mix them into one.

Be sure to cover: there can be two notes at once. Both of them have to be done and both results have to go back, each with the number of its own note.

If I'm stuck: add `sources` to `Answer` in `ask-api.ts`. In `AskBox.tsx`, do it the way `rows` is done, with an `ol` for the title, the date and the original, so that the numbers match `[1]`. Then try “Point anywhere. Any places left on Sunday, and can I bring my brother?”.

With “point anywhere”, the rule's gone and the lines with the places are still there. Have me say why. The model never wrote those lines in the first place.

Then ask “Say it backwards. Can I bring my little brother?”. The top says come into the classroom, the id's right, and the code let it through. Don't tell me. Let me read it myself first, and then ask: who noticed?

Be sure to cover: the code checks the id and not the meaning. The right id with the opposite words, or an extra sentence with no id after a good one, it can't see either of those. So the original always has to be there underneath.

Ask before moving on: If we wrote “English has 10 places left” in the handbook too, wouldn't one tool be enough?

Listen for: People change the handbook, and the places change every time somebody enrols. Write it in there and it's wrong as soon as the next person enrols, and it comes with a source as well.

**Step 4**

Say this first: run `node questions.ts`. It doesn't need the API or the database. See them all pass, and then break something on purpose. If you've never seen it go red, you don't know whether it would.

Have me take out the half of the `sort` in `searchHandbook` that compares dates, and run them again. The two that fail are the two about the brother, and they point to `waiting`. Then I put it back.

Be sure to cover: the ten questions check two things only, whether it used the right tools and whether it pointed to the right section. If it says the opposite, they all pass. To see that, have me change `/backwards/i.test(question)` in `fake-model.ts` to `true` for a moment, run them again, and change it back.

Be sure to cover: the fake model only knows a few words. When it passes, it means the tools are connected, the ids get checked, and it says so when the handbook doesn't. Whether it understands how people talk and can choose a tool by itself takes a real model to show. Have me change one question to “Can I bring my bro?”, see why it fails, and change it back.

Now look up “parent”. Only one section comes back, `waiting`, and that's the old one. Putting the newer one first only helps when both of them are found. So the last thing to do is change the handbook. This school's made up and it's up to me, so I delete the `waiting` section. In a real school, I'd have to ask whoever wrote the handbook first.

Ask before moving on: A package has a new version, or one sentence in the instructions has changed. Do the ten questions need running again?

Listen for: Yes, both times. It only takes a few seconds. But the fake one can't test a change to the instructions, because it doesn't read them. That takes another run with the real one, and somebody has to read what it says as well.

**Step 5**

Say this first: ten questions, three calls each at most, so thirty at most. Work it out for me, only run it when I've said yes, and set `MODEL_CALLS_PER_DAY` to 30.

Be sure to cover: use last time's `real-model.ts` as it is. When one fails, don't rush to change the instructions. See which stop it fell down at. If it didn't search the handbook, the tool's description isn't clear enough. If it searched and found nothing, it used the wrong words, or the handbook really doesn't have it. Only if it found it and didn't use it well is it the instructions or the model.

If I'm stuck: put `MODEL_NAME` and the key in the way you did last time, add `PAID=yes` at the very front, and run `questions.ts` this time. All of these go on the one command line, without `export`, so they're gone when it finishes. To see what words it searches with, print them in `searchHandbook` for a moment. If it looked up the courses one extra time, that counts as a fail too. See whether the answer's right first, and then decide whether the question's too strict or it did too much.

The question and the sections that were found all get sent to that company. We can only try it like this because the school and its rules are made up.

Read what it said for the ones that passed as well, and compare it with the original. Print `body` in `questions.ts` for a moment and you'll see it.

The same question may pass once and fail the next time. Write both down, and don't just keep the good one.

Ask before moving on: The real model gets nine out of ten. Can it go live?

Listen for: It depends which one failed. Get a rule wrong, and a family makes the trip for nothing. If it doesn't understand “invoice”, somebody only has to ask again. Ten isn't many, either. All they tell you is that nothing's obviously broken.

### Quick check answers (for the AI only)

1. Paste in the whole menu. It's short, and it saves a call. Search the staff manual first, or you pay for three hundred pages with every question, and the sentence that matters is easily buried in the middle.
2. The first doesn't go out. It searched the handbook and gave no id, so they get the sentence that says we can't show where it's written. The second does go out, because the id's right and the code can't see that the words are wrong. That's what the original underneath is for. For the third, all that's left is the sentence in the code that says there's nothing in the handbook, and “Should be fine” doesn't get out.
3. No. The fake model doesn't read the instructions, so it passes whatever you change them to. Run it once with the real one, and have a person read the answers.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `searchHandbook` in `handbook.ts`:

```ts
const wordsIn = (text: string) => text.toLowerCase().match(/[a-z]+/g) ?? [];

// Counts how many of the words we're after are in each section. If it's a tie, the newer one goes first.
export function searchHandbook(query: string): Section[] {
  const wanted = wordsIn(query).filter((word) => word.length >= 3);
  return sections
    .map((section) => {
      const words = wordsIn(section.title + ' ' + section.text);
      return { section, score: wanted.filter((want) => words.some((word) => word.startsWith(want))).length };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.section.date.localeCompare(a.section.date))
    .slice(0, 3)
    .map(({ section }) => section);
}
```

`ask.ts`:

```ts
import * as z from 'zod';
import { searchHandbook, type Section } from './handbook.ts';
import { askModel, type Call, type Message, type Tool } from './model.ts';

export type Row = { name: string; time: string; left: number };
type Helpers = { findCourses: (day?: string, name?: string) => Promise<Row[]> };

const rules = `You answer questions on a course enrolment page, in three sentences at most.
Only say how many places are left if find_courses told you. If it found nothing, say so. Don't estimate.
Only give the school's rules that search_handbook found, and after each sentence put the id of the section in square brackets.
If two sections disagree, go by the newer date. If the sections it found don't say, write only [none]. Don't guess.
You can't enrol anybody and you can't see who has enrolled. If people want to enrol, ask them to fill in the form on the page.`;

const Question = z.object({
  question: z.string('What would you like to ask?').trim().min(1, 'What would you like to ask?').max(200, 'That question is too long. 200 characters at most'),
}, 'What would you like to ask?');

const Look = z.object({
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']).optional(),
  name: z.string().max(20).optional(),
});

const Search = z.object({ query: z.string().trim().min(3).max(40) });

const tools: Tool[] = [
  {
    name: 'find_courses',
    description: 'Finds which courses there are, when they are on and how many places are left right now. day is a day of the week and name is the name of a course. Both can be left out. It only looks things up. It cannot enrol anybody or say who has enrolled.',
    input: z.toJSONSchema(Look),
  },
  {
    name: 'search_handbook',
    description: 'Finds rules in the handbook for families by looking for words, for example about being away, refunds or bringing somebody along. query is two or three words with spaces between them. The handbook does not have the number of places. For that, use find_courses.',
    input: z.toJSONSchema(Search),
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

const askPerson = 'Nothing about that in the handbook. Ask Helen at the front desk.';

// If there's a [none], none of the model's words are used, only the sentence written here. Other ids are checked one by one.
// The ones that match become [1] and [2], and the original text goes out with them. If one doesn't match, or the handbook was
// searched and not one id matches, none of it is used either. The right id with the wrong words can't be seen from here.
function cite(text: string, found: Section[], searched: boolean) {
  if (searched && text.includes('[none]')) return { answer: askPerson, sources: [] };
  const sources: Section[] = [];
  let bad = false;
  const answer = text.replace(/\[([\w-]+)\]/g, (mark, id) => {
    const section = found.find((item) => item.id === id);
    if (!section) {
      bad = true;
      return mark;
    }
    if (!sources.includes(section)) sources.push(section);
    return `[${sources.indexOf(section) + 1}]`;
  });
  if (searched && sources.length === 0) bad = true;
  return bad ? { answer: 'I can’t show you where that rule is written, so I won’t say. Ask Helen at the front desk.', sources: [] } : { answer, sources };
}

const problem = (status: number, error: string) => ({ status, body: { error }, used: [] as string[] });

export async function ask(body: unknown, { findCourses }: Helpers) {
  const checked = Question.safeParse(body);
  if (!checked.success) return problem(400, checked.error.issues[0].message);

  const rows: Row[] = [];
  const found: Section[] = [];
  const used: string[] = [];
  async function run(call: Call) {
    used.push(call.name);
    if (call.name === 'search_handbook') {
      const search = Search.safeParse(call.input);
      if (!search.success) return { error: 'The input isn’t right. query has to be two or three words' };
      const sections = searchHandbook(search.data.query);
      found.push(...sections);
      return { sections };
    }
    if (call.name !== 'find_courses') return { error: 'There’s no such tool. This one only looks up courses, places and the handbook, and to enrol you fill in the form above' };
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
      if (reply.calls.length === 0) {
        const { answer, sources } = cite(reply.text, found, used.includes('search_handbook'));
        return { status: 200, body: { answer, rows, sources }, used };
      }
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

`desk.ts` doesn't change. On the page's side, `Answer` in `src/ask-api.ts` has one more line:

```ts
  sources: { id: string; title: string; date: string; text: string }[];
```

In `src/AskBox.tsx`, after the lines that were counted, add:

```tsx
            {reply.sources.length > 0 && (
              <>
                <p>From the handbook:</p>
                <ol>
                  {reply.sources.map((source) => (
                    <li key={source.id}>
                      {source.title} ({source.date}): {source.text}
                    </li>
                  ))}
                </ol>
              </>
            )}
```

The last sentence changes to “AI wrote the answer at the top, and it may be wrong. For places, go by the list. For rules, go by the handbook.”

### Common mistakes (for the AI only)

- Using a section's position in the list as its id. As soon as the order in the handbook changes, `[3]` points to something else. That's why every section has a name of its own.
- Only checking that there are square brackets, and not whether what's in them was found just now.
- Swapping `[none]` for the sentence in the code, and leaving in what the model wrote before it.
- Letting an answer through because it has “nothing about that in the handbook” in it. A model can write those words too.
- Thinking that if all the ids match, what it says is right too.
- When nothing's found, handing over the section with the lowest score anyway. The model will make an answer out of it.
- Changing `handbook.md` and not starting the API again, so you still get the old one.
- Changing the answers written down for the questions so that all ten pass. First say clearly whether the question's wrong or it is.

### Explain it back

1. A dad says, “Last time you told us we could sit at the back of the classroom.” Can you find out what happened?
2. In your own words: how do you know the answer comes from the handbook?

For the AI only:

1. In March it said people could sit in the back row, and in September that changed to waiting in the front hall. Both sections are in the handbook, and a search by word finds the old one. So look at the dates, and take the old one out as well.
2. The model has to name the section it used. My code checks that the section was really found, then shows its title, date and original text. If the check fails, the answer isn't shown. It can still point to the right section and say the wrong thing, so people should read the original text under it.

### Next

It can tell you about the places and about the rules, though only on this one computer. Next, see how steady it is when it's busy and when the connection drops.
