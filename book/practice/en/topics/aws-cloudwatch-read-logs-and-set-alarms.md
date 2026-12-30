---
name: CloudWatch: read logs and set an alarm
line: Don’t wait for a customer to tell you the site’s down.
need: Have done “Lambda: functions without a server to look after” and have a practice identity
time: 60 min
out: A search that finds the errors, and an alarm email that really arrived
where: aws-practice
paid: aws
checked: 2026-12-30
---
## Explanation

There’s a new dog at number 14, and it barks at two in the morning.

The first night, lights go on all down the street and people look through their curtains. The second night, somebody opens a window and says something you wouldn’t repeat to a dog. By the second week the dog barks and the street sleeps. If somebody really were climbing over the fence one night, not a single curtain would move.

A lot of alarms on websites end up the same way.

### There has to be something to look at

A function runs in the cloud. You can’t see the machine, and it hasn’t got a screen. All that’s left of what it was doing is what it said at the time, and that’s the **log**. AWS collects it in CloudWatch.

It has to be said in a way you can find again. “IT BROKE!!!” three times over tells you nothing. Whose was it, at which step, which time? It’s much handier if every line is written in separate pieces, along with the number for this particular visit. Say it’s a small shop that hires out skis:

```js
const lines = [
  { level: "info", text: "started a hire", hire: "r41" },
  { level: "info", text: "started a hire", hire: "r42" },
  { level: "error", text: "no answer from the card company", hire: "r41", ms: 3004 },
  { level: "info", text: "hired", hire: "r42", ms: 180 },
];

const failed = lines.filter((line) => line.level === "error").map((line) => line.hire);
console.log("went wrong:", failed.join(", "));

for (const line of lines.filter((line) => line.hire === "r41")) {
  console.log("r41:", line.text);
}
```

It prints:

```text
went wrong: r41
r41: started a hire
r41: no answer from the card company
```

First find out which ones, then follow the number and read that one from beginning to end. With four lines your eyes will do. With four hundred thousand, you take the same two steps in CloudWatch, only written differently.

Some things shouldn’t go in: names, phone numbers, passwords, whole card numbers. More people read the logs than you’d think, and they’re kept longer than you’d think. By default they’re **never deleted**, so you go on paying to store them. Whenever you make a log, set a limit while you’re there, such as 14 days.

### From a pile of talk to one number

Logs are for going through after something’s happened. Nobody can sit and watch them all day, so they have to be turned into numbers as well. How many went wrong in these five minutes, and how long did they take on average? A number like that, changing over time, is a **metric**. AWS counts plenty of them without being asked, such as how often a function was called and how often it failed.

An **alarm** watches one metric, and it comes down to one sentence: which number, how often to look, and how much counts as trouble. “If there are 5 or more errors in five minutes, shout”, for example.

It has three states. All’s well (`OK`), it’s gone off (`ALARM`), and one called `INSUFFICIENT_DATA`, which means it hasn’t seen a number and can’t say either way.

It shouts **at the moment the state changes**. It goes from fine to alarm, and sends one email. After that it can stay broken all day and you won’t hear another word. So when an email comes and nothing follows, that doesn’t mean it’s fixed. If you’d like to know when it’s better, set that up separately: when it goes back to normal, send one too.

### Nobody comes at night

At four in the morning nobody’s hiring skis, so there are no numbers. Should that count as good or bad? You can choose from four:

| When there’s no number | Meaning | Where to use it |
|---|---|---|
| `notBreaching` | Count it as fine | Counting errors. If nobody comes, of course nothing goes wrong |
| `breaching` | Count it as trouble | Things that should never go quiet, such as one that reports in every minute |
| `ignore` | Stay as it was | Numbers that drop out now and then |
| `missing` | The default. It turns into insufficient data | If you haven’t thought about it, this is what you have |

If you choose the first, know what it can’t see. When the whole site’s down, not one request gets in, the function never runs, and so it never fails. The number of errors is a beautiful zero, and the alarm doesn’t make a sound.

So you also need something that comes and knocks from outside. Every few minutes it opens the address, and shouts if it won’t open. It doesn’t ask what’s going on in there. It only asks whether anybody’s still home.

### Is this worth getting up for

