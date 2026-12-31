---
name: Write it down without looking for who: why it seemed fine at the time
line: Three people say they shut the door. In the morning there are two chooks missing.
need: Have done “The first half hour”, or have been through something going wrong yourself
time: 50 min
out: A one-page record of what happened, and three things with somebody to do them, a date, and a way to see they’re done
where: courts-after
checked: 2026-12-31
---
## Explanation

There was a fox in Oma’s chook house last night. Count them in the morning, and there are two missing.

Who was the last one out last night? asks Uncle Karl.

Nobody says anything.

### What that question cost

Who was last, you can find out. It was Finn, who’s eight. He’d been in for the eggs, and came out around seven.

He got a talking-to. Everybody went off, and nobody touched the door.

Twenty days later there was another one gone. Finn was away at school camp that day. The last one out was Aunty Jo.

When something goes wrong, the first thing we think of is always who. Find that person, and you feel better, as if you’d understood it. Really you’ve only got as far as the door. If you put somebody else in front of the same door and they’d do the same, then it’s the door you want to look at.

And there’s something you can’t see. The next time somebody who’s had a talking-to notices tracks by the chook house, they’ll think first about whether to say so.

### What he could see at the time

Oma didn’t ask who. At seven in the evening she went down there herself, and pulled the door shut.

Click.

She crouched down and looked. The bolt hadn’t gone in. It was a finger’s width short. The click was the door hitting the frame. In the dark, from outside, the door’s shut.

Finn had heard that click, and so had Aunty Jo. They’d both shut the door.

When you write up something that went wrong, this is the sentence that matters. What could they see at the time, and what could they hear, so that it made sense to do what they did? If it doesn’t make sense, there’s most likely something you haven’t found yet, so go back and ask. “He should’ve given it another push” is a thing you can only say once you know there are chooks missing. That evening there was nothing to tell him to give it another push.

### More than one thing

With a bolt that’s a finger’s width short and nothing else, no chooks go missing.

There was a hole behind the fence that the rain had washed out. The dog was staying with somebody else that week. The light in the yard was broken, and they’d said they’d fix it on Sunday. Take away any one of the four, and the fox doesn’t get in, or it gets in and somebody knows.

So under “why” there’s never just one line. If you can only write one, you’ve most likely stopped too soon. And don’t forget to write down what helped. Oma counts the chooks every morning. That’s how they knew it was last night, and not some time last week.

### Three things, not thirteen

Uncle Karl brings a sheet of paper with thirteen things on it. Be careful to shut the door in future. Check it after shutting it. Remind each other. Get an alpaca.

Oma crosses out ten.

Be careful is a saying. It isn’t something you do, and by Thursday everybody’s forgotten it. Whatever stays needs somebody to do it and a date, and you have to be able to see whether it’s been done. Put in a bolt that springs shut by itself. Uncle Karl, Saturday. When it’s done, stand in the yard and push, and it doesn’t open.

Do the ones first that work next time whoever it is.

### Read it to the people who were there

When it’s written, first read it to the people who were there.

It isn’t for them to sign. Whoever wrote it wasn’t in the chook house at the time, and only wrote what they were told. Halfway through Finn says no, that’s wrong, I turned the light off first that day, and then I shut the door.

The light was working?

It was that day.

Oma changes that line. So the light only broke later. There’s no rush about it on Sunday any more, and the hole comes first.

On Saturday the new bolt’s in. Finn stands in the yard and gives it a push, and then another one. All right, all right, says Uncle Karl. I’m just listening, says Finn, to which click it is.

## Topic · Write it down without looking for who: why it seemed fine at the time

### Before we start

1. The last time something went wrong, what did I want to know first, who it was, or how it could happen?
2. Is there something I knew wasn't right, and didn't say? Why not?
3. The last time a meeting agreed that “we'll watch out for that in future”, what came of it?

It's all on my own computer, and there's nothing to pay. I can also write up something that really happened, but customers' names and phone numbers come out first.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. Yesterday was 16 December 2026, and in the afternoon bookings were broken for thirty-five minutes. Priti's written it up, and Lou says:

```text
Lou: everything you've written is right, and I did turn it on. But if
somebody else had, it would've broken too. Please write it again.
I'd like to be able to see how we got there that day, one step after
another, and three things that will really get done.
```

