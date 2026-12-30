---
name: Put it online with Lambda and a role
line: The safest key is one that doesn’t exist.
need: Have made a first call with Converse
time: 55 min
out: A small function that runs in the cloud with no key stored anywhere
paid: aws
checked: 2026-12-30
---
## Explanation

You’re visiting a friend at work, in one of those towers in the city. The person at reception asks your name, peels off a sticker, and you put it on your chest. It has today’s date on it, and “Level 12”.

If you pop down for a coffee, it’ll get you back up. Tomorrow it’s only a sticker.

And if you lose it in the lift, nobody’s going to lie awake over it.

### Why not take the key along to the cloud?

On your own computer you need a key to call a model, and it’s in an environment variable. Lambda has a place for environment variables as well. You could fill it in just the same, and it’d run.

The trouble comes later. A key’s a string of letters, and whoever has it can use it. It doesn’t look at faces. Any colleague who can open this function’s settings can see it. It’ll be in screenshots. If something goes wrong and the program prints all its environment variables, it’ll be in the logs. And if you change it, you have to change it everywhere it’s been copied to.

Besides, the one you’ve been practising with is short-term. When its time’s up, the function goes quiet along with it.

But the function runs inside AWS, and the Bedrock it’s looking for is inside AWS too. They’re in the same building. Why have a key cut outside?

### Where the sticker comes from

Every function gets an **execution role** when it’s made. A role has no password and no long-term key. As soon as the function runs, AWS goes by that role and gives it temporary credentials, and changes them for new ones when they run out.

There’s nothing to write for that in the code. The official package goes and looks, and uses what it finds:

```js not-run
const client = new BedrockRuntimeClient({ region: process.env.AWS_REGION });
```

A role carries two sheets of paper, and it’s worth not mixing them up:

- **Who may use this role.** That’s the trust policy, and here it says the Lambda service.
- **What you can do with it.** That’s the permissions policy, and to begin with it only says writing logs.

