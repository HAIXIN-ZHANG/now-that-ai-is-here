---
name: Where to keep secrets
line: Don’t post the keys along with the plans of the house.
need: Have done “IAM: who can do what” and have a practice identity. Know a little Git
time: 50 min
out: A small program that gets its password from outside, and a list of what to do first when a key leaks
where: aws-practice
paid: aws
checked: 2026-12-30
---
## Explanation

It’s Hamish’s last day and there’s a cake. It’s a very good cake, so you take a photo of it on your desk and send it to the work chat.

Three minutes later somebody replies. “Great cake. Is that your `.env` file on the screen behind it?”

You take the photo down. But there are forty people in that chat. Somebody’s saved it, somebody’s phone saved it for them, and you’ve no way of knowing whose. From that moment the key to the email service, third line down and nicely in focus, wasn’t just yours any more.

### It grows legs

A password in one place is no trouble. What causes trouble is that the place it’s in gets copied, and nobody’s thinking about the password when they do it.

| Where it’s written | How it gets out |
|---|---|
| In the code | Commit it once and there’s a copy in the history. Everybody who’s pulled the repository has one on their computer too |
| In the log | Somebody couldn’t be bothered and printed every setting at startup, and the logs are kept for six months |
| In a screenshot, a chat, a conversation with an AI | You only take back the copy you can see |
| In a finished image | It goes wherever the box is sent |
| In the code of a web page | It’s delivered straight to every visitor’s browser |

If you mostly write front ends, be extra careful with that last one. A variable starting with `VITE_` or `NEXT_PUBLIC_` is called an environment variable, but when the page is built, it’s written into it word for word. That isn’t a hole. Those were always meant for the browser to see. A real key can only live in the back end.

### The code has the name, not the value

What you do is let the code say “I need a key for sending email”. What the key is gets handed in from outside when it opens. The most common way to hand it in is an environment variable, and the program picks it up from `process.env`.

Whoever’s handing it in will forget one. So the program calls the roll before anything else, and doesn’t open if somebody’s missing:

```js
function readSettings(env) {
  const missing = ["MAIL_KEY", "DATABASE_URL"].filter((name) => !env[name]);
  if (missing.length > 0) throw new Error(`no ${missing.join(", ")}, not opening`);
  return { mailKey: env.MAIL_KEY, databaseUrl: env.DATABASE_URL };
}

// in a real program, you'd pass in process.env
const monday = { MAIL_KEY: "not-a-real-key" };
const tuesday = { ...monday, DATABASE_URL: "postgres://localhost/signups" };

for (const env of [monday, tuesday]) {
  try {
    readSettings(env);
    console.log("both here, doors open");
  } catch (error) {
    console.log(error.message);
  }
}
```

It prints:

```text
no DATABASE_URL, not opening
both here, doors open
```

It says which **name** is missing. It doesn’t print the value it does have. Monday looks like a nuisance, and it’s really the cheapest way for this to go. The person putting it online is still at the computer, takes one look and adds it. If it had opened regardless, nobody would know it couldn’t reach the database until the first parent tried to enrol on Saturday morning, and by then you’d be having breakfast.

### Where it is before it’s handed over

An environment variable is the hand that passes something over. It isn’t the cupboard. The value has to be kept somewhere, and that place should have a lock, remember who’s been to it, and let you change what’s inside. The two people mostly use on AWS are these:

| | Parameter Store | Secrets Manager |
|---|---|---|
| Good for | Addresses, switches, settings that don’t change much | Database passwords, keys for other companies’ services |
| Changing a password | You do it | It can be set to change by itself every so often |
| Deleted by accident | Gone on the spot | Waits 7 to 30 days first, so there’s time to change your mind |
| Price | No extra charge for the standard kind | 0.40 dollars a month each, and a little for reading |

