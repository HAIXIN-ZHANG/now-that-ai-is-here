---
name: One step at a time: waiting and trying again
line: The program said it would wait three days and then pay the money back. On the second day, it was restarted.
need: Have done “Lambda: functions without a server to look after”, and can read JSON and async. No account needed if you only work on your own computer
time: 60 min
out: A list of steps that says how long to wait and what to do when things go wrong, and that remembers where it was when you close it and open it again
where: aws-practice
paid: aws
checked: 2026-12-31
---
## Explanation

There’s a kitchen chair standing on newspaper in the garage.

Taped to the wall next to it is a piece of paper. One, sand it. Two, first coat of varnish. Three, wait four hours. Four, sand it again, gently. Five, second coat. There’s a tick next to number two, and “finished at noon”.

Bea’s gone to pick her sister up from the station. Her housemate Raj comes into the garage, looks at the paper, looks at the clock and puts one finger on the seat.

The chair has no idea it’s changed hands.

### Steps that live in somebody’s head

Some things can’t be done in one go. To pay back a fee, you wait three days first, in case people change their minds. When the day comes, you go to the bank. If the bank’s busy, you try again later. When it’s done, you write a letter.

Write that as code, one `await` after another, and it’s lovely to read. The “wait three days” in the middle is a `sleep`.

For three days, that program mustn’t be closed. Put up a new version, restart, and the ones that were waiting are gone. There’s no error, because the only thing that remembered them is the one you’ve just closed.

Lambda’s no help here either. A function can run for 30 minutes at most, so it can’t wait three days, and while it waits you’re paying for the time.

### Up on the wall

The way out is to write the steps down outside, and to keep where you’re up to outside as well. The one AWS has for this is called Step Functions. You hand it a list written in JSON, called a state machine. Each step on the list is a state. Going through the list once is an execution.

These are the ones you’ll use most:

| State | What it does |
|---|---|
| `Task` | Calls a function, or another service |
| `Wait` | Waits, for some seconds or until a certain moment, a year at the longest |
| `Choice` | Has a look and decides which way to go |
| `Succeed`, `Fail` | That’s the end |

The ordinary kind is called Standard. While it waits, there’s no program running, and it costs nothing. You’re charged for how many states it goes through. For each one, what went in and what came out is kept, and you can look it up for 90 days.

### Trying again has to be spelt out too

When something goes wrong, sometimes you should try again, and sometimes trying makes it worse. So write it on that state: which error, how many seconds before the next try, how much longer each time, and how many at most. Save it as `ring.mjs` and run it with `node ring.mjs`:

```js
const rule = { errors: ['NoAnswer'], interval: 3, backoff: 2, max: 3 };

function plan(name, happened) {
  let clock = 0;
  for (let tries = 0; ; tries += 1) {
    const error = happened[tries];
    if (!error) return console.log(`${name}: done at second ${clock}`);
    if (!rule.errors.includes(error)) return console.log(`${name}: second ${clock}, ${error}, stop trying, get somebody`);
    if (tries === rule.max) return console.log(`${name}: second ${clock}, ${rule.max} more tries used up, get somebody`);
    clock += rule.interval * rule.backoff ** tries;
  }
}

plan('ring the paint shop', ['NoAnswer', 'NoAnswer']);
plan('ring the tool hire', ['NoAnswer', 'NoAnswer', 'NoAnswer', 'NoAnswer']);
plan('ring the people next door', ['WrongNumber']);
```

It prints:

```text
ring the paint shop: done at second 9
ring the tool hire: second 21, 3 more tries used up, get somebody
ring the people next door: second 0, WrongNumber, stop trying, get somebody
```

It waits 3 seconds, then 6, then 12, longer each time, which is called backoff. The other side’s busy. If a crowd of people ring once a second, it’ll stay busy.

If the number’s wrong, ring it a hundred times and it’s still wrong. So write down by name which errors are worth another try. Take the easy way and write “try again whatever it is”, and the wrong number gets tried again too, and you wait for nothing.

On the list, “get somebody” is called `Catch`. When the tries are used up, it goes another way and takes the reason along. If you didn’t write one, the whole thing stops right there and counts as failed.

### The money’s back, but the answer never came

This is the worst one. The bank has paid it back, and the line dropped just as it was telling you. From here it looks like a failure, so you try again, and now it’s been paid back twice.

