---
name: Write down what done means
line: You say it’s finished. They say it isn’t. Nobody’s lying.
need: Have made one small feature
time: 25 min
out: A list that gives the same answer whoever checks it
checked: 2026-12-25
---
## Explanation

“I’ve done the kitchen.”

“And the pan in the sink?”

“That’s soaking.”

### Nobody’s lying

To him, done means the dishes are washed and the bench has been wiped. The pan was burnt. It needs the night. Obviously that doesn’t make the kitchen not done. To her, done means you walk in and there’s nothing left to wash.

Nobody was trying anything on. They used the same word, and each had a kitchen in mind. It took somebody opening the door to find out it wasn’t the same one.

In software, “finished”, “works” and “all good” are words like that. One person means it sincerely, the other believes it, and on Monday morning there’s a pan in the sink.

### Something you can see

You can’t check “clean”. She says it should be clean. He says it’s pretty clean. There they stand. Put it another way and it gets easier.

| Instead of | Say |
|---|---|
| Wipe the bench properly | Run your palm along it and it isn’t sticky |
| Do the dishes | The sink’s empty and the plates are in the cupboard |
| Sort out the rubbish | New bag in the bin, old one downstairs |

Ask a neighbour in to check the right-hand column and you’ll get the same result. That’s the only test of whether it’s written well. **Somebody else checks, and the answer stays the same.**

For a feature, write it the same way in three parts. What was there, what somebody did, what they saw.

“There are two books in the cart. She presses Remove next to one of them. That one’s gone, the other’s still there, and the total now says $32.”

How many books, which button, how much money. All of it is pinned down. Write “after removing, the page updates correctly” and you’re back to clean and pretty clean.

### Other than an ordinary evening

Once you’ve written up the evening where all goes well, you’d love to close the notebook. But nobody ever had the argument on an evening when all went well.

What if the pan’s burnt? Does soaking count? Soaking until when? If someone’s making a snack at nine, what time does the kitchen have to be done by? He’s working late tonight, so whose turn is it?

Ask any of these standing at the sink and it sounds like picking a fight. On a Sunday afternoon, with both of you on the sofa, it’s only a chat. Same words, three days earlier, an entirely different flavour.

In the end that’s when they wrote theirs, on a Sunday afternoon with the kitchen still clean. A feature gets an afternoon like that too, before the work begins, and the questions aren’t far off the kitchen ones. What if it’s too late? What if it’s someone else’s? What if they press it twice? What if the connection drops halfway? And the moment right on the line. If it says “before ten”, is ten o’clock in?

There’s always one that neither of you can answer. Write it down with a question mark and take it to whoever makes the rules. Decide it for them on the quiet and you’ve got another pan soaking.

### What you do every time, write once

A few things have nothing to do with what was for dinner. Gas off, stovetop wiped, bin out. Put them on every evening’s list and it’ll grow so long that nobody reads it.

So they get a list of their own on the fridge, and it always applies. Anything special about tonight’s dinner goes on tonight’s.

Teams keep two lists as well. The one on the fridge, which every feature has to meet, is the **definition of done**. The one for this feature alone is its **acceptance criteria**. To tell where a line belongs, ask whether you’d still have to do it if you’d cooked something else.

The first version on their fridge had thirty lines. It was up for a week and neither of them noticed that line nineteen was turning off the gas.

### The one you didn’t get to

There’ll be nights when you’re just too tired and the stovetop stays as it is. The best thing to say then is, “I haven’t done the stovetop. I’ll do it in the morning.”

Say it, and she won’t get a surprise. Don’t, and she’ll see it the moment she walks in, and the stovetop won’t be all she sees.

## Topic · Write down what done means

### Before we start

Has there been a time when you thought something was finished and someone else said it wasn't? What was missing?

### Starting code

No code needed. Practise on this feature. The rules are already set.

> People can cancel their own enrolment on the site. From 00:00 on the day before the course, they no longer can. When someone cancels, the place is free straight away.

