---
name: Ask before you draw: turn one sentence into a diagram
line: The man in the fish tank shop didn’t reach for his tape measure.
need: Being able to run Node.js from the command line, and having built a small website that can save data
time: about 50 min
out: A page of answers you got by asking, and a diagram where you can say why every box is there
where: design-lab
checked: 2026-12-31
---
## Explanation

My uncle’s retired, and he’d like a fish tank in the lounge room. He takes me along to the shop, points at the biggest one, right by the door, and says, one like that.

It’s a metre and a half long. There’s one very expensive fish going up and down in it.

The man in the shop doesn’t get out his tape measure, and he doesn’t give a price. He pulls up a stool for my uncle and asks, what were you thinking of keeping?

My uncle says he hadn’t got that far.

### None of his questions were about the tank

Who’ll feed them? I will, says my uncle. Do you go away at Christmas? We do, a couple of weeks up the coast. And who feeds them then?

What about when the power’s off? If the pump stops for a night in a big tank, you can’t be sure of the fish. Do you get blackouts out your way?

What floor are you on? That one by the door weighs four hundred and fifty kilos full of water, and that’s before you count the glass.

About here my uncle takes a step back and has another look at the one by the door.

When somebody asks you to “build a website” and to “make it solid”, they’re pointing at the one by the door too. They’ve seen one, and that’s what they want. What you’d love to do at this point is draw: a few servers, a queue, a cache. It looks terrific. But it’s somebody else’s tank.

### An answer should be able to move a box

You don’t need to learn a list of questions. Each time you’re about to ask one, think: could two different answers give you two different diagrams? If not, leave it for now.

The noodle place in the shopping centre wants a page where people can see on their phones how many tables are ahead of them.

| Ask | If they say | Then the diagram |
|---|---|---|
| When’s it busiest, and how many people? | Saturday at six, three hundred | Is drawn for that one hour, not for the average |
| How old can it be? | Ten seconds is fine | Doesn’t send everybody to the database |
| What if one record gets lost? | They’ll take another number | Doesn’t keep a second copy just for that |
| What if it’s down for ten minutes? | Nobody’s calling numbers, so people wander off | Has another machine beside it, ready to take over |
| What aren’t we doing this time? | No bookings | Loses half its boxes |

The last one’s the one people forget. If nobody says it’s out, then two weeks from now everybody thinks it’s in.

### “Solid” is several things

My uncle wanted something solid as well. The man heard him out and took it apart: the fish don’t die, the water doesn’t leak, and you don’t worry when you’re away. Each of those costs money in a different place. For the fish it’s a pump, for the water it’s good sealant, and for the third it’s somebody who’ll come in and feed them.

With a website, “solid” comes apart into three things too, and people often say them all in one breath:

- **It doesn’t stop.** You tap it and it opens.
- **It doesn’t lose things.** If it promised to write something down, you can find it later.
- **It isn’t out of date.** What you’re looking at is how things are now.

Any one of them can be done. All three, all the way, costs a ridiculous amount, and sometimes they get in each other’s way: if you won’t answer until three copies are safely stored, then the moment the storing gets slow, the page stops as well. So what you want to know is, for this one page, which matters most and which can give a little.

### What ten seconds is worth

Three hundred people, each phone asking every five seconds, for an hour:

```js
const people = 300;
const seconds = 60 * 60;

console.log('count every time:', people * (seconds / 5));
console.log('count every ten seconds, everybody sees the same one:', seconds / 10);
```

It prints:

```text
count every time: 216000
count every ten seconds, everybody sees the same one: 360
```

Two hundred and sixteen thousand or three hundred and sixty. What’s in between is one question: is ten seconds old all right? If nobody asks, you have to assume it isn’t, and go and buy machines for the big number.

### They can’t always tell you

Ask “how much availability do you need?” and they’ll say as much as possible. You can’t blame them. That’s a question in your language.

Ask about something they’ve seen. Did it ever go down on a Saturday night? What did you do? How long did it take? Once they start on that, the numbers come out, with people’s names attached.

