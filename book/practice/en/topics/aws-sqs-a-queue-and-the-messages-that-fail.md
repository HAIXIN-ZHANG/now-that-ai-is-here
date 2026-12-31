---
name: Queues: the slow part goes to the back, and what failed is kept
line: One letter couldn’t be sent. The two in front of it went out three times each.
need: Have done “Lambda: functions without a server to look after”, and can read async and await. No account needed if you only work on your own computer
time: 60 min
out: A program that sends letters and only tries again with the one that failed, and somewhere to keep the bad ones
where: aws-practice
paid: aws
checked: 2026-12-31
---
## Explanation

On Saturday mornings there’s a repair café in the community hall. Ken does the small appliances, and he has a row of paper bags in front of him.

There’s one thing in each bag, and on the outside it says whose it is and what’s wrong with it. Whatever comes in later goes at the end of the row. People hand theirs over, take a slip and go for a coffee. Nobody has to stand at the table and watch.

Then he gets to a radio. He opens it up, and it’s been in the river. The whole thing’s one lump of rust. Ken looks at it for a long time, closes it up and puts it back at the front of the row.

The next Saturday, he opens it again.

### Take it in, and do it in your own time

Some jobs are slow, or depend on somebody else: sending letters, making pictures, writing receipts. Make people wait on the page until it’s done and they wait a long time, and often they go down with it. When the company that sends the letters has trouble, nobody can sign up either.

A queue is that row of paper bags. Whoever comes puts one down and leaves. Somebody at the back takes them one by one. If the work’s slow, there are a few more bags in the row, and the people in front never know. The one AWS has is called SQS, and each thing in it is a message.

What you give for it is one honest sentence. The page can’t say “Your letter’s been sent” any more. It can only say “We’ve got it, and a letter’s on its way soon.”

### Picked up isn’t taken away

When you take a message from the queue, it doesn’t disappear. It’s only hidden for a while, where nobody else can see it. That while is called the visibility timeout. When you’re done, you go and say “delete it”, and only then is it really gone. If you say nothing, it comes back by itself when the time’s up, and goes to the next one.

So if the power goes off halfway, no work’s lost. The price is that sometimes it’s done twice. You’ve finished, you’re just about to say “delete it”, the connection drops, and there it is again. With the ordinary kind of queue, AWS only ever promises to deliver at least once. Now and then there’s one more, and the order may change too.

You have to think through what happens when something’s done twice. One letter too many looks silly. One payment too many is worse than silly. The usual way is to give each thing a number, and to look before you start whether that number’s been done.

### The one that’s broken

That rusty radio is a message that will fail whatever you do. If nobody steps in, it’ll keep turning up, keep failing and keep somebody’s hands full.

So set a number. After it’s been picked up that many times and still isn’t done, stop trying, and move it to another queue next to it. That’s a dead-letter queue, or DLQ, just for the ones that can’t be done. The rest move along, and the bad one stays until somebody comes to look.

Here are three things to mend, and the middle one can’t be. It gets three goes at most. Save it as `bench.mjs` and run it with `node bench.mjs`:

```js
const queue = [
  { who: "Walt's kettle", tries: 0 },
  { who: 'The radio from the river', tries: 0 },
  { who: "Ines's lamp", tries: 0 },
];
const aside = [];

while (queue.length > 0) {
  const thing = queue.shift();
  thing.tries += 1;
  if (thing.who !== 'The radio from the river') {
    console.log(`${thing.who}: mended`);
  } else if (thing.tries < 3) {
    console.log(`${thing.who}: go ${thing.tries}, no luck, back in the row`);
    queue.push(thing);
  } else {
    console.log(`${thing.who}: go ${thing.tries}, no luck, put to the side`);
    aside.push(thing);
  }
}
console.log(`To the side: ${aside.length}`);
```

It prints:

```text
Walt's kettle: mended
The radio from the river: go 1, no luck, back in the row
Ines's lamp: mended
The radio from the river: go 2, no luck, back in the row
The radio from the river: go 3, no luck, put to the side
To the side: 1
```

How many goes depends on what’s wrong. If the network dropped for a moment, a few more goes and it’s fine. If the name’s wrong, it’ll still be wrong after a hundred.

