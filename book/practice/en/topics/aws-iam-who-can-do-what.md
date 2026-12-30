---
name: IAM: who can do what
line: Start by giving nothing. Then give one thing each time one thing is missing.
need: Have done “Open an account”, with an administrator for everyday use and a budget alert set
time: 50 min
out: A practice identity, and one permission you wrote yourself and took back yourself
paid: aws
checked: 2026-12-30
---
## Explanation

Con has started on the front desk and asks for your password, to see who’s down for English on Sunday. You’re in the middle of something, so you send him your own login.

That login can read the list. It can delete the list as well, and shut down the whole enrolment system. Con would never do that. He only forgot to sign out when he went home, and the next person borrowed the computer.

Con isn’t the trouble. Somebody at the door is meant to ask three questions, and today nobody asked.

### Three questions at the door

In AWS, clicking a button, running a command and a program reading a file all go through the same door. The door asks who you are, what you want to do, and what you want to do it to. IAM is what looks after that door.

The answers are written on a sheet of paper called a policy. The front desk’s could look like this:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:Query"],
      "Resource": "arn:aws:dynamodb:ap-southeast-2:111122223333:table/signups"
    }
  ]
}
```

Leave the outer brackets for now and look at the three lines inside.

- **`Effect`** says whether it’s allowed or not.
- **`Action`** says what. Before the colon is the service, and after it is what gets done there. This one gets one item, or looks up several, in DynamoDB, which is a kind of database.
- **`Resource`** says to what. The long string starting with `arn:` is a thing’s full name: which service, which Region, whose account and what it’s called. Here it’s the one table `signups`.

Don’t change the date in `Version` to today’s. It’s the version of the way these are written, not the day you wrote yours.

### If it isn’t written, it’s a no

With this sheet in hand, Con goes up to the door and tries four things.

| What he wants | Can he? | Where to look |
|---|---|---|
| Look up Sunday English in `signups` | Yes | The action’s there, and it’s the right table |
| Delete an enrolment | No | There’s no delete in `Action` |
| Look things up in another table, `teachers` | No | It isn’t in `Resource` |
| Start a machine | No | Machines aren’t mentioned anywhere |

The sheet doesn’t contain a single “not allowed” for the last three. In IAM the answer is no by default, so anything that isn’t written down hasn’t been agreed to. Leave something out and, at worst, somebody comes and knocks. Put too much in and nobody ever tells you.

The laziest version changes `Action` and `Resource` to `"*"`, which means anything, to anything. Then we’re back at the beginning, handing out your own login.

### Being stopped tells you which key is missing

Nobody knows by heart which actions to write, and you don’t have to. Let it stop you once. Con needs to cancel an enrolment for somebody, and some words appear. In the official format, they go roughly like this:

```text
User: arn:aws:iam::111122223333:user/front-desk
is not authorized to perform: dynamodb:DeleteItem
on resource: arn:aws:dynamodb:ap-southeast-2:111122223333:table/signups
because no identity-based policy allows the dynamodb:DeleteItem action
```

It sounds like the start of an argument, and it’s really an order form for a key. Who: `front-desk`. Which action is missing: `dynamodb:DeleteItem`. On what: `signups`. The last line says why. None of his papers ever agreed to it.

Think first about whether the front desk should be cancelling enrolments. If it should, add that one word to `Action`, touch nothing else, and try again in a few seconds. If it shouldn’t, the door was right, and somebody else does the cancelling.

Adding one at a time like this is called least privilege. It’s a nuisance the first few times. When something does go wrong, you know where you stand: if this login gets stolen, the worst that can happen happens to one table.

### A seal beats a key

Sometimes you want it the other way round and need to write down a definite no. At the end of term, say, the books are being checked and nobody’s to touch the list for three days. Add another block with the actions for deleting and changing, and make its `Effect` say `Deny`.

The line that allowed it is still there, and it no longer counts. One written “no” is a no. It makes no difference whether it comes first or last, or whether ten other lines say yes.

So two people can both be stopped and need different repairs. If the error ends with `no ... policy allows`, nobody ever gave them a key, so give them one. If it says `explicit deny`, there’s a seal across the door. Go and find the line that put it there, and stop cutting keys.

### People have names, programs wear a badge

Con is a person. He comes in every day, he has a name and a password, and he needs a code from his phone. That kind of identity is a **user**.

The bit of program that sends everybody a reminder at night isn’t a person. Give it a password and the password has to be written in some file, and the file gets copied, committed and sent round. So a program uses a **role**. A role has no password. It’s more like a badge. First you write down who may collect it, and then what the wearer may do. The program collects one when it starts work, it stops being valid after a while, and AWS swaps it for a new one. From beginning to end there isn’t a word in the code that has to be hidden.

A role has two sheets of paper, and it’s easy to mix them up the first time. “Who may collect it” is the trust policy. “What the wearer may do” is the kind we’ve been reading. If you can’t collect the badge, look at the first. If you’ve got it on and you’re still stopped, look at the second.

People in companies mostly collect a role as well after they sign in, use it for a few hours and give it back. Practising on your own, one user with MFA is fine for now.

### Effort that goes nowhere

| What happened | Most likely |
|---|---|
| You changed the permission, tried again at once, and you’re still stopped | The new version hasn’t got round yet. Wait a few seconds before you change it again. |
| Everything you try works, and nothing has ever stopped you | Look at who’s signed in. It’s probably still the administrator. |
| In a hurry, you attached something with `FullAccess` in its name | It covers the whole service. It works, and so does everything else. |
| You made a user for a program, and then an access key | It runs inside AWS, so a role will do. No key needed. |

From here on, every new thing you meet, whether it’s a machine, a function or a database, will first walk you into this door. When it does, read the error out loud. Who, what’s missing, and on what.

## Topic · IAM: who can do what

### Before we start

1. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
2. How do you usually sign in: as the administrator you made in “Open an account”, with an email address and the root user, or with something like Google or GitHub?
3. Have you done the Bedrock list? Is the practice identity from it still there?

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This topic uses my own AWS account, and **whatever it costs is mine to pay**. Only do it in an account that's just for practice, with nothing important in it. If it belongs to a company or is shared, only talk it through.
- If I have no account yet, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first.
- **Which step might start costing money:** None, if the steps are followed as written. It only uses IAM and CloudShell, and on 30 December 2026 the official pages listed no extra charge for either. The rules change, so open the official pages and look now instead of going by memory.
- **If I have to leave halfway:** Take back the inline permission added this time first, then give me the progress card. The practice identity stays. If it's a new one, turn on its MFA before I go.
- **Look the next day:** On the Billing home page, this month's spending hasn't gone up.
- If a page says something needs an upgrade, stop. After an upgrade, whatever goes past the credit is really charged. Whether to upgrade is up to me.
- **Clean up afterwards.** What we take back this time is a permission. Forgetting won't cost anything straight away, but whoever gets hold of this identity can use it, and what they spend is mine to pay too.
- If I don't want to use my own account, explain it without doing it. Steps 1 and 5 work just as well that way.

When you're helping:

- Don't ask for my passwords, verification codes or access keys. Before I paste a result, ask me to cover the 12-digit account ID.
- Nobody gets an access key. Even if the console suggests one, don't make it.

### Keep a record

**Choose a run code first.** It's the date plus three random lower-case letters, such as `1227kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with. Name the practice identity once, and from then on use the real name in the table.

