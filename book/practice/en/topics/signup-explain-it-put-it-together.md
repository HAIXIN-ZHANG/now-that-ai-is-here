---
name: Put it together: explain it to the person who decides
line: Five minutes of explaining, five minutes of nodding, and then she asks: so, does it matter?
need: Have the `budget.md` from “half the money” or the `choice.md` from “ten times the people”. Both is better
time: 60 min
out: One page that asks somebody to decide, and a five-minute talk where you can show something for every sentence
where: signup-api
checked: 2026-12-30
---
## Explanation

There’s an old gum next to the scout hall, twice as high as the street light. One of its branches hangs right over the spot where the coffee van parks. A bit of it came down last winter. It didn’t hit anybody.

The hall committee gets somebody in who knows about trees. He walks round it three times, and then he looks up and talks for five minutes. He talks about heartwood, and fungus, and which ring didn’t grow the way it should have.

Marg, who runs the committee, nods the whole way through. When he’s finished she asks, “So, does it matter?”

### Start with what you want them to decide

He stops, and says it another way.

“That branch has to come off. It’s nine hundred dollars, and I can be here Thursday. If you don’t want to, that’s all right too, but then get the coffee van to park over the road before the winds start at the end of the month.”

Marg gets out her notebook.

There was nothing wrong with anything he’d said in those first five minutes. It’s just that it was for somebody else who does trees.

| What he said first | What Marg was waiting for |
|---|---|
| How that branch has gone bad inside | What do you want me to decide |
| What sort of saw, and where he’d start | How much, and when can you come |
| About how old the tree is | What happens if we leave it |

People who make sites like talking about the left-hand side as well. Which library, which row got locked, how many evenings it took. Keep all of that, for when somebody asks.

### Say what you didn’t choose

“Why not take the whole thing down?” asks Marg. Anybody would.

He doesn’t wait for her to ask twice. All of it down is four thousand, and nobody ever has to think about it again. But then there’s no shade over the hall in summer, and the tree’s still alive. Holding the branch up with a steel frame is three hundred, and that’s the cheapest, only somebody has to come and look at it every month, and there isn’t anybody.

Put the three side by side, and you can see where the nine hundred comes from. If you only tell them about one, they’ll think you only thought of one.

### Let them knock on it themselves

He’s brought a wooden mallet too. He knocks on the trunk, tock, tock, and it’s solid. He knocks on that branch, and all at once it sounds hollow, like a drum.

He holds out the mallet. Marg gives it a couple of knocks herself, and doesn’t ask any more about what’s gone wrong in there.

Saying “it never lets in too many” is a lot like saying “it’s hollow in there”. Whether they believe you depends on how well they know you. Open two windows, have twenty people go for two places at once, and then count the list. There are exactly two more rows, and nobody has to believe anybody.

When you knock on it for them, say how far that goes as well. This was on my own computer. I haven’t knocked on the one that’s online.

### There’s one thing he doesn’t know

“What about the roots?”

“Can’t see them. They’re under the concrete,” he says. “In September, have a look whether there are new shoots on this side. If there aren’t any, give me another ring. It may be the whole tree by then.”

That “can’t see them” does more to put her mind at rest than anything he’s said so far. He’s told her when to look again, where to look, and what she’d have to see to change her mind. Marg writes in her notebook: September, shoots.

### From the start, that’s five minutes too

When somebody asks you to tell them about this project, they mostly don’t want to hear how it grew, line by line.

Keep two things from each version: one sentence, and one thing they can knock on. Version 1, you can look up the courses on a phone, and hand them the address. Version 2, another browser, and the list’s still there. Open one while they watch. If there’s a version you didn’t do, skip it. You don’t have to explain.

Somewhere in the middle, put in a time it went wrong. Twenty people press the button at once, all twenty get in, and there are twenty-one people on the list for three places. When it’s over they’ve forgotten everything else and still remember that one, and what you did to cure it.

On Thursday the branch comes off. There’s room enough inside for a whole arm. The owner of the coffee van asks for a piece from the end that was still solid, planes it flat, and has a stool.

## Topic · Put it together: explain it to the person who decides

### Before we start

1. Which have I got: `budget.md`, `choice.md`, or both?
2. Which of the five versions have I done? I don't have to catch up on the others. We'll skip those further on.
3. Have I ever told somebody who doesn't write code about something I made? When I'd finished, what was the first thing they asked?