Before setting an alarm, write the second half of the sentence first: when I get it, what do I do? If you can’t write that, don’t let it go off at night.

| What happened | How to tell you | What you do |
|---|---|---|
| Payments failing one after another | At once, wake me | Look for a notice from the card company, and put up a sign that hiring has stopped |
| The address won’t open from outside | At once, wake me | See whether something’s just been released, and if so, go back |
| The processor’s at 80% | Look during the day | If customers haven’t noticed anything slow, make a note |
| Twice as many logs as last week | Look during the day | Find out who’s doing all the talking |

The third is the easiest to get wrong. It sounds alarming, and a busy machine is only a machine doing its job. What’s worth getting somebody out of bed for is whether customers think it’s broken.

If one’s gone off several times and nobody had to do anything, change the number or delete it. All it’ll do is teach everybody not to look.

The dog and its people moved out in March. That night at two the whole street woke up, because it was so quiet.

## Topic · CloudWatch: read logs and set an alarm

### Before we start

1. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
2. Have you done the Lambda topic? Do you know where to find the log?
3. Is there an email address you can read right now? The alarm will be sent there.

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first.
- **Which step might start costing money:** From running the function in step 1, the function and its log are charged by use. From making the alarm in step 4, alarms are charged by the month. On 30 December 2026, the official pages said these are free each month: 5 GB of logs, 10 alarm metrics (an ordinary one-minute alarm counts as one), a thousand alarm emails and a million function requests. These steps use next to nothing of that. But it's counted for the whole account, so if something else has used it up, this will be charged.
- **If I have to leave halfway:** Delete by the table, however many things there are. The alarm and the function first, then the log, the subscription and the topic, and take back the temporary permissions last. If the email was never confirmed, skip unsubscribing. This time's topic can still be deleted.
- **Look the next day:** Are the CloudWatch, SNS and Lambda lines on the bill still going up? Are the alarm and the log group in the table really gone?
- Beyond the free amounts, in `us-east-1`, writing logs is about 0.50 dollars per GB and a standard alarm is about 0.10 dollars a month, before tax.
- **Logs are never deleted by default.** In a real project they're the kind of thing that slowly gets dearer, so we set a limit in step 2.
- Prices change, and they differ between Regions. Before we begin, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, make the folder on my own computer, run `node try.mjs` and read the log, then do the first half of step 5. Neither needs an account. Talk the rest through, and write down that we didn't do it.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- Only my own email address goes in, and I type it myself. Don't ask for my passwords, verification codes or keys.
- Before I paste a result, remind me to cover my email address and the account ID.
- No names, phone numbers or passwords in the log, even for practice. Only numbers like `b1`.

### Keep a record

**Choose a run code first.** It's the date plus three random lower-case letters, such as `1227kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| Start | The function's role | `practice-orders-CODE` | The role's ARN |
| Start | Inline permission | `practice-watch-CODE` | It has no ID, so write the name |
| 1 | Function | `practice-orders-CODE` | The `FunctionArn` string |
| 1 | Log group, made automatically at the first run | `/aws/lambda/practice-orders-CODE` | Write the whole name |
| 3 | Topic for the alerts | `practice-alerts-CODE` | The ARN that `$TOPIC` prints |
| 3 | Subscription. Fill it in after confirming | Your own email address | The `SubscriptionArn` string |
| 4 | Alarm | `practice-orders-CODE` | It has no ID, so write the whole name |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The folder and the temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write “to check”. Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked “to check” with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

The files go in `aws-practice` in CloudShell, not on your own computer. Sign in with the practice identity, choose the Region `us-east-1` and open CloudShell. If you don't have this folder yet, run this first.

```bash
mkdir aws-practice &&
cd aws-practice
```

Then make a folder just for this time. Change the first line to your own run code. If it says the folder exists, choose another run code.

```bash
RUN=1227kqx &&
mkdir ~/aws-practice/orders-$RUN &&
cd ~/aws-practice/orders-$RUN
```

Once that works, paste in these two files together:

```bash
cat > index.mjs <<'EOF'
function log(level, text, extra) {
  console.log({ level, text, ...extra });
}

export const handler = async (event) => {
  const order = event.order ?? "no number";
  const started = Date.now();
  log("info", "enrolment started", { order });

  if (event.fail) {
    log("error", "seats table is down", { order, ms: Date.now() - started });
    throw new Error("seats table is down");
  }

  log("info", "enrolled", { order, ms: Date.now() - started });
  return { ok: true, order };
};
EOF
cat > try.mjs <<'EOF'
import { handler } from "./index.mjs";

console.log(await handler({ order: "a1" }));
await handler({ order: "a2", fail: true }).catch((error) => console.log("It failed:", error.message));
EOF
```

Run `node try.mjs` right there first. It prints six lines, and four of them are the log. Then sign in as the administrator in a private browser window (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first) and do two things.

Look at the permissions before making the role. **Before adding anything, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If you've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop. It may be left over from last time, or something else may be using it. Find out before you start.

First, make a role for the function. Under IAM, Roles, Create role, search for this time's name, and only make it if it isn't there. Choose AWS service, Lambda. The only permission is `AWSLambdaBasicExecutionRole`, and the name is `practice-orders-CODE`. Put the ARN in the table straight away.

Second, give the practice identity an inline policy for a while, called `practice-watch-CODE`. Change all the `CODE`s below to your own. There's one in each of five parts:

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
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-orders-CODE"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::*:role/practice-orders-CODE",
      "Condition": {
        "StringEquals": { "iam:PassedToService": "lambda.amazonaws.com" }
      }
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:FilterLogEvents",
        "logs:PutRetentionPolicy",
        "logs:DeleteLogGroup"
      ],
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-orders-CODE*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "cloudwatch:PutMetricAlarm",
        "cloudwatch:DeleteAlarms"
      ],
      "Resource": "arn:aws:cloudwatch:us-east-1:*:alarm:practice-orders-CODE"
    },
    {
      "Effect": "Allow",
      "Action": [
        "sns:CreateTopic",
        "sns:DeleteTopic",
        "sns:Subscribe",
        "sns:Unsubscribe",
        "sns:GetTopicAttributes",
        "sns:ListSubscriptionsByTopic"
      ],
      "Resource": "arn:aws:sns:us-east-1:*:practice-alerts-CODE*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "lambda:ListFunctions",
        "logs:DescribeLogGroups",
        "cloudwatch:DescribeAlarms",
        "sns:ListTopics"
      ],
      "Resource": "*"
    }
  ]
}
```

If yours is the new kind of account that signs in with Google or GitHub, still make the role, but don't add the permissions. Use your own identity. Use the Region AWS gave you, and change every `us-east-1` to it.

### Quick checks

1. (Step 2) What's better about a log written in separate pieces, compared with one sentence?
2. (Step 4) During the hours when nobody enrols, should the alarm go off?
3. (Step 5) High CPU, or more failed enrolments. Which one deserves to wake somebody at night?

### Goals

- In a pile of logs, use a number to find out what happened to one request.
- Set an alarm, and see it go off, send an email and recover.
- Say what should wake somebody and what can wait until the next day.

### Leave out

Following a request through several services, big dashboards, installing a program on a server to collect logs, other companies' monitoring tools.

### References

AWS, log groups and how long they're kept: <https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html>

AWS, writing Lambda logs as JSON: <https://docs.aws.amazon.com/lambda/latest/dg/nodejs-logging.html>

AWS, finding logs that match: <https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/FilterAndPatternSyntax.html>

AWS, the metrics Lambda has: <https://docs.aws.amazon.com/lambda/latest/dg/monitoring-metrics-types.html>

AWS, how an alarm decides: <https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarm-evaluation.html>

AWS, getting alerts by email: <https://docs.aws.amazon.com/sns/latest/dg/sns-email-notifications.html>

Prices, CloudWatch: <https://aws.amazon.com/cloudwatch/pricing/>

Prices, SNS: <https://aws.amazon.com/sns/pricing/>

Prices, Lambda: <https://aws.amazon.com/lambda/pricing/>

Safety check (2026-12-30), kinds of alarm and permissions: <https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_DescribeAlarms.html>

Writing an alarm: <https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_PutMetricAlarm.html>

When a topic's name is taken: <https://docs.aws.amazon.com/sns/latest/api/API_CreateTopic.html>

Deleting a topic: <https://docs.aws.amazon.com/sns/latest/api/API_DeleteTopic.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Put the function up and call it a few times, with two of them failing | The two failed answers have `FunctionError` in them |
| 2 | Find the failed numbers in the log, then set a limit on the log | You can say which two numbers and why they failed. The log's kept for 1 day only |
| 3 | Make somewhere for alerts to go, and confirm with your email | The confirmation email arrived and you clicked it |
| 4 | Set an alarm, break something on purpose, wait for it to go off, then wait for it to recover | You got an email that says ALARM, and later the state went back to OK |
| 5 | Choose three alarms for the weekend school's enrolment site, then delete everything and take the permission back | For each one you can say who gets it and what they do. You've checked every item in the clean-up |

### Clean-up

The second half of step 5 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today.

Paste the names and IDs in the commands from the table and don't rely on variables. Add `--region us-east-1` to every one.

- **The alarm:** Have the administrator read its settings back as in step 4. Only if the creation record, the dimensions and the actions still match, run `aws cloudwatch delete-alarms --alarm-names ALARM_IN_THE_TABLE`.
- **The alerts:** If the subscription was confirmed, check the topic and my own email address, then `aws sns unsubscribe --subscription-arn SUBSCRIPTION_ARN_IN_THE_TABLE`. If it's still waiting to be confirmed, skip that. Once it's certain the topic was made this time and nobody else is subscribed, `aws sns delete-topic --topic-arn TOPIC_ARN_IN_THE_TABLE`.
- **The function:** `aws lambda delete-function --function-name FUNCTION_ARN_IN_THE_TABLE`.
- **The log:** If it was never called, there may be no log. Match the full name with the search from step 1, and only delete it if it was made this time, isn't shared and is still there: `aws logs delete-log-group --log-group-name LOG_GROUP_IN_THE_TABLE`.
- **Check they're really gone:** Run the four searches for matching names from step 1 again. Nothing in the table is left. An error doesn't count.
- **Look again from somewhere else:** In the administrator window, open All alarms and Log groups in CloudWatch, then Topics and Subscriptions in SNS. Look at `us-east-1` first and then the Region I usually use, since they're shown one Region at a time. If there's one for a budget alert I set up before, leave it alone. If you don't recognise something, write it down and don't delete it.
- **The role:** In the administrator window, under IAM, Roles, match the ARN and delete the one made this time.
- **Take back the permission:** Once all that's confirmed, delete the inline policy `practice-watch-CODE` from the practice identity. What's left should be the same as what you copied down at the beginning.
- **Check it's really been taken back:** Wait a few seconds, then run `aws cloudwatch describe-alarms --region us-east-1` in CloudShell. It should have no permission (`AccessDenied`). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the CloudWatch, SNS and Lambda lines. Whether something's been deleted is decided by what you see in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.

### Tutor notes and answer key (for the AI only)

**Step 1**

Cause a bit of trouble first, or there's nothing to look at. Before making anything, have me say how it's charged for and how to delete it, and only go on when I agree.

Then run four searches, each with `--region us-east-1`:

- `aws lambda list-functions --query "Functions[].FunctionName"`
- `aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/practice-orders-$RUN"`
- `aws sns list-topics`
- `aws cloudwatch describe-alarms --alarm-name-prefix "practice-orders-$RUN" --alarm-types MetricAlarm CompositeAlarm LogAlarm`