`cd` to wherever you keep your practice folders and make a folder called `courts-after`. If there's one already, look at what's in it first and don't overwrite it. Four files go in it.

Priti's version is `draft.md`:

```text
# Incident report

The site was broken for a while this afternoon.

Cause: Lou turned on the photo wall without testing it. Priti was
careless too, and added too many connections.

From now on everybody has to be more careful, and should think before
turning a switch on. Fixed.
```

What was said in the chat that day is `chat.txt`:

```text
14:02 Lou: photo wall's on the front page now, looks good, doesn't it
14:05 Omar: it does
14:09 Omar: a customer says they can't book, told them to try again
14:12 Omar: two more, both "try again later"
14:15 Boss: I hear the site's broken?
14:18 Priti: looking. Is it the 1.8 from lunchtime? I'll go back
14:20 Priti: going back now, the site will be down for two minutes
14:24 Priti: we're back on the old one, and it's just the same
14:27 Priti: database connections are full, went from 4 to 40
14:31 Omar: it's worse. Of the last ten people not one could book
14:33 Lou: on my way, only just saw this. Is the photo wall off?
14:34 Priti: no, what's that got to do with it?
14:36 Lou: I've turned it off on my phone
14:38 Priti: fixed, failures are back to nought
14:52 Priti: connections are back to 4
```

What was found out later is `facts.txt`:

```text
First failure 14:03, last one 14:38
In that time booking was pressed 1920 times, 1010 failed, 212 members
Every time the photo wall opens it holds one database connection for
  2.8 seconds
The test site has 20 photos and takes 0.05 seconds. The real one has 4100
Next to the switch in the back office it only says "photo wall on the
  front page". It doesn't say it means one more database query
No page anywhere said what to look at before turning it on
The alert for too many failures was written last week, and isn't
  connected to a phone yet
1.8 was released at 13:30. It changed the footer and the size of a button
```

This one goes over the words when you've finished, `check.mjs`:

```js
import { readFileSync } from 'node:fs';

// It only sees words. It cannot tell whether what you wrote is right
const lines = readFileSync(process.argv[2] ?? 'AFTER.md', 'utf8').split('\n');
const found = [];
const heads = lines.filter((line) => line.startsWith('## ')).map((line) => line.slice(3).trim());
for (const need of ['What happened', 'Who was affected', 'Timeline', 'Why it happened', 'What helped', 'What happens next']) {
  if (!heads.includes(need)) found.push('Missing section: ' + need);
}
let part = '';
let before;
let jobs = 0;
lines.forEach((line, i) => {
  if (line.startsWith('## ')) { part = line.slice(3).trim(); return; }
  const where = 'Line ' + (i + 1) + ': ';
  for (const word of ['careless', 'sloppy', 'forgot', 'should', 'failed to', 'more careful', 'human error', 'improve']) {
    if (line.toLowerCase().includes(word)) found.push(where + '"' + word + '". Say what could be seen at the time, or what will be done instead');
  }
  if (part !== 'What happens next') {
    for (const name of ['Lou', 'Priti', 'Omar']) if (line.includes(name)) found.push(where + 'it says "' + name + '". Write what they were doing instead, such as whoever was on duty');
  }
  const time = part === 'Timeline' && line.match(/(\d{2}):(\d{2})/);
  if (time) {
    const now = Number(time[1]) * 60 + Number(time[2]);
    if (now < before) found.push(where + 'the time goes backwards');
    before = now;
  }
  if (part === 'What happens next' && line.startsWith('|') && !/^\|[\s-]*\|/.test(line) && !line.includes('What to do |')) {
    jobs += 1;
    const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 4 || cells.some((cell) => !cell)) found.push(where + 'needs four boxes: what to do, who, by when, how we know it is done');
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(cells[2])) found.push(where + 'write the date like 2027-01-15');
  }
});
if (!jobs) found.push('Nothing happens next');
if (jobs > 4) found.push(jobs + ' things to do next. Too many. Most likely none of them gets done');
console.log(found.length ? found.join('\n') : 'Nothing wrong with the words. Now have three people who were there read it');
```

Run `node check.mjs draft.md` first, and see what it says about Priti's. Save yours as `AFTER.md` and run `node check.mjs`.