### Starting code

We're still in `signup-api`. The site doesn't change today. I'm writing two pages: `decision.md` asks somebody to decide, and `talk.md` is the five minutes. You play the person who decides. That's Dilek, who looks after the school's money. She's very kind and very busy, doesn't know about code, and only asks about money, people and what if.

If I've got neither `budget.md` nor `choice.md`, have me do “Put it together: half the money” first. Nothing gets rented in that one.

Make two files. If there's already one with the same name, use another. `draft.md` was written by somebody else's AI, and we'll be taking it apart:

```text
# Enrolment site: optimisation plan

The project uses a leading architecture, with a comprehensive upgrade and dramatically better performance.
The system is robust, lets large numbers of people enrol at once, and is guaranteed free of any problems.
A series of cost measures has cut spending significantly, with no effect on the user experience.
We recommend taking this forward as soon as possible.
```

`listen.ts` listens to it for me. It counts the words, says how many minutes it takes to read aloud, and picks out the big words that haven't got a number next to them:

```ts
// How to use it: node listen.ts decision.md       at 140 words a minute
//                node listen.ts talk.md 120       at however many you read
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'draft.md';
const perMinute = Number(process.argv[3] ?? 140);
const bigWords = ['leading', 'comprehensive', 'dramatic', 'significant', 'robust', 'large numbers', 'guarantee', 'any problem', 'as soon as possible', 'shortly', 'much cheaper'];

const text = readFileSync(file, 'utf8');
const words = text.match(/[A-Za-z0-9][A-Za-z0-9.'’-]*/g) ?? [];
console.log(`${file}: ${words.length} words, about ${(words.length / perMinute).toFixed(1)} minutes aloud`);

for (const [i, line] of text.split('\n').entries()) {
  const found = bigWords.filter((word) => line.toLowerCase().includes(word));
  if (found.length > 0 && !/\d/.test(line)) console.log(`Line ${i + 1}, "${found.join(', ')}", with no number next to it`);
}
```

Run `node listen.ts draft.md`, and it says:

```text
draft.md: 62 words, about 0.4 minutes aloud
Line 3, "leading, comprehensive, dramatic", with no number next to it
Line 4, "robust, large numbers, guarantee, any problem", with no number next to it
Line 5, "significant", with no number next to it
Line 6, "as soon as possible", with no number next to it
```

I picked 140 words a minute without thinking much about it. In step 4 you measure your own.

### Quick checks

1. (Step 2) On a page that asks somebody to decide, what goes in the first sentence?
2. (Step 3) They ask you something you don't know. How do you answer?
3. (Step 4) You say “it never lets in too many”. What do you show them?

### Goals

- Ask somebody to decide with one page: what to decide, which one, which ones not, what you give up, and when to choose again.
- Tell the whole project in five minutes, with something to show for every sentence.
- When you're asked something you don't know, say so, and say how you'd find out.

### Leave out

Making slides, writing a CV, other interview questions, and how to talk about pay.

### References

There's more than one way to set out a decision. One that's often used is called an ADR, which keeps a page for every decision with the background, the decision and what comes of it:

<https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html>

The six parts here are in the order that somebody who decides would ask about them. For prices and counts, use the ones you measured or looked up in the earlier topics, all with their dates.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Be Dilek for a minute and read `draft.md`. Then make a list, `facts.md`: what you want to say, and what proves it | You can say which three things those four sentences leave out. `facts.md` has at least five rows, and two of them you've run again today |
| 2 | Write `decision.md`, six parts, one page at most | The first part says what has to be decided, how much, and by what day. `node listen.ts decision.md` says no more than 280 words, and picks out no big words |
| 3 | The AI plays Dilek and asks four questions. When you've answered, change the page once more | All four are answered. At least one answer is “I don't know”, followed by how you'll find out. Because of that, at least one thing on the page has changed |
| 4 | Write `talk.md`, five minutes, and read it aloud once with an eye on the clock | Read aloud, it really takes four to six minutes. Next to every part it says what to show them. One part is about something that went wrong |
| 5 | Find somebody else who doesn't write code and tell them. If there's nobody around, tell the AI | They can say in their own words what this site does and for whom, what you chose, and what you gave up |

