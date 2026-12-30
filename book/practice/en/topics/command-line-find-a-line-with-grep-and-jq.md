---
name: Find one line in a lot of files: grep, pipes and jq
line: Uncle Des filled three notebooks. How much salt goes in the relish is in one of them.
need: Can get in and out of folders on the command line, and have run a file with node
time: 35 min
out: An answer with times, people and numbers in it
checked: 2026-12-31
---
## Explanation

Uncle Des doesn’t write recipes. He writes notebooks. What he made, who came about the gutters, who’s got the ladder, it all goes down in the order it happened.

This year the relish is up to Tilly. She remembers a year when nobody could eat it for the salt, and that Des changed it after that. Changed it to what? Des is on a cruise ship somewhere off Fiji.

There are three notebooks. You could turn the pages one by one and get there. What if there were three hundred?

### Only the ones with that word in

Somebody’s typed them all up and put them in a folder called `notes`:

```text
$ grep -rn relish notes
notes/2021.txt:1:relish, 5 kg tomatoes, 2 and a half spoons of salt, just right
notes/2019.txt:2:relish, 5 kg tomatoes, 3 spoons of salt, too much
notes/2019.txt:3:gave next door two jars of relish
notes/2018.txt:3:winter, made relish
```

`grep` reads one line at a time. If the word’s there, it keeps the line. If not, it moves on. `-r` means look in the folders inside as well, and `-n` means say which line it was. So every line starts with the file, then the line number, and only then what Des wrote.

It looks for letters. It doesn’t look for meaning, and the two jars for next door came along as well. To `grep`, `Relish` with a capital is another word altogether. Add `-i` and it stops being so particular.

### One after the other

Go through them once more, and keep only the ones about salt:

```text
$ grep -rn relish notes | grep salt
notes/2021.txt:1:relish, 5 kg tomatoes, 2 and a half spoons of salt, just right
notes/2019.txt:2:relish, 5 kg tomatoes, 3 spoons of salt, too much
```

There it is, in 2021. Two and a half.

The upright line in the middle’s called a pipe. What the left side prints doesn’t land on the screen. It’s handed straight to the right side, which carries on with it. The right side doesn’t need to know where it came from, and the left side doesn’t care who’s next.

The useful ones are all small, and each can do one thing. `head` shows the first few lines. `wc -l` counts how many there are. `sort` puts them in order. `uniq -c` takes lines that are the same and next to each other, makes them into one, and writes in front how many there were. It only notices the ones that are next to each other, which is why people often `sort` first and then `uniq -c`.

When a long one makes no sense, start from the left and type it a piece at a time. Every time you add a piece, look at what comes out.

### All on one line

The prices from the shop are another sort of thing. They came off the internet, they’re called JSON, and the whole lot’s squashed onto one line:

```text
$ cat prices.json
{"shop":"Corner Pantry","date":"2026-12-28","items":[{"name":"salt","price":2.5,"left":12},{"name":"mustard seeds","price":6,"left":0},{"name":"cayenne","price":4.8,"left":7}]}
```

Ask `grep` for “salt” and it finds it all right. Then it gives you the whole line, which is where you started.

JSON has compartments, so use something that understands them, and that’s `jq`. `jq . prices.json` only lays it out neatly and changes nothing. When you can see how it goes, walk in one compartment at a time:

```text
$ jq '.items[0].name' prices.json
"salt"
$ jq -r '.items[] | select(.left > 0) | .name' prices.json
salt
cayenne
```

`.items[0]` is the first one, because the counting starts at 0. `.items[]` takes out every one of them, `select` keeps those that are still in stock, and last of all we ask for the name. The upright line inside the quotes hands things on as well, but that’s a private arrangement inside `jq`. `-r` takes the quotes off both ends, so that it’s ready to hand to somebody else.

They’re out of mustard seeds, so those aren’t there.

### Nothing at all

When `grep` doesn’t find anything, it doesn’t say so. It doesn’t say anything. So when the screen’s empty, don’t be pleased yet, and don’t tell anybody there’s nothing there. Try a word that has to be in there. That tells you whether it’s really missing, or you’re in the wrong folder, or it’s spelt a bit differently.

In Des’s notebooks it’s sometimes “spoons” and sometimes “spns”.

If `jq` prints `null`, there’s nothing by that name in that place, and most likely you’ve spelt it wrong. It didn’t give you an error. It has much the same character.

In a project of your own, `git grep` and the word is less trouble. It only looks in the files Git knows about, and doesn’t dive head first into `node_modules`. You can search in VS Code, of course. But on the day something’s gone wrong, the logs are often on a computer that has nothing but a black window, and there’s no little magnifying glass in there.

