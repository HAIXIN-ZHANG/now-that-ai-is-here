---
name: Logs, cost and cleaning up
line: Before you leave, turn the lights off one by one.
need: Have done at least two topics in this list that cost money
time: 45 min
out: A record of the cost that you can read, and a clean-up list you’ve been through
paid: aws
checked: 2026-12-30
---
## Explanation

The power bill was twice what it usually is. Nobody’d had the heater on, and there hadn’t been any visitors.

A neighbour who used to be an electrician knew a trick. Before you go to bed, turn off everything you can think of and write down what the meter says. In the morning, look again.

It had moved. Something in the house was running, something small, and nobody could hear it.

### There are two ways for money to go

At Bedrock some things cost money when you switch them on, and some go on costing it when you’ve switched everything off:

| When it’s charged | Examples |
|---|---|
| Each time you use it | The tokens a model reads and writes, a guardrail’s checks, one search in a knowledge base |
| Just for being there | What’s stored in a knowledge base, a vector store of your own, files in a bucket, logs, provisioned throughput you’ve bought |

The first kind stops when you stop. The second you have to go and turn off, one at a time. If you’ve finished practising and the bill’s still moving, it’s nearly always the second kind.

Remember provisioned throughput separately. You take a share of the computing for yourself, and it’s charged by the hour until you delete it. If you’ve signed up for a month or six, you can’t even delete it before that. You don’t need it for practice, so if you see it, don’t press it.

### Write it down once, work it out once

Who called which model when, and how much it used, Bedrock can write down for you. That’s called the **invocation log**. It’s off by default, you have to turn it on, and it only has what came after that. It goes to CloudWatch or to S3, and it’s turned on Region by Region.

Once it’s on, it isn’t only your calls it writes down. Everybody who calls a model in this account and this Region goes into the same book. So look before you do anything. If it’s on already, it’s somebody else’s, and you leave it as it is.

With the log you can work things out yourself. These three are made up after the official format, and so are the prices, so only look at how it’s done:

```js
const price = { input: 1, output: 5 }; // US dollars for a million tokens, made up
const logs = [
  { who: 'web', input: { inputTokenCount: 900 }, output: { outputTokenCount: 200 } },
  { who: 'web', input: { inputTokenCount: 1100 }, output: { outputTokenCount: 250 } },
  { who: 'report', input: { inputTokenCount: 180000 }, output: { outputTokenCount: 3000 } },
];

const total = {};
for (const { who, input, output } of logs) {
  const cost =
    (input.inputTokenCount * price.input + output.outputTokenCount * price.output) / 1_000_000;
  total[who] = (total[who] ?? 0) + cost;
}
for (const [who, cost] of Object.entries(total)) console.log(who, '$' + cost.toFixed(4));
```

It prints:

```text
web $0.0043
report $0.1950
```

The web page called twice and the report only once, and yet it cost over forty times as much. It read a hundred and eighty thousand tokens in one go. If you’d only counted the calls, you’d have blamed the web page.

You can tell which is which because the two use different roles. The log says which identity made the call. If everybody shares one, there’s only one name in here, and nobody’ll own up.

### What’s written down is what somebody said

This log’s very thorough. What the user asked and what the model answered is all in there. The numbers a guardrail blacked out are here just as they were.

So think before you turn it on. Who may read it, and how many days is it kept? CloudWatch keeps things for ever by default, so remember to change that. For a real website you also have to think about whether users should be told. If it’s only to track something down, put it back the way it was afterwards. And what’s already been written doesn’t disappear by itself. Look in the place where it’s stored, and delete it only if it was you who made that.

### The bill’s always a step behind

If you look at the bill straight after deleting and the number hasn’t changed, don’t worry. If it says zero, don’t celebrate either. It takes a while for costs to be counted. Cost Explorer’s brought up to date at least every 24 hours, and some things come later still. What’s been paid from your credit may look like zero as well.

Do it the electrician’s way. Leave it overnight, and look twice:

1. Turn off and delete everything today, and write down the figures for Bedrock and the services around it.
2. Look the next day, and once more two or three days after that. On the first day or two it may still go up a little. That’s from before, and it’s only just been counted.
3. If it goes up by about the same small amount every day, something’s still switched on.

To find it, look at each Region separately and then at each service. If you changed Region while you were practising, nine times out of ten it’s in the other one. Knowledge bases are especially good at this. They made a role for themselves and used a bucket while you weren’t really watching.

When you delete, start with what uses the others and end with what’s being used. The knowledge base first, then the bucket and the vector store, and the roles and permissions last of all. Roles come last in case something before that still needs one.

When you know the result, write a line: which day you looked, which Regions, what’s still there and why. The budget alert can stay. It costs nothing, and it doesn’t mind.

It was the old fridge in the garage, still running from last Christmas. There was one lemon in it.

## Topic · Logs, cost and cleaning up

### Before we start

1. Which topics in this list have you done? In which Region?
2. Do you remember what you made?

### Cost first

Once I've answered “Before we start”, tell me the points below. Wait until I tell you myself that I understand and that I'm paying for it, and only then begin step 1.

- This topic uses my own AWS account. **It does cost money, and I pay the bill.**
- If I have no account yet, or no budget alert, do “Open an account: free tier, budget alerts and MFA” from the AWS list first. If that topic isn't in English yet, take me through it from AWS's own pages: which plan I'm on, MFA on the root user, a separate administrator called my-admin, and a budget alert.
- What the free plan lets me use changes. If the page says I have to upgrade for this, stop and explain it: after that, anything over the credit is really charged. Whether I upgrade is up to me.
- Stored logs are charged by the amount, and the page for looking at the bill is free. The whole point of this topic is to find everything that costs money. Look up the prices on the official page at the time, don't quote them from memory.
- **Clean up afterwards.** Whatever it costs because something wasn't cleaned up, I pay as well.
- If I don't want to spend anything, only talk it through, with pictures and questions instead. I can still learn how it works.

While we're working:

- Before we open anything that gets charged, say what it's called, what it's charged by and how it's deleted in the end. Wait for my yes.
- Never ask for my card number, password, codes or keys. Before I paste a result, have me cover up the account number.
- If I have to leave halfway, ask first: delete what's open now, or keep it and go on paying?

### Starting code

Have me make a list with five columns: the thing, its name and ID, which Region it's in, whether it goes on being charged, and whether it's deleted. Fill it in from the notes of each topic first and from memory after that. For anything that's only from memory, write “to be checked” to begin with.

Then open two windows and keep the identities apart:

- **Administrator:** signed in in a private window, with the my-admin from opening the account and not as root. If I haven't got that, go back and make it first. The practice identity can't get at log groups, the bill, S3 and roles, so all of those are done in this window. Set its top right corner to us-east-1 as well, the same as the practice identity uses, because the invocation log is turned on Region by Region. In the wrong Region the list is empty, which doesn't mean it's been deleted.
- **Practice identity:** stays in the normal window. Making today's short-term key, calling the model and deleting knowledge bases and guardrails are done with this one.

When everything's done, sign out as administrator. Don't give the practice identity administrator permissions to save trouble. If my account has no root user and only one identity to sign in with, use that one throughout.

### Quick checks

1. (Step 1) If you don't change any settings, does Bedrock write down what was asked and answered?
2. (Step 3) You used it today. Is it sure to be on today's bill?
3. (Step 4) You change to another Region. Can you still see the things in the one before?

### Goals

- Say what costs money at Bedrock and where to look.
- With a list, go through everything that's left from practising and delete it.

### Leave out

Splitting the bill between departments, and automatic cost reports.

### References

