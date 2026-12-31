---
name: Follow one request to the end
line: Every part said it was fine. The letter still hadn’t come.
need: Have done “Queues: the slow part goes to the back, and what failed is kept”, and can read JavaScript functions. No account needed if you only work on your own computer
time: 60 min
out: A number that goes from the door all the way to the end, and a way to look anything up by it
where: aws-practice
paid: aws
checked: 2026-12-31
---
## Explanation

Up on the hill there’s a hole. A creek runs into it, goes round once and disappears.

At the bottom of the hill there are three springs, all clear and all just as cold. In the village they said the north one came from the creek. At the mill they said it didn’t. They’d argued about it for years and nobody was ever wrong, because water doesn’t say where it’s been.

One year two people turned up with a small bucket. They knelt down at the hole and tipped in something red. Then they walked down the hill, sat on a wall and waited.

### Every part keeps its own notes

A sign-up goes through more than one place. The door takes it in and puts it in a queue, whatever sends the letters picks it up, and another company outside delivers it. Each of them writes a log, and quite a lot of it.

Then somebody says: I signed up, and the letter never came.

The log at the door says: a sign-up came in, put in the queue. The log for the letters says: picked one up, sent. Picked one up, not sent. Picked one up, sent. There were six people in that minute. Was theirs the one that wasn’t sent?

You can’t tell. Each place made up a number for whatever it had in its hands, and each made up its own. The notes are all there, and they don’t join up.

### Tip in something red

There’s only one way. Right at the front, give this one a number, carry it all the way along, and have every place write it in every line of its log. The number’s usually called a request ID, and sometimes a correlation ID.

- **Where it’s made.** At the outermost door that’s yours. If there’s an API Gateway in front, it’s already given every request one, so use that. If somebody outside brings a number of their own, don’t just take it. They can write whatever they like.
- **How it’s carried.** When you call another service, it goes in a header. When you put something in a queue, it goes in the message. That’s the place where it’s most often lost. By the time something’s come through the queue, the request at the front was over long ago, and what wasn’t carried along is gone for good.
- **Where it’s written.** In every line of every log, and always under the same name. If it’s `requestId` here and `req_id` there, they don’t join up again.

Three people sit in three places, each with their own notebook. Save this as `spring.mjs` and run it with `node spring.mjs`:

```js
const notebooks = {
  'north spring': [['10:40', 'red'], ['11:05', 'blue']],
  'under the bridge': [['09:20', 'blue'], ['09:50', 'red']],
  mill: [['12:30', 'red']],
};

function follow(colour) {
  const seen = Object.entries(notebooks)
    .flatMap(([place, lines]) => lines.map(([time, what]) => ({ time, place, what })))
    .filter((line) => line.what === colour)
    .sort((a, b) => a.time.localeCompare(b.time));
  return seen.map(({ time, place }) => `${time} ${place}`).join(' → ');
}

console.log('red: ' + follow('red'));
console.log('blue: ' + follow('blue'));
```

It prints:

```text
red: 09:50 under the bridge → 10:40 north spring → 12:30 mill
blue: 09:20 under the bridge → 11:05 north spring
```

The red got as far as the mill. The blue got past the north spring, and that was that. There’s no need to guess whose fault it is. First you know which two places it was lost between.

### One thing to a line, as JSON

A log that’s meant for people likes to be a sentence. A log you want to search is better as JSON, with everything in its own box, so that a machine can pick out one number.

Four things in a line will do to begin with: which one it was, how far it got, whether it worked, and why not if it didn’t.

Think about what to leave out, too. Names, email addresses, passwords and sign-in tokens don’t go in a log. More people can usually open the logs than the database, and logs are kept for a long time. If you need to know who it was, write the number of the sign-up, and look the rest up somewhere that checks who’s asking.

### Now on AWS

What a function prints with `console.log` goes into the logs in CloudWatch, one group for each function. Normally you leaf through them a group at a time. Logs Insights can search several at once. Write one line that says “only this number, in order of time”, and you can see where it stopped. You pay for how much log it reads through, so keep the time narrow.