The list can’t help you there. Every payment needs a number, which you take to the bank with you. If the bank knows the number, then the second time it only says “That’s been done.” It’s the same for sending letters and for taking things out of stock. For anything that might be tried again, think first: what happens if it’s done twice?

Some things don’t mind at all. Set the number on the screen to eight, do it again, and it’s still eight. Write it as “add one”, and it minds.

### After the wait, look again

They wanted the money back three days ago. Do they still? They may have changed their minds since, or somebody may have paid it back by hand. The longer you wait, the older the things you knew when you set out. So the first step after a wait is very often to ask once more.

### When you don’t need it

Three steps, done in a second, and if it breaks you just start again: that’s clearest in one function. Bring this out when there’s a long wait in the middle, when somebody has to say yes, when each thing goes wrong in its own way, or when people keep asking “Where’s that one up to?”

When Bea got home, the second coat was on. There was a tick next to number three on the paper, in Raj’s writing, and it said two minutes past four. In the middle of the seat, under the varnish, there was a fingerprint.

## Topic · One step at a time: waiting and trying again

### Before we start

1. Have you done "Lambda: functions without a server to look after"? Can you say what `await` means?
2. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
3. Do you want to spend money and do all of it, or only work on your own computer?

### Cost first

Once I've answered "Before we start", go through the points below with me. Wait until I've said in so many words "I understand, and the costs are mine" before you begin step 4.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to "Open an account: free credit, budget alerts and MFA" first.
- **Which step might start costing money:** Not steps 1 to 3, which are all on my own computer. From step 4, Step Functions is charged by how many states it goes through. The prices listed for `us-east-1` on 30 December 2026: nothing for the first 4,000 each month, and then 0.025 dollars for a thousand. Trying again counts as one more. Waiting costs nothing. A million runs of a function are 0.20 dollars, with the running time on top. This time it's a few dozen states in all, before tax.
- **What could cost money is a list that goes round in a circle,** from the end back to an earlier step, and never stops. The list here never goes back.
- **If I have to leave halfway:** First see whether any are still going and stop them, and then delete the state machine. After that delete the function, the log and the two roles by the table, and take back the permissions last.
- **Look the next day:** Are the Step Functions, Lambda and CloudWatch lines on the bill still going up? Is everything in the table really gone?
- Prices change, and they differ between Regions. Before we start, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, do steps 1, 2, 3 and 5 with the pretend walker below, which needs no account. Talk me through step 4, and write down that I didn't do it.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- The bank is a pretend one, and no real money moves. Don't ask me for a card number, and don't write one in.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID.

### Today's ticket

Show me this ticket first, just as it is, the way it would turn up at work:

> **Three refunds have disappeared**
> A refund waits three days, so that parents can change their minds, and is paid back when the day comes. Yesterday we put up a new version, and the three that were waiting are all gone. We only found out because parents rang. And there's one more with a wrong account number. It was never paid back, but they got a letter saying "It's been refunded".
> The code's in `refund.mjs`. Done when: restarted during the wait, it carries on waiting. When the bank's busy, it tries again. When the account's wrong, it doesn't try, it gets somebody. When they've changed their minds, nothing's paid back.

### Keep a record

Fill this in before step 4. **Choose a run code first.** It's the date plus three random lower-case letters, such as `1230kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 4 | The function's role | `practice-refund-CODE` | The role's ARN |
| 4 | The state machine's role | `practice-refund-CODE-flow` | The role's ARN |
| 4 | Inline policy | `practice-refund-CODE` | It has no ID, so write the name |
| 4 | Function | `practice-refund-CODE` | The `FunctionArn` |
| 4 | State machine | `practice-refund-CODE` | The `stateMachineArn` |
| 4 | Log group, made automatically at the first run | `/aws/lambda/practice-refund-CODE` | Write the whole name |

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
mkdir ~/aws-practice/refund-$RUN &&
cd ~/aws-practice/refund-$RUN
```

Once that works, make four more files. So that we can finish today, "three days" is written as 10 seconds everywhere.

`index.mjs` plays the bank and whoever writes the letters. It's still in use at the end, and doesn't need changing:

```js
class BankBusy extends Error {
  name = "BankBusy";
}
class WrongAccount extends Error {
  name = "WrongAccount";
}