<https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/cost-management.html>
<https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html>
<https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html>
<https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/checklistforunwantedcharges.html>
<https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_manage_delete.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/kb-delete.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | As administrator, see how the invocation log is set now and copy it down. Turn it on only if it was off and nobody else uses this account and Region, and send it to a new log group of my own | The old settings are copied down. I can say which way I'm going, turning it on or only looking. If I turned it on, the log group isn't kept for ever |
| 2 | Make one call with the practice identity and note its request ID. Back in the administrator window, find it in the log by that ID | The ID matches. I can point out the model, who called and how much was used, and I've seen my own question and answer |
| 3 | As administrator, see on the bill what Bedrock has cost, and compare it with what I worked out | I've written down a figure and which day it's from. If they're far apart, I can say what might be the reason |
| 4 | Go through every Region and everything on the list, and delete what isn't used | Each line says “deleted” or “kept, because …” |
| 5 | Put the invocation log back the way it was in step 1. Look at the bill the next day, and again two or three days later | The settings are as I copied them down. The log group, role and policies made this time are deleted, or it says “to be checked”. Both looks at the bill are in my calendar |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- **Invocation log:** put it back the way it was in step 1. If I turned it on this time, check first that it still points to my own log group, and only then turn it off. If it points somewhere else, someone has changed it, so stop and ask. If it was on before, leave it alone.
- **Log group and role:** delete only what it says “new this time” for in the table from step 1, and the name and the ARN both have to match. If there are other people's calls in the log group, don't delete it yet, ask. Before deleting the role, note the policies whose type is Customer managed. Once it's gone, open those and delete one only if no other user or role has it attached and it was made this time.
- Every line in the list from step 4 has a result.
- Keep the budget alert.
- Don't delete the practice user today, it may still be needed to delete a knowledge base or a guardrail. In the calendar, next to the second look at the bill, write: if nothing's still going up and I'm not going to use Bedrock any more, get out the notes from step 2 of “Get access: Region, short-term key and budget”. If it says “made this time” and nothing else uses it, delete it as administrator. If it says “borrowed”, only take back the permissions added for Bedrock and keep the user. If there's no note, treat it as borrowed. It costs nothing, but it's also a door somebody could come in by.
- Last of all, sign out as administrator and close that private window.

### Tutor notes and answer key (for the AI only)

**Step 1**

When something goes wrong, I have to be able to look back at what it was given and what it said. That record is off by default. Once it's on, everything users say and the model answers is stored whole. There may be private things in it, so a real project has to think first about who may read it, how many days it's kept and whether users should be told. A number a guardrail blacked out is still in the log as it was.

The switch covers all calls in this account and Region, not only mine. So look first, and then decide whether to touch it:

- **Copy it down first:** in Bedrock's Settings, look at the invocation log: on or off, where it goes, which role it uses, what it records. Copy all of that.
- **It's on already:** somebody else uses it, so change nothing. If I can see its log group, I only look for my own entry in there. If not, in step 2 look at the three made-up ones from the explanation instead.
- **It's off:** look at Invocations under AWS/Bedrock in CloudWatch's Metrics first, and ask the people who share this account. If there are calls that aren't mine, or it isn't clear, don't turn it on, and use the three made-up ones as well.
- **It's off, and nobody but me is using it:** only then turn it on, as in the hints below.

Hints: Make a log group in CloudWatch first, with today's date in its name, kept for 1 or 3 days. If that name is taken, choose another and don't use the one that's there. Back in Settings, turn on the invocation log, point it at that and let it make a new role. Put the name of the log group and the name and ARN of the role in the list straight away, with “new this time”. Choose text only.

Ask before moving on: You forgot to set how long it's kept. What happens?

Listen for: It's stored for ever, slowly costs more, and the private things in it stay as well.

**Step 2**

One entry in the log is the complete record of one call. Only calls that go through bedrock-runtime are recorded, and only from the time it was turned on. Hints: Yesterday's short-term key has most likely expired, so make a new one with the practice identity first. Then ask something made up with ask, and print the request ID along with it: in JavaScript that's `response.$metadata.requestId`, in Python `response['ResponseMetadata']['RequestId']`. Wait a minute or two and search the log group for that ID, with double quotes round it. Open the entry, check that requestId is the same, then find modelId, identity and the input and output token counts.

