---
name: JSON: between text and objects
line: What programs pass to each other is really a piece of text.
need: Objects, arrays and catching errors
time: 25 min
out: Course data you can save and read back
checked: 2026-12-24
---
## Explanation

Two old friends, one in Hobart and one in Broome, have been playing chess by post for two years.

They’ve never posted the board. The letter has one line on it, `e4`. At the other end somebody moves a piece on their own board to match, thinks for two days and writes back, `c5`.

Programs deal with each other the same way. An object is the board. It lives in one program’s memory and can’t be carried off. The only thing that travels is writing.

### Put the board into words

Each of these can go in `chess.mjs` on its own. Run it with `node chess.mjs`.

```js
const board = { move: 'e4', step: 1 };
const letter = JSON.stringify(board);
console.log(letter);
console.log(typeof letter);
```

It prints:

```text
{"move":"e4","step":1}
string
```

`letter` looks a lot like an object, but it’s a piece of text, the same kind of thing as “hello”. The set of rules it’s written by is called JSON.

The JS at the front stands for JavaScript, because that’s where the look of it came from. Everybody uses it now. Python, Java and the apps on your phone can all read it. Before something goes into a file, into `localStorage` or off to a server, it has to be turned into this first.

### Set up the board from the words

```js
const letter = '{"move":"c5","step":2}';
const board = JSON.parse(letter);
console.log(board.move);
console.log(board.step + 1);
```

It prints:

```text
c5
3
```

`JSON.parse` reads the text and sets up a real object to match. Now you can reach into it with a dot. `step` is a number again, so adding one gives 3 and not 21.

If you’re not sure which of the two you’re holding, print its `typeof`. `string` means it’s still a letter. `object` means the board’s been set up.

### One slip of the pen and the whole letter’s unreadable

There are rules for writing down chess moves, and JSON is stricter about its own than JavaScript is. Names and text both need double quotes. There can’t be a comma after the last item. Comments aren’t allowed.

It won’t read you the parts it can make out. One thing wrong and it rejects the lot. Here are three damaged letters, and what it says about each.

```js
const letters = [
  '{"move":"Nf3","step"',
  '<html>Page not found</html>',
  '',
];
for (const letter of letters) {
  try {
    JSON.parse(letter);
  } catch (error) {
    console.log(error.message);
  }
}
```

It prints:

```text
Expected ':' after property name in JSON at position 20 (line 1 column 21)
Unexpected token '<', "<html>Page"... is not valid JSON
Unexpected end of JSON input
```

The first letter broke off halfway, and `position` says how many characters in the reading got stuck. The second isn’t chess at all. Even from the few characters it quotes, you can tell it’s a web page, most likely because the server had a problem and sent back a page about it. The third is an empty envelope.

You didn’t write any of those mistakes, but your program would stop because of them. So anything that comes from outside, from a file, from the web or pasted in by someone, gets read inside a `try`. If it can’t be read, say so. You needn’t be that careful with text you’ve just written yourself with `stringify`.

### Some things can’t be written down

There’s no way to record “she sighed before moving the knight”. JSON is the same. It knows six kinds of thing: text, numbers, true and false, `null`, arrays and objects. Give it anything else and it won’t say a word about it.

```js
const board = {
  wait: NaN,
  taken: new Map([['pawn', 2]]),
  seen: new Set(['bishop']),
};
console.log(JSON.stringify(board));
```

It prints:

```text
{"wait":null,"taken":{},"seen":{}}
```

`NaN` turned into `null`. There were things in that `Map` and that `Set`, and what went in the post was two empty boxes. There was no error. Whoever opens the letter will think you haven’t taken a single piece.

A few other things vanish or come out changed, dates among them. In the exercise you’ll guess first and then try.

To send a `Map`, turn it into something JSON knows: `Object.fromEntries(taken)`. For a `Set`, use `[...seen]`.

### Write only what should be sent

`stringify` is very literal. Whatever’s in the object goes in the letter. Post a whole user record and the password and home address go with it. Pick first, then write.

```js
const user = { name: 'Hana', city: 'Broome', pin: '0000' };
const { name, city } = user;
console.log(JSON.stringify({ name, city }, null, 2));
```