The prices are the listed ones for `us-east-1`, found on 30 December 2026. They change, so look at the price pages for [Secrets Manager](https://aws.amazon.com/secrets-manager/pricing/) and [Parameter Store](https://aws.amazon.com/systems-manager/pricing/). Parameter Store can encrypt too. Choose the type `SecureString` when you put something in.

Which raises a question. For the back end to open the cupboard, do you have to give it a key to the cupboard? And if you do, where do you keep that one?

You don’t. A program running in AWS has a role, and it’s the role the cupboard recognises. In the role’s permissions, write only the one shelf it needs. The program that sends reminders can get the email key and can’t get the database password. If somebody breaks into it one day, that one shelf is all they get.

### The day you change the lock

When the value in the cupboard changes, a program that’s already running doesn’t know. It took a copy when it opened this morning and it’s been carrying it round in its pocket ever since. Put a new one in the cupboard and cancel the old one straight away, and the next time it tries to send an email, it’s turned away at the door.

So when you change one, leave a little while when both work. Put in the new one, have the program fetch it again, watch it send one email with it, and then cancel the old one.

### It’s already out

Back to the cake. Do you leave a little while when both work this time? No.

1. **First cancel the one that leaked and change to a new one.** Do that at the email service. Taking down the photo isn’t it. The reminders will stop for a few minutes, and some parents will hear a bit late. If somebody else has that key and writes to every parent in the school’s name, it won’t be over in a few minutes.
2. **Tell people at the same time.** “There was a key in that photo. I’m changing it now, and the reminders will stop for a bit.” People mind not being told a good deal more than they mind the leak.
3. **Then see whether it’s been used.** Go through the record of sent email, starting from the moment the photo went out.
4. **Last, clear up the traces.** Delete the photo and the records, and work out how to stop it next time. Look at what’s behind the cake, for example.

Taking the photo down is the easiest, so everybody does that first. But delete one copy, and somebody else’s still opens the door. Once the key’s cancelled, the photo can be all over the internet and it won’t matter.

### Things people do with the best intentions

| What they did | What’s wrong with it |
|---|---|
| Put `.env` in `.gitignore` and stopped worrying | That’s for the future. If it’s been committed before, it’s still in the history |
| Made another commit to delete the password | Same thing. And the message says “remove password”, which is as good as a signpost |
| Sent the password to the chat, “just use this for now” | “For now” is generally about two years |
| Used one password everywhere because it’s easy to remember | The practice one leaks, and the real one goes with it |

When you connect to a real database, its password is the first thing to go in the cupboard.

## Topic · Where to keep secrets

### Before we start

1. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
2. Have you used an `.env` file? Have you ever committed one to Git by accident?
3. Can you use `git commit` and `git log`?

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first.
- **Which step might start costing money:** Parameter Store and KMS are used from step 2. Standard parameters at normal throughput have no extra charge. KMS doesn't either, up to twenty thousand requests a month for the whole account. These steps won't use that up, so it would only be charged if something else already had. What's really charged for each one starts in step 4, when we make a secret in Secrets Manager. The listed price for `us-east-1`, found on 30 December 2026, is 0.40 dollars a month each, worked out by the hour, plus 0.05 dollars for ten thousand reads, before tax. Marked for deletion the same day, it's less than 0.01 dollars. If it's forgotten, it's charged every month.
- **If I have to leave halfway:** Go by the table and delete the pretend passwords from wherever they've been stored, then take back the temporary permissions. If I only did step 1, there's nothing to delete.
- **Look the next day:** Is the Secrets Manager line on the bill still going up? Is the secret in the table still marked for deletion?
- Don't make a KMS key of my own. They're 1 dollar a month each, and we don't need one.
- Prices change, and they differ between Regions. Before step 4, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend a cent, do it all on my own computer. Step 1 stays the same. In step 2, don't store a parameter, and write `DB_PASSWORD=fake-456` in front of `node app.js`. In step 5, only do the drill. Talk steps 3 and 4 through, and write down that we didn't do them.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- **Use only made-up passwords, all the way through.** Don't let me practise with a real password or key of mine, or paste one to the AI.
- Don't ask for my sign-in password or verification codes. Before I paste a result, remind me to cover the account ID.

### Keep a record

**Choose a run code first.** It's the date plus three random lower-case letters, such as `1227kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| Start | Inline permission | `practice-secrets-CODE` | It has no ID, so write the name |
| 2 | Parameter (Parameter Store) | `/practice/CODE/db-password` | It has no ID, so write the whole name |
| 4 | Secret (Secrets Manager) | `practice/CODE/db-password` | Starts with `arn:`. Write the whole of it |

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
mkdir ~/aws-practice/secrets-$RUN &&
cd ~/aws-practice/secrets-$RUN
```

Once that works, paste in this whole small program. It pretends to be a back end:

```bash
cat > app.js <<'EOF'
const password = process.env.DB_PASSWORD;

if (!password) {
  console.error("No DB_PASSWORD, so I'm not starting.");
  process.exit(1);
}

console.log(`Got the password, ${password.length} characters. I'm not printing it.`);
EOF
```

Before step 2, the practice identity needs one more inline policy for a while, called `practice-secrets-CODE`. To add it, sign in as the administrator in a private browser window (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first). **Before adding anything, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If you've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop. It may be left over from last time, or something else may be using it. Find out before you start. Then look at Settings in Parameter Store. The throughput should be the ordinary kind. If somebody's turned on high throughput, every read and write is charged, so stop. Change both `CODE`s below to your own:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["ssm:PutParameter", "ssm:GetParameter", "ssm:DeleteParameter"],
      "Resource": "arn:aws:ssm:us-east-1:*:parameter/practice/CODE/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "secretsmanager:CreateSecret",
        "secretsmanager:DescribeSecret",
        "secretsmanager:GetSecretValue",
        "secretsmanager:PutSecretValue",
        "secretsmanager:DeleteSecret"
      ],
      "Resource": "arn:aws:secretsmanager:us-east-1:*:secret:practice/CODE/*"
    },
    {
      "Effect": "Allow",
      "Action": ["ssm:DescribeParameters", "secretsmanager:ListSecrets"],
      "Resource": "*"
    }
  ]
}
```

It can only read and write what's under this time's run code. For anything else it can only see the names. Take it back once everything's been deleted and checked.

If yours is the new kind of account that signs in with Google or GitHub, you don't add it. Use your own identity. You won't be able to see what “no permission” looks like in step 3, so talk it through with the policy above instead. Use the Region AWS gave you, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) A password was committed to Git, then deleted and committed again. Is it safe now?
2. (Step 3) The back end has to read one password, and its permission lets it read all of them. What's wrong with that?
3. (Step 5) A key's leaked onto the internet. What's the first thing you do?

