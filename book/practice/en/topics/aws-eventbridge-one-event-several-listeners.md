---
name: Something’s happened, and several places need to know
line: The count broke, and nobody could sign up. The two had nothing to do with each other.
need: Can write JavaScript functions, and have done “Queues: the slow part goes to the back, and what failed is kept”. No account needed if you only work on your own computer
time: 55 min
out: A program that only says “Somebody’s signed up”, and a few others that each listen for themselves
where: aws-practice
paid: aws
checked: 2026-12-31
---
## Explanation

Pop opens the back door and shouts, “Dinner!”

Nan puts the crossword down and goes to wash her hands. Elsie slides out of the tree. The dog’s been under the table for some time, having heard something of its own in it. Next door, Mrs Kaur hears it too, and looks up at her clock.

Pop’s gone back to the stove. He didn’t go round fetching them one by one, and he didn’t stop to count who came.

### Fetching them one by one

In programs you usually see the other way. Once somebody’s signed up, call the thing that sends letters, then the screen by the door so that the number changes, then whoever keeps the count. Three lines in a row, and easy to write.

Then the count breaks. It falls over whenever it’s called, and the sign-up falls over with it. What people see is “Sign-up failed”, and their place has been taken all the same.

Later there’s one more place that wants to know, so the sign-up code has to change. Nobody likes touching the sign-up code, because then it all has to be tried again from the beginning. That program knows too many people. Whenever one of them’s ill, it has to lie down as well.

### Only say what happened

So do it Pop’s way. The sign-up program says one thing: somebody’s signed up, who, and for which time. It says it and leaves, and doesn’t mind who’s listening. Whoever wants to hear puts their own name down, and says which sort of thing they want to hear.

What carries it to everybody is called an event bus. The one AWS has is EventBridge. Each name on its list is a rule, which says what to listen for and who to hand it to. The place it’s handed to is the target, which can be a function or a queue.

One of these looks like this:

| Part | What goes in it | Example |
|---|---|---|
| `source` | Who’s talking | `garden.kitchen` |
| `detail-type` | What sort of thing | `Meal Ready` |
| `detail` | The particulars | What time, what’s for dinner |

Say what’s already happened. “Dinner’s ready”, and not “Nan, wash your hands”. That one’s handing out jobs, and then the one who’s talking has to know Nan again.

### Listeners only write the parts they care about

A rule describes a shape, called a pattern, and only what fits is sent. The parts it doesn’t mention don’t matter. The values go in square brackets, and one of them fitting is enough. Save it as `yard.mjs` and run it with `node yard.mjs`:

```js
const calls = [
  { type: 'Meal Ready', detail: { dish: 'pasta', meat: false } },
  { type: 'Meal Ready', detail: { dish: 'ribs', meat: true } },
  { type: 'Rain', detail: { heavy: true } },
];
const listeners = {
  Nan: { type: ['Meal Ready'] },
  'the dog': { type: ['Meal Ready'], detail: { meat: [true] } },
  'whoever has washing out': { type: ['Rain', 'Snow'] },
  Elsie: { type: ['Meal ready'] },
};

function fits(pattern, event) {
  return Object.entries(pattern).every(([key, wanted]) => {
    if (event[key] === undefined) return false;
    return Array.isArray(wanted) ? wanted.includes(event[key]) : fits(wanted, event[key]);
  });
}

for (const call of calls) {
  const who = Object.keys(listeners).filter((name) => fits(listeners[name], call));
  console.log(`${call.type}: ${who.join(', ') || 'nobody'}`);
}
```

It prints:

```text
Meal Ready: Nan
Meal Ready: Nan, the dog
Rain: whoever has washing out
```

Elsie never heard a thing. She’d written `Meal ready`, with a small r.

Nobody told her. The one shouting doesn’t know who didn’t hear, and the one carrying it finds that perfectly normal, since it’s only meant to go to whoever fits. This is the hardest sort of broken to find when you work like this. There’s no error, only quiet. So once a rule’s written, hold a real event up against it first. AWS has a command for exactly that, and it costs nothing. And settle the names in one place and copy them. Don’t type them from memory.

### Delivered, and done

When something fits, EventBridge takes it to the target. If it can’t deliver it, it tries again. With rules like these, that’s for a whole day unless you say otherwise, 185 times at most, waiting longer and longer in between. If it still can’t, it’s dropped. If you don’t want it dropped, give the target a queue for what couldn’t be delivered, which is the same thing as last time.