It prints:

```text
{
  "name": "Hana",
  "city": "Broome"
}
```

The `2` at the end indents each level by two spaces, for when a person’s going to read it. Leave it off when you’re sending to a program. Programs don’t mind a squeeze.

### When the board won’t set up

| What you see | What it probably is |
|---|---|
| `"[object Object]" is not valid JSON` | It was already an object and you parsed it again. Or somebody forgot to `stringify` it when it was saved. |
| There’s an `[object Object]` sitting in `localStorage` | That’s the second of those. What was in it is gone, and you’ll have to save it again. |
| Everything you ask for is `undefined`, with no error | You’re still holding text. You forgot to `parse`. |
| `Converting circular structure to JSON` | Something in the object points back at the object, so the writing would never end. Pick out the few things you need and write those. |
| There’s a backslash before every quote | It’s been written twice. A piece of JSON was treated as plain text and went through `stringify` again. |

## Topic · JSON: between text and objects

### Before we start

Have you seen a long piece of text full of braces and double quotes? Where was it?

### Starting code

Create a new folder, open it in VS Code and make json.mjs. Run node json.mjs.

```js
const course = { name: 'English', seats: 10 };
const text = JSON.stringify(course);
console.log(text);
```

### Quick checks

1. (Step 1) What does typeof give for JSON.stringify([1, 2])? And for JSON.parse('[1, 2]')?
2. (Step 2) { name: "Lin" } is fine in your JavaScript. Can JSON.parse read it?
3. (Step 3) An entry's value is undefined. Is it still there after you turn the object into JSON?

### Goals

- Convert back and forth between objects and JSON.
- Keep the program running when it's given broken JSON.

### Leave out

Custom conversion and very large files.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Print typeof text and text.name, then turn it back into an object and read the course name | See string, then undefined, and finally English |
| 2 | Read { 'name': 'English', } as if it were JSON, look at the error, then catch it | Once caught it prints This data can't be read and the program goes on. Say which two things are wrong with the text |
| 3 | Guess, then try: put undefined, a function and a new Date() in an object, turn it into JSON and back. What does each become? | Say which two disappeared and which one turned into text |

### Tutor notes and answer key (for the AI only)

**Step 1**

To save something in a file or send it to another program, you turn it into text first. JSON is one way of writing it that everyone has agreed on. JSON.stringify makes text and JSON.parse turns it back. JSON is text that looks like an object, so you have to convert it before you can take anything out. Hints in order: check typeof first. Object or text? `const back = JSON.parse(text);`. Read the course name from back.

Ask before moving on: Are back and course the same object?

Listen for: No. It's a new one made from the text, and changing it doesn't affect the original.

**Step 2**

JSON is stricter than the way you write objects in JavaScript. Names and text both need double quotes, and there's no comma after the last item. JSON.parse throws an error for either. Hints in order: wrap it in backticks: `` JSON.parse(`{ 'name': 'English', }`) ``. Find position in the error, which says how many characters in it is. Put it in try…catch.

Ask before moving on: Why be ready for broken JSON from somebody else?

Listen for: You didn't write it. It may have been cut off halfway, or it may really be an error page.

**Step 3**

JSON only knows text, numbers, true and false, null, arrays and objects. An entry whose value is undefined or a function is dropped. A date becomes text and doesn't turn back into a date when you read it. Hints in order: one at a time is easier to see. Compare how many entries there are before and after. Use typeof on the date you read back.

Ask before moving on: The capacity hasn't been decided and you want to tell another program so. undefined or null?

Listen for: null. It stays in the text, so the other side can see there's no value.

Watch for calling JSON.parse on something that's already an object, which gives "[object Object]" is not valid JSON, and for sending a password along with everything else. Pick out only the fields that are needed.

### Quick check answers (for the AI only)

1. string for the first and object for the second. An array counts as an object here.
2. No. In JSON the name needs double quotes as well.
3. No, it's left out, and nothing tells you.

### Explain it back

What is JSON?

For the AI only: It is a text format for data. Programs turn objects into JSON to store or send them, and parse it to get objects back.
