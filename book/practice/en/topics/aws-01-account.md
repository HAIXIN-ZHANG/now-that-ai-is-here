---
name: Open an account: free credit, budget alerts and MFA
line: See to the wallet first, then go and turn things on.
need: An email address, a phone number and a bank card of your own. It’s fine to think it over before you sign up
time: 60 min
out: An AWS account with MFA on and a budget alert set, and an administrator for everyday use
paid: aws
checked: 2026-12-30
---
## Explanation

You lock up the holiday house on Sunday night and drive home. Five weeks later the power bill turns up. The heater in the lounge was on the whole time, keeping an empty room at twenty-three degrees. It’s a very good heater. Nobody told it you’d gone.

Most things in the cloud are charged like that heater. They count from the moment you turn them on to the moment you delete them, and whether you’re looking makes no difference. So the first time you open AWS, don’t rush off to start a machine. Find out who pays, who holds the keys, and what will wake you if something goes wrong.

### The two plans part ways the day the credit runs out

A new account comes with some credit, a bit like a gift card. You choose a plan when you sign up. Both plans have the card. The difference is what happens after it’s empty.

| | Free plan | Paid plan |
|---|---|---|
| Still enough credit | Comes out of the credit | Comes out of the credit |
| Not enough credit | The account closes | The rest goes on your bank card |
| Six months are up | The account closes | Carries on, and so does the charging |

After a free plan closes, your things are kept for 90 days. Upgrade to the paid plan in that time and you can go on using them. That’s the rule as found in December 2026, and it’ll change, so go by [the official page](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html).

Try it with a made-up account. Priya opens hers on 1 March, on the free plan. Call the credit 100 dollars. She’s forgotten to turn something off, and it eats 4 dollars a day. Six months would take her to 1 September. The credit’s gone in 25 days, so the account closes around 26 March. Whichever comes first wins.

She didn’t pay a cent, and that’s true. The enrolment system closed along with the account, and that’s true too.

If she’d clicked “upgrade” somewhere along the way, nothing would have stopped that day. From day 26 it would be 4 dollars a day off her card. So when you see a button saying something is available after an upgrade, pause. It looks as if it’s asking whether you’d like a new feature. It’s asking whether you’d like to pay a different way.

### Use the master key, then lock it away

The email address and password you signed up with belong to the root user. It can do anything at all, including closing the whole account. Using it for everyday work is like taking the deeds to the house along when you put the bins out.

On the first day, ask it to do three things and no more.

- **Put a second door in front of itself.** That’s MFA. After the password it also wants a code from your phone, or a passkey. If somebody steals the password, they still can’t get in. Register a spare as well, so that losing your phone doesn’t leave you outside with them.
- **Turn on one switch for seeing the bill.** An administrator can’t see the bill by default, however much it’s allowed to do. Only root can turn that switch, and once is enough.
- **Make an administrator for everyday use.** Sign in as that from now on, and give it MFA too.

After that root stays locked away, until you need to close the account, change the sign-in email or do one of those things that hardly come up once a year. When you sign in, look at the name in the top right corner. It costs nothing and can save you a lot.

There’s one thing we never make at all, and it’s called an access key. It’s a long-lasting password for programs. Paste it into the code, put the code on GitHub, and you’ve pinned your front-door key to a noticeboard.

### A budget is a smoke alarm

AWS Budgets can keep an eye on the spending for you and send an email when it goes over a line. There are three places where people trip the first time.

- **The email address has to say yes.** Once you’ve filled it in, AWS sends a message with a link, and it doesn’t count until somebody clicks it. Until then the budget sits there in the list looking very responsible, and doesn’t send a thing. The alarm’s on the ceiling with no battery in it.
- **It’s late.** The spending figures are updated up to three times a day. Start a machine at midnight and the email may come the next day.
- **It shouts. It doesn’t put out fires.** By default it won’t turn anything off for you.

There’s one more twist. A “zero spend” budget looks at what you’ll really pay after the credit has been taken off. While Priya’s 100 dollars drops by 4 every day, the alarm sees zero, and keeps her quiet company right up to day 25. So you have to look for yourself at how much credit is left, on the Billing and Cost Management home page. AWS also emails you about the balance now and then. Don’t delete those as advertising.

### Close the page and they’re still there

When you’ve finished practising, go round and turn the lights off one at a time. They aren’t all in one room. Most things are kept by Region. Start a machine in Tokyo, look at the page for Sydney, and the list is empty. The charging isn’t.

Here’s Priya’s checklist, on a sticky note:

```text
In every Region I've used, look at:
  machines: stopped, or deleted? If stopped, the disk still costs money
  disks and snapshots: they may still be there after the machine's gone
  fixed IP addresses: nobody's using it, and it still costs money
  databases, load balancers: charged by the hour even when idle
Last, the Billing home page: this month so far, and credit left
Look again tomorrow, since today's figures aren't all in
```

“Stop” and “delete” are two different buttons. Stop means you’ve gone home and left your bags with the hotel. Only delete is checking out.

### Easy to misread

| What you see | What it is |
|---|---|
| The sign-up button on the home page lets you use Google or GitHub | That’s the other, “new” way of signing up, and it has no root user. To follow this list, look for the one marked advanced. |
| You’ve entered a bank card, and now you’re worried you’ll be charged | The card is part of signing up. The free plan doesn’t charge until you upgrade. |
| There’s something in the budget list, so you relax | Open it and look at the address that gets the email. Pending means it hasn’t been verified. |
| The administrator can’t open the bill | Most likely that switch in root hasn’t been turned. |
| The bill says zero | The credit may be paying for you. Look at the balance as well as the amount due. |

From here on, before you start any machine or database, the first questions are the same. Is the budget there, who am I signed in as, and what do I delete at the end? The enrolment system isn’t online yet. So far it has one alarm that works and one key that’s locked away.

## Topic · Open an account: free credit, budget alerts and MFA

### Before we start

1. Do you have an AWS account already? If you do, is it your own for practice, or does it belong to a company or get shared? Is it on the free plan or the paid plan? Do you sign in with an email address and a root user, or with something like Google or GitHub?
2. Have you ever been charged by a cloud service when you didn't expect it?

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This topic uses my own AWS account. **It can cost money, and the bill is mine.** If the account belongs to a company or is shared, only talk it through and don't touch anything. I'll practise in a separate account of my own.
- **Which step might start costing money:** This topic only opens an account, one administrator user and a budget alert. Followed as written, it doesn't turn on anything charged by the hour. An account I had before may already contain things that are costing money now.
- **If I have to leave halfway:** Turn on MFA for root first (step 3). If the administrator's been made already, turn on MFA for that before I go too, because it can do nearly as much as root. Everything else can wait until next time.
- **Look the next day:** On the Billing home page, the plan hasn't changed and this month's spending hasn't gone up.
- Start a new account on the free plan. Officially, it doesn't charge before an upgrade. After six months, or once the credit's used up, the account closes and the data is kept for 90 days. After an upgrade to the paid plan, whatever goes past the credit is really charged.
- **The account can also turn into a paid plan without anyone clicking upgrade.** The official page lists several ways, such as joining AWS Organizations, setting up Control Tower or joining the AWS Partner Network. None of them is needed for practice, so if those names turn up on a page, leave them alone.
- If I'm not sure which plan I'm on, look at the Billing and Cost Management home page first and only then begin.
- A budget alert only tells me. By default it doesn't stop anything, and its figures are hours late. While credit is still paying, a “zero spend” budget will mostly see zero, so I have to look at the remaining credit myself.
- **Clean up afterwards.** Whatever isn't deleted may go on costing money, and that's mine to pay as well.
- If I don't want to spend anything, or have no bank card, explain it without doing it. Use drawings and practice out loud instead. I can learn the ideas just as well that way.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree. Look prices up on the official price page on the spot, never from memory.
- Don't decide for me whether to upgrade the plan. Don't ask for my card number, passwords, verification codes or access keys. Before I paste a result, ask me to cover the account ID.

### Starting code

If I don't have a practice repository to use, ask me to run this somewhere new:

```bash
# There's no code in this topic. It's all done in the browser.
# Use only the official AWS site, with a domain ending in aws.amazon.com.
# Don't click a sign-in link that somebody has sent you.
```

### Quick checks

1. What happens when the free plan's credit runs out?
2. Does a budget alert stop the machine for you?
3. Should you use the root user from day to day?

### Goals

- Say when your own account would start charging money.
- Turn on MFA for the root user.
- Sign in from day to day as an administrator you made, and put root away.
- Set a budget alert, and know what it can't do.
- Know where to look afterwards for things that are still being charged for.

### Leave out

The details of IAM, several accounts for one company, savings plans.

### References

AWS, two ways of signing up: <https://docs.aws.amazon.com/accounts/latest/reference/sign-up-for-aws.html>

AWS, advanced sign-up: <https://docs.aws.amazon.com/accounts/latest/reference/getting-started.html>

AWS, free and paid plans: <https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html>

AWS, protecting the root user: <https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html>

AWS, what only root can do: <https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-tasks.html>

AWS, what to do first after signing up: <https://docs.aws.amazon.com/IAM/latest/UserGuide/getting-started-account-iam.html>