The queue on the side only counts if somebody looks at it. Things in there run out too, after four days if you don’t say otherwise and fourteen at the very most, and then they’re really gone. So set an alarm: when there’s one in there, call somebody.

### A handful at a time

Connect the queue to Lambda and it hands the function several at once. That saves trouble, and money. It’s also where the trap is.

Five in the handful, the third one’s bad, and the function throws an error. All Lambda knows is that this handful didn’t work, so all five go back. The first two have been sent already, and in a while they’re sent again.

Two things have to change. One’s on the wire between them: turn on `ReportBatchItemFailures`, which means this function will say which ones failed. The other’s in the function: catch the errors one by one, and at the end hand back a list with only the ones that didn’t work. An empty list means they all did.

There’s one more time to get right. The time they’re hidden should be a good deal longer than the function can run. AWS suggests six times as long. If it’s too short, this one’s still sending when the same letter turns up and goes to another.

### Keep an eye on the row

With a queue, nothing’s become faster. The waiting’s only moved somewhere else. So keep looking at two numbers: how many are in the row, and how long the oldest has waited. The second one matters more. A thousand in the row that are done in two minutes are no trouble. Three in the row with the oldest there for six hours means something’s got stuck.

These days the radio sits on the windowsill of the hall, with a card next to it: Not for sale.

## Topic · Queues: the slow part goes to the back, and what failed is kept

### Before we start

1. Have you done "Lambda: functions without a server to look after"? Have you ever written `try … catch`?
2. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
3. Do you want to spend money and do all of it, or only work on your own computer?

### Cost first

Once I've answered "Before we start", go through the points below with me. Wait until I've said in so many words "I understand, and the costs are mine" before you begin step 4.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to "Open an account: free credit, budget alerts and MFA" first.
- **Which step might start costing money:** Not steps 1 to 3, which are all on my own computer. From step 4, SQS is charged by the number of requests, and the function by how often and how long it runs. The prices listed for `us-east-1` on 30 December 2026: for the ordinary kind of queue, nothing for the first million requests each month and then 0.40 dollars a million. A million runs of a function are 0.20 dollars, with the running time on top.
- **Once it's connected to the function, it uses up requests even with no messages.** Lambda keeps asking the queue whether there's anything new, and each time counts as a request. An hour or two of practice is a long way from a million. Forget to turn it off, and it'll go on asking.
- **If I have to leave halfway:** Delete the wire between them first, and it stops asking. Then delete the function, both queues, the log and the role by the table, and take back the permissions last.
- **Look the next day:** Are the Simple Queue Service, Lambda and CloudWatch lines on the bill still going up? Is everything in the table really gone?
- Prices change, and they differ between Regions. Before we start, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, do steps 1, 2, 3 and 5 with the pretend queue below, which needs no account. Talk me through step 4, and write down that I didn't do it.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- Only made-up names go in the messages, and no real letter is sent. It's just a line in the log.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID.

### Today's ticket

Show me this ticket first, just as it is, the way it would turn up at work:

> **Somebody got three identical confirmation letters in one morning**
> After a sign-up, the confirmation goes into a queue, and the function in `index.mjs` sends them in its own time. It's been live for two weeks, and four parents say they got three the same. At the same time, one says they never got any.
> Done when: one that can't be sent doesn't drag the others along. The ones that can't be sent are kept, we can see whose they are, and we can send them again once they're fixed.

### Keep a record

Fill this in before step 4. **Choose a run code first.** It's the date plus three random lower-case letters, such as `1230kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 4 | The function's role | `practice-letters-CODE` | The role's ARN |
| 4 | Inline policy | `practice-letters-CODE` | It has no ID, so write the name |
| 4 | Queue for the bad letters | `practice-letters-CODE-failed` | The queue's address |
| 4 | Queue | `practice-letters-CODE` | The queue's address |
| 4 | Function | `practice-letters-CODE` | The `FunctionArn` |
| 4 | The wire between them | It has no name | The `UUID` |
| 4 | Log group, made automatically at the first run | `/aws/lambda/practice-letters-CODE` | Write the whole name |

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
mkdir ~/aws-practice/letters-$RUN &&
cd ~/aws-practice/letters-$RUN
```

Once that works, make two more files. `index.mjs` is the function that's been live for two weeks. **Don't change it yet, and don't tell me what's wrong with it:**

```js
async function send(letter) {
  if (!letter.address) throw new Error("there is no address");
  console.log("sent: " + letter.no + " " + letter.student);
}