It may also deliver twice. Whoever’s listening still has to look at the number, and leave alone what’s been done.

And there’s one more thing to be clear about. When Pop’s shouted, don’t expect everybody at the table that very moment. The number on the screen’s a few seconds late, and for those few seconds the sign-up and the screen don’t agree. Mostly nobody minds. If somebody does, over how many places are left for instance, don’t rely on shouting. Go and look it up there and then.

### A queue or a shout

- One job, to be done once, and anybody can do it: a queue.
- One thing’s happened, and several places want to know, each for its own reasons: shout.
- Often you use both. Shout once, and put a queue in front of each listener. Then whoever’s slow has their own row, and nothing’s lost when they break.

### There are two sets of names

In the official pages you’ll meet two sorts of event bus. One works with rules and targets, and is now called Classic. The other’s new and has subscribers. It keeps what’s been said for a while, and its commands have become `eventsv2`. On 30 December 2026, [AWS recommended the new one for anything new](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html). The old one still works, and the patterns are written almost the same way. What’s already there at a company is mostly rules and targets, so that’s the one we practise here.

Pop shouts again. This time it’s one name, all of it, middle name included. The whole yard goes quiet.

## Topic · Something's happened, and several places need to know

### Before we start

1. Have you done "Queues: the slow part goes to the back, and what failed is kept"?
2. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
3. Do you want to spend money and do all of it, or only work on your own computer?

### Cost first

Once I've answered "Before we start", go through the points below with me. Wait until I've said in so many words "I understand, and the costs are mine" before you begin step 4.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to "Open an account: free credit, budget alerts and MFA" first.
- **Which step might start costing money:** Not steps 1 to 3, which are all on my own computer. From step 4, the events I send myself are charged by number. The price listed for `us-east-1` on 30 December 2026, for the kind with rules, was 1.00 dollars a million. The listeners are queues, which cost nothing for the first million requests each month and then 0.40 dollars a million. These steps only send a dozen or so, which is less than a cent, before tax. The rules themselves cost nothing.
- **What could cost money is something hearing itself:** a listener says the same thing again, the rule fits again, and round and round it goes. Here the listeners are only queues, and they don't say anything.
- **If I have to leave halfway:** Delete the rules first, and nothing's delivered any more. Then delete the bus and the two queues by the table, and take back the permissions last.
- **Look the next day:** Are the EventBridge and Simple Queue Service lines on the bill still going up? Is everything in the table really gone?
- Prices change, and they differ between Regions. Before we start, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, do steps 1, 2, 3 and 5 with the pretend bus below, which needs no account. Talk me through step 4, and write down that I didn't do it.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- Only made-up names and times go in the events, and nobody's real contact details.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID.

### Today's ticket

Show me this ticket first, just as it is, the way it would turn up at work:

> **The count's down for maintenance. Sign-ups shouldn't stop as well**
> Last night the count was being worked on for twenty minutes. For those twenty minutes every sign-up failed, and yet there are fewer places left. The sign-up code is in `signup.mjs`.
> Next month there's one more: when somebody signs up for coding, the computer room has to be told, so they can set up a computer.
> Done when: with the count broken, people can still sign up. When the computer room's added, not one word of `signUp` has to change.

### Keep a record

Fill this in before step 4. **Choose a run code first.** It's the date plus three random lower-case letters, such as `1230kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 4 | Inline policy | `practice-calls-CODE` | It has no ID, so write the name |
| 4 | Bus | `practice-calls-CODE` | The `EventBusArn` |
| 4 | Two queues | `practice-calls-CODE-board`, `practice-calls-CODE-lab` | The queues' addresses |
| 4 | Two rules, both on this bus | `board`, `lab` | The `RuleArn` |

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
mkdir ~/aws-practice/calls-$RUN &&
cd ~/aws-practice/calls-$RUN
```

Once that works, make two more files. `signup.mjs` is the sign-up program as it is now. **Don't change it yet, and don't tell me what's wrong with it:**

```js
const left = { "eng-sat": 3, "code-sat": 2 };