## Topic · Find one line in a lot of files: grep, pipes and jq

### Before we start

1. Are you on a Mac or Windows?
2. Have you ever looked for a word in a lot of files? How did you do it?
3. Have you seen a log before?

On Windows, use Git Bash. It comes with `grep`, `sort` and `uniq`. `jq` has to be installed separately with `winget install --id jqlang.jq -e`, and then open the terminal again. Newer Macs already have `jq`. Type `jq --version` to see, and if it isn't there, `brew install jq`.

### Starting code

A sign-up website gets this message. The people and the data are made up:

```text
A parent (user u17): I was signing up for English yesterday afternoon,
just after three, and it kept saying it had failed. I clicked it quite a
few times. Am I signed up or not? Should I do it again?
```

"Yesterday" is 15 December 2026. `cd` to wherever you keep your practice folders, make a new file called `make-logs.mjs`, and save this in it exactly as it is:

```js
import { mkdirSync, writeFileSync } from 'node:fs';

const root = 'find-practice';
mkdirSync(root); // if there is already a folder by that name, it stops here and overwrites nothing
mkdirSync(root + '/logs');

const courses = ['english', 'maths', 'coding'];
const two = (n) => String(n).padStart(2, '0');
const signups = [];
const save = (who, course, at) => signups.push({ id: 's' + (signups.length + 1), who, course, at });

for (const day of [14, 15, 16]) {
  const lines = [];
  for (let i = 0; i < 60; i += 1) {
    const time = `2026-12-${day}T${two(9 + Math.floor(i / 6))}:${two((i % 6) * 9 + 2)}:${two((i * 7) % 60)}`;
    const who = 'u' + ((i * 5 + day) % 40 + 20);
    const course = courses[(i + day) % 3];
    if (i % 9 === 4) lines.push(`${time} INFO signup failed course=${course} who=${who} reason=full`);
    else if (i % 4 === 1) { lines.push(`${time} INFO signup ok course=${course} who=${who}`); save(who, course, time); }
    else lines.push(`${time} INFO GET /courses/${course} 200`);
    if (day === 15 && i === 36) {
      for (let n = 0; n < 5; n += 1) {
        const at = `2026-12-15T15:0${3 + n}:1${n}`;
        lines.push(`${at} WARN database slow ms=${4000 + n * 130}`);
        lines.push(`${at} ERROR signup failed course=english who=${n < 3 ? 'u17' : 'u1' + n} reason=timeout`);
        if (n < 2) save('u17', 'english', at);
      }
    }
  }
  writeFileSync(`${root}/logs/12-${day}.log`, lines.join('\n') + '\n');
}
writeFileSync(root + '/signups.json', JSON.stringify({ exported: '2026-12-16', signups }));
console.log('Done: cd ' + root);
```

Run `node make-logs.mjs`, then `cd find-practice`. In `logs` there are three days of logs. `signups.json` is the list of who's really signed up, squashed onto one line. Only read these files. Don't change them.

### Quick checks

1. (Step 1) In `grep -rn timeout logs`, what do `-r` and `-n` mean?
2. (Step 2) Why is there so often a `sort` in front of `uniq -c`?
3. (Step 3) When JSON is all on one line, why not use `grep` on it?

### Goals

- Find something in a folder, and say which file it's in, which line, and what happened around it.
- Join a few small commands with pipes and count how many there are of each kind.
- Use `jq` to pick the ones you want out of some JSON.

### Leave out

The finer points of regular expressions, `sed` and `awk`, and log services.

### References

<https://www.gnu.org/software/grep/manual/grep.html>
<https://www.gnu.org/software/bash/manual/html_node/Pipelines.html>
<https://jqlang.org/manual/>
<https://git-scm.com/docs/git-grep>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look for `u17` in `logs`, then see what the line before each one says | I can say from when to when, how many times it failed, and what the database was doing before that |
| 2 | Count the reasons sign-ups failed over the three days, and how many times for each | It prints two lines, `full` 21 times and `timeout` 5 times, and I can say which of them means something went wrong |
| 3 | Use `jq` to see how `signups.json` is laid out, then pick out the ones for u17 | I can see two for English, and say whether to sign up again |
| 4 | Write three sentences back to the parent, then a note to a colleague with the commands I used | The parent's has no jargon in it. The colleague's has times and numbers, and the same commands give the same result |

### Tutor notes and answer key (for the AI only)

