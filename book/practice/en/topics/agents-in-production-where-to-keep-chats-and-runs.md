---
name: Where to keep chats and runs
line: The program restarted, and everything you’d talked about was gone.
need: A little SQL, better still if you’ve done the topic on conversations and their history
time: 55 min
out: A store for chats that survives a restart and never shows them to the wrong person
checked: 2026-12-30
---
## Explanation

The tailor who does your trousers has an excellent memory. You put them on the counter, and he says, same as always, left leg a bit longer.

One day he was off, and someone else was standing there. You put the trousers on the counter and said, same as always.

The two of you looked at each other for a while.

### What’s in one head, only one head knows

The least trouble in a chat program is to keep the history in a variable. While you’re trying it out by yourself, it’s perfectly fine.

A variable’s in memory, and when the program stops, it’s gone. It stops when you update it, it stops when it crashes, and it stops when the machine’s swapped during the night. Someone who was in the middle of a conversation writes their next sentence, and what they get is: Hello, how can I help you?

When there are more users, there’ll be several copies of the program running as well. Your last sentence went to the first one and your next goes to the second, and neither knows what the other remembers.

So it has to be written down, somewhere they can all see it. In a database.

### There are two things to store

One’s the **chat**, and that’s for the user. What they said, what the helper answered, and in which order.

The other’s the **run**, and that’s for you. The user says one sentence, and behind the scenes it may have searched twice, called the model three times, used one tool and taken eleven seconds. All of that together is one run.

Kept in one place, it’s a muddle. A user scrolling through their chat doesn’t want to read “Step 4, tool timed out”. So make two tables:

```sql
CREATE TABLE letters (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  thread_id bigint NOT NULL,
  from_whom text NOT NULL,
  body text NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE trips (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  thread_id bigint NOT NULL,
  state text NOT NULL DEFAULT 'running',
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  error text
);
```

The details of each step go into another one, or to a tool that’s made for looking at steps.

### Store what they said, then ask the model

The order matters a lot. As soon as the user’s words arrive, **store them**, and then ask.

If you do it the other way round and store both when the answer’s ready, the model times out in the middle, or the power goes, and the long message they spent ten minutes on isn’t there. They’ll have to write it again. The second version’s always a bit shorter, and a bit crosser.

It’s the same with a run. Before it starts, write a line with the state `running`. When it’s finished, change that to `done`. If it broke, make it `failed` and write down why.

That way, one that lost its power halfway leaves a line behind that says `running` for ever. It won’t speak up by itself. You have to go and look now and then: which ones started half an hour ago and are still `running`?

When you’ve found one, don’t start it again just yet. See which step it stopped at, and what had already been done by then.

### The right number, and the right person

The number of the chat’s up in the address bar, 812. Change it to 811 and press Enter.

If somebody else’s chat comes up, that company’s going to be in the news tomorrow.

So whenever you fetch one, put two things in the condition: it’s this number, **and** it belongs to this person. “This person” comes from the sign-in, not from the address and not from what they’ve sent you, because they can change both of those.

If it doesn’t match, say there’s no such chat. Don’t say “That’s someone else’s”, because then you’ve told them that 811 really exists.

Check it in the same way when you write, change or delete. The one that’s most often forgotten is delete.

### It has to be able to forget

A user presses Delete, and what they take that to mean is: gone.

But the same sentence may be in quite a few places. In the table of chats, in the details of the run, in the vectors you worked out for searching, in a cache, in yesterday’s backup, and in what you sent to the tool for looking at steps. Each time you store another copy, note it on a list, and when you delete, go down that list.

You usually can’t cut one sentence out of a backup. So decide how many days backups are kept, replace the whole thing when the time’s up, and tell the user honestly by which day it’ll be gone completely.

When there are several tables to delete from, do it in one transaction. Either everything goes or nothing does, and you’re not left with half.

And think about how long you keep things. If you’ve never thought about it, it’s for ever. A chat from three years ago is no use to anybody, until something goes wrong.

### In another database it’s still these

For practice, a little database in one file is enough. Online it’ll mostly be Postgres, some people use MongoDB, and there are services that keep it for you. The things are different and the questions are the same. Is it still there after a power cut? Is it theirs? Can you find the ones that broke off? When it’s deleted, is it really gone?

The tailor got himself a notebook after that, with a page for every regular: which leg, how much, where the hem goes. Now, when he’s off, the other one looks you up. I got a glimpse of my own page once. At the bottom it said: doesn’t like to chat.

## Topic · Where to keep chats and runs

### Before we start

1. The chat programs you've made, where was the history? If you closed one and opened it again, was it still there?
2. Can you write INSERT and SELECT? What does `node -v` print? It has to be 24 or later.

### Starting code

Have me make a new folder called agent-store, or another name if there is one already, open it in VS Code and create chat.mjs:

```js
import { DatabaseSync } from 'node:sqlite'; // a small database that comes with Node, kept in one file

const db = new DatabaseSync('chat.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS chats (id INTEGER PRIMARY KEY, user TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY, chat_id INTEGER NOT NULL REFERENCES chats(id),
    role TEXT NOT NULL, content TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

const [user, chatId, text] = process.argv.slice(2);
const history = []; // empty every time
history.push({ role: 'user', content: text });
const reply = `Messages I can see: ${history.length}`; // a made-up model
console.log(reply);
```