function sendLetter(student) {
  console.log("  a letter to " + student);
}
function updateBoard(slotId) {
  console.log("  screen: " + slotId + ", places left: " + left[slotId]);
}
function countOne() {
  throw new Error("the count is down for maintenance");
}

export function signUp(student, slotId) {
  left[slotId] -= 1;
  sendLetter(student);
  updateBoard(slotId);
  countOne(slotId);
  return "you're in";
}

for (const [student, slotId] of [["Mia", "eng-sat"], ["Arjun", "code-sat"]]) {
  try {
    console.log(student + ": " + signUp(student, slotId));
  } catch (error) {
    console.log(student + ": sign-up failed, " + error.message);
  }
}
console.log("left", left);
```

`bus.mjs` is a pretend bus, just for this computer. It has learnt three things: hold events up against the patterns, deliver to every one that fits, and not let a broken one drag the others along. The real one also tries again, comes late and may deliver twice. This one hasn't learnt that:

```js
const rules = [];

export function fits(pattern, event) {
  return Object.entries(pattern).every(([key, wanted]) => {
    if (event?.[key] === undefined) return false;
    return Array.isArray(wanted) ? wanted.includes(event[key]) : fits(wanted, event[key]);
  });
}

export function listen(name, pattern, target) {
  rules.push({ name, pattern, target });
}

const waiting = [];

export function say(source, detailType, detail) {
  waiting.push({ source, "detail-type": detailType, detail });
}

// deliver them one by one, once the one who was talking has gone
export function deliver() {
  for (const event of waiting.splice(0)) {
    const found = rules.filter((rule) => fits(rule.pattern, event));
    if (found.length === 0) console.log("  nobody is listening: " + event["detail-type"]);
    for (const rule of found) {
      try {
        rule.target(event);
      } catch (error) {
        console.log("  " + rule.name + " did not work: " + error.message);
      }
    }
  }
}
```

To run it: `node signup.mjs`.

Before step 4, I sign in as the administrator in a private browser window (the one from step 4 of "Open an account", not root. If I haven't got one, I go back and do that step first) and do one thing. **First, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If I've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop and find out where it came from before we start.

Give the practice identity an inline policy for a while, called `practice-calls-CODE`. Change the three places that say `CODE` to your own:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "events:CreateEventBus",
        "events:DeleteEventBus",
        "events:PutEvents",
        "events:PutRule",
        "events:DescribeRule",
        "events:DeleteRule",
        "events:PutTargets",
        "events:ListTargetsByRule",
        "events:RemoveTargets"
      ],
      "Resource": [
        "arn:aws:events:us-east-1:*:event-bus/practice-calls-CODE",
        "arn:aws:events:us-east-1:*:rule/practice-calls-CODE/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "sqs:CreateQueue",
        "sqs:SetQueueAttributes",
        "sqs:GetQueueAttributes",
        "sqs:ReceiveMessage",
        "sqs:DeleteQueue"
      ],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-calls-CODE-*"
    },
    {
      "Effect": "Allow",
      "Action": ["events:ListEventBuses", "events:TestEventPattern", "sqs:ListQueues"],
      "Resource": "*"
    }
  ]
}
```

If mine is the new kind of account that signs in with Google or GitHub, don't add the permissions. I use my own identity. Use the Region AWS gave me, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) The sign-up program calls three places one after another, and one of them's broken. What happens?
2. (Step 3) There's one wrong letter in a rule. Do you get an error?
3. (Step 4) `put-events` answers `FailedEntryCount: 0`. Does that mean somebody heard it?

### Goals

- Turn "call them one by one" into "say it once", so that one broken place doesn't drag the others along.
- Write a pattern that only hears what it needs, and add a listener without changing the one who's talking.
- When nothing happens at all, know to check the pattern first.

### Leave out

Scheduler for things that run on a timer, the events AWS's own services send, going across accounts, keeping events and replaying them, how to make a new bus with `eventsv2`.

### References

AWS, what EventBridge is, and which kind to choose for something new: <https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html>

AWS, the bus with rules: <https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-bus.html>

AWS, the new kind: <https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-what-is.html>

AWS, how the two differ: <https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-migrate.html>

AWS, writing a pattern: <https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-create-pattern.html>

AWS, trying again when it can't be delivered: <https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html>

AWS, keeping what couldn't be delivered: <https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html>

AWS, letting it put things in a queue: <https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-use-resource-based.html>

