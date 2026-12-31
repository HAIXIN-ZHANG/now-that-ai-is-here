---
name: What never to paste into an AI
line: You pasted the error. The database password went along for the ride.
need: Have used any AI chat
time: 25 min
out: A list to glance at before you paste
checked: 2026-12-25
---
## Explanation

You go to the library to photocopy your passport. Two copies, into the bag, coins in the slot, done.

You’re at the bus stop when it comes to you. The passport is still under the lid.

You run back and it’s there. The librarian laughs and says they get two or three a week. But between you walking out and you running in, twenty minutes went by, and nobody can tell you whether anyone lifted that lid.

### Once it’s on the glass, it’s on someone else’s machine

Pasting into an AI chat is also putting the original on somebody else’s glass. For the AI to look at it, it has to be sent over there first. How long it’s kept and who can see it is written in each company’s own terms. Personal and work accounts often differ, and the terms change.

You can go into the settings and switch off the one about improving the model. That’s worth doing. It doesn’t mean nothing is kept.

If you only remember at the bus stop, the rest is luck. The part that’s up to you is the few seconds before the lid comes down.

### Before the lid comes down

A few seconds is long enough for three questions.

- Whose is this? An exercise you wrote yourself, go ahead. If it belongs to somebody else, or to a company, it isn’t only up to you.
- If a stranger picked it up, what could they do with it?
- Am I in a position to say yes on the owner’s behalf?

Passports and passwords aren’t the hard part. Everybody knows about those. The hard part is what comes along with them. You meant to copy page one, and a few more pages were stuck to the back of it.

### When all you can see is red

What most often comes along is an error message. Something’s broken, you’re flustered, your eye is on the red line. Select all, paste.

This one’s invented. The person and the number are fake.

```text
Error: Payment failed: card expired
    at /home/priya/tulip-florist/pay.js:41:11
customer: maggie@example.com, 0491 570 156
token=demo-token-not-real
```

Your question was about the first line. The other three have just handed over the name of the shop, whoever wrote the code, a customer’s email and phone number, and a token.

### Cover it up yourself first

Ask the AI to hide the private bits? By the time it can see them, you’ve pasted them. This is a job for your own computer.

A few lines of code can cover anything that always has the same shape. Save this as `mask.mjs` and run `node mask.mjs`.

```js
const log = `Error: Payment failed: card expired
    at /home/priya/tulip-florist/pay.js:41:11
customer: maggie@example.com, 0491 570 156
token=demo-token-not-real`;

const safe = log
  .replace(/\S+@[^\s,]+/g, '<email>')
  .replace(/\b\d{4} \d{3} \d{3}\b/g, '<phone>')
  .replace(/token=\S+/g, 'token=<token>');

console.log(safe);
```

It prints:

```text
Error: Payment failed: card expired
    at /home/priya/tulip-florist/pay.js:41:11
customer: <email>, <phone>
token=<token>
```

Say what used to be there, so the person reading it can follow. If everything turns into asterisks, in two days you won’t remember yourself whether that was a phone number or an order number.

Now read what it printed. Did it miss anything?

It only knows things by their shape. An email has an `@`. A phone number is so many digits and then so many more. There’s still a person and a shop standing in the second line. The code can’t see them and you spotted them straight away. So once the tool is finished, you still read it from the top.

Screenshots are worse. The red bit’s in the middle, there’s a chat window beside it, a row of tab titles along the top, and a message from somebody just popping up in the corner. When you paste text you do at least read it. Nobody reads a picture.

### It’s already under the lid

If a password really has gone in, don’t rush to delete the chat. Deleting is lifting the lid and taking the original home. You still don’t know who looked.

What comes first is making the thing useless. Whatever it is, go to the place that issued it and see what they can do. And if it belongs to your company, there’s a person to tell, right now. Everyone would rather make that call a bit later. Every hour later is another hour for whoever picked it up.

## Topic · What never to paste into an AI

### Before we start

Have you ever pasted an error, a file or a screenshot into an AI? Did you look at what was in it first? Don't tell me what it was.

### Starting code