### Goals

- Say where passwords shouldn't turn up, and why.
- Have a program get its password from outside when it starts, and not start without one.
- When a key leaks, know what to do first and what can wait.

### Leave out

Setting up passwords that change themselves, managing your own encryption keys, other companies' tools for secrets.

### References

AWS, Parameter Store: <https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html>

AWS, who can read which parameters: <https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-setting-up.html>

AWS, encrypted parameters: <https://docs.aws.amazon.com/systems-manager/latest/userguide/secure-string-parameter-kms-encryption.html>

AWS, what they recommend for Secrets Manager: <https://docs.aws.amazon.com/secretsmanager/latest/userguide/best-practices.html>

AWS, deleting a secret and how long it waits: <https://docs.aws.amazon.com/secretsmanager/latest/userguide/manage_delete-secret.html>

GitHub, getting a secret out of a repository: <https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository>

Prices, Secrets Manager: <https://aws.amazon.com/secrets-manager/pricing/>

Prices, Parameter Store: <https://aws.amazon.com/systems-manager/pricing/>

Prices, KMS: <https://aws.amazon.com/kms/pricing/>

Safety check (2026-12-30), a parameter's record: <https://docs.aws.amazon.com/systems-manager/latest/APIReference/API_DescribeParameters.html>

A secret's ID: <https://docs.aws.amazon.com/secretsmanager/latest/apireference/API_DescribeSecret.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Commit a made-up password to Git, delete it, and see whether it's still there | You can get the made-up password back from the history. Looking at a project of your own, you can name three places worth checking for passwords |
| 2 | Put a made-up password in Parameter Store and have the program fetch it when it starts | Without it, the program won't start. With it, you see how many characters there are and not the password |
| 3 | Try to read a parameter that isn't yours, then write the permission a back end should have | You guessed first, then tried it, and can say what the answer was. The one you wrote can only read one password |
| 4 | Store one in Secrets Manager, change it once, and see when the program finds out | You guessed first, then compared. You can say which one a running program is holding, and how to choose between the two places |
| 5 | Have a drill for “a key's leaked”, then delete everything and take the permission back | The four things are in the right order and you know where to do each one. You've checked every item in the clean-up and pasted the results |

