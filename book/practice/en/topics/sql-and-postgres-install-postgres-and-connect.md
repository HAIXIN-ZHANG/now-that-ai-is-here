---
name: Install Postgres and connect
line: It’s installed. It says it can’t connect. Which part of it can’t?
need: Move between folders and run commands in a terminal
time: 45 min
out: A database on your own computer, and a short table of where to look when it won’t connect
where: signup-db
checked: 2026-12-30
---
## Explanation

You find an old number for the people who used to live next door, and you ring it.

It might ring and ring with nobody there. Or somebody picks up and says, “Nobody here by that name. Wrong number.”

You haven’t found your neighbours either way. But the second time you know there’s a phone at the other end, and a person, and that they’re willing to talk to you.

### The phone and whoever answers it

Installing a database means installing two things. They tend to arrive together, so they’re easy to mistake for one.

Postgres is the person at the other end. It sits in there all day looking after the data and waiting for calls. It’s known as a server, which sounds like a machine in another city. This one’s inside your own computer.

`psql` is the phone in your hand. You say something, it passes it on and reads the reply back to you. It holds no data itself.

A phone that turns on doesn’t prove there’s anyone to talk to. And if they’re home but you’ve got no phone, you won’t be talking either. The programs you write later are more phones, ringing the same person.

### One number, four parts

Before you ring, you need to know who you’re ringing.

| Part | What it’s like | In the exercise |
|---|---|---|
| Address | Which building | `localhost`, meaning this computer |
| Port | Which extension | `5432`, where Postgres normally sits |
| User | Who you say you are | Set during the install, or the same as your username on this computer |
| Database | Which filing cabinet you want | The one you’re about to make |

Leave one out and `psql` guesses, usually with your computer username. That’s why people so often sit there wondering how it can say there’s no database called them, when they never typed their name.

One Postgres can look after several databases, like several cabinets in one room. You say which one you want as you connect. Once you’re in, you can’t see into the others.

### Somebody home, nobody home

You can hear both sounds before you install a thing. Save this as `knock.mjs`. The pretend person at the other end only knows one sentence.

```js
import net from 'node:net';

const home = net.createServer((line) => {
  line.end('Nobody here by that name');
});
await new Promise((ok) => {
  home.listen(0, '127.0.0.1', ok);
});
const { port } = home.address();

function dial() {
  return new Promise((ok) => {
    const call = net.connect(port, '127.0.0.1');
    call.on('data', (words) => ok(`Answered: ${words}`));
    call.on('error', (error) => ok(`No answer: ${error.code}`));
  });
}

console.log(await dial());
await new Promise((ok) => home.close(ok));
console.log(await dial());
```

It prints:

```text
Answered: Nobody here by that name
No answer: ECONNREFUSED
```

Same number, rung twice. Whoever was there left before the second call.

`ECONNREFUSED` says you got to the building and found the extension, and nobody was sitting at it. Changing your password at this point won’t help. Nor will another username. Nobody’s heard you give your name yet.

### Read past the colon

When the real Postgres turns you away, it goes on a bit. This is what you get for a user that doesn’t exist.

```text
psql: error: connection to server at "localhost" (::1), port 5432 failed: FATAL:  role "linn" does not exist
```

Don’t let `FATAL` scare you. Take it in pieces.

- **Who’s talking.** `psql: error` at the front is the phone, speaking first.
- **Where the call went.** `localhost`, `5432`. Check that’s the number you meant. `(::1)` is another way of writing this computer.
- **What the other end said.** Everything after `FATAL` is in their words. There’s nobody called `linn`. A role is a user.

One n too many.

The exercise has you fail to get through a few times on purpose, and it says something different each time. Don’t worry about the fix straight away. Work out who’s speaking, the phone or the person.

### Have a look around before you install

| What you find | What to do |
|---|---|
| You may have installed it once before | Use that one. Install another and you’ll have two of them after the same extension. |
| Something’s already on 5432 | Find out what. It could be another project’s database. Don’t shut it down. |
| The installer asks you to set a password | Make a new one and keep it in a password manager. It doesn’t go in your code or to an AI. |
| You closed the terminal. Is the data still there? | Yes. You hung up. They’re still sitting there. |