AWS, EventBridge prices: <https://aws.amazon.com/eventbridge/pricing/>

AWS, SQS prices: <https://aws.amazon.com/sqs/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `signup.mjs` and read it until it makes sense. Say what had already been done at the moment it said "failed" | It says failed for both people, and yet two places are gone and two letters have been sent |
| 2 | Change it to saying it once. `signUp` only takes off a place and says so, and the three places each come and listen | Both people get in. The count says it didn't work, and the rest carry on |
| 3 | Add the computer room, which only listens for coding. Then get one letter wrong on purpose and see what happens | `signUp` hasn't changed. Only Arjun's reaches the computer room. With the wrong letter there's no sign of life, and no error either |
| 4 | (Costs money) Make the real bus, two queues and two rules, and send two events | The screen's queue gets two and the computer room's gets one. I can say whether the answer from `put-events` shows the difference between a pattern that's wrong and one that's right |
| 5 | Write a note about the change and answer one review comment | The note has a drawing of who knows whom, one before and one after, and says that the screen will be a little late |
| 6 | Delete everything and take the permissions back. If I only worked on my own computer, say which things would have to be deleted, and in what order | Every item in the clean-up has been checked, and the results pasted |

### Clean-up

Step 6 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the "Keep a record" table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write "to check" and don't delete it today.

Paste the names and IDs in the commands from the table, not from variables, and add `--region us-east-1` to each.

- **The rules:** Take off the target first and then delete the rule, or it won't let you. Once for each of the two: `aws events remove-targets --event-bus-name BUS_IN_THE_TABLE --rule board --ids 1`, and `FailedEntryCount` in the answer is 0. Then `aws events delete-rule --event-bus-name BUS_IN_THE_TABLE --name board`. The same for `lab`.
- **The bus:** `aws events delete-event-bus --name BUS_IN_THE_TABLE`. The one called `default` belongs to AWS and comes with the account. Leave it alone.
- **The two queues:** `aws sqs delete-queue --queue-url ADDRESS_IN_THE_TABLE`, one at a time.
- **Check they're really gone:** Run the two commands from step 4 that look for the name again. Nothing in the table is there any more. An error doesn't count.
- **Look again from somewhere else:** In the administrator window, open Event buses and Rules in EventBridge, and SQS. Look at `us-east-1` first and then at the Region I usually use. These are shown one Region at a time. If I don't recognise something, write it down and don't delete it.
- **Take back the permissions:** Once all that's confirmed, delete the inline policy `practice-calls-CODE` from the practice identity. What's left should be the same as what was copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws events list-event-buses --region us-east-1` in CloudShell. It should have no permission (an error with `AccessDenied` in it). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the EventBridge and Simple Queue Service lines. Whether something's been deleted is decided by what's in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.
- **The files on my computer:** It's all made up, so keep them or delete them.

### Tutor notes and answer key (for the AI only)

I haven't seen the AWS commands before. Give them to me straight, one at a time, and say what each one does.

**Step 1**

Have me read `signUp` first and guess what it'll print, and then run it.

It prints a letter and the number on the screen for both people, and then "sign-up failed, the count is down for maintenance" for both. At the end there are eng-sat 2 and code-sat 1 left.

This has to come up: people think they didn't get in, so they'll sign up again. The place is gone, and the letter's been sent. It's been half done.

If I'm stuck: which line does it fall over on? Can the lines before it be taken back?

Ask before moving on: Would it do to put `countOne` in a `try` and ignore it?

Listen for: It would've got us through last night. But if the count hangs and doesn't answer, the sign-up still has to wait for it, and one more place to tell still means changing the sign-up code. `try` doesn't help with either.

**Step 2**

Only say what's needed: `signUp` takes off a place, says `say("school.signup", "Signup Created", { … })` once and answers "you're in". The three places become `listen` on the outside. At the end, call `deliver()` once.

If I'm stuck: what goes in `detail`? What the listeners need: who, which time, and how many are left. The listeners take it from `event.detail`, and don't read `left`. `deliver()` goes after both people have signed up.

This has to come up: it says "somebody's signed up" and not "send a letter". If letters stop one day, the sign-up code never needs to know.

Ask before moving on: The count didn't work this time. Who makes up for it?

Listen for: The pretend bus prints a line and moves on. The real one tries again for a day, and if it still can't be delivered and there's a queue for that, it goes in there. Or else, once the count's back, count it afresh from the sign-ups. What can be counted again can be lost without harm.

**Step 3**

Only say what's needed: add a `lab` that only listens for `code-sat`. Then change its `Signup Created` to `Signup created`, run it once, and change it back.

If I'm stuck: patterns go one inside another: `{ "detail-type": ["Signup Created"], detail: { slotId: ["code-sat"] } }`. The values are all in square brackets.

Ask before moving on: The computer room says "We were never told". Where do you look first?

Listen for: First whether it was said at all, in the sign-up's own records from that moment. Then whether the pattern's right, by holding the real event up against it. Only when both are fine, look at the computer room itself.

**Step 4**

Before making anything, have me say how it's charged for and how to delete it, and only go on when I agree. Look for two names first, and only go on if neither is there: `aws events list-event-buses --name-prefix "practice-calls-$RUN" --region us-east-1` and `aws sqs list-queues --queue-name-prefix "practice-calls-$RUN" --region us-east-1`.

Don't make anything yet. Only check the pattern, which costs nothing. Make `lab.json` with `{"source":["school.signup"],"detail-type":["Signup Created"],"detail":{"slotId":["code-sat"]}}` in it. Then make one complete event, `sample.json`. A real one has a few more parts on the outside, and here they all have to be written too:

```json
{
  "id": "1",
  "account": "000000000000",
  "source": "school.signup",
  "time": "2026-12-30T00:00:00Z",
  "region": "us-east-1",
  "resources": [],
  "detail-type": "Signup Created",
  "detail": { "student": "Arjun", "slotId": "code-sat", "left": 1 }
}
```

`aws events test-event-pattern --event-pattern file://lab.json --event file://sample.json --region us-east-1` says `true`. Get one letter wrong on purpose, check again, and it says `false`.

