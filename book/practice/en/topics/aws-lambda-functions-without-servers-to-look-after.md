---
name: Lambda: functions without a server to look after
line: It wakes when somebody knocks, does the job and goes back to sleep.
need: Have done “IAM: who can do what” and have a practice identity. Know a little JavaScript
time: 50 min
out: A function that looks up how many places are left, and a comparison with renting a server
where: aws-practice
paid: aws
checked: 2026-12-30
---
## Explanation

A parent finishes enrolling, and a message pops up on their phone. “Mia, coding on Saturday morning. Bring your charger.”

Sending that took the program about a fifth of a second. For the sake of that fifth of a second, the school has a machine running all night in case somebody else enrols. Nobody enrols at three in the morning, and it’s on. It’s the summer holidays, and it’s on, and every so often it reminds you about its patches.

Couldn’t you just hire the fifth of a second?

### It gets up when somebody comes

That’s what Lambda is for. You hand it a function and it keeps it. When a request to enrol comes in, it wakes the function, the job gets done, and the function goes back to sleep. The machine belongs to AWS. You can’t see it, and you don’t look after it.

The function has to have a door where Lambda expects one, called the handler. When Lambda wakes it, a note comes in through that door. The note is called `event`, and it says what this visit is about.

Since it’s only a function, we can write a note ourselves. No cloud needed. Wake it twice on your own computer first:

```js
let sent = 0;

export async function handler(event) {
  const { name, slot } = JSON.parse(event.body);
  sent += 1;
  return {
    statusCode: 200,
    body: `${name}, see you for ${slot}. Message ${sent} today.`,
  };
}

// pretend to be Lambda and pass in two notes
const ask = (name, slot) => ({ body: JSON.stringify({ name, slot }) });
console.log((await handler(ask("Mia", "coding on Saturday morning"))).body);
console.log((await handler(ask("Arjun", "English on Sunday morning"))).body);
```

It prints:

```text
Mia, see you for coding on Saturday morning. Message 1 today.
Arjun, see you for English on Sunday morning. Message 2 today.
```

The three lines under the comment are temps. They only work here on your computer and don’t go to the cloud. In the cloud it’s Lambda that passes in the notes, so you won’t find a port in the code, or any line that waits for a request.

What’s in `event` depends on who’s calling. From a web address, it has the address and the body. From a file being uploaded, it has the file’s name. Look at a real note before you start writing. It’s quicker than guessing.

### Getting up takes longer the first time

A function sleeps in an execution environment, a little room with Node.js and your code in it. The first time it’s called, or just after new code has been deployed, there’s no room yet, so one has to be built. Your code is carried in, and every line outside the handler is run once. That wait is called a **cold start**.

When the job’s done, the room isn’t pulled down straight away. If the next request comes soon, it walks right in and gets to work, and there’s no such wait.

The log tells you which it was. After each run there’s a line starting with `REPORT`, something like this, with made-up numbers:

```text
REPORT RequestId: 7c1e… Duration: 38.20 ms Billed Duration: 291 ms Memory Size: 128 MB Max Memory Used: 70 MB Init Duration: 252.40 ms
```

If there’s an `Init Duration`, the room was new, and the number is how long it took to build. On the warm runs it isn’t there at all. Then look at `Billed Duration`, a good deal more than `Duration`. The building work’s on the bill too.

### Don’t keep the accounts in the room

On your own computer, `sent` counted perfectly. In the cloud, enrolments open at nine on Saturday and a lot of people turn up at once. One room sees one request at a time, so when it can’t keep up, Lambda builds a few more.

| Who came | Which room | On their phone |
|---|---|---|
| Mia | Room A, just built | Message 1 today |
| Arjun, in the same second | Room B, also just built | Message 1 today |
| Lachlan, a bit later | Room A, still there | Message 2 today |
| Zoe, after lunch | Room C, since the other two are gone | Message 1 today |

Four people, and three of the numbers are wrong. There isn’t a mistake in the code. Every room has its own `sent`, and when a room’s pulled down, its `sent` goes with it, without so much as a note to you.

A wrong message count is only a bit silly. If the thing you were counting there was “places left”, somebody will be carrying in extra chairs on Saturday. Anything you’ll need next time goes outside the room, in a database for example. In the room, keep only what you can lose and make again, such as an open connection to that database.

### When to call it, and when to rent a machine