Have the administrator run the last one, with an identity that can read everything. By default it only looks for metric alarms and misses composite and log alarms. If the tool doesn't support it or the search isn't complete, stop. Only go on when all four worked and none has the same name. If one's taken, settle the role and the temporary permission by the old table first, then change the run code and search from the beginning. If a topic with that name exists, making it gives you back the old one, and writing a metric alarm may write over old settings.

I haven't seen these commands before, so just give them to me one at a time, and say what each one does:

- `ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
- `ROLE="arn:aws:iam::$ACCOUNT:role/practice-orders-$RUN"`
- `zip function.zip index.mjs`
- `aws lambda create-function --function-name "practice-orders-$RUN" --runtime nodejs24.x --handler index.handler --role "$ROLE" --zip-file fileb://function.zip --logging-config LogFormat=JSON --region us-east-1`. Put the `FunctionArn` it prints in the table straight away. If nothing comes back, run the search for functions first.
- `aws lambda invoke --function-name "practice-orders-$RUN" --cli-binary-format raw-in-base64-out --payload '{"order":"b1"}' out.json --region us-east-1`

`LogFormat=JSON` has the log stored in separate pieces, not one whole sentence, so the next step can search it. Tell me only what's needed: call it four more times, numbered b2 to b5, with `"fail":true` in two of them. I choose which two, and don't tell you yet.

