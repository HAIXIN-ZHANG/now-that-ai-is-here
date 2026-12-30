---
name: CloudFront and a domain name
line: Put the page close to people, and keep the storeroom locked.
need: Have done “S3: files and static pages”. This makes a new bucket, so the old one isn’t needed
time: 70 min, about 15 of it waiting for changes to take effect
out: A small site with HTTPS and a bucket that isn’t public, and a drawing of how a domain name points to it
where: aws-practice
paid: aws
checked: 2026-12-30
---
## Explanation

The club’s Christmas picnic has moved from the bottom oval to the top one. You fix it on the web page, refresh, and there it is. Top oval.

Ten minutes later a friend rings. They’re standing on the bottom oval with a potato salad.

You look at your screen again. Top oval. They read you theirs. Bottom oval. You’re both looking at the same address.

### The papers have already gone out

A newspaper gets printed overnight and dropped off at newsagents all over the place, so in the morning you can buy one round the corner instead of driving to the printer. If somebody notices a mistake at six, the printer can fix it on the spot. The pile on the newsagent’s counter is still wrong.

CloudFront is a great many newsagents, all over the world. Your page is in an S3 bucket, and that’s the printer. When somebody wants to look, the request goes to the nearest shop first. If the shop has a copy, it hands it over. If it doesn’t, it fetches one from the bucket and keeps it for the next person.

What your friend was reading came off the counter.

How long is a copy kept? If the file in the bucket doesn’t say, and nothing else has been set, it’s 24 hours by default ([the official explanation](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html), looked up on 30 December 2026).

### How to tell which copy you’ve got

No need to guess. It says so at the top of the reply. Ask for the address with `curl -I`, which shows only the top and not the page itself. The figures below are made up:

```text
HTTP/2 200
last-modified: Tue, 15 Dec 2026 09:12:40 GMT
x-cache: Hit from cloudfront
age: 4210
```

`Hit` means it came off the counter, and `age` says it had been sitting there for 4210 seconds, a bit over an hour. If it says `Miss`, it’s just been fetched from the bucket.

Your own browser keeps a copy too. If `curl` shows the new one and the browser the old one, that’s the paper on your own kitchen table. Do a hard refresh.

### Two ways to change the paper

**Tell the newsagents to throw the old ones out.** This is called an invalidation. You tell CloudFront not to hand out what it’s kept for a certain path any more, and to fetch a new one from the bucket next time somebody asks. It suits a change now and then.

**Give the new one a new name.** The style file is called `picnic.8f3a.css`, and when what’s inside changes, so does the name, to `picnic.c21d.css`. The page asks for the new name, no shop has it on the counter, so it gets fetched. The old one can stay there. Nobody’s going to ask for it. AWS recommends this way for files that change often.

One name can’t change, though, and that’s the front page, `index.html`. So the usual arrangement is that everything else gets a changing name and may be kept as long as you like. The front page is only kept for a short while, or thrown out each time you publish.

### The bucket stays locked

The whole world can see the page, and the bucket still doesn’t have to be public. Its permission says that only this one distribution of mine may come and fetch. The pass that lets it in is called OAC. Anybody who goes to the bucket’s own address finds the door shut.

Only the back door is locked, mind you. At the newsagent’s, anybody who can name a thing gets it. Put a draft, a list of names or some unpublished photos in this bucket, and you’ve as good as sent them to the paper.

### From a name to a page

CloudFront gives you an address that starts with a string of meaningless letters. To use a name of your own you need a few things together. Follow one visit and you’ll see who looks after which part.

| How far you’ve got | Who looks after it | What you see if this part breaks |
|---|---|---|
| Typed in `picnic.example` | The domain name, rented by the year | Nobody renewed it, and the site can’t be found |
| The name becomes an address | DNS, a table for looking things up | It points somewhere else. Or it’s just been changed, and the news hasn’t got round |
| Making sure it’s really the right one | The certificate | The browser stops you with a page saying the connection isn’t secure |
| Getting the page | CloudFront, or the bucket if it hasn’t got it | Old contents, or a 403 |

