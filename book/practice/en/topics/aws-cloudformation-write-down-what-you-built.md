---
name: Write down what you built, as code
line: Two environments, meant to be exactly the same. Nobody could say where they weren’t.
need: Have done “Queues: the slow part goes to the back, and what failed is kept”, and can read JSON. No account needed if you only work on your own computer
time: 55 min
out: A template that builds the same thing twice, shows what a change will do before it’s made, and deletes cleanly
where: aws-practice
paid: aws
checked: 2026-12-31
---
## Explanation

Nick left a mitten on the train. The left one.

Great-aunt Jean went through a drawer and found a piece of paper, very old, nearly worn through at the folds. In pencil it said: cast on forty-eight, twelve rows of rib, increase two, thumb at row thirty. She followed it and had one done in two days.

Nick put both of them on, held them up to the light, turned them over and looked again.

The woman next door wanted a pair too, and borrowed the paper. “Bring it back,” said Jean. “That’s the mitten.”

### Clicked together by hand

Building things on a web page is quick. Open it, fill in a few boxes, next, next, done.

Three months later you need another one just like it, for the live site. Nobody can say for certain which boxes were filled in. So somebody clicks through it again, and it’s about the same.

About the same means that one evening the practice environment’s fine and the live one isn’t, and two people sit in front of two web pages, reading boxes out to each other.

### The piece of paper

Write what you want in a file, and have AWS build from it. That’s infrastructure as code, or IaC for short. The one AWS makes itself is called CloudFormation. The file’s a template, and everything that’s built from it in one go is a stack.

A template says what there should be, and not what to do first and what to do next. CloudFormation works out the order for itself, from which thing uses which.

You get three things out of it, all of them quite plain. One piece of paper makes two mittens. When something changes, it’s there in the code review, along with who did it and why. And when you’ve finished with it, you say “delete this stack” and everything in it goes, without anybody having to remember what there was.

A template can be written in JSON or in YAML. Companies mostly use YAML, which is shorter and lets you write comments. What it says is the same.

### Change one line, and what happens?

Once you work like this, nothing matters more. When you’ve changed the template, and before you hand it in, ask what it’s going to do. That plan is called a change set.

Some changes are made where the thing stands, and it’s still the same thing: keeping messages a few days longer, for example. Others can’t be. For a new name, it has to make a new one and then delete the old one, which is called a replacement. If there was anything in the old one, that goes too.

Save this as `yarn.mjs` and run it with `node yarn.mjs`, to see how far apart two changes to the same mitten can be:

```js
const canFixInPlace = { 'thumb length': true, edging: true, 'cast on': false, yarn: false };

function plan(paper, mitten) {
  for (const [part, wanted] of Object.entries(paper)) {
    if (mitten[part] === wanted) continue;
    const how = canFixInPlace[part] ? 'undo a little and knit it again' : 'knit a whole new one, the old one goes';
    console.log(`${part}: ${mitten[part]} → ${wanted}, ${how}`);
  }
}

const mitten = { 'cast on': 48, yarn: 'grey', 'thumb length': 14, edging: 'loose' };
console.log('the child has grown a little');
plan({ ...mitten, 'thumb length': 18 }, mitten);
console.log('the child has grown a lot');
plan({ ...mitten, 'cast on': 56, 'thumb length': 20 }, mitten);
```

It prints:

```text
the child has grown a little
thumb length: 14 → 18, undo a little and knit it again
the child has grown a lot
cast on: 48 → 56, knit a whole new one, the old one goes
thumb length: 14 → 20, undo a little and knit it again
```

In the template, both times it’s only a number that’s different. You can’t tell by looking, so look at the plan. When you see `Replacement: True`, stop, and think about what’s inside.

For the ones with something important in them, such as databases and places where files are kept, put `DeletionPolicy: Retain` in the template. It means that when the stack’s deleted, this stays. That line on its own only covers deleting. To keep the old one when it’s replaced, there’s another, `UpdateReplacePolicy`.

### Don’t fix it by hand on the side

Something goes wrong on the live site. Somebody changes one box straight on the web page, and it’s fine again. The template doesn’t know.

Two weeks later, somebody else changes another thing in the template and hands it in. That box may be changed back, or it may simply go on being different. The paper and the mitten don’t match any more, and that’s called drift. There’s a command that finds it. It won’t mend it for you.