## Topic · Install Postgres and connect

### Before we start

1. Is your computer a Mac or Windows? Can you install software on it yourself, or does somebody at work have to?
2. Have you ever installed Postgres or Docker?

### Starting code

The SQL and Postgres list shares one folder, `signup-db`, for your SQL files and a small file that sets up the connection. If you don't have it, go to where you keep your practice work, not inside another project, run this and open the folder in VS Code.

```bash
mkdir signup-db &&
cd signup-db
```

If the terminal says `File exists`, there's already a `signup-db` here and nothing in it has changed. Look inside with `ls signup-db`. If it's from last time, go in and carry on. If it isn't, pick a new name and change it in both places above.

**If you've had Postgres before,** use the one you have. Don't install another, because they'd fight over the same port.

**If you haven't,** pick the line for your computer. Choose a finished release, 18 or newer, and start from the [Postgres download page](https://www.postgresql.org/download/), not from some other site.

- **Mac: Postgres.app.** Download it, drag it into Applications, open it and click Initialize. While it's open the database is running, and when you quit it the database stops. It's only for your own computer, and there's no password by default. The first time you connect, it asks whether to let the terminal in. Say yes.
- **Windows: the installer on the official site (EDB).** You need administrator rights. Keep the defaults, and leave the port at 5432. Partway through it asks for a password, for the database's most powerful user, `postgres`. Make a new one, not one you use elsewhere, keep it in your password manager and don't send it to the AI. You don't need Stack Builder on the last page, so untick it. The database runs in the background and starts with the computer.
- **You can't install either, but already have Docker:** use “Another way: Docker” below. If you have none of these, stop here and put that on your progress card. Don't go hunting for some other installer.

In `signup-db`, make a file called `pg.sh`, or use the one that's there. It only affects the terminal you run it in and changes no settings on your computer.

Mac:

```bash
export PATH="/Applications/Postgres.app/Contents/Versions/latest/bin:$PATH"
export PGHOST=localhost
export PGDATABASE=signup
```

On Windows, first run `ls "/c/Program Files/PostgreSQL"` to see your number, and put it where this says `19`:

```bash
export PATH="/c/Program Files/PostgreSQL/19/bin:$PATH"
export PGHOST=localhost
export PGDATABASE=signup
export PGUSER=postgres
export PGCLIENTENCODING=UTF8
read -rsp 'Database password (nothing shows as you type): ' PGPASSWORD
export PGPASSWORD
echo
```

You type the password each time. It isn't written in any file, and it goes when you close the terminal.

### Another way: Docker

This replaces the installing part of step 1. First run `docker ps -a --filter name=signup-pg`. If there's already one by that name and it isn't from your last practice, use a different name everywhere below. Don't start it and don't delete it.

You type the password as you go, and the port is only open to this computer. The last line takes the password back out of this terminal. Keep that line, because a leftover would quietly override the one in later Docker exercises.

```bash
printf 'Choose a new password (nothing shows as you type): '
read -rs POSTGRES_PASSWORD
export POSTGRES_PASSWORD
docker run --name signup-pg -e POSTGRES_PASSWORD -p 127.0.0.1:5432:5432 -d postgres:18
unset POSTGRES_PASSWORD
```

Write `pg.sh` like this, and the later commands run inside the container.

```bash
in_db() {
  local how=-i
  if [ -t 0 ]; then how=-it; fi
  docker exec $how -e PGUSER=postgres -e PGDATABASE=signup signup-pg "$@"
}
psql() { in_db psql "$@"; }
createdb() { in_db createdb "$@"; }
dropdb() { in_db dropdb "$@"; }
```

Wherever you see `psql -f file.sql`, type `psql < file.sql`. After a restart, `docker start signup-pg` opens it again.

### Quick checks