One thing about the certificate has held a lot of people up. If it’s for CloudFront, you have to request it in `us-east-1`. It makes no difference whether your bucket’s in Tokyo or Sydney. Request it anywhere else and, when you come to set things up, it simply isn’t in the list.

About that 403. It looks as though a permission’s broken, and sometimes it’s only a file name with a typo. So as not to tell strangers what it does and doesn’t have, the bucket says “not allowed” to everything. Check the name first. Capitals count.

Your friend made it to the picnic, by the way. The potato salad had seen both ovals.

## Topic · CloudFront and a domain name

### Before we start

1. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
2. Did you delete the bucket from the last topic? We won't use it. We'll make a new one.
3. Do you have seventy minutes now? Deleting has to take effect as well, so you can't wander off for long in the middle.

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first.
- There are two ways to pay for CloudFront: by use (pay-as-you-go), and a flat monthly plan. **For practice, only use pay-as-you-go.** A flat plan has to be cancelled before you can delete anything, and it always comes with some protection called WAF, which is charged for separately after you cancel. If the page only offers flat plans, stop here and explain the rest with drawings.
- **Which step might start costing money:** From the first `aws s3` command in step 1, since S3 charges for requests too. Two small files come to less than 0.01 dollars. Then from making the distribution in step 2. On 30 December 2026, pay-as-you-go included 1 TB sent out and ten million requests a month at no charge, counted for the whole account, and these steps use a tiny part of it.
- **If I have to leave halfway:** If I only got as far as step 1, delete however many files got into the bucket, by the table, without uploading the rest, then delete the bucket. If there's a distribution, check that the ID is this time's and then disable it. Until that's got round it may still open in some places, and copies people have already downloaded won't disappear. Disabled isn't deleted, so put a day in the calendar for coming back to delete it, and keep the bucket until then. Take back the temporary permissions first. When I come back, check the permissions as they are then and add only the ones the clean-up still needs.
- **Look the next day:** Are the CloudFront, S3 and WAF lines on the bill still going up? Are the distribution and the bucket in the table really gone?
- Don't turn on WAF protection. With pay-as-you-go it costs extra if it's turned on by mistake. AWS has announced that its pricing changes on 1 February 2027, so read the price page for the date of use.
- **We talk about a domain name, and don't buy one.** Domains are paid for by the year, and keeping one in Route 53 is about 0.50 dollars a month. We turn on neither here.
- Prices change, and they differ between Regions. Before making anything, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- Start the clean-up the same day. If something can't be fully deleted yet, write down what it costs, the next day it can be deleted and who'll do it. Don't take disabling for settling up.
- If I don't want to spend anything, only do step 4, which doesn't need an account. Explain the others with drawings, and write down that we didn't do them.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- **This topic makes an address the whole world can open.** Only two files may be public, `index.html` and `style.css`, and both hold made-up practice text. List them and check before making the distribution.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID.

### Keep a record

**Choose a run code first.** It's the date plus three random lower-case letters, such as `1227kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| Start | Two permissions | `CloudFrontFullAccess`, `practice-cloudfront-CODE` | They have no ID, so write the names |
| 1 | The new bucket | `weekend-school-practice-CODE` | Its name is its ID, so write it in full |
| 1 | Files in the bucket, one row as each one goes in | `index.html`, `style.css` | The `ETag` printed after uploading |
| 2 | Distribution | `practice-site-CODE` | The distribution ID, starting with `E`, and its address |
| 2 | The pass (OAC) | Its automatic name, and “new” or “there before” | Its own ID |
| 2 | WAF web ACL | Protection wasn't turned on, so it should say “none” | If the distribution's details do show one, write its ARN |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The folder and the temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write “to check”. Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked “to check” with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

Sign in with the practice identity, choose the Region `us-east-1` and open CloudShell. We don't use the page from the last topic. We write a new one, so that changing it doesn't touch the old one. If you don't have this folder yet, run this first.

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