There’s also X-Ray. You don’t write it line by line. It draws for you where a request went and how long it spent in each place, which is good for finding out where it’s slow. The number it gives each request is called a trace ID, and that can travel through a queue too. Usually it only keeps some of them, so if you’re after one particular person on one particular day, you still need the number you wrote yourself.

These days there’s also a way that doesn’t belong to any one cloud, called OpenTelemetry. The idea’s the same.

### Give them the number

Once there’s a number, don’t keep it to yourself. On the page, in the letter, after the sentence that says something went wrong, there’s room for a small “reference number”. Next time somebody says their letter never came, you don’t have to start with “About what time was that?”

Towards evening, the water at the mill turned red. The people at the mill looked at it for a long time. Then one of them asked whether that colour washes out.

## Topic · Follow one request to the end

### Before we start

1. Have you done "Queues: the slow part goes to the back, and what failed is kept"? When something goes wrong, how do you usually look at the logs?
2. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
3. Do you want to spend money and do all of it, or only work on your own computer?

### Cost first

Once I've answered "Before we start", go through the points below with me. Wait until I've said in so many words "I understand, and the costs are mine" before you begin step 4.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to "Open an account: free credit, budget alerts and MFA" first.
- **Which step might start costing money:** Not steps 1 to 3, which are all on my own computer. From step 4, the functions are charged by how often and how long they run, the queue by the number of requests, and Logs Insights by how much log it reads through. The prices listed for `us-east-1` on 30 December 2026: 0.20 dollars for a million runs of a function, with the running time on top. For the queue, nothing for the first million requests each month and then 0.40 dollars a million. For Logs Insights, 0.005 dollars for every GB it reads. This time the log's only a few dozen lines. That's before tax.
- **Once it's connected to the function, it uses up requests even with no messages.** Lambda keeps asking the queue whether there's anything new. Forget to turn it off, and it'll go on asking.
- **If I have to leave halfway:** Delete the wire between them first, and it stops asking. Then delete both functions, the queue, the logs and the roles by the table, and take back the permissions last.
- **Look the next day:** Are the Lambda, Simple Queue Service and CloudWatch lines on the bill still going up? Is everything in the table really gone?
- Prices change, and they differ between Regions. Before we start, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, do steps 1, 2, 3 and 5. Both functions run on my own computer, the logs go into two files, and no account's needed. Talk me through step 4, and write down that I didn't do it.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- The addresses are all made up and end in `example`. No real letters are sent.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID.

### Today's ticket

Show me this ticket first, just as it is, the way it would turn up at work:

> **Signed up, and no letter**
> Arjun signed up yesterday afternoon. The page said "We've got it, and a letter's on its way soon", and there's still no letter today. The person who looks after the door checked, and it was put in the queue. The person who looks after the letters checked, and two from that minute weren't sent, but they can't say whether one of them was Arjun's.
> Done when: from now on everybody gets a reference number on their page. With that number, we can say within a minute how far it got, where it stopped and why. There are no names or email addresses in the logs.

### Keep a record

Fill this in before step 4. **Choose a run code first.** It's the date plus three random lower-case letters, such as `1230kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 4 | Two roles, one for each function | `practice-trace-CODE-door`, `practice-trace-CODE-mailer` | The roles' ARNs |
| 4 | Inline policy | `practice-trace-CODE` | It has no ID, so write the name |
| 4 | Queue | `practice-trace-CODE` | The queue's address |
| 4 | Two functions | The same names as the two roles | The `FunctionArn` of each |
| 4 | The wire, from the queue to the letters | It has no name | The `UUID` |
| 4 | Two log groups, made automatically at the first run | `/aws/lambda/` and then the function's name | Write the whole name |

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
mkdir ~/aws-practice/trace-$RUN &&
cd ~/aws-practice/trace-$RUN
```

Once that works, make five more files. `door.mjs` is the door and `mailer.mjs` sends the letters. **Don't change them yet, and don't tell me what's wrong with them:**

```js
import { randomUUID } from "node:crypto";
import { put } from "./queue.mjs";