I type my way to the answers myself. Don't read the files for me. If what I paste doesn't match what's below, look first at which folder I'm in and how I've spelt it. Build commands from left to right, one piece at a time, and look at the result after each piece.

**Step 1**

Start with the word I'm surest of, which here is the user number, `u17`. `grep -rn u17 logs`. `-B 1` brings the line before along as well, and `-C 2` brings two before and two after.

I should see three, all in `12-15.log`, at 15:03, 15:04 and 15:05, and all `reason=timeout`. Before each one is a line saying `database slow`, with more than four thousand milliseconds.

If I'm stuck: nothing printed? First `pwd`, then `ls`. Then `grep -B 1 u17 logs/12-15.log`. `ms=4000` is four seconds.

Ask before moving on: They say they clicked quite a few times, and there are three in the log. Should we say "you only clicked three times"?

Listen for: No. The log only has the ones that got to the server. If the connection dropped, we can't see those here.

**Step 2**

Looking at one person, you can't tell whether it's their problem or everybody's.

`grep -rhoE "reason=[a-z]+" logs | sort | uniq -c | sort -rn`. `-o` keeps only the letters that matched, `-h` leaves out the file name, and `-E` lets `+` mean "one or more".

I should see `21 reason=full` and `5 reason=timeout`. Being full is a normal answer. The timeouts are where something went wrong, and all five are on the 15th between 15:03 and 15:07.

If I'm stuck: type only the first piece and see what it prints. Take away the first `sort`, and the same reason can turn up on more than one line. `grep -rn timeout logs` shows when the five were.

Ask before moving on: How many people did it happen to?

Listen for: Three, u17, u13 and u14. With five lines you can count them by eye. With more, use `grep -rhoE "who=u[0-9]+"`, then `sort` and `uniq -c`.

**Step 3**

The log says "they were told it failed". The list says "whether it did". Put the two side by side.

First `jq . signups.json | head -20` to see how it's laid out, then `jq -c '.signups[] | select(.who == "u17")' signups.json`. `-c` prints each one on a line of its own.

I should see two, `s22` and `s23`, both English, at 15:03:10 and 15:04:11. The page said it had failed. It hadn't, and it had signed them up twice.

If I'm stuck: the list is in `.signups`, and `[]` takes out each one. Comparing needs two equals signs, words need double quotes, and the whole thing goes in single quotes. If it prints `null`, a name's been spelt wrong.

Ask before moving on: Should we ask them to sign up again?

Listen for: No. There are two already, and another go would most likely make a third. Ask a colleague to remove the extra one.

**Step 4**

What I found has to make sense to somebody who's never seen a log.

Tell the parent three things only. You're signed up, there's no need to do it again, and we'll take care of the extra one. Don't promise anything I haven't found out, such as when a colleague will have it mended.

The colleague's needs the time, how many times, how many people, what the cause looks like, that there's a duplicate in the list, and the commands. Keep "looks like" and "is" apart.

If I'm stuck: which sentence does the parent want most? Put it first. Is there a word like `timeout` in there? Say it in everyday words. Have I looked up the other two people?

Ask before moving on: Should we look up u13 and u14 as well?

Listen for: Yes. They haven't written in, and that doesn't mean they're fine. Pick them out with `jq` the same way. Those two really aren't signed up, and somebody has to tell them.

### Quick check answers (for the AI only)

1. Look in the folders inside as well. Print which line it is.
2. `uniq` only joins the ones next to each other. Sorting puts the same ones side by side.
3. `grep` gives you the whole line, and when it's all on one line, that's everything.

### Common mistakes (for the AI only)

- Seeing nothing printed and saying "it isn't in the log". Try a word that has to be there first.
- Running `grep -r` in a project with `node_modules` and waiting for ages. Use `git grep`, or add `--exclude-dir=node_modules`.
- Putting double quotes round what goes to `jq`, so the ones inside get muddled. Use single quotes on the outside.
- Saving the result with `>` into the file you're reading. It gets emptied first. Use another name.
- Pasting a whole real log to an AI. There are often names, emails and keys in it. Pick out the few lines you need, read them, and then paste.

### Explain it back

1. Take thirty seconds to tell a colleague how you knew they were signed up after all.
2. How would you find out how often each error happened yesterday?

For the AI only: The log has three failures, all from waiting too long for the database. Then I looked at the real list, and there are two for them already, with times that match the first two. For the second: search yesterday's log for the error lines, pull out just the reason, then sort them and count the repeats. After that, look at the lines around the unusual one.

### Next

That's the end of this group. Go back and see whether you skipped anything, or go on to Git and GitHub.
