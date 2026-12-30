---
name: Pause for a person, then carry on
line: She won’t look at her phone until tomorrow. The program can’t just stand there.
need: Have written an agent loop by hand, can read and write files
time: 55 min
out: A small process that can stop for a day and carry on the next
checked: 2026-12-30
---
## Explanation

If you want a new chair at work, you fill in a form and put it on the manager’s desk.

The manager’s away and won’t be back until Thursday.

Whoever filled in the form doesn’t stand next to the desk until Thursday. They go back to work. On Thursday the manager reads it and signs, and somebody else takes the form and orders the chair. By the time it’s delivered, the one who asked has long forgotten about it.

### You can’t stand there until Thursday

Some things an AI shouldn’t decide for itself. A big refund, a letter to every customer, changing somebody else’s appointment. A person has to say yes first.

On your own computer that’s easy. Print “Is that all right?”, stop there, and wait for a y.

The person who really has to say yes may not look at their phone until tomorrow. The program’s running and waiting and taking up room. During the night there’s an update, it restarts, and it no longer knows what it was waiting for. If a hundred things are waiting, that’s a hundred people standing next to a desk.

So don’t wait. **Fill in a form, put it down and go away.** Waiting for a yes is really a question of storing something.

### What has to be on the form?

Enough for somebody else to pick it up and finish the job:

```json
{
  "id": "A-417",
  "do": "refund",
  "with": { "order": 9032, "amount": 26800, "currency": "AUD" },
  "why": "Lamp arrived broken, photo attached",
  "asked_by": "support-agent",
  "asked_at": "2026-12-30T01:20:00Z",
  "expires_at": "2027-01-02T01:20:00Z",
  "state": "waiting",
  "resume": { "conversation": 5521, "step": 6 }
}
```

`do` and `with` are the thing to be done, and there can’t be anything vague about them. After the yes, it’s done exactly like that, and nobody thinks it through a second time.

`resume` is how far it had got. After the yes this conversation has to go on, and you need to know from which step.

What the manager gets to see isn’t that heap of brackets. It’s a sentence. “Refund $268 for order 9032. The lamp arrived broken, here’s the photo. This can’t be undone.” If you ask “Do you approve operation A-417?”, you might as well not have asked.

### By Thursday things have changed

The yes is another run, on another day, perhaps on another machine. When it picks up the form, it doesn’t start straight away. It looks at a few things first:

| What to look at | If it isn’t so |
|---|---|
| Is the form still waiting? | It’s been done already, so say that and don’t do it again |
| Has it expired? | Then it’s no longer any good. Silence doesn’t mean yes |
| Who’s saying yes, and may they? | If not, refuse. Saying yes to your own request doesn’t count either |
| Does it still make sense? | The refund was made yesterday. Stop, and say so |

It’s the first line where things usually go wrong. The phone was slow and the manager tapped twice, or two managers tapped at the same time. If you look at the state first and change it after that, there’s a gap in between, and it’s wide enough for two people to squeeze through together.

To make looking and changing one single thing, write them in the same sentence:

```sql
UPDATE approvals SET state = 'approved'
WHERE id = 'A-417' AND state = 'waiting' AND expires_at > now();
```

If one row was changed, you got there first, so go ahead. If it was none, somebody was quicker, or it’s expired.

It can break off while it’s being done, too. The money’s gone back, and before “done” could be written down, the power went. So when you make the refund, hand over the number of the form as well. Many payment services go by that, and with the same number they’ll only do it once.

### No is an answer too

If it’s a no, write down why and give that back to the AI. It needs the reason to tell the customer, “We can’t see from the photo that it happened on the way. Could you take another one of the base?”

The worst that can happen is that the manager taps “No”, and then nothing. The customer’s still waiting. They’ve been waiting for two weeks.

It’s the same when it expires. That nobody took any notice is also a result, and whoever’s waiting has to be told.

### Don’t put everything on the desk

If there are too many forms, the manager stops reading and signs the whole pile at once. Then you might as well have none.

Sort them. Looking something up or writing a draft is simply done. A few dollars that you can get back go by the rules, automatically, with a note of it. Only what’s a lot of money, can’t be undone or goes to many people is put on the desk.

Every few months, look at how many there are. A hundred forms and ninety-nine of them were a yes. There may well be one sort among them that nobody needs to be asked about any more.

## Topic · Pause for a person, then carry on

### Before we start

1. When a program of yours asks the user something, does it stop there and wait?
2. What if the answer only comes the next day?

### Starting code

Have me make a new folder called agent-approval, or another name if there is one already, open it in VS Code and create two files.

data.json:

```json
{ "seats": { "Sunday afternoon": 1 }, "bookings": { "Ines": "Sunday morning" }, "pending": {} }
```

agent.mjs:

```js
import { readFileSync, writeFileSync } from 'node:fs';

const load = () => JSON.parse(readFileSync('data.json', 'utf8'));
const save = data => writeFileSync('data.json', JSON.stringify(data, null, 2));

function moveBooking(data, { name, day }) {
  data.seats[day] -= 1;
  data.bookings[name] = day;
}

const [command, ...rest] = process.argv.slice(2);
const data = load();

if (command === 'ask') {
  const [name, day] = rest;
  if (!Object.hasOwn(data.seats, day)) throw new Error('There is no group on ' + day);
  moveBooking(data, { name, day }); // changed straight away, without asking the teacher
  save(data);
  console.log(`${name} is now booked for ${day}`);
}
```

