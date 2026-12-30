---
name: DynamoDB: think of the questions first, then make the table
line: To find three people, it went through five thousand. Every single time.
need: Can write JavaScript functions and know roughly what a table in a database looks like. For the steps that cost money, a practice identity too
time: 60 min
out: A table designed from the questions, and a note that can say why things are kept the way they are
where: aws-practice
paid: aws
checked: 2026-12-31
---
## Explanation

One whole wall of the old hardware shop is little drawers. There are hundreds of them, each with a label.

You want forty-mil brass countersunk. Reg doesn’t look up. Out goes a hand, open comes a drawer, and there’s a fistful in a paper bag.

Somebody comes in and says they bought some screws here the other week. They can’t remember what they were called. Brownish. Quite short.

Reg looks up, and looks at the wall.

### There’s only one label on a drawer

DynamoDB is a wall like that. It’s one of AWS’s databases, with no machine for you to look after, and you pay for what you store and what you ask. It’s fast because everything that goes in says which drawer it belongs to.

That label’s called the partition key. Say what’s on the label and it goes straight to that one drawer, however big the wall is. A drawer can hold a lot of things, kept in order by a second one, the sort key. The two together pick out exactly one thing.

It can also look without a label, the same way as Reg, by opening one drawer after another. That’s called a scan.

### See how many it goes through

A running group has twelve people, and each of them wrote down thirty days. The label’s the name, and inside the drawer it’s in order of days. Save it as `runs.mjs` and run it with `node runs.mjs`:

```js
const names = ['Tess', 'Walt', 'Ines', 'Dave', 'Suki', 'Omar', 'Bron', 'Jun', 'Nell', 'Gus', 'Farah', 'Pip'];
const wall = new Map();
for (const [i, name] of names.entries()) {
  const days = [];
  for (let day = 1; day <= 30; day += 1) days.push({ name, day, km: (i * 3 + day * 5) % 11 });
  wall.set(name, days);
}

function query(name, from, to) {
  const found = wall.get(name).filter((run) => run.day >= from && run.day <= to);
  return { found, read: found.length };
}

function scan(wanted) {
  const all = [...wall.values()].flat();
  return { found: all.filter(wanted), read: all.length };
}

const week = query('Ines', 8, 14);
console.log(`Ines, second week: found ${week.found.length}, went through ${week.read}`);
const far = scan((run) => run.km === 10 && run.day === 2);
console.log(`Ten kilometres on day 2: found ${far.found.length}, went through ${far.read}`);
```

It prints:

```text
Ines, second week: found 7, went through 7
Ten kilometres on day 2: found 2, went through 360
```

There’s nothing hard about the second question. The label just doesn’t say the day.

What catches people most is adding a filter to a scan. It looks like “only that one, please”, and what it really does is go through the lot and then throw away what you didn’t want. The official page puts it plainly: the filtering happens after the reading, and you’re charged for what was read. With three hundred, it’s so quick you can’t tell. Three years later it’s the same line of code, only slower and dearer, and there was never a day when it gave an error.

So when you read code, look for the word scan first. If it’s there, ask one more thing, whether this table’s going to grow. Going through it once to move the data, or for a report each month, is nothing. If it happens for everybody who comes along, it has to change.

### The other way round

With Postgres, you usually put everything away tidily first and worry about the questions later. There’s always `JOIN`, and there’s always `WHERE`.

Here it’s the other way round. [The official advice](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html) is not to start designing until you know which questions it has to answer. So the first step isn’t code, it’s sentences. One question a line, saying what the person asking already has in their hand:

- I have a name, and I want to see how much they ran this week.
- I have a name and a day, and I want to change that one.
- I have a day, and I want to know who ran the furthest.

For the first two, the name on the label is all you need. In the third you don’t have the name yet, so it’s the wrong label.

A label has to tell things apart, too. If all it says is “left-handed” or “right-handed”, tens of thousands get squeezed into two drawers, and however fast the drawer opens, you’ll be rummaging for a long time. A name, an order number, a seat number, something with one for each person or each place, is what makes a good label.

