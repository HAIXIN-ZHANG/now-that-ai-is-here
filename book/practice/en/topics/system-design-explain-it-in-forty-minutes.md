---
name: Forty minutes to explain a design, and what you gave up
line: Forty minutes until closing. The guide didn’t walk in. She asked a question first.
need: Having done the earlier topics in this list, or having drawn a few system diagrams
time: about 80 min, and you can split it in two
out: A timetable that works for you, one real go from start to finish, and three sentences that say what you gave up and what you got for it
where: design-lab
checked: 2026-12-31
---
## Explanation

Twenty past four. Eight people come into the museum out of the rain and ask for a guide. It shuts at five.

There are eleven rooms. The guide’s called Miriam. She looks at the clock, and she doesn’t walk in. She asks a question first: were you just passing, or is there something you’ve come to see?

A man in a hat says his wife would like to see the duck that pours water.

Right, says Miriam, then we’ll start on the ground floor.

### Five minutes at the door aren’t wasted

If she’d gone straight in and started with the stone tools, then however well she did it, at five to five they’d still have been in the bronzes. The duck’s on the third floor.

Explaining a design is the same. Somebody says, design me a something. Time’s short, and your hand wants to start drawing. But who’s it for, how many of them are there, and what must never go wrong? You haven’t asked any of that yet. You draw it quickly and beautifully, and it’s something else.

Ask a few questions, do two lines of sums, and say what you’re not going to do. Once the person listening has nodded, you’re both talking about the same thing for the other thirty minutes.

### Walk right through once

Miriam takes them from the ground floor to the third in ten minutes, and only stops in the doorway of each room. Stone tools, pots, bronzes, porcelain, there’s your duck, and the way out’s over there.

When somebody wants to stop and look, she says, remember this room, we’ll come back.

That first walk matters. When it’s done, everybody has a map in their head and knows where they are. After that they can stop in any room and not feel lost.

When you’re explaining, draw one path from one end to the other first: somebody taps, where does it go, where’s it stored, how does it get back? Every box will be very ordinary, and that’s fine. Just get it through. What you don’t want is to spend twenty minutes on the first box, going very deep, when the person’s tap never makes it back to them.

### You only stop in one or two

Then she goes back to the bronzes and stays for a quarter of an hour. One big pot, how it was cast, where it’s been mended, and why it was mended just there.

There’s a reason for choosing that room. It’s the hardest one, or the one where most goes wrong, or the one they most want to know about. It isn’t that she can’t talk about the others. She says so: we’re not stopping in the porcelain today, but there’s a whole tour of it on Saturday morning.

If you write down the times, it goes something like this:

```js
const stops = [['at the door, ask first', 5], ['walk right through once', 10], ['stop in the bronzes', 15], ['say which rooms we missed', 5], ['their questions', 5]];
let minutes = 4 * 60 + 20 + 12 * 60;

for (const [stop, long] of stops) {
  const clock = Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');
  console.log(clock + '  ' + stop);
  minutes += long;
}
```

It prints:

```text
16:20  at the door, ask first
16:25  walk right through once
16:35  stop in the bronzes
16:50  say which rooms we missed
16:55  their questions
```

### It’s good when somebody interrupts

Halfway through, a child asks, why didn’t they use iron?

Miriam stops and has a think. They couldn’t make iron that pure yet, she says. Five hundred years later, my guess is they would have.

She didn’t say “we’ll get to that later”, and she wasn’t thrown by it. What she told them was what would have to be different for the answer to change.

When somebody asks “what if there were a hundred times as many people?” or “what if this one breaks?”, they aren’t saying you’ve drawn it wrong. They want to see whether you know what’s holding your diagram up. If that number moves, which box has to go? If you can say it there and then, that’s worth more than a page full of boxes.

If you really don’t know, say you don’t know. Then add one more thing: what you’d go and measure, and how much you’d have to see before you changed it.

### The rooms you didn’t go into

For the last five minutes she stands at the railing on the third floor, points down and says, today we didn’t see the porcelain, the paintings or the coins. That’s because you wanted to see the duck, and we only had forty minutes. If the rain had stopped earlier, I’d have picked the porcelain, and not the coins.

Whenever you choose one thing in a design, you give up another. If you chose simple, you gave up carrying on when a machine breaks. If you chose quick, you gave up always being up to date. Say it yourself first, and people know you chose. If they have to ask, it looks as if you never thought of it.

The duck’s hollow. The water goes in at its back and comes out of its beak. The man in the hat looks at it for a long time, and then he asks, when it pours, does it drip?