export const handler = async ({ do: job, refund, tries = 0 }) => {
  console.log(`${refund.no} ${job}, try ${tries + 1}`);
  if (job === "check") return { withdrawn: refund.changedMind === true };
  if (job === "pay") {
    if (refund.wrongAccount) throw new WrongAccount("no such account");
    if (tries < (refund.busyTimes ?? 0)) throw new BankBusy("the bank is busy");
    return { receipt: "R-" + refund.no };
  }
  if (job === "tell") console.log(`a letter to ${refund.student}: it's been refunded`);
  if (job === "ask") console.log(`the office, please look at ${refund.no}`);
  return { done: job };
};
```

`refund.mjs` is how it's done now. **Don't change it yet, and don't tell me what's wrong with it:**

```js
import { setTimeout as sleep } from "node:timers/promises";
import { handler } from "./index.mjs";

const refund = JSON.parse(process.argv[2]);
console.log("waiting three days");
await sleep(10_000);

for (let tries = 0; tries < 4; tries += 1) {
  try {
    await handler({ do: "pay", refund, tries });
    break;
  } catch (error) {
    console.log("did not work: " + error.message);
  }
}
await handler({ do: "tell", refund });
```

`flow.json` is a list that's only just been started. It has three states and only goes straight down:

```json
{
  "StartAt": "WaitThreeDays",
  "States": {
    "WaitThreeDays": { "Type": "Wait", "Seconds": 10, "Next": "Pay" },
    "Pay": {
      "Type": "Task",
      "Resource": "FUNCTION_ARN",
      "Parameters": { "do": "pay", "refund.$": "$", "tries.$": "$$.State.RetryCount" },
      "ResultPath": "$.paid",
      "Next": "Tell"
    },
    "Tell": {
      "Type": "Task",
      "Resource": "FUNCTION_ARN",
      "Parameters": { "do": "tell", "refund.$": "$" },
      "End": true
    }
  }
}
```

`walk.mjs` goes through the list, just on this computer. The real Step Functions can do a great deal more. This one only knows these few states, and at each one it writes down where it is in `progress.json`:

```js
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { handler } from "./index.mjs";

const { StartAt, States } = JSON.parse(readFileSync("flow.json", "utf8"));
const paper = "progress.json";
const old = existsSync(paper);
const now = old ? JSON.parse(readFileSync(paper, "utf8")) : { state: StartAt, data: JSON.parse(process.argv[2]) };
if (old) console.log("carrying on from last time, at " + now.state);

const save = () => writeFileSync(paper, JSON.stringify(now));
const at = (path, from) => path.split(".").slice(1).reduce((value, key) => value?.[key], from);
const put = (path, value) => {
  if (!path || path === "$") now.data = value;
  else now.data = { ...now.data, [path.slice(2)]: value };
};
const matches = (rule, name) => rule.ErrorEquals.some((one) => one === name || one === "States.ALL");

async function task(state) {
  const used = new Map();
  for (let tries = 0; ; tries += 1) {
    const context = { State: { RetryCount: tries } };
    const input = Object.fromEntries(Object.entries(state.Parameters ?? {}).map(([key, value]) => {
      if (!key.endsWith(".$")) return [key, value];
      return [key.slice(0, -2), value.startsWith("$$") ? at(value.slice(1), context) : at(value, now.data)];
    }));
    try {
      put(state.ResultPath, await handler(input));
      return state.Next;
    } catch (error) {
      console.log("  error: " + error.name + " " + error.message);
      const retry = state.Retry?.find((rule) => matches(rule, error.name));
      const count = used.get(retry) ?? 0;
      if (retry && count < (retry.MaxAttempts ?? 3)) {
        const wait = (retry.IntervalSeconds ?? 1) * (retry.BackoffRate ?? 2) ** count;
        console.log("  " + wait + " seconds, then try again");
        used.set(retry, count + 1);
        await sleep(wait * 1000);
        continue;
      }
      const caught = state.Catch?.find((rule) => matches(rule, error.name));
      if (!caught) throw error;
      put(caught.ResultPath, { Error: error.name, Cause: error.message });
      return caught.Next;
    }
  }
}