export const handler = async (event) => {
  for (const record of event.Records) {
    await send(JSON.parse(record.body));
  }
};
```

`queue.mjs` is a pretend queue, just for this computer. The real SQS has many more rules. This one has only learnt four things: hand over a handful at a time, bring back what didn't work, move it to the side after three goes, and look at the list the function hands back:

```js
import { handler } from "./index.mjs";

const letters = [
  { no: "L1", student: "Mia", address: "1 Wattle St" },
  { no: "L2", student: "Arjun", address: "3 Banksia Ave" },
  { no: "L3", student: "Lachlan" },
  { no: "L4", student: "Zoe", address: "2 Fig Tree Rd" },
  { no: "L5", student: "Noor", address: "5 Grevillea Ct" },
];
const maxTries = 3;
let waiting = letters.map((letter, i) => ({ messageId: "m" + (i + 1), body: JSON.stringify(letter), tries: 0 }));
const failed = [];

for (let round = 1; waiting.length > 0; round += 1) {
  const batch = waiting;
  for (const message of batch) message.tries += 1;
  console.log(`handful ${round}: ${batch.length} in it`);

  let again = batch;
  try {
    const answer = await handler({ Records: batch.map(({ messageId, body }) => ({ messageId, body })) });
    const list = answer?.batchItemFailures ?? [];
    again = batch.filter((message) => list.some((one) => one.itemIdentifier === message.messageId));
  } catch (error) {
    console.log("  the function fell over: " + error.message);
  }

  waiting = again.filter((message) => message.tries < maxTries);
  failed.push(...again.filter((message) => message.tries >= maxTries));
}
console.log("to the side: " + (failed.map((message) => message.body).join(" ") || "nothing"));
```

To run it: `node queue.mjs`.

Before step 4, I sign in as the administrator in a private browser window (the one from step 4 of "Open an account", not root. If I haven't got one, I go back and do that step first) and do two things. **First, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If I've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop and find out where it came from before we start.

First, make a role for the function. Under IAM, Roles, search for this time's name. If it isn't there, choose Create role, AWS service, Lambda. The only permission is `AWSLambdaBasicExecutionRole`, which is enough to write logs, and the name is `practice-letters-CODE`. Put the ARN in the table straight away. Once it's made, open it, choose Add permissions, Create inline policy, and paste this with my own run code, under the name `read-letters`. It can only take from this one queue:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-letters-CODE"
    }
  ]
}
```

AWS has a ready-made one called `AWSLambdaSQSQueueExecutionRole`. It's one tick, but it covers every queue in the account, so leave it.

