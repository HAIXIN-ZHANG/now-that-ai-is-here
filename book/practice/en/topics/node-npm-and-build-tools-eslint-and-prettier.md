---
name: ESLint and Prettier
line: One cares whether it’s right. One cares whether it’s straight.
need: Writing functions, and having installed a package
time: 35 min
out: A small project that reports its own mistakes and tidies itself
checked: 2026-12-25
---
## Explanation

The certificate from the spelling competition arrives, with gold lettering and everything. Grandma’s so proud that she has it framed the same afternoon. She hangs it in the middle of the lounge room wall and checks it with a spirit level.

Two days later a visitor reads it out loud. “Congratulations, Annika.”

The child’s name is Anika.

### However straight it hangs, it’s still the wrong name

There are two jobs like that in code. One is whether it’s right, the other is whether it’s neat, and neither will do the other’s work.

- **Prettier** is the framer. Spaces, quotes, semicolons, where a line breaks, it lays them all out again to one pattern. It doesn’t read the words. A wrong name gets hung perfectly straight.
- **ESLint** is the visitor who read it out. It doesn’t care whether the frame’s level. It only looks for places that seem to be a mistake.

Mistakes first. Save this as `award.js` and run it:

```js
const winner = {
  name: 'Anika',
  score: 90,
  name: 'Annika',
};

function line(score) {
  if (score === NaN) return 'not marked yet';
  return winner.name + ' ' + score + ' points';
}

console.log(line(winner.score));
console.log(line(Number('absent')));
```

It prints:

```text
Annika 90 points
Annika NaN points
```

Not a single error. The program ran to the end. It’s just that the name on the certificate’s wrong, and somebody who didn’t turn up got NaN points.

### The visitor doesn’t run it, only reads it

Check the same file with the recommended rules that come with ESLint, and the report looks like this:

```text
award.js
  4:3  error  Duplicate key 'name'                        no-dupe-keys
  8:7  error  Use the isNaN function to compare with NaN  use-isnan

✖ 2 problems (2 errors, 0 warnings)
```

ESLint has to be installed, and you’ll do that in the exercise. For now, just learn to read it. A line goes from left to right:

- **`4:3`**: line 4, starting at the third character.
- **`error`**: how much it matters. An `error` makes the command count as failed. A `warning` is only a mention.
- **The sentence in the middle**: what’s the matter.
- **The word at the end**: which rule it is. If you don’t understand, look it up on the ESLint website. Every rule has a page showing it wrong and showing it right.

The first says there are two `name`s in the same object. JavaScript doesn’t stop you. The later one quietly covers up the earlier one.

The second is odder. `NaN` isn’t equal to anything, not even itself, so that `if` on line 8 is never true, not once.

The visitor only said there were two names fighting over one place, and not which to keep. The visitor’s never met the child.

### The framer has only one style

Now Prettier. This line is all jammed together:

```js not-run
const frame={color:"gold",nails:4}
```

It lays it out like this:

```js not-run
const frame = { color: "gold", nails: 4 };
```

The meaning hasn’t changed at all.

Why have a tool just for that? Because everybody frames things their own way. You use single quotes and your colleague uses double. You both work on the same file, back and forth, and the history is nothing but quotes, with the real change buried in there somewhere.

Give it all to one framer, let it settle the style, and that argument’s over. There isn’t much you can adjust, and that’s deliberate.

### Read it first, then have it framed

You can have either of them do the work itself:

| | Look, don’t touch | Do it |
|---|---|---|
| ESLint | `npx eslint .` | `npx eslint . --fix` |
| Prettier | `npx prettier --check .` | `npx prettier --write .` |

The right-hand column changes your files. Commit before you run it, then look over the changes. If you don’t like them, you can go back.

`--fix` doesn’t mend everything. There are things it’s willing to do and things it’ll mention and leave alone. In the exercise you’ll meet one it won’t touch. Have a guess why.

ESLint used to look after quotes and spaces as well, in the early days. With two framers on the same picture, one nudges it left and the other nudges it right. These days the layout is all left to one of them.

### When the visitor’s got it wrong

| What’s happened | What to do |
|---|---|
| It says `console` isn’t defined | It doesn’t know where the code will run. Tell it the name exists, under `globals` in the settings. |
| You followed an old tutorial and wrote `.eslintrc.json`, and it’s ignored | Recent versions look for `eslint.config.js` and its relations. Find a newer tutorial. |
| There are hundreds of lines and you don’t know where to start | Sort them by the word at the end. It’s often one thing, said hundreds of times. |
| There’s nothing at all | It didn’t see anything wrong, which doesn’t mean nothing is. If the certificate said Anita, there’d be no complaint. |

## Topic · ESLint and Prettier

### Before we start

1. Have you ever had an argument in a team about single or double quotes?

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

It needs the internet. Have me run:

```bash
mkdir lint-signup &&
cd lint-signup &&
npm init -y &&
npm pkg set type=module &&
npm install --save-dev eslint @eslint/js prettier
```

Open it in VS Code. If you have an extension that tidies the layout when you save, turn it off for this one. Create two files.

`eslint.config.js`:

```js
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  {
    files: ['**/*.js'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: { globals: { console: 'readonly' } },
  },
]);
```

`signup.js`, which is both messy and wrong. Copy it as it is:

```js
const seats = 10
let signed = [ "Lin","May" ]
let waiting = []

function signUp(name){
  if (signed.length = seats) { return "Full" }
  signed.push(name)
  return `You're in. Places left: ${seats - signd.length}`
}

console.log( signUp("Zhou") )
```

### Quick checks

1. (Step 1) What's wrong with `if (a = b)`? Is it an error when it runs?
2. (Step 2) There's a variable in the file that nobody uses. You run Prettier. Is the variable still there?
3. (Step 3) Why doesn't `--fix` simply delete a variable that nobody uses?

### Goals

- Say what each of the two tools looks after.
- Read a line of an ESLint report and fix it yourself.

### Leave out

Writing your own rules, rules for React and TypeScript, and running them automatically before a commit.

### References

<https://eslint.org/docs/latest/use/getting-started>
<https://eslint.org/docs/latest/rules/no-cond-assign>
<https://prettier.io/docs/install>
<https://prettier.io/docs/comparison>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `node signup.js`, then `npx eslint .`, and fix the reports one by one | With only two people in, it said "Full". All three reports are fixed. Now it says "You're in. Places left: 7" |
| 2 | Run `npx prettier --check .`, then `--write`, and compare before and after | You can say what kinds of things changed, and the program's result is the same |
| 3 | Add two rules to ESLint, `prefer-const` and `eqeqeq`. Read the report and let it fix what it can | `let signed` has become `const`. You can say which kind of mistake it won't fix for you |
| 4 | Write `lint` and `format` commands in `package.json`, break something on purpose, and see what `npm run lint` does | It fails when there's a mistake and passes once it's fixed. You can say which commands belong in the automatic checks |

### Tutor notes and answer key (for the AI only)

**Step 1**

Run the program first. There's no error, only a wrong answer. ESLint doesn't run the code. It reads it through and looks for suspicious writing. A line of its report has four parts: which line and character, how serious, what it says, and which rule.

If I'm stuck: `no-cond-assign`, one equals sign puts something in, it doesn't compare. `no-undef`, there's never been anything with this name, so is it spelled wrong? `no-unused-vars`, nobody uses it, so did you forget to, or should it go? The condition becomes `signed.length >= seats`.

Ask before moving on: Besides giving the wrong answer, what else did that equals sign break?

Listen for: It changed the length of the list to 10, so eight empty places appeared out of nowhere.

**Step 2**

Prettier doesn't care about right or wrong. It lays the code out again to one pattern. The split is that ESLint catches mistakes and Prettier does layout. The tool decides the style and people needn't argue.

If I'm stuck: `--check` first, which only looks. Then `--write`. What happened to the quotes, the spaces, the semicolons and the line breaks?

Ask before moving on: Why fix the ESLint reports before doing the layout this time?

Listen for: Prettier would add another pair of brackets round `if (a = b)` and make it `if ((a = b))`. ESLint then takes it that you meant it, and stops reporting it.

For single quotes, create `.prettierrc` containing `{ "singleQuote": true }`. The fewer settings the better.

**Step 3**

The recommended set only catches what's very likely wrong. A team can add what it wants. Under `extends`, add the line `rules: { 'prefer-const': 'error', eqeqeq: 'error' },`. `prefer-const` wants `const` for anything that isn't given a new value, and `eqeqeq` wants three equals signs.

Only `prefer-const` reports something at this point, and that's normal, because the program has no double equals sign. To see `eqeqeq` report, add `console.log(seats == 10);` by itself as the last line, look, and delete it. Leave the line that decides whether it's full alone.

If I'm stuck: run it once without `--fix`. Then run `npx eslint . --fix`. Where did the file change?

Ask before moving on: Why won't it fix a misspelled name for you?

Listen for: It doesn't know which name you meant. Anything that would change the meaning, it leaves to a person.

**Step 4**

If you're going to use it every day, make it a command with a name. `"lint": "eslint ."`, `"format": "prettier --write ."`. Automatic checks don't change files, so there use `eslint .` and `prettier --check .`.

If I'm stuck: put both in `scripts`. Misspell a name and run `npm run lint`. Does it say at the end that it failed?

Ask before moving on: There's one place you're sure is right and it still reports it. What do you do?

Listen for: Think first whether it has a point. If it really is an exception, turn it off for that one line and write why. Don't turn off the whole rule.

**Watch for**

Copying a `.eslintrc.json` from the internet. Recent ESLint only looks for `eslint.config.js` and its relations. Having ESLint look after quotes and spaces as well and fight with Prettier. Leave layout to one of them. Taking over an old project and laying out every file again on day one. The change is too big to read, so commit it by itself.

### Quick check answers (for the AI only)

1. It puts `b` into `a` and doesn't compare them. There's no error. It just quietly goes the wrong way.
2. Yes, neatly laid out, and Prettier won't mention it. It only looks after the layout. ESLint is the one that says so.
3. Because you may have meant to use it, or spelt it differently further down. `--fix` only makes changes that don't alter the meaning, and leaves the rest to you.

### Explain it back

1. Code an AI writes is already neat. Do you still need these two?
2. What's the difference between ESLint and Prettier?

For the AI only: Yes. Neat isn't the same as right, and it leaves misspellings and unused things behind too. The tools check every time, and keep what several people and the AI write looking the same. ESLint finds likely mistakes in the code. Prettier only reformats it, so the team doesn't argue about style.

### Next

Go to the next group, React, and write your first component.