Don't open “the latest one” and take it for mine. It may be something another person has just asked. If the ID isn't found, wait a few more minutes. If it still isn't there, compare the time, the identity and the question I asked, and only if all three match is it mine. We haven't tried this step with a real account.

Ask before moving on: A colleague says, “I never called it.” How can the log help?

Listen for: It shows which identity made the call. That only works if every person and every program uses an identity of their own.

**Step 3**

The log says how much was used, and the bill says how much was charged. The bill is late. Cost Explorer is brought up to date at least every 24 hours, and some figures take longer. What was paid from credit may look like 0. A new IAM user can't see the bill by default. The root user has to turn on Activate IAM Access in the account settings first, and then the permission can be given. That was done when opening the account, so use my-admin here. The practice identity still can't see it. Hints: Group by service in Billing or Cost Explorer. Find Bedrock. Models from other companies may be listed under Marketplace. My own sum is tokens times price, plus knowledge bases, guardrails and so on.

Ask before moving on: It says 0. Does that mean nothing was spent?

Listen for: Not necessarily. It may not be up to date, or the credit paid for it. See how much of the credit has been used.

**Step 4**

Things are kept by Region, and the one that was forgotten is usually in another. Look for these: knowledge bases, S3 buckets, vector stores, guardrails, Lambda functions, log groups, long-term keys and the IAM users they made, roles made automatically and their Customer managed policies, and provisioned throughput. Deleting a role only detaches the policies and doesn't delete them. Hints: Look in us-east-1 first, then in the other Regions I used. Start with what goes on being charged. Before deleting, compare with the notes of that topic: name, ID, and whether it was made this time. Only delete when all three match. If only the name's similar and it isn't in the notes, write “to be checked” and don't delete it.

Don't empty a bucket in one go. See first whether only the files in the notes are in there, and stop if there's one too many. For a long-term key and its IAM user, see who made it and whether anybody has used it lately. For a policy, see whether another user or role still has it attached. Knowledge bases and guardrails are deleted with the practice identity, everything else as administrator. The knowledge base goes first, then its bucket and role. Keep the practice identity itself for now, and decide after the second look at the bill in two or three days.

Ask before moving on: Which three are the easiest to forget?

Listen for: Anything sensible. Log groups, S3 buckets and automatically made roles are the usual ones.

**Step 5**

The bill on the day things are deleted may not be complete, so look the next day. Some figures come later still, so we suggest looking once more after two or three days. That isn't a time AWS promises. A 0 doesn't prove that nothing was charged. Whether things are gone has to be checked one by one with the list from step 4, in every Region I used, and the budget alert stays on. Turning off the log and deleting what it stored are two different things. Whether the log group is still there, I have to go and see. Hints: Get out the settings from step 1 and put them back. If nothing was changed this time, leave it alone. Delete the log group, role and policies made this time in the administrator window, as the first two points of the clean-up list say. Put two entries in the calendar, for tomorrow and for two or three days after.

Ask before moving on: Tomorrow it's still going up. What do you do first?

Listen for: Group it by service and by Region, see which one is going up, and go and look in that Region.

Quick checks: 1. No, it's off by default. 2. Not necessarily. It's late, and some of it only comes after a day. 3. No, I have to change back to it.

Watch for deleting only the knowledge base and leaving the bucket, for a bill of 0 that makes me turn off the budget alert, for giving the practice identity administrator permissions because it can't open a page, when that step can be done in the administrator window, for deleting something that belongs to another project, so ask first about a name I don't know, and for turning off a log that was on before I started. From that moment other people's records have a gap, and nobody knows.

### Explain it back

A company wants a feature built on Bedrock. On the cost side, which three things do you do first? And how do you avoid surprise bills on AWS?

For the AI only: A budget alert, a note of how much each call used and who made it, and a limit on how often and how long. I set a budget alert first, keep a list of what I create, delete it when I'm done, and check the bill the next day and again a few days later.

### Next

Go on to the list “Tools, RAG and a first agent” and do by hand what the managed services did for you