The bus and the queues:

- `N="practice-calls-$RUN"; ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
- `aws events create-event-bus --name "$N" --region us-east-1`
- `BOARD=$(aws sqs create-queue --queue-name "$N-board" --query QueueUrl --output text --region us-east-1); echo "$BOARD"`. I write the one for the computer room myself, with a variable called `LAB`

The rules. The screen listens for every sign-up, and I write `board.json` myself:

- `aws events put-rule --event-bus-name "$N" --name board --event-pattern file://board.json --region us-east-1`
- `aws events put-targets --event-bus-name "$N" --rule board --targets "Id=1,Arn=arn:aws:sqs:us-east-1:$ACCOUNT:$N-board" --region us-east-1`, and `FailedEntryCount` has to be 0. The same for `lab`

The queue has to nod as well, and allow the rules on this bus to put things in. Make `allow.mjs` and let it write that part, which saves counting quotation marks:

```js
const [account, name, end] = process.argv.slice(2);
const policy = {
  Version: "2012-10-17",
  Statement: [{
    Effect: "Allow",
    Principal: { Service: "events.amazonaws.com" },
    Action: "sqs:SendMessage",
    Resource: `arn:aws:sqs:us-east-1:${account}:${name}-${end}`,
    Condition: { ArnEquals: { "aws:SourceArn": `arn:aws:events:us-east-1:${account}:rule/${name}/${end}` } },
  }],
};
console.log(JSON.stringify({ Policy: JSON.stringify(policy) }));
```

`node allow.mjs "$ACCOUNT" "$N" board > board-allow.json`, then `aws sqs set-queue-attributes --queue-url "$BOARD" --attributes file://board-allow.json --region us-east-1`. The same for `lab`. Wait a minute before going on, since permissions take a while to count.

Send two. Make `calls.json`. `Detail` is a piece of text, so the quotation marks inside need a backslash:

```text
[
  { "EventBusName": "practice-calls-CODE", "Source": "school.signup", "DetailType": "Signup Created", "Detail": "{\"student\":\"Mia\",\"slotId\":\"eng-sat\",\"left\":2}" },
  { "EventBusName": "practice-calls-CODE", "Source": "school.signup", "DetailType": "Signup Created", "Detail": "{\"student\":\"Arjun\",\"slotId\":\"code-sat\",\"left\":1}" }
]
```

`aws events put-events --entries file://calls.json --region us-east-1`

