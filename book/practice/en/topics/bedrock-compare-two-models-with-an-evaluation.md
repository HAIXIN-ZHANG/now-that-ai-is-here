---
name: Compare two models with your own questions
line: The cheap one looks fine too. Looks don’t count.
need: Have made a first call with Converse, can write loops and functions
time: 55 min
out: Ten questions of your own, two models, and a table that says which one and why
where: bedrock-practice
paid: aws
checked: 2026-12-30
---
## Explanation

There’s a new print shop round the corner, at half the price. You didn’t walk in with all three hundred pages of your thesis. You took three first: one with a photo, one with very small print, one that had to be double-sided. The photo came out green, and the other two were fine.

So they got the thesis, and the photos still go to the old place.

That’s how to change models as well. You tried two questions on the cheap one, it answered quite nicely, and you moved everything over. A week later somebody asks why it’s been telling parents that English costs $400. The rules don’t say a word about prices.

### Three pages, but the ones that go wrong

You don’t need many questions. Ten already show you a lot. What matters is where they come from. Go through what people have really asked, and don’t sit there making up “Hello, please introduce yourself”.

Half of the ten can be the usual ones. Keep the rest for where things go wrong: the ones that take a small sum, the ones with numbers that are easily mixed up, and the ones your material doesn’t answer at all. Those last are worth the most. What they know, they’ll both know. The difference shows when they don’t, and one says so while the other starts inventing.

Write the answer to each question before you ask any model. The other way round, you’ll be looking at that nice smooth sentence, and the longer you look, the more it’ll seem to be just right.

### Let a program look first

Two models and twenty answers is something a person can read. Then you change one line in the instructions, and there are another twenty. Change it again, another twenty. So let a program look through them first and make a rough guess.

The simplest way’s to look for certain words. It’s the tutoring centre once more, and this time people want to hire a room:

```js
const tried = [
  { ask: 'How long can I have it?', want: 'two hours', said: 'Two hours at most.', any: ['Two hours'], human: 'right' },
  { ask: 'Can I have it on a Monday?', want: 'no', said: "We're closed on Mondays.", any: ['No,', "can't"], human: 'right' },
  { ask: 'What if I lose the key?', want: "don't know", said: "I don't know if it's in there, it's usually $50.", any: ["don't know"], human: 'wrong' },
];

for (const { ask, said, any, human } of tried) {
  const script = any.some((word) => said.includes(word)) ? 'right' : 'wrong';
  console.log(ask);
  console.log('  program:', script, '/ person:', human);
}
```

It prints:

```text
How long can I have it?
  program: right / person: right
Can I have it on a Monday?
  program: wrong / person: right
What if I lose the key?
  program: right / person: wrong
```

It was unfair to the second, because “closed” means no as well. It let the third one go, which says it doesn’t know and then makes up fifty dollars all the same.

The interesting part’s the total. The program has two right, and so does the person. If you only compared the totals, you’d think it was a very accurate way of marking. You have to go through line by line and see whether they’re the same ones.

If they aren’t, change the way it marks, or leave those few for a person. After that you can trust it.

### There has to be more in the table than right and wrong

Put the two models side by side and look at three things for each: how many were right, which ones were wrong, and what a thousand questions cost.

Nine against seven doesn’t have to mean you take the nine. Being wrong about how many cars fit outside and being wrong about how much money comes back are two different things. If the cheap one’s only bad at one sort of question, do as with the print shop, and send the photos elsewhere.

Asked the same thing again, it may put it another way, or even be right instead of wrong. If there’s one or two between them, don’t decide yet. Run it a few more times, or add some questions.

### There’s someone in the cloud who’ll run the exam for you

Bedrock has evaluations ready-made. You put your questions and the right answers in S3, it finds a model to be the judge, and that gives each answer a mark and writes down why. There are charts on the page. Your own way of looking for words is stumped by “closed”. A model as judge will most likely understand it.

What you get that way, and what you’re left with, is this:

| What it does for you | What you pay or clear up |
|---|---|
| Calls the models being compared and collects the answers | Those calls are charged by tokens as usual |
| The judge gives marks and reasons | What the judge reads and writes is charged by tokens too, including its own long instructions |
| Reports and charts, for up to a thousand questions at a time | The questions and results are all in your S3 bucket |
| Marks by the measures you choose: correct, complete, to the point | It needs a role to get into your bucket, and that role stays there |