Add this to the second one and it can call a model, and only that one:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "bedrock:InvokeModel",
      "Resource": "arn:aws:bedrock:eu-west-2::foundation-model/THE-MODEL-ID"
    }
  ]
}
```

Level 12, and not the whole building. If somebody finds a hole in this code one day, all they can do is ask this one model a question.

### When you’re turned away, read it to the end

If a permission’s missing, the error’s long and ugly, and a lot of people see `AccessDenied` and go off to search the internet. In fact the whole answer’s in there. It goes something like this:

```text
User: arn:aws:sts::…:assumed-role/homework-helper-role/homework-helper
is not authorized to perform: bedrock:InvokeModel
on resource: arn:aws:bedrock:eu-west-2::foundation-model/…
```

Three lines and three things: who, wants to do what, to what. Look at the first line first. If that isn’t your function’s role, then whatever permissions you add, you’re adding them in the wrong place. Then take the third line and compare it with the `Resource` in the permission, letter by letter.

There are two ways of not matching that come up all the time:

- **The model’s ID has `us.`, `eu.` or `global.` in front.** That’s a cross-Region call, and the request may go to any of several Regions. The permission has to name this inference profile, and also the model in every Region it may go to. If you write only one, you’ll be turned away.
- **You’ve changed to streaming, so it comes a bit at a time.** Then the action has another name, `bedrock:InvokeModelWithResponseStream`, and has to be added separately.

Don’t write `*` for the `Resource` to save time. That turns the sticker into one for the whole building.

### It waits, and you pay

A model needs several seconds for a longer answer. Lambda stops after 3 by default, so what works at home breaks off in the cloud, always at the same moment. Set the limit to around 30 seconds. That’s enough, and don’t set it to the maximum either. If something gets stuck, it’ll stay stuck for exactly as long as you allowed.

While it’s waiting, the function isn’t doing anything, and the clock runs all the same. If the answers are long and there are a lot of people, that waiting has to go into the sums. Next to what the model costs, it’s usually the small change.

And there’s one end that’s still open. So far the function can only be tested by you, from the console. If you gave it a web address, anybody who knew it could come and ask, and every question would be on you. Think two things over first. How do you know who it is? And how often may one person ask in a day?

### When you pack up, tear off the sticker too

Delete the function and its role’s still there, and so are the logs. The role costs nothing. But it’s got permission to call a model, and it sits there with nobody remembering what it was for. It’s only cleared up when all three are gone.

That evening you take off your jacket, and there’s the sticker from your friend’s building. You’ve been wearing it all the way home on the train. Level 12.

## Topic · Put it online with Lambda and a role

### Before we start

1. Have you used Lambda? Do you know what a role is in IAM?
2. Does the ask from the last topic still run? Which model ID did you use?

### Cost first

Once I've answered “Before we start”, tell me the points below. Wait until I tell you myself that I understand and that I'm paying for it, and only then begin step 1.

- This topic uses my own AWS account. **It does cost money, and I pay the bill.**
- If I have no account yet, or no budget alert, do “Open an account: free tier, budget alerts and MFA” from the AWS list first. If that topic isn't in English yet, take me through it from AWS's own pages: which plan I'm on, MFA on the root user, a separate administrator called my-admin, and a budget alert.
- What the free plan lets me use changes. If the page says I have to upgrade for this, stop and explain it: after that, anything over the credit is really charged. Whether I upgrade is up to me.
- Lambda is charged by the number of runs and the time they take, with a free amount every month and a charge only above that. Stored logs are charged by the amount, and calling the model is charged by tokens on top. This topic runs it about ten times. Look up the prices on the official pages at the time, don't quote them from memory.
- **Clean up afterwards.** Whatever it costs because something wasn't cleaned up, I pay as well.
- If I don't want to spend anything, only talk it through, with pictures and questions instead. I can still learn how it works.

While we're working:

- Before we open anything that gets charged, say what it's called, what it's charged by and how it's deleted in the end. Wait for my yes.
- Never ask for my card number, password, codes or keys. Before I paste a result, have me cover up the account number.
- If I have to leave halfway, ask first: delete what's open now, or keep it and go on paying? If I've been given IAMFullAccess, it has to be taken away again before I go.

### Starting code

I don't write this one on my own computer. Open the console, with the Region still at us-east-1, and look for Lambda.

The practice identity only has permission for Bedrock, so before step 1 it needs two more for a while. **Before adding them, have me copy the permissions it has now into a table.** Normally that's only AmazonBedrockFullAccess, with AWSCloudShellFullAccess as well if I've done the AWS list, and perhaps IAMUserChangePassword. If there's anything else, stop. It may be left over from last time, or something else may be using it, so find out before we begin. Have me sign in as administrator in a private window to add them, with my-admin and not as root. If I haven't got that, go back and make it first:

| Permission for a while | Why, and when to take it back |
|---|---|
| `AWSLambda_FullAccess` | To make the function, test it, see its logs and delete it. Goes back once the function is deleted |
| `IAMFullAccess` | To make a role and add a permission to it. Goes back straight after step 3 |

The second one is big. Whoever has it can give themselves any permission, which is more or less being an administrator, so take it back as soon as it's done its job. Deleting the role and the log group at the end is done in the administrator window. If my account has no root user and only one identity to sign in with, use that one and don't add anything.

### Quick checks

1. (Step 1) Why not put the short-term key into Lambda's environment variables?
2. (Step 3) What does `"Resource": "*"` in a permission mean?
3. (Step 4) The function stops at the third second. What do you check first?

### Goals

- Explain how a role differs from a key, and have code in the cloud call a model without one.
- Write a permission that allows calling one model only.

### Leave out

API Gateway, deploying automatically, and connecting to my own database.

### References

<https://docs.aws.amazon.com/lambda/latest/dg/getting-started.html>
<https://docs.aws.amazon.com/lambda/latest/dg/lambda-intro-execution-role.html>
<https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_manage_delete.html>
<https://docs.aws.amazon.com/lambda/latest/dg/lambda-nodejs.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/inference-prereq.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/security_iam_id-based-policy-examples.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make an empty function, press Test and get its hello through | The test succeeds, and I can say which role it's using |
| 2 | Paste in the Converse code, give it no permission yet, and run it once | I see the error about the permission and can point to the action it says is missing |
| 3 | Give the role the smallest permission there is: calling this one model | The next run works, and another model is still refused |
| 4 | Set the time limit, limit the length of the input as well, and look at the logs | A long question doesn't break off halfway. The logs show the usage and not what the user said |
| 5 | Delete everything and take back the permissions | The function, the role and the log group are gone, and so are the extra permissions |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see. Delete only what's in the “made this time” table. If the table's lost, a number doesn't match or nobody can say who made something, write “to be checked” and don't delete it today.

- **Function:** compare the ARN and delete it.
- **Role:** change to the administrator window and compare the ARN. Make sure it was made automatically this time and no other function uses it. Note the policies whose type is Customer managed, then delete the role. The inline permission I added goes with it.
- **Policies:** once the role is gone, open the policies I noted under Policies in IAM, one by one by their ARN, and see whether any other user or role still has them attached. Delete one only if nobody does and it was made this time. If somebody still has it, it's shared, so leave it and write “to be checked”. If there weren't any, skip this.
- **Log group:** still in the administrator window, open CloudWatch, set the top right corner to us-east-1 first, and find the one in the table under log groups. Its full name is /aws/lambda/ and the name of the function, and every letter has to match. Delete it only if the table says “new this time”. If nobody checked beforehand, write “to be checked” and keep it. It isn't deleted along with the function. In the wrong Region the list is empty, which doesn't mean it's been deleted.
- **Extra permissions:** take back only the two added this time. What's left has to be the same as what was copied down at the start. Then sign out as administrator.

### Tutor notes and answer key (for the AI only)

**Step 1**

Lambda is a function with no server to look after. Someone calls it, it runs once, and that's it. Each has an execution role, like a badge. AWS gives it a temporary pass every time and changes it by itself, and there's no key to see in the code.

Settle on a name first, with today's date in it, and look in two places: search for it under Functions in Lambda, then open Log groups in CloudWatch in the administrator window, set the top right corner to us-east-1 and search for /aws/lambda/ and the name. Use it only if it's in neither. If there's so much as a log group left, take another name and look again. When an old function is deleted, its logs stay, and those aren't from this time. If a page won't open or gives an error, that doesn't count as not there. Hints: Author from scratch, with a runtime for Node.js or Python that's still supported. Under permissions, choose to create a new role. Then press Test with the default content. Put the function's name and ARN and the role's ARN into the “made this time” table straight away. The log group only exists once Test has been pressed. If it wasn't there before and is now, fill in its full name and write “new this time”.

Ask before moving on: You lose a badge, or you lose a key. What's the difference?

Listen for: Anyone who finds a key can use it. The badge belongs to this function, it's temporary, and it soon expires.

**Step 2**

See it turned away first, and then you know who's doing the turning. Lambda's Node.js and Python already have a copy of the official package in them. For practice use that. A real project installs its own and sets the version. Hints: Move ask into the handler and take the question from event.question. Take out the part that reads .env, and use the AWS_REGION that Lambda provides. Put the model's ID into the function's environment variables, it's not a secret. After pasting, press Deploy first, then make a test event with `{ "question": "Is there a place left on Sunday?" }` and test with that. After every change to the code press Deploy again, or it'll still be running the old one.

Ask before moving on: Who, wants to do what, to what, according to the error?

Listen for: Who is the role, what is bedrock:InvokeModel, and to what is that model.

**Step 3**

Give it what's missing and nothing more. A permission has four parts: Effect for allow or not, Action for what it does, Resource for what it does it to, and a Statement around them. The action Converse uses is bedrock:InvokeModel. Hints: On the role's page add an inline policy and choose JSON. Write the Resource like this: `arn:aws:bedrock:us-east-1::foundation-model/MODEL-ID`, with two colons next to each other in the middle, because a model doesn't belong to anybody's account. Save it, wait a few seconds and test.

If it says timed out, that isn't about permissions. Go to Configuration, change the timeout to 30 seconds and test again. Step 4 explains why. If the model's ID has a prefix such as us. in front, it uses a cross-Region profile and the Resource has to be written differently, so look at the official example. For practice it's simpler to choose one that can be called in us-east-1 directly. Once it works, have me go to the administrator window at once and take back IAMFullAccess before we go on.

Ask before moving on: Someone changes your code to call the most expensive model. What happens?

Listen for: It's turned away, because the permission names only this one.

**Step 4**

Lambda stops after 3 seconds by default, and a model often needs longer. Set it to about 30 seconds, not to the maximum. A function that's stuck is charged by the time as well. Hints: Change the timeout under Configuration. If question is longer than 500 characters, return a short explanation straight away and don't call the model. Print only usage and stopReason, then look in CloudWatch. If stopReason is max_tokens, add “not finished” to what's returned.

Ask before moving on: What would happen if you gave it a public web address?

Listen for: Anybody could call it and spend my money. That's why we only test it in the console. If it's ever to be public, it needs sign-in and a limit on how often first.

**Step 5**

Behind one function there are a role and logs as well, and deleting the function doesn't delete those two. Hints: Get out the table from step 1 and start only when all three match. Delete the function with the practice identity first, then the log group and the role in the administrator window. Search each of the lists for the name once more.

Ask before moving on: You keep a function that nobody calls. Is it charged? Why delete it all the same?

Listen for: If it doesn't run, the running usually isn't charged. The stored logs are, and a permission that's left behind is a door nobody shut.

Quick checks: 1. It expires after a few hours, and it's one more thing that can leak. With a role it isn't needed. 2. It's allowed for everything, which is far too wide. 3. The timeout, which is 3 seconds by default.

Watch for giving the role AmazonBedrockFullAccess to save trouble, for testing the moment a permission's been changed, before it takes effect, and then changing something else, for being in another Region and not finding the function, and for thinking the log group is new because the function's name is. An old function's log group may still be there under the same name, and it'd simply go on writing to it.

### Explain it back

In an interview they ask, “Where do you keep your API key?” How do you answer for this topic? And how does your Lambda function call Bedrock?

For the AI only: There isn't one. The function has an execution role with temporary credentials that only allow calling one model. It uses its execution role, which only allows InvokeModel on one model. There's no key to store or leak.

### Next

Streaming and tool use