### Quick checks

1. (Step 1) A timeline says “14:20, wrongly went back to the old version”. Why does “wrongly” have to go?
2. (Step 2) A write-up has only one line under why: “a setting was wrong”. What do you ask next?
3. (Step 3) “Improve testing”, or “before every release, open the front page once automatically with four thousand photos, and stop if it takes more than half a second”. Which of the two is still there next month?

### Goals

- Turn what was said in the chat and the numbers found later into a timeline that only has facts in it.
- Say what people could see at the time and why it made sense to do what they did, with more than one reason.
- Agree on three things, each with a person, a date, and a way to see whether it's been done.

### Leave out

How to grade incidents, whether you have to report it to a regulator, and who's responsible in law. If customers' data got out, first ask whoever looks after that at work. Writing this page isn't enough.

### References

<https://sre.google/sre-book/postmortem-culture/>
<https://sre.google/sre-book/example-postmortem/>
<https://sre.google/workbook/postmortem-culture/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make a timeline from `chat.txt` and `facts.txt`, and write down who was affected. Put guesses to one side for now | Ten lines or so, each with a time. The first failure, the first call and the first person to look are all in it |
| 2 | Write “Why it happened”. For every wrong turn, write what the people there could see at the time, and what they couldn't | At least three things, and not one name. You can say why it made sense to go back from 1.8 first |
| 3 | Write “What happens next”. List whatever you like first, then cross out until there are three | Four boxes for each: what to do, who, by when, and how we know it's done |
| 4 | Add “What happened” and “What helped”, run `check.mjs`, and then read it to me | Somebody who wasn't there understands it in five minutes. Priti and Lou hear it, and both say yes, that's how it was |

### Clean-up

It costs nothing, and nothing's running.

### Tutor notes and answer key (for the AI only)

**All the way through**

- As soon as I write “should have” or “didn't notice”, ask: what was there at the time to tell them?
- Don't write it for me. You can play Priti and Lou and answer what I ask, but only with what's in `chat.txt` and `facts.txt` and in these notes. For anything else, say “I don't remember”.
- `check.mjs` only sees words. If it says there's nothing wrong, that doesn't mean it's well written.

**Step 1**

Say first: only things you could see go in the timeline. What people were thinking goes in the next part.

The lines that belong there: 13:30, 1.8 released. 14:02, photo wall turned on. 14:03, first failure. 14:09, first call. 14:18, somebody starts looking. 14:20, going back from 1.8, and at 14:24 it hasn't helped. 14:27, more connections, and at 14:31 it's worse. 14:36, photo wall turned off. 14:38, back to nought. 14:52, connections put back.

Who was affected: from 14:03 to 14:38, 1010 of 1920 tries failed, for 212 members. That goes where it said “broken for a while”.

Hints in order: in the chat nobody says anything until 14:09. When does `facts.txt` say the first failure was? Write “whoever was on duty” and “whoever turned the switch on”, and not their names.

Ask before moving on: Look at that timeline. Where's the longest gap?

Listen for: From 14:03 to 14:18, fifteen minutes when nobody was looking. That stretch often matters more than who turned it on.

**Step 2**

Say first: go back to that moment, and stand where they were standing.

There are at least these:

- The test site only has 20 photos and takes 0.05 seconds, so it looked fine. The real one has 4100, and takes 2.8 seconds
- Next to the switch it only says “photo wall on the front page”. You can't see that it means one more query, and no page says what to look at before turning it on
- The alert was written and wasn't connected to a phone, so customers found it first
- Nowhere shows that a switch has been touched. The only change whoever was on duty could see was 1.8, so going back from that first made sense

Hints in order: Priti's version says “without testing it”. Go and ask Lou, who'll say: I turned it on on the test site, and it was quick. For everything you write, ask what would've happened that day without it. Wherever you stop at “somebody didn't do something”, ask one more: what was there at the time that could've told them?

Ask before moving on: Lou had tried it on the test site. Why did Priti write that it wasn't tested?

Listen for: Priti didn't ask, and guessed. Once you know how it ended, you feel sure that somebody must've left something out. That's why you read it to the people who were there.

**Step 3**

Say first: list them first, as many as you like, and then ask about each one: does it work whoever it is?

What's left can look like this:

| What to do | Who | By when | How we know it's done |
|---|---|---|---|
| When a switch is touched, a line turns up in the duty chat by itself | Priti | 2026-12-23 | Turn one on and off on the test site, and it's in the chat |
| Connect the alert for too many failures to a phone | Priti | 2026-12-18 | Make the test site fail on purpose, and the phone really rings |
| Have the photo wall worked out ahead and stored, then turn it on | Lou | 2027-01-15 | With 4100 photos, it opens within 0.1 seconds |

If I choose another three, that's fine too. Have me say what each one stops.

Hints in order: “ask first before turning something on” relies on people remembering, and in three weeks it's gone. Could it turn into a sentence you see on the page? If it only stops the photo wall, next time it'll be something else. Switches in the chat and alerts on the phone both work whatever it is. Names can go in this part, because it's who'll do it and not who did it wrong.

Ask before moving on: When all three are done, will something go wrong again?

Listen for: Yes, and it'll look different. But we'll know a good ten minutes sooner, and be able to see what's just been touched.

**Step 4**

Say first: the part at the top's for somebody who wasn't there and only reads three lines.

What helped: the photo wall had a switch, and it could be turned off from a phone on the way in. The front desk kept saying in the chat what customers were seeing, and it was the line at 14:31 that told everybody more connections made it worse.

While I read it, play Priti and Lou, and ask one question each. Priti asks: “The step with the connections, should it say I broke it?” Lou asks: “I tried it before I turned it on. Is that in there?”

I should see: `node check.mjs` says there's nothing wrong with the words.

Ask before moving on: If somebody really does do damage on purpose, do we still not write who?

Listen for: That's a different matter, for different people to deal with, and it doesn't go on this page. By far the most incidents don't come about like that.

### Quick check answers (for the AI only)

1. That's a word from after they knew how it ended. The only thing they could see at the time was that release, and going back was a reasonable step. “Went back to the old version, and it didn't help” is enough.
2. It was wrong, so why did nobody see it all the way to the real site? Who could've seen it, and what could've stopped it?
3. The second. Nobody can say whether the first has been done.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. The part in the middle looks something like this:

```text
## Why it happened

- Every time the photo wall opens, it holds a connection for 2.8
  seconds. The test site has only 20 photos and takes 0.05 seconds, so
  it doesn't show. The real site has 4100.
- Next to the switch it only says "photo wall on the front page".
  Whoever turns it on can't see that it means one more database query.
- 15 minutes went by between the first failure and somebody starting to
  look. The rule for the alert was written but not connected to a phone
  yet, and customers found it first.
- While looking, the switch from 14:02 didn't show up anywhere under
  "what changed today". All that whoever was on duty could see was 1.8.
  So going back from 1.8 first, and then adding connections, both made
  sense.

## What helped

- The photo wall had a switch, and could be turned off from a phone on
  the way in, without a new release.
- The front desk kept saying in the chat what customers were seeing, and
  the line at 14:31 told everybody that more connections made it worse.
```

### Common mistakes (for the AI only)

- Changing the names to “a colleague”, and it still says the same thing.
- Starting the timeline at the first call, and leaving out the six minutes before it.
- Only one reason, followed by “be careful in future”.
- A list of a dozen things, and not one of them with a date.
- Writing it, storing it, and never showing it to the people who were there. Next month nobody looks at whether the three things got done, either.

### Explain it back

1. Tell the boss: if you don't write who broke it, aren't you covering up for them?
2. What does a blameless postmortem mean, and why bother?

For the AI only: Everybody knows who turned it on, and Lou said so too. What this page is for is whether it'd break again with somebody else. Put a name in, and it stops with that person, and nobody goes and changes the words next to the switch or the alert that wasn't connected. And the next person to see something wrong will think first about whether to say so. For the second: it assumes people did what made sense with what they could see at the time. So we write down what they saw, what was missing, and what would help the next person, instead of who to blame. If people feel safe, they tell us what really happened, and we end up with a few fixes that have an owner, a date and a way to check them.

### Next

That's where this group ends. Look back over it from the start: which numbers you measured, whether the log can be searched, which one wakes somebody up, who leads, and whether the three things you wrote down got done. Choose a small site of your own, and do the smallest step of each of the five.