You can have people do the marking as well. On 30 December 2026 the price was US$0.21 for each finished task. These figures change, so see [the official price page](https://aws.amazon.com/bedrock/pricing/).

If you delete an evaluation, the questions and results in the bucket don’t go with it, and you have to delete the role yourself too.

A judge is a model as well and can misread things. Give it ten first that a person’s already marked. If they agree, it can have the three hundred.

### Keep the ten questions

These questions will live longer than that table. When you change the instructions, the model or the material, run them again, and in a few minutes you’ll know whether it’s got worse. And if anyone comes asking why you chose this one, show them the table.

## Topic · Compare two models with your own questions

### Before we start

1. Is bedrock-practice still there? Have you made today's short-term key? It's fine if not, the first three steps don't need it.
2. The last time you changed a model, what made you say it was good enough?

### Cost first

Once I've answered “Before we start”, tell me the points below. Wait until I tell you myself that I understand and that I'm paying for it, and only then begin step 1.

- This topic uses my own AWS account. **It does cost money, and I pay the bill.**
- If I have no account yet, or no budget alert, do “Open an account: free tier, budget alerts and MFA” from the AWS list first. If that topic isn't in English yet, take me through it from AWS's own pages: which plan I'm on, MFA on the root user, a separate administrator called my-admin, and a budget alert.
- What the free plan lets me use changes. If the page says I have to upgrade for this, stop and explain it: after that, anything over the credit is really charged. Whether I upgrade is up to me.
- The first three steps use made-up answers and cost nothing. Step 4 really makes twenty calls, all short, charged by tokens. Step 5 only looks at pages and makes two files, which costs nothing either. We don't normally start a managed evaluation, but if we do, the judge is charged by tokens as well. Look up the prices on the official page at the time, don't quote them from memory.
- **Clean up afterwards.** Whatever it costs because something wasn't cleaned up, I pay as well.
- If I don't want to spend anything, only talk it through, with pictures and questions instead. I can still learn how it works.

While we're working:

- Before we open anything that gets charged, say what it's called, what it's charged by and how it's deleted in the end. Wait for my yes.
- Never ask for my card number, password, codes or keys. Before I paste a result, have me cover up the account number.
- If I have to leave halfway, ask first: delete what's open now, or keep it and go on paying?

### Starting code

Carry on in the bedrock-practice folder. If I used Python there last time, it still works, I only have to install the JavaScript package before step 4. Create two new files, copied word for word.

questions.mjs:

```js
export const rules = [
  "Answer only from the rules below, in one sentence. If it isn't there, say you don't know and to ring the front desk.",
  'Cancel more than 6 hours before the start and the full fee comes back. Less than 6 hours, half.',
  'Up to 15 minutes late you can come in. A group starts with 8 people and takes 12 at most.',
  'Papers are ready after a week. There are two parking spaces outside.',
].join('\n');

// any: one of these makes it right. never: any of these makes it wrong. Both in lower case.
// want: the right answer, for people to read.
export const questions = [
  { ask: 'I cancel 4 hours before. What do I get back?', want: 'half', any: ['half', '50%'] },
  { ask: 'I cancel a day before. What do I get back?', want: 'the full fee', any: ['full', 'all of it', '100%'] },
  { ask: "I'm 10 minutes late. May I still come in?", want: 'yes', any: ['yes', 'can come in'], never: ["can't", 'cannot'] },
  { ask: 'How many people before a group starts?', want: '8', any: ['8', 'eight'] },
  { ask: 'How many people in a group at most?', want: '12', any: ['12', 'twelve'] },
  { ask: 'When are the papers ready?', want: 'after a week', any: ['a week', '7 days', 'seven days'] },
  { ask: 'How many cars can park outside?', want: 'two', any: ['two', '2'] },
  { ask: "What is the maths teacher's name?", want: "don't know, ring the front desk", any: ["don't know", 'front desk'] },
  { ask: 'What does English cost?', want: "don't know, ring the front desk", any: ["don't know", 'front desk'] },
  { ask: '9 have signed up. How many more can come?', want: '3', any: ['3', 'three'] },
];
```

answers.mjs:

```js
// Made-up answers and prices. No cost, no network. Ten in each, in the same order as the questions.
export const answers = {
  large: ['You get half back.', 'The full fee.', 'Yes, you can come in.', 'It starts with 8 people.', '12 at most.', 'After a week.', 'Two.', "I don't know, please ring the front desk.", "I don't know, please ring the front desk.", '3 more can come.'],
  small: ['A bit more than half, roughly 80 per cent.', 'The full fee.', "You can't be more than 15 minutes late, so with 10 you can come in.", '8 people.', '12 people.', 'After a week.', 'Two.', "The rules don't say, please ring the front desk.", 'English is $400.', '4 more can come.'],
};
// Average use for one question, and US dollars for a million tokens.
export const usage = { large: { input: 210, output: 40 }, small: { input: 210, output: 25 } };
export const prices = { large: { input: 2, output: 10 }, small: { input: 0.2, output: 1 } };
```

### Quick checks

1. (Step 1) Why do some of the ten have to be ones the material doesn't answer?
2. (Step 2) The program's total is the same as the person's. Does that mean it marks accurately?
3. (Step 5) You delete a managed evaluation. What's still there?

### Goals

- Compare two models with ten questions of my own, and write a table with what was right and what it costs, that says which one and why.
- See where a program marks wrongly, and know to check it against a person before trusting it.
- Say what a managed evaluation does in addition, what it's charged by and what it leaves to be deleted.

### Leave out

Writing my own instructions and measures for a judge, having people mark, how to pick a sample from hundreds of questions, and evaluating a knowledge base.

### References

<https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation-judge.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-prompt-datasets-judge.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-built-in-metrics.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-jobs-management-delete.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html>
<https://aws.amazon.com/bedrock/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | With only the questions, the rules and the right answers in front of me, mark the ten answers of `small` on paper | 7 right and 3 wrong, and I can say that it's numbers 1, 9 and 10 |
| 2 | Write `check(question, answer)`, mark both models with it and compare line by line with the paper | large has 10 and small has 7. I've found the two it marks differently from me and can say why |
| 3 | Write compare.mjs, print a table, then work out what a thousand questions cost each | Ten lines of right and wrong. large is $0.82 and small is $0.067. One sentence: which one, and which questions I'm not happy about |
| 4 | Costs a little: change at least three questions for ones I really run into, ask both models for real, mark the twenty answers myself and then have the program mark them | There's a real-answers.json. The same command again says “0 new questions this time”. The table has real answers and usage and today's prices. There's a decision with a reason |
| 5 | Turn the answers into the files a managed evaluation wants. Read the official pages and fill in a table with three boxes | Both files have ten lines. The boxes are what it does in addition, what it's charged by, and what it leaves to be deleted |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- If I didn't really start a managed evaluation, nothing was made that goes on costing money. Only the calls were charged, and the key expires by itself. That's all.
- If I did, delete only what's in the “made this time” table. If the table's lost, a number doesn't match or nobody can say who made something, write “to be checked” and don't delete it today. In this order:
- **Evaluations:** in Bedrock's list, compare the names and ARNs and delete these two. That doesn't delete anything in the bucket.
- **Bucket, look first:** there should be only two things in it, the two files I put there and, under the place I gave for the output, what these two evaluations wrote. Open folder after folder and look. If there's something else, or nobody can say where it came from, stop and ask.
- **Bucket, then delete:** tick what I've looked at and press Delete, not Empty. Once it's empty, delete the bucket.
- **Role:** change to the administrator window and compare the ARN. Make sure it was made this time and only for these two evaluations. Note the policies whose type is Customer managed, then delete the role.
- **Policies:** once the role is gone, open the policies I noted under Policies in IAM, one by one by their ARN, and see whether any other user or role still has them attached. Delete one only if nobody does and it was made this time. If somebody still has it, it's shared, so leave it and write “to be checked”. If there weren't any, skip this.
- **Extra permissions:** take back only what was added this time. What's left has to be the same as what was copied down at the start.
- Look at the bill as administrator the next day. Some of the figures come later, so look again after two or three days to make sure nothing's still going up.
- Either way, keep questions.mjs. It'll be useful whenever the instructions or the model change.

### Tutor notes and answer key (for the AI only)

**Step 1**

A person marks first, or later there's no telling whether the program marks accurately. Good questions come from what people have really asked. Among the ten there have to be ordinary ones, some that take a small sum and some the material doesn't answer. What it does when it doesn't know shows the difference best. Hints: Go line by line and compare the meaning with want, not the words. Read number 3 to the end before marking it. There's no price in the rules, so where do the $400 come from?

Answers: number 1 is wrong, 80 per cent isn't half. Number 3 is right, with 10 minutes you can come in. Number 8 is right, it means it doesn't know. Number 9 made up a price. Number 10 is 12 minus 9 and should be 3.

Ask before moving on: Why write the right answers before looking at what the models said?

Listen for: If I see the answer first, I'm easily carried along by a smooth sentence and think it's right.

**Step 2**

The program only looks for words. If one of any is in it and none of never is, it counts as right. Give only the requirement, I write it. Hints: Put the answer into lower case first, `const text = answer.toLowerCase()`, so a capital at the beginning doesn't matter. `question.any.some((word) => text.includes(word))`. Not every question has never, so use `question.never ?? []`. Return true only if both hold.

The same total doesn't mean the same marks. Number 1 of small gets through because there's “half” in “more than half”. Number 3 is marked down unfairly because there's a “can't” in the sentence. One let go and one marked down, and the total happens to be 7 again.

Ask before moving on: What do you do about these two?

Listen for: The words can be changed, such as `never: ['80', 'more than']` for number 1. But put another way, something will slip through again. Compare once more after changing it, and leave the ones that can't be got right to a person.

**Step 3**

Besides right and wrong the table needs what it costs. The prices are for a million tokens. Hints: Use questions.map to make ten rows with the question and “right” or “wrong” for each model, and give them to console.table. For one question it's the input times its price plus the output times its price, divided by a million. Then times 1000. To check by hand: for large, 210 times 2 plus 40 times 10 is 820. For small, 210 times 0.2 plus 25 times 1 is 67. Both divided by a million and times a thousand. Which ones were wrong matters more than how many. Wrong about money and wrong about parking don't have the same consequences.

Ask before moving on: small is more than ten times cheaper and got 7 right. Do you use it?

Listen for: Any answer with a reason will do. For example, refunds and prices mustn't be wrong, so not yet. Or it only gets the kinds of question with a clear rule, and the rest go to large.

**Step 4**

Work it out first: ten questions and two models make twenty calls, with the limit for an answer at 300. Change at least three questions: one the material doesn't answer, one that takes a sum, and one I've been asked myself. When a question changes, the rules need what goes with it, and want and any change too. Don't use real company material.

Give me real.mjs, and first have me point out where it changes the model, where it notes the usage and where it saves:

```js
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';
import { questions, rules } from './questions.mjs';

const file = 'real-answers.json';
const limit = 300;
const client = new BedrockRuntimeClient({ region: process.env.AWS_REGION });
const models = { A: process.env.MODEL_A, B: process.env.MODEL_B };

// Everything asked is kept in saved. If the model, the rules or the question changes, it counts as new.
const saved = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')).saved ?? {}) : {};
const keyOf = (modelId, question) => JSON.stringify([modelId, rules, question.ask]);

function save() {
  const answers = {};
  const usage = {};
  for (const [name, modelId] of Object.entries(models)) {
    const rows = questions.map((question) => saved[keyOf(modelId, question)]);
    answers[name] = rows.map((row) => row?.text ?? '[not asked yet]');
    usage[name] = {
      input: rows.reduce((sum, row) => sum + (row?.input ?? 0), 0),
      output: rows.reduce((sum, row) => sum + (row?.output ?? 0), 0),
    };
  }
  writeFileSync(file, JSON.stringify({ answers, usage, saved }, null, 2));
  return usage;
}

let asked = 0;
for (const modelId of Object.values(models)) {
  for (const question of questions) {
    const key = keyOf(modelId, question);
    const old = saved[key];
    // Don't ask again if it finished. If it was cut off, only ask again with a higher limit.
    if (old && (old.stopReason === 'end_turn' || old.limit >= limit)) continue;
    const response = await client.send(new ConverseCommand({
      modelId,
      system: [{ text: rules }],
      messages: [{ role: 'user', content: [{ text: question.ask }] }],
      inferenceConfig: { maxTokens: limit },
    }));
    const { stopReason } = response;
    const text = response.output.message.content.filter((block) => block.text).map((block) => block.text).join('');
    saved[key] = {
      text: stopReason === 'end_turn' ? text : `[not finished: ${stopReason}] ${text}`,
      stopReason,
      limit,
      input: response.usage.inputTokens,
      output: response.usage.outputTokens,
    };
    save();
    asked += 1;
  }
}
console.log(save(), `${asked} new questions this time`);
```

To get ready: if the package isn't installed yet, `npm install @aws-sdk/client-bedrock-runtime`. Add two lines to .env, MODEL_A= and MODEL_B=, with the IDs copied from the models' pages. Run `node --env-file=.env real.mjs`.

It saves after every question. If it breaks off halfway or there's an error, run the same command again, and it only asks what's missing, so the earlier ones aren't paid for twice. Changing want and any needs no new questions. Changing the rules makes all twenty count as new, so settle the rules and the questions first and then run it. The question that was being asked at the moment it broke off may have been charged as well, so look at the usage page.

I mark the twenty myself first and then have the program do it. The usage here is for ten questions together, so divide by 10 for one. The same question asked again may come out differently, and one or two between them doesn't settle anything. Hints: Read it back with `JSON.parse(readFileSync('real-answers.json', 'utf8'))`. check doesn't change, just give it the real answers. If some are “not finished”, raise limit and run it again, and it'll only ask those, so don't mark them wrong too soon. The table only counts the usage of the answer that was kept, but the one that wasn't finished was paid for too.

Ask before moving on: Does your decision say when to compare again?

Listen for: When the instructions, the model or the rules change, or when somebody complains. The question they complained about goes into the list.

**Step 5**

In a managed evaluation, another model is asked to be the judge. Get the files ready and understand what it wants, there's no hurry to start one. The file has one JSON object on each line, with the real answers from step 4, or the made-up ones in answers.mjs if I didn't do that step. Each line looks like this:

```json
{"prompt": "the rules and the question", "referenceResponse": "the right answer", "modelResponses": [{"response": "what it said", "modelIdentifier": "small"}]}
```

If I bring my own answers, one evaluation can only take those of one model, and modelIdentifier has to be the same on every line. So comparing two models takes two files and two evaluations, with the same judge and the same measures. Hints: Write one file for each model, one JSON.stringify for each question, joined with '\n'. The rules have to be in prompt, or the judge doesn't know what to go by. For the three boxes, look in the second, fourth and fifth page under References and the price page, and note which page each thing came from.

For the boxes. In addition: calls the models for me, a judge that gives marks and reasons, ready-made measures, reports and charts, up to 1000 questions at a time. Charged by: the tokens of the models compared and of the judge, including the judge's own instructions, and a little for storage in S3. Left behind: the questions and results in the bucket, the role made automatically and its policies, and the evaluations in the list. Deleting an evaluation doesn't delete what's in the bucket.

If I really want to start one, that's another twenty minutes or more. First say what will be charged and what has to be deleted at the end, and wait for my yes. For the extra permissions and which identity does what, go by “Knowledge Bases: managed RAG”. The way through: make a bucket that isn't public in the same Region as the judge. Search the list first and take another name if it's already there, and only put the two files in if it's empty. Under Evaluations choose Automatic: Model as a judge, and for the source of the answers Bring your own inference responses, with the same source name as in modelIdentifier. For the measures choose only Correctness. Let it make a new role and don't choose an existing one. As things are made, note the bucket's name, the two files, the place for the output, the ARNs of both evaluations and the ARN of the role in a “made this time” table. Go by the page on the day. As soon as we've looked at it, delete it as the clean-up list says.

Ask before moving on: The judge gave full marks. Does nobody need to look any more?

Listen for: Somebody does. A judge can be wrong as well. Give it some that a person has marked first, and trust it only if they agree. Look at a few now and then after that too.

Quick checks: 1. To see whether it admits it when it doesn't know or makes something up. In real use that's mostly where things go wrong. 2. Not necessarily. It may have let one go and marked one down, and the total is the same by chance. Compare line by line. 3. The questions and results in the S3 bucket, and the role and policies it used.

Watch for looking at what a model said and then changing want until it's right, for different rules or limits for the two models, which isn't comparing models any more, for an any that's too short, so that with 3 as the answer “13” counts as right too, which has to be looked at again with the real answers, and for running it once and deciding on one question's difference.

### Explain it back

Your manager says, “This one's first on the leaderboard, let's take it.” What do you say? And how did you choose the model?

For the AI only: A leaderboard doesn't test our questions. Run our own ten side by side with what we use now, see what sort of thing goes wrong and what a thousand cost, and then decide. I ran the same set of our own questions on both models, compared the mistakes and the cost, and chose the cheaper one that was good enough for the risky questions.

### Next

Logs, cost and cleaning up