AWS, letting an administrator see the bill: <https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/control-access-billing.html>

AWS, budget templates: <https://docs.aws.amazon.com/cost-management/latest/userguide/budget-templates.html>

AWS, avoiding charges you didn't expect: <https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/checklistforunwantedcharges.html>

Safety check (2026-12-30), budgets and alerts: <https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html>

Verifying the address that gets the email: <https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-email-recipients.html>

Budget filters: <https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-create-filters.html>

Seeing the credit and when it ends: <https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/tracking-free-tier-usage.html>

Closing an account: <https://docs.aws.amazon.com/accounts/latest/reference/manage-acct-closing.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Before signing up, explain what happens on each plan when the credit runs out | You can say in your own words when the account closes and when it starts charging |
| 2 | Sign up on the official site the “advanced” way, on the free plan | You can get into the console, and the Billing and Cost Management home page says you're on the free plan |
| 3 | Turn on MFA for the root user | Sign out and in again, and it wants a second thing as well as the password |
| 4 | Do one last thing with root, which is to make an administrator for everyday use, then sign in as that | The top right corner shows the administrator you made, not root. It has MFA and no access key, and it can open the Billing home page |
| 5 | Make a “zero spend” budget alert from the template, then verify the address that gets the email | It's in the Budgets list. Open it, and the line with the address says Active, not Pending |
| 6 | Write your own “finished practising” checklist and go through it | It has at least four things on it. You've gone through it in two Regions and written down how many of each you saw (0 if none), and you can say whether anything is being charged for now |

### Clean-up

Do this first when we're finishing, before the chat is closed. Have me confirm each item and paste the results.

- This topic only made an account, an administrator and a budget alert, and no machines. Keep all three for later. Go through the checklist from step 6. If there's something I don't recognise, write down its name, ID and Region, and don't delete it today.
- Put the administrator's real user name (it may not be `my-admin`) and the sign-in address into the password manager. When later topics say “the administrator you wrote down”, this is the one. Sign out of root, and don't use it for practice again.
- If I don't want it any more one day, I can close the account, and that takes root. Before closing, check there's no data in it worth keeping. Use up to the day it closes still has to be paid for.

### Tutor notes and answer key (for the AI only)

**Step 1**

Start by saying that a new account has some credit and it lasts for about six months at most. What matters is less how much there is than what happens afterwards. Both plans have credit. When it's used up, one closes the account and the other charges money. Hints in order: open the official page on free and paid plans. Find where it says when each plan ends. See who pays for the rest after an upgrade.

Ask before moving on: Which one suits you now, and why?

Listen for: The free plan for practice. Officially it doesn't charge without an upgrade, and I won't touch the things that upgrade it automatically.

**Step 2**

The account is between me and AWS, so only I type the passwords, card number and codes. Signing up needs a payment method and a phone number, and those go into the official AWS site and nowhere else. AWS has two ways of signing up. Use the one called “advanced”, because later steps need the root user and the other one doesn't have it. The name sounds hard, but it's only the way it's always been done. Hints in order: go in through the sign-up link on the “advanced sign-up” page, because the button on the home page may lead to the other one. It needs an email address, an account name, a postal address, a phone number and a payment method. When it asks about a support plan, choose the free Basic one. Activation usually takes a few minutes, and officially up to 24 hours. If it isn't ready, stop here and don't sign up twice. When it's done, search for Billing in the console and see which plan the home page shows.

Ask before moving on: Once the bank card's entered, does it start charging?

Listen for: The free plan doesn't before an upgrade. The card is something signing up requires.

**Step 3**

If the password is stolen, there's still a second door. AWS requires MFA on root within 14 days of first trying to sign in to the console. The root user can do anything, including seeing the bill and closing the account, so we don't make an access key for it. Hints in order: sign in as root and find Security credentials under the account name in the top right. Choose a passkey, or an authenticator app on the phone. Register a spare method as well, so a lost phone doesn't lock me out.

Ask before moving on: Why don't we make an access key for root?

Listen for: It can do anything, so if the key gets out, the whole account belongs to somebody else.

**Step 4**

Root is the master key to the whole building, so it's locked away after use. An administrator I make looks after things from day to day. By default the administrator can't see the bill either, until root turns on a switch. That's done once and only root can do it, so do it now while we're here. It covers the whole account, so any other user who already has permission to see the bill will be able to see it too. If there are other users in the account, find out whose they are first.