### Put up another wall

For the third one, you ask it to look after another wall, with the same things in it and the day on the label. That’s called a global secondary index, or GSI for short. You only ever put things in the first wall, and the other one follows by itself.

It costs you two things. Everything’s stored twice, and one write is charged as two. And the other wall’s a tiny bit behind, normally less than a second, so if you’ve only just written something and go to look there, it may not be there yet. For who ran the furthest, a second doesn’t matter. For whether this seat’s been sold, don’t look there.

### Don’t cover up somebody else’s

Putting something in is called put. If there’s already something in that exact place, it doesn’t make a fuss. It just swaps in the new one.

If you want “only if it’s empty”, you have to say so. Put it in with a condition, `attribute_not_exists`, and if there’s something there it doesn’t put it in, and answers `ConditionalCheckFailedException`. The check and the putting in happen in one go, so even if two people come at the same moment, only one of them gets it in. Looking first and then putting it in doesn’t work. Both of them look, both see nothing, and both put theirs in.

### When not to use it

If you can’t pin the questions down, if somebody wants to look at it another way every day, if several tables have to be joined, or you need totals and averages, use Postgres. If there are only a few questions, they stay the same for years, and there’s a great rush at busy times, this one’s very little trouble.

If you aren’t sure, use the one you already know.

The customer with the brownish screws came back later, and this time they’d brought the paper bag. On it, in pencil, it said: Assorted.

## Topic · DynamoDB: think of the questions first, then make the table

### Before we start

1. Have you used Postgres or another database? Can you say what a primary key is?
2. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
3. Do you want to spend money and do all of it, or only work on your own computer?

### Cost first

Once I've answered "Before we start", go through the points below with me. Wait until I've said in so many words "I understand, and the costs are mine" before you begin step 4.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to "Open an account: free credit, budget alerts and MFA" first.
- **Which step might start costing money:** Not steps 1 to 3, which are all on my own computer. From step 4 it's charged by how much is read and written, and when nobody uses it there's only the storage. The prices listed for `us-east-1` on 30 December 2026: 0.625 dollars for a million units written, 0.125 dollars for a million units read, and nothing for the first 25 GB stored. These steps only make a few dozen, which is less than a cent, before tax. With an index, each write is charged once more.
- **What could cost money is scanning a big table over and over,** or a program with a mistake in it that never stops writing. Here there are only a few items, and we delete the table when we're done.
- **If I have to leave halfway:** Delete the table, and what's in it goes too, along with the index. Then take back the permissions.
- **Look the next day:** Is the DynamoDB line on the bill still going up? Is the table really gone?
- Prices change, and they differ between Regions. Before we start, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, do steps 1, 2, 3 and 5 with the table below, which only lives in memory and needs no account. Talk me through step 4, and write down that I didn't do it.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- Only made-up names go in the table, and nobody who has really signed up.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID.

### Today's ticket

Show me this ticket first, just as it is, the way it would turn up at work:

> **The sign-up reminders keep getting slower**
> Every morning we send a reminder to the people who've signed up. The table was made by the last person here. Things go in and they come out again, and they said "optimise later". There are five thousand items now and about fifty thousand next year.
> We only ever ask three things: ① Which times has this person signed up for? ② Who's in this time? ③ Has this person already signed up for this time? If they have, a second one mustn't go in.
> Done when: for all three questions, the number it goes through is the same as the number it finds.

### Keep a record

Fill this in before step 4. **Choose a run code first.** It's the date plus three random lower-case letters, such as `1230kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 4 | Inline policy | `practice-slots-CODE` | It has no ID, so write the name |
| 4 | Table, with one index | `practice-slots-CODE` | The `TableArn` |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write "to check". Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked "to check" with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