while (now.state) {
  const state = States[now.state];
  console.log("now at " + now.state);
  save();
  if (state.Type === "Wait") {
    now.until ??= Date.now() + state.Seconds * 1000;
    save();
    await sleep(Math.max(0, now.until - Date.now()));
    delete now.until;
    now.state = state.Next;
  } else if (state.Type === "Choice") {
    const hit = state.Choices.find((one) => at(one.Variable, now.data) === one.BooleanEquals);
    now.state = hit?.Next ?? state.Default;
  } else if (state.Type === "Task") {
    now.state = await task(state);
  } else {
    now.state = undefined;
  }
}
rmSync(paper);
console.log("finished");
```

Before step 4, I sign in as the administrator in a private browser window (the one from step 4 of "Open an account", not root. If I haven't got one, I go back and do that step first) and do three things. **First, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If I've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop and find out where it came from before we start.

First, make a role for the function. Under IAM, Roles, search for this time's name. If it isn't there, choose Create role, AWS service, Lambda. The only permission is `AWSLambdaBasicExecutionRole`, and the name is `practice-refund-CODE`.

Second, make a role for the state machine, which has to be able to call that function. Choose Create role, Custom trust policy, and paste this:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Principal": { "Service": "states.amazonaws.com" }, "Action": "sts:AssumeRole" }
  ]
}
```

On the next page choose no permissions at all, and call it `practice-refund-CODE-flow`. Once it's made, open it, choose Add permissions, Create inline policy, and paste this under the name `call-refund`, with your own run code. It can only call this one function:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "lambda:InvokeFunction",
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-refund-CODE"
    }
  ]
}
```

Third, give the practice identity an inline policy for a while, also called `practice-refund-CODE`. Change the six places that say `CODE` to your own. The ARNs of both roles go in the table straight away:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["lambda:CreateFunction", "lambda:GetFunction", "lambda:DeleteFunction"],
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-refund-CODE"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": ["arn:aws:iam::*:role/practice-refund-CODE", "arn:aws:iam::*:role/practice-refund-CODE-flow"],
      "Condition": {
        "StringEquals": { "iam:PassedToService": ["lambda.amazonaws.com", "states.amazonaws.com"] }
      }
    },
    {
      "Effect": "Allow",
      "Action": [
        "states:CreateStateMachine",
        "states:DescribeStateMachine",
        "states:DeleteStateMachine",
        "states:StartExecution",
        "states:ListExecutions",
        "states:DescribeExecution",
        "states:GetExecutionHistory",
        "states:StopExecution"
      ],
      "Resource": [
        "arn:aws:states:us-east-1:*:stateMachine:practice-refund-CODE",
        "arn:aws:states:us-east-1:*:execution:practice-refund-CODE:*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": "logs:DeleteLogGroup",
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-refund-CODE*"
    },
    {
      "Effect": "Allow",
      "Action": ["lambda:ListFunctions", "logs:DescribeLogGroups", "states:ListStateMachines"],
      "Resource": "*"
    }
  ]
}
```

If mine is the new kind of account that signs in with Google or GitHub, still make the two roles, but don't add the permissions. I use my own identity. Use the Region AWS gave me, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) You use `sleep` to wait three days. What's the biggest worry?
2. (Step 2) The account number's wrong. How many times should it try again?
3. (Step 3) The three days are over. What's the first thing to do?

### Goals

- Say what sort of job needs its steps kept outside, and what sort is fine in one function.
- Write a list with a wait and a fork in it, and only try again for the errors that deserve it.
- When the tries are used up, go another way and take the reason along.

### Leave out

The other kind of state machine, called Express, doing several things at once, waiting for somebody to say yes, JSONata, dragging boxes about on the web page.

### References

AWS, errors, trying again and Catch: <https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html>

AWS, Wait: <https://docs.aws.amazon.com/step-functions/latest/dg/state-wait.html>

AWS, Choice: <https://docs.aws.amazon.com/step-functions/latest/dg/state-choice.html>

AWS, Standard and Express: <https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html>

AWS, calling Lambda: <https://docs.aws.amazon.com/step-functions/latest/dg/connect-lambda.html>

AWS, where to see how many tries there were: <https://docs.aws.amazon.com/step-functions/latest/dg/input-output-contextobject.html>

AWS, starting the same name twice: <https://docs.aws.amazon.com/step-functions/latest/apireference/API_StartExecution.html>