### Clean-up

The second half of step 5 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today.

- **The parameter:** Look up the version, when it was changed and who changed it, as written down in step 2, and check them against the record of making it. If the name's been used again, the content's changed or it isn't clear where it came from, don't delete it. Only when it's certainly still the same one and nobody's changing it, run `aws ssm delete-parameter --name PARAMETER_NAME_IN_THE_TABLE --region us-east-1`. That command goes by the name and nothing else.
- **The secret:** `aws secretsmanager delete-secret --secret-id ARN_IN_THE_TABLE --recovery-window-in-days 7 --region us-east-1`. It doesn't disappear at once. It's marked for deletion first and really deleted after seven days at the earliest, so there's time to get it back if it was a mistake. Once it's marked, it can't be read, and it isn't charged for any more.
- **Check:** `aws ssm describe-parameters --region us-east-1 --query "Parameters[].Name"`. The parameter in the table is gone. If it's still there just after deleting, look again in a minute or two. `aws secretsmanager describe-secret --secret-id ARN_IN_THE_TABLE --region us-east-1 --query DeletedDate`. A date means it's been marked, and `null` means it hasn't.
- **What's in CloudShell:** This time's folder costs nothing. All that's in there is made-up passwords and it hasn't been pushed anywhere, so it can stay.
- **Look again from somewhere else:** In the administrator window, open Secrets Manager, and then Parameter Store under Systems Manager. Look at `us-east-1` first and then the Region I usually use. They're shown one Region at a time. If you don't recognise something, write it down and ask, and don't delete it. Some program may be using it.
- **Take back the permission:** Once all that's confirmed, in the administrator window, delete the inline policy `practice-secrets-CODE` from the practice identity. What's left should be the same as what you copied down at the beginning.
- **Check it's really been taken back:** Wait a few seconds, then run `aws secretsmanager list-secrets --region us-east-1` in CloudShell. It should have no permission (`AccessDeniedException`). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the Secrets Manager line. Whether something's been deleted is decided by what you see in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.

### Tutor notes and answer key (for the AI only)

**Step 1**

Do it wrong once and see how hard it is to clear up. Only do this in CloudShell, and don't push it anywhere.

Tell me only what's needed: make a Git repository in this time's folder. Write a `config.js` with `const password = "fake-123";` in it and commit it. Delete that line and commit again. Then find a way to get `fake-123` back. The first commit in a new repository asks who you are, so set that for this repository only: `git config user.name "practice"` and `git config user.email "practice@example.com"`.

Hints in order: what was deleted is the version you have now. What about the earlier ones? `git log` shows two commits. `git log -p` prints what changed in each one too.

Ask before moving on: In a project of your own, which three places might a password have leaked to? Just name the places. Don't open them, and don't paste what's in them.

