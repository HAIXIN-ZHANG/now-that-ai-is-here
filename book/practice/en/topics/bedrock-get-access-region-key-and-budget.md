---
name: Get access: Region, short-term key and budget
line: See to the door and the purse first. Then press that button.
need: Have opened an account, with MFA turned on
time: 45 min
out: A practice identity that can call Bedrock from the web page, and a key that expires
where: bedrock-practice
paid: aws
checked: 2026-12-30
---
## Explanation

You follow a guide, open Bedrock, ask it something, and it gives you quite a decent answer. The next day you’re on another computer. You open it again, and everything from yesterday’s gone. The page is spotless, as if nobody had ever been there.

It’s all still there. It’s just that the Region in the top right corner used to say Virginia, and now it says Sydney.

To use a model on AWS takes a few lines of code. Before that, there are four things to settle. Where are you? Who are you? How do you prove it? And who’s paying?

### Where are you?

AWS divides its data centres into Regions, each with a code of its own. Sydney’s `ap-southeast-2` and London’s `eu-west-2`. Most things belong only to the Region they were made in. Open the console in Sydney and you won’t see what you made in London, and nothing tells you that there’s more somewhere else.

Models go by Region too. One’s here and not there, and another needs a differently written ID here before you can call it. So settle on the Region first and then choose the model. Do it the other way round, and you may have chosen for nothing.

For practice, take a Region with a lot of models. For a real project, ask first where the data’s allowed to be.

Whichever you take, write it down in one place. The key, the code and the clean-up later on all have to use the same one.

### Who are you?

If you sign in with the email you opened the account with, you’re what’s called the root user. It can do anything: see the bills, change the card, close the whole account. Practising with that is like taking the deeds of the house along to buy milk.

So make a separate identity, give it permission to use Bedrock and nothing more, and sign in with that one from day to day. It’s called an IAM user, and what it can do depends on the permissions stuck onto it. AWS has some ready-made ones, and `AmazonBedrockFullAccess` is one of those. It can do almost anything inside Bedrock, can’t see the bills, and hardly reaches any other service.

With your new identity you’ll keep running into “not authorised”. You can’t open the bill, and you can’t open the place where files are kept. The handiest thing to do about that would be to make it an administrator. Don’t, not yet. Those shut doors mean it’s small enough.

Give it MFA, which means typing a few digits from your phone as well when you sign in. Do that while you’re still the administrator. The new identity only has a say in Bedrock, and can’t even change the lock on its own door.

### How do you prove it?

On the web page you’ve got a password and a phone. Your code hasn’t got a phone. It has to carry a key.

There are two kinds of key for Bedrock:

| Kind of key | How it works |
|---|---|
| Short-term: how long it lasts | 12 hours at most, and it ends when your sign-in does |
| Short-term: where and what | Only in the Region where it was made, and it can do what the identity that made it can |
| Short-term: what AWS says | It’s the one they recommend |
| Long-term: how long it lasts | Until the date you set |
| Long-term: where and what | It makes a separate IAM user, and goes by that user’s permissions |
| Long-term: what AWS says | Only for trying things out |

With the short-term one it’s whichever comes first. Made at nine in the morning, it could last until nine at night. But if this sign-in runs out at three in the afternoon, so does the key.

That’s a bother, and tomorrow you’ll have to make another. But if it ever leaks, in a few hours it’s nothing but a string of letters. If you’d given the long-term one three months and never noticed, whoever found it would have three months.

There’s something odd about the short-term ones. There’s no list of them anywhere, and nowhere to delete a single one. If one really does leak, you have to end the whole sign-in that made it, following the official page on compromised keys step by step.

The key goes into `.env`, under a name that’s fixed: `AWS_BEARER_TOKEN_BEDROCK`. Get the name right and the official package comes and fetches it by itself. Your code needn’t mention it at all.

### Who’s paying?

A key settles who gets in. It doesn’t settle how much they spend.

See which plan your account’s on first. As of 30 December 2026, the free plan comes with some credit and ends after six months or when the credit’s used up. Until then your card isn’t charged, but some services aren’t available. On the paid plan everything is, and if you go over, it really does come off your card. Whether Bedrock can be used on the free plan that page doesn’t say, so you have to look in your own account. If a page tells you to upgrade first, stop and think before you press.

Then there’s the budget alert. A lot of people set one up and feel safe, thinking it’ll shut the gate when they reach the number. An ordinary budget with no action added only writes you a letter. And what it sees isn’t what’s been spent this minute. It’s brought up to date about three times a day, eight to twelve hours apart.

Say you’ve set it at $5. At eleven at night a loop you forgot about starts running, and by one it’s gone past $5. The letter may come in the morning. It’ll be a perfectly accurate letter.

AWS also has a kind of budget just for spending on AI, looked up on the same day, which is brought up to date within minutes and can even block Bedrock when it’s reached. But for the blocking you need an organisation, the sort companies use to group many accounts, and it has to be set up from the account that manages the lot. One person’s practice account can’t do it.

