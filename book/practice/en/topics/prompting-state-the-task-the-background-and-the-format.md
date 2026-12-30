---
name: State the task, the background and the format
line: It got it wrong. First see whether you told it everything.
need: Have used any AI chat
time: 30 min
out: One improved prompt, with the results from before and after
checked: 2026-12-30
---
## Explanation

You say to the AI, write me a message, netball training’s moved.

A few seconds and it’s done. It’s friendly, it reads well, and it hopes everyone has a wonderful session. You’re about to copy it when you notice a sentence in the middle. “We’ll now be on Court 3. Please arrive 10 minutes early.”

Where did Court 3 come from? You never said that. Nobody’s decided on ten minutes early either. The club’s got two courts.

### It fills in whatever you leave blank

There was exactly one thing in what you sent, which is that training’s moved. Where to, on which day, who’s going to read it, all of that was blank.

A person would look up and ask you. A model could too, but often it doesn’t. It just writes on. Making things sound right is what it does, and a message like this usually has a court number in it, so in goes a court number. The better it reads, the less you notice the parts it made up.

So when you get something you’re not happy with, don’t tell it to “have another go” just yet. Read it from the top and circle everything you never said that it sounds quite certain about. Every circle is something you left out.

### A prompt somebody else could follow

Claude’s documentation has a very plain test for this. Show your prompt to a colleague who knows nothing about it and ask them to do what it says. If they’re puzzled, the model will be too.

By that rule, the sentence from the beginning turns into this.

```text
Write a message for the parents' group chat.

Background:
- The group is the parents of 12 kids in junior netball. They all know the usual time.
- This Saturday we're moving from the outside court to the school hall, because the court's being resurfaced.
- Just this once. The time stays the same, 9 am.

Format:
- Three sentences at most, and the first one says we've moved.
- Write the way people talk in a group chat. No heading, no sign-off.

Limits:
- Use only what's written above.
- If you think something's missing, ask me. Don't fill it in yourself.
```

There are four things in it. The **task** is what it’s to hand in. The **background** is what it can’t possibly know, like who’ll read it, what’s happened and why. The **format** is what it looks like. The **limits** are what it mustn’t do, and what to do when it isn’t sure.

It doesn’t matter what you call the headings, or whether you have any. They’re for you, so you can see at a glance which box is still empty.

The last one’s the easiest to forget. When you’re writing, it never seems worth saying “don’t make things up”.

### How short is “a bit shorter”?

There are words where you know exactly what you mean and the other side doesn’t. Short, formal, lively, change it slightly. They’re all like that.

If you can count it, write a number. Three sentences at most, one thing per line. If you can’t, show what it should look like, the way people talk in a group chat. If you’ve got an older message that went well, paste it in and say “like this”. That beats describing it for half an hour.

And say what you want whenever you can. “Don’t ramble” tells it that one road’s closed and leaves several dozen open. With “the first sentence says we’ve moved” it knows which way to go.

### Add the “because” while you’re there

There are two ways to write the same rule.

```text
No more than 8 words a line.

No more than 8 words a line, because it goes on the small screen by the clubhouse door and long lines get cut off.
```

With only the first, it counts the words and gets it right. A little later you say, now one in Vietnamese, please. What does eight words mean in Vietnamese? Without a reason it can only guess. With the second version, it’ll probably work out that this one has to fit on the little screen too.

No rule covers everything. A reason carries on a bit further, to where the rule stops.

### From the symptom to what’s missing

| What you see | What was probably missing |
|---|---|
| A court number, a date or a price you never mentioned | It wasn’t in the background, and the limits didn’t say to ask |
| It’s all correct, but it sounds like a letter to the mayor | You didn’t say who it’s for |
| You wanted a message and got a page with three headings | You didn’t give a format |
| You wanted one sentence changed and it rewrote the lot | You didn’t say what to leave alone |
| It’s all right as far as it goes, but it isn’t what you wanted | The task itself was vague. Write one, improve one, or find what’s wrong with it? |

Sometimes all four are there and it still doesn’t do it. That happens. It isn’t always you. Try once more, or say that one thing again by itself.

### So which sentence did it?

You can also keep adding things in the same chat, one after another, and you’ll end up with something good. Only, by then it’s seen five rounds of back and forth, you can’t tell which sentence made the difference, and next time you start from nothing again.

If you want to know, open a new chat, send the whole prompt afresh and change one thing at a time. It never writes exactly the same thing twice, so when the difference is small, send the same one a couple more times before you decide.

