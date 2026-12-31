---
name: Put it together: half the money
line: Everybody says cut the AI first. Open the bill, and it’s less than two dollars a month.
need: Have the finished enrolment API from version 2, and can read objects, `map` and `filter`
time: 75 min
out: A monthly bill that works itself out, a list of ways to save that really add up, and a page saying what you gave up
where: signup-api
checked: 2026-12-30
---
## Explanation

Three people share a flat. One of them’s starting a new job next month for less money. So they agree to bring down what they spend by seven hundred a month.

The meeting takes all evening. For the first forty minutes they talk about loo paper.

One of them’s been getting the sort with little feathers printed on. Another can’t see why. In the end they put up their hands for it, and it’s the cheaper one. That saves fifteen a month.

### Read the list out

Just before everybody goes to bed, somebody finally opens the bills.

```js
const bill = { 'loo paper': 40, internet: 110, power: 360, cleaner: 440, 'car space': 520, rent: 4200 };
const lines = Object.entries(bill).sort(([, a], [, b]) => b - a);
for (const [what, cost] of lines) console.log(cost, what);
```

Save it as `flat.mjs` and run it with `node flat.mjs`:

```text
4200 rent
520 car space
440 cleaner
360 power
110 internet
40 loo paper
```

At the second line, it goes quiet.

Not one of the three can drive. The car space was left in the lease by the people before them. It’s gone out with the rent every month, and nobody’s ever asked about it.

The bill for a site is often like that. There’s the one thing you can’t miss, and somebody says every day how dear it is. What really costs money went in at the start, because it was in somebody else’s drawing. The drawing was of a site with ten machines. You’ve got one.

### See whether it adds up

Give up the car space, and that’s 520. There’s still 180 to go. Next they write down how much each of the others would save. This goes on the end of `flat.mjs`:

```js continues
const saves = { 'cheaper paper': 15, 'slower internet': 50, 'no heating at night': 120, 'clean it ourselves': 440, 'no car space': 520 };
const plans = [
  ['cheaper paper', 'slower internet', 'no heating at night', 'clean it ourselves'],
  ['no car space', 'clean it ourselves'],
  ['no car space', 'cheaper paper', 'slower internet', 'no heating at night'],
];
for (const plan of plans) {
  const saved = plan.reduce((sum, way) => sum + saves[way], 0);
  console.log(saved, saved >= 700 ? 'enough:' : 'not enough:', plan.join(', '));
}
```

There are three more lines:

```text
625 not enough: cheaper paper, slower internet, no heating at night, clean it ourselves
960 enough: no car space, clean it ourselves
705 enough: no car space, cheaper paper, slower internet, no heating at night
```

The first is the hardest to live with. They go without everything on it, and it still isn’t enough.

The other two both are. Which of those to choose, the numbers can’t tell you any more.

### What you save, somebody pays

If they clean it themselves, the 440 hasn’t gone. It’s turned into Sunday morning, and they take turns. When it’s the turn of the one who travels for work, it turns into a sink full of dishes.

No heating at night’s fine, say two of them. The third one’s room faces south.

So the list wants two more columns: **what we give up, and who’ll notice first.** The one who notices first often isn’t in the room when it’s decided. If the site shuts at night, everybody at the meeting’s asleep. Whoever gets off work at half past eleven and wants to put a child’s name down is still awake.

The car space is the clean one. Give it up, and right now nobody can notice at all. There’s only one thing to remember. If somebody buys a car one day, they’ll have to go and rent one again.

### What’s for dinner

One of them’s so careful that he’d like to save even the time it takes to answer messages. He sets up an automatic reply. If there’s “dinner” in the message, it says, pasta tonight.

“What’s for dinner?” Pasta tonight. Very good.

“I won’t be home for dinner.” Pasta tonight.

“Do you remember who paid for dinner last time?” Pasta tonight.

Knowing one word isn’t the same as understanding what somebody said. Later he changed it. Only if the whole message asks what’s for dinner, and there isn’t one other word in it, does it answer by itself. One word more, and it’s left for him to read. It saves less that way, and nobody else has been offered pasta.

Some ways of saving don’t save much and get a lot wrong. To find out whether it’s worth it, take a stack of real messages, try it on them first, and count.

### On the fridge

What they settle on in the end goes on a piece of paper on the fridge. No car space, clean it ourselves, 960 less a month. If somebody’s pay changes again, or there’s a month when none of the three has had time to clean, they’ll have another meeting. There’s a date on it, because prices change.

