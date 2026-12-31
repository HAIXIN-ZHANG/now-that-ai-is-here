---
name: Ask for a plan before any changes
line: You only wanted a button. It changed eleven files.
need: Can read a Git diff. Having used a coding tool once helps
time: 40 min
out: A plan you’ve corrected, and a change that didn’t wander off
checked: 2026-12-30
---
## Explanation

You’ve got someone in to put up a bookshelf. On this wall, you say, and go to work.

When you get back it’s up, and it isn’t going anywhere. The picture that used to hang there is leaning in the corner. The power point’s behind the books. To tuck a cable away he’s replaced a length of skirting board while he was at it, and the white’s very nearly the same.

A bookshelf is what you said. He hasn’t done anything wrong, really. There were some things you didn’t mention, so he decided them.

### What you don’t say gets decided for you

Tell a coding tool “add an export to the address book”, and it won’t stand there looking puzzled. It’ll start straight away.

Export to what? It picks Excel, and installs a package for it. Export whom? It picks everybody, including the ones who were deleted and are only hidden. Should part of the phone number be covered up? It didn’t think of that. Where does it go? The menu looked a bit untidy, so it’s sorted that out as well.

You could defend every one of those. Put together, they’re not what you wanted.

And the worst of it is that by now the code’s written, and it runs. You’ve got eleven changed files to go through, looking for the decisions it made on your behalf.

### Pencil first, then the drill

Suppose he’d taken a pencil and drawn a few lines on the wall. It’d go here, the picture has to move, and you’d lose half the power point. All right?

You look. A bit to the left. He rubs it out and draws it again, and that’s thirty seconds.

A plan is those pencil lines. Changing your mind costs almost nothing at that point. Once he’s drilled, every change is one more hole in the wall.

So say to it, don’t change anything yet, look at the code first and tell me what you’re planning to do. Codex and Claude Code both have a plan mode for this. It looks and asks first, and waits for your nod before it starts editing. It may still run commands while it’s looking, though, and some commands change things, so check afterwards that nothing’s moved. If your tool has no such mode, plain words work too. You’ll just have to keep an eye on whether it can contain itself.

### A good plan is short

Back to the export. After a couple of questions each way, it might look like this.

```text
What: an "Export" button on the address book page that downloads a CSV.
Who's in it: the people now showing in the list, none who were deleted.
Where: a button in contacts-page.mjs, and a new file, to-csv.mjs.
Not doing: Excel, scheduled exports, anything to the menu.
How we'll know it works:
  1 A name with a comma in it opens in a spreadsheet without shifting a column.
  2 Filter, then export, and there are as many rows as on the screen.
First: to-csv.mjs and its tests, then show you.
```

Two of those are worth the most, and they’re the two most often missing.

One is **not doing**. Without it, good intentions have no edge to stop at. With it there, if it feels like lending a hand halfway through, you’ve got something to point to.

The other is **how we’ll know it works**. If you can’t write that one, it’s often because you haven’t worked out what you want yourself. Far better to find out here than when it’s finished.

As for the files it means to touch, run your eye down them and count. Does a job this small need all these?

### It’s good when it asks

Add “if anything’s unclear, ask me first”. It may come back with five questions, two of which hadn’t crossed your mind either.

Anything that affects the people using it is yours to decide, or yours to ask somebody about. How it’s written, this name or that one, let it choose. Don’t wear yourself out.

If it hasn’t a single question and the plan reads beautifully, don’t relax too soon. Pick the bit you find vaguest and ask it back. What are you going to do in this case?

### After the nod, one step at a time

Agreeing to a plan doesn’t mean doing all of it in one go.

Do the first small step, look at what changed, run it once and commit. Then the second. If one goes crooked, that’s the only one you have to undo. If you save up six and look then, it’s hard to say which was the first to lean.

Finding out halfway that the idea won’t work is perfectly ordinary. There’s a water pipe in the wall, and nobody knew when the lines were drawn. So stop, **change the plan**, say why, and carry on. What’s bad is when nobody says anything and the hole simply turns up somewhere else.

At the end, get the plan out and go down it line by line with the real thing in front of you. Is the button there? The name with the comma, did you open it, and did it stay in its column?

### Not for everything

A typo, a different colour, a clearer message. Just say so and have it changed. If you can see all of it at a glance and undo it straight away, what would you want with a plan?

When it touches several places, or you can’t quite say what you’re after, or you don’t know that part of the code, get the pencil out. If you’re in two minds, ask yourself this. If it got this wrong, how long would it take me to notice?

## Topic · Ask for a plan before any changes

### Before we start

1. Has an AI ever made something that wasn't what you wanted? What did you do?
2. Which tool do you use?

### Starting code

Have me make a small new repository:

```bash
mkdir plan-first &&
cd plan-first &&
git init &&
git config user.name "Learner" &&
git config user.email "learner@example.com"
```

The name is only kept in this practice folder. Open it in VS Code, create signup.mjs and commit it:

```js
export const course = { name: 'Sunday English', seats: 2, people: ['Lin', 'May'] };

export function signUp(name) {
  if (course.people.length >= course.seats) return 'Full';
  course.people.push(name);
  return 'Enrolled';
}

export function cancel(name) {
  course.people = course.people.filter(person => person !== name);
  return 'Cancelled';
}
```

The feature to add is one sentence from the boss: “When it's full, people can queue.”

Here is a plan from an AI, for step 2:

```text
1 Create waitlist.mjs, queue.mjs, notify.mjs and types.mjs
2 Install a message queue package so we can extend it later
3 When it's full, add people to a waiting list
4 When someone cancels, automatically enrol the first person waiting
5 Rename signUp to createBooking while we're there, it's more standard
6 Write the tests once everything is finished
```

### Quick checks