Second, give the practice identity an inline policy for a while, also called `practice-letters-CODE`. The one above is for the function while it runs, and this one's for me while I type commands. They're two different things. Change the five places that say `CODE` to your own:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "sqs:CreateQueue",
        "sqs:GetQueueAttributes",
        "sqs:GetQueueUrl",
        "sqs:SendMessage",
        "sqs:ReceiveMessage",
        "sqs:DeleteMessage",
        "sqs:StartMessageMoveTask",
        "sqs:DeleteQueue"
      ],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-letters-CODE*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:UpdateFunctionCode",
        "lambda:DeleteFunction"
      ],
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-letters-CODE"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::*:role/practice-letters-CODE",
      "Condition": { "StringEquals": { "iam:PassedToService": "lambda.amazonaws.com" } }
    },
    {
      "Effect": "Allow",
      "Action": ["lambda:CreateEventSourceMapping", "lambda:DeleteEventSourceMapping"],
      "Resource": "*",
      "Condition": {
        "ArnLike": { "lambda:FunctionArn": "arn:aws:lambda:us-east-1:*:function:practice-letters-CODE" }
      }
    },
    {
      "Effect": "Allow",
      "Action": ["logs:FilterLogEvents", "logs:DeleteLogGroup"],
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-letters-CODE*"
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

If mine is the new kind of account that signs in with Google or GitHub, still make the role, but don't add the permissions. I use my own identity. Use the Region AWS gave me, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) You pick a message up from the queue. Is it gone?
2. (Step 2) There are five in the handful, one's bad, and the function throws an error. What happens?
3. (Step 4) There's something in the queue for bad letters. Who'll know?

### Goals

- Say why the same message can be done twice, and how to make sure nothing goes wrong when it is.
- Write a function that hands back only the ones that didn't work.
- Give a queue somewhere to keep the bad ones, and put them back to be done again once they're fixed.

### Leave out

FIFO queues that keep the order, writing your own program to pick things up, putting very big things in a queue, holding things back for a while, encryption.

### References

AWS, what the ordinary queue promises: <https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html>

AWS, how long it's hidden: <https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html>

AWS, the queue for bad letters: <https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html>

AWS, connecting a queue to a function: <https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html>

AWS, handing back only what failed: <https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html>

AWS, putting the bad ones back: <https://docs.aws.amazon.com/cli/latest/reference/sqs/start-message-move-task.html>

AWS, SQS prices: <https://aws.amazon.com/sqs/pricing/>

AWS, Lambda prices: <https://aws.amazon.com/lambda/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run the pretend queue and count how many letters each person gets | Mia and Arjun get three each, and Zoe and Noor none. I can say why it's those four |
| 2 | Change `index.mjs` to catch them one by one and hand back only what didn't work | Those four get one each. Only L3 is on the side |
| 3 | Work out what to do about "done twice": bring back one that's been sent already, and it isn't sent again | With two copies of L1 in the pretend queue, only one letter goes out |
| 4 | (Costs money) Make two queues, the function and the wire, and send five. Fix L3 and put it back | The log has four lines of "sent" first, and one more once it's fixed. The queue for bad letters goes from 1 back to 0 |
| 5 | Write a note about the change and answer one review comment | The note has how many each person got before and after, and says what hasn't been dealt with |
| 6 | Delete everything and take the permissions back. If I only worked on my own computer, say which things would have to be deleted, and which one first | Every item in the clean-up has been checked, and the results pasted |

### Clean-up

Step 6 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the "Keep a record" table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write "to check" and don't delete it today.

Paste the names and IDs in the commands from the table, not from variables, and add `--region us-east-1` to each.

- **The wire, before anything else:** `aws lambda delete-event-source-mapping --uuid UUID_IN_THE_TABLE`. It takes a little while. Look with `aws lambda list-event-source-mappings --function-name FUNCTION_ARN_IN_THE_TABLE`, and only go on when it's empty.
- **The function:** `aws lambda delete-function --function-name FUNCTION_ARN_IN_THE_TABLE`.
- **The two queues:** `aws sqs delete-queue --queue-url ADDRESS_IN_THE_TABLE`, one at a time. The messages in them go too, so copy down any bad letters you want to keep. After that it can take a minute before they're out of sight, and it's sixty seconds before one with the same name can be made again.
- **The log:** Only if it was made this time, isn't shared with anything and is still there, run `aws logs delete-log-group --log-group-name LOG_GROUP_IN_THE_TABLE`.
- **Check they're really gone:** Run the three commands from step 4 that look for the name again. Nothing in the table is there any more. An error doesn't count.
- **Look again from somewhere else:** In the administrator window, open SQS, Lambda, and Log groups in CloudWatch. Look at `us-east-1` first and then at the Region I usually use. These are shown one Region at a time. If I don't recognise something, write it down and don't delete it.
- **The role:** In the administrator window, under IAM, Roles, match the ARN and delete `practice-letters-CODE`.
- **Take back the permissions:** Once all that's confirmed, delete the inline policy `practice-letters-CODE` from the practice identity. What's left should be the same as what was copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws sqs list-queues --region us-east-1` in CloudShell. It should have no permission (an error with `AccessDenied` in it). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the Simple Queue Service, Lambda and CloudWatch lines. Whether something's been deleted is decided by what's in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.
- **The files on my computer:** It's all made up, so keep them or delete them.

### Tutor notes and answer key (for the AI only)

I haven't seen the AWS commands before. Give them to me straight, one at a time, and say what each one does.

**Step 1**

Have me guess first: there are five letters and one has no address, so who'll notice? Then run it.

It prints three handfuls. Each time, Mia's and Arjun's are sent and then "the function fell over: there is no address". At the end all five are on the side, including the two that went out three times.

This has to come up: Zoe and Noor did nothing wrong. They're behind the bad one, and it's never their turn. It's the same all three times, and they're moved to the side as well. The ticket only mentions one who got nothing because only one has asked.

If I'm stuck: after the third one falls over, does the `for` go any further? Does the queue know that the first two worked?

Ask before moving on: Change `maxTries` to 1 and nobody gets three any more. Is that all right?

Listen for: The extra letters are gone. But if the network drops for a moment, there's no second go any more, and Zoe and Noor still get nothing. The fault's in treating the whole handful as one, and not in the number of goes.

**Step 2**

Only say what's needed: when one's bad, the others are still sent, and at the end the queue's told which ones didn't work.

If I'm stuck: the `try` goes inside the loop. What's handed back looks like `{ batchItemFailures: [{ itemIdentifier: the messageId of that one }] }`. Put `JSON.parse` in the `try` too, since contents that are written badly fall over as well.

Have me print a line in the `catch`: which one, and why. Without it, the bad letter goes to the side and nobody knows the reason.

Ask before moving on: What if the `catch` only prints a line, and nothing's handed back?

Listen for: The queue thinks everything worked and deletes L3. Lachlan's letter wasn't sent, and it wasn't kept either. That's worse than three the same.

**Step 3**

Even now it can come twice. It's been sent, the connection drops just as it says "delete it", and it comes back.

In `letters` in `queue.mjs`, copy the L1 line so that it's there twice.

Only say what's needed: one letter for each `no`. Keep it in memory for now, with a `Set`.

If I'm stuck: use the letter's own number and not `messageId`. If the same letter's put in twice, the two have different `messageId`s. Write it down once it's been sent, and not if it wasn't.

Ask before moving on: Is a `Set` inside the function enough for the real thing?

Listen for: No. There can be several copies of the function, each with its own notes, and after a sleep it's forgotten everything. It has to be kept outside, in DynamoDB for example, written with a condition. If the letter's gone and the connection drops before it's written down, there's still one too many, so it's best if the company that sends the letters knows the number as well.

**Step 4**

Before making anything, have me say how it's charged for and how to delete it, and only go on when I agree. Look for three names first, and only go on if none is there: `aws sqs list-queues --queue-name-prefix "practice-letters-$RUN" --region us-east-1`, `aws lambda list-functions --query "Functions[].FunctionName" --region us-east-1` and `aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/practice-letters-$RUN" --query "logGroups[].logGroupName" --region us-east-1`.

The queues, the one for bad letters first. Both addresses go in the table straight away:

- `N="practice-letters-$RUN"; ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
- `BAD=$(aws sqs create-queue --queue-name "$N-failed" --attributes MessageRetentionPeriod=1209600 --query QueueUrl --output text --region us-east-1); echo "$BAD"`

Make `queue.json`, with my own account ID and run code in the middle:

```text
{
  "VisibilityTimeout": "30",
  "RedrivePolicy": "{\"deadLetterTargetArn\":\"arn:aws:sqs:us-east-1:ACCOUNT_ID:practice-letters-CODE-failed\",\"maxReceiveCount\":\"3\"}"
}
```

- `Q=$(aws sqs create-queue --queue-name "$N" --attributes file://queue.json --query QueueUrl --output text --region us-east-1); echo "$Q"`

The function and the wire:

- `zip function.zip index.mjs`
- `aws lambda create-function --function-name "$N" --runtime nodejs24.x --handler index.handler --role "arn:aws:iam::$ACCOUNT:role/$N" --zip-file fileb://function.zip --region us-east-1`. The `FunctionArn` goes in the table straight away
- `aws lambda create-event-source-mapping --function-name "$N" --event-source-arn "arn:aws:sqs:us-east-1:$ACCOUNT:$N" --function-response-types ReportBatchItemFailures --region us-east-1`. The `UUID` goes in the table straight away

This has to come up: a function runs for 3 seconds at most unless you say otherwise, and they're hidden for 30, which is more than six times as long. Three goes is so that we can see it quickly. AWS suggests at least five.

Send five, and I change the contents myself: `aws sqs send-message --queue-url "$Q" --message-body '{"no":"L1","student":"Mia","address":"1 Wattle St"}' --region us-east-1`. L3 has no `address`.

The log: `aws logs filter-log-events --log-group-name "/aws/lambda/$N" --query "events[].message" --output text --region us-east-1`. L3 has to fail three times, 30 seconds apart. Wait two minutes before looking at the side: `aws sqs get-queue-attributes --queue-url "$BAD" --attribute-names ApproximateNumberOfMessages --region us-east-1` says 1.

Whose is it: `aws sqs receive-message --queue-url "$BAD" --visibility-timeout 5 --region us-east-1`. Only look, don't delete.

Fixing L3: the rule's now "no address, send it to the front desk". Change `send`, don't forget to zip it, and `aws lambda update-function-code --function-name "$N" --zip-file fileb://function.zip --region us-east-1`. Then put it back: `aws sqs start-message-move-task --source-arn "arn:aws:sqs:us-east-1:$ACCOUNT:$N-failed" --region us-east-1`.

If I'm stuck: if it says the role can't be used, wait a few seconds and try again. If the side stays at 0, check the account ID in `queue.json`, and then whether the wire's `Enabled`. The number's only roughly right, and a few seconds late is normal.

Ask before moving on: What if I put it back without fixing it?

Listen for: It fails three more times and comes back, and the log has another pile of the same error. So find the cause, fix it, and then put it back.

**Step 5**

The note about the change, in three to five sentences: who got how many, why, which two places changed, where to look for bad letters, and what hasn't been dealt with. At the very least, that there's no alarm yet, and that "done twice" is only remembered in memory.

The review comment: "We don't need a queue for bad letters, do we? Set the number of goes to a thousand, and it'll get there in the end." Have me answer it.

If I'm stuck: try L3 a thousand times, and will it grow an address? What does it keep busy in the meantime?

Ask before moving on: For what sort of error is trying again right?

Listen for: The network dropped, or the other side's too busy, and it'll be fine in a while. If the contents themselves are wrong, it's the same however often you try. The sooner it's out of the way, the sooner somebody looks at it.

**Step 6**

Only say what's needed: go through the clean-up item by item, and for each one say where I looked and what I saw. If I only worked on my own computer, have me say what I'd have to delete if I'd made the real ones.

Ask before moving on: Why does the wire go first?

Listen for: It keeps asking the queue, and each time counts. Delete the queue first and it'll go on asking, get no answer, and fill the log with errors.

### Quick check answers (for the AI only)

1. No, it's only hidden for a while. When you're done you have to say delete. If you don't, it comes back when the time's up.
2. All five count as failed and go back, and the ones that were done are done again.
3. Nobody will, unless somebody looks or there's an alarm.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `index.mjs`:

```js not-run
const sent = new Set(); // only this copy of the function remembers. Another one has no idea

async function send(letter) {
  if (sent.has(letter.no)) return console.log("already sent, not sending again: " + letter.no);
  if (!letter.address) throw new Error("there is no address");
  console.log("sent: " + letter.no + " " + letter.student);
  sent.add(letter.no);
}

export const handler = async (event) => {
  const batchItemFailures = [];
  for (const record of event.Records) {
    try {
      await send(JSON.parse(record.body));
    } catch (error) {
      console.log("not sent: " + record.messageId + " " + error.message);
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }
  return { batchItemFailures };
};
```

### Common mistakes (for the AI only)

- The function hands back its list, but `ReportBatchItemFailures` was never turned on. Nobody reads the list, and the bad one counts as done and is deleted.
- They're hidden for less time than the function runs, so two are working on the same one at the same time.
- Putting a password or the whole sign-up form in a message. It stays in the queue for bad letters for fourteen days, and anybody with permission can see it. Put in a number, and look the rest up when it's needed.
- There's a queue for bad letters, and nobody's opened it in a year.
- The page says "Your letter's been sent". At that point it's only joined the queue.

### Explain it back

1. The product manager asks: it used to say "Your letter's been sent" as soon as you clicked. Why does it say "on its way soon" now? What do you say?
2. What happens when one message in a batch keeps failing?

For the AI only: Now nobody has to wait for the letter when they sign up, and if the company that sends them is down, people can still sign up. The price is that when they've clicked, the letter's still in the queue, so we say "soon", because that's the truth. If one never goes out, we can see whose it is. For the second: the function reports only that message, so the others are not sent again. After a few tries it moves to a dead-letter queue, where someone can read it, fix the cause and send it back.

### Next

Something's happened, and several places need to know: without calling them one by one.