If I'm paying, I sign in with the practice identity, choose the Region `us-east-1` and open CloudShell, and all the files go there. If I'm not, I work on my own computer. Type `node -v` first, which has to be 22.18 or later. Either way, start with a folder just for this time. Change the first line to your own run code. If it says the folder exists, choose another:

```bash
RUN=1230kqx &&
mkdir -p ~/aws-practice &&
mkdir ~/aws-practice/slots-$RUN &&
cd ~/aws-practice/slots-$RUN
```

Once that works, make two more files. `table.mjs` is a table that only lives in memory and is gone when you close it. It has learnt just a few of the things DynamoDB can do, and it counts for you how many it went through:

```js
export function makeTable(partitionKey, sortKey) {
  const drawers = new Map();
  return {
    put(item, { onlyIfNew = false } = {}) {
      const drawer = item[partitionKey];
      const place = item[sortKey];
      if (drawer === undefined || place === undefined) throw new Error("both keys are needed");
      if (!drawers.has(drawer)) drawers.set(drawer, new Map());
      if (onlyIfNew && drawers.get(drawer).has(place)) throw new Error("ConditionalCheckFailed: there is one already");
      drawers.get(drawer).set(place, item);
    },
    query(drawer) {
      const inside = drawers.get(drawer) ?? new Map();
      const items = [...inside.keys()].sort().map((place) => inside.get(place));
      return { items, read: items.length };
    },
    scan(wanted) {
      const all = [...drawers.values()].flatMap((inside) => [...inside.values()]);
      return { items: all.filter(wanted), read: all.length };
    },
  };
}

const slots = ["eng-sat", "eng-sun", "math-sat", "math-sun", "code-sat", "code-sun"];

// five thousand made-up sign-ups, the same every time
export function someSignups(count = 5000) {
  return Array.from({ length: count }, (_, i) => ({
    signupId: "s" + (i + 1),
    at: i,
    student: "student " + (i % 2000),
    slotId: slots[((i % 2000) * 7 + Math.floor(i / 2000)) % 6],
  }));
}
```

`old.mjs` was written by a colleague. **Don't change it yet, and don't tell me what's wrong with it:**

```js
import { makeTable, someSignups } from "./table.mjs";

const table = makeTable("signupId", "at");
for (const one of someSignups()) table.put(one);

function show(question, { items, read }) {
  console.log(`${question}: found ${items.length}, went through ${read}`);
}

show("What student 7 signed up for", table.scan((one) => one.student === "student 7"));
show("Who is in maths on Saturday", table.scan((one) => one.slotId === "math-sat"));

table.put({ signupId: "s9001", at: 9001, student: "student 7", slotId: "code-sat" });
table.put({ signupId: "s9002", at: 9002, student: "student 7", slotId: "code-sat" });
show("Is student 7 in coding on Saturday", table.scan((one) => one.student === "student 7" && one.slotId === "code-sat"));
```

To run it: `node old.mjs`.