export async function handler(event) {
  const id = randomUUID().slice(0, 8);
  const { student, email } = JSON.parse(event.body);
  console.log(`[${id}] a sign-up came in`);
  await put({ student, email });
  console.log(`[${id}] put in the queue`);
  return { statusCode: 202, body: JSON.stringify({ message: "We've got it, and a letter's on its way soon" }) };
}
```

```js
import { randomUUID } from "node:crypto";
import { deliver } from "./post.mjs";

export async function handler(event) {
  const batchItemFailures = [];
  for (const record of event.Records) {
    const id = randomUUID().slice(0, 8);
    const letter = JSON.parse(record.body);
    console.log(`[${id}] picked one up`);
    try {
      await deliver(letter.email);
      console.log(`[${id}] sent`);
    } catch (error) {
      console.log(`[${id}] not sent: ${error.message}`);
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }
  return { batchItemFailures };
}
```

`post.mjs` plays the company outside that delivers the letters, and `queue.mjs` is a queue that's only in memory:

```js
export async function deliver(email) {
  if (!email.includes("@")) throw new Error("there is no @ in the address");
  if (email.startsWith("full")) throw new Error("their mailbox is full");
}
```

```js
export const waiting = [];

export async function put(message) {
  waiting.push({ messageId: "m" + (waiting.length + 1), body: JSON.stringify(message) });
}
```

`run.mjs` has six people sign up one after another. Each side writes its own log, `door.log` and `mailer.log`. The times are made up, and go a bit faster than real ones:

```js
import { appendFileSync, rmSync } from "node:fs";
import { handler as door } from "./door.mjs";
import { handler as mailer } from "./mailer.mjs";
import { waiting } from "./queue.mjs";

const people = [
  ["Mia", "mia@school.example"],
  ["Arjun", "arjun.school.example"],
  ["Lachlan", "lachlan@school.example"],
  ["Zoe", "zoe@school.example"],
  ["Noor", "full-noor@school.example"],
  ["Tess", "tess@school.example"],
];
let clock = Date.parse("2026-12-29T17:06:00Z");
let where = "door";
const show = console.log;
for (const name of ["door", "mailer"]) rmSync(name + ".log", { force: true });
console.log = (line) => {
  clock += 700;
  appendFileSync(where + ".log", new Date(clock).toISOString() + " INFO " + line + "\n");
};

for (const [i, [student, email]] of people.entries()) {
  const event = { requestContext: { requestId: "req-" + (i + 1) + "k" }, body: JSON.stringify({ student, email }) };
  const answer = await door(event);
  show(student + "'s page: " + answer.body);
}
where = "mailer";
clock += 30_000;
for (const record of waiting) await mailer({ Records: [record] });
```

To run it: `node run.mjs`, and then `cat door.log mailer.log`.

Before step 4, I sign in as the administrator in a private browser window (the one from step 4 of "Open an account", not root. If I haven't got one, I go back and do that step first) and do three things. **First, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If I've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop and find out where it came from before we start.

First, make a role for the letters. Under IAM, Roles, search for this time's name. If it isn't there, choose Create role, AWS service, Lambda. The only permission is `AWSLambdaBasicExecutionRole`, and the name is `practice-trace-CODE-mailer`. Once it's made, open it, choose Add permissions, Create inline policy, and paste this with my own run code, under the name `read-letters`. It can only take from this one queue:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-trace-CODE"
    }
  ]
}
```

Second, make one for the door as well. The only permission is `AWSLambdaBasicExecutionRole`, and the name is `practice-trace-CODE-door`. Add a policy to it the same way, under the name `put-letters`. It can only put things into this one queue:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "sqs:SendMessage", "Resource": "arn:aws:sqs:us-east-1:*:practice-trace-CODE" }
  ]
}
```

Third, give the practice identity an inline policy for a while, called `practice-trace-CODE`. Change the five places that say `CODE` to your own. The ARNs of both roles go in the table straight away:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:InvokeFunction",
        "lambda:DeleteFunction"
      ],
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-trace-CODE-*"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::*:role/practice-trace-CODE-*",
      "Condition": { "StringEquals": { "iam:PassedToService": "lambda.amazonaws.com" } }
    },
    {
      "Effect": "Allow",
      "Action": ["lambda:CreateEventSourceMapping", "lambda:DeleteEventSourceMapping"],
      "Resource": "*",
      "Condition": {
        "ArnLike": { "lambda:FunctionArn": "arn:aws:lambda:us-east-1:*:function:practice-trace-CODE-*" }
      }
    },
    {
      "Effect": "Allow",
      "Action": ["sqs:CreateQueue", "sqs:GetQueueAttributes", "sqs:DeleteQueue"],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-trace-CODE"
    },
    {
      "Effect": "Allow",
      "Action": ["logs:StartQuery", "logs:GetQueryResults", "logs:DeleteLogGroup"],
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-trace-CODE-*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "sqs:ListQueues",
        "lambda:ListFunctions",
        "lambda:ListEventSourceMappings",
        "lambda:GetEventSourceMapping",
        "logs:DescribeLogGroups"
      ],
      "Resource": "*"
    }
  ]
}
```