Yes, says Miriam. It’s been two thousand years, and nobody’s held it against it.

## Topic · Forty minutes to explain a design, and what you gave up

### Before we start

1. Have you ever explained something you built to somebody? Where did you get to before they looked at their phone?
2. Which question are you afraid of being asked? Write it down now, and we'll see whether it comes up.

### Today's question

Show me this first, exactly as it is:

```text
BIKE-01  Explain a design, forty minutes

The question: a phone page for the city's shared bikes. See where there are
bikes nearby, scan a code to borrow one, get there, and hand it back.
You explain it, drawing on paper and talking as you draw. I listen, and I'll
interrupt.
I want to know how you think. I don't want to hear a diagram you've learnt by
heart.
Vera
```

The city, the people and the numbers are all made up.

### Starting code

Run `node -v` first. You need 22 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash. There are no other packages to install. You'll also need a few sheets of paper, a pen, and a timer that makes a noise.

Go to where you keep your practice, not inside another project. The whole list shares `design-lab`. If you haven't got it yet, make it:

```bash
mkdir design-lab
```

Make a folder `forty` inside it. If it says there's one already, choose another name, and change the next line to match:

```bash
mkdir design-lab/forty
```

```bash
cd design-lab/forty
```

Create `near.mjs`. It finds the five docks nearest to me in two different ways, and it's for step 2:

```js
const count = Number(process.argv[2] ?? 800); // how many docks altogether
const wide = Math.sqrt(count) * 700; // about one every seven hundred metres, so more docks means a bigger area
const spots = Array.from({ length: count }, (_, id) => ({ id, x: Math.random() * wide, y: Math.random() * wide }));
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const people = Array.from({ length: 200 }, () => ({ x: Math.random() * wide, y: Math.random() * wide }));

// One: look at every dock from first to last, always holding on to the nearest five
const scan = (me, list = spots) => {
  const best = [];
  for (const spot of list) {
    const metres = far(me, spot);
    if (best.length === 5 && metres >= best[4].metres) continue;
    best.push({ id: spot.id, metres });
    best.sort((a, b) => a.metres - b.metres);
    best.length = Math.min(best.length, 5);
  }
  return best;
};

// Two: divide the area into squares two kilometres across, and only look in your own square and the eight around it
const size = 2000;
const cells = new Map();
const key = (x, y) => Math.floor(x / size) + ',' + Math.floor(y / size);
for (const spot of spots) {
  const at = key(spot.x, spot.y);
  if (!cells.has(at)) cells.set(at, []);
  cells.get(at).push(spot);
}
const grid = (me) => {
  const around = [];
  for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) around.push(...(cells.get(key(me.x + dx, me.y + dy)) ?? []));
  return scan(me, around);
};

for (const [name, find] of [['look at all of them', scan], ['squares', grid]]) {
  for (const me of people) find(me); // once to warm up, doesn't count
  const start = performance.now();
  const answers = people.map((me) => find(me));
  const each = (performance.now() - start) / people.length;
  const same = answers.filter((answer, i) => answer.map((one) => one.id).join() === scan(people[i]).map((one) => one.id).join()).length;
  console.log({ docks: count, way: name, 'one search (ms)': Number(each.toFixed(3)), 'same as looking at all': same + '/' + people.length });
}
```

Then make an empty `plan.md`. The timetable goes in there, and so does what to change after you've done it.

### Quick checks

Here's another question for all of these: design the page where people choose their seats at a cinema.

1. (Step 1) What are the first three things you ask in the first five minutes?
2. (Step 2) You say “the seating plan needs a cache”. They ask how you know. What should you have ready?
3. (Step 3) It's minute twenty-five and you're still talking about signing in. What do you do?
4. (Step 4) “I chose one database, not two.” Which half of that sentence is still missing?

### Goals

- In forty minutes, ask, do the sums, get right through once, go deep in one place and say what you gave up, with time left for each.
- When you're interrupted, say which number has changed and which box on the diagram changes with it.
- Have one number you measured yourself, and be clear about what it shows and what it doesn't.

### Leave out

How different companies run interviews and give marks, how the bike lock itself is made, and where the map comes from.

### References