Before step 4, I sign in as the administrator in a private browser window (the one from step 4 of "Open an account", not root. If I haven't got one, I go back and do that step first) and do one thing. **First, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If I've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop and find out where it came from before we start.

Give the practice identity an inline policy for a while, called `practice-slots-CODE`. Change the two places that say `CODE` to your own:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:CreateTable",
        "dynamodb:DescribeTable",
        "dynamodb:PutItem",
        "dynamodb:Query",
        "dynamodb:Scan",
        "dynamodb:DeleteTable"
      ],
      "Resource": [
        "arn:aws:dynamodb:us-east-1:*:table/practice-slots-CODE",
        "arn:aws:dynamodb:us-east-1:*:table/practice-slots-CODE/index/*"
      ]
    },
    { "Effect": "Allow", "Action": "dynamodb:ListTables", "Resource": "*" }
  ]
}
```

If mine is the new kind of account that signs in with Google or GitHub, don't add the permissions. I use my own identity. Use the Region AWS gave me, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) You add a filter to a scan and only get three items back. How many are you charged for?
2. (Step 2) You're designing a table for DynamoDB. What do you write down first?
3. (Step 4) How do you make sure that the same person and the same time can only go in once?

### Goals

- Say what the difference is between a query and a scan, and spot code that's going to get slower and slower.
- Start from a few questions, choose a partition key and a sort key, and know when another index is needed.
- Keep out a second copy by writing with a condition.

### Leave out

Several kinds of thing in one table, transactions, Streams, paying for reads and writes in advance, backups, installing DynamoDB on your own computer.

### References

AWS, tables, partition keys and sort keys: <https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html>

AWS, the questions come first: <https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html>

AWS, how a scan reads and is charged: <https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Scan.html>

AWS, query: <https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Query.html>

AWS, global secondary indexes: <https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GSI.html>

AWS, reading straight after writing: <https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html>

AWS, writing with a condition: <https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Expressions.ConditionExpressions.html>

AWS, paying for what you use: <https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/on-demand-capacity-mode.html>

AWS, DynamoDB prices: <https://aws.amazon.com/dynamodb/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `old.mjs`, see how many each of the three questions goes through, and say where the fault is | It finds 3 and goes through 5000. The same person went in twice for the same time, with no error |
| 2 | No code yet. Write the three questions from the ticket as "what I have, what I want", and then write down the keys | All three are written. I can say why one label isn't enough |
| 3 | Make `new.mjs`, put everything in by my own design, and ask the three questions again | Each one goes through as many as it finds. The second time the same one's put in, it's kept out |
| 4 | (Costs money) Make the real table, put in four items and ask two questions, then scan once to compare | The same item goes in twice, and the second time it says `ConditionalCheckFailedException`. I can see how many the query and the scan each read |
| 5 | Write a note about the change and answer one review comment | The note has the numbers before and after. I can say what one more index costs |
| 6 | Delete everything and take the permissions back. If I only worked on my own computer, say which things would have to be deleted | Every item in the clean-up has been checked, and the results pasted |

### Clean-up

Step 6 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the "Keep a record" table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write "to check" and don't delete it today.

Paste the names and IDs in the commands from the table, not from variables, and add `--region us-east-1` to each.

- **The table:** `aws dynamodb delete-table --table-name TABLE_NAME_IN_THE_TABLE`. The index and everything in it go too. It takes a little while.
- **Check they're really gone:** Run the command from step 4 that look for the name again. Nothing in the table is there any more. An error doesn't count.
- **Look again from somewhere else:** In the administrator window, open Tables in DynamoDB. Look at `us-east-1` first and then at the Region I usually use. These are shown one Region at a time. If I don't recognise something, write it down and don't delete it.
- **Take back the permissions:** Once all that's confirmed, delete the inline policy `practice-slots-CODE` from the practice identity. What's left should be the same as what was copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws dynamodb list-tables --region us-east-1` in CloudShell. It should have no permission (an error with `AccessDenied` in it). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the DynamoDB lines. Whether something's been deleted is decided by what's in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.
- **The files on my computer:** It's all made up, so keep them or delete them.

### Tutor notes and answer key (for the AI only)

I haven't seen the AWS commands before. Give them to me straight, one at a time, and say what each one does.

**Step 1**

Have me guess first: to find student 7, how many does it have to go through? Then run it.

The third question goes through 5002 and finds 2. Nothing complained when they went in.

This has to come up: my colleague used `signupId` as the label. Every item has a different one, so there are as many drawers as there are things. But the people asking never have that number.

If I'm stuck: in the three questions, what does the person asking have in their hand? What's written on the label? And with fifty thousand, how many will it go through?

Ask before moving on: There are five thousand now, and it's there in the blink of an eye. Why is it a fault all the same?

Listen for: It always finds three, and what it goes through grows with the whole table. It'll never give an error. It'll just be slower every day, and dearer every day.

**Step 2**

Only say what's needed: write each question on one line, "what I have" on the left and "what I want" on the right. Choose the labels when they're all written.

