---
name: Write commit messages that say something
line: The person who comes looking in three months will probably be you.
need: Commit changes
time: 25 min
out: A few commits that make sense to read
checked: 2026-12-24
---
## Explanation

Right at the back of the freezer there’s a tub with a label on the lid, in your own handwriting.

“Food.”

It’s six months old. You shake it. Solid. You hold it up to the light and it looks reddish.

### It was obvious at the time

When you wrote that label you knew exactly what was in there. It was still on your hands. Commit messages go wrong the same way. Move the freezer into `practice`.

```text
$ mkdir freezer && cd freezer
$ pwd
/Users/lin/practice/freezer
```

Wait until the path ends in `freezer` before you put anything in. If the name’s in use, think of another.

```text
$ git init -q -b main
$ git config user.name "Freezer"
$ git config user.email "freezer@example.org"
$ printf 'Beef 500 g\nSalt 8 g\n' > soup.txt
$ git add soup.txt
$ git commit -qm "Food"
$ printf 'Beef 500 g\nSalt 9 g\n' > soup.txt
$ git commit -qam "Change something"
$ printf 'Beef 500 g\nSalt 8 g\n' > soup.txt
$ git commit -qam "Change again"
$ git log --oneline
5b3fef9 (HEAD -> main) Change again
0a01065 Change something
f2c15f3 Food
```

A gram of salt went in and a gram came out. There’ll have been a reason for each. What’s left of it is “Change again”.

### Leave out what I can see through the lid

Some people try harder and write “Cut salt from 8 g to 5 g”.

That’s a big step up from “Change again”. It’s also what `git diff` says. There’s an 8 after the minus and a 5 after the plus. You could label the tub “a square tub” and nobody could call you a liar.

What the diff can’t tell anyone is how dinner went.

```text
$ printf 'Beef 500 g\nSalt 5 g\n' > soup.txt
$ git commit -qam "Use less salt in the soup" -m "With 8 g we drank three jugs of water between us."
$ git log -1
commit 10faf9343dba65c6f99cdaa8212dd885d6868d71 (HEAD -> main)
Author: Freezer <freezer@example.org>
Date:   Wed Dec 30 20:37:20 2026 +1100

    Use less salt in the soup

    With 8 g we drank three jugs of water between us.
```

With two `-m`s, the first is the title and fits on a line. The second is the body, and Git puts the blank line between them. `--oneline` reads out only the titles. The body waits for somebody who wants to know more.

```text
$ git log --oneline
10faf93 (HEAD -> main) Use less salt in the soup
5b3fef9 Change again
0a01065 Change something
f2c15f3 Food
```

One line out of four can answer a question.

You won’t need a body every time. “Correct the spelling on the sign” is plenty for a spelling mistake. The changes that deserve an extra half a sentence are the ones you hesitated over. Whoever comes next will probably stop at the same place.

### One tub, one thing

Two jobs got done this evening. The soup has a different meat in it, and you wrote down a dumpling filling. If they went into one tub, what would you put on the label?

Use two tubs. `git add` was always happy to take things one at a time.

```text
$ printf 'Lamb 500 g\nSalt 5 g\n' > soup.txt
$ echo "Garlic chives, egg, dried prawns" > dumplings.txt
$ git status -s
 M soup.txt
?? dumplings.txt
$ git add soup.txt
$ git commit -qm "Make the soup with lamb, the butcher was out of beef"
$ git add dumplings.txt
$ git commit -qm "Write down the dumpling filling Grandma gave me over the phone"
$ git log --oneline -2
8116885 (HEAD -> main) Write down the dumpling filling Grandma gave me over the phone
42b22a0 Make the soup with lamb, the butcher was out of beef
```

If somebody can’t stand lamb and wants the beef back, there’s just the one tub to find. The dumplings don’t have to leave the freezer with it.

The label’s on the outside, where anyone who opens the door can read it. So no passwords, and no customers’ names or phone numbers. A message stays in the history as a file does. Push the commits and it goes along with them.

### A mistake on the label

Notice a typo just after you’ve stuck it on and your fingers itch to peel it off and do another. If the tub’s only in your own freezer, there’s no great harm. If it’s already been pushed, there may be one in somebody else’s freezer too. You peel yours and theirs still says what it said, and now the two don’t match. Let it be wrong. Write the next one properly.

The tub got thawed in the end. Stewed rhubarb. Everyone had been so sure it was pasta sauce that the spaghetti was already on.

## Topic · Write commit messages that say something

### Before we start

Have you ever gone back over your own commit messages? Could you follow them?

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-words &&
cd git-words &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Course enrolment" > README.md &&
echo "console.log('Places: 10');" > seats.js &&
git add . &&
git commit -m "Start the project"
```

### Quick checks

1. (Step 1) A message says “Change the timeout from 10 to 30”. What's still missing?
2. (Step 2) You've corrected a price and renamed some files, and none of it's committed yet. One commit or two?

### Goals

- Split a pile of changes into commits that each make sense.
- Write messages that say what changed and why.

### Leave out

Commit message conventions and generated changelogs.

### References

<https://git-scm.com/docs/git-commit>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Rewrite three poor messages. Update, Fix bug and Change the places bit | Each says what changed, with the reason wherever there is one to give |
| 2 | Change the places in seats.js to 20 and add a line to the README, in two separate commits | git log --oneline has two more lines and git show lists one file for each |
| 3 | Find three of your own old messages, pick the hardest to follow and write what it should have said. If you have none, use one from the last step | Someone can tell from the new message why it changed without seeing the diff |

### Tutor notes and answer key (for the AI only)

**Step 1**

A reader wants to know why this change was made. Put the result and the reason in the message and leave the how to git diff. Suggest a situation, such as raising the places from 10 to 20 because of a move to a bigger room. Say the result first and the reason second. Read it aloud as if answering “What did you just do?”. A message that only reads the diff out again adds nothing. Keep secrets and company information out of messages.

Ask before moving on: Which part couldn't anyone get from the diff?

Listen for: The reason.

**Step 2**

add can pick just some of the changes, and this is where that pays off. One commit says one thing. If I need “and also”, it should be two. Look at `git status` after the changes, `git add` one file at a time and check with `git diff --staged` before each commit.

Ask before moving on: If the number of places turns out to be wrong, how do separate commits help?

Listen for: I can undo that one without touching the README.

**Step 3**

Rewrite it on paper and leave the history alone. List the messages with `git log --oneline` and think about what the change was for. If I can't remember, that's the reason it needed writing down.

Ask before moving on: Should you go back and change an old message that's already pushed?

Listen for: No. Rewriting history affects other people. Write better ones from now on.

### Quick check answers (for the AI only)

1. Why. The numbers are in the diff, but not that the big file takes twenty seconds to export.
2. Two. If the new names have to go back one day, the price can stay.

### Explain it back

Who does a good commit message help, and what does it say?

For the AI only: Whoever has to find out why something changed, often me, and anyone reviewing it. It says what changed and why. The diff already shows how.

### Next

A README someone can actually follow