AWS, how long a function can run: <https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html>

AWS, Step Functions prices: <https://aws.amazon.com/step-functions/pricing/>

AWS, Lambda prices: <https://aws.amazon.com/lambda/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `refund.mjs`, and press Ctrl and C while it's waiting. Then run one with a wrong account number | I can say where the first one went. I see "did not work" four times, and it still wrote that it's been refunded |
| 2 | Use `walk.mjs` and `flow.json` instead. Close it during the wait and open it again. Give `Pay` a `Retry` and a `Catch` | When it's opened again it says "carrying on". The one where the bank's busy twice is paid back. The one with the wrong account goes to get somebody after a single try, and no letter's written |
| 3 | Ask once more after the wait: add a `Check` and a `Choice` | The one who's changed their mind never gets to `Pay`. The others are as before |
| 4 | (Costs money) Put the list up and start four, one for each case | All four are `SUCCEEDED`. I can look up which states each one went through, and how often it tried at which one |
| 5 | Write a note about the change and answer one review comment | The note says where each of the four cases ended up, and what stops something being paid back twice |
| 6 | Delete everything and take the permissions back. If I only worked on my own computer, say which things would have to be deleted | Every item in the clean-up has been checked, and the results pasted |

### Clean-up

Step 6 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the "Keep a record" table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write "to check" and don't delete it today.

Paste the names and IDs in the commands from the table, not from variables, and add `--region us-east-1` to each.

- **The ones still going:** `aws stepfunctions list-executions --state-machine-arn STATE_MACHINE_ARN_IN_THE_TABLE --status-filter RUNNING`. If there are any, `aws stepfunctions stop-execution --execution-arn ARN_OF_THAT_ONE`.
- **The state machine:** `aws stepfunctions delete-state-machine --state-machine-arn STATE_MACHINE_ARN_IN_THE_TABLE`. It takes a little while.
- **The function:** `aws lambda delete-function --function-name FUNCTION_ARN_IN_THE_TABLE`.
- **The log:** Only if it was made this time, isn't shared with anything and is still there, run `aws logs delete-log-group --log-group-name LOG_GROUP_IN_THE_TABLE`.
- **Check they're really gone:** Run the three commands from step 4 that look for the name again. Nothing in the table is there any more. An error doesn't count.
- **Look again from somewhere else:** In the administrator window, open Step Functions, Lambda, and Log groups in CloudWatch. Look at `us-east-1` first and then at the Region I usually use. These are shown one Region at a time. If I don't recognise something, write it down and don't delete it.
- **The two roles:** In the administrator window, under IAM, Roles, match the ARNs and delete `practice-refund-CODE` and `practice-refund-CODE-flow`.
- **Take back the permissions:** Once all that's confirmed, delete the inline policy `practice-refund-CODE` from the practice identity. What's left should be the same as what was copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws stepfunctions list-state-machines --region us-east-1` in CloudShell. It should have no permission (an error with `AccessDenied` in it). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the Step Functions, Lambda and CloudWatch lines. Whether something's been deleted is decided by what's in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.
- **The files on my computer:** It's all made up, so keep them or delete them.

### Tutor notes and answer key (for the AI only)

I haven't seen the AWS commands before. Give them to me straight, one at a time, and say what each one does. For states I haven't seen, give me the names and let me join them up.

There are four cases, and these four are used all the way through:

- An ordinary one: `'{"no":"b1","student":"Mia"}'`
- The bank's busy twice: `'{"no":"b2","student":"Arjun","busyTimes":2}'`
- The account's wrong: `'{"no":"b3","student":"Lachlan","wrongAccount":true}'`
- They've changed their mind: `'{"no":"b4","student":"Zoe","changedMind":true}'`

**Step 1**

Have me run `node refund.mjs '{"no":"b1","student":"Mia"}'` and press Ctrl and C as soon as it says "waiting three days". Then ask: who still remembers b1 now?

Then b3, all the way to the end.

This has to come up, two faults: the wait's only remembered in the program. And after four tries that all failed, the loop's over and it goes straight on and writes the letter.

If I'm stuck: `break` only gets out when it worked, so what about when it didn't? Is there any point in trying b3 four times?

Ask before moving on: Would it do to keep the ones that are waiting in a database?

Listen for: Yes, and a lot of people do just that. Then you have to write the rest yourself: who looks when the time's up, where each one's got to, how many tries there were, and where it goes when it fails. Step Functions is those things written for you.

**Step 2**

First run `node walk.mjs` with b1. Close it during the wait, have a look at `progress.json`, and run it again, this time without the refund after it.

This has to come up: `Parameters` is what's handed to the function. When a name ends in `.$`, its value is fetched from `$`, which is what this one's carrying with it. `ResultPath` says where to put the function's answer. Without it, the answer takes the place of everything it was carrying.

Then have me run b3. This time it stops at the error, and `progress.json` has to be deleted before the next one can run. Then only say what's needed: when the bank's busy, wait 2 seconds, 4 seconds, 8 seconds, three times at most. For any other error don't try, get somebody.

If I'm stuck: `Retry` is a list, with `ErrorEquals`, `IntervalSeconds`, `BackoffRate` and `MaxAttempts` in it. `Catch` is a list as well, and `States.ALL` is all the errors that are left. Don't forget the `ResultPath`, or we lose whose it was. The state that gets somebody is a copy of `Tell`, with `ask` for `do`.

Ask before moving on: Change `BankBusy` in the `Retry` to `States.ALL`. What happens to b3?

Listen for: It waits 14 seconds for nothing, tries four times and ends up getting somebody anyway. A wrong number doesn't come right by waiting.

**Step 3**

Only say what's needed: after the wait, ask with `check`. If they've changed their mind, go to the end. If not, go to `Pay`.

If I'm stuck: `Check` is a `Task`, and its answer goes in `$.check`. In the `Choice`, write `{ "Variable": "$.check.withdrawn", "BooleanEquals": true, "Next": … }`, and it needs a `Default` on the outside as well. For the end, use `{ "Type": "Succeed" }`.

Ask before moving on: Why not ask before the wait begins?

Listen for: Nobody's changed their mind yet. These three days are what the waiting's for.

**Step 4**

Before making anything, have me say how it's charged for and how to delete it, and only go on when I agree. Look for three names first, and only go on if none is there: `aws stepfunctions list-state-machines --query "stateMachines[].name" --region us-east-1`, `aws lambda list-functions --query "Functions[].FunctionName" --region us-east-1` and `aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/practice-refund-$RUN" --query "logGroups[].logGroupName" --region us-east-1`.