| Step | What it is | Name | ID |
|---|---|---|---|
| 2 | The practice identity (a user) | The real user name, and whether it's new or was there before | Its ARN and its unique UserId |
| 2 | `AWSCloudShellFullAccess`, attached to it | Write “added this time” or “there before” | It has no ID |
| 3 | An inline permission on the practice identity | `practice-list-buckets-CODE` | It has no ID, so write the name |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The folder and the temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write “to check”. Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked “to check” with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

A user I already had can be used again, once I've checked it's one I made.

### Starting code

Nothing to write on your own computer. Read this permission first. It's for step 1:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::school-photos/*"
    }
  ]
}
```

Later there'll be two windows open. Don't mix them up:

- **The administrator window** is a private browser window signed in as the administrator (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first). It's only for making the identity, adding permissions and taking them back.
- **The practice window** is an ordinary window signed in as the practice identity. All the practice happens here.

Use the Region `us-east-1` in both. Run the commands in steps 3 and 4 in CloudShell in the practice window. CloudShell is a terminal that comes with the console. It uses whoever's signed in, so there are no keys to put in it.

If yours is the new kind of account that signs in with Google or GitHub, follow “If I've already signed up the new way” further down.

### Quick checks

1. (Step 1) A permission only allows downloading. Can you upload?
2. (Step 4) One line says yes and another says no. Which one counts?
3. (Step 5) A server needs to read some files. Do you make it a user and a key, or give it a role?

### Goals

- Read a permission and say what it allows, on what, and what happens to anything it doesn't mention.
- Read a “no permission” error, find the one action that's missing, and add only that.
- Explain who a user is for and who a role is for.

### Leave out

A company's single sign-on, several accounts, permissions boundaries, complicated conditions.

### References

AWS, how IAM permissions are written: <https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html>

AWS, how allow and deny are worked out: <https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_AccessPolicyLanguage_Interplay.html>

AWS, making an IAM user: <https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users_create.html>

AWS, reading an access denied error: <https://docs.aws.amazon.com/IAM/latest/UserGuide/troubleshoot_access-denied.html>

AWS, roles: <https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html>

AWS, what it recommends for IAM: <https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html>

AWS, the policy simulator: <https://docs.aws.amazon.com/IAM/latest/UserGuide/policies_policy-simulator-how-to.html>

AWS, the CloudShell permission: <https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AWSCloudShellFullAccess.html>

AWS, whether IAM costs anything: <https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html>

AWS, CloudShell prices: <https://aws.amazon.com/cloudshell/pricing/>

Safety check (2026-12-30), a user's ID: <https://docs.aws.amazon.com/IAM/latest/APIReference/API_GetUser.html>

A policy with the same name gets overwritten: <https://docs.aws.amazon.com/IAM/latest/APIReference/API_PutUserPolicy.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Read the permission above and guess whether it allows four things | You can say yes or no to all four, and point to the line that decides each one |
| 2 | Make the practice identity, turn on its MFA, let it use only CloudShell, and make no access key | Ask “who am I” in the practice window and you see this user, not root. Its list of access keys is empty |
| 3 | Get stopped once, then write a permission from the error that adds only the action that's missing | The same command first has no permission and then works. Try an action you haven't given, and it's still stopped |
| 4 | Add a line that says no. Guess the result, then run it | You see explicit deny in the error, and can say why the “allow” is still there but no longer counts |
| 5 | Four situations: a user or a role for each? | You can say which one and why for all four |

### Clean-up

Do this first when we're finishing, before the chat is closed. Have me confirm each item and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today.

- In the administrator window, go to IAM, Users, the real user name in the table, Permissions. Check the account, the ARN and the UserId, then check that the permission's contents haven't changed. Only then delete the inline permission `practice-list-buckets-CODE` from the table.
- **Check it's really been taken back:** Wait a few seconds and run the command from step 3 again in CloudShell in the practice window. It should have no permission again, and no longer say explicit deny. If it still works, or still says explicit deny, it isn't all gone.
- What's left should match what I copied down at the beginning, with at most `AWSCloudShellFullAccess` added (later topics need it), and `IAMUserChangePassword`, which was added automatically when the user was made. For each new one, write down whether it's staying, and take it back if it's no longer needed. Don't touch anything that was there before.
- Under Security credentials, Access keys is empty and there's one MFA device.
- Keep the practice identity. If I'm sure later that I don't need it, only think about deleting it when the table says it was made new this time, the account, ARN and UserId all match, and it has no new use. A name can be used again. Don't delete a user from before here.
- Sign out as the administrator and close the private window.

### Tutor notes and answer key (for the AI only)

**Step 1**

Every time anything is done in AWS, somebody at the door asks who you are, what you want to do, and what to. Read three lines of a permission: `Effect` for allowed or not, `Action` for what, `Resource` for what it's done to. Anything not written is not allowed. The string starting with `arn:` is a thing's full name in AWS.

Have me guess four things: download a photo from `school-photos`, upload one to it, delete one, and download a file from another bucket, `payroll`. Hints in order: look at the only word in `Action`. Then look at which bucket is in `Resource`. Ask yourself what it means when something isn't written.

Ask before moving on: Change `Resource` to `"*"`. What else can it do now?

Listen for: Only the first is allowed. With `*`, it can download from every bucket, payslips included.

**Step 2**

Root's key is already locked away. The administrator can open nearly every door too, so for coming and going, use a key that opens only one. All practice uses the practice identity. The administrator window does three things: make the identity, add permissions, take them back. Don't make an access key. It's a key that lasts a long time, and pasting it into code or a chat is as good as giving it away. Signing in on the web plus CloudShell means we don't need one.

If I made a practice identity in the Bedrock list, don't make a new one. Check that it's mine from then, write “there before” in the table, and copy down the permissions it has. Add `AWSCloudShellFullAccess` only if it isn't there. If it has something very big, such as `AdministratorAccess`, stop and find out who added it and why.

Hints in order: in the administrator window go to IAM, Users, Create user, call it `practice`, and tick the box for access to the console. If there's already a `practice` that wasn't made by me for this, use `practice-CODE` and search for that too. If that's taken, change the run code again, and leave the old user alone. If the page asks who it's for, choose “I want to create an IAM user”, not Identity Center. If it doesn't ask, carry on. Attach `AWSCloudShellFullAccess` directly and nothing else. Write down the sign-in address, and put the ARN in the table straight away. If the box for changing the password at next sign-in is ticked, the console also adds `IAMUserChangePassword`, which only lets it change its own password. That's normal, so put it in the table too. Before signing out as administrator, go to its Security credentials and register the MFA on my phone for it, because it isn't allowed to do that itself.

Then have me sign in at that address in the practice window, open CloudShell and run `aws sts get-caller-identity`. It asks “who am I” and needs no permission at all. Do this whether the identity's new or old. Check the account and the user's ARN, and put the `UserId` it returns in the table. From then on, check those three whenever I change windows.

Ask before moving on: Somebody steals this user's password. What do they still need to get in, and what could they do once they're in?

Listen for: They still need the MFA on my phone. Once in, they could only use CloudShell. They couldn't start machines or look at anything else. If I've done the Bedrock list, they could also use Bedrock and spend my money.

Opening another service and seeing “no permission” all over the page is normal. It means the door's shut. Don't give it administrator permissions because of that.

**Step 3**

Let it walk into the door once and see which door it is, then cut that one key. Have me run `aws s3api list-buckets --query "Buckets[].Name"`. It lists the buckets in the account, which are the places S3 keeps files. It only looks and doesn't change anything. The error has three things in it: who, what they wanted to do, and why it isn't allowed. We're looking for the action that starts with `s3:`.

Tell me only what's needed. In the administrator window, add an inline policy to the practice identity, choose JSON, call it `practice-list-buckets-CODE`, and I write it myself following the one in step 1. Check first that the name isn't there, because saving with the same name may replace the old one. Hints in order: `Action` is the word in the error. Listing all buckets isn't done to one bucket, so `Resource` can only be `"*"`. After saving, wait a few seconds and run the same command.

For reference: `"Effect": "Allow", "Action": "s3:ListAllMyBuckets", "Resource": "*"`. Once it works, it prints `[]` if there are no buckets and the names if there are. Either counts. Then have me run `aws iam list-users`. That should still be stopped, and we don't add it.

Ask before moving on: A colleague says “It's always no permission. Just make it an administrator.” What do you say?

Listen for: The error says exactly which one's missing, so add that one. With an administrator, a mistake or a theft costs the whole account.

**Step 4**

Now the same door is going to have one line saying yes and one saying no. Have me guess first: in the same inline policy, add another block to `Statement` with the same action and the same resource, only with `Effect` set to `Deny`, and leave the first block alone. Does the command still work?

Explain after I've seen the result. Allow is like giving out a key, and deny is like putting a seal on the door. With a seal on it, the key doesn't help. One deny is enough, whichever comes first and however many lines allow it. Hints in order: `Statement` is an array, so there has to be a comma between the two blocks. If it won't save, see which line it says has the wrong format. Run it again and compare the second half with the first error from step 3.

Ask before moving on: Both times there was no permission. How are the reasons different, and how would you fix each?

Listen for: The first time nobody had allowed it, so add an allow. This time somebody wrote a deny. More allows won't help, so find that deny.

Once I've seen it, the inline permission in the table can be deleted. Check again at the end.

**Step 5**

Besides users there's another kind of identity, called a role. It's like a visitor's pass, collected at the door and no good after a few hours. A role has no password and no long-lasting key. Who may collect it is in its own trust policy, and what they may do with it is in its permissions.

The four situations: a back end on EC2 needs to read a bucket. I need to sign in to the console to practise. A Lambda function needs to write logs. Automatic deployment on GitHub needs to send files to AWS. Hints in order: ask first whether it's a person or a program. Is the program inside AWS or outside? Think what would happen if the key were written in the code and the code were on GitHub.

Ask before moving on: Why give a server a role and not a key?

Only after I've sorted them, say that people use users, and machines and programs use roles.

Listen for: Only the second uses a user, and the rest use roles. The GitHub one can collect a role too, with temporary proof issued by GitHub, so there's no key to store. A role's credentials are swapped automatically and expire soon, and there's nothing in the code to leak.

If I say “people in companies use roles too”, that's right. Companies mostly have one sign-in for everything and collect a role after it, and AWS recommends that. An IAM user is for one person practising.

**If I've already signed up the “new” way**

This kind of account can't have IAM users who sign in to the console. The official page says so. I don't have to sign up again. Change the steps like this:

- Step 2: don't make a user. Run `aws sts get-caller-identity` in CloudShell to see what identity I have now. It's most likely a role.
- Steps 3 and 4: use the Policy simulator in the left-hand menu of IAM, in Custom mode. Paste in the permission I wrote, test `ListAllMyBuckets` and `ListUsers`, and see whether each is allowed. Then add the `Deny` and see what changes. It only works out the answer. It doesn't really do anything, and it doesn't save.
- Clean-up: no permission was added, so only check that no access key was made.
- If the way in can't be found or won't open, explain it without doing it, and write down that we didn't see a result for these two steps.

### Quick check answers (for the AI only)

1. No. Anything not written isn't allowed.
2. The one that says no.
3. A role.

### Common mistakes (for the AI only)

- Mixing up the windows and practising as the administrator. Everything works, and nothing's been learnt.
- Running it the moment it's saved, before it's taken effect, then changing things at random. Wait a few seconds and try once more.
- Seeing “no permission” and attaching something with `FullAccess` in it.

### Explain it back

What does least privilege mean? Use the permission you wrote today as the example. Then somebody shows you two access denied errors, one ending in “no identity-based policy allows” and one with “explicit deny”. Where do you look for each?

For the AI only: Start with nothing. When something's stopped, read which action the error says is missing, add only that, and take it back when it's no longer needed. For the first error, add an allow. For the second, find the line that denies it, because adding allows won't help. Programs in AWS use roles, so there are no long-lasting keys.

### Next

EC2: rent a server
