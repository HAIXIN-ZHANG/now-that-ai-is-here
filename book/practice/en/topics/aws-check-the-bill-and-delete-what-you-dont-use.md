---
name: Check the bill and delete what you don’t use
line: Are all the lights off? Walk round once more before you leave.
need: Have an AWS account, have done at least one earlier topic that costs money, and still have the notes from it
time: 45 min
out: A list of what’s in your own account, each with keep or delete beside it, and a ten-minute habit once a month
paid: aws
checked: 2026-12-30
---
## Explanation

There’s $9.99 on the credit card bill, to a company whose name is a row of capital letters. You look at it for ten minutes before it comes back to you. Last winter, seven days free, you were going to learn some Italian before the holiday.

The app went from your phone long ago. So did the Italian. The subscription’s still here.

It’s the same in the cloud. You remember “that day I followed along with something”. The bill remembers a machine, a disk and a key, and it’s been counting from that day to this.

### It doesn’t speak English, but it has its rules

A line on the bill is roughly three things: which service, what the usage is called, and how much. Here’s a made-up one, from somebody who’s been learning AWS for a while, for December:

| Service | Name of the usage | How much | Dollars |
|---|---|---|---|
| Elastic Compute Cloud | `BoxUsage:t3.micro` | 1104 hours | 11.48 |
| Elastic Compute Cloud | `APS2-EBS:VolumeUsage.gp3` | 8 GB for a month | 0.77 |
| EC2 Container Registry | `TimedStorage-ByteHrs` | 12 GB for a month | 1.20 |
| Key Management Service | `KMS-Keys` | 1 key for a month | 1.00 |

The unit prices are from the official price list on 30 December 2026, before tax. They’re only here to train your eye.

**First, the names.** The word after the colon is often the thing itself. `t3.micro` is a kind of machine, and `VolumeUsage` is a disk. `BoxUsage` sounds like cardboard, and it means a machine that’s on. If you don’t recognise one, paste the whole name to your AI and ask, then compare it with the official page.

**Then the front.** `APS2-` is Sydney. This person has always practised in Virginia, so what’s a disk doing in Sydney? Most likely nobody noticed the Region in the top right corner of the console one day, and it got made in the wrong place. Back in the usual Region it wasn’t there, so it must have failed, so they made it again. And the one in Sydney has been waiting for them for a month.

**Then add up the hours.** December has 744. There are 1104 here, which is more, so there wasn’t just one machine. Take away 744 and 360 are left, exactly fifteen days. So perhaps one was on all month and another for half of it. It could have come about some other way too. The bill only gives you the total and doesn’t name names.

### The bill says then, the list says now

Once you know what it is, go and find it in that service’s list. The two often don’t match, and neither’s wrong.

- On the bill and not in the list: it was used, and it’s been deleted.
- In the list and not on the bill: it’s only just been turned on and hasn’t been counted, because the figures come in late. Or it’s still within the free amount.

So for “what’s still on right now”, look at the lists. The easiest place to begin is AWS Global View, which puts the machines, disks, networks, databases and buckets from every Region on one page. You’d see that disk in Sydney straight away.

It doesn’t show everything. Image repositories, logs, snapshots, load balancers and keys are only shown in their own services. The last two lines on the bill above are things it can’t see.

If you’re still on the free plan, the bill probably says 0. Don’t celebrate yet, and look at the page with your credit. It’s being spent all the same, only out of the credit, and when that’s gone the account closes.

### Stopping isn’t throwing away

A lot of people follow the bill to a machine, click Stop, watch it go grey, shut the laptop and go to bed.

Stop turns the machine off. The disk is still plugged in with every word still on it, so it goes on being charged. A fixed public address is the same, and as long as you’re holding it, you pay. If you really want to throw it away, what you click is Terminate. Then look at the disks once more. The one that came with the machine usually goes with it. Any you added yourself later don’t.

Sometimes it won’t let you, and says something’s still using it. It isn’t being difficult. It’s telling you that you’ve started at the wrong end. First throw away what’s leaning on something, then what it was leaning on.

### Three things that can happen to it

Everything you find has to end up as something. Not one of two things. One of three.

| Found | What you learned | Decided |
|---|---|---|
| The machine that was on all month | Its ID is in the notes and it matches, and that practice was finished long ago | Delete |
| The disk in Sydney | According to the activity record you made it yourself that day, and it’s empty | Delete |
| 12 GB of images | This repository’s in the notes, and the enrolment site is using the newest one right now | Keep, and delete the older ones once they’ve been checked |
| That KMS key | Can’t remember, and the name doesn’t say | To check |