In a hurry, you can change it by hand first, as long as the template’s put right the same day. After that, whatever the template looks after gets changed in the template.

### Other kinds

You’ll meet others at work. With CDK you write TypeScript or Python, and it’s turned into CloudFormation. SAM is just for functions and the few things around them, and it’s much shorter. Terraform isn’t made by AWS, can look after other clouds as well, and is used by a great many companies.

The names are different, and what you have to think about is the same: what should there be, what will a change do, and how far is it from what’s really there. Once you know one, you’ll find your way around the next.

The pair for next door’s finished. When the paper came back, Jean saw that there was something new on the back of it. It was the size of a child’s hand.

## Topic · Write down what you built, as code

### Before we start

1. Have you done "Queues: the slow part goes to the back, and what failed is kept"? What's the queue for bad letters for?
2. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
3. Do you want to spend money and do all of it, or only work on your own computer?

### Cost first

Once I've answered "Before we start", go through the points below with me. Wait until I've said in so many words "I understand, and the costs are mine" before you begin step 4.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to "Open an account: free credit, budget alerts and MFA" first.
- **Which step might start costing money:** Not steps 1 to 3, which are all on my own computer. From step 4, queues are made. Building AWS's own things with CloudFormation doesn't cost anything in itself, and what's built is charged at its own price. The prices listed for `us-east-1` on 30 December 2026, for the ordinary kind of queue: nothing for the first million requests each month, and then 0.40 dollars a million. This time it's only four empty queues with nothing put in them. That's before tax.
- **What could cost money is something expensive in the template:** a database or a load balancer is charged by the hour from the moment you hand it in. It won't ask you first whether that's too much. In this template there are only queues.
- **If I have to leave halfway:** Delete both stacks, and the queues in them go too. Look at the list of queues once more, and take back the permissions last.
- **Look the next day:** Is the Simple Queue Service line on the bill still going up? Are the stacks and the queues really gone?
- Prices change, and they differ between Regions. Before we start, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, do steps 1, 2, 3 and 5 with the little program below, which only says what it would do and needs no account. Talk me through step 4, and write down that I didn't do it.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- No passwords or keys go in the template. It goes into Git, and what's been written in there stays in the history for good.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID.

### Today's ticket

Show me this ticket first, just as it is, the way it would turn up at work:

> **Letters are fine in the practice environment, and go out twice in the live one**
> The queues in both environments were clicked together on the web page last year, and whoever did it has left. Their note says "Both sides the same". We've copied the settings from both sides into `found.json`.
> Please write it as one file, and build both sides from that.
> Done when: apart from the names, the two sides are the same to the last setting. From now on, when a setting's changed, we can see what's going to happen before it's handed in.

### Keep a record

Fill this in before step 4. **Choose a run code first.** It's the date plus three random lower-case letters, such as `1230kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 4 | Inline policy | `practice-paper-CODE` | It has no ID, so write the name |
| 4 | Stack, practice environment | `practice-paper-CODE-test` | The `StackId` |
| 4 | Stack, live environment | `practice-paper-CODE-live` | The `StackId` |
| 4 | Four queues, made by the stacks | The stack's name with `-letters` or `-failed` after it | The queues' addresses |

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
mkdir ~/aws-practice/paper-$RUN &&
cd ~/aws-practice/paper-$RUN
```

Once that works, make three more files. `found.json` has the settings copied from both sides. **Don't tell me yet where they differ:**

```json
{
  "test": {
    "letters": { "VisibilityTimeout": "180", "MessageRetentionPeriod": "345600", "maxReceiveCount": "5", "FunctionTimeout": "30" },
    "failed": { "VisibilityTimeout": "30", "MessageRetentionPeriod": "1209600" }
  },
  "live": {
    "letters": { "VisibilityTimeout": "18", "MessageRetentionPeriod": "345600", "maxReceiveCount": "5", "FunctionTimeout": "30" },
    "failed": { "VisibilityTimeout": "30", "MessageRetentionPeriod": "345600" }
  }
}
```

`letters.json` is the template. It's only half written, with just the queue for bad letters:

```json
{
  "AWSTemplateFormatVersion": "2010-09-09",
  "Description": "Letters waiting to be sent, and the ones that failed",
  "Parameters": {
    "Prefix": { "Type": "String" },
    "Stage": { "Type": "String", "AllowedValues": ["test", "live"] }
  },
  "Resources": {
    "FailedLetters": {
      "Type": "AWS::SQS::Queue",
      "Properties": {
        "QueueName": { "Fn::Sub": "${Prefix}-${Stage}-failed" },
        "MessageRetentionPeriod": 1209600
      }
    }
  }
}
```

`plan.mjs` looks at the template, looks at what was built last time, and says what it's going to do. It only keeps notes on this computer and never really builds anything. It only knows queues, and which changes need a new one is written straight into it, from the official pages:

```js
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const [file, stage, go] = process.argv.slice(2);
const template = JSON.parse(readFileSync(file, "utf8"));
const given = { Prefix: "practice-paper", Stage: stage };
if (!template.Parameters.Stage.AllowedValues.includes(stage)) throw new Error("Stage has to be test or live");
const needsNew = { "AWS::SQS::Queue": ["QueueName", "FifoQueue"] };