1. (Step 1) What kind of change doesn't need a plan first?
2. (Step 2) What do you look at first in a plan?
3. (Step 4) Halfway through, the plan turns out to be wrong. What now?

### Goals

- Ask about what hasn't been said before any work starts.
- See what's too much and what's missing in a plan, then have it done one step at a time.

### Leave out

Project management methods, several AIs working at once and long design documents.

### References

<https://code.claude.com/docs/en/best-practices>
<https://code.claude.com/docs/en/permission-modes>
<https://learn.chatgpt.com/docs/codex/cli>
<https://learn.chatgpt.com/docs/cli/slash-commands>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Take the boss's sentence and write down at least four things it leaves unclear | One is about who gets the free place, and one is about whether to ask that person first |
| 2 | Mark up the plan. What stays, what goes, what's missing? | Three unnecessary things are gone and at least two missing ones are in |
| 3 | Have my own tool look without changing anything and write a new plan | The plan says which files change, how we check and what we're not doing, and `git status` shows no change |
| 4 | Approve the first small step, read the change and run the checks, then do the next | I understand every step, and no file outside the plan was changed |
| 5 | Finish with the plan in hand. What was done, what wasn't, where did we change our minds? | There's a sentence for each, and I can say what I'd ask sooner next time |

### Tutor notes and answer key (for the AI only)

**Step 1**

Where something's unclear, it doesn't stop. It picks whatever seems reasonable and carries on. A question beforehand takes less than a minute, while a change afterwards means reading it all again. A typo or a colour needs no plan. Hints: When someone cancels, who gets the place? What if that person's busy that day? How many can wait, and can the same person wait twice?

Ask before moving on: Which of your four questions is for the boss, and which can you settle yourself?

Listen for: Whatever affects the people enrolling is for the boss, such as whether to ask them first. How it's written, I decide.

**Step 2**

A plan is what it's thinking before it starts, and this is the cheapest time to change it. Look at which files it wants to touch, then at how it'll prove it works, then for anything smuggled in. Hints: Do two places need four new files? Who asked for the renaming? What happens when the tests are written last?

Ask before moving on: Which three did you take out and which two did you put in?

Listen for: Out go the pile of new files, the message queue package and the renaming. In come that nobody can wait twice, that someone waiting can cancel, whether to ask before enrolling them, and how each step is checked. Any that make sense will do.

**Step 3**

Have it be the adviser before it's the builder. In both Codex and Claude Code, `/plan` asks for a plan first. Without such a tool, say clearly in the chat “don't write code yet, give me a plan first”.

- In Claude Code, look at the status bar afterwards. Does it say plan mode? In VS Code, does it say Plan at the bottom of the prompt box? If not, it may still change files, so switch over, with `Shift+Tab` in the terminal or by clicking the mode in VS Code. In newer versions, `/plan` in a wide terminal may only open a plan in a sidebar. The mode hasn't changed, and `Shift+Tab` won't reach plan mode either. In that case, leave and start again with `claude --permission-mode plan`, or switch to Manual and don't approve any edits yet.
- It may still run commands in plan mode. When the plan arrives, look at `git status` first. Nothing should have changed.

Hints: Say what's wanted and give it the answers from step 1. Add “if anything's unclear, ask me first”. Have it write what it won't do this time.

Ask before moving on: The plan's so long you can't read it all. What now?

Listen for: The job's too big. Have it split up and ask for the plan of the first part only.

**Step 4**

One small step at a time, so a mistake stays small. If I approve, it may do the whole plan in one go. So don't approve yet. Ask it to cut the plan down to the first small step, approve that, check it, then ask for the next.

- In Claude Code, choose “manually approve edits” and not auto, so it asks about every edit. While it's asking me to approve, I don't press `Shift+Tab`, and when the plan's in a sidebar I don't press Enter in an empty prompt. Both count as approval.
- After each step I read `git diff`, run it myself and commit. If it says “I've found we also need to change…”, stop and change the plan first.

Hints: The first step can be just putting people on the list when it's full. Try enrolling a third person and look at the list. If it changed a file outside the plan, ask why.

Ask before moving on: It's had two goes at one spot and it's still wrong. Let it keep trying?

Listen for: Stop. The idea may have been wrong from the start. Undo it completely, put what I've learned into the request and start a new conversation.

To undo it, look at `git status`, then `git diff` for what hasn't been added and `git diff --staged` for what has. `git restore filename` throws away every change in that file that hasn't been added, mine too, and it can't be recovered, so only when I want none of it. It leaves what's been added alone. If that has to go too, use `git restore --staged filename` first. If I can't tell whose changes they are, stop. Don't use `git reset --hard`. New files stay, and I look at them and delete them myself.

**Step 5**

Finishing isn't asking it “are you done?”. It'll most likely say yes. Go down the plan and look at the real changes and the real results. Hints: For each line of the plan, can you point to where it is in the code? Cancel once and see who gets the place. Is there a line that quietly didn't happen?

Ask before moving on: The plan changed halfway. Does that need writing down?

Listen for: Yes, a sentence on why. Then nobody's puzzled later that the code and the plan don't match.

Quick checks: 1. One you can see at a glance and undo straight away. 2. Which files it touches and how it's checked. 3. Stop and change the plan. Don't push on to the end.

Watch for a plan approved unread, new wishes added along the way until nobody knows whether it's finished, and three pages of plan for a tiny change.

### Explain it back

A colleague says “writing a plan first is too slow”. What do you say? And how do you keep a coding agent on track?

For the AI only: Small things don't need one. For a change across several files, two minutes on a plan is quicker than taking it apart afterwards. I ask for a plan, cut what I didn't ask for, approve one small step at a time and read the diff after each.

### Next

Checking code an AI wrote