If I'm stuck: in the first I have a name, so the name goes on the label. In the third I have a name and a time, so where does the time go? In the second I only have the time, and the first label's no help, so what then?

A design to compare with: the partition key is `student` and the sort key is `slotId`. Add one index the other way round, `slotId` first and `student` second.

This has to come up: the same person and the same time have the same two keys, so there's only one place for them. "No second copy" comes free with the right keys.

If I want `student` with a random number after it, have me try the third question. Two will go in.

Ask before moving on: The boss would also like to see which subject gets the most sign-ups each month. Does that need another index?

Listen for: Not yet. Something that's looked at now and then and needs totals is better exported and worked out in Postgres. Only the questions that come every day are worth a wall.

**Step 3**

Only say what's needed: make two `makeTable` in `new.mjs`, and the second one plays the index. Write a `signUp(one)` that puts it in the first and, when that worked, in the second. In the real DynamoDB it looks after the second itself, and I don't put anything there.

If I'm stuck: `makeTable("student", "slotId")` and `makeTable("slotId", "student")`. To keep out a second copy, use `put(one, { onlyIfNew: true })`, catch the error outside and print it. Change all three to `query`. For the third, picking the time out of student 7's few items is fine, since there are never more than six in a drawer.

Student 7 has 3, and maths on Saturday has 834, and it goes through exactly as many. Put `code-sat` in twice for student 7, and the second time it says there's one already. They end up with 4 and not 5.

Ask before moving on: Would it do to query first, and put it in if there's nothing?

Listen for: With one person clicking slowly, yes. With two requests squeezed together, both find nothing and both put theirs in. In this table the later one covers the earlier one, and doesn't tell me. With a condition, the check and the putting in are one thing.

**Step 4**

Before making anything, have me say how it's charged for and how to delete it, and only go on when I agree. First `aws dynamodb list-tables --region us-east-1`, and only go on if the name isn't there.

Make `by-slot.json`, which is the index:

```json
[
  {
    "IndexName": "by-slot",
    "KeySchema": [
      { "AttributeName": "slotId", "KeyType": "HASH" },
      { "AttributeName": "student", "KeyType": "RANGE" }
    ],
    "Projection": { "ProjectionType": "ALL" }
  }
]
```

This has to come up: in the commands, `HASH` is the partition key and `RANGE` is the sort key. They're old names that stayed. `PAY_PER_REQUEST` means paying for what you use.

One at a time:

- `T="practice-slots-$RUN"`
- `aws dynamodb create-table --table-name "$T" --attribute-definitions AttributeName=student,AttributeType=S AttributeName=slotId,AttributeType=S --key-schema AttributeName=student,KeyType=HASH AttributeName=slotId,KeyType=RANGE --global-secondary-indexes file://by-slot.json --billing-mode PAY_PER_REQUEST --region us-east-1`. The `TableArn` goes in the table straight away
- `aws dynamodb wait table-exists --table-name "$T" --region us-east-1` waits until it's ready. If it says nothing, it's ready
- `aws dynamodb put-item --table-name "$T" --item '{"student":{"S":"Mia"},"slotId":{"S":"eng-sat"}}' --condition-expression 'attribute_not_exists(student)' --region us-east-1`

The S in `{"S":"Mia"}` stands for text. On the command line every value has to say which kind it is. From a program, there's a ready-made package that does it for you.

I change it myself after that: run the same line once more and look at the error, then put in Mia for `math-sun`, Arjun for `eng-sat` and Lachlan for `code-sat`.

Ask two questions, and look at `Count` and `ScannedCount`:

- `aws dynamodb query --table-name "$T" --key-condition-expression 'student = :who' --expression-attribute-values '{":who":{"S":"Mia"}}' --return-consumed-capacity TOTAL --region us-east-1`
- Who's in English on Saturday: add `--index-name by-slot`, change the condition to `slotId = :slot` and the value to `eng-sat`. I write this one myself.

