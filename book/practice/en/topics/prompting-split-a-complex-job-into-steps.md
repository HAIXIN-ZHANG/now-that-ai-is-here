---
name: Split a complex job into steps
line: Ask for five things at once and one of them gets forgotten.
need: Can write a clear prompt and give examples
time: 40 min
out: A little production line in three steps, each with a check
checked: 2026-12-30
---
## Explanation

On your way out, you tell your twelve-year-old everything in one breath. Take the bins out, drop this parcel at the post office while you’re at it, get two spring onions on the way back, tell Mrs Kowalski downstairs the plumber’s coming on Tuesday, oh, and don’t forget your key.

OK, comes the answer.

Half an hour later the bins are out and the parcel’s posted. There are three spring onions. Mrs Kowalski hasn’t heard a thing. The child’s sitting on the front step without a key.

### All at once, and you can’t see where it went wrong

Give an AI something big and it’ll do the whole lot in one go too, and hand you a beautifully tidy page.

Say you throw it twelve emails from the neighbours. “Sum up what people think about the renovation noise and write to the body corporate.” The letter’s good. In it is the sentence “Most residents would like no work at all at weekends”.

Most? How many’s that? You go back and count. Four of them mention weekends, and one of those says weekends are fine as long as it isn’t too early.

Which part went wrong? Did it miss something while reading, or miscount, or did “a few” turn into “most” because it made a smoother sentence? Any of those is possible. Nothing’s left from the middle, so you can only start again, and next time perhaps it goes wrong somewhere else.

### Cut between understanding and writing up

Splitting it means that the part in the middle comes to light.

1. Copy the requests out of every email, one per line, with who said it and their exact words after it. No letter yet.
2. You look at the list. You compare it with the exact words and fix what’s wrong.
3. From the corrected list, it writes the letter.

What comes out of step one isn’t pretty, but you can check it. “Unit 5: weekends OK, not before ten.” One look tells you that isn’t the same as “no work at all at weekends”.

Here, a correction is one line. Let it through and it’s wrong in the letter, and the letter goes out wrong, and then the body corporate puts it on the noticeboard.

So the first cut usually goes between **understanding** and **writing up**. Those are different jobs. One has to be honest and the other has to be good with words. Do them together, and the one that’s good with words tends to start deciding for the honest one.

For writing the letter it’s best to open a new chat and paste in only the corrected list. If you bring the old emails along too, it’ll read something else into them again.

### Where to stop

You don’t need somebody watching after every step. Put the stops in front of whatever’s **hard to undo**. Before it’s sent to other people, before you pay, before you delete.

Some checks don’t need a person. Are all twelve emails on the list? Has every entry got its exact words? Can those words be found in the email? A few lines of code will do that, faster than a person and without getting drowsy.

Whether it means what they meant, a person still has to say. You can have the AI pick out the ones it isn’t sure of and look at those first. It saves a bit of effort.

### Too many steps is bad as well

So wouldn’t ten steps be even safer?

Let’s work it out. Say each step comes out right 95 percent of the time, one straight after another, with nobody checking in between.

```js
for (const steps of [1, 3, 5, 10]) {
  console.log(steps + ' in a row, all right: ' + Math.round(0.95 ** steps * 100) + '%');
}
```

It prints:

```text
1 in a row, all right: 95%
3 in a row, all right: 86%
5 in a row, all right: 77%
10 in a row, all right: 60%
```

Ninety-five percent sounds like a lot. After ten steps it’s sixty. That’s an assumption, and real steps aren’t so evenly matched, but the point stands. **Splitting it up doesn’t make it more accurate. The checks in between do.** If you split and don’t check, the message has only been passed on more often, and a little gets lost each time.

Every extra step also means a bit more waiting, and paying for the reading again.

### To split or not to split

| Look at the job | What to do |
|---|---|
| Short, and you can see at a glance if it’s right | Don’t split it. Ask for it all at once |
| Everything later rests on facts from earlier | Cut after the facts |
| Somebody has to agree to something in the middle | Cut before they agree |
| Two different jobs, like sorting first and then translating | Split it, with its own instructions for each |
| Several things that don’t depend on one another | Do them side by side. No need to queue |

Models are getting better at organising themselves, and quite often you can hand over five things and nothing’s forgotten. So ask for it all first and see whether anything is. Split it when something’s missing, or when it’s wrong and you can’t find where.

There’s a lazy version as well. Ask for everything at once and add just one sentence, “First list the facts you found, then write the letter.” The list and the letter come in the same answer, and at least you can see what it went by. It just won’t stop and wait for you, so if there’s a mistake it carries on with it to the end.

As for the child, there’s a note now. Five things, and each gets crossed off when it’s done. The note went down the stairs, everything got crossed off, and it came back up looking very pleased with itself.