### Tutor notes and answer key (for the AI only)

Don't write what I've written more beautifully for me. Only say which sentence you don't understand, and which one has nothing to back it up. The numbers are all my own, and it's quite normal if they're different from ours.

**Step 1**

Have me read `draft.md` first, as Dilek, and ask me: if you had to sign this now, would you, and why?

For checking: I don't know what to decide, how much it costs, or what happens if I don't. What was improved hasn't got a single number to it. And “guaranteed free of any problems” is something nobody can guarantee.

`facts.md` has five boxes to a row: what I want to say, the number, how to see it again, when and where I tried it, and how far it goes. For example:

| What I want to say | Number | How to see it again | When, where | How far it goes |
|---|---|---|---|---|
| When people go for the last two places, it never lets in too many | 20 people, 2 got in | Put the list back to the start, `node rush.ts 2 20` | 30 December, my own computer | Tens of thousands going for it at once: not tried |
| About 14 US dollars a month | 51.89 becomes 14.18 | `node bill.ts` | 30 December, official list prices | I haven't seen a real bill yet |

If I use these two as well, they have to become my own. If I haven't done version 4, there's no first row. Don't fill it in for me.

Always do: choose two rows and run them again today. If I ran it last month and the code's changed since, it doesn't count any more. If it comes out differently, change the table first.

Ask before moving on: “The user experience is great.” Can that go in the table?

Listen for: No, unless somebody's used it, and I can say who, what they did, and where they got stuck.

**Step 2**

Six parts, in this order: please decide, what I recommend, what I didn't choose, what we give up, what would change my mind, what I don't know yet.

Hints in order: the first part needs something to do, a number and a date, and then a sentence on what happens if it isn't decided. For the ones not chosen, write at least one, and say why it wasn't. For what we give up, be able to write who'll notice first. Copy it from `budget.md` or `choice.md`.

Always do: wherever you see the name of a library, the name of a file, or “lock”, “cache” or “pool”, ask me whether Dilek would understand it. If not, change it to what actually happens. “It only locks one row” turns into “when twenty people go for two places, only two get in”.

What `listen.ts` picks out isn't always wrong. It's asking me to put a number next to it, and if I can't, to take it out. It doesn't understand what anything means, either. If it hasn't picked out anything, that doesn't mean there are no big words.

Ask before moving on: The boss reads the first part and closes it. Was the page any use?

Listen for: Yes. What to decide, the money and the date are all in the first part. They can nod, or shake their head.

**Step 3**

Play Dilek, ask only one question at a time, and wait for the answer before the next one. Be kind, but ask back once each time: “how much is that?” or “how do you know?”

Four questions, put in other words to suit what's on my page:

1. Somebody told me there's a cheaper one. Why not that?
2. You say it won't let in too many. How do you know?
3. What if it doesn't open one morning? Who sees to it, and how long does it take?
4. How many people will come next term?

The last one I most likely don't know. Always do: if you don't know, say so straight out, and then say how you'll find out and by what day you can tell them. Make up one number, and they'll have to think twice about every number after it.

When I've answered, stop being Dilek, and tell me which sentence did most to put her mind at rest and which was the vaguest. Have me change the page. One place is enough.

Ask before moving on: Dilek says, “I'll have to think about it.” What do you say next?

Listen for: Ask what she still needs to be able to decide, write it down, and agree on a day to talk again. Don't carry on about the technical side.

**Step 4**

Write `talk.md` part by part, with three things to each: about how long, what to say, and what to show them. There's an example further down. Have me put it in order myself first.

Always do: don't tell it in the order the code was written. One sentence for each version, and one thing they can look at. Skip the versions I didn't do.

Always do: keep one part for something that went wrong. What did I see, how did I find it, and how do I know it's fixed? More than anything else, this shows whether I did it myself. For the parts that were written with AI, say so, and then say what I checked and what I changed.

Read it aloud and time it on a phone. Then work out how many words a minute I read, and run `node listen.ts talk.md` with that number after it. Reading in your head doesn't count. It's far quicker.

If something's going to be run in front of them, first keep a screenshot of the result, so that if the internet's down or the port's taken, there's still something to see. The names in the screenshot are all made up.

Ask before moving on: Halfway through they say there's only one minute left. Which two parts do you keep?