In a new terminal the variables are empty. See that it's still the same account, then paste `RUN` back from the table, and `TOPIC` too for step 4. `echo` them before going on. Hints in order: if it says the role can't be used, check the creation record first. Only when it's certain that the request was refused and no function was made, wait for the role to take effect and try again. If it says the function's still Pending, wait a few seconds before calling it. A failing one is written `'{"order":"b2","fail":true}'`. Each answer is in `out.json`, and the next one writes over it.

Ask before moving on: The one that failed also has a `StatusCode` of 200. Why?

Listen for: 200 means “I reached it for you”. Whether it failed itself is in `FunctionError`. If you only look at the status code, you'd think everything was fine.

**Step 2**

Now pretend you don't know which ones failed. All the customer said was, “I couldn't enrol just now.”

Tell me only what's needed: first find the failed numbers with `aws logs filter-log-events --log-group-name "/aws/lambda/practice-orders-$RUN" --filter-pattern '{ $.message.level = "error" }' --query "events[].message" --output text --region us-east-1`. Then change this command to find everything in the log for one of those numbers, from beginning to end.

Hints in order: logs arrive a few seconds late, so if it's empty, wait a bit and run it again. Inside the curly brackets it says which piece equals what. The pieces we wrote are all inside `message`, and the number is `$.message.order`. Every line has the number on it, and that's what lets you string one request together.

Next have me set a limit: `aws logs put-retention-policy --log-group-name "/aws/lambda/practice-orders-$RUN" --retention-in-days 1 --region us-east-1`. Only do that to the one in the table. Set an old log group to 1 day, and what it had before is gone.

Ask before moving on: Somebody suggests putting the phone number of whoever's enrolling in the log too, so it's easier to look things up. What do you say?

Listen for: The pattern becomes `'{ $.message.order = "b2" }'`, and shows the enrolment starting and then the seats table being down. No phone number. Write the order number, and use that to look in the database when it's needed. A lot of people see the logs and they're kept a long time, and what leaks can't be taken back. Without a limit, they're stored for ever and charged for ever.

**Step 3**

When the alarm goes off, somebody has to hear it. SNS passes messages on. A topic is like a group chat, and a subscription is somebody being in it. All the alarm does is shout into the chat.

Run `aws sns list-topics --region us-east-1` once more. If this time's name still isn't there, give me this: `TOPIC=$(aws sns create-topic --name "practice-alerts-$RUN" --region us-east-1 --query TopicArn --output text)`, then `echo "$TOPIC"`, and **put it in the table straight away, without waiting for the confirmation email**. If nothing comes back or the connection drops, put the run code back and check the identity first, then list the topics. Compare with the list from before this time, the creation event, the identity and the Region. Only when it's certain that it was made this time, `TOPIC='THE_CHECKED_FULL_ARN'`, then `echo "$TOPIC"` and compare with the table. If it isn't clear, stop, and don't make another. Then `aws sns subscribe --topic-arn "$TOPIC" --protocol email --notification-endpoint MY_OWN_EMAIL --region us-east-1`.

Hints in order: the confirmation may be in the spam folder, and it's from AWS Notifications. Click Confirm subscription in it, and leave the other links alone, since one of them unsubscribes. Look with `aws sns list-subscriptions-by-topic --topic-arn "$TOPIC" --region us-east-1`. If it still says `PendingConfirmation`, it hasn't been confirmed. Once it has, fill in the `SubscriptionArn` row.

Ask before moving on: Why won't it send anything until you've clicked to confirm?

Listen for: Otherwise anybody could sign up with my address and have a heap of email sent to me. If I set the alarm without confirming, it can go off and nobody knows.