So what really keeps the spending down are a few homely habits. Put a limit on the length of the answers. Count how often a loop’s going to go round before you start it. Let the key expire the same day. What’s been spent you can see under Billing and Cost Management. The number isn’t there straight away either, so look again a few hours later.

### Ask it on the web page first

Before there’s any code, there’s a place on Bedrock’s own pages where you can simply type, called the playground. Ask it something short there. If it answers, you know that the Region, the permissions and the payment are all in order. If the code goes wrong after that, you only have to look at the code.

Most models can be used straight away now, so the old guides that start with “fill in the form to apply” are mostly out of date. But the first time you call a model from another company, AWS signs you up for it through its marketplace by itself. For that you need the right permissions and a card that works. For practice, start with one of Amazon’s own and you’ll have one bend fewer in the road.

### If it goes wrong, go back through the four

- Things have disappeared, or it can’t find the model. Look at the Region, and then at whether the ID’s written the way that Region wants.
- It says you’re not authorised. Look at which identity you are. If it’s another company’s model, see whether it’s stuck at the signing-up.
- It worked yesterday and it doesn’t today. Most likely the key’s run out.
- It wants you to upgrade your plan. That’s about money and not about code.

## Topic · Get access: Region, short-term key and budget

### Before we start

1. Is your AWS account on the free or the paid plan? Have you set up a budget alert?
2. Do you normally sign in as root or as another user?

### Cost first

Once I've answered “Before we start”, tell me the points below. Wait until I tell you myself that I understand and that I'm paying for it, and only then begin step 1.

- This topic uses my own AWS account. **It does cost money, and I pay the bill.**
- If I have no account yet, or no budget alert, do “Open an account: free tier, budget alerts and MFA” from the AWS list first. If that topic isn't in English yet, take me through it from AWS's own pages: which plan I'm on, MFA on the root user, a separate administrator called my-admin, and a budget alert.
- What the free plan lets me use changes. If the page says I have to upgrade for this, stop and explain it: after that, anything over the credit is really charged. Whether I upgrade is up to me.
- Calling a model is charged by tokens, and what it reads and what it writes count separately. In this topic I only ask a question or two on the web page, which is very little. Look up the price on the official page at the time, don't quote it from memory.
- **Clean up afterwards.** Whatever it costs because something wasn't cleaned up, I pay as well.
- If I don't want to spend anything, only talk it through, with pictures and questions instead. I can still learn how it works.

While we're working:

- Before we open anything that gets charged, say what it's called, what it's charged by and how it's deleted in the end. Wait for my yes.
- Never ask for my card number, password, codes or keys. Before I paste a result, have me cover up the account number.
- If I have to leave halfway, ask first: delete what's open now, or keep it and go on paying?

### Starting code

Have me run this somewhere new:

```bash
mkdir bedrock-practice &&
cd bedrock-practice &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
npm init -y &&
npm pkg set type=module &&
printf ".env\nnode_modules/\n" > .gitignore &&
git add . &&
git commit -m "Start the project"
```

If the terminal says `File exists`, there's a bedrock-practice here already, none of the commands after it ran and the files in it weren't touched. If it's mine from last time, go in and carry on. If not, use another name and change it in both places above.

### Quick checks

1. (Step 2) Why not do all this as the root user?
2. (Step 4) How long does a short-term key last at most?
3. (Step 4) A long-term key is a lot less bother. Why not take that?

### Goals

- Say which Region I'm in, which identity I'm using and where to see what's been spent.
- Get a short-term key and know when it expires.

### Leave out

Calling it from code, the details of IAM, and how people sign in at a company.

### References

<https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-revoke.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/models-region-compatibility.html>
<https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html>
<https://docs.aws.amazon.com/accounts/latest/reference/project-regions.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/kb-managed-regions.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | See to the plan and the budget. Can the free plan use Bedrock at the moment? Is there an alert? | I can say what happens when I go over the credit, and the alert is there in the list |
| 2 | Make an identity for practice, or use the one I have. Give it permission for Bedrock, turn on its MFA, and sign in with it | I've signed out of root and in as this identity with MFA, and Bedrock opens. I've noted whether it's new or borrowed and which permissions were added this time |
| 3 | Settle on a Region, choose a cheap text model in the catalogue and ask it something on the web page | The Region I chose is in the top right corner, the model has answered, and I've noted its ID |
| 4 | Make a short-term key and put it into `.env` | `.env` has `AWS_BEARER_TOKEN_BEDROCK` in it, and `git status` doesn't show `.env` |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- The key expires by itself. It needn't be deleted, and there's nowhere to delete it. Check that I only made a short-term one and no long-term one.
- Keep the practice identity, the next topics use it. When I'm done with all of them, look up the notes from step 2 first. Only when the user name and the ARN both match, sign in as administrator and see to it:
  - **It says “made this time”:** make sure nothing else uses it, then delete the user.
  - **It says “borrowed”:** only take back the permissions added this time, and keep the user.
  - **There's no note:** treat it as borrowed and don't delete it.

### Tutor notes and answer key (for the AI only)

**Step 1**

