---
name: S3: files and static pages
line: Putting things in is easy. Who gets to see them is the hard part.
need: Have done “IAM: who can do what” and have a practice identity
time: 45 min
out: A bucket that isn’t public, and a share link that expires after two minutes
where: aws-practice
paid: aws
checked: 2026-12-30
---
## Explanation

On Saturday somebody comes for the old fridge, and the new one goes in where it stood. It’s quieter, and everybody’s pleased. On Monday the school rings about the swimming carnival, and you go to look at the form. The form was on the fridge.

The teachers upload their handouts to the enrolment site, and the site keeps them on the server’s disk. It’s worked nicely for a year. One evening you change to a new machine. The site opens, enrolling works, and in the morning the English teacher wants to know where the spring handouts are. They were on the fridge.

If you lose the code, there’s a copy in the repository. Of the files people have uploaded, that was the only one.

### A place that only keeps things

So files should live apart from the machine. S3 is a place for keeping files. Change machines as often as you like, and the files stay where they are and are fetched by name.

The box you put them in is called a **bucket**. Other people can see a bucket’s name, and no two ordinary buckets in the world can share one, so the good ones like `school` went long ago. You choose the Region when you make it, and it can’t be moved later.

Each file in the box has one long name, called a **key**:

```text
handouts/2027-spring/english-01.pdf
handouts/2027-spring/maths-01.pdf
photos/open-day.jpg
```

It looks like folders inside folders, and there are no folders. The slash is only another character in the name, and the console draws folders to make you comfortable. Where it matters is here. You’d like to rename `2027-spring`, and there’s no such thing as renaming it. Every file in it has to be copied under a new name and the old one deleted.

It isn’t a hard disk either. You can’t open a file and change a line in the middle, only replace the whole thing. So handouts, photos, web pages and exported lists are at home here. Who’s enrolled in what gets changed and looked up every day, and that belongs in a database.

### From beginning to end in five commands

Follow one handout through. Don’t type this yet, because the bucket’s made up and you don’t have the permission:

```bash
aws s3 mb s3://weekend-school-handouts-ex7
aws s3 cp english-01.pdf s3://weekend-school-handouts-ex7/2027-spring/english-01.pdf
aws s3 ls s3://weekend-school-handouts-ex7/2027-spring/
aws s3 rm s3://weekend-school-handouts-ex7/2027-spring/english-01.pdf
aws s3 rb s3://weekend-school-handouts-ex7
```

`mb` makes a bucket, `cp` copies a file into it, `ls` shows what’s there, `rm` deletes a file and `rb` removes the bucket. If there’s still something in it, `rb` refuses. That stubbornness has saved a lot of people.

Two of the others aren’t stubborn at all, so watch them.

- When `cp` finds a file with the same name, it puts the new one on top without a word. If you want “don’t upload it if there’s one already”, you need another command that can take a condition.
- What `rm` deletes is gone. There’s no bin to look through, unless you turned on versioning beforehand, and storing the versions costs extra.

After copying, the two go their own ways. Fix a typo on your computer, and the one in the bucket goes on being wrong until you upload it again.

### The door’s shut

By default nobody can see into a new bucket. Send a parent the file’s address and what opens is `AccessDenied`. It isn’t broken. That’s how it should be.

The parent does need the handout, though, so write them a note:

```bash
aws s3 presign s3://weekend-school-handouts-ex7/2027-spring/english-01.pdf --expires-in 3600
```

It prints a very long address with a signature trailing behind. For an hour, whoever clicks it can see the file. This is a **presigned URL**.

There are three things to remember about the note when you write it.

- It **goes by the note, not the person**. If the parent forwards it to a group, everybody in the group can look.
- It’s good for **this one file**. The maths handout next to it still won’t open.
- Whoever signs it has to have the permission. If you signed with a temporary identity and that runs out first, the note’s no good either, even if it says there are five hours left. On the command line the longest you can write is 7 days, as of 30 December 2026. See [the official page](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html).

### Reading a sheet of paper on the bucket