Then scan to compare: `aws dynamodb scan --table-name "$T" --filter-expression 'student = :who'`, with the rest as in the first one. It finds the same number, and `ScannedCount` is 4.

If I'm stuck: `ResourceInUseException` means there's already one with that name. Don't delete it, check it against the table. If one's missing when I use the index straight after putting it in, wait a second and ask again. With only four items there's no difference in the money, so just look at `ScannedCount`.

Ask before moving on: `Count` is 2 and `ScannedCount` is 4. Which one do I pay for?

Listen for: The size of all 4. The two I didn't want have been read as well.

**Step 5**

The note about the change, in three to five sentences: what the three questions are, how the labels were chosen, how many it goes through before and after, what one more index costs, and what hasn't been dealt with.

The review comment: "Leave out the index, it makes every write cost twice. Use a scan with a filter for the second question. It only runs once every morning anyway." Have me answer it.

If I'm stuck: once a day, five thousand each time, how many is that in a month? With the index, how many more are written in a month? And with fifty thousand next year?

Ask before moving on: Could that comment be right?

Listen for: It could. Once a day on a small table, a scan costs next to nothing as well. But this ticket says ten times as many next year, and asks for it to go through only as many as it finds, so the index stays. In the answer, write the numbers and not "scans are bad".

**Step 6**

Only say what's needed: go through the clean-up item by item, and for each one say where I looked and what I saw. If I only worked on my own computer, have me say what I'd have to delete if I'd made the real one.

Ask before moving on: The table's empty and nobody uses it. Does it still cost anything?

Listen for: When you pay for what you use and nobody reads or writes, there's only the storage, and this little bit is inside the 25 GB that costs nothing. Delete it all the same, or one day nobody will know whose it is.

### Quick check answers (for the AI only)

1. For what was read. It goes through everything first, and then throws away what you didn't want.
2. The questions it has to answer, one on each line, with what you already have.
3. Make those two the keys, and write with `attribute_not_exists`.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `new.mjs`:

```js not-run
import { makeTable, someSignups } from "./table.mjs";

const byStudent = makeTable("student", "slotId");
const bySlot = makeTable("slotId", "student"); // plays the index

function signUp(one) {
  byStudent.put(one, { onlyIfNew: true });
  bySlot.put(one);
}

function show(question, { items, read }) {
  console.log(`${question}: found ${items.length}, went through ${read}`);
}

for (const one of someSignups()) signUp(one);
show("What student 7 signed up for", byStudent.query("student 7"));
show("Who is in maths on Saturday", bySlot.query("math-sat"));

const again = { signupId: "s9001", at: 9001, student: "student 7", slotId: "code-sat" };
try {
  signUp(again);
  signUp({ ...again, signupId: "s9002" });
} catch (error) {
  console.log(error.message);
}
show("What student 7 has now", byStudent.query("student 7"));
```

### Common mistakes (for the AI only)

- Giving every item a number as its primary key, the way you would in Postgres. The people asking don't have that number.
- Using something with only two or three values as the label, such as a status. Tens of thousands squeeze into two drawers, and it gets crowded at busy times.
- Thinking it's cheap once there's a filter.
- Forgetting that put covers up what's there. There's no error, so you think there wasn't a second copy.
- Trying to get everything into one table from the start. You'll find that online, and there's a reason for it. Get one kind of thing right first.

### Explain it back

1. A colleague says DynamoDB is faster than Postgres, so every new project should use it. What do you say?
2. Why do you start with the questions when you design a DynamoDB table?

For the AI only: When you know the key, it's always fast. When you don't, it has to go through everything. If you can't pin the questions down, need to join several tables or want totals, use Postgres. Write down what you're going to ask, and then choose. For the second: a query is only fast when I already know the partition key. So I list what the app will ask, pick keys that answer those questions directly, and add an index only when one of them needs a different key.

### Next

Queues: the slow part goes to the back, and what failed is kept.