Listen for: It's still there in `git log -p`, and anybody with the repository can see it. What I'm after is real places, such as “the line it logs at startup”, and not a list of words learned by heart. Common ones are logs, error messages, screenshots, chats, images, the terminal's command history and conversations with an AI. Having `.env` in `.gitignore` stops it being committed, but the file's still on your computer, and it doesn't get to the server either.

**Step 2**

The program only says “I need a password”. Where it comes from is up to whoever's outside. Parameters are kept one to a shelf, with names like paths, and `/practice/CODE/db-password` is one shelf. With the type `SecureString`, it's encrypted when it's stored.

First look for one with the same name, in both places: `aws ssm describe-parameters --region us-east-1 --query "Parameters[].Name"` and `aws secretsmanager list-secrets --include-planned-deletion --region us-east-1 --query "SecretList[].Name"`. Only go on if neither has this time's run code.

I haven't seen the next command before, so just give it to me. The machine makes up the pretend password on the spot, so it never goes through the keyboard or stays in the command history: `aws ssm put-parameter --name "/practice/$RUN/db-password" --type SecureString --tier Standard --value "$(node -p 'require("node:crypto").randomBytes(12).toString("hex")')" --region us-east-1`.

If it prints a `Version`, it's been made, so put the name in the table straight away. If nothing comes back, run the command that lists parameters first. If it says it exists already, stop and change the run code. The error will tell you to add `--overwrite`. Don't, because that would write over somebody else's value. Put the Version, LastModifiedDate and LastModifiedUser in the table, from `aws ssm describe-parameters --parameter-filters "Key=Name,Option=Equals,Values=/practice/$RUN/db-password" --region us-east-1`.

Tell me only what's needed: just run `node app.js` first and see what it says. Then find a way to put the parameter's value in `DB_PASSWORD` at the moment it starts.

Hints in order: the command that gets it out is `aws ssm get-parameter --name "/practice/$RUN/db-password" --with-decryption --query Parameter.Value --output text --region us-east-1`. Don't run it alone, because it prints the password on the screen. `VARIABLE="$(command)"` puts a command's result in a variable. Written in front of `node app.js` on the same line, it's only for this one run. In a new terminal `$RUN` is empty, so paste it back from the table, `echo` it to check, and then use it.

Ask before moving on: Without a password, why does the program refuse to start, and not just start and see how it goes?

Listen for: `DB_PASSWORD="$(aws ssm get-parameter …)" node app.js`, which shows 24 characters. If it stops at the beginning, whoever's putting it online knows at once what's missing. If it starts anyway, nothing goes wrong until somebody tries to enrol.

**Step 3**

Now there's a cupboard, so see who has the key to which shelf. Have me guess first, then run `aws ssm get-parameter --name /other/db-password --region us-east-1`. That shelf doesn't exist at all. Will it say there isn't one, or that I'm not allowed?

Tell me only what's needed: write a permission for a future back end that can only read the shelf `/practice/CODE/db-password`, and can't write or delete. On paper or in a document is fine. It doesn't get added to the account. Hints in order: start from the one added this time. Leave only one `Action`. Don't end `Resource` with an asterisk.

Ask before moving on: Who should have this permission? Does the back end have to keep an AWS key of its own before it can come and get the password?

Listen for: It says no permission. AWS doesn't tell you whether it's there. The `Action` is `ssm:GetParameter`, and the `Resource` is `arn:aws:ssm:us-east-1:*:parameter/practice/CODE/db-password`. It goes on the back end's role, such as the one for EC2 or Lambda. AWS hands out its credentials and changes them by itself, so there's no need to keep another key to open the cupboard.

**Step 4**

Passwords get changed. At the moment that happens, does a program that's running know? Before making it, have me say how it's charged for and how to delete it, and only go on when I agree. Look the price up on the spot at the same time.