### Quick checks

1. (Step 1) Somebody writes, "The search should be fast." How would you put it so that it can be checked?
2. (Step 2) You've written down what people see when they change their email address and all goes well. What else needs a line?
3. (Step 3) "It can be used with the keyboard alone" and "The place is free again after cancelling". Which one's for every feature, and which only for this one?

### Goals

- Turn “it's done” into lines anyone can try.
- Write them before the work starts, not afterwards.

### Leave out

Writing automated tests, formal test procedures and agile vocabulary.

### References

<https://scrumguides.org/scrum-guide.html>
<https://www.atlassian.com/agile/project-management/user-stories>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write three lines for when all goes well, as what was there, what someone did and what they saw | All three have a particular person, course and number, with no “correctly”, “properly” or “user-friendly” |
| 2 | Add at least four for when it doesn't | Too late, someone else's, pressed twice and connection lost are covered, and each says what the person sees |
| 3 | Have the AI go through the list as a tester, then pick out what every feature needs | Every vague spot it found is fixed, and I have two lists, one for this feature and one for every time |

### Tutor notes and answer key (for the AI only)

**Step 1**

Two people picture different things when they hear “works”, and finding out at the end is late. Written so it can be tried, it gives the same result whoever tries it. Show me one for a different feature first. English has 1 place left. Lin presses Enrol. The page says “Enrolled”, the places show 0 and the button can't be pressed again. If I'm stuck, ask who, which course and how many places there were. Ask what happens to the list of names, the number of places and the button, and what a refresh shows. If I describe the inside, such as calling the cancel API, ask what the person sees. One line, one thing.

Ask before moving on: “Free straight away.” How soon is that, and how would you write it so it can be tried?

Listen for: Something visible, such as another person refreshing the page and seeing one more place.

**Step 2**

Trouble is mostly found off the smooth path. A rule about time needs the exact moment on the line, or two people will build it two ways. It also needs to say whose clock, because midnight in Sydney and midnight in Perth aren't the same moment. Take a course on Sunday at 10:00. Can I still cancel at 00:00 on Saturday? A minute earlier? What happens if Zhou tries to cancel Lin's enrolment? Does pressing twice free two places? What does the person see when the connection drops?

Expected for the first two, from the rule above: at 00:00 on Saturday, no. A minute earlier, yes.

Ask before moving on: The rules don't say and you're not sure. What then?

Listen for: Write it as a question and take it to whoever makes the rules. Don't decide quietly and don't keep quiet about it.

**Step 3**

Someone who wasn't involved can see what only makes sense to me. Play the tester with nothing but the list. Pick one or two places you couldn't follow and say why. Don't fuss over wording. A line without a number or the exact words on the page usually can't be tried. Some things every feature needs, such as a review, passing tests, a look on a phone, working from the keyboard and updated instructions. That's the definition of done, and the whole team shares one. For each line ask whether another feature would need it too. Keep the shared list to six lines, or nobody will read it.

Ask before moving on: Time's short and one line can't be met. What do you do?

Listen for: Say so early, decide with whoever makes the rules whether to be late or leave it out this time, and write that down. Don't act as if you hadn't seen it.

### Quick check answers (for the AI only)

1. With something two people would both see, such as "With 500 courses on the list, the results are there within a second". Everybody has their own idea of fast.
2. The times it doesn't go well: the address belongs to somebody else, they aren't allowed to, they press twice, the connection drops halfway. For each, what they see.
3. The keyboard is for every feature, so it goes in the definition of done. The place is only about cancelling, so it's one of this feature's acceptance criteria.

### Explain it back

Pick one line from your list. What would go wrong if it weren't there? And how do you know when a task is done?

For the AI only: A particular consequence, such as someone cancelling an hour before and the materials going to waste. We agree on acceptance criteria before starting, I test each one, and I meet the team's definition of done as well.

### Next

Take a review and answer the comments