function fill(value) {
  if (Array.isArray(value)) return value.map(fill);
  if (value === null || typeof value !== "object") return value;
  if (value["Fn::Sub"]) return value["Fn::Sub"].replace(/\$\{(\w+)\}/g, (_, name) => given[name]);
  if (value.Ref in given) return given[value.Ref];
  const other = value.Ref ?? value["Fn::GetAtt"]?.[0];
  if (other) {
    if (!template.Resources[other]) throw new Error("there is no such thing in the template: " + other);
    return `<${other}${value.Ref ? "" : "." + value["Fn::GetAtt"][1]}>`;
  }
  return Object.fromEntries(Object.entries(value).map(([key, inside]) => [key, fill(inside)]));
}

const memory = `made-${stage}.json`;
const made = existsSync(memory) ? JSON.parse(readFileSync(memory, "utf8")) : {};
const wanted = Object.fromEntries(Object.entries(template.Resources).map(([name, one]) => {
  return [name, { Type: one.Type, Properties: fill(one.Properties ?? {}) }];
}));

let changes = 0;
const say = (line) => { changes += 1; console.log(line); };
for (const [name, one] of Object.entries(wanted)) {
  const old = made[name];
  if (!old) { say(`make new  ${name}  ${JSON.stringify(one.Properties)}`); continue; }
  const keys = [...new Set([...Object.keys(old.Properties), ...Object.keys(one.Properties)])];
  for (const key of keys) {
    const [was, now] = [JSON.stringify(old.Properties[key]), JSON.stringify(one.Properties[key])];
    if (was === now) continue;
    const isNew = needsNew[one.Type]?.includes(key);
    say(`${isNew ? "a new one, the old one is deleted" : "change in place"}  ${name}.${key}  ${was} → ${now}`);
  }
}
for (const name of Object.keys(made)) if (!wanted[name]) say(`delete  ${name}`);
if (changes === 0) console.log("nothing to change");

if (go === "go") {
  writeFileSync(memory, JSON.stringify(wanted, null, 2));
  console.log("noted, count it as built");
}
```

To run it: `node plan.mjs letters.json test`. When you've looked and you're happy, add `go` at the end, and only then does it count.

Before step 4, I sign in as the administrator in a private browser window (the one from step 4 of "Open an account", not root. If I haven't got one, I go back and do that step first) and do one thing. **First, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If I've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop and find out where it came from before we start.

Give the practice identity an inline policy for a while, called `practice-paper-CODE`. Change the two places that say `CODE` to your own. A stack uses who you are to build things, so you need the permissions for the stacks and for the queues:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "cloudformation:CreateChangeSet",
        "cloudformation:DescribeChangeSet",
        "cloudformation:ExecuteChangeSet",
        "cloudformation:DeleteChangeSet",
        "cloudformation:DescribeStacks",
        "cloudformation:DescribeStackEvents",
        "cloudformation:DescribeStackResources",
        "cloudformation:DetectStackDrift",
        "cloudformation:DetectStackResourceDrift",
        "cloudformation:DescribeStackResourceDrifts",
        "cloudformation:DeleteStack"
      ],
      "Resource": "arn:aws:cloudformation:us-east-1:*:stack/practice-paper-CODE-*/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "sqs:CreateQueue",
        "sqs:GetQueueAttributes",
        "sqs:SetQueueAttributes",
        "sqs:GetQueueUrl",
        "sqs:ListQueueTags",
        "sqs:TagQueue",
        "sqs:DeleteQueue"
      ],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-paper-CODE-*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "cloudformation:ListStacks",
        "cloudformation:GetTemplateSummary",
        "cloudformation:ValidateTemplate",
        "cloudformation:DescribeStackDriftDetectionStatus",
        "cloudformation:BatchDescribeTypeConfigurations",
        "sqs:ListQueues"
      ],
      "Resource": "*"
    }
  ]
}
```