If mine is the new kind of account that signs in with Google or GitHub, still make the two roles, but don't add the permissions. I use my own identity. Use the Region AWS gave me, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) Every function gave its own work a number. Why can't you find it all the same?
2. (Step 2) Where does the number have to go to get through a queue?
3. (Step 3) The last line you find is "put in the queue". Between which two places was it lost?

### Goals

- Have one number go from the door to the very end, and not lose it in the queue.
- Write a log as JSON, one thing to a line, and know what shouldn't go in it.
- Take a number and find out how far it got, where it stopped and why.

### Leave out

How to install X-Ray and OpenTelemetry, how to set alarms, how long to keep logs, dashboards with graphs, how many requests to keep a trace of.

### References

AWS, writing logs from a Node.js function: <https://docs.aws.amazon.com/lambda/latest/dg/nodejs-logging.html>

AWS, what the door hands to the function: <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html>

AWS, Logs Insights, what it costs and how to search: <https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/AnalyzingLogData.html>

AWS, how to write a search: <https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html>

AWS, what X-Ray is: <https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html>

OWASP, what shouldn't be in a log: <https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html>

AWS, Lambda prices: <https://aws.amazon.com/lambda/pricing/>

AWS, SQS prices: <https://aws.amazon.com/sqs/pricing/>

AWS, CloudWatch prices: <https://aws.amazon.com/cloudwatch/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `run.mjs`, look only at the two log files, and find out which of the letters that weren't sent was Arjun's | I can say that it can't be found, and why |
| 2 | Change `door.mjs` and `mailer.mjs`: use the door's number, carry it through the queue, and write the logs as JSON. Show the number on the page | The same person has the same number in both files. There are no names or email addresses in them |
| 3 | Write `trace.mjs`: given a number, it prints every step it went through in order of time. Given none, it lists the ones that didn't get to the end | With Arjun's number I find "there is no @ in the address". Exactly two didn't get to the end |
| 4 | (Costs money) Put up both functions and a queue, send three, and find with one search where it stopped | One search finds lines from both groups, in order of time. For the bad one I can see the reason |
| 5 | Write a note about the change and a few lines to Arjun, and answer one review comment | The note has the lines for one number from beginning to end. It says that yesterday's letter can't be found any more, and how to make up for it |
| 6 | Delete everything and take the permissions back. If I only worked on my own computer, say which things would have to be deleted | Every item in the clean-up has been checked, and the results pasted |

### Clean-up

Step 6 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the "Keep a record" table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write "to check" and don't delete it today.

Paste the names and IDs in the commands from the table, not from variables, and add `--region us-east-1` to each.