Sometimes they really don’t know. They’ve never run one before, and nobody can say how many will turn up. Then write a number down, put “guess” next to it, and add who’s going to find out, and by when. Guessing’s fine. What isn’t fine is forgetting, a few days later, that it was a guess.

### Draw the smallest one

When you’ve got enough answers, draw the smallest thing that fits every one of them, with no boxes left over.

Beside each box, write which answer it’s there for. If you can’t, rub it out.

Then add one more line: which answers, if they changed, would make this diagram wrong. Three hundred people becomes three thousand. Ten seconds old isn’t good enough any more. They want bookings. When that day comes you draw another one, and there’s no shame in it.

My uncle didn’t buy a tank in the end. He came home with a peace lily in a pot and put it on the windowsill. It doesn’t need plugging in.

## Topic · Ask before you draw: turn one sentence into a diagram

### Before we start

1. The last time somebody said “build us a something”, did you ask first or start first? What did you ask?
2. Where does a website you've built keep its data? If the program suddenly stopped, would any be lost?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

```text
LAMP-01  Lantern night needs two pages. A diagram first, please

For lantern night on the river this year we need two things:
A voting page, where people choose the best lantern.
A “light it up” button that everybody taps together along the river bank,
and the big lantern on the bridge gets brighter and brighter.
I hear somebody else's event had its website fall over last year. Make ours
solid. It has to hold up.
The meeting's on Wednesday. Give me a diagram first.
Maureen

Arjun's drawing:
phones → load balancer → three web servers → message queue
       → two background workers → database, one main and two copies
                 ↘ Redis
“Drew it the way the big sites do it. That should be solid enough.”
```

Lantern night, the people and the numbers are all made up.

### Starting code

Run `node -v` first. You need 22 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash. There are no other packages to install, and no database.

Go to where you keep your practice, not inside another project. The whole list shares `design-lab`. If you haven't got it yet, make it:

```bash
mkdir design-lab
```

Make a folder `ask` inside it. If it says there's one already, choose another name, and change the next line to match:

```bash
mkdir design-lab/ask
```

```bash
cd design-lab/ask
```

Create `try.mjs` and save this in it exactly as it is. It's for step 2:

```js
import { spawn } from 'node:child_process';
import { fsyncSync, mkdtempSync, openSync, readFileSync, rmSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [way, rateText, file] = process.argv.slice(2);
const rate = Number(rateText);
if (!['each', 'later'].includes(way) || !(rate > 0)) {
  console.log('Use it like this: node try.mjs each 10, or node try.mjs later 10');
  process.exit(1);
}

if (file) work();
else watch();

// The worker: rate taps arrive each second. Save each one, then say so
function work() {
  const out = openSync(file, 'a');
  const start = Date.now();
  let done = 0;
  let waiting = '';
  const save = (text) => { writeSync(out, text); fsyncSync(out); };
  if (way === 'later') setInterval(() => { if (waiting) save(waiting); waiting = ''; }, 1000);
  const step = () => {
    const come = Math.floor((Date.now() - start) * rate / 1000);
    const until = Date.now() + 20;
    while (done < come && Date.now() < until) {
      done += 1;
      if (way === 'each') save(done + '\n');
      else waiting += done + '\n';
    }
    writeSync(1, come + ' ' + done + '\n');
    setTimeout(step, 1);
  };
  step();
}

// The watcher: after three and a half seconds, kill it without warning, then count what's in the file
function watch() {
  const folder = mkdtempSync(join(tmpdir(), 'lantern-'));
  const saved = join(folder, 'saved.txt');
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), way, String(rate), saved], { stdio: ['ignore', 'pipe', 'inherit'] });
  let said = '';
  child.stdout.on('data', (text) => { said += text; });
  setTimeout(() => child.kill('SIGKILL'), 3500);
  child.on('close', () => {
    const [come, done] = said.slice(0, said.lastIndexOf('\n')).split('\n').at(-1).split(' ').map(Number);
    const kept = readFileSync(saved, 'utf8').split('\n').length - 1;
    console.log({ arrived: come, promised: done, 'still waiting': come - done, 'in the file': kept, 'promised, then lost': Math.max(0, done - kept) });
    rmSync(folder, { recursive: true });
  });
}
```

