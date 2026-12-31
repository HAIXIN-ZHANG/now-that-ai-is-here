---
name: Strings and template literals
line: Turn a course name and a number into a sentence a person can read.
need: Variables
time: 25 min
out: A message that reads properly, and a check that spots an empty name
checked: 2026-12-24
---
## Explanation

Every so often an email arrives that begins “Dear ${name}, how are you?”

Nobody meant to call you that. They had a letter ready with a gap where your name goes, and a program was supposed to fill the gap before it went out. It forgot. You don’t usually notice that these messages are assembled from parts. It takes a bad one to show you the join.

### Some words with a quote at each end

A piece of text in a program is called a string. A name is a string, a date can be a string, and the whole letter could be one. Put quotes at both ends.

```js
const who = 'Priya';
console.log(who);
console.log('who');
```

It prints:

```text
Priya
who
```

`who` turns up three times in three lines. The last one is wearing quotes, and that changes everything. Without quotes it’s a name, so the program goes to see what’s kept under it. With quotes it’s three letters, w, h and o, served exactly as they are. The quotes don’t get printed. Their job is to say that the text runs from here to here.

Single or double quotes both work, as long as the two ends match. If the words contain an apostrophe, use double quotes outside, as in `"who's next"`. In single quotes the string would end right after `who`.

To follow along, make a file called `try.mjs`, put the example in and run `node try.mjs`. Each example below runs on its own. Clear out the old one before you paste the next. Leave both in and `who` gets declared twice with `const`, which the program won’t accept.

### Plus signs work, if you don’t mind squinting

The name and the date live in separate variables, and a person needs to see one whole sentence. The old way is to join it up with plus signs.

```js
const who = 'Priya';
const day = 'Sunday';
const time = '10:00';
console.log('See you ' + day + ' at ' + time + ', ' + who + '.');
```

It prints:

```text
See you Sunday at 10:00, Priya.
```

That’s right, but you have to count quotes to see which bits are words and which are variables. The spaces either side of `at` were put there by hand. Take them out and you get `Sundayat10:00`. Make the sentence a little longer and moving one comma feels like unpicking a hem.

The plus sign also has a habit. It adds and it joins, and when either side is text, it joins. There were 3 places left and one more has just opened up. You’d like to say there are 4.

```js
const seats = 3;
console.log('Only ' + seats + 1 + ' left');
```

It prints:

```text
Only 31 left
```

It works from left to right. First it joins “Only ” and 3, and now it’s holding a piece of text. When it gets to the 1, all it can do is keep joining. No error, nobody hurt. Just twenty-seven places out of thin air.

### Write the whole sentence, then fill the gaps

In 2015 the JavaScript standard gained another way to write this, the template literal. Here’s the same sentence.

```js
const who = 'Priya';
const day = 'Sunday';
const time = '10:00';
console.log(`See you ${day} at ${time}, ${who}.`);
```

What it prints is identical. Only the last line has changed, and there are three things in it.