Before step 1, the practice identity needs two more permissions for a while. To add them, sign in as the administrator in a private browser window (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first). **Before adding anything, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If you've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop. It may be left over from last time, or something else may be using it. Find out before you start.

| Permission added for now | Why | When to take it back |
|---|---|---|
| `CloudFrontFullAccess` | Making, changing, disabling and deleting the distribution | Once the distribution and the bucket are both confirmed deleted |
| Inline policy `practice-cloudfront-CODE`, shown below. Change both `CODE`s to your own | Making this time's bucket, uploading files, and letting CloudFront read it. The last part is meant to stop plans with a monthly fee. We haven't tested that, so still read carefully before you click | The same |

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
        "s3:GetBucketPublicAccessBlock",
        "s3:GetBucketPolicy",
        "s3:PutBucketPolicy"
      ],
      "Resource": "arn:aws:s3:::weekend-school-practice-CODE"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::weekend-school-practice-CODE/*"
    },
    {
      "Effect": "Deny",
      "Action": "pricingplanmanager:ApprovePaidSubscription",
      "Resource": "*"
    }
  ]
}
```

If yours is the new kind of account that signs in with Google or GitHub, you don't add these. Use your own identity. Put the bucket in the Region AWS gave you, and change every `us-east-1` below. CloudFront is global and has no Region.

### Quick checks

1. (Step 2) With CloudFront in front, does the bucket have to be public?
2. (Step 3) You've changed the page and uploaded it, and other people still see the old one. Why?
3. (Step 4) You've bought a domain name. How do you make it point to your site?

### Goals

- Let everybody see the site while the bucket isn't public, and say who's handing things over in between.
- Tell whether a visit was served from nearby or fetched from the storeroom.
- Explain what a domain name, DNS and a certificate each look after.

### Leave out

Putting a back end behind CloudFront, WAF's rules, running code at the edge, really buying a domain name.

### References

AWS, making a distribution: <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/GettingStarted.SimpleDistribution.html>

AWS, not overwriting a file with the same name: <https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html>

AWS, flat monthly plans: <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html>

AWS, letting only CloudFront read the bucket: <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html>

AWS, which page to give for the bare domain: <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DefaultRootObject.html>

AWS, throwing out old copies: <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html>

AWS, what an invalidation costs: <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/PayingForInvalidation.html>

AWS, using your own domain name: <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/CNAMEs.html>

AWS, which Region the certificate goes in: <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html>

AWS, deleting a distribution: <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowToDeleteDistribution.html>

Prices, CloudFront: <https://aws.amazon.com/cloudfront/pricing/pay-as-you-go/>

Prices, S3: <https://aws.amazon.com/s3/pricing/>

Prices, Route 53: <https://aws.amazon.com/route53/pricing/>

Safety check (2026-12-30), deleting by ETag: <https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-deletes.html>

Checking a bucket's policy: <https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetBucketPolicy.html>

The change to WAF pricing: <https://aws.amazon.com/waf/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make a new bucket that isn't public, and put in the two web page files by name | Exactly two files are listed. Opening the bucket's address directly has no permission |
| 2 | Make a distribution and have CloudFront read this bucket | It opens at the `cloudfront.net` address, with colours, over `https`. The bucket's own address still has no permission |
| 3 | Change one sentence and upload it, see why the old one's still there, then have it updated | You can say which copy you saw just after the change, and why. After the update, you see the new one |
| 4 | Draw the way from typing a domain name to seeing the page, without buying one | The domain name, DNS, CloudFront, the bucket and the certificate are all in it, and you can say what each one looks after |
| 5 | Disable, delete and take the permissions back | You've checked every item in the clean-up and pasted the results |

### Clean-up

Step 5 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today. **Delete the distribution first, then the bucket.**

- **Disable:** In CloudFront, Distributions, match the distribution ID in the table, select it, then Disable. The status says Disabled straight away, but it hasn't got round everywhere yet. Wait until Last modified changes from Deploying to a date, which takes a few minutes.
- **A flat plan:** Following the steps, we never chose one, so skip this. If one was chosen by mistake, cancel it in the distribution (Cancel plan) first. It can only be deleted once the cancellation takes effect. A free one stops at once. A paid one runs to the end of the billing period, so come back that day to delete it.
- **Delete:** Check the distribution ID, that disabling has got round everywhere, and that there's no flat plan still in effect. Then click Delete. If the button's still grey, check the status and the permission first, and don't change other distributions.
- **WAF:** If the table says “none”, skip this. If it was turned on by mistake when the distribution was made, its ARN is in the table. In WAF in the administrator window, choose Global (CloudFront) as the Region and match the ARN. Delete it only when it's certain it was made this time and no other distribution is connected to it. If I can't be sure it's from this time, write “to check” and don't delete it.
- **CloudFront's pass (OAC):** Origin access is on the left. If the table says “new”, match the ID, and delete it only if no other distribution uses it. If it was there before, or it says a distribution still uses it, keep it. It costs nothing.
- **The bucket:** `aws s3api list-objects-v2 --bucket NAME_IN_THE_TABLE --query "Contents[].[Key,ETag]" --output text`. Check each item against the table, and stop if there's something extra or something's changed. Delete only what was uploaded this time, one by one, with `aws s3api delete-object --bucket NAME_IN_THE_TABLE --key index.html --if-match '"THIS_FILE_ETAG"'`. Inside the single quotes goes the real value from the table, with its double quotes. For `style.css`, change the file name and use its own value. Skip what was never uploaded. If it says 412, or the command isn't supported, or the result isn't clear, stop and check again. Don't take the condition off. Only when the bucket's empty, run `aws s3 rb s3://NAME_IN_THE_TABLE`, without `--force`.
- **Check they're really gone:** The distribution ID in the table isn't in the list of distributions. `aws s3 ls` prints a list without the bucket's name in it. A page that won't open or a command with an error only shows that it didn't work this once. It doesn't prove anything's been deleted.
- **Look again from somewhere else:** In the administrator window, look at both CloudFront and S3. Everything in the table is gone.
- **Take back the permissions:** Once all that's confirmed, remove `CloudFrontFullAccess` from the practice identity, only if it was added this time, and delete the inline policy `practice-cloudfront-CODE`. What's left should be the same as what you copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws cloudfront list-distributions` and `aws s3 ls` in CloudShell. Neither should have permission (`AccessDenied`). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the CloudFront, S3 and WAF lines. Whether something's been deleted is decided by what you see in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.

### Tutor notes and answer key (for the AI only)

**Step 1**

Stock the storeroom first, with the door locked. Always make a new bucket this time and don't use any older one. Once a bucket's connected to CloudFront, everything in it may be opened from outside, and nobody remembers everything they've ever put in an old bucket. After switching terminals, check the account and the Region. If the bucket's been made, put `RUN` and `BUCKET` back from the table and check that they belong together. After `cd ~/aws-practice/site-$RUN` succeeds, look at `pwd`, then at what's in the two files. If the path's wrong, a file is a link or there's something else in it, stop.

I've seen the commands in the last topic, so just give them to me, to be run one at a time:

- `BUCKET="weekend-school-practice-$RUN"`, then `echo "$BUCKET"`
- `aws s3 ls`, and only go on if it prints a list without this name in it
- `aws s3 mb "s3://$BUCKET" --region us-east-1`, and fill in the table once it's made
- Before every upload, check the account, the Region and this time's bucket, then the real path with `pwd -P`. Make sure neither file is a link, and that I've opened them and they hold only what was written this time.
- `aws s3api put-object --bucket "$BUCKET" --key index.html --body index.html --content-type text/html --if-none-match "*"`
- The same again with `--key` and `--body` changed to `style.css` and `--content-type` to `text/css`

Put the `ETag` in the table after each upload. `PreconditionFailed` means the condition wasn't met, so stop. If there's no result from making the bucket, have the administrator check the `CreateBucket` record from this time and who owns the bucket. One more name in a list isn't enough. If there's no result from an upload, list the objects first, check what's in them and where they came from, and only then fill in the ETag. If it can't be settled, stop.

Ask before moving on: What ways do we have now to let a friend see this page, and what's wrong with each?

Listen for: Make the bucket public, and anybody can go through it, with no ready-made HTTPS address. A share link expires, and can't get the styles. So we need a third way.

**Step 2**

CloudFront is a lot of small shops all over the world. A customer goes to the nearest, and only if it hasn't got the thing does it go back to my storeroom. A distribution is the settings for that set of shops, and once it's made the whole world can open it.

Before making it, write down the IDs of any OACs and the ARNs of any web ACLs already there. Go back to this time's folder and check what's in the files. Run `aws s3api list-objects-v2 --bucket "$BUCKET" --query "Contents[].[Key,ETag]"`, and only go on if it's just `index.html` and `style.css` with the right ETags. Then run `aws s3api get-bucket-policy --bucket "$BUCKET"` and accept only a clear `NoSuchBucketPolicy`. Have me read out the bucket and file names and confirm “these two will be public”.

Tell me only what's needed: make a distribution in CloudFront called `practice-site-CODE`, with S3 as the origin. Before submitting, check the full name of the chosen bucket and the account against the table. Use the recommended settings, let CloudFront change the bucket's permission by itself, choose pay-as-you-go, and don't turn on protection.

Hints in order: when the page asks for a pricing plan, look for pay-as-you-go. That page changes often. If it isn't there, don't make the distribution, and don't click any of the others. For the origin, don't choose a “website endpoint”. Use Browse S3 to choose the bucket. Once Create's been clicked, fill in the table at once without waiting for it to take effect: the distribution ID, then look at its Origins to see which OAC it uses and copy that ID from Origin access. If it's one we wrote down earlier, it was “there before”. Then see whether a web ACL is connected. If nothing comes back, have the administrator check the distribution ID, Origin, OAC and web ACL in the creation record, and don't make another until that's settled. If the wrong origin was chosen, disable this distribution first and have the administrator check what was made public and which permission was added by mistake. Wait until Last modified shows a date, then open `https://DISTRIBUTION_DOMAIN/index.html`.

If it opens with no permission, the bucket's permission probably wasn't changed automatically. Look with `aws s3api get-bucket-policy --bucket "$BUCKET"`. Only a clear `NoSuchBucketPolicy` means there isn't one yet. In that case, the permission can be copied from the distribution's Origins. Check that it only lets this distribution read this time's bucket, save it in a file, look once more that there's still no policy, and only then put it up with `put-bucket-policy`. If there is one already, or the error's a different one (no permission, no connection), stop and don't put it up. It would replace the whole of what's there.

Next have me type only the domain, with nothing after it. There'll be no permission, because nobody said which page to give. In the distribution's settings, write `index.html` in Default root object, without a slash in front, and wait for it to take effect again.

Ask before moving on: The bucket still isn't public. Why can CloudFront read it?

Listen for: The bucket's permission says only the CloudFront service may read it, and only on behalf of this one distribution. Anybody going to the bucket directly is still stopped. The pass is called OAC (origin access control). It locks the bucket's door. Coming through the distribution's address, anybody can see whatever's in the bucket, so that's why we list it first.

**Step 3**

Once a site's up, it always needs changing. Change “3 places left” to “2 places left” and upload it again. First check this time's path and files, the distribution's Origin and both ETags in the bucket again. Change only our own ordinary file: `sed -i "s/3 places left/2 places left/" index.html`, then `aws s3api put-object --bucket "$BUCKET" --key index.html --body index.html --content-type text/html --if-match '"ETAG_IN_THE_TABLE"'`. The last part says to replace it only if what's in the bucket is still the one in the table. Put the new `ETag` in the table. Have me guess how many places I'll see when I refresh.

Explain after I've seen the result. Shops keep stock. The file doesn't say how long it may be kept, and with the recommended settings the default is a day. That's a default, not a limit. If it's written down, it can be longer, and something nobody asks for may be thrown out early. So I'll most likely see the old one, and seeing the new one wouldn't be strange either. `curl -sI https://DOMAIN/index.html` looks only at the envelope of the reply. On the `x-cache` line, Hit is what the shop had, and Miss is fetched from the storeroom.

Hints in order: is the one in the bucket new? Look with `aws s3 cp "s3://$BUCKET/index.html" -`, where the `-` at the end means print it on the screen. If the bucket's new and the page is old, where's the old one being kept? Making the shops throw out old stock is called an invalidation: `aws cloudfront create-invalidation --distribution-id DISTRIBUTION_ID --paths "/index.html"`. My own browser keeps a copy too, so if something looks wrong do a hard refresh first, or look with `curl`.

Ask before moving on: Do you have to throw out old stock every time you change a style? Is there another way?

Listen for: Front-end build tools add some letters to the file name, such as `style.a1b2.css`. When the contents change so does the name, and nothing has to be thrown out. Only something like `index.html`, whose name stays the same, should be kept for a shorter time or thrown out when publishing. The first thousand paths a month are free, counted for the whole account.

**Step 4**

Nobody can remember `d111.cloudfront.net`. A domain name is the number on the gate, for people to read. Three things each look after one part. A domain is a rented name, paid by the year. DNS is directory enquiries, turning a name into where to find it. A certificate proves “this name's really mine”, and without it there's no `https`. Have me run `nslookup www.wikipedia.org` in a terminal to see how directory enquiries answers.

Tell me only what's needed: draw the way from typing `weekend-school.example` to seeing the page, label everything, then write down the four things I'd do if I really had bought the domain. Hints in order: what does the browser need to know first? Does the name point to the bucket or to CloudFront? The certificate comes from ACM at AWS, and in which Region do you request one for CloudFront?

Ask before moving on: The domain expires and nobody renews it. What happens to the site? Are the bucket and the distribution still there?

Listen for: The four things: buy the domain. Request a certificate in `us-east-1` and prove the domain's mine. Add the domain to the distribution and choose the certificate. Point the domain to the distribution's address in DNS. If the domain expires, the bucket and the distribution are both still there, only nobody can find them, and somebody else may buy the name.

**Step 5**

Shut the shops first, then empty the storeroom. Tell me only what's needed: go through “Clean-up” one item at a time, and for each one say where to look and what I see. Hints in order: if the delete button's grey, see whether disabling has taken effect. Don't close the page while waiting. I can finish the drawing from step 4. The bucket goes after the distribution, and the permissions last.

Ask before moving on: The distribution's disabled and not deleted. Can anybody still open the page now? And why delete it?

Listen for: While it's getting round it may still open. Only afterwards does this distribution stop giving out anything new. But it's still there with its settings, and one wrong click could turn it on again. The bucket's also still charging for storage.

### Quick check answers (for the AI only)

1. No. Have the bucket accept only this one distribution.
2. Most likely CloudFront still has the old one. With no time written down, it's kept for a day by default. Invalidate it, or change the file's name.
3. Request a certificate, add the domain to the distribution, then point the domain there in DNS.

### Common mistakes (for the AI only)

- Using an old bucket that has held other things, because it's quicker.
- Seeing “no permission” and making the bucket public. Check first whether the bucket's permission names this distribution.
- Deleting the bucket while the distribution's still on.
- Changing a setting, looking at once, before it's taken effect, and then changing something else.

### Explain it back

Why not simply make the bucket public? What does putting CloudFront in front do for you? And after you publish a change, what do you say to someone who can still see the old page?

For the AI only: The bucket isn't public and there's only one way in. There's HTTPS and a domain of your own. It's closer to the visitors, and the storeroom is asked less often. The old page is a copy kept nearby or in their own browser, so invalidate that path, or give changed files new names, and have them do a hard refresh.

### Next

Lambda: functions without a server to look after