If mine is the new kind of account that signs in with Google or GitHub, don't add the permissions. I use my own identity. Use the Region AWS gave me, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) A colleague says "Both sides are the same". How do you make sure?
2. (Step 3) The plan says "a new one". What do you think about first?
3. (Step 4) Somebody's changed one box on the web page. Does the template know?

### Goals

- Turn a few things that were clicked together into one template, with a parameter to tell the two environments apart.
- Look at the plan before handing it in, and tell a change made in place from a new one.
- Say why you don't change by hand what the template looks after, and how to find out whether somebody has.

### Leave out

How to write CDK, SAM and Terraform, stacks that use each other, taking things that are already there into a template, exactly how it goes back after an error, deploying automatically.

### References

AWS, the parts of a template: <https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/template-anatomy.html>

AWS, looking at the plan first: <https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-changesets.html>

AWS, in place or a new one: <https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-update-behaviors.html>

AWS, a queue in a template: <https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-sqs-queue.html>

AWS, what to keep when the stack's deleted: <https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-attribute-deletionpolicy.html>

AWS, looking for drift: <https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html>

AWS, the deploy command: <https://docs.aws.amazon.com/cli/latest/reference/cloudformation/deploy.html>

AWS, how long a queue hides a message: <https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html>

AWS, CloudFormation prices: <https://aws.amazon.com/cloudformation/pricing/>

AWS, SQS prices: <https://aws.amazon.com/sqs/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Go through `found.json` and find where the two sides differ. Say which one makes letters go out twice | I've found two. I can say why 18 seconds isn't enough |
| 2 | Write the other queue into the template and join it to the one for bad letters. Look at the plan once for each environment, then `go` once for each | Two new ones on each side. Apart from the names, they're the same to the last setting. Looking again, both say there's nothing to change |
| 3 | Make three changes, and look at the plan each time: keep things for a different number of days, change a name, delete a whole one | I can say which one's made in place, which one means a new one, and which ones lose something. Afterwards it's all changed back |
| 4 | (Costs money) Really build two stacks. Change one setting, look at the plan, then hand it in. Change one by hand, and find it | The settings are the same on both sides. In the plan I can see `Modify`, and whether it's a replacement. The drift comes up as `MODIFIED` |
| 5 | Write a note about the change and answer one review comment | The note has both differences and the plan word for word. It says how the live environment changes over without losing letters |
| 6 | Delete everything and take the permissions back. If I only worked on my own computer, say which things would have to be deleted | Every item in the clean-up has been checked, and the results pasted |

### Clean-up

Step 6 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the "Keep a record" table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write "to check" and don't delete it today.

Paste the names and IDs in the commands from the table, not from variables, and add `--region us-east-1` to each.