Listen for: Who it does what for, and the part that best shows what I can do, which is most likely the one that went wrong. The rest can wait until they ask.

**Step 5**

Find somebody who doesn't write code. Family will do. When I've finished, don't ask “did you understand?” Ask “how would you tell somebody else about this?”

Wherever they get it wrong is where it needs changing. Change what I say, and don't correct them.

If there's nobody around, you listen. When I've finished, say it back to me in three sentences, and don't use anything I didn't say.

Ask before moving on: What they said isn't what you meant. Whose fault is it?

Listen for: To begin with, take it to be the sentence's fault. Say it another way, and tell it again.

### Quick check answers (for the AI only)

1. What they have to decide, how much it costs, by what day, and what happens if they don't.
2. Say straight out that you don't know, then how you'll find out, and what day you'll tell them.
3. Have twenty people go for two places in front of them, and then count the list. Say that it was tried on your own computer.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. The numbers and dates are all examples, and mine have to be the ones I measured or looked up. `decision.md`:

```text
# Next term's enrolments: do we leave the site on?

**Please decide:** On from February to June, at about 14 US dollars a month. If it's decided by 20 January, it's in time for this term's enrolments. If not, it's phone calls again, and Rosa at the front desk writes them down one by one.

**What I recommend:** Rent just one machine, and keep the list on it too. The way it was in the first drawing, it would be 51.89 US dollars a month. This way it's 14.18. Both are list prices from the official pages on 2026-12-30.

**What I didn't choose:** Shut at night, with AWS looking after the list, 25.63 a month. It's dearer, and parents who get off work at half past eleven couldn't open it.

**What we give up:** We look after the backups ourselves. If the machine breaks, I'll be the first to know. I'd restore the list by following `rescue.md`, and we'd lose one day of it at most.

**What would change my mind:** We need a second machine. Asking the model costs more than 15 dollars in a month. Restoring the list once takes more than an hour.

**What I don't know yet:** How many people will really come. I've only tried twenty people going for two places on my own computer, and exactly two got in.
```

`node listen.ts decision.md` prints just one line: 224 words, about 1.6 minutes.

The bones of `talk.md`, with all five versions done:

| How long | What to say | What to show them |
|---|---|---|
| Half a minute | A small school where parents ring up to enrol, and Rosa writes them in a book, often twice | Nothing. People first |
| Half a minute | Open it on a phone, look up the courses, enrol | Hand them the address |
| Half a minute | Another computer, and the list's still there | Another browser, opened while they watch |
| Half a minute | Ask whether there are places left on Sunday. It counts them, and doesn't guess | Ask once, put one more person on the list, and ask again |
| A minute and a half | Something that went wrong: twenty people went for three places, and there were twenty-one on the list. How I found it, and how I cured it | Run `rush.ts` once, and count the list |
| One minute | Half the money, what I chose, what I gave up | The lines that `bill.ts` prints |
| Half a minute | What I don't know yet, and which one I'll find out first | The last part of `decision.md` |

### Common mistakes (for the AI only)

- The first part's turned into an introduction to the project. Put what has to be decided at the very top. The introduction can go.
- Only the one I chose is in there, as if there'd been no choice. Add at least one that I didn't.
- Under what we give up it says “nothing”. Go back to `budget.md` or `choice.md` and see who it said would notice first.
- Putting any old number next to a big word so that `listen.ts` won't pick it out. Ask me where that number's from, and whether it's in `facts.md`.
- The five minutes took nine, and I can't bear to cut anything. Start with the sentences about which tools I used.
- Real fees, the name of a real school or the name of a real parent got in. Change them all to made-up ones.

### Explain it back

1. You've got one minute. Who does this site do what for, and what was the hardest choice you made?
2. Tell me about this project, and one decision you'd make differently if things changed.

For the AI only: People first, then what the site does, then one choice: what I chose, what I didn't, and what I gave up. At the end there's one thing I can show to back it up. There weren't more than three names of tools in that minute. For the second: it's an enrolment site for a small school. Parents pick a course on their phone, and two people can't take the same last place. I kept everything on one server, which more than halved the cost, so backups are my job. If we ever need a second server, I'd make that choice again.

### Next

That's all five versions. The next one's whatever you've been wanting to make yourself.
