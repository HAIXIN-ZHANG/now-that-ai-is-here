# Part Openings and Book Map

## Part I · What a page connects to

The page AI hands you looks complete. Open it, press a button, get a result. It’s more like a little shop with only its front showing. Behind the door a browser is laying out the words, a service is checking who’s come in, and a database is writing down names one by one. We’ll start by sketching the rooms. Later, when something goes wrong, you’ll at least know where to knock.

## Part II · What the learner sees and does

The design says “Photography”, and the button has just the right amount of curve at the corners. Then the teacher sends the real course title and suddenly there’s nowhere for the button to go. Once you find room for it, a student enrols in the window on the left and the one on the right is none the wiser. We’ll stay on this side of the screen for a while and see what it takes for a good-looking page to tell a student the truth.

## Part III · An interface and the people on both sides

When the page says “You’re enrolled”, the news has come from somewhere else. The API stands between a page that’s eager for an answer and a service that works to a set of rules. AI can write an API quickly. All the fields are there and the status codes look the part. You may still have to spot the difference between a search that found no matching courses and a search that couldn’t be completed. The second school’s handouts should stay out of the first school’s hands, too. We’ll follow a request out the door to see who takes it and what comes back.

## Part IV · Records, queries and copies

Once a name is in the database, you’d think things could settle down. The database has worries of its own. If the same person presses twice, how many people do we count? Two hands are already reaching for the last chair. After the course changes its name, will the printed roll still know which class it belongs to? AI can give you a beautifully tidy set of tables that counts the wrong number of people. Pull up a chair by the ledger. We’ll see where records go, how to find them and why the copies don’t always agree.

## Part V · Waiting work and reliable systems

Most days the course site is quiet. Then enrolments open at nine and everybody presses the button at once. Some work can carry on after you leave. The teacher closes her laptop and someone still has to convert the handout. When you try the code AI wrote, there’s usually one person at the door. What happens when eighty turn up at once, or the power goes out on the ninety-ninth handout? This part is about waiting. Who’s in the queue, who gets served first, how unfinished work carries on and how work that’s done stays done.

## Part VI · Getting software to the learner

Getting a program from your computer to a student’s is a house move. Something always gets left behind. A temporary file, a key, a machine that quietly restarts in the night. AI can write the deployment configuration. It can’t see the old page still open on release night or add up the school’s bill for the month. We’ll go with the program to its new home and watch what happens while the old version and the new one are both taking calls.

## Part VII · Finding evidence when things go wrong

On the day something goes wrong, everyone sounds quite certain. Search is slow. The database has gone red. The backup is green. AI can help read the logs and work out where to look, and it has only the traces we left it. We’ll see what’s worth recording on a quiet day. Later, when the door is closed, whose clock do we start with, which trace can we trust and how do we know the roll really is back before we open up again?

## Part VIII · AI in the product and at the workbench

For most of the first seven parts, AI has been behind you, writing code. Now it comes out to the counter. A student finds it beside the course and asks, “Can I enrol?” It has to read the right school’s notice, keep other people’s rolls private and leave someone a way to put things right when it gets an answer wrong. At the same time it’s still at your workbench. Someone still has to read what it writes. We’ll put those two jobs side by side and see what each asks of us.

## A map of the book

Each part adds something to this map. If you lose your bearings halfway through, come back and see which box you’re standing in.

```text
Student’s browser
  Parts I–II    How the page appears and what it tells the student
    │  Request ↓   ↑ Reply
API and application service
  Part III      Who takes the request and what they can promise
    │
Database, search and reports
  Part IV       Where the names go and how to count them correctly
    │
Background jobs and queues
  Part V        Who carries on with unfinished work
───────────────────────────────────────────────────────────────
Deployment and release
  Part VI       All of the above needs somewhere to run
Logs, tracing and recovery
  Part VII      All of it needs to leave traces we can follow
Course assistant and AI at the workbench
  Part VIII     AI answers course questions and helps write code
```

[Preface](./00-before-we-start.md) · [Closing](./closing.md)

- Part I. [What Is This Page Connected To?](./01-a-page-and-a-system.md)
- Part II. [The Title’s Half a Line Longer. Where’s the Button?](./p2-course-card.md)
- Part III. [Once a Request Leaves, Who Signs for It?](./p3-request.md)
- Part IV. [Should Yesterday’s Handout Still Come Up in Search?](./p4-derived.md)
- Part V. [At Nine on the Dot, Everyone Presses the Button](./p5-opening-time.md)
- Part VI. [What Got Left Behind When We Moved the Same Application?](./p6-room.md)
- Part VII. [Search Is Slow. Whose Clock Should We Look At?](./p7-slow-search.md)
- Part VIII. [“Can I Enrol in This Course?” Should a Model Answer That?](./p8-ask.md)