Run it with: `node chat.mjs Ines 1 Hello`

Some versions give a warning that SQLite is still experimental. For practice that can be ignored.

### Quick checks

1. (Step 1) Why not keep it in a variable in the program?
2. (Step 3) What happens if a chat is fetched by its number alone?
3. (Step 4) Why are chats and runs in two tables?

### Goals

- Store chats in a database, so they go on after a restart and never go to the wrong person.
- See which run broke off halfway.

### Leave out

Splitting up big tables, which database is best, and backups.

### References

<https://nodejs.org/api/sqlite.html>
<https://developers.openai.com/api/docs/guides/conversation-state>
<https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it twice, say something each time, and see how many messages it remembers | It's 1 each time, and I can say why |
| 2 | Store every message in `messages`: get the earlier ones, store what the user just said, ask the model, then store the answer | The second run shows 3: last time's question and answer and this new one |
| 3 | Before getting anything, check whose chat it is | May uses the number of Ines's chat and gets “There's no such chat”, and nothing was written |
| 4 | Add a `runs` table with the start, end and state of each run, and break off once on purpose | I can find the one that stopped at `running` and say what to do about it |
| 5 | Write a command to delete a chat, and decide how long to keep what | May can't delete Ines's chat. Once Ines has deleted it, none of what she said is to be found in any of the three tables |

### Tutor notes and answer key (for the AI only)

**Step 1**

A variable is in memory and gone when the program stops. Online there may be several copies running that can't see each other. The model remembers nothing, and the program can't just keep it in its head either, so it has to be written down. Hints: Run it twice. Where is history made? What is the chat.db that's appeared in the folder?

Ask before moving on: Every update means a restart. What does the user see?

Listen for: Halfway through the conversation, it suddenly doesn't remember a thing.

**Step 2**

The order is: get the earlier ones, store what was just said, ask the model, and store the answer once it's there. Values go in through a ?, don't stick them into the SQL yourself. Don't save up both and store them at the end. If the model fails, what the user said is still there. Hints: If the chat doesn't exist yet, make it: `INSERT INTO chats (id, user) VALUES (?, ?)`. Get them with `db.prepare('SELECT role, content FROM messages WHERE chat_id = ? ORDER BY id').all(chatId)`. Store with `db.prepare('INSERT …').run(chatId, 'user', text)`.

Ask before moving on: The model didn't answer, and they press “Try again”. Is the same message stored twice?

Listen for: Yes, if it goes the same way again. On a retry, don't store it, ask with the one that's already there.

**Step 3**

The numbers are 1, 2, 3, and anybody can guess the next. Put who it is in the condition as well: only if the number and the person both match has it been found. The name on the command line is just for practice. In real life it has to come from the sign-in. Hints: `SELECT id FROM chats WHERE id = ? AND user = ?`. If the number exists and the person's wrong, stop, and don't make a new one. Say “There's no such chat” and not “That one belongs to Ines”.

Ask before moving on: If the number is a long jumble instead, do you still have to check the person?

Listen for: Yes. Hard to guess doesn't mean they're allowed, and an address can be passed on.

**Step 4**

The chat is for the user and the run is for me. One question may take eight steps behind the scenes. Write a running line at the start and change it to done or failed at the end. If the power goes in between, there's one left that says running for ever. Hints: The columns are number, chat number, state, start, end and error. Before asking the model, add the line `if (text === 'crash') process.exit(1)`. Then look for the ones whose state is still running.

Ask before moving on: There's a running one from three hours ago. Can you just run it again?

Listen for: See first which step it got to. If it was only an answer, it can start again. If it already changed a booking, running it again may do that twice.

**Step 5**

The longer it's kept, the more people's words are in my hands and the more there is to look after. Before deleting, check whose chat it is, the same as in step 3. Delete all of it. There may be another copy in the runs, the vectors or a cache. Set a limit, and delete automatically when it's reached. Hints: Delete from messages and runs first and then from chats, because of the foreign key. Put it in one transaction, so either everything goes or nothing. Write a small table: what, how long, who may see it.

Ask before moving on: If there are only numbers and milliseconds in the runs, do they have to go too?

Listen for: It depends on whether they can be traced back to the person. If so, deal with them together. Totals alone usually do no harm. For the exact rules look at the local law.

Quick checks: 1. It's gone after a restart, and several machines can't see each other's. 2. Another number shows somebody else's. 3. One is for the user and one for me, and one question may have many steps.

Watch for a DROP TABLE at every start, which looks as if nothing was stored, for storing only at the end, so nothing's left if it breaks off, and for committing chat.db to Git.

### Explain it back

If this were Postgres or MongoDB, what would you still do the same way? And how do you store conversations?

For the AI only: Store what the user said first, look up by person, give each run a state, and delete all of it. Messages go in one table and runs in another. Every query checks the owner, and a run has a status so I can spot the ones that never finished.

### Next

Show progress while it works