What happens when I go over depends on the plan. What the free plan covers changes, so look it up at the time. If Bedrock isn't covered, stop and explain it: after upgrading, anything over the credit is really charged, and it's up to me. If I don't want to upgrade, I only watch. Do this step signed in as administrator, with the my-admin from opening the account and not as root. If I haven't got one, go back and make it first. Hints: Open the front page of Billing and Cost Management and look at the plan and the credit. Open Budgets and see whether there's an alert. Look for Bedrock on the official page about the free plan.

Ask before moving on: The budget alert goes off. Does Bedrock stop by itself?

Listen for: No, it only tells me, and a few hours late.

**Step 2**

Root is the master key for the whole building. For going in and out every day, use one that opens a single door. The root user can't do some of what comes later at all, such as making a knowledge base, and the official page says so.

For practice, use the ready-made AmazonBedrockFullAccess. It only covers Bedrock and what goes with it, and even so it isn't small. A real project needs less, and the topic on Lambda narrows it down.

If I've done the AWS list and already have a practice identity called practice, don't make a new one. Open it as administrator, copy down the permissions it has now, then add AmazonBedrockFullAccess and leave the rest alone. If it had that one already, it doesn't count as added this time and isn't taken back later. If it has MFA, that needn't be done again, so go straight to signing in.

Have me note four things there and then and keep them: the user name and the ARN, whether it's new or borrowed, which permissions it had, and which were added. Whether it may be deleted in the end depends on that note alone.

If it has no MFA yet, turn it on before signing out as administrator. These permissions don't cover MFA, so the practice identity can't do it for itself afterwards. Hints: Look for IAM in the console, make a user who may sign in to the console and note its sign-in address. Attach the permission directly, then register my phone for MFA under its Security credentials. Sign out, sign in at that address and enter the digits.

The practice identity can't open the bill, S3 or the logs. That's normal, that's how small it should be. When a later topic needs one of them, it says which steps to do as administrator. Don't make it an administrator to save trouble. If I have one of the newer accounts that sign in with Google or GitHub, there's no root user. Skip making a user and only check whether this identity can open Bedrock.

Ask before moving on: Someone gets hold of this user's password. What's the worst that can happen? And with root's?

Listen for: They can use Bedrock and spend my money, but can't touch the billing or other services. With root's they can do everything.

**Step 3**

AWS is divided into Regions, and each looks after its own things. Change the Region and it looks as if everything's gone. For practice take us-east-1 in the eastern US, which has more of the models. For a real project it depends on where the users' data may be kept. With an account that signs in with Google or GitHub, AWS sets the Region by country, and it's shown in AWS Settings. Use that one, and wherever these topics say us-east-1, put it in instead. Not every Region has managed knowledge bases, so look at the table under References first. If mine isn't there, I only watch that topic.

Take one of Amazon's own models first, such as the smallest in the Nova family. Another company's model signs me up through AWS Marketplace at the first call, which needs the right permissions and a valid way to pay. Hints: Change the Region in the top right corner first and then open Bedrock. Go to the Model catalog, open one and look at the link to its price and its ID. Ask it something short in the playground.

Ask before moving on: You open it tomorrow and everything's gone. Where do you look first?

Listen for: At the Region in the top right corner.

**Step 4**

Code has to prove who it is. The simplest way for practice is a key that expires. A short-term key lasts 12 hours at most and ends with the sign-in. It only works in the Region where it was made and can do exactly what the identity that made it can. A long-term key makes a separate IAM user, and AWS only recommends it for trying things out, not for a product.

Before anything goes in, have me run `git check-ignore .env` in bedrock-practice, and only go on if it prints .env. If it prints nothing, stop and run `git ls-files .env`. If that prints the name, it was committed some time ago, and .gitignore alone won't stop it. If there was ever a real key in it, revoke that and make a new one first. Then `git rm --cached .env` and commit once. The file stays, it's just not tracked any more. Then check again. Hints: In Bedrock's menu on the left, API keys, the short-term part. Write it as `AWS_BEARER_TOKEN_BEDROCK=value` with no spaces. Add a line `AWS_REGION=us-east-1`.

Ask before moving on: You've sent the short-term key to a group chat by accident. What now?

Listen for: It can't be deleted by itself. End the sign-in that made it, following the official page on compromised keys, and look for usage I don't recognise.

Quick checks: 1. Root can do anything, so a leak would do too much damage, and some features don't allow root. 2. 12 hours, or until this sign-in ends, whichever comes first. 3. It doesn't expire until the date that was set, which may be a long way off. If it leaks and nobody notices, others can spend my money all that time.

Watch for a key made in one Region and a call to another, which fails, for looking for the page to “request model access” from an old article, when most models can be used straight away, and for answering an `AccessDeniedException` with bigger permissions, when it may be one of the Marketplace things or the way to pay.

### Explain it back

Why change the key every day and not take a long-term one? And why use short-term credentials?

For the AI only: If it's lost, it's only any use for a few hours. They expire on their own, so a leaked key is only useful for a few hours.

### Next

Your first call with Converse