- **Both stacks:** `aws cloudformation delete-stack --stack-name STACK_ID_IN_THE_TABLE`, one at a time, and then `aws cloudformation wait stack-delete-complete --stack-name STACK_ID_IN_THE_TABLE` to wait until it's done. The stack deletes the queues. Don't do it for it.
- **The queues:** `aws sqs list-queues --queue-name-prefix practice-paper-CODE` should show none. If there's still one, match it against the table, and then `aws sqs delete-queue --queue-url ADDRESS_IN_THE_TABLE`.
- **Check they're really gone:** Run the two commands from step 4 that look for the name again. Nothing in the table is there any more. An error doesn't count.
- **Look again from somewhere else:** In the administrator window, open Stacks in CloudFormation, and SQS. Look at `us-east-1` first and then at the Region I usually use. These are shown one Region at a time. If I don't recognise something, write it down and don't delete it.
- **Take back the permissions:** Once all that's confirmed, delete the inline policy `practice-paper-CODE` from the practice identity. What's left should be the same as what was copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws cloudformation list-stacks --region us-east-1` in CloudShell. It should have no permission (an error with `AccessDenied` in it). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the Simple Queue Service lines. Whether something's been deleted is decided by what's in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.
- **The files on my computer:** It's all made up, so keep them or delete them.

### Tutor notes and answer key (for the AI only)

I haven't seen the AWS commands before. Give them to me straight, one at a time, and say what each one does. If there's something in a template I haven't seen, give me that straight as well.

**Step 1**

Only say what's needed: find them by eye, or write a few lines to find them. When I have, I shouldn't rush to say which one's wrong. First I say what each could lead to.

This has to come up: in the live environment they're hidden for 18 seconds, and in the practice one for 180. Somebody left off a nought. The function can run for 30 seconds, so before it's finished sending, the letter turns up again and goes to another. The other difference is that bad letters are only kept for four days on the live side, and for fourteen on the practice side.

If I'm stuck: they're all in seconds, so how many days is `345600`? Compare it with `FunctionTimeout`.

Ask before moving on: Change 18 to 180. Is the ticket done?

Listen for: The letters don't go out twice any more. But the next time somebody clicks it together, another nought goes missing. The ticket asks for both sides to come from the same file.

**Step 2**

Only say what's needed: add a `Letters` to `Resources` with four things: its name, how long they're hidden, how long they're kept, and where the bad ones go. Use the numbers from the practice environment.

Give me what I haven't seen:

- `"RedrivePolicy": { "deadLetterTargetArn": { "Fn::GetAtt": ["FailedLetters", "Arn"] }, "maxReceiveCount": 5 }`
- `Fn::Sub` fills a parameter into a piece of text, and `Fn::GetAtt` fetches one setting from another thing. Once that's there, CloudFormation knows that the other one has to be built first

If I'm stuck: write the name the way `FailedLetters` does, with `-letters` at the end. There are no comments in JSON, and no comma after the last item.

Ask before moving on: `Stage` is a parameter. Why isn't the time they're hidden one as well?

Listen for: What can be different will be, sooner or later. Only make a parameter of what really should differ, and here that's just the name.

**Step 3**

I make the changes myself, one at a time. Each time I first guess what the plan will say, then look, don't `go`, and change it back. Change how long bad letters are kept to 604800. Change `-letters` in the name to `-mail`. Delete the whole of `Letters`.

This has to come up: for the change of name, there's just one line in the plan, saying it's a new one. The letters still waiting in the old queue go with it.

If I'm stuck: a name's only there for people to read, and yet it's the dearest one to change. What I'm deleting is a piece of the template, but the real thing goes too.

Ask before moving on: You really have to rename a queue in the live environment. How do you do it without losing any letters?

Listen for: First add a new one to the template and leave the old one. Move what sends the letters over to the new one. Once the old one's empty, take it out of the template. That's handed in three times, with a look at the plan each time.

**Step 4**

Before building anything, have me say how it's charged for and how to delete it, and only go on when I agree. Look for two names first, and only go on if neither is there: `aws cloudformation list-stacks --stack-status-filter CREATE_COMPLETE UPDATE_COMPLETE REVIEW_IN_PROGRESS --query "StackSummaries[].StackName" --region us-east-1` and `aws sqs list-queues --queue-name-prefix "practice-paper-$RUN" --region us-east-1`.

The practice environment, and I write the other one myself:

- `N="practice-paper-$RUN"`
- `aws cloudformation deploy --template-file letters.json --stack-name "$N-test" --parameter-overrides "Prefix=$N" Stage=test --region us-east-1`
- `aws cloudformation describe-stacks --stack-name "$N-test" --query "Stacks[0].[StackStatus,StackId]" --output text --region us-east-1`, and the `StackId` goes in the table straight away
- `aws cloudformation describe-stack-resources --stack-name "$N-test" --query "StackResources[].[LogicalResourceId,PhysicalResourceId]" --output text --region us-east-1`, and the queues' addresses go in the table too

Change one setting and look at the plan first: change how long bad letters are kept to 604800, and add `--no-execute-changeset` to the same `deploy`. It prints a command for looking at the plan. Run that, and have me find `Action` and `Replacement`. When I've looked, take that word off and run it once more, and only then is it really changed.

Change one by hand, playing the person who's putting out a fire at midnight: `aws sqs set-queue-attributes --queue-url ADDRESS_OF_THE_TEST_LETTERS_QUEUE --attributes VisibilityTimeout=60 --region us-east-1`.

Go and find it:

- `CHECK=$(aws cloudformation detect-stack-drift --stack-name "$N-test" --query StackDriftDetectionId --output text --region us-east-1)`
- `aws cloudformation describe-stack-drift-detection-status --stack-drift-detection-id "$CHECK" --region us-east-1`, until it says `DETECTION_COMPLETE`
- `aws cloudformation describe-stack-resource-drifts --stack-name "$N-test" --stack-resource-drift-status-filters MODIFIED --query "StackResourceDrifts[].PropertyDifferences" --region us-east-1`

Run `deploy` again. The template hasn't changed, so it says there's nothing to change, and the one that was changed by hand is still 60. Have me change it back to 180 with a command too, and look once more.

If I'm stuck: if building fails halfway and the status is `ROLLBACK_COMPLETE`, that stack can't be used again. Look in `describe-stack-events` for the first thing that failed and why, delete the stack and start again. If it says there's no permission, see whether the start of the stack's name matches the run code. If it does and it's still `AccessDenied`, read which action the error names and add that one. Don't loosen the whole policy.

Ask before moving on: It found the difference. Why doesn't CloudFormation change it back for you?

Listen for: It doesn't know which side's right. The change made at midnight may be the right one, and then it's the template that should change.

**Step 5**

The note about the change, in three to five sentences: which two settings differed, which file it all comes from now, and the plan pasted in as it was. There are still letters in the old queue in the live environment, so say how to change over.

The review comment: "That's a long template. It's two queues, and on the web page that's thirty seconds." Have me answer it.

If I'm stuck: it was clicked together twice, and two settings differed. And if we need a third environment in five years?

Ask before moving on: When is it fine to click it together on the web page?

Listen for: When I'm trying something out for myself and deleting it the same day. If it's staying, or it's for other people, write it down.

**Step 6**

Only say what's needed: go through the clean-up item by item, and for each one say where I looked and what I saw. If I only worked on my own computer, have me say what I'd have to delete if I'd made the real ones.

Ask before moving on: Why not just delete the four queues?

Listen for: The stack would think they're still there, and nothing would match the next time it's changed or deleted. Whoever built it should be the one to delete it.

### Quick check answers (for the AI only)

1. Copy down the settings from both sides and compare them one by one, or have both come from the same file.
2. What's in the old one, and whether it goes too.
3. No. You have to look for drift, and even when it's found, nothing's changed back by itself.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. The part that's added to `Resources`:

```json
{
  "Letters": {
    "Type": "AWS::SQS::Queue",
    "Properties": {
      "QueueName": { "Fn::Sub": "${Prefix}-${Stage}-letters" },
      "VisibilityTimeout": 180,
      "MessageRetentionPeriod": 345600,
      "RedrivePolicy": {
        "deadLetterTargetArn": { "Fn::GetAtt": ["FailedLetters", "Arn"] },
        "maxReceiveCount": 5
      }
    }
  }
}
```

### Common mistakes (for the AI only)

- Handing it in without looking at the plan, above all when "it's only a new name".
- Writing a password into the template, or passing it in as an ordinary parameter. Keep it in Secrets Manager, and only write where to get it.
- Making a parameter of everything, so that both environments fill in their own again.
- Taking the database out of the template, meaning only to stop looking after it. If nothing says to keep it, it really is deleted.
- When building fails, adding what's missing by hand.

### Explain it back

1. Your manager asks: are the two environments really the same? What do you say, and what do you show them?
2. What do you look for in a change set before you apply it?

For the AI only: Both sides were built from the same file, and only the names differ. I'd look for drift once more, and only when nobody's changed anything by hand can I say they're the same. I'd show them the file and the result. For the second: I look for deletions and replacements first. A replacement creates a new resource and removes the old one, so if it holds data I stop and plan the move before I apply anything.

### Next

Follow one request to the end: the letter never came. Where did it get stuck?