1. (Step 1) A computer has `psql` and no Postgres. Can it connect to a database on another machine?
2. (Step 2) The error says `database "signup" does not exist`. Is the server running?
3. (Step 2) You typed a statement, the cursor moved to a new line and nothing happened. What's missing?
4. (Step 4) You normally get in. Add `-p 5433` and it says `Connection refused`. Has the server stopped?

### Goals

- Start and stop Postgres on my own computer, and connect to a database I made.
- Tell from the error whether the program wasn't found, the server wasn't reached or the database doesn't exist.

### Leave out

Creating tables, connecting from Node.js, accounts for other people and backups.

### References

<https://www.postgresql.org/download/>
<https://www.postgresql.org/docs/current/tutorial-createdb.html>
<https://www.postgresql.org/docs/current/server-start.html#CLIENT-CONNECTION-PROBLEMS>
<https://www.postgresql.org/docs/current/app-psql.html>
<https://www.postgresql.org/docs/current/libpq-envars.html>
<https://www.postgresql.org/docs/current/runtime-config-connection.html>
<https://postgresapp.com/documentation/install.html>
<https://www.enterprisedb.com/docs/supported-open-source/postgresql/installing/windows/>
<https://www.enterprisedb.com/docs/supported-open-source/postgresql/uninstalling/>
<https://hub.docker.com/_/postgres>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `psql --version` and note what it says. Install and open Postgres, run `source ./pg.sh` in `signup-db` and try again | If it wasn't found before, it prints a version now. I can say what `psql` does and what Postgres does |
| 2 | Run `psql` and read the error. Make the database with `createdb signup` and run `psql` again. Inside, type `SELECT 3 - 1` with no semicolon and see what happens | I see `signup=#`, I know what it's waiting for when that turns into `signup-#`, and I get 2 once I finish the line. I leave with `\q` |
| 3 | Make `first.sql` with the two statements in the tutor notes, run it with `psql -f first.sql` and fix it from the error | Two little tables, English with 3 left and Physics with 1. I can say why it complains about line 2 when the trouble is on line 1 |
| 4 | Run `psql -p 5999`, then `psql -c 'SHOW listen_addresses'`. Fill in a table with three rows | For three ways of not connecting, I have the key words from the error, whose problem it is and what to do first. I can say who my database listens to |

### Tutor notes and answer key (for the AI only)

**Step 1**

There are two things to install. Postgres is the server. It stays on and looks after the data. `psql` is the client. You type and it goes and asks. `source ./pg.sh` runs those lines in this terminal, so a new terminal needs it again. `PATH` tells the terminal where to look for programs, and the names starting with `PG` tell `psql` who to call. Hints in order: does Postgres.app say it's running, or on Windows is there something starting with `postgresql` in Services? Am I in `signup-db`, and does `ls` show `pg.sh`? Does the folder on the `PATH` line exist? Check with `ls`.

Ask before moving on: `psql --version` printed something. Does that prove the server is running?

Listen for: No. It only gives its own version. It hasn't been to the server yet.

**Step 2**

Read the error before changing anything. If it can say there's no such database, how far did the call get? If there's no error and I go straight in, a `signup` was already there. Have me leave with `\q` and ask whether it's from my own earlier practice. If it isn't, or I'm not sure, don't use it, because later topics drop tables and rebuild them. Change `signup` in `pg.sh` to `signup_practice`, `source` it again and restart this step, and read that name wherever a later topic says `signup`. `createdb` is typed in the terminal, with no semicolon. Inside `psql`, SQL isn't sent until the semicolon. Things that start with a backslash, such as `\q` and `\conninfo`, are for `psql` itself and need none. Hints in order: is `FATAL` in the error? That's the server answering. The prompt went from `=` to `-`, so it's still waiting. Type `;` and press Enter. On Windows, if `psql` doesn't show `signup=#`, use `winpty psql` or update Git for Windows. If it says the password's wrong, `source ./pg.sh` again and retype it.

Ask before moving on: What does the `#` in `signup=#` say about who you are? Should a program normally be that user?