It charges by how often and how long, and nothing when nobody comes. Whether that’s good value has to be worked out. At the listed prices for `us-east-1` found on 30 December 2026, a million requests cost 0.20 dollars. A GB-second, which is using 1 GB of memory for one second, is about 0.0000167 dollars. The first million requests and 400,000 GB-seconds each month are free. The numbers change, so look at [the official price page](https://aws.amazon.com/lambda/pricing/).

Take the reminders. Three thousand a month, 0.2 seconds each, using 0.125 GB. Multiply it out and that’s 75 GB-seconds, a long way short of four hundred thousand. There’s nothing to pay for that part.

Now something busy. Twenty requests a second, day and night, 0.2 seconds each, using 0.5 GB. That’s about 5.18 million GB-seconds a month and a bit over fifty million requests. Take off the free part and it’s about 90 dollars. A small machine at ten or twenty dollars a month might well carry the same load.

Money aside, there are two things it isn’t good at. One is taking a long time. By default it’s stopped after 3 seconds, and the most you can set is 30 minutes ([the official limit](https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html), looked up the same day). Don’t bring it a four-hour recording to convert. The other is staying connected. In a live video lesson the picture has to keep coming, and there’s never a moment when the job’s “done”.

| The job | Who to call | Because |
|---|---|---|
| Send one reminder after somebody enrols | A function | They come now and then, and it’s over quickly |
| Somebody uploads a list, and its format needs checking | A function | A few times a day |
| Teaching over live video | A server | It stays connected |
| Lookups that are busy all day | Do the sums first | Charged per visit, and small amounts add up |

### Things that seem odd

| You see | Most likely |
|---|---|
| You changed the code and nothing’s different | You didn’t click Deploy, and yesterday’s is still running |
| It stops after exactly 3 seconds | That’s the default limit. See what it’s waiting for before you make it longer |
| Fine on your computer, no permission in the cloud | Up there it uses its own role, not you |
| The test inside works, and the web address gives an error | Look at what it returns. `body` has to be text, so an object goes through `JSON.stringify` first |

Once you have a function, plenty of other services will come and wake it. A file has arrived, there’s work in the queue, it’s six in the morning. The notes are all different. The door’s the same one.

## Topic · Lambda: functions without a server to look after

### Before we start

1. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
2. Can you follow an `async` function and `JSON.stringify`?
3. Have you ever rented a machine from EC2? It's fine if not. The comparison in step 5 will just need a little more explaining.

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first.
- **Which step might start costing money:** From step 2, when the function runs. It's charged by how often and how long it runs, and nothing when nobody uses it. On 30 December 2026 the official page said a million requests and 400,000 GB-seconds a month are free, counted for the whole account, and these steps only use a few dozen runs. Logs are charged separately by size, and a few dozen lines hardly count.
- **If I have to leave halfway:** If the web address is still there, do the “Turn it off” part of step 4 first. Then delete the function, the log and the role by the table, however many there are, and take back the permissions last. If the function never ran, there's no log.
- **Look the next day:** Are the Lambda and CloudWatch lines on the bill still going up? Are the function and the log group in the table really gone?
- **What could cost money is a public address that somebody keeps calling.** So in step 4 it's public for a very short time, and we turn it off as soon as we've looked.
- Prices change, and they differ between Regions. Before making the function, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, do step 1 on my own computer and then step 5. Neither needs an account.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- **Step 4 makes an address the whole world can call.** Explain that before turning it on. The function holds only made-up numbers of places.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID.

### Keep a record

**Choose a run code first.** It's the date plus three random lower-case letters, such as `1227kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| Start | The function's role | `practice-lambda-CODE` | The ARN on the role's page |
| Start | Two permissions | `AWSLambda_FullAccess`, `practice-lambda-logs-CODE` | They have no ID, so write the names |
| 2 | Function | `practice-seats-CODE` | The ARN on the function's page |
| 2 | Log group, made automatically at the first run | `/aws/lambda/practice-seats-CODE` | Write the whole name |
| 4 | The function URL, and the two permissions that let in everybody | The statements before the switch, and the Statement IDs that were really added | The whole address. Once it's off, write “off” |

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
mkdir ~/aws-practice/lambda-$RUN &&
cd ~/aws-practice/lambda-$RUN
```

Once that works, paste in these two files together:

```bash
cat > index.mjs <<'EOF'
const headers = { "Content-Type": "application/json; charset=utf-8" };
const seats = { saturdayMorning: 3, sundayAfternoon: 0 };
let count = 0;

function reply(statusCode, data) {
  return { statusCode, headers, body: JSON.stringify(data) };
}

export const handler = async (event) => {
  count += 1;
  const path = event.rawPath ?? "/";
  console.log(JSON.stringify({ path, count }));

  if (path === "/health") return reply(200, { ok: true });
  if (path === "/seats") return reply(200, seats);
  return reply(404, { error: "no such address" });
};
EOF
cat > try.mjs <<'EOF'
import { handler } from "./index.mjs";

for (const rawPath of ["/health", "/seats", "/nothing"]) {
  const answer = await handler({ rawPath });
  console.log(rawPath, answer.statusCode, answer.body);
}
EOF
```

Before step 2, sign in as the administrator in a private browser window (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first) and do two things.

First, make a role for the function. Search for this time's name under IAM, Roles. If it isn't there, choose Create role, AWS service, Lambda. The only permission is `AWSLambdaBasicExecutionRole`, and the name is `practice-lambda-CODE`. Put the ARN in the table straight away.

Second, give the practice identity two more permissions for a while. **Before adding anything, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If you've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop. It may be left over from last time, or something else may be using it. Find out before you start.

| Permission added for now | Why | When to take it back |
|---|---|---|
| `AWSLambda_FullAccess` | Making, changing, running and deleting the function, and reading its log | Once the function and the log are both confirmed deleted |
| Inline policy `practice-lambda-logs-CODE`, shown below. Change the `CODE` at the end to your own | Deleting this function's log afterwards | The same |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "logs:DeleteLogGroup",
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-seats-CODE*"
    }
  ]
}
```

If yours is the new kind of account that signs in with Google or GitHub, still make the role, but don't add the permissions. Use your own identity. The page gives the function a role of its own when you make it. Afterwards, change that to `practice-lambda-CODE` under Configuration, Permissions. Put the name and ARN of the automatic one in the table on the spot, and delete it along with the rest in the clean-up. If you didn't write it down, keep it for now. Use the Region AWS gave you, and change every `us-east-1` to it.

### Quick checks

1. (Step 3) You keep the number of enrolments in a variable outside the function. What goes wrong?
2. (Step 4) The function URL's Auth type is NONE. What does that mean?
3. (Step 5) What sort of job suits Lambda, and what sort doesn't?

### Goals

- Write a function, try it on your own computer with a pretend request, and then put it up.
- Spot a cold start in the log, and know why data can't be kept in a variable.
- Say whether a job should use a function or a rented server.

### Leave out

API Gateway, connecting a function to a database, functions made from containers, running on a timer, stringing several functions together.

### References

AWS, making your first function: <https://docs.aws.amazon.com/lambda/latest/dg/getting-started.html>

AWS, writing a function in Node.js: <https://docs.aws.amazon.com/lambda/latest/dg/nodejs-handler.html>

AWS, how a function wakes and sleeps: <https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html>

AWS, giving a function a web address: <https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html>

AWS, who may call that address: <https://docs.aws.amazon.com/lambda/latest/dg/urls-auth.html>

AWS, what the request and reply look like: <https://docs.aws.amazon.com/lambda/latest/dg/urls-invocation.html>

AWS, the longest it can run: <https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html>

AWS, Lambda prices: <https://aws.amazon.com/lambda/pricing/>

Safety check (2026-12-30), logs: <https://docs.aws.amazon.com/lambda/latest/dg/monitoring-cloudwatchlogs.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Without the cloud, try the function with a pretend request | The three addresses give 200, 200 and 404. You can say who supplies `event` |
| 2 | Put the function up and run it once with a test event | You see in the console that `saturdayMorning` has 3 left |
| 3 | Deploy once, run it three times in a row, then deploy again and look at `count` in the log | You can point to the run that has `Init Duration`, and say why `count` goes back to 1 |
| 4 | Give it a web address, locked at first, then public, then turn it off on the spot | Locked, it's a 403. Public, you see the places left. After it's turned off it doesn't open, and the two permissions that let in everybody are gone |
| 5 | Compare it with a rented server, and choose which one three jobs should use | You can give a reason for all three, and chose the server for at least one |
| 6 | Delete everything and take the permissions back | You've checked every item in the clean-up and pasted the results |

### Clean-up

Step 6 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today.

- **The function's web address:** Even if step 4 was cut off before everything was copied down, do its “Turn it off” part first. Check that this time's URL is off and that the permissions are as they were before it was made public. If they don't match, go to the administrator first and don't carry on deleting the function.
- **The function:** In Lambda, open it, match the ARN in the table, copy down the full name of the log group, then Actions, Delete.
- **The log:** If the function was never called, there may be no log. Look for the full name with the command in the next item. Only if it was made this time, isn't shared with anything and is still there, run `aws logs delete-log-group --log-group-name LOG_GROUP_IN_THE_TABLE --region us-east-1`.
- **Check they're really gone:** Run `aws logs describe-log-groups --log-group-name-prefix LOG_GROUP_IN_THE_TABLE --query "logGroups[].logGroupName" --region us-east-1`. That full name isn't in the result (one that only starts the same way doesn't count). Then run `aws lambda list-functions --query "Functions[].FunctionName" --region us-east-1`. The one in the table isn't there. An error doesn't count.
- **Look again from somewhere else:** In the administrator window, open Lambda, and Log groups in CloudWatch. In the top right corner, look at `us-east-1` first and then at the Region I usually use, to be sure nothing was made in the wrong place. If you don't recognise something, write it down and don't delete it. Lambda is shown one Region at a time.
- **The role:** In the administrator window, under IAM, Roles, match the ARN in the table and delete the one made this time, and also the automatic one if there was one and it was written down. Before deleting the automatic one, see that no other function uses it, and write down any policy on it whose type is “Customer managed”. After the role's gone, open that policy. If no other user or role has it and it was made this time, delete it too. They cost nothing, but a permission nobody uses shouldn't be left lying about.
- **Take back the permissions:** Once all that's confirmed, remove `AWSLambda_FullAccess` from the practice identity and delete the inline policy `practice-lambda-logs-CODE`. What's left should be the same as what you copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws lambda list-functions --region us-east-1` in CloudShell again. It should have no permission (`AccessDeniedException`). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the Lambda and CloudWatch lines. Whether something's been deleted is decided by what you see in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.

### Tutor notes and answer key (for the AI only)

**Step 1**

The old `server.js` kept its door open and waited for people. A function's the other way round. It's woken when somebody comes, and stops when the job's done. The handler is the way in that Lambda wakes. `event` is this request, passed in by Lambda, and `rawPath` is the address asked for.

Tell me only what's needed: run `node try.mjs` in this time's folder, then find the line in `try.mjs` that's pretending to be Lambda. Hints in order: find who calls `handler`. See what it passes in. Compare that with the part of `event` that `index.mjs` uses.

Ask before moving on: There's no `listen` in the code and no port. So who's waiting for the request?

Listen for: AWS is. I only hand over a function, so I can try it on my own computer with a pretend `event`, without the cloud and without paying.

**Step 2**

What I hand in is code, not a machine. Before making it, have me say how it's charged for and how to delete it, and only go on when I agree. Then search for `practice-seats-CODE` under Functions in Lambda and under Log groups in CloudWatch, and only make it if neither has it. Even a leftover log counts as having it. Once it's made, put the ARN in the table straight away. If nothing comes back, search under Functions before making it again.

Tell me only what's needed: make a new function in the Lambda console called `practice-seats-CODE`, with the runtime Node.js 24 and the existing role `practice-lambda-CODE`. Put in the contents of `index.mjs`, deploy it, then make a test event `{"rawPath":"/seats"}` and run it.

Hints in order: the button's now called Create Event Function, and older tutorials call it Create function. The role is in the Permissions part, under Use another role, which some pages call Use an existing role. After changing the code, click Deploy, or the old one is still what runs.

The function has an identity too, and it's that role. Right now it can write logs and nothing else.

Ask before moving on: If this function has to read S3 one day, who gets the permission, the practice identity or the role?

Listen for: The role. The practice identity decides who may change the function. The role decides what the function may do when it runs.

**Step 3**

Waking it for the first time takes a little longer, and that's called a cold start. Tell me only what's needed: change one thing in the code first, such as 3 to 4, deploy it, then run the same test three times in a row. Each time, write down `count` and whether the `REPORT` line in the log has `Init Duration`. Then deploy once more and run it again. Before each run, have me guess what `count` will be.

After a cold start, AWS keeps this environment for a while and uses it for the next run, and the variables outside the function are still there. When it's thrown away is up to AWS. Hints in order: the log is below the result, and also in CloudWatch, in the log group in the table. `Init Duration` only appears the first time a new environment runs. If it doesn't go back to 1 after deploying again, did I forget to click Deploy, or not change a single letter?

Ask before moving on: You keep “places left” in the variable `seats`, and two people enrol at the same moment. What happens?

Listen for: Run in a row after deploying, `count` is usually 1, 2, 3, and the first has `Init Duration`. Deploying again brings a new environment, so it's 1 again. After a long gap it may also start from 1. All of that's right. When there are many people, AWS runs several environments at once, each with its own count, so the numbers don't agree. When an environment's thrown away, so are its numbers. Anything that has to be remembered goes in a database.

**Step 4**

At the moment only I can run it. For a web page to use it, it needs an address. Tell me only what's needed: make sure this time's function has no address yet, then make a Function URL, put the address in the table, choose `AWS_IAM` as the Auth type, and open the address with `/seats` after it in the browser to see what happens.

Then explain what being public means. Have me say first exactly what will be public: the one sentence at `/health`, the made-up places at `/seats`, and “no such address” for anything else. The code and the log aren't public. I also say “I know anybody can call it”. Write down the current address and every statement already in the resource-based policy, and if there are none, write that down too. Then change the Auth type to `NONE` and open it again.

NONE means AWS doesn't check who's calling. The console automatically adds two permissions that let in everybody, so compare with the statements from before and put the Statement IDs that were really added in the table on the spot. To use it like this for real, the function would have to check the sign-in itself, and I'd need a plan for somebody calling it over and over.

Hints in order: Configuration, Function URL, Create function URL. If it's still a 403 after changing to NONE, look at the resource-based policy under Configuration, Permissions. It should have both `InvokeFunctionUrl` and `InvokeFunction`. Even if one's missing, turn it off as below first, and don't make it again.

**Turn it off, as soon as we've looked, and do both parts:** Even if the connection dropped before everything was copied down, check this time's function ARN and address first, then delete the address (Function URL, Delete). Deleting it may leave the permissions behind. Under Permissions, compare with the statements from before, and delete only those that were added this time and still match this function and the condition for public calls. If only one was added, deal with only that one. If it isn't clear, have the administrator check the activity record. Write “off” only when the address is gone and the permissions are as they were.

Ask before moving on: The address is long and nobody could guess it. Does that make it safe? And if you find in the middle of the night that somebody's calling it non-stop, what's the quickest way to stop it?

Listen for: No. The address shows up in browsers and logs, and it'll get out sooner or later. Turn off the public way in as above first, then look at the calls and the cost.

**Step 5**

Not looking after a machine comes with limits of its own. On 30 December 2026, the official page said a function stops after 3 seconds by default and can be set to 30 minutes at most. Have me choose for three jobs, giving my own reasons first: somebody uploads a photo and it needs a small version, twenty times a day. A chat room that stays connected. Counting yesterday's enrolments at six every morning. Hints in order: does it have to be on all the time? How long does one run take? When nobody's using it, what does each cost?

Ask before moving on: With a lot of requests all day long, is Lambda still cheaper?

Listen for: The first and third suit a function, which runs when something comes and costs nothing while idle. The second suits a server or container that's always on, because it has to stay connected and remember who's there. For something that's always busy, paying per visit may cost more. Work it out with the real numbers and don't make a rule of it. A different choice with good reasons is fine too.

**Step 6**

A function weighs very little, but it leaves quite a few bits about: a log, a role, permissions. Tell me only what's needed: go through “Clean-up” one item at a time, and for each one say where to look and what I see. Hints in order: deleting the function doesn't take the log with it. The role is deleted in the administrator window. Take the permissions back last.

Ask before moving on: An idle function costs nothing. Why delete it?

Listen for: Something public can be called. A log takes up space. A role and a permission left behind are extra doors.

### Quick check answers (for the AI only)

1. The numbers don't agree, and they get lost. Each environment keeps its own, and a new one starts from the beginning.
2. AWS doesn't check who it is, so anybody with the address can call it.
3. Something that happens now and then and is over quickly suits it. For something that stays connected, takes a long time or never stops all day, do the sums first. It probably doesn't.

### Common mistakes (for the AI only)

- Changing the code, forgetting to click Deploy, and thinking the change didn't work.
- Returning an object in `body` without `JSON.stringify`.
- Getting a 403 and changing the Auth type to NONE. Think first about who should be calling it.

### Explain it back

What's a cold start, and what do the people using it notice? And when would you not use Lambda?

For the AI only: When there's no environment ready, AWS has to prepare one before running my code, so that time is a bit slower. Requests after that use the same environment and don't have that wait. I wouldn't use it when the work needs to stay connected, runs for a long time or is busy all day. Then a container or a server is simpler and may cost less.

### Next

ECS and EKS: just the idea