They kept the paper with the feathers. It was fifteen dollars, and nobody’s mentioned it since.

## Topic · Put it together: half the money

### Before we start

1. Have I finished the API from version 2? Does `node desk.ts` start, and can I see three courses?
2. If it were left on for a whole year, what do I guess would be the dearest thing each month? Have me write it down first, and we'll compare it later.
3. Have I done the assistant from version 3? It's fine if I haven't. There's one small part in step 4 I'd skip.

### Starting code

**Nothing gets rented this time. It costs nothing, and there's no need to sign in to AWS.** We're only working out a bill: what this site would cost a month if it were on all the time. Then the budget's cut in half, and I choose again.

Say somebody followed a drawing from the internet and gave it all of these. The prices are the list prices for `us-east-1`, taken from the official pages on 2026-12-30, in US dollars, without tax, and not counting what new accounts get free:

| What it is | Price | How much of it | Price page |
|---|---|---|---|
| The machine for the app, `t3.micro` | 0.0104 an hour | One, on all the time | [EC2](https://aws.amazon.com/ec2/instance-types/t3/) |
| The machine's public address | 0.005 an hour | One | [VPC](https://aws.amazon.com/vpc/pricing/) |
| The machine's disk, `gp3` | 0.08 per GB a month | 8 GB | [EBS](https://aws.amazon.com/ebs/pricing/) |
| A database they look after for you, `db.t4g.micro` | 0.016 an hour, and the disk 0.115 per GB a month | One, 20 GB | [RDS](https://aws.amazon.com/rds/postgresql/pricing/) |
| The load balancer, which stands at the door and shares out the visitors | 0.0225 an hour | One | [Load balancing](https://aws.amazon.com/elasticloadbalancing/pricing/) |
| The load balancer's public addresses | 0.005 an hour | It has to be in at least two places, so two | [VPC](https://aws.amazon.com/vpc/pricing/) |
| Looking up the domain name | 0.50 a month | One domain | [Route 53](https://aws.amazon.com/route53/pricing/) |
| Asking the model, the cheapest kind | Per million tokens, 0.10 to read and 0.50 to write | Depends on how many people ask | [One company](https://platform.claude.com/docs/en/about-claude/pricing), [another](https://developers.openai.com/api/docs/pricing) |

A few things aren't in there. The load balancer also charges for what goes through it, and with this few people we'll call that nought. For data going out, the first 100 GB each month is free. Buying the domain is paid by the year, and that's separate.

We carry on in `signup-api`. Make four files. If there's already one with the same name, first see whether I want to keep it, and if so use another name.

`bill.ts` has the first two lines written, and I'll add the rest later:

```ts
// US dollars, without tax. List prices for us-east-1, copied from the official price pages on 2026-12-30.
const hours = 730; // hours in an average month

// These three are guesses. If they're wrong, the bill changes with them.
const asksPerDay = 200; // how often people ask in a day
const readPerAsk = 2000; // how many tokens the model reads each time
const writePerAsk = 200; // how many tokens the model writes each time

const asks = asksPerDay * 30;
const bill = {
  'app machine': 0.0104 * hours,
  'its public address': 0.005 * hours,
  // six more lines to go. Add them from the table
};

const total = Object.values(bill).reduce((sum, cost) => sum + cost, 0);
const lines = Object.entries(bill).sort((a, b) => b[1] - a[1]);
for (const [what, cost] of lines) console.log(cost.toFixed(2).padStart(6), what);
console.log(total.toFixed(2).padStart(6), 'total');
```

`asked.ts` has twenty questions in it, all made up:

```ts
// Twenty questions, all made up. want is the courses you get right by looking only at the places. null means the places alone can't answer it.
export const asked: { question: string; want: string[] | null }[] = [
  { question: 'Any places left in English?', want: ['English'] },
  { question: 'Any places left on Sunday?', want: ['English'] },
  { question: 'Is Maths full?', want: ['Maths'] },
  { question: 'Any places left on Saturday?', want: ['Maths', 'Coding'] },
  { question: 'How many places are left in Coding?', want: ['Coding'] },
  { question: 'Any places left?', want: ['English', 'Maths', 'Coding'] },
  { question: 'How many places are left in Maths on Saturday?', want: ['Maths'] },
  { question: 'Is Coding full?', want: ['Coding'] },
  { question: 'Can we still get into Maths?', want: ['Maths'] },
  { question: 'Any places left in English and Coding?', want: ['English', 'Coding'] },
  { question: 'Any places left, apart from Sunday?', want: ['Maths', 'Coding'] },
  { question: 'Which book do we need for English?', want: null },
  { question: 'Can her little brother come along on Sunday?', want: null },
  { question: 'If Maths is full, is there a waiting list?', want: null },
  { question: 'Is Coding hard if you have never done it?', want: null },
  { question: 'Is it still on if it rains on Saturday?', want: null },
  { question: 'We enrolled in English. Can we swap to Maths?', want: null },
  { question: 'My son is six. Any places left in English?', want: null },
  { question: 'What is the teacher called?', want: null },
  { question: 'How do I get a refund?', want: null },
];
```

`quick.ts` is written the way you'd think of first. If the question has a course's name in it, or a day, tell them the places in those courses, and don't ask the model:

```ts
export type Row = { name: string; time: string; left: number };

// If the places are all it takes to answer, hand over those courses. If not, hand over null and ask the model.
export function quick(question: string, courses: Row[]): Row[] | null {
  const rows = courses.filter((c) => question.includes(c.name) || question.includes(c.time.split(' ')[0]));
  return rows.length > 0 ? rows : null;
}
```

`try.ts` tests it on the twenty questions:

```ts
import { asked } from './asked.ts';
import { quick, type Row } from './quick.ts';

const url = `http://127.0.0.1:${process.env.PORT ?? 3000}/api/courses`;
const courses = (await (await fetch(url)).json()) as Row[];

const count = { right: 0, wrong: 0, 'to the model': 0 };
for (const { question, want } of asked) {
  const rows = quick(question, courses);
  const got = rows && rows.map((row) => row.name).join(', ');
  const result = got === null ? 'to the model' : got === want?.join(', ') ? 'right' : 'wrong';
  count[result] += 1;
  if (result === 'wrong') console.log('Wrong: ' + question + ' -> ' + got);
}
console.log(count);
```

In `tsconfig.json`, add `"bill.ts", "asked.ts", "quick.ts", "try.ts"` to `include`. If `compilerOptions` hasn't got `"allowImportingTsExtensions": true` yet, add that too, or `npx tsc` will complain that `./quick.ts` ends in `.ts`.

Run `node bill.ts`. If there are two lines and a total of 11.24, we can start.

### Quick checks

1. (Step 1) Nobody comes for a whole month. Which lines still have to be paid?
2. (Step 2) The budget's cut in half. Which line do you look at first?
3. (Step 4) If the question has “English” in it, tell them the places in English. What's wrong with that?

### Goals

- Work out the monthly cost line by line, so that when one of the guesses changes, the total changes with it.
- Find every way of saving that adds up, and say which thing can't be left alone.
- For each way of saving, say what you give up and who'll notice first.
- Try an idea for saving money on a stack of questions, see whether it answers wrongly, and only then decide whether it's worth it.

### Leave out

Discounts for paying by the year, adding and taking away machines automatically, how to put a budget to a company, and prices from other clouds.

### References

<https://docs.aws.amazon.com/elasticloadbalancing/latest/application/application-load-balancers.html>
<https://docs.aws.amazon.com/vpc/latest/userguide/vpc-ip-addressing.html>
<https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Stop_Start.html>
<https://aws.amazon.com/rds/faqs/>
<https://aws.amazon.com/ec2/pricing/on-demand/>
<https://aws.amazon.com/certificate-manager/pricing/>
<https://caddyserver.com/docs/automatic-https>

For the prices themselves, see the price pages in the table above.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Add the other six lines to `bill.ts`. Choose two and check them against the price page. Then change how often people ask in a day from 200 to 2000 | The total's 51.89. You can say which line's the dearest, and whether that's what you guessed beforehand. With 2000, only the line for asking the model changed, and it's 18.00. You put it back to 200 |
| 2 | Write down how much each of four ways would save. Have the program try every combination, and print only the ones that come to half or less | Half is 25.94, and six of them add up. You can say what they all have in common, and how much a month going without the assistant saves |
| 3 | For each of the four ways, fill in two boxes: what you give up, and who'll notice first | All four are filled in, and each one has a person and a moment in it. None of them says “no effect” |
| 4 | Try an idea for saving money: if it's only about places, don't ask the model. Run `try.ts` once first, and then change `quick.ts` | It starts with 9 wrong. After the change there are 0 wrong and at least 8 right. You add five questions of your own, and there are still none wrong. You can say how many cents a month this saves |
| 5 | Choose one of the ones that add up, and write it on a page called `budget.md` | It has five things in it: which one, what it comes down to, what you gave up, who'll notice first, and when to choose again. It has the date you looked up the prices |

### Tutor notes and answer key (for the AI only)

There's no right answer in this one. Whichever I choose is fine. All that matters is whether I can say what I gave up. Don't choose for me, and don't say that one of them's more professional.

**Step 1**

Say first: don't type yet. Have me read out the line I guessed. A lot of people guess asking the model.

Always do: there are two sorts of cost. One's running all the time, and you pay it even if nobody comes: the machine, the address, the disk, the database, the load balancer, the domain lookup. The other goes with people, and counts each time somebody comes: asking the model.

Always do: the load balancer needs public addresses of its own, at least two, and on the bill they're on a different line. If you only look at its own price page, you won't see them.

That one question reads 2000 tokens and writes 200 is our guess. One question goes there and back twice, and both times it takes the instructions and the list of tools along. If I've done version 3 and kept what it used, I put in my own numbers.

Hints in order: anything by the hour, multiply by `hours`. The database is two things added together. The model's price is per million tokens, so divide by a million at the end.

If the prices on the pages today are different from these, use today's, and change the date at the top of the file as well. All the numbers after that change with them, so go by what it prints when it's run again. You choose the region yourself on a price page, and it may not start on `us-east-1`.

Ask before moving on: If you used a model that costs ten times as much, which line would change, and what to?

Listen for: Only the one for asking the model, from 1.80 to 18.00, the same as with 2000 questions a day. It'd be the dearest line.

**Step 2**

Say first: have me choose the one I'd most like to cut, and see whether that's enough for half.

The four ways: no load balancer, and then its two addresses go as well. Move the database back on to our own machine. Shut from eleven at night to seven in the morning. No assistant.

Always do: there are four things, and each can stay or go, so that's 16 combinations. Have the program try all of them. That's safer than picking some to try, because none get missed.

Hints in order: shutting for eight hours a night saves a third of the line for the machine. Keep the address, because otherwise it's a different one next morning and the domain points to the wrong place, and if you keep it you pay for it. Start from `[[]]` and add them one at a time, and look at the `for` line in “what it looks like when it's done”. If I can't write it, have me draw the 8 combinations of three things on paper first, and then turn that into code.

Always do: not one of them adds up without touching the load balancer. Going without the assistant only saves 1.80 a month.

If I want to add a way of my own, add a line. The database could be stopped at night too, say. That saves the part that's by the hour, and the disk still costs the same. Or change the whole lot for a small machine with everything in one price. The official page says [from 5 dollars a month, with the address and the disk included](https://aws.amazon.com/lightsail/pricing/). That one only has 0.5 GB of memory, and we haven't tried whether the app and the database both fit.

Ask before moving on: No load balancer and no assistant. Why isn't that enough?

Listen for: It saves 25.53 and leaves 26.36, which is some cents more than half. Nearly there still isn't there, and that's why the program does the adding up.

**Step 3**

Say first: the money you save turns into something else, and somebody pays that. Have me find that person first.

For checking, once I've written mine (don't hand it over):

| Way of saving | What you give up | Who'll notice first |
|---|---|---|
| No load balancer | To add a second machine later, it has to be put back in. It was also holding the certificate, and now our own machine has to get one and renew it | Right now, nobody. The day the certificate wasn't renewed, the first person to open the page |
| Database back on our own machine | Daily backups, patches and replacing a bad disk are all ours. If the machine breaks, the list's in there too | Me, woken up in the middle of the night |
| Shut for eight hours a night | It won't open at night, and nobody can enrol. If I did the one about sending letters, those wait till morning too | A parent who gets off work at half past eleven |
| No assistant | Questions about the rules and about places are phone calls again | Whoever answers the phone at the front desk |

Always do: with only one machine, the load balancer can't share anybody out, and if that machine breaks it has nowhere else to send them. What it's mostly doing then is standing at the door holding the certificate. The machine can get a certificate by itself. Caddy, for one, gets it and renews it automatically, as long as the domain points to this machine, ports 80 and 443 are open, and the place where it keeps the certificate is still there after a restart. We're not doing that today, and we haven't tried it.

If I write “no effect”, have me name one particular person at one particular moment. If I can't, have me think about who that thing was put in for to begin with.

Ask before moving on: Once the database is back on our machine, where do you find a backup that really works?

Listen for: I have to make it myself, and really restore it. If I've done “the list's gone, can we get it back”, the command that tests a backup comes in handy now. If I haven't, don't move it yet.

**Step 4**

Say first: open another terminal and leave `node desk.ts` running, then run `node try.ts`. Have me look at the wrong ones first, and read them aloud.

Always do: there are more wrong than right, 9 against 8. It knows the word “English”, so it thinks they're asking about places in English. If it isn't sure, hand it to the model, and at worst that costs a bit more. If it jumps in with a wrong answer, somebody makes the trip for nothing.

What we're after: take away each part once it's been understood. First take off the opening, “any places left”, then the name, then the day. Only if there isn't a word left at the end does it dare to answer. One word over, and it hands back `null`.

Hints in order: make it all lower case and take out the punctuation first. Make a short list of openings. A few are enough. “Is … full” has the name in the middle, so do that one separately.

After the change, “My son is six. Any places left in English?” should go to the model. What they may be asking is whether he can come at six.

Have me add five questions of my own, at least two of them there to cause trouble. If one's answered wrongly, change it again.

The money: 8 of the 20 don't need asking, so the line for the model comes down by four tenths, about 0.72 US dollars a month. These twenty are made up. How many it'd be of the real ones, you can only see from the ones you've kept.

Always do: there isn't much money to be saved here. It's good for other things. It answers quickly, and when the model's down or today's questions are used up, you can still find out about places. There's also something bad about it: one more piece of code to look after, and it has to be changed whenever people say it another way. Whether to do it is up to me. Deciding not to counts as finishing this step too.

If I've done the assistant from version 3, it can go in there. If I haven't, skip it. At the top of `ask.ts`, add `import { quick } from './quick.ts';`, and then put these lines below `try {` and above `for`. Use whatever my variables are called:

```ts
    const plain = quick(checked.data.question, await findCourses());
    if (plain) {
      const answer = plain.map((c) => (c.left > 0 ? `${c.name} has ${c.left} left` : `${c.name} is full`)).join(', ') + '.';
      return { status: 200, body: { answer, rows: plain, sources: [] }, used };
    }
```

Ask “Is Coding full?”, and the answer comes quicker than before. Start it with `MODEL_CALLS_PER_DAY=0 node desk.ts`, which doesn't allow a single call to the model, and it can still answer that one. “Which book do we need for English?” gets told that there've been enough questions for today. If the page says “answered by AI”, these ones weren't, and how to mark them is up to me.

Ask before moving on: None of the twenty was wrong. Can you say it never gets one wrong?

Listen for: No, only that these twenty weren't. Once it's online, keep a copy of the questions it answered by itself too, and look through them every few days.

**Step 5**

Say first: one page is enough. Write it for yourself in three months' time, when you've forgotten why you chose this.

The five things in `budget.md` are for me to write: which one, from how much to how much, what I gave up, who'll notice first, and when to choose again. At the bottom goes the date I looked up the prices, and the three guesses.

Always do: “when to choose again” has to be something you can see. “When there are more people” isn't. “The day we need a second machine” and “when asking the model costs more than 15 dollars in a month” are.

Look at what I've written: are the numbers the same as `bill.ts` prints? Under what I gave up, did the people from step 3 get in?

Ask before moving on: If somebody asks why you didn't choose the one that saves the most, what do you say?

Listen for: The one that saves the most comes down to 9.85, and gives up every single thing. It won't open at night, the backups are ours, and nobody answers questions. The budget only asked for half. Nobody asked for the rest.

### Quick check answers (for the AI only)

1. The machine, the address, the disk, the database, the load balancer and its addresses, and the domain lookup are all paid as usual. Only asking the model is nought.
2. The dearest one, and first ask who it's doing something for at the moment.
3. It has the word “English” in it, and it may be about which book to bring. Only if it's understood the whole question, and it's only about places, can it answer by itself.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. The bill in `bill.ts`:

```ts
const bill = {
  'app machine': 0.0104 * hours,
  'its public address': 0.005 * hours,
  'its disk': 0.08 * 8,
  'database they look after': 0.016 * hours + 0.115 * 20,
  'load balancer': 0.0225 * hours,
  'load balancer addresses': 0.005 * 2 * hours,
  'domain lookup': 0.5,
  'asking the model': (asks * readPerAsk * 0.1 + asks * writePerAsk * 0.5) / 1_000_000,
};
```

At the very end of `bill.ts`:

```ts
type Way = { what: string; saves: number };
const ways: Way[] = [
  { what: 'no load balancer', saves: bill['load balancer'] + bill['load balancer addresses'] },
  { what: 'database on our machine', saves: bill['database they look after'] },
  { what: 'shut eight hours a night', saves: bill['app machine'] / 3 },
  { what: 'no assistant', saves: bill['asking the model'] },
];

// Each one can stay or go. Start with nothing changed, and add them one at a time.
let plans: Way[][] = [[]];
for (const way of ways) plans = [...plans, ...plans.map((plan) => [...plan, way])];

const half = total / 2;
console.log('\nHalf is ' + half.toFixed(2) + '. These add up:');
for (const plan of plans) {
  const left = total - plan.reduce((sum, way) => sum + way.saves, 0);
  if (left <= half) console.log(left.toFixed(2).padStart(6), plan.map((way) => way.what).join(' + '));
}
```

It prints:

```text
 16.43 load balancer
 13.98 database they look after
  7.59 app machine
  7.30 load balancer addresses
  3.65 its public address
  1.80 asking the model
  0.64 its disk
  0.50 domain lookup
 51.89 total

Half is 25.94. These add up:
 14.18 no load balancer + database on our machine
 25.63 no load balancer + shut eight hours a night
 11.65 no load balancer + database on our machine + shut eight hours a night
 12.38 no load balancer + database on our machine + no assistant
 23.83 no load balancer + shut eight hours a night + no assistant
  9.85 no load balancer + database on our machine + shut eight hours a night + no assistant
```

`quick.ts`:

```ts
export type Row = { name: string; time: string; left: number };

const openings = ['any places left', 'how many places are left', 'how many are left'];

// If the places are all it takes to answer, hand over those courses. If not, hand over null and ask the model.
export function quick(question: string, courses: Row[]): Row[] | null {
  let rest = question.toLowerCase().replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim();
  const full = rest.match(/^is (.+) full$/)?.[1];
  const opening = openings.find((words) => rest.startsWith(words));
  if (full) rest = 'in ' + full;
  else if (opening) rest = rest.slice(opening.length).trim();
  else return null;

  const name = courses.find((c) => rest.startsWith('in ' + c.name.toLowerCase()))?.name ?? '';
  if (name) rest = rest.slice(3 + name.length).trim();
  const day = rest.match(/^on (monday|tuesday|wednesday|thursday|friday|saturday|sunday)/)?.[1] ?? '';
  if (day) rest = rest.slice(3 + day.length).trim();
  if (rest !== '') return null; // there are words left that it hasn't understood, so it doesn't dare answer

  const rows = courses.filter((c) => c.time.toLowerCase().startsWith(day) && (name === '' || c.name === name));
  return rows.length > 0 ? rows : null;
}
```

After the change, `node try.ts` prints `{ right: 8, wrong: 0, 'to the model': 12 }`.

### Common mistakes (for the AI only)

- The total's 44.59: the load balancer's two public addresses are missing.
- The line for asking the model is frighteningly big: it wasn't divided by a million.
- All sixteen add up: it's comparing the money saved, and it should be what's left.
- Shut at night, and the address and the disk were taken off too: those two cost the same while it's shut.
- `try.ts` says `fetch failed`: `desk.ts` isn't running, or it's on another port. If it's on 3005, that's `PORT=3005 node try.ts`.
- 0 wrong, and 0 right as well: it's sending everything to the model. The few most usual ways of asking should still get answered here.
- Adding one rule after another to answer a few more: run all twenty again after each. One more right in exchange for one wrong isn't worth it.

### Explain it back

1. In one minute: what does this site cost a month, and when the budget was cut in half, which did you choose and what did you give up?
2. Your budget was cut in half. What did you give up, and who will notice first?

For the AI only: There's a total, and there's the dearest line. I can say why the load balancer had to be touched whichever way, then which one I chose, what I gave up and who'll notice first, and last what would change my mind. If I chose something else from this, that's right too. For the second: I dropped the load balancer, because we only have one machine, and moved the database back onto it. We went from about 52 US dollars a month to about 14. Backups are my job now, so I'll be the first to notice if something breaks at night. I'd choose again on the day we need a second machine.

### Next

There's half the money, and the site's still open. Now try the other end: with ten times the people, what gives first?