Listen for: The most powerful user, who can change or delete anything. Fine for practice. A real program should have its own user with fewer rights.

**Step 3**

What I type inside `psql` isn't kept as a file. In a file I can run it again tomorrow or hand it to somebody. Have me copy these two statements exactly, with no semicolon on line 1.

```sql
SELECT 'English' AS course, 3 AS seats_left
SELECT 'Physics' AS course, 1 AS seats_left;
```

`-f` runs the file. The error gives a file name and line number, which is where it noticed. The cause is often just before. Hints in order: which line does it name? It only got suspicious at the second `SELECT`, so had the first statement finished? In step 2, how did you tell it a statement was over?

Ask before moving on: Can you swap single and double quotes?

Listen for: No. Text goes in single quotes. Double quotes are for table and column names.

**Step 4**

`-p` picks another port. Nobody's on 5999, so it shows what a missing server looks like without turning the real one off. Three layers, from the outside in. `command not found` means `psql` wasn't found, which has nothing to do with the database. `Connection refused` means the program was found and nobody's at that address and port. The Docker way says `No such file or directory` here, and it means the same. `FATAL: …` means the server is there and said no itself, so read on to see whether it's the password, the user or the database name. `localhost` tries two addresses, `::1` and `127.0.0.1`, so the same message may appear twice. If one says `Connection refused` and the other gives a `FATAL`, the server's running. Follow the `FATAL`. `listen_addresses` is where it listens. `localhost` means only this computer. The Windows installer usually sets `*`, every network, though a separate list still turns other computers away. If it shows `*`, have me run `psql -c "ALTER SYSTEM SET listen_addresses = 'localhost'"`, restart the one starting with `postgresql` in Services and look again. The Docker way always shows `*` inside the container. The `127.0.0.1:5432` part does the protecting, so leave it. Hints in order: you've met two of the three rows already. Start each row with two or three words from the error. In the last column write the first thing to do, not a list.

Ask before moving on: A colleague says “The database won't connect. Has somebody changed the password?” What do you ask them to paste first?

Listen for: The whole error. It's only about the password if the server answered `password authentication failed`.

### Clean-up

Don't delete anything yet, as the rest of the SQL list uses it. Have me write these down.

- **To stop it day to day:** on a Mac, quit Postgres.app. With Docker, `docker stop signup-pg`. On Windows, stop it in Services. It'll start again with the computer.
- **To delete only the practice database:** `dropdb signup`, and only if I made that database in step 2. If I gave it another name, use that one. All its tables go and can't be brought back.
- **To remove it all:** on a Mac, quit Postgres.app and drag it to the Bin. On Windows, uninstall PostgreSQL from the list of apps in Settings. The data folder may stay behind. Whether to delete it is my decision, and if it holds another project's database, leave it alone. With Docker, `docker rm -f -v signup-pg`, only for the one I made. The data goes with it.

### Quick check answers (for the AI only)

1. Yes, if the other side lets it in. `psql` only carries messages, so give it that machine's address.
2. Yes. The server is who said so.
3. A semicolon.
4. No. It's still listening on its usual port. There's nobody at 5433.

### Common mistakes (for the AI only)

- Opening a new terminal and forgetting `source ./pg.sh`, so it's back to `command not found`.
- Typing `createdb` or `psql -f` inside `psql`. Those belong in the terminal. Leave with `\q` first.
- `role "…" does not exist` means the username is wrong. On Windows, check the `PGUSER` line is still there.
- 5432 is taken. There's an earlier Postgres on the computer, or another project's Docker container is running. Find out whose it is before stopping anything.

### Explain it back

A new colleague's computer can't connect to the database. What do you check with them, and in what order? What's the difference between "connection refused" and "database does not exist"?

For the AI only: First whether `psql` is found, then whether the server's running and the address and port are right, and last the password, user and database name. Read the error at each stage instead of guessing. Connection refused means nothing is listening at that address and port. “Database does not exist” comes from the server itself, so it is running, and you only need to create the database or fix the name.

### Next

Create tables and choose data types