You can try it the other way round as well. Take a sentence out. If nothing changes, you didn’t need it. A prompt doesn’t get better by getting longer. Writing “very important” five times isn’t worth as much as the right address once.

## Topic · State the task, the background and the format

### Before we start

1. When did you last have an AI write something, and what didn't you like about it?
2. Do you usually type one sentence or a whole paragraph?

### Starting code

No code needed. Have me open a separate new chat for the experiments. First I send only this and keep the answer:

```text
Write me a notice, the English class has a new time.
```

### Quick checks

1. (Step 2) Besides what to do, what else should you tell it?
2. (Step 3) “Write it a bit more naturally.” Does it know what that means?
3. (Step 4) Why say why?

### Goals

- Turn a vague sentence into a prompt somebody else could follow too.
- Look at an unsatisfying answer and point to what I left out.

### Leave out

Collections of prompt templates, role-playing tricks and writing system prompts.

### References

<https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices>
<https://developers.openai.com/api/docs/guides/prompt-engineering>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at the notice that one sentence got me and circle what it made up | At least three circles, such as the date, the place or the tone |
| 2 | Add four things, who it's for, what's happened, how long it should be and what mustn't be in it | Sent again, and everything I circled is now right |
| 3 | Replace the vague words, such as “more natural” or “a bit shorter” | Every one is now something you could measure |
| 4 | Give one rule a “because”, then try a situation it wasn't told about | I can say whether the reason changed what it did |
| 5 | Improve a prompt I really sent lately in the same way | The results from before and after are side by side and I can say how they differ |

### Tutor notes and answer key (for the AI only)

**Step 1**

If something's missing, it doesn't stop. It fills it in, and often very convincingly. What it filled in tells me what I left out. Hints: What's the new time? Did you say so? Who's it for? Has it apologised on your behalf, or promised anything?

Ask before moving on: What happens if you send this notice out as it is?

Listen for: The time may be invented, and somebody makes the trip for nothing.

**Step 2**

Imagine giving it to someone very capable on their first day here. Whatever they don't know has to be written down. The four things are task, background, format and limits. Limits means what not to do and what to do when unsure. Use these facts: It was Sunday at 10 and it's now Sunday at 2 pm. The place stays the same. It goes to the 6 people who've enrolled. Anyone who can't come gets all their money back. Please reply by Friday. Hints: First write who'll see it. Then list the facts one by one. Last the length and a sentence such as “Don't fill in anything you haven't been told. Mark it and ask me”.

Ask before moving on: Which of the four do you leave out most often?

Listen for: It varies. Many people forget who it's for and what to do when unsure.

**Step 3**

“Short” is three sentences to me and may be three paragraphs to it. If it can be counted, write a number. If not, show what it should look like. Hints: “A bit shorter” becomes “no more than 60 words”. “More natural” becomes “like a text to someone you know, no 'Dear Sir or Madam'”. Or paste in a message you like and say “like this”.

Ask before moving on: Which is easier to follow, “don't be formal” or “write it like a text message”?

Listen for: The second. Saying what I want is clearer than only saying what I don't.

**Step 4**

With a reason, it knows which way to lean in a situation I didn't think of. An example is “no emojis” and “no emojis, because a screen reader will read this message aloud”. Hints: Add the reason about the screen reader. Then ask it to put a web address in. See whether it says what the address is for, or leaves out a long string of symbols.

Ask before moving on: What does it do with a rule that has no reason?

Listen for: Follow the letter of it, and guess wherever the rule doesn't reach. If I see no difference between the two, that's normal too, and I note it honestly.

**Step 5**

With my own example I find out whether I can do it. Write down first what would count as good, then change the prompt. Swap company material and other people's names for made-up ones first. Hints: Find the one you weren't happy with. Go through the four things and add what's missing. Send it in a new chat and compare.

Ask before moving on: Your prompt's three times as long now. Does all of it help? How would you know?

Listen for: Delete a sentence and try again. If nothing changes, it can go.

Quick checks: 1. Who it's for and the background, format and length, limits and what to do when unsure. 2. No. Show an example or say it so it can be measured. 3. Then it can judge by the reason in cases I didn't cover.

Watch for adding more and more in the same chat until nobody knows what helped, changing many things at once, and a lot of “please be sure to” and “very important” without a single fact.

### Explain it back

You can add only one of the four. Which would you add first, and why? What do you include in a good prompt?

For the AI only: Any good reason will do. The background first, say, because without the facts it can only invent. A good prompt has the task, the background, the format I want, and what to do when something is missing.

### Next

Give examples