- **The backticks at each end**, `` ` ``. They aren’t single quotes. They tell the program that this text may have gaps to fill.
- **Each `${ }` is a gap.** When the program gets there it looks up what `day` holds, puts it in and carries on.
- **Everything else is text.** Spaces, commas and “See you” come out the way you wrote them.

It can run over a line as well. In single quotes you’d need a `\n` in the middle for a new line. In backticks you press Enter.

```js
const who = 'Priya';
const day = 'Sunday';
const time = '10:00';
console.log(`${who},
${day} at ${time}. Bring a pencil.`);
```

It prints:

```text
Priya,
Sunday at 10:00. Bring a pencil.
```

### Tidy up what other people type

What goes in the gap has often been typed by somebody else. One person copies their name out of a chat window and brings a few spaces along. Another hasn’t decided, leans on the space bar and presses Enrol. Both boxes look filled in.

```js
const typed = '  Theo Park ';
const clean = typed.trim();
console.log(`[${typed}]`);
console.log(`[${clean}]`);
```

It prints:

```text
[  Theo Park ]
[Theo Park]
```

`trim()` takes the spaces off both ends and leaves the one in the middle alone. It doesn’t alter the original. It hands you a new piece of text, so give that a variable to live in. Otherwise you’ve tidied up and thrown the result away.

For the person who only pressed the space bar, there’s nothing left after tidying. Only now can you tell that they never filled it in. So tidy first, then check whether it’s empty.

`trim()` has no opinion about capitals. Whether `Lin` and `lin` count as the same is something the program won’t decide for you. Somebody has to set the rule first. For passwords it matters, and one wrong capital is a different key. If you’ve agreed that an enrolment code ignores capitals, make both sides lower case before comparing.

```js
const typed = ' maths-07 ';
const code = 'MATHS-07';
console.log(typed.trim() === code);
console.log(typed.trim().toLowerCase() === code.toLowerCase());
console.log('Coding, Sunday at two'.includes('Coding'));
```

It prints:

```text
false
true
true
```

The first line only took the spaces off, so the capitals still disagree. The second puts both sides through `toLowerCase()` and they match. The third asks something else. Is the word “Coding” anywhere in this text?

### What a bad join looks like

| On the screen | What it probably is |
|---|---|
| `${who}, see you Sunday` | The ends are single quotes. There’s no error, because to the program it’s an ordinary piece of text. |
| `undefined, see you Sunday` | The gap was filled, but nothing has been put in that variable yet. |
| `ReferenceError: woh is not defined` | The name in the gap is misspelt. The program went looking for `woh` and there’s no such person. |
| `SyntaxError: Invalid or unexpected token` | A quote is missing. The program can’t tell where the text ends, so it doesn’t run a single line. |
| `SyntaxError: Identifier 'who' has already been declared` | Two examples are sitting in the same file and `who` has been declared twice. Delete the older one. |

### An enrolment site is full of gaps

Somebody presses Enrol, and a sentence should appear that knows their name and which day they’re coming. You can’t write it in advance, because you don’t know who’s next. The one that says sorry, it’s full, has the same problem.

Logs on a server are often put together this way too. What time it was, who it was, what they did. Later on, so are the prompts you send to an AI. There’s fixed text at both ends and a gap in the middle for what the user has just typed.

As for “Dear ${name}”, whatever sent it may not have been written in JavaScript, but it’s the same kind of slip. Next time you get one, you can wonder on their behalf. Wrong quotes, or did nobody come to fill the gap?

## Topic · Strings and template literals

### Before we start

Have you ever joined up a sentence with plus signs?

### Starting code

Create a new folder, open it in VS Code and make words.mjs. Run node words.mjs.

```js
const name = 'English';
const left = 3;
console.log(name + ' has ' + left + ' places left');
```

### Quick checks

1. (Step 1) Rewrite 'Week ' + n + ' of term' as a template literal.
2. (Step 2) Write const a = ' Lin '; then a.trim(); and print a.length. What do you get, and why?
3. (Step 3) The title is 'english for beginners'. Does title.includes('English') find it?

### Goals

- Build a sentence with a template literal.
- Tidy up what a user typed and recognise when it's empty.

### Leave out

Regular expressions and sorting in several languages.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Rewrite the sentence as a template literal | Print English has 3 places left. Change left and the sentence follows |
| 2 | The user typed '  Lin '. Take the spaces off both ends, then count its characters | Print 3, with the original variable unchanged |
| 3 | On your own: does 'Saturday English' contain "English"? If email addresses ignore capitals, are 'Lin@a.com' and 'lin@A.com' the same? | Print true and true |

### Tutor notes and answer key (for the AI only)

**Step 1**

A template literal is wrapped in backticks, and `${}` marks where a value goes. Hints in order: the backtick is at the top left of many keyboards and isn't a single quote. Put `${name}` where the course name belongs. If `${left}` prints exactly as written, the quotes are wrong. For the first quick check, the answer is `` `Week ${n} of term` ``, with backticks at both ends.

Ask before moving on: Can you write left - 1 inside `${}`?

Listen for: Yes. Anything that works out to a value can go there.

**Step 2**

String methods give back a new string and leave the original alone. trim() returns the tidy version, so it has to be kept in a variable or the work is lost. That's why the second quick check gives 5. Hints in order: `const input = '  Lin ';`, `const clean = input.trim();`, and clean.length with no brackets after it. Writing clean.length() gives "is not a function".

Ask before moving on: Write a check that can tell a name from no name. Run it with three spaces and with '  Lin ' and paste both results.

Listen for: Judge by the output they paste. Trim, keep the result, then compare its length with 0. Three spaces must count as empty and Lin as filled in. A check without trim() would accept the three spaces.

**Step 3**

State the task and have them look for the method names on the official page first. Agree on the rule, then compare. Here the rule says email addresses ignore capitals, so both sides become lower case. Never compare passwords that way. Hints in order: includes finds one piece of text inside another. toLowerCase() makes everything lower case. Convert both sides, then compare with ===.

Ask before moving on: After comparing in lower case, which version of the address would you show the user?

Listen for: The one they typed. toLowerCase() returned new strings for the comparison and the original is still there.

### Quick check answers (for the AI only)

1. `Week ${n} of term`, with a backtick at each end.
2. 5. trim() hands back a new piece of text, and nobody kept it. a still has both its spaces.
3. No, it gives false, because capitals count. Put both into lower case first.

### Explain it back

How do you check that a name is not empty?

For the AI only: I trim it first, then check that its length is greater than zero.