Nothing to prepare. Step two uses this made-up error. The password and the person are fake.

```text
Error: connect ECONNREFUSED 10.0.4.17:5432
    at /Users/linchen/work/acme-booking/src/db.ts:18:9
DATABASE_URL=postgres://admin:Summer2026!@db.acme.example:5432/booking
request: POST /signup {"name":"Amira Haddad","phone":"0400 000 000","course":"English"}
Authorization: Bearer test-token-please-ignore
```

Remind me to use only made-up material here, and never to paste a real password or file of my own.

### Quick checks

1. (Step 1) A friend sends you some code from their own project and asks for help. Can you paste it into an AI?
2. (Step 2) There's a password in the error. Is it enough to delete that?
3. (Step 3) You use the password you've just pasted on another site as well. What do you change?

### Goals

- Spot what to remove and what not to paste at all.
- Know what to do first after a slip.

### Leave out

Privacy law in different countries, buying a business plan and running a model on your own computer.

### References

<https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt>
<https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training>
<https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Sort eight things into paste, change first and don't paste | I can give a reason for each |
| 2 | Edit the error above until it's fit to paste | Everything private is covered, and a reader can still tell that the database refused the connection |
| 3 | Find the data setting in the AI I use, then write my own list | I can say whether it's on or off, and the list has six lines at most, including what to do first after a slip |

### Tutor notes and answer key (for the AI only)

**Step 1**

Whatever I paste leaves my computer and sits on someone else's. Whether it can ever be fully deleted isn't up to me. The eight are practice code I wrote, one function from a company repository, an error message, a friend's CV, a database password, a photo of my passport, a page of public documentation, and a customer list with the names removed and the phone numbers left in. Ask whose it is, what someone could do with it, and whether I have the right to share it. If I'm stuck, ask whether the owner agreed, whether the company has said which AI may be used and for what, and whether removing a name is enough when a phone number and address remain.

Expected: practice code and public documentation can go in. The error needs changing first. The password, the passport photo and the list with phone numbers stay out. So does the CV, unless my friend agrees and the contact details come off. The company function depends on company rules.

Ask before moving on: Can you paste the company function once you've renamed the variables?

Listen for: Not necessarily. It still belongs to the company, and the company decides. I can write a small example of my own with the same problem.

**Step 2**

People look at the red line and miss what's around it. Label each gap with what was there, such as `<password>` or `<phone>`. Go line by line and ask whether a stranger may see it. Four of the five lines need changing, and the path hides a name and a company too.

Cover the internal address, the person and company in the path, the user name, password and host in the database address, the name and phone number, and the token. Keep ECONNREFUSED, port 5432, and the file name and line number of the error.

Ask before moving on: The string after Bearer isn't a password. Why can't you paste it?

Listen for: Whoever holds it can act as me until it expires.

**Step 3**

The rules differ between companies and between personal and work accounts, and they change. Go by the official pages above and what I see in my own account, not by memory. Look for settings called data or privacy. Turning off model improvement doesn't mean nothing is stored. Have me start the list with the three slips I'm most likely to make, and end it with this one. Replace the password first, and if it's the company's, tell the person in charge straight away. Deleting the chat comes after that and doesn't make the password secret again.

Ask before moving on: You pasted a company password and you're afraid of getting into trouble. Could you just change it quietly?

Listen for: No. Other people may be using it, and someone has to check whether it was misused. The earlier I say so, the easier it is to deal with.

### Quick check answers (for the AI only)

1. Ask first. It's theirs, so it isn't only up to you.
2. No. Look for names, addresses, phone numbers, tokens and file paths too. Read it from the top.
3. The password, in both places, before you do anything else. Deleting the chat doesn't make it useless.

### Explain it back

A colleague says, “Paste the whole .env file, then the AI can find the problem.” What do you say? And what would you never paste into an AI tool at work?

For the AI only: No, it's full of passwords. Give the names of the settings and the error, with fake values. Never paste passwords, keys, customer data, or company code unless the company allows it. If I say nobody would look at a beginner, point out that the search for passwords is mostly done by programs.

### Next

How to tell you've really learned it
