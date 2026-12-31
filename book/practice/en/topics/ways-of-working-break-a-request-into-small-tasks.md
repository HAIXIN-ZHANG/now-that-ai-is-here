---
name: Break a request into small tasks
line: “Just add a way to cancel. That’s easy, right?”
need: Have made a small project and can commit
time: 30 min
out: A task card somebody else could pick up
checked: 2026-12-25
---
## Explanation

Your grandmother’s on the phone. “You’re good with computers. Could you do something with those photos? It’s easy, isn’t it?”

The photos fill two large boxes. They go back forty years.

### “Do something”

You start thinking about it that same evening. Buy a scanner. Build a website. Sort them by year, have it recognise the faces, put a story under every one. By eleven it’s getting better and better, and so is the budget, in the wrong direction.

Next day you ring back and ask a few more questions.

What’s brought this on? Oh, my sister’s coming over next month. We haven’t seen each other in years.

Do you want all of them? Goodness, no. Just the few from when we were girls.

How would you like to look at them? In my hands, of course. The writing on that phone is tiny.

Any words underneath? Just the names. I’ll be doing the talking.

No website, no scanner, no face recognition. “Do something” was the first way of putting it that came to her. What she had on her mind was a visitor next month.

Most one-line requests reach you like this. What gets said is a way of doing it. What doesn’t get said is what’s going on. Look back at that phone call and you’ll find four things came out of it. Why it’s wanted, what won’t do, what’s being left out this time, and when it’s needed by. When a colleague says “just add a button, that’s easy, right?”, it’s usually the same four that are missing.

### Cut it the long way

So now you know. A dozen or so photos, enlarged, printed, names added, put together in an album. How do you divide that up?

One way comes very naturally. Find all the photos, then scan them all, then repair them all, then print them all, then bind the lot. Every stage is wonderfully tidy. In the third week your grandmother asks how it’s going, and what you have to show her is a folder.

Here’s another. **Finish one photo first.** Find it, enlarge it, print it, put the names on and take it round.

She puts her glasses on, and takes them off again. It’s certainly big enough. But what are the names doing right next to our faces? Put them on the back.

Lucky you’d only printed one.

Each small piece goes all the way from beginning to end. It’s fine for it to be thin, as long as somebody can use it when it’s done and you can tell whether it’s right. In a program, that means not spending the first week building the whole database. Let one person press one button and have one real thing happen, ugly as you like.

To see whether you’ve cut a piece well, try finishing this sentence. “When it’s done, who can do what?” If the best you’ve got is “when it’s done, the photos have been scanned”, you’ve cut across.

### Which photo goes first?

Which one do you start with? The one you’re least sure of.

There’s one that got wet. Half of her sister’s face has gone, and you don’t know whether it can be saved. If it can’t, you’d want to know early, while there’s still time to ask whether her sister has another print at home. Open it on the last day and all that’s left to give is an apology.

Some people start with the most useful one instead. Get the picture of the two of them done, so if time runs out, at least there’s that. Both make sense. It depends which you’re more afraid of this time. The poorest bargain is starting with the easiest. You have a lovely time and find out nothing.

### Write it for somebody else

Your cousin offers to help. Your cousin didn’t hear a word of that phone call. So it has to be written down.

```text
Repair the photo that got wet

Why: Gran’s sister is visiting next month and they want to look at it together.
Do: Clear up the face. Enlarge it to A4, to hold in the hand.
Don’t: No colouring in. No other photos.
Done when: Gran can tell who it is without her glasses.
```

The “why” line looks like padding. Then, halfway through, your cousin notices somebody in the background. Should that person go? The card doesn’t say. One look at “look at it together” and your cousin knows to come and ask who it is.

The “don’t” line is there for your cousin’s enthusiasm. Leave it out and next week you’ll be handed one in full colour.

## Topic · Break a request into small tasks

### Before we start

Have you ever been given a one-line request, at work, in a casual job or in a group project? What went wrong later?

### Starting code

No code needed. Play Mina, who runs the courses and asks for the feature. Her opening line is this.