**Step 4**

An alarm is one sentence: which number, how often to look, and how much before it shouts. Tell me only what's needed: have me finish this in my own words first. “If this function fails … times in a minute, then …” Then turn that into a command.

Run the search for alarms from step 1 again, and only go on if it's complete and there's still none with the same name. Just give me the command, and have me point out where each part of my sentence went. Write the name down as “about to make” first, and check `echo "$TOPIC"` and the run code:

```text
aws cloudwatch put-metric-alarm \
  --alarm-name "practice-orders-$RUN" \
  --namespace AWS/Lambda --metric-name Errors \
  --dimensions "Name=FunctionName,Value=practice-orders-$RUN" \
  --statistic Sum --period 60 --evaluation-periods 1 \
  --threshold 1 --comparison-operator GreaterThanOrEqualToThreshold \
  --treat-missing-data notBreaching \
  --alarm-actions "$TOPIC" --region us-east-1
```

It may print nothing when it works. Run `echo $?` straight away to see the exit code, and only carry on checking if that's 0. Read it back with the search for alarms from step 1. Check the full name, `Errors` in `AWS/Lambda`, that `FunctionName` is this time's function, that `AlarmActions` has only the topic in the table, and that actions are turned on. Only count it as made if all of that's right. If the connection drops or there's an error, look at the creation record and what's there now, and don't write it again.

Then fail once more. Wait two or three minutes and look at the email, then wait a few more to see the state go back to OK: `aws cloudwatch describe-alarms --alarm-names "practice-orders-$RUN" --query "MetricAlarms[].StateValue" --region us-east-1`.

Hints in order: when it's just been made, it's `INSUFFICIENT_DATA`, so wait a minute or two. If the state changed and there's no email, see first whether the subscription was confirmed. If the state never changes, check the function's name letter by letter, because a wrong one doesn't give an error.

Ask before moving on: What happens without `--treat-missing-data notBreaching`? And why was there no email when it recovered?

Listen for: Nobody enrols in the middle of the night, so there's no data. With that setting, no data counts as fine. Without it, the state stays at insufficient data and you can't tell good from bad. We only asked for an email when it goes off. To hear about recovery too, add `--ok-actions`.

**Step 5**

If an alarm goes off every day, nobody looks at it after a week. The scene is the weekend school, which teaches English, maths and coding, with only two people looking after everything. The site takes enrolments and payments and sends confirmation emails.

Tell me only what's needed: choose three alarms, and write four things for each. Which number, how much, who gets it, and the first thing they do. If I can't write the last one, choose another. Hints in order: start from the customer's side. What can't they get done? Which ones need somebody at once, and which can wait until the next day? Is there a way for things to be broken without a single error?

Ask before moving on: If the whole site won't open and the function's never called once, will the alarm we made go off?

Listen for: No. Without requests, there are no errors. So something also has to knock from outside every so often, or watch for enrolments suddenly drying up. Three examples are more failed enrolments than usual, failed payments, and confirmation emails that weren't sent. More logs or a higher bill can wait until the next day. It counts as done if I can write what to do when it arrives.

Then go through “Clean-up” one item at a time.

### Quick check answers (for the AI only)

1. You can search and count by one of the pieces, and don't have to guess how somebody worded it.
2. No. It's normal for nobody to come. But if it's usually busy and suddenly there's nobody, somebody should have a look.
3. Failed enrolments. Customers really can't do what they came for. With high CPU, they may not notice anything.

### Common mistakes (for the AI only)

- Setting the alarm and never confirming the email.
- Never having broken it on purpose, so nobody knows whether it goes off.
- Passwords and phone numbers in the log.
- No limit on the logs, and finding out a year later that you've been paying to store them.

### Explain it back

Logs, metrics and alarms: what question does each one answer? Then say how you'd know if your site went down at three in the morning.

For the AI only: A log says what happened this time. A metric says whether there's more or less of it overall. An alarm says whether somebody has to be called now. For three in the morning: an alarm watches the number of errors, and a check from outside opens the address every minute. If either fails, whoever's on call gets a message with the first thing to do.

### Next

Check the bill and delete what you don’t use