- [Google SRE: turning a design into numbers](https://sre.google/workbook/non-abstract-design/)
- [C4: draw the big picture first, then the small ones](https://c4model.com/)
- [Martin Fowler: what you gain and what you pay when you split](https://martinfowler.com/articles/microservice-trade-offs.html)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write a timetable. Divide the forty minutes into parts, with how long each one gets, and the sentence that means it's time to move on | It adds up to exactly 40 in `plan.md`, with some time kept for interruptions |
| 2 | Guess first, then measure with `near.mjs`, once with eight hundred docks and once with three hundred thousand | You can say which way you'd use for one city and which for the whole country, and which number tells you so |
| 3 | Set the timer and really do the forty minutes. I play Vera, and I'll interrupt three times | Borrowing a bike goes through from one end to the other. All three interruptions got an answer, or you said how you'd find out |
| 4 | Look at what I wrote down, change three things, and write three sentences about what you gave up | Each of the three says what you chose, what you gave up, and what would make you switch |

### Tutor notes and answer key (for the AI only)

In the steps table, “I” is you, the AI. In these notes, “me” is the learner, as usual.

**Step 1**

One way to divide it: asking, 5 minutes. Sums, 5. Right through once, 10. Deep in one place, 12. What you gave up, 5. That leaves 3.

For each part, have me write the sentence that means “now move on”. For the asking part, something like: “I'll start with one city and eight hundred docks. What happens when the dock's full when you hand it back, I'll leave out this time. Is that all right?”

If I'm stuck: which part am I most likely to spend too long on? Three interruptions at two minutes each, which part does that come out of? If there were only ten minutes left, which part could I never leave out?

Ask before moving on: Why does what you gave up get its own time, without waiting to be asked?

Listen for: By the end there's usually no time left for questions. Say it yourself, and they know you chose. If you don't, all they can do is guess that you never thought of it.

**Step 2**

Have me guess first: with eight hundred docks, can we look at every one of them each time somebody opens the map? How long will it take? Write it down, and then run it.

```bash
node near.mjs 800
```

```bash
node near.mjs 300000
```

When this was written, on a Mac:

| Docks | Way | One search, in milliseconds |
|---|---|---|
| 800 | Look at all of them | 0.012 |
| 800 | Squares | 0.005 |
| 300,000 | Look at all of them | 3.5 |
| 300,000 | Squares | 0.006 |

Have me carry on with the sums: in one city, a few dozen people a second open it at the busiest time of the morning. Looking at all of them takes less than a millisecond out of every second, so we don't need squares. For the whole country it's three thousand people a second at 3.5 milliseconds each. That's over ten seconds of work every second. Ten cores aren't enough, so we need squares. With them, all three thousand take under twenty milliseconds.

Be sure to cover: we only measured the finding. The network, the database, and how many bikes are left weren't measured at all. So when explaining, say it like this: “For just finding the nearest ones, I measured it on my own computer, and eight hundred docks isn't a problem. I haven't measured the rest yet.”

“Same as looking at all” is there to check the answers. If the docks are very far apart somewhere, and there aren't five of them in the nine squares, the squares will miss some, and you'd have to look one ring further out.

If I'm stuck: there are over three hundred times as many docks. Which one's time went up with them, and which hardly moved? How much work is there in one second altogether? Multiply it out. If they ask “why not use a database made for maps?”, what do you say?

Ask before moving on: In a real project, would you write the squares yourself?

Listen for: Usually not. Databases come with indexes for places, and the idea's much the same. It's enough to be able to say why it's quick.

**Step 3**

You play Vera. She's friendly and doesn't say much. She watches the clock but you can't, so have me tell you every ten minutes. Write down roughly which minute each part starts in, what was well said, and where it got vague. While I'm explaining, don't teach, and don't fill in the gaps for me.

Only answer when I ask:

- One city, eight hundred docks, twenty thousand bikes. The busiest time is half past seven to eight in the morning, when six thousand people borrow one.
- How many are left on the map can be ten seconds old.
- One bike must never be lent to two people. If it's borrowed and not handed back, they get charged, so both borrowing and handing back have to be written down properly.
- The bike lock has its own mobile connection. It drops out in underpasses.
- If it's down for ten minutes, the television news turns up.
- Not doing: what happens when the dock's full, repairs, or monthly passes.

Interrupt three times, one question each, when I get to something close to it:

- “What if the whole country used it?”
- “Two people scan the same bike at the same moment. What happens?”
- “You've sent the bike the message to unlock, and it doesn't answer. Does that count as borrowed?”

What to listen for: for the first, finding needs squares, each city's data can be kept apart, and one city breaking doesn't bring down the rest. For the second, change that bike's state in the database, and say “only if nobody has it now”, so only one person can. For the third, write down “unlocking” first, and it only counts as borrowed when the bike answers. If there's nothing after thirty seconds, tell them to take another one and don't charge them. If the bike answers later after all, lock it again, or send somebody to have a look.

If I get stuck, wait ten seconds before you say anything. If I'm still stuck, ask only this: “Then start with this. Which things do you know right now?”

Stop at forty minutes, whether I've finished or not.

No hints. Talk about it when I'm done.

Ask before moving on: Which minute felt worst to you?

Listen for: There's no right or wrong. It's probably when I'd drawn something wrong and didn't dare change it. Tell me that crossing it out in front of people and saying “I'm changing this, because” counts in my favour.

**Step 4**

Show me what you wrote down. Two good things first, then three to change. Go by these: did I ask at the beginning, and say what I wasn't doing? Did borrowing a bike go all the way through? Was the place I went deep the one that mattered most? Was there a number, and did I say where it came from? Did I say for myself what I gave up?

I write three sentences. One to compare with: “I've only got one database, with a replica following it. I gave up not stopping for a moment when the main one breaks. What I got is one single set of books for borrowing and handing back. If the television news won't put up with even ten minutes, I'd change to the kind that switches over by itself, and that's another machine.”

“I chose simple” doesn't count. Ask me: what did simple cost you?

Play Vera and leave one last comment: “You explained that clearly. But you didn't use microservices, and you didn't use a message queue. Won't that look as if you haven't got much experience?”

If I'm stuck: is there somewhere that really should have a queue, like sending the receipt after a bike's handed back? Did I say so? For the ones I didn't use, did I say why not? If she insists, what would I ask her?

Ask before moving on: If you explained the same question again next week, would the diagram be the same?

Listen for: Not necessarily. If the answers I get are different, the diagram should be too. What stays the same is the order of the parts.

### Quick check answers (for the AI only)

1. For example: for the busiest session, how many people come in the minute that tickets go on sale? Can two people hold the same seat? If it's down, is there a box office?
2. A number: how long one look at the seating plan takes, how many people look each second, and how many seconds old it can be before anybody loses out. If you haven't measured it, say “that's the first thing I'd measure”.
3. Say “I'll leave signing in here, we'll use something ready-made”, and go straight back to getting the seats all the way through.
4. What you gave up, and what would make you switch. For example: you gave up selling while one's broken, and if ten minutes of being down ever isn't acceptable, you'd add one.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `plan.md`:

```text
0   Ask      who uses it, when's it busiest, what can't go wrong, what if it
             stops, what aren't we doing
5   Sums     six thousand borrow in half an hour in the morning, three or four
             a second. Ten times as many look at the map, a few dozen a second
10  Through  phone → one program, several copies → Postgres. Program → bike lock
             Look: write down every ten seconds how many are left at each dock
             Borrow: change the bike's state, only if nobody has it → tell the
             lock to open → the bike answers, and now it counts
             Hand back: lock it, the bike says so → write down the time, charge
             → receipts go in a queue and get sent when there's time
20  Deep     the moment of borrowing: two people scan at once, and a bike that
             doesn't answer
32  Gave up  see below
37  Spare

What I gave up
- The numbers on the map are ten seconds old, and in return we don't count again
  for every person in the morning. Somebody will walk there for nothing.
  Borrowing tells them on the spot
- One database with a replica, and in return there's only one set of books. If
  the main one breaks, we're down for a few minutes until somebody promotes it
- If the bike doesn't answer, it isn't borrowed, and in return nobody's charged
  for nothing. A few bikes will be open and not paid for, so we check every night
```

### Common mistakes (for the AI only)

- Sitting down and drawing straight away, and asking who it's for when it's finished.
- Saying a little about every box and not going deep in any of them.
- Saying “then nothing can go wrong”.
- Taking 0.012 milliseconds and saying the whole site is quick.
- Being caught out by a question and changing the diagram to what they seem to want to hear, without being able to say why.

### Explain it back

1. Take a minute and tell Vera: which number would do most damage to your diagram if it changed?
2. In your own words: what did you give up in this design, and why?

For the AI only:

1. It depends on my own diagram. For example: the worst would be “ten minutes down is all right” turning into “it isn't”. As it is, when the main database breaks, somebody has to promote the replica, and that takes a few minutes. If not even one minute was allowed, that whole part would have to be swapped for something that switches over by itself, with more people and more machines.
2. The number of bikes on the map can be ten seconds old. That saves us from counting for every visitor, and the borrow step checks again, so nobody gets charged for a bike that isn't there. I also chose one primary database with a replica instead of automatic failover. It's simpler to run, but we'd be down for a few minutes if it failed. If that became unacceptable, that's the first thing I'd change.

### Next

That's the end of this list. Take the design you found hardest to explain, find a real person, and explain it again. They don't have to know about computers. They only have to know how to ask “why?”