> “People keep ringing to cancel, it's driving me mad. Could you put a way to cancel on the site? That's easy, right?”

Mina knows the following but only says it when I ask.

- Five or six people a week ring to cancel at the moment.
- Cancelling closes the day before the course starts, because the materials are ready by then.
- A place that's freed up has to be open to someone else straight away.
- Anyone who cancels and changes their mind enrols again.
- No email notices. That's for later.
- What matters most is having it before the new courses start next month.

### Quick checks

1. (Step 1) A colleague writes, "Could you add an export button? Should be easy." What do you ask before you write any code?
2. (Step 2) What's wrong with splitting it into “the database”, “the API” and “the page”?
3. (Step 3) One piece is easy, one is what people want most, and one you don't know how to do at all. Which can wait till last?

### Goals

- Use a few questions to find out what a one-line request leaves out.
- Split it into pieces that can each be shown to somebody.

### Leave out

Story points, agile meetings and which project tool to use.

### References

<https://google.github.io/eng-practices/review/developer/small-cls.html>
<https://www.atlassian.com/agile/project-management/user-stories>
<https://docs.github.com/en/issues/tracking-your-work-with-issues/learning-about-issues/about-issues>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask Mina six questions at most, then put the request into three sentences of my own | I know when cancelling isn't allowed and what's left out this time, and Mina says “Yes, that's what I mean” |
| 2 | Split it into three to five pieces, each with a result you can see | Every piece has a sentence saying what can be seen when it's done, and none of them is only “write the back end” |
| 3 | Put them in order and write up the first so a colleague could take it over | It says what to do, what not to do and what counts as done, and the colleague has one question at most |

### Tutor notes and answer key (for the AI only)

**Step 1**

A one-line request often names a method. Find the trouble behind it first, so the method fits. Four things are worth asking. Why is it needed, when mustn't it work, what's left out this time, and when is it needed by? As Mina, be easy-going and a little busy. Answer only what I ask and don't volunteer the rest. If I ask about technology, say that's up to me. If I'm stuck, hint at how much bother cancelling is now, whether anyone can cancel at any time, and what happens to the empty place. If I decide the date rule for Mina without saying so, point that out.

Ask before moving on: Mina says it's easy, right? How do you answer without scaring her or promising anything?

Listen for: Any wording that checks two or three things first and says when I'll come back with an answer.

**Step 2**

With one big piece, nobody sees anything for two weeks. Small ones can each be tried, so a mistake shows early. Split by what a person can do, not by technical layer. A piece may be thin but it runs from end to end. The thinnest might be pressing cancel on the page, my name disappearing and one more place showing, with no date rule yet. The date rule can be its own piece. Have me finish “When it's done, who can do what?” for each. Pieces of five minutes are too small.

Ask before moving on: Can “add a database field for cancelled” be a piece of its own?

Listen for: Better not. Nobody can use it when it's done or tell whether it's right. It belongs in the first piece.

**Step 3**

Start with the riskiest piece or the most useful one. Leave the riskiest to the end and there's no time left if it goes wrong. A colleague wasn't in the conversation, so the card needs the background, what to do, what not to do and what counts as done. Start with why, so they can choose well when something isn't covered. Include what Mina ruled out. Then play the colleague and ask me your one question.

Ask before moving on: Halfway through, Mina says, “While you're at it, add an email.” What do you do?

Listen for: Write it down as a separate piece and agree with her when it fits. Don't slip it quietly into this one.

### Quick check answers (for the AI only)

1. What it's for, and who does what with the file. Then what won't do, what's left out this time, and when it's needed. Perhaps they only want one number.
2. Nobody can use any of the three by itself, and you can't tell whether it's right until they're all done. Cut it so each piece goes from beginning to end.
3. The easy one, because it tells you nothing new. Start with the most useful or the one you're least sure of, whichever worries you more.

### Explain it back

Take one minute. A request like this comes in. How do you break it down?

For the AI only: I ask why it's needed, what the rules are and what's out of scope. Then I split it into thin pieces a user could try, and start with the riskiest or most useful one.

### Next

Write down what done means