One at a time:

- `N="practice-refund-$RUN"; ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
- `zip function.zip index.mjs`
- `aws lambda create-function --function-name "$N" --runtime nodejs24.x --handler index.handler --role "arn:aws:iam::$ACCOUNT:role/$N" --zip-file fileb://function.zip --region us-east-1`. The `FunctionArn` goes in the table straight away
- `sed "s|FUNCTION_ARN|arn:aws:lambda:us-east-1:$ACCOUNT:function:$N|" flow.json > flow-real.json`. Open it and see that every `Task` has been changed
- `FLOW=$(aws stepfunctions create-state-machine --name "$N" --role-arn "arn:aws:iam::$ACCOUNT:role/$N-flow" --definition file://flow-real.json --query stateMachineArn --output text --region us-east-1); echo "$FLOW"`, and it goes in the table straight away

Start one: `aws stepfunctions start-execution --state-machine-arn "$FLOW" --name b1 --input '{"no":"b1","student":"Mia"}' --region us-east-1`. I write the other three myself, each named after the number of its refund.

This has to come up: use the refund's number as the name. If the same one's started twice by accident once it's finished, the second one says `ExecutionAlreadyExists`. That name can't be used again for 90 days.

The results: `aws stepfunctions list-executions --state-machine-arn "$FLOW" --query "executions[].[name,status]" --output text --region us-east-1`.

Which states it went through, and have me look at b2 first: `aws stepfunctions get-execution-history --execution-arn ARN_OF_THAT_ONE --query "events[].[type,stateEnteredEventDetails.name,lambdaFunctionFailedEventDetails.error]" --output text --region us-east-1`. I can also look on the web page. There's a picture, and the states it's been through are green.

If I'm stuck: if it says the role can't be used, wait a few seconds and try again. If it fails straight away and says it has no permission to call the function, look at the name in the state machine's role. b3 being `SUCCEEDED` isn't a mistake: the way that gets somebody also came to its end.