Collect them: `aws sqs receive-message --queue-url "$BOARD" --max-number-of-messages 10 --wait-time-seconds 5 --query "Messages[].Body" --region us-east-1`. It may not get them all in one go, so run it again. Then once for `LAB`.

After that, get one letter wrong in one of the two `Signup Created` and send them again. The answer's exactly the same, and for that one there's nothing in either queue.

If I'm stuck: the pattern fits and the queue's still empty? Most likely it hasn't nodded, so look at the names in `allow`. What's just been collected is hidden for 30 seconds and then turns up again, because nobody said delete. Without `EventBusName` it's said on the `default` one, and here that gives an error about permission.

Ask before moving on: What does `FailedEntryCount: 0` say?

Listen for: The bus has taken it in. Whether anybody was listening, and whether they got it, it doesn't say.

**Step 5**

The note about the change, in three to five sentences with two small drawings: the sign-up used to know three places, and now it only knows the bus. Say that the screen's a few seconds late, and how to make up for it when the count didn't work.

The review comment: "Let's shout for taking off a place as well, and let the places do their own sums. Then it's all done the same way." Have me answer it.

If I'm stuck: two people go for the last place at the same time, and the places are a few seconds behind. What happens? When the sign-up answers "you're in", what's that based on?

Ask before moving on: How do you tell what can be shouted and what can't?

Listen for: If "you're in" can't be said without it, do it there and then, and taking off a place is one of those. If it can be done a bit later without making "you're in" untrue, shout.

**Step 6**

Only say what's needed: go through the clean-up item by item, and for each one say where I looked and what I saw. If I only worked on my own computer, have me say what I'd have to delete if I'd made the real ones.

Ask before moving on: Why the target first, then the rule, then the bus?

Listen for: With a target hanging on it, a rule can't be deleted. With a rule on it, the bus can't be either. Take it apart from the outside in.

### Quick check answers (for the AI only)

1. The sign-up fails too, and what was done before that can't be taken back.
2. No. If it doesn't fit it isn't sent, and there's no sign of life at all.
3. No. It only means that the bus has taken it in.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `signup.mjs`:

```js not-run
import { deliver, listen, say } from "./bus.mjs";

const left = { "eng-sat": 3, "code-sat": 2 };

export function signUp(student, slotId) {
  left[slotId] -= 1;
  say("school.signup", "Signup Created", { student, slotId, left: left[slotId] });
  return "you're in";
}

const created = { "detail-type": ["Signup Created"] };
listen("letters", created, ({ detail }) => console.log("  a letter to " + detail.student));
listen("board", created, ({ detail }) => console.log("  screen: " + detail.slotId + ", places left: " + detail.left));
listen("count", created, () => {
  throw new Error("the count is down for maintenance");
});
listen("lab", { ...created, detail: { slotId: ["code-sat"] } }, ({ detail }) => {
  console.log("  computer room: set one up for " + detail.student);
});

for (const [student, slotId] of [["Mia", "eng-sat"], ["Arjun", "code-sat"]]) {
  console.log(student + ": " + signUp(student, slotId));
}
deliver();
console.log("left", left);
```

`board.json` is `{"source":["school.signup"],"detail-type":["Signup Created"]}`.

### Common mistakes (for the AI only)

- Saying it as a job to be done: `Send Letter`. Then the one who's talking knows the listeners again.
- A listener hears something and says the same thing again, and round and round it goes.
- Stuffing the whole sign-up form into the event. It travels a long way, and a lot of people can see it. Put in the number and the few parts the listeners use.
- Changing the name of one part of `detail` because only you use it, or so you think. All the listeners rely on it. If it has to change, send the old and the new together for a while.
- Shouting about everything, until nobody can say any more what one sign-up sets off.

### Explain it back

1. A colleague says that once you've shouted, you don't know whether the other side's done it, and that's no way to run things. What do you say?
2. Why publish an event instead of calling the other services directly?

For the AI only: They're right, so it depends on the job. If it has to work, do it there and then. Only shout when a bit later will do, give every listener somewhere to keep what went wrong, and keep an eye on whether there's anything in it. For the second: the sign-up code only says what happened. It doesn't need to know who is listening, so one broken service can't stop a sign-up, and we can add another listener without changing it.

### Next

One step at a time: something that has to wait three days in the middle, and try again. Who remembers where it's up to?