Then make an empty `notes.md`. Everything you find out goes in there.

### Quick checks

Think of somewhere else for all of these. A library wants a page that shows whether there are any desks free, and lets people borrow books.

1. (Step 1) The librarian says “as long as nothing goes wrong”. What do you ask next?
2. (Step 2) The counter at the door loses power and misses seven people. The lending desk loses power and misses seven books. Which one matters, and why?
3. (Step 2) You kill the program and nothing's missing from the file. Can you say nothing would be missing after a power cut either?
4. (Step 3) There's a queue on the diagram. How do you decide whether it stays?

### Goals

- Turn “make it solid” into a few answers with numbers and times in them.
- Measure what “if we said we got it, it can't get lost” costs on your own computer.
- Draw the smallest diagram that will do, say which answer each box is there for, and write down when it has to be drawn again.

### Leave out

How to estimate people and traffic, how far one machine goes, and how caches and queues work. Each of those has a topic of its own later in the list. We're also leaving out how to stop people cheating the vote, and phone reception.

### References

- [Google SRE: how reliable it should be depends on the service](https://sre.google/sre-book/embracing-risk/)
- [Postgres: say yes first, write to disk later](https://www.postgresql.org/docs/current/wal-async-commit.html)
- [Node.js: fsyncSync](https://nodejs.org/api/fs.html#fsfsyncsyncfd)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | I play Maureen and you ask. No drawing yet. What you find out goes in `notes.md`, with the two pages kept apart | There are four things for each page: when it's busiest and how many people, whether it can be a bit late, what happens if something's lost, and what happens if it stops. There's also a line for “not this time” |
| 2 | Run `try.mjs` four times to measure two ways of saving, and fill in a table | You can say which one voting should use, which one the lantern should use, and which number tells you so |
| 3 | Draw the smallest diagram. Plain text is fine. Beside every box, write which answer it's there for | There isn't a box without a reason. Next to Arjun's, you can say which ones you took out |
| 4 | Write three lines on when it has to be drawn again, then answer Arjun's comment | Every line has a number or an event in it, and none of them says “when there are more people” |

### Tutor notes and answer key (for the AI only)

Don't type `try.mjs` out again. Have me copy it from the prompt I pasted.

**Step 1**

You play Maureen. She's very busy, very nice, and doesn't know computers. If I ask something vague, answer vaguely: “Just make it solid. I don't want it falling over.” Only give details when I ask about something particular, and only answer what I asked.

What Maureen knows:

- Three thousand people came last year, counted at the gate. The river bank holds eight hundred at the very most. After that they don't let anyone else down.
- Voting's from seven to nine. Last year it was paper slips, and three hundred came in during the last five minutes. That was the busiest it got.
- There's prize money on the vote, $5,000 for first. Last year first and second were two votes apart. If the page says “got it”, that vote has to count.
- If voting's down for ten minutes it doesn't matter. There are paper slips on the table and she'll say so over the loudspeaker. If the machine really burns out, they'll go half an hour later and everybody votes again.
- The result's read out on stage at half past nine. Nobody sees it before then.
- One vote for each entry ticket. The tickets have numbers on them.
- Lighting up is at eight o'clock sharp, for thirty seconds only. Eight hundred people will be tapping as hard as they can, four or five times a second.
- If a few taps don't get counted, nobody will know. If the lantern's a second behind, that's fine too. But it can't just sit there, with everybody watching. If it really won't move, there's a man under it who can push it up by hand.
- Arjun's the only one looking after the machines that night. They've got one server now, and no money for another.
- Not doing: selling tickets online, votes from people who aren't there, or statistics to keep for next year.

If I'm stuck: for “hold up”, which few minutes were the busiest last year? If one record's lost on each page, who comes looking for you? What would she do if it was down for ten minutes? Is there anything people assume we're doing that we aren't?

If I've asked eight or nine questions and still haven't got everything, tell me which kind of thing is missing, and let me think of the question myself.

Ask before moving on: Why write the two pages down separately?

Listen for: One has prize money on it and can't lose a single vote, but there aren't many people. The other gets hammered for thirty seconds, and nobody will know if a few taps go missing. Put them together and everything has to be built for the harder one.

**Step 2**

Explain first: `each` saves every one to disk and then says “got it”. `later` says “got it” first, holds them in memory, and saves once a second. `try.mjs` makes up that many taps at the speed you give it, kills the worker after three and a half seconds, and counts what's in the file. It only writes to a temporary folder, and deletes that when it's done.

Have me work out two numbers from `notes.md` first. Voting: even if all eight hundred people on the bank voted in the same minute, that's thirteen or fourteen a second, so call it 15. Lighting up: eight hundred people, five taps a second, 4,000.

Four runs:

```bash
node try.mjs each 15
```

```bash
node try.mjs later 15
```

```bash
node try.mjs each 4000
```

```bash
node try.mjs later 4000
```

This is what it measured on one Mac when this was written. Mine will be different:

| Way | Taps a second | Arrived | Promised | Still waiting | In the file | Promised, then lost |
|---|---|---|---|---|---|---|
| `each` | 15 | 52 | 52 | 0 | 52 | 0 |
| `later` | 15 | 52 | 52 | 0 | 44 | 8 |
| `each` | 4000 | 13768 | 901 | 12867 | 906 | 0 |
| `later` | 4000 | 13900 | 13900 | 0 | 12000 | 1900 |

It's the pattern that matters. With `each`, everything it promised is there, and when they come too fast they pile up. `later` keeps up, and when it's killed, what goes is whatever it promised in the last second or less.

Voting uses `each` and lighting up uses `later`. In a Linux container on that same Mac, `each` managed about two and a half thousand a second, which still can't keep up with 4,000. If my computer can keep up, write that down as it is. Then either way works for the lantern, and we choose the simpler one.

Be sure to cover: killing a program isn't a power cut. What's been written to a file but hasn't reached the disk yet is still there when the program's gone. When the power goes, you can't be sure. That's what the `fsyncSync` in `each` is for, and this little experiment can't show whether it works. If the disk breaks, neither way helps.

If I'm stuck: which column is “you said you'd got it, and it's gone”? Which column is people still waiting? On the voting row, how far are we from not keeping up?

Ask before moving on: With `each`, the file can have a few more in it than were promised. How come? What would that look like on the real voting page?

Listen for: They were saved, but the program was killed before it got to say so. The person didn't see “got it” and votes again. So we have to go by the number on the ticket, and count each number once.

**Step 3**

Just say what's wanted: start from the phones and draw one box at a time. Arrows and words are fine. Each time I add one, I write which answer it's for.

The votes can be stored anywhere that saves first. Postgres normally writes to disk before it says yes, so it's exactly the `each` way.

If I'm stuck: who wants the lantern's numbers after nine o'clock? What if each phone counts for a second and then reports “I tapped five times”? How many messages a second is that? Which answer are Arjun's three web servers for?

One that works:

```text
phones → one server
          ├ voting program → Postgres, one table, a ticket number can't
          │   repeat, saves before it says “got it”
          │   because: prize money, and “got it” has to mean it
          └ lighting program → adds up in memory, tells the lantern once a second
              because: nobody misses a few taps, but the lantern can't stop
beside it: paper slips and a loudspeaker, a man who can push the lantern up
              because: there's a plan for ten minutes without it
```

What's gone: the load balancer and three web servers, because it's eight hundred people at the busiest, with paper slips to fall back on. The queue and two workers, because voting's a dozen or so a second and there's nothing to queue for. The database copies, because the result's read out once, at half past nine. Redis, because there's no second machine that needs to see the same number.

We didn't measure today whether one machine can hold eight hundred phones connected at once. Write it down as a guess, “try it before Friday”, with the name of whoever's going to try it.

Ask before moving on: Why are voting and lighting up two programs?

Listen for: If the lighting one gets swamped in those thirty seconds, or even falls over, voting's still there. They're on the same machine, though, so if the machine stops they both stop. Then it's the paper slips and the man under the lantern.

**Step 4**

Three lines that work: three thousand people in a night becomes thirty thousand; the machine burns out and voting again isn't allowed; the count has to be shown while people are still voting.

Play Arjun and leave one comment: “You're saving trouble now, but there'll be more people next year and we'll have to draw it again. Why not do it properly once?”

Be sure to cover: he's half right. If we know there'll be thirty thousand next year, today's the day to ask about it, and some places are worth leaving ready, like going by ticket number from the first day. But that's six more things, with only him watching them that night. Whichever one falls over first, he's the one who has to find it.

If I'm stuck: which answer is he worried will change? Who'd look after his version on the night? Is there anything that would really hurt to add later?

Ask before moving on: At Wednesday's meeting Maureen has two minutes. Do you show her the diagram first?

Listen for: Show her what you wrote down first and get her to nod, especially “if it says got it, it counts” and “if the machine burns out, we vote again”. If either of those changes, the diagram changes.

### Quick check answers (for the AI only)

1. Ask about something they've seen, such as “The last time something went wrong, what was it, and who came to tell you?” Or take it apart: “Which is more trouble, the desk count being two out, or one loan not being written down?”
2. The books. If you're seven people short, you still open tomorrow. If seven loans are missing, nobody knows who's got the books.
3. No. When you kill a program, what it had handed to the system is still there. A power cut's a different thing, and this test can't see it.
4. Look at which answer it's there for. If there really isn't time to do the work when it's busy, and doing it a bit later is fine, it stays. If nobody can say, take it out.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `notes.md`:

```text
Voting
- Busiest: the last five minutes before nine, three hundred last year.
  At worst, eight hundred people in one minute, thirteen or fourteen a second
- Late: it's read out at half past nine, and nobody sees it before
- Lost: no. $5,000 for first, and two votes in it last year.
  If we said “got it”, it counts. One vote for each entry ticket
- Down: ten minutes is fine, there are paper slips. If the machine burns out,
  half an hour later and vote again

Lighting up
- Busiest: eight o'clock sharp, thirty seconds, eight hundred people,
  four thousand a second
- Late: a second is fine
- Lost: a few don't matter
- Down: no, everybody's watching. There's a man under it who can push it by hand

Not this time: selling tickets online, votes from people who aren't there, statistics
Guess: one machine can hold eight hundred phones at once. Arjun, try it before Friday

When to draw it again
- Thirty thousand people
- The machine burns out and voting again isn't allowed
- The count has to be shown while people are voting
```

To Arjun: “You're worried there'll be more people next year. I asked about that. Maureen says the bank only holds eight hundred, and nobody's planning a wider river. We'll go by ticket number from today, which we'd need if we ever added machines. I'd leave the rest out for now. You're on your own that night, and every box we don't have is one you don't have to go looking in at ten o'clock. If the numbers really do change, I've written underneath when we draw it again.”

### Common mistakes (for the AI only)

- Starting with “which database?” That's for you to answer. It isn't a question for Maureen.
- Asking about both pages at once and getting “they're both very important”.
- Finding things out and not writing them down, or not marking which ones are guesses.
- Taking a number from your own computer and promising somebody it'll hold up on the night.
- Making the diagram smaller and then saying it's definitely enough. It's enough for the answers you've got today.

### Explain it back

1. Take a minute and tell Maureen: why should voting be saved properly even if that's a bit slower, when lighting up can lose a few taps?
2. In your own words: in a system design interview, what do you do in the first five minutes?

For the AI only:

1. There's prize money on the vote. Once the screen says “got it”, we've made that person a promise, so we write it down first and say so afterwards. It's a dozen or so a second, so there's time. Lighting up is four thousand a second. If we wrote every one of them down, the lantern couldn't keep up with people's fingers. So it adds up in its head, and if it stops for a moment and misses a few, nobody could tell.
2. I ask before I draw. Who uses it and when's the peak, how old may the data be, what happens if we lose one record, and what do people do if it's down for ten minutes? I also ask what's out of scope. Then I write the answers down, mark the ones that are guesses, and draw the smallest design that fits them.

### Next

You've found out how many people. Now you'd like to know whether that's a lot. In the next topic we do the sums on the back of an envelope.