Ask before moving on: The money for b3 wasn't paid back. Why does it say `SUCCEEDED`?

Listen for: That means it got to the end of the list, and not that the money's back. If I want to see it at a glance, put a `Fail` after the state that gets somebody, or count those separately.

**Step 5**

The note about the change, in three to five sentences with a table of four rows: the four cases, which states each went through, and who got what in the end.

The review comment: "Waiting three days is such a simple thing. A `setTimeout` and a note saying 'Please don't restart' would do, and there's nothing new to learn." Have me answer it.

If I'm stuck: is nobody allowed to put up new code for three days? And if the machine breaks by itself?

Ask before moving on: Is there a way of paying back twice that this list doesn't stop?

Listen for: The bank's paid it back, the answer got lost, and the list thinks it failed and tries again. That takes a number on each refund, and a bank that recognises it. The pretend bank here doesn't, so say so in the note.

**Step 6**

Only say what's needed: go through the clean-up item by item, and for each one say where I looked and what I saw. If I only worked on my own computer, have me say what I'd have to delete if I'd made the real ones.

Ask before moving on: One's in the middle of its three-day wait, and I delete the state machine. Does it stop?

Listen for: Not straight away. It goes on waiting there and only stops when it's about to move to the next state. Until then the state machine says it's being deleted. So stop it first, and then delete.

### Quick check answers (for the AI only)

1. A restart. Only that program remembers. Close it and it's gone, and there isn't even an error.
2. Not once. Get somebody.
3. Ask once more whether it's still wanted.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `flow.json`:

```json
{
  "StartAt": "WaitThreeDays",
  "States": {
    "WaitThreeDays": { "Type": "Wait", "Seconds": 10, "Next": "Check" },
    "Check": {
      "Type": "Task",
      "Resource": "FUNCTION_ARN",
      "Parameters": { "do": "check", "refund.$": "$" },
      "ResultPath": "$.check",
      "Next": "ChangedMind"
    },
    "ChangedMind": {
      "Type": "Choice",
      "Choices": [{ "Variable": "$.check.withdrawn", "BooleanEquals": true, "Next": "Stopped" }],
      "Default": "Pay"
    },
    "Stopped": { "Type": "Succeed" },
    "Pay": {
      "Type": "Task",
      "Resource": "FUNCTION_ARN",
      "Parameters": { "do": "pay", "refund.$": "$", "tries.$": "$$.State.RetryCount" },
      "ResultPath": "$.paid",
      "Retry": [{ "ErrorEquals": ["BankBusy"], "IntervalSeconds": 2, "BackoffRate": 2, "MaxAttempts": 3 }],
      "Catch": [{ "ErrorEquals": ["States.ALL"], "ResultPath": "$.problem", "Next": "AskSomeone" }],
      "Next": "Tell"
    },
    "Tell": {
      "Type": "Task",
      "Resource": "FUNCTION_ARN",
      "Parameters": { "do": "tell", "refund.$": "$" },
      "End": true
    },
    "AskSomeone": {
      "Type": "Task",
      "Resource": "FUNCTION_ARN",
      "Parameters": { "do": "ask", "refund.$": "$" },
      "End": true
    }
  }
}
```

### Common mistakes (for the AI only)

- Leaving out `ResultPath`, so the later states can't tell whose it is.
- Trying again for every error. When it's written wrong, it's still wrong after all the tries. You just find out later.
- Putting the wait inside the function. It sits there waiting, and you pay for the time.
- A `Catch` that does nothing afterwards. It looks as if it got to the end, and nobody knows.
- Carrying the whole list of people along through the states. A number's enough, and look the rest up when it's needed. What goes in and out is kept for 90 days.

### Explain it back

1. The office asks: where's that refund up to? How would you have answered before, and how do you now?
2. When would you use Step Functions instead of one longer function?

For the AI only: Before, you'd leaf through the logs and guess. Now you open that one by its number, and see which states it's been through, where it's waiting now, how often it tried, and what the reason was in the end. For the second: when the work has to wait for hours or days, or when each step fails in its own way. The progress is kept outside my code, so a restart loses nothing, and I can see where each run stopped.

### Next

Cognito: let somebody else look after signing in, and only read the card.