The last kind is the hardest to put up with. It’s one dollar, it’s untidy, and your finger’s already on the button. But a key is for locking things. When you delete one, you have 7 to 30 days to change your mind. After that, the files it locked will never open again, and nobody can get them back. **Not recognising it doesn’t mean nobody wants it.** Write down its name, ID and Region, then go through the activity record to see who made it and who’s used it lately.

Don’t trust names either. Something that starts with `test-` isn’t necessarily a test. There are a good many companies in this world that live off a machine called `test-2`.

### You’ve had enough, and you’re closing the account

You don’t have to delete everything one by one before closing an account. But a few things have to be done first.

- **Move out whatever you want to keep.** Once it’s closed you can’t get into those services, and after 90 days whatever’s left is deleted.
- **Transfer your domain name first.** Once the account’s closed, AWS sends emails for up to five days, then suspends a domain registered with Route 53, and after that it may be deleted. If your email address uses that domain, you won’t get your email either.
- **Cancel anything you subscribed to in Marketplace.** It isn’t cancelled along with the account.
- **Leave the MFA on your phone.** If you want to come back in those 90 days, you’ll need it to sign in.

There’ll be one more bill the month after you close it, for the days from the 1st until it closed. That doesn’t mean it didn’t work. For 90 days you can change your mind and open it again, and then whatever’s still in there starts costing money again. This was looked up on 30 December 2026. Read [the official page](https://docs.aws.amazon.com/accounts/latest/reference/manage-acct-closing.html) once more before you close yours.

### Easy to misread

| You see | Really |
|---|---|
| The budget alert hasn’t said anything, so it must be fine | It’s looking at old figures. And all it does is shout. It won’t turn anything off |
| You only check the Region you always use | The front of the names on the bill says there are others |
| You look with the practice identity and the bill won’t open | That doesn’t mean there’s no cost. It means this identity isn’t allowed to look |
| A whole lot of machines you’ve never seen, all at once | Don’t add up the money yet. Assume somebody’s stolen a key, and change the locks |

Choose one day a month, make a cup of tea and spend ten minutes going through it. If you’d noticed that $9.99 the first time, it would have been the price of a sandwich.

## Topic · Check the bill and delete what you don’t use

### Before we start

1. Is the AWS account on the free plan or the paid plan?
2. Is it only for my own practice, or do I share it with a company or friends?
3. Which earlier topics have I done? Do I still have the “Keep a record” table from each one? Did I leave any halfway?

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- **Which step might start costing money:** This topic **doesn't turn on anything new**, and looking at the bill and the lists is free. But things left over from before may be charging at this very moment, and those costs are mine to pay.
- **If I have to leave halfway:** That's fine, since nothing's been turned on here. Write down how far the list got, and if something's half deleted, what's left of it.
- **Look the next day:** Are the biggest lines still going up? Is whatever said it was deleting really gone?
- The free plan takes it out of the credit, which isn't the same as costing nothing. Even if the bill says 0, look at how much credit's left and when it runs out. When it's used up or expires, the account closes.
- A budget alert only tells me. It doesn't stop anything, and it comes late.
- The prices in the examples are listed ones for `us-east-1`, found on 30 December 2026, before tax. They change. When we need one, open the official price page in the references and look again on the spot. Don't quote it from memory.
- **Most of what's deleted can't be got back.** Only delete what's on record: the account, the Region, the name and the ID all match the table from back then, and I'm sure I don't want it. If there's no record, only look, write it down, and don't delete it today.
- If I don't want to sign in, only do steps 1 and 5, and write down that my own account wasn't checked.

When you're helping:

- If the account belongs to a company or is shared, only look, and don't delete anything. If something looks suspicious, give the ID and the cost to whoever's responsible, and leave the decision with them.
- Before each deletion, have me bring out the record from back then, match the ID and say what'll happen when it's gone. Wait for me to say “delete”, and let me do it with my own hands.
- A name that starts with `practice-`, a date that fits, or nobody complaining after it's been off for a few days doesn't prove that I made it. Just write it down: name, ID, Region, and roughly how much a day.
- Don't ask for my passwords, verification codes, keys or card number. Before I paste the bill, remind me to cover the account ID, my name and my address.
- Don't decide for me whether to close the account.

### Starting code

There's no code. In step 1, use this made-up bill from a small company, for November, which had 720 hours. Everything's in `us-east-1`:

| Service | What the usage is called | Amount | Cost in dollars |
|---|---|---|---|
| Elastic Compute Cloud | `NatGateway-Hours` | 720 hours | 32.40 |
| Elastic Compute Cloud | `EBS:VolumeUsage.gp3` | 40 GB for a month | 3.20 |
| Elastic Compute Cloud | `EBS:SnapshotUsage` | 60 GB for a month | 3.00 |
| Elastic Load Balancing | `LoadBalancerUsage` | 720 hours | 16.20 |
| Virtual Private Cloud | `PublicIPv4:InUseAddress` | 2160 hours | 10.80 |
| Virtual Private Cloud | `PublicIPv4:IdleAddress` | 720 hours | 3.60 |
| Relational Database Service | `RDS:ChargedBackupUsage` | 20 GB for a month | 1.90 |
| Secrets Manager | Secrets | 2 for a month | 0.80 |
| Route 53 | `HostedZone` | 1 | 0.50 |
| Total | | | 72.40 |

On a real bill, the names may have a short form of the Region in front, such as `USE1-`.

What the company says is, “We finished up at the end of October. The servers and the database have all been deleted.”

From step 2, sign in as the administrator in a private browser window (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first). The practice identity can't see the bill, and can't see all of the other services either. You don't need it this time, so don't give it any more permissions. If yours is the new kind of account that signs in with Google or GitHub, use your own identity. The bill and the credit are under Billing in AWS Settings.

### Quick checks

1. (Step 1) The server's been deleted. Why might its disk still be charged for?
2. (Step 3) Global View is completely clean. Does that mean nothing's costing money?
3. (Step 5) When a budget alert arrives, has anything been stopped?

### Goals

- Look at a line on the bill and say what it is and where to find it.
- Go through a whole account and decide for each thing whether it stays or goes.
- Know what to do before closing an account, and what still arrives afterwards.

### Leave out

How companies divide up the cost, buying long-term discounts, scripts that turn things off, tax.

### References

AWS, looking at each month's bill: <https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/getting-viewing-bill.html>

AWS, where charges you didn't expect come from: <https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/checklistforunwantedcharges.html>

AWS, what Global View can show: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/global-view.html>

AWS, who can see the bill: <https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/control-access-billing.html>

AWS, closing an account: <https://docs.aws.amazon.com/accounts/latest/reference/manage-acct-closing.html>

AWS, closing the new kind of account: <https://docs.aws.amazon.com/accounts/latest/reference/close-account-new-experience.html>

Prices, VPC: <https://aws.amazon.com/vpc/pricing/>

Prices, disks and snapshots: <https://aws.amazon.com/ebs/pricing/>

Prices, load balancers: <https://aws.amazon.com/elasticloadbalancing/pricing/>

Safety check (2026-12-30), a user's unique ID: <https://docs.aws.amazon.com/IAM/latest/APIReference/API_GetUser.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Read the made-up bill and find out what's costing money | For at least seven of the nine lines, you can say what it is and where to find it |
| 2 | Open your own bill and credit, and look at them by service | You can say what this month's biggest line is, or how much credit's left |
| 3 | Use two different places to go through what's still in the account | You've made a list with the name, the Region and where you saw it |
| 4 | Compare each one with the record from back then, decide on delete, keep or to check, and look again after deleting | Nothing on the list is blank. Everything deleted was on record with a matching ID, and it's gone from the lists |
| 5 | Write yourself a note for ten minutes a month, then think about what happens to the account | You can say which day you'll look and at which three places, with today's number for each. Looking at your own account, you can say what's still to be done before it could really be closed |

### Clean-up

This topic didn't turn on anything new, so what we're cleaning up is from before. Before we finish, have me walk round once more and paste the results. Look at the items for the lists I've done. Glance at the others too, since it takes no time.

- **Things in Regions:** In AWS Global View, look at Instances, Volumes, NAT gateways, Elastic IPs, VPC endpoints, DB instances, ECS services and Network interfaces in all Regions. All that's left is what I decided to keep and what's to check.
- **What it can't see:** Go through the list in step 3 again.
- **What's half deleted:** If something says Deleting, Disabling or Pending deletion, write it down and look again tomorrow to see that it's really gone.
- **The practice identity:** IAM, Users, the real user name in the table, Permissions. Check the account, the ARN and the UserId first, and if one of them isn't clear, don't change anything. Normally the practice identity just has `AWSCloudShellFullAccess`, with `AmazonBedrockFullAccess` too if I've done the Bedrock list, and there may be an `IAMUserChangePassword`. Compare anything extra with the records from each topic, and take it back only if it says it was added then. If it doesn't match, write it down and find out who added it and what it's for.
- **Roles:** Under IAM, Roles, only delete ones that are on record with a matching ARN, and only after whatever uses them has gone. One that also starts with `practice-` and isn't on record may be somebody else's, so leave it alone.
- **Access keys:** Under Security credentials for the practice identity, Access keys should be empty, since these topics never had me make one. If there is one, don't delete it yet. See where it was last used and who's using it. If nobody can say, treat it as if it's leaked and follow the order in step 5 of “Where to keep secrets”.
- **The budget alert:** Keep it for as long as the account's there.
- **The bill:** The figures come in late. Look the next day and again two or three days later. On the free plan, see whether the credit's still going down. On the paid plan, see whether the biggest lines are still going up. Whether something's been deleted is decided by what you see in the lists.
- When it's all been looked at, sign out as the administrator and close the private window.
- **New accounts that sign in with Google or GitHub:** There's no practice identity, so skip the items about that and about access keys. Do everything else as yourself.

### Tutor notes and answer key (for the AI only)

**Step 1**

A bill doesn't say “you forgot to turn that one off”. It gives a name and a number, so practise recognising the names first. Tell me only what's needed: guess line by line what it is and where to find it. Then answer this: they say it's all been deleted, so which part of that isn't right?

Hints in order: the word after the colon is mostly the name of the thing. Hours are added together, so 720 could be one that was on all month, or two for half a month each. What's 2160 divided by 720, and what would you check it against?

When a server's deleted, what belonged to it doesn't necessarily go too. Disks, snapshots, fixed public addresses and database backups are each charged for on their own.

Ask before moving on: If you could only do one thing first, which would you delete?

Listen for: The NAT gateway, found under VPC, at 32.40 a month. It's there to get machines in a private network out to the internet, the machines are gone, and it's still on. Next is the load balancer, under Load Balancers on the left in EC2. 2160 hours is enough for three public addresses on all month, or more addresses for part of it. The 720 idle hours are the same, and not necessarily one single address. The bill can only say how many hours there were, not which ones, so go to Elastic IPs and Network interfaces and match them one by one. One guess that makes sense is one with the NAT and two with the load balancer. If the NAT's is a fixed address, it's still there after the gateway's deleted and goes on being charged as the idle kind, so go back to Elastic IPs and look again afterwards. Disks are under Volumes and snapshots under Snapshots. The database's backups are under Snapshots and Automated backups in RDS, the secrets in Secrets Manager, and the domain's records in Route 53. They really did delete the servers and the database. They just didn't delete what came with them.

**Step 2**

Now your own. See where the money goes first, then find out what it is. Tell me only what's needed: open Bills in Billing and Cost Management, choose this month and open it up by service. On the free plan, open Credits as well and see how much is left and when it expires.

Hints in order: if I can't see the bill, I'm mostly signed in with the practice identity. If there isn't a single line, that's fine too. Write “no charges”. Open each line further to see the Region. Once I've covered names and IDs I can paste it, and we'll work out what's what together.

Ask before moving on: It says 0 today. Could that change tomorrow?

Listen for: Yes. The figures come in late, and what's just been used isn't there yet. So the bill is for looking back. To know whether something's on now, look at the lists.

**Step 3**

No single page lists everything, so look in two places. Tell me only what's needed: start with AWS Global View, all Regions together, and open every number that isn't 0. Then go through these services one at a time:

- EC2: Snapshots, Load Balancers, Auto Scaling groups
- RDS: Snapshots, Automated backups
- S3: each bucket. CloudFront: Distributions. Route 53: Hosted zones. WAF: choose Global (CloudFront) as the Region
- Lambda: Functions. ECR: Repositories. CloudWatch: Log groups, Alarms. SNS: Topics
- Secrets Manager, and Parameter Store under Systems Manager
- If I've done the Bedrock list: Knowledge Bases, Guardrails, and wherever the vectors are stored

Hints in order: apart from S3, CloudFront, Route 53 and IAM, everything on this list is shown by Region, so look at `us-east-1` first and then at any other Region that's been on the bill. Each Region comes with a default VPC, a few subnets and a security group. They cost nothing, so keep them. Global View won't open in a Firefox private window, so use Chrome, Edge or Safari.

Ask before moving on: Why might something be on the bill and not in the lists? And the other way round?

Listen for: The bill says what was used this month, and it may have been deleted yesterday. Something in the list and not on the bill may have just been turned on and not counted yet, or it's still within the free amount, and any more will be charged.

**Step 4**

One more question before deleting is a lot cheaper than looking for it afterwards. Tell me only what's needed: add three columns to the list. Where the record from back then is, what it was for, and delete, keep or to check. If it's keep, write until when. Anything without a record is “to check”. Then, among the ones that say delete, start with the dearest.

Before each one, have me say its name and what'll happen, and only go ahead when I've said “delete”. You don't click for me, and you don't give me one command that deletes everything.

Hints in order: Stop isn't Delete. The disk is still charged for, and so is a fixed public address (Elastic IP). If something won't delete, something else is mostly still leaning on it. That one needs a record of its own, a matching ID and my “delete” as well, before its turn comes. If it doesn't match, write “to check” for both and stop there. If there's data in it, ask: is there anything in here that isn't anywhere else?

Ask before moving on: There's a machine nobody recognises, and it costs a dollar a day. What do you do?

Listen for: Don't delete it yet. In my own practice account, go through the records from each topic, and only delete it if the ID matches. If it doesn't, write “to check” with the name, the ID and how much a day, then think about who or which tool made it. In a company's, give it to whoever runs the account, and let them find the owner and decide. Don't test it with “turn it off for a few days and see who complains”. If something's only used once a month, nobody will notice in a few days. If a lot of machines suddenly appear, in a Region that's never been used, treat the account as if somebody else is using it. Change the password, check the access keys and contact AWS.

**Step 5**

Checking once isn't hard. Remembering to is. Tell me only what's needed: write a note and stick it on the calendar. The same day every month, ten minutes: which three places to look at, what each one says today, and what I'd have to see before I do something. If I didn't sign in, write “not checked” for the numbers.

Then think about where the account's going, and explain the three ways. Go on practising, and keep the budget alert. Leave it for now, make sure nothing's on, and still look once a month. Or I don't need it any more, so close it. That's my decision, and it doesn't have to be today.

Hints in order: the three places could be the bill, Global View, and the credit or the budget. On the free plan, write down the day it expires as well. If something on the list is still “to check”, don't close it yet. Closing is a separate matter, so don't rush the deleting because of it. Work out what's still to be done from my own list: is there data to keep, a domain, a Marketplace subscription, something to check?

Ask before moving on: Once the account's closed, will you never get another bill?

Listen for: No. Whatever was used before closing comes on one more bill the next month. It can be opened again within 90 days. AWS Marketplace subscriptions aren't cancelled automatically, so do that yourself first. If a domain was registered with Route 53, it's suspended within days of the account closing, so transfer it first, and that matters even more if the account's email address uses the domain. Keep the MFA on the phone, because signing in during those 90 days needs it. In a new account that signs in with Google or GitHub, close every project in AWS Settings first, then the management account. Closing the projects alone doesn't finish it.

### Quick check answers (for the AI only)

1. The disk is a separate thing. If “delete with the machine” wasn't ticked, or I added the disk myself, it stays.
2. No. CloudFront, logs, load balancers, snapshots and keys aren't in it.
3. No. It only sends an email, and it comes late. I have to turn things off myself.

### Common mistakes (for the AI only)

- Only looking at the Region you always use.
- Seeing Stopped and relaxing.
- Closing the account, then remembering there was data in it to keep.
- Deleting everything you don't recognise in one go, when somebody else is using some of it.
- Seeing a name that starts with `practice-` and taking it for your own.

### Explain it back

You have ten minutes and an account you've never seen before. How do you find out what's costing money? And if a company says its bill doubled last month, where do you start?

For the AI only: Sort the bill by service and find the two or three biggest lines. See which Region they're in, find the thing in that service's list, write down its ID, and find whoever's responsible, who says whether it's still wanted. For a bill that doubled, compare the two months by service and find the line that grew, then do the same. Never delete something just because nobody answers.

### Next

That's the end of the AWS list. Go back to the beginning and tell it once more in your own words: somebody enrols, and which of these things does it pass through?