There were still three spring onions. The third one, it turned out, was from Mrs Kowalski.

## Topic · Split a complex job into steps

### Before we start

1. Have you had an AI do something big in one go? How did it turn out?
2. What do you do when you notice halfway that something earlier was wrong?

### Starting code

No code needed. These are messy notes from a meeting:

```text
Lin says Sunday's session is full, two people waiting, can we add another one
May says 2 pm would work but the room has to be set up on Saturday, nobody said who
the teacher says 8 people at most for the extra one, not enough handouts, need to print more, about $40
Lin says so the price stays 60 then, or was it 65 last time, have to look that up
in the end: decide by Thursday, send a message to the people waiting
```

### Quick checks

1. (Step 1) When everything's done at once, why is a mistake hard to find?
2. (Step 3) What do you check first between two steps?
3. (Step 5) Is it better the finer you split it?

### Goals

- Split something big into steps whose results I can see and check.
- Say when it isn't worth splitting.

### Leave out

Joining the steps with code, running them side by side and agents.

### References

<https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices>
<https://www.anthropic.com/research/building-effective-agents>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask for everything at once, a to-do list and a message to the two people waiting | Compared with the notes, I've circled what's invented, missing or stated too firmly |
| 2 | Do only the first part. Put the facts in three columns, “decided”, “still open” and “to look up” | Every entry can be found in the notes, and the price is under “to look up” |
| 3 | Check the three columns myself and only go on once they're right | Checked at least once, with what I changed. If nothing, “checked” |
| 4 | From the corrected columns, have the AI write the to-do list and then the message | Nothing in the message is still open |
| 5 | Compare all at once with step by step, and write down how I'd do this from now on | I can say which parts can go together and which have to stay apart |

### Tutor notes and answer key (for the AI only)

**Step 1**

First see what happens when it does everything at once, without saying straight away that it can't. Three sorts get circled, what was never said, what's missing, and where “I think” has turned into “it is”. Hints: What price did it write? Has it appointed somebody to set up the room? “Decide by Thursday” and “decided” are two different things.

Ask before moving on: There's a wrong price in the message. You go back to find where it came from. Where was it?

Listen for: I can't tell. It may have misread or got it wrong while writing. There's nothing in between to look at.

**Step 2**

Separate understanding from writing up, and first put what was understood where I can see it. It mustn't write a message in this step, only collect facts, each with the exact words. Hints: Say first what each column means. Add “If the notes don't say it, put it under 'still open' and don't fill it in”. Ask for the exact words after each entry.

Ask before moving on: Which column does “about $40” go in?

Listen for: To look up, or still open. Any good reason will do, as long as it isn't under “decided”.

**Step 3**

A mistake is one entry to correct here. If it gets through, it's wrong in everything that follows. Checks belong just before the point where the consequences are greatest, such as before it's sent to people. Hints: Compare every entry with its exact words. Look for prices, times and numbers of people in particular. Is there an entry nobody ever said?

Ask before moving on: Could another AI do this check?

Listen for: It can go over it first and pick out anything suspicious. If it's going to other people, I look at it myself in the end.

**Step 4**

It gets the corrected columns and not the messy notes. Open a new chat and paste in only the columns, so old mistakes don't come along. Hints: The to-do list first, each with who and by when. If there's nobody, write “nobody yet”. Then the message, using only “decided”. For anything open, the message can say “we'll let you know by Thursday”.

Ask before moving on: Is the extra session decided, or still being discussed? How should the message put it?

Listen for: Still being discussed. It can only say it's being arranged and there'll be an answer by Thursday.

**Step 5**

Another step means more waiting and more usage. There are two reasons to split, that somebody has to look in the middle, or that the parts are different kinds of job. Hints: Can the to-do list and the message be asked for together? What about collecting facts and writing the message? If the meeting was two sentences long, would you still split it?

Ask before moving on: What's bad about cutting it into ten steps?

Listen for: Slow and dear, a little may be lost in each, and I'd stop bothering to look.

Quick checks: 1. There's nothing to see in the middle, so I don't know if it misread or miswrote. 2. Whether the facts are right, numbers and times first. 3. No. Only where I want to look, or where the kind of job changes.

Watch for saying three steps and still sending it all in one message without a stop, checking only whether it reads well without comparing the exact words, and pasting the messy notes into the new chat again.

### Explain it back

You've got a big job to do. Where do you make the first cut? And why split a task into steps at all?

For the AI only: It depends on the example. Between understanding and writing up, or before somebody has to agree, both make sense. I split it so I can check the facts before anything gets written. A mistake is easier to fix early.

### Next

Get JSON you can rely on