Run it with: `node agent.mjs ask Ines "Sunday afternoon"`. If things get into a muddle, put data.json back the way it is above.

### Quick checks

1. (Step 1) What's wrong with leaving the program running while it waits?
2. (Step 2) What has to be stored before it stops?
3. (Step 4) When the teacher says yes, things may not be the way they were yesterday. What then?

### Goals

- Have a process stop, store everything and carry on much later.
- Guard against three things: a double tap, a change in the meantime, and a yes from the wrong person.

### Leave out

A page for approvals, sending notices, and big workflow engines.

### References

<https://docs.langchain.com/oss/javascript/langgraph/interrupts>
<https://www.anthropic.com/research/building-effective-agents>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it once and see what's changed in data.json. Say what would happen if it kept running and waited | I've seen that it was changed without a yes, and I can say what might happen during a day of waiting |
| 2 | Change `ask`: store what's to be done in `pending`, print a number and end | The booking hasn't changed. In `pending` I can see who, to which day, and when it was asked |
| 3 | Add `approve NUMBER` and `deny NUMBER` | It only changes after a yes. After a no, the booking's the same and the reason is kept |
| 4 | Check again before doing it: has it been dealt with, is there still a place? | Approving the same number twice changes it only once. If the place is gone, it says that it didn't work |
| 5 | Add who may say yes and after how long it expires | Ines can't approve it herself. An expired one does nothing. All three cases have a sentence a person understands |

### Tutor notes and answer key (for the AI only)

**Step 1**

On my own computer, asking and waiting a moment is fine. A real teacher may not look until tomorrow. If it keeps running, everything's forgotten when it restarts, and it takes up room for nothing. Hints: Open data.json and compare. There's an update during the night. What happens to the program that's waiting? And if a hundred people are waiting?

Ask before moving on: It stops halfway through something. Where should that half be kept?

Listen for: In a file or a database, not in a variable in the program.

**Step 2**

Turn “waiting for a yes” into a record that's stored. Once it's stored, the program can go. What to store: what's to be done, all the details, who asked, when, and the state it's in now, and also how far the agent had got, so it knows where to go on. Hints: For practice, `Object.keys(data.pending).length + 1` will do as a number. `data.pending[id] = { tool: 'moveBooking', input: { name, day }, status: 'waiting', at: new Date().toISOString() }`. Save it and print “Waiting for the teacher, number 1”.

Ask before moving on: Would it be enough to store “Ines wants another time”?

Listen for: No. What the person says yes to has to be exactly what's done. Don't let the model think it up again later.

**Step 3**

The yes is another run, perhaps the next day, perhaps on another machine. Do it with the details that were stored. A no is a result too, and the agent has to be told, so that it can tell Ines. Hints: Get `data.pending[id]`, and if there isn't one, say so. For a yes, do it and set the status to done. For a no, set it to denied and store the reason.

Ask before moving on: How would you write it for the teacher?

Listen for: All of it: Ines, from Sunday morning to Sunday afternoon, 1 place left. Not just “Do you approve?”

**Step 4**

There was a place yesterday. That doesn't mean there's one today. See first whether the status is waiting, then whether the conditions still hold, and only if both do, go ahead. In a real database, use an update with a condition to grab it, so two people can't approve at the same time. Hints: If the status isn't waiting, say “That's been dealt with already”. If `!(data.seats[day] >= 1)`, set it to failed and write down why. Don't write `< 1`: if that day no longer exists, `undefined < 1` isn't true either, so it'd be let through and stored as null after subtracting. Run approve 1 twice in a row and look at the number of places.

Ask before moving on: The booking is changed first and then the status. What if the power goes in between?

Listen for: Another yes would change it a second time. So the two have to be stored together. Here both are changed before the file's written once, and if one program runs through properly, it can't be half stored. If the power goes while the file's being written, or two people approve at once, that isn't enough any more, and it takes a database transaction.

**Step 5**

Everybody can see the button. That doesn't mean everybody may press it. Who's pressing has to come from the sign-in. For practice, an argument stands in for it. An expired one mustn't quietly count as a yes. Hints: `approve 1 teacher`, and refuse if the name isn't on the list. It's expired if now minus at is more than 24 hours. To try that straight away, set at in the file two days back.

Ask before moving on: It's expired and nobody took any notice. What should Ines see?

Listen for: That it hasn't been changed, that her old time still stands, and who she can ask.

Quick checks: 1. It forgets when it restarts, and it takes up room. 2. What to do, the details, who asked, when, the status, and how far it had got. 3. Check again before doing it. If it no longer holds, don't do it, and say why.

Watch for asking the model what to do again after the yes, so that something else gets done, for checking the status and not changing it, so a double tap does it twice, and for saying nothing after a no, while Ines goes on waiting.

### Explain it back

Why is waiting for a person really a question of storing something? And how does your agent wait for approval?

For the AI only: It can take long, and a program can't run all that time. Store where it stopped and what's to be done, and anybody can carry on. It saves the exact action and stops. When someone approves, a new run loads it, checks it's still valid, and carries on.

### Next

Put slow jobs in a queue