Hints in order: still in root, open the account name in the top right, then Account. Find “IAM user and role access to Billing information”, click Edit, tick Activate IAM Access and click Update. Next go to IAM, Users, Create user, with the name `my-admin`, and tick the box for access to the console. If it asks who the user is for, choose “I want to create an IAM user”. If it doesn't ask, carry on. Attach `AdministratorAccess` directly. If that name's taken, use another, check that one's free too, and leave the existing user as it is. If a click seems to do nothing, go back to the user list and see whether it was made before trying again. Write down the real user name and sign-in address on the spot, sign out of root, sign in as the new user, and register MFA straight away under Security credentials in the top right. Don't make an access key.

If I ask why we aren't using IAM Identity Center: AWS recommends that more, because signing in gives credentials that expire, and it's what a team or a company should use. For one person practising, start with this user with MFA on.

Ask before moving on: From now on, who do you sign in as to see the bill, or to give the practice identity a permission? What's root still for?

Listen for: Both with the administrator I've just made. Root is for the few things nothing else can do, such as changing the account's sign-in email or closing the account.

**Step 5**

A budget is a smoke alarm, not a fire extinguisher, and an alert isn't a brake. Filling in the address isn't enough. AWS sends a verification email, the link expires after 12 hours, and I have to be signed in to this account when I open it. Without that, not one alert is sent. “Zero spend” is about what's left to pay after the credit, so while there's enough credit it stays quiet and the credit goes down. How much is left and which day it ends are on the Billing and Cost Management home page and the Credits page.

Hints in order: sign in as the administrator and search for Budgets. If there's a budget already, see which costs it counts, at what amount it alerts and who gets the email. Keep using it only if it covers this spending and tells me as soon as money starts going out. If none fits, leave the old ones alone. Check I'm able to make another, then choose the Zero spend budget template and give an address I really read. Click the link in the email, then go back to the budget's own page and refresh it until it says Active. If nothing's come, look in spam, then click Resend verification. Until the alert is set up properly, don't do any later step that costs money.

If I'd also like an email when the credit starts to go down, add another: Customize (advanced), Cost budget, monthly, with an amount I choose, such as 5 dollars. Under Budget scope, filter by Charge type and exclude Credit. This one's optional. If the words on the page don't match, look at the official page on budget filters instead of guessing.

Ask before moving on: If you start a very expensive machine at bedtime, will the alert wake you before it's spent anything?

Listen for: No. The figures are updated up to three times a day, and by default it won't stop the machine either. If there's enough credit to cover it, this alert won't even go off.

**Step 6**

Things in the cloud don't disappear because the page is closed. Stopped isn't deleted, and a stopped machine's disk may still be costing money. Hints in order: go one Region at a time, because things tend to be left in the one you've forgotten. Look at machines, disks and snapshots, fixed IP addresses, databases and load balancers. Finish with this month's spending on the Billing home page.

Ask before moving on: The machine's stopped, so why might it still cost money?

Listen for: Its disk and its fixed IP address are still taken. It only ends when they're deleted or released.

**If I've already signed up the “new” way**

This kind of account signs in with something like Google or GitHub and has no root user. I don't have to sign up again. Change the steps like this:

- Step 2: only find out whether I'm on the free plan or the paid plan.
- Step 3: turn on two-step verification for the account I sign in with.
- Step 4: skip it. There's no root, and the official page says users made in this kind of account can't sign in to the console. In later topics, use my own identity.
- Step 5: look at the page on the two ways of signing up to see which alerts or spend limits this account has, then help me set them. If something needs an upgrade to the paid plan, explain first that going past the credit will really cost money after that, and let me decide.

### Quick check answers (for the AI only)

1. The account closes and the data is kept for 90 days. I can only go on using it if I upgrade within that time, and after an upgrade I pay for whatever goes past the credit.
2. Not by default. It only sends a message, and hours late. If the address isn't verified, there isn't even a message.
3. No, use an administrator I made. Root is for the few things nothing else can do, and it needs MFA.

### Common mistakes (for the AI only)

- Clicking through to a fake sign-in page from an advert or an email. Close it and go in again from the official site.
- Clicking upgrade in passing to get at some service. Explain first that it means real charges from then on.
- Thinking the machine stops when the browser's closed.
- Making the budget and never clicking the verification email, then hearing nothing for months and taking that to mean nothing was spent.
- Making the administrator and signing in as root next time out of habit. Look at the name in the top right corner first.

### Explain it back

How do you make sure practising never ends in a frightening bill? And a friend says “I've set a budget alert, so I'm covered.” What do you tell them?

For the AI only: Stay on the free plan, set an alert, turn on only what's needed, delete everything on the list afterwards and look at the bill once more. The alert comes hours late, only sends a message, and stays quiet while the credit is paying. If the address was never verified, it sends nothing at all. So I look at the billing page and the credit as well.

### Next

Regions and Availability Zones.