Run the command from step 2 that lists secrets again. Only if there's none with the same name, give me this: `SECRET=$(aws secretsmanager create-secret --name "practice/$RUN/db-password" --secret-string old-fake --region us-east-1 --query ARN --output text)`, then `echo "$SECRET"`. If it prints something starting with `arn:`, it's been made, so put it in the table straight away. If it's empty or `None`, don't make it again. Find the full ARN with `aws secretsmanager describe-secret --secret-id "practice/$RUN/db-password" --region us-east-1 --query ARN --output text`. Check this time's creation event, identity, account, Region and time, and only then `SECRET='THE_CHECKED_FULL_ARN'`, followed by `echo "$SECRET"` to compare with the table. If that isn't clear, stop and keep an eye on the cost. If it says it exists already, stop and change the run code, and leave the existing one alone. The made-up value is readable here on purpose, so we can compare.

Tell me only what's needed: use `aws secretsmanager get-secret-value --secret-id "$SECRET" --query SecretString --output text --region us-east-1` to put the value in a variable called `NOW`. Change it to `new-fake` with `put-secret-value`. Guess first, then print both `NOW` and a freshly fetched one and compare. Hints in order: `put-secret-value` needs two things, `--secret-id "$SECRET"` and `--secret-string`. When was `NOW` fetched? Think of `NOW` as a back end that's been running for three days.

What Secrets Manager has on top is changing passwords by itself and a waiting time before something's deleted, and that's what the money's for. Standard parameters in Parameter Store have no extra charge and suit settings such as addresses and switches. For things like database passwords, AWS recommends Secrets Manager.

Ask before moving on: You change the database password. How do you keep the back end from losing its connection?

Listen for: `NOW` is still `old-fake`, and only a fresh fetch gives `new-fake`. The back end should fetch it again every so often, or whenever signing in fails. Or let the old and the new password both work for a short while, and stop the old one when everything's changed over.

**Step 5**

There's no shame in a leak. Hiding one is where the trouble starts. Here's the scene. On Friday evening a colleague pushes an AWS access key to a public GitHub repository, notices ten minutes later, and says, “It's all right, I've deleted that commit.”

Tell me only what's needed: put these four in order, with reasons, and then say where to do each one. Clean up the Git history. Cancel this key and change to a new one. Find out what it's been used for. Tell the team. Hints in order: after which one is the key in a thief's hands no use? In ten minutes, somebody may have copied it already. Which one takes the longest and is the least urgent?

Ask before moving on: Why doesn't deleting the commit solve it?

Listen for: Cancel it first and tell the team straight after, then look at what it was used for, whether the bill's odd and whether there are any extra machines. Tidy the history last, then work out how to stop it happening again. Cancelling and telling the team can be done together. Cancelling is under IAM, Users, that user, Security credentials: Deactivate first, and Delete once it's certain that was the right one. What it was used for is in Event history in CloudTrail, one Region at a time, so look at several. Find extra machines with AWS Global View. Clean the history by following GitHub's instructions. What was pushed may have been copied long ago, and deleting it only means that you can't see it.

Then go through “Clean-up” one item at a time.

### Quick check answers (for the AI only)

1. No, it's still in the history. The password itself has to be cancelled.
2. As soon as something goes wrong with the back end, every password leaks with it. Give it only the one it needs.
3. Cancel it and change to a new one. Deleting the commit and changing the history come later.

### Common mistakes (for the AI only)

- Printing every environment variable to the log at startup.
- Sending an `.env` file to a chat and saying “just use this for now”.
- Putting a key in front-end code and thinking nobody can see it. Whatever the browser can get is public.

### Explain it back

What would you keep in an environment variable, in Parameter Store and in Secrets Manager? And a friend rings to say they've just pushed a key to a public repository. What do you tell them to do first?

For the AI only: An environment variable is a way to hand something to a program, not a place to keep it. Ordinary settings go in Parameter Store. Things like database passwords that have to be changed regularly go in Secrets Manager. The friend should cancel the key and make a new one right now, then tell the team and check what it was used for. Cleaning the history comes last.

### Next

CloudWatch: read logs and set an alarm