A bucket can have a permission stuck on it as well. It’s written much like the ones in IAM, with one more line, `Principal`, which says who it’s for.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "AWS": "arn:aws:iam::111122223333:role/print-room" },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::weekend-school-handouts-ex7/*"
    },
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::weekend-school-handouts-ex7/photos/*"
    }
  ]
}
```

The first part is for the program in the print room, by name. In the second, `"*"` means everybody, without signing in and without knowing you. A group photo may be fine in public. Then halfway through the term somebody puts a list with phone numbers in `photos/`, and that’s public too. The sheet names a place, not the few photos that were there at the time.

Luckily a bucket has a master switch as well, called Block Public Access, and it’s on by default. While it’s on, a sheet like the second part can’t even be stuck up, and one that’s there already doesn’t count. So to know whether a bucket is public, look at both. Is there a sheet that lets everybody in, and has somebody turned the switch off?

### Where the money goes

At the listed price for `us-east-1` found on 30 December 2026, keeping 1 GB costs about 0.023 dollars a month. Two thousand handouts at 3 MB each is 6 GB, so about 0.14 dollars a month. A whole year of that won’t buy you a coffee.

The other two costs are the requests, each time something’s put in or taken out, and the traffic when people download. For your own use both are loose change. Make a big file public and have somebody post it in a busy place, and the change isn’t so loose. The numbers move, so look at [the official price page](https://aws.amazon.com/s3/pricing/).

### When you’re in a hurry

| You see | Don’t rush to | Look at |
|---|---|---|
| `AccessDenied` | Turn off the master switch | Who really needs to see it. For one person looking once, a note’s enough |
| The file’s changed and the page hasn’t | Blame the browser | Whether you uploaded it again |
| The browser downloads the page instead of showing it | Change the page | Whether the type was right when it was uploaded. A page needs `text/html` |
| `rb` says the bucket isn’t empty | Add `--force` | What’s still in there, and who put it there |

The commonest accident of all has very little to do with S3. Somebody uploads the whole project folder in one go, and there’s an `.env` in it. Look at which files you’re about to send before you send them.

The bucket will look after the files. What the web page still doesn’t have is a decent address and a little padlock. CloudFront takes care of that, standing in front.

## Topic · S3: files and static pages

### Before we start

1. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
2. Do you still have the practice identity? Can you write very simple HTML?

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first.
- **Which step might start costing money:** From the first `aws s3` command in step 1, because S3 charges even for requests, until the bucket's been deleted. It charges for three things: how much is stored, how many requests, and how much is sent out. At the listed prices found on 30 December 2026, 1 GB in `us-east-1` is about 0.023 dollars a month, and a thousand requests of the kind that make a bucket, upload or list are about 0.005 dollars. There are only two small files here, so doing it once comes to less than 0.01 dollars before tax.
- **If I have to leave halfway:** Delete however many files got into the bucket, by the table. None is fine too, and there's no need to upload the rest. Then delete the bucket, and take back the permission last.
- **Look the next day:** Is the S3 line on the bill still going up? Is the name in the table really gone from the list of buckets?
- Storing isn't the expensive part. People downloading something public over and over is. So we don't make anything public here.
- Prices change, and they differ between Regions. Before step 1, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, explain it without doing it. Step 4 works by reading the permissions, and I can learn the ideas just as well.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- Upload only made-up practice files. No identity papers, CVs or company files.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID, and everything after the `?` in a share link.

### Keep a record

**Choose a run code first.** It's the date plus three random lower-case letters, such as `1227kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| Start | Inline permission | `practice-s3-CODE` | It has no ID, so write the name |
| 1 | Bucket | `weekend-school-practice-CODE` | Its name is its ID, so write it in full |
| 2 | Files in the bucket, one row as each one goes in | `index.html`, `style.css` | The `ETag` printed after uploading |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The folder and the temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write “to check”. Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked “to check” with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

The files all go in `aws-practice` in CloudShell, not on your own computer. Sign in with the practice identity, choose the Region `us-east-1` and open CloudShell. If you don't have this folder yet, run this first.

```bash
mkdir aws-practice &&
cd aws-practice
```

Then make a folder just for this time. Change the first line to your own run code. If it says the folder exists, choose another run code.

```bash
RUN=1227kqx &&
mkdir ~/aws-practice/site-$RUN &&
cd ~/aws-practice/site-$RUN
```

Once that works, paste in these two files together:

```bash
cat > index.html <<'EOF'
<!doctype html>
<html lang="en">
  <meta charset="utf-8">
  <title>Weekend school</title>
  <link rel="stylesheet" href="style.css">
  <h1>Weekend English</h1>
  <p>3 places left on Saturday morning.</p>
</html>
EOF
cat > style.css <<'EOF'
body { font-family: sans-serif; margin: 3rem; background: #f3ece2; }
h1 { color: #a14a2a; }
EOF
```

Before step 1, the practice identity needs one more inline policy for a while, called `practice-s3-CODE`. To add it, sign in as the administrator in a private browser window (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first). **Before adding anything, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If you've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop. It may be left over from last time, or something else may be using it. Find out before you start. Then change both `CODE`s below to your own and save it:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListAllMyBuckets",
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:CreateBucket",
        "s3:DeleteBucket",
        "s3:ListBucket",
        "s3:GetBucketLocation",
        "s3:GetBucketPublicAccessBlock"
      ],
      "Resource": "arn:aws:s3:::weekend-school-practice-CODE"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::weekend-school-practice-CODE/*"
    }
  ]
}
```

It can only touch this one bucket, and it hasn't been given anything that makes a bucket public. Take it back once the bucket's deleted and you've checked.

If yours is the new kind of account that signs in with Google or GitHub, you don't add this. Use your own identity. Use the Region AWS gave you, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) You've just made a bucket. If somebody knows its name, can they see the files in it?
2. (Step 3) You want one person to see one file for ten minutes. How?
3. (Step 4) What's the worst that could happen if you make a bucket public?

### Goals

- Make a bucket, upload files, list them and delete everything, all with commands.
- Show somebody a file for a while without making the bucket public.
- Read a bucket's permission and tell whether it's open to everybody.

### Leave out

Using S3 directly as a public website, the cheaper kinds of long-term storage, versioning, uploading big files in parts.

### References

AWS, not overwriting a file with the same name: <https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html>

AWS, making a bucket, and what happens if you already have it: <https://docs.aws.amazon.com/AmazonS3/latest/API/API_CreateBucket.html>

AWS, bucket names: <https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucketnamingrules.html>

AWS, blocking public access: <https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html>

AWS, share links that expire: <https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html>

AWS, what has to change to make a site public: <https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteAccessPermissionsReqd.html>

AWS, deleting a bucket: <https://docs.aws.amazon.com/AmazonS3/latest/userguide/delete-bucket.html>

AWS, example permissions for S3: <https://docs.aws.amazon.com/AmazonS3/latest/userguide/example-policies-s3.html>

AWS, S3 prices: <https://aws.amazon.com/s3/pricing/>

Safety check (2026-12-30), deleting by ETag: <https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-deletes.html>

Checking a bucket's policy: <https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetBucketPolicy.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make a bucket and see what it blocks by default | It's in the list of buckets, and all four switches that block public access are `true` |
| 2 | Upload the two web page files, then list them to check | Exactly two files are listed, and nothing like `server.js` has gone along with them |
| 3 | Open the file's address directly first, then make a share link that lasts two minutes | Directly, there's no permission. The share link opens. When the time's up, the same link doesn't open either |
| 4 | Read two bucket permissions, pick the one that makes it public and say what follows from it, without running it | You picked the right one and can point to the line. You can name at least two things that could go wrong |
| 5 | Delete everything by following “Clean-up” and take the permission back | You've looked in two places and the bucket in the table is gone. `aws s3 ls` has no permission again |

### Clean-up

Do this first when we're finishing, before the chat is closed. Have me confirm each item and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today.

- **Look first**, pasting the bucket's name into every command from the table: `aws s3api list-objects-v2 --bucket NAME_IN_THE_TABLE --query "Contents[].[Key,ETag]" --output text`. In each line printed, the name and the `ETag` should be the same as in the table. `None` means it's empty. If there's something extra, or something doesn't match, stop and find out who put it there.
- **Delete the files:** Only the ones that were uploaded this time, one by one, with `aws s3api delete-object --bucket NAME_IN_THE_TABLE --key index.html --if-match '"THIS_FILE_ETAG"'`. Inside the single quotes goes the real value from the table, with its double quotes. For `style.css`, change the file name and use its own value. Skip what was never uploaded. If it says 412, or the command isn't supported, or the result isn't clear, stop and check again. Don't take the condition off.
- **Delete the bucket:** `aws s3 rb s3://NAME_IN_THE_TABLE`. If there's still something in it, it refuses. That's a good thing, so don't add `--force`.
- **Check it's really gone:** Run `aws s3 ls`. It has to print a list, and the name isn't in it. An error doesn't count, because having no permission or no connection gives an error too.
- **Look again from somewhere else:** Open S3 in the administrator window. It lists the buckets in all Regions at once, and the name in the table must not be there.
- The next topic, “CloudFront and a domain name”, makes a new bucket, so there's no need to keep this one.
- **Take back the permission:** In the administrator window, delete the inline policy `practice-s3-CODE` from the practice identity. What's left should be the same as what you copied down at the beginning.
- **Check it's really been taken back:** Wait a few seconds, then run `aws s3 ls` in CloudShell. It should have no permission (`AccessDenied`). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the S3 line. Whether something's been deleted is decided by what you see in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.

### Tutor notes and answer key (for the AI only)

**Step 1**

A bucket is a big box for files. It isn't a hard disk and has no real folders. Each file has one long name, called a key. No two ordinary buckets in the world can share a name, and the name appears in web addresses, so don't put a real person's or company's name in it. Once a bucket's deleted, somebody else can take the name. Before making it, have me say how it's charged for and how to delete it, and only go on when I agree.

I haven't seen these commands before, so just give them to me, to be run one at a time:

- `BUCKET="weekend-school-practice-$RUN"`, then `echo "$BUCKET"` to see that the run code's in it
- `aws s3 ls`, and only go on if it prints a list without this name in it
- `aws s3 mb "s3://$BUCKET" --region us-east-1`, and fill in the table when it prints `make_bucket`

Why look first: in `us-east-1`, making a bucket you already own can succeed, and it also resets the access control list. If there's no result from making the bucket, have the administrator check the `CreateBucket` record from this time and who owns the bucket. One more name in a list isn't enough. If there's no result from an upload, list the objects first, check what's in them and where they came from, and only then fill in the ETag. If it can't be settled, stop.

Then run `aws s3api get-public-access-block --bucket "$BUCKET"` and look at the four switches.

Hints: if it says the name's taken, finish off the old table first, change the run code along with the permission and the folder, and search again. If there's no permission, stop. After switching terminals, check the account and the Region, put `RUN` and `BUCKET` back from the table and check that they belong together. After `cd ~/aws-practice/site-$RUN` succeeds, look at `pwd`, then at what's in the two files. If the path's wrong, a file is a link or there's something else in it, stop.

Ask before moving on: Who set those four to `true`? If somebody gets a permission wrong later, do they still help?

Listen for: AWS sets them by default when it makes a bucket. They do help. They overrule the permission that's wrong, like a master switch.

**Step 2**

Uploading makes a copy, and after that each one's on its own. Before every upload, check the account, the Region and this time's bucket, then check the real path with `pwd -P`. Make sure neither file is a link, and that I've opened them and they hold only what was written this time.

Just give me the command for the first file: `aws s3api put-object --bucket "$BUCKET" --key index.html --body index.html --content-type text/html --if-none-match "*"`. The last part says not to upload if the bucket already has that name. Put the `ETag` it returns in the table. It helps notice when the contents change. It doesn't prove who uploaded them.

Tell me only what's needed: upload `style.css` the same way, then list them with `aws s3 ls "s3://$BUCKET/"`. Hints in order: three places have to change, `--key`, `--body` and `--content-type`. The type of a style file is `text/css`. If it says `PreconditionFailed`, the bucket already has one with that name. List them and check against the table, and don't take off the last part to force it.

There are commands that upload a whole folder at once. Don't use one yet. The real accidents are mostly an `.env`, or an entire project, going up with everything else.

Ask before moving on: You change `index.html` in CloudShell. Does the one in the bucket change?

Listen for: No, it has to be uploaded again.

**Step 3**

Every file in a bucket has an address of its own. Have me guess first, then open `https://BUCKET_NAME.s3.us-east-1.amazonaws.com/index.html` in my own browser. I haven't seen the next command, so just give it to me: `aws s3 presign "s3://$BUCKET/index.html" --region us-east-1 --expires-in 120`, where 120 is seconds.

The link carries a signature. Whoever has it can look until it expires, and nobody asks who they are. So don't post it in a group, and don't paste it to the AI. Hints in order: the link's very long, so copy all of it. If a piece is missing it'll say the signature's wrong. The page looks very plain when it opens. Don't fix anything yet, and see which file didn't arrive. Wait two minutes and refresh.

Ask before moving on: Why has the page from the share link got no colours?

Listen for: Opened directly it's `AccessDenied`. The link signs one file, `index.html`. When the browser goes to get `style.css` there's no signature, and it's turned away. So this is good for showing somebody one file and not for a whole site. That's the next topic.

**Step 4**

A lot of the news about leaked data comes down to the wrong sheet of paper stuck up and one switch turned off. Show me both, and don't run either. Don't say which one has the problem.

First:

```json
{
  "Effect": "Allow",
  "Principal": { "AWS": "*" },
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::BUCKET_NAME/*"
}
```

Second:

```json
{
  "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::111122223333:root" },
  "Action": ["s3:GetObject", "s3:PutObject"],
  "Resource": "arn:aws:s3:::BUCKET_NAME/*"
}
```

A bucket can carry a permission itself. It has one more line than the IAM kind, `Principal`, which says who it's for. Hints in order: of the four lines in each, which one says who? What does the star in the first mean, and whose are the 12 digits in the second? Sticking up the first isn't enough by itself, so which switches from step 1 would have to be turned off first?

Ask before moving on: A colleague says “Make it public for now, so it's easier to test.” What do you say?

Listen for: The first is the public one. `{ "AWS": "*" }` is the same as plain `"*"`. It means everybody, not “people in AWS”. The second is for the one account 111122223333, which then shares it out among its own people. It allows writing as well, so find out whose account that is before giving it. The first can't even be saved until the switches that block public access are off. What follows: whatever's put in later is public too. Programs will find it, and once it's been saved elsewhere there's no getting it back. Others keep downloading and I pay for it. For testing, use a share link. For a site, keep the bucket private and put CloudFront in front.

**Step 5**

Take everything out of the box, then throw away the box, then hand back the key. Tell me only what's needed: go through “Clean-up” one item at a time and say what I see each time. Hints in order: paste the names in the commands from the table and don't rely on variables. If it says the bucket isn't empty, list what's left and find out whose it is. Take the permission back last.

Ask before moving on: The bucket's gone from both places. Why look at the bill again in a few days?

Listen for: The bill comes late. A last look tells me whether I've missed another Region or another bucket.

### Quick check answers (for the AI only)

1. No. By default nothing's public.
2. Make a share link that expires in ten minutes.
3. Everybody can download it, copies that people save can't be taken back, and I pay for the traffic.

### Common mistakes (for the AI only)

- Seeing `AccessDenied` and turning off the switches that block public access. Think first about who should see it.
- Uploading all of `aws-practice`.
- Adding `--force` when the bucket won't delete. It deletes everything inside as well.

### Explain it back

Profile pictures and payslips are both kept in S3. How would you handle who can see which? And how do you give one person a private file?

For the AI only: Two buckets, neither public. Everybody sees the pictures through CloudFront. For a payslip, check the sign-in and the permission first, then give that person a link that expires soon. A presigned URL opens for anybody who has it, so keep the time short.

### Next

CloudFront and a domain name