- **The wire, before anything else:** `aws lambda delete-event-source-mapping --uuid UUID_IN_THE_TABLE`. It takes a little while. Look with `aws lambda list-event-source-mappings --function-name MAILER_ARN_IN_THE_TABLE`, and only go on when it's empty.
- **Both functions:** `aws lambda delete-function --function-name FUNCTION_ARN_IN_THE_TABLE`, one at a time.
- **The queue:** `aws sqs delete-queue --queue-url ADDRESS_IN_THE_TABLE`.
- **The logs:** Only if they were made this time, aren't shared with anything and are still there, run `aws logs delete-log-group --log-group-name LOG_GROUP_IN_THE_TABLE`, for both of them.
- **Check they're really gone:** Run the three commands from step 4 that look for the name again. Nothing in the table is there any more. An error doesn't count.
- **Look again from somewhere else:** In the administrator window, open Lambda, SQS, and Log groups in CloudWatch. Look at `us-east-1` first and then at the Region I usually use. These are shown one Region at a time. If I don't recognise something, write it down and don't delete it.
- **The two roles:** In the administrator window, under IAM, Roles, match the ARNs and delete `practice-trace-CODE-door` and `practice-trace-CODE-mailer`.
- **Take back the permissions:** Once all that's confirmed, delete the inline policy `practice-trace-CODE` from the practice identity. What's left should be the same as what was copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws sqs list-queues --region us-east-1` in CloudShell. It should have no permission (an error with `AccessDenied` in it). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the Lambda, Simple Queue Service and CloudWatch lines. Whether something's been deleted is decided by what's in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.
- **The files on my computer:** It's all made up, so keep them or delete them.

### Tutor notes and answer key (for the AI only)

I haven't seen the AWS commands before. Give them to me straight, one at a time, and say what each one does.

**Step 1**

Give me only three minutes, and let me really look. I can look at the logs but not at `run.mjs`, as if it had all happened yesterday.

Not finding it is right. Two weren't sent, for different reasons, but no line says whose they were. Guessing by the order won't do either: a real queue can change the order, and more than one may be sending.

If I'm stuck: is any `[…]` from the door the same as one from the letters? On which line does each side make up its number?

Ask before moving on: If the name and email address were in the log, wouldn't we find it?

Listen for: We would, but a lot of people can open the logs and they're kept for a long time, so it's like handing out a copy of the list. And if the same person signs up twice, we still can't tell which is which.

**Step 2**

Only say what's needed: the number is `event.requestContext.requestId`. It goes into the message and travels along. Every line on both sides has `requestId` and `step`, and `reason` as well if it didn't work. The page gets the number in its answer too.

If I'm stuck: write a small function `log(requestId, step, more = {})` with `console.log(JSON.stringify({ requestId, step, ...more }))` in it. Settle on a few words for `step` and use them on both sides: `received`, `queued`, `picked`, `sent`, `failed`. The letters take theirs from `letter.requestId` and don't make one up.

When it's done, have me run `grep -c "@" door.log mailer.log`. There's a line in the log that says "there is no @ in the address", so it isn't nought. Have me look whether it's that line, or whether an email address really has slipped in.

Ask before moving on: Somebody outside sends a number of their own in a header. Do you use theirs or the door's?

Listen for: The door's. They can write whatever they like, somebody else's number or a whole page of text. If it's worth keeping, it goes in a box of its own and isn't mixed up with ours.

**Step 3**

Only say what's needed: read both files. On each line, everything from the first `{` on is JSON, and in front of it is the time. Add which file it came from. Given a number, only take the lines with that number, in order of time. Given none, list the numbers that have no `sent`.

If I'm stuck: `line.slice(line.indexOf("{"))`. The time goes from the start of the line to the first space. For the ones that didn't get to the end, first collect all the numbers and then take away those with a `sent`.

Arjun's the second, and the number is `req-2k`. It prints four lines: received, queued, picked up by the letters some thirty seconds later, and failed because there is no @ in the address.

Ask before moving on: A number has only the first two lines, and nothing after them. Are the letters broken?

Listen for: Not necessarily. It may still be waiting its turn, whatever sends the letters may not be running, or it may be in the queue for bad letters. All we know is that it got past the door and hasn't got to the letters. Next, look at how many are in the queue, and how long the oldest has waited.

**Step 4**

Before making anything, have me say how it's charged for and how to delete it, and only go on when I agree. Look for three names first, and only go on if none is there: `aws sqs list-queues --queue-name-prefix "practice-trace-$RUN" --region us-east-1`, `aws lambda list-functions --query "Functions[].FunctionName" --region us-east-1` and `aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/practice-trace-$RUN" --query "logGroups[].logGroupName" --region us-east-1`.

Change `queue.mjs` for the real one. Nothing else has to change. AWS's own package is already there in the function, so there's nothing to install:

```js not-run
import { SendMessageCommand, SQSClient } from "@aws-sdk/client-sqs";

const sqs = new SQSClient();

export const put = (message) =>
  sqs.send(new SendMessageCommand({ QueueUrl: process.env.QUEUE_URL, MessageBody: JSON.stringify(message) }));
```

One at a time:

- `N="practice-trace-$RUN"; ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
- `Q=$(aws sqs create-queue --queue-name "$N" --attributes VisibilityTimeout=30,MessageRetentionPeriod=300 --query QueueUrl --output text --region us-east-1); echo "$Q"`, and it goes in the table straight away. Messages are only kept for five minutes, so the bad one's gone after a few tries. For the real thing, add a queue for bad letters
- `zip door.zip door.mjs queue.mjs; zip mailer.zip mailer.mjs post.mjs`
- `aws lambda create-function --function-name "$N-door" --runtime nodejs24.x --handler door.handler --role "arn:aws:iam::$ACCOUNT:role/$N-door" --environment "Variables={QUEUE_URL=$Q}" --zip-file fileb://door.zip --region us-east-1`
- I write the one for `mailer` myself in the same way, without `--environment`. Both `FunctionArn`s go in the table straight away
- `aws lambda create-event-source-mapping --function-name "$N-mailer" --event-source-arn "arn:aws:sqs:us-east-1:$ACCOUNT:$N" --function-response-types ReportBatchItemFailures --region us-east-1`, and the `UUID` goes in the table straight away

There's no API Gateway this time, so I play the door and hand things in myself. Make `event.json` with `{"requestContext":{"requestId":"req-a1"},"body":"{\"student\":\"Mia\",\"email\":\"mia@school.example\"}"}` in it, and then `aws lambda invoke --function-name "$N-door" --cli-binary-format raw-in-base64-out --payload file://event.json --region us-east-1 out.json; cat out.json`. Have me send two more with other numbers, `req-a2` and `req-a3`, and leave the `@` out of the address in `req-a2`.

Wait a minute, and then search:

- Make `find.txt` with three lines in it: `fields @timestamp, @log, step, reason`, `| filter requestId = "req-a2"` and `| sort @timestamp asc`
- `ASK=$(aws logs start-query --log-group-names "/aws/lambda/$N-door" "/aws/lambda/$N-mailer" --start-time $(($(date +%s) - 1800)) --end-time $(date +%s) --query-string file://find.txt --query queryId --output text --region us-east-1)`
- `aws logs get-query-results --query-id "$ASK" --region us-east-1`, and it's only finished when `status` is `Complete`

Then another search, for the ones that didn't get to the end, which I change myself: `filter ispresent(requestId)`, and then `| stats latest(step) by requestId`.

If I'm stuck: if it says the role can't be used, wait a few seconds and try again. If the search finds nothing, see first whether that half hour's the right one, and then wait another minute, since logs come in a bit late. The bad one has several lines of `picked` and `failed`, because it's picked up again every 30 seconds.

Ask before moving on: Change the time of the search from half an hour to thirty days. What happens?

Listen for: It reads through more, takes longer, and you pay for what it reads. First ask roughly which day it was, and then search.

**Step 5**

The note about the change, in three to five sentences: why the logs didn't join up before, where the number comes from now and how it gets through the queue, with the lines for one number pasted in. Say that there are no names or email addresses in the logs.

The answer to Arjun, in three sentences at most: what happened, what Arjun has to do now, and how it'll be quicker next time. None of our words in it.

The review comment: "`requestId` on every line is a lot of clutter. The line with the error would do." Have me answer it.

If I'm stuck: when something's lost in the queue, is there a line with an error? One sign-up is a few lines, and that's a few dozen characters more. What does that cost?

Ask before moving on: Does this change help us find yesterday's letter to Arjun?

Listen for: No, there's no number in yesterday's logs. Look at Arjun's address straight in the list of sign-ups. The `@` is missing, so ask for the right one and send it again. The door should look at the address sooner, too, and that's another ticket.

**Step 6**

Only say what's needed: go through the clean-up item by item, and for each one say where I looked and what I saw. If I only worked on my own computer, have me say what I'd have to delete if I'd made the real ones.

Ask before moving on: The functions and the queue have been deleted. Are the logs still there?

Listen for: Yes. The log groups are separate. If nobody deletes them they stay for good, and you pay for how much is stored.

### Quick check answers (for the AI only)

1. Each made up its own, and they don't match. Somebody has to make one right at the front and carry it all the way.
2. In the message.
3. It got past the door and hasn't got to the letters. It may still be in the queue.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `door.mjs`:

```js not-run
import { put } from "./queue.mjs";

const log = (requestId, step, more = {}) => console.log(JSON.stringify({ requestId, step, ...more }));

export async function handler(event) {
  const { requestId } = event.requestContext;
  const { student, email } = JSON.parse(event.body);
  log(requestId, "received");
  await put({ requestId, student, email });
  log(requestId, "queued");
  return { statusCode: 202, body: JSON.stringify({ message: "We've got it, and a letter's on its way soon", requestId }) };
}
```

`mailer.mjs`:

```js not-run
import { deliver } from "./post.mjs";

const log = (requestId, step, more = {}) => console.log(JSON.stringify({ requestId, step, ...more }));

export async function handler(event) {
  const batchItemFailures = [];
  for (const record of event.Records) {
    const { requestId, email } = JSON.parse(record.body);
    log(requestId, "picked");
    try {
      await deliver(email);
      log(requestId, "sent");
    } catch (error) {
      log(requestId, "failed", { reason: error.message });
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }
  return { batchItemFailures };
}
```

`trace.mjs`:

```js not-run
import { readFileSync } from "node:fs";

const lines = ["door", "mailer"].flatMap((place) =>
  readFileSync(place + ".log", "utf8").trim().split("\n").map((line) => ({
    time: line.split(" ")[0],
    place,
    ...JSON.parse(line.slice(line.indexOf("{"))),
  })),
);
const wanted = process.argv[2];

if (wanted) {
  const path = lines.filter((line) => line.requestId === wanted).sort((a, b) => a.time.localeCompare(b.time));
  for (const { time, place, step, reason } of path) console.log(time, place, step, reason ?? "");
} else {
  const sent = new Set(lines.filter((line) => line.step === "sent").map((line) => line.requestId));
  const all = new Set(lines.map((line) => line.requestId));
  console.log("didn't get to the end: " + [...all].filter((id) => !sent.has(id)).join(" "));
}
```

### Common mistakes (for the AI only)

- Making up a new number once it's come through the queue.
- Using the function's own `awsRequestId` as the number. That's the number of this one run of this one function, and the door and the letters each have their own.
- Putting the whole `event` in the log, with the name, the email address and the sign-in token in it.
- Only writing a line when something goes wrong. When something's lost on the way, nothing's gone wrong for anybody.
- Different names for the same box on the two sides, so that every search has to be written twice.

### Explain it back

1. The door says it was put in the queue, and the letters say they never saw it. How do you find out within a minute?
2. How do you follow one request across several services?

For the AI only: Take the number and put the logs from both sides together in order of time. Wherever the last line is, look at the part that comes after it. If it stops at being put in the queue, look at how many are in there and how long the oldest has waited. For the second: the first service gets one request ID and passes it on, in headers and in queue messages. Every log line includes it, so I can search for that ID and see the last step it reached.

### Next

Load balancing and scaling: a lot of people turn up, and somebody has to share them out and bring in more. Just the idea.
