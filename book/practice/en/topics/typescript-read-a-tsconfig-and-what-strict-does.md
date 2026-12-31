---
name: Read a tsconfig, and what strict does
line: Same code, one setting changed, and it hasn’t a word to say.
need: Reading type errors, and knowing that undefined can crash a program
time: 35 min
out: A tsconfig in which you can explain every line
where: ts-signup
checked: 2026-12-25
---
## Explanation

You can buy a little gadget for a few dollars that looks like the metal end of a seat belt, with no belt on it.

Click it into the buckle and the car stops beeping.

### Quiet, and buckled up

Go into `ts-notes`, the folder from the start of “Why types, and how to run them”, and make a separate room inside it:

```text
$ mkdir belt && cd belt
```

Create `belt.ts`:

```ts
function fasten(seat: string) {
  return seat.trim() + ', buckled up';
}

const seats = ['front', 'back left'];
const back = seats.find(seat => seat === 'back middle');
console.log(fasten(back));
```

And create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": false,
    "noEmit": true
  },
  "include": ["*.ts"]
}
```

With this file here you needn’t write anything after `npx tsc`. It goes and reads the file itself.

```text
$ npx tsc
$ node belt.ts
TypeError: Cannot read properties of undefined (reading 'trim')
```

This car has no middle seat in the back. `find` can’t find it and gives you `undefined`, and one touch knocks the program over. The inspector sits there in perfect silence, because line 3 of `tsconfig.json` says `"strict": false`.

Change `false` to `true`:

```text
$ npx tsc
belt.ts:7:20 - error TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
  Type 'undefined' is not assignable to type 'string'.
```

You haven’t touched the code. The trouble was there a minute ago as well. Somebody had clicked in the gadget.

### strict is a row of switches

`strict` is a master switch with a whole row of checks behind it. These are the two you’ll hear from most:

- **`strictNullChecks`**: if something might not be there, ask before you use it. That was the one talking just now.
- **`noImplicitAny`**: if a parameter has no type and it can’t work one out, it wants to be told.

You can leave the master on and turn off one by itself, on a line underneath, such as `"noImplicitAny": false`. Old projects often get switched on like that, one check at a time. This sort gets fixed now, that sort next month.

Since TypeScript 6.0, `strict` is on even if you don’t write it. Before that it was the other way round. So if you come across a config that doesn’t mention it, see which version you’ve got with `npx tsc -v` before you decide anything.

Being on doesn’t make you safe from everything, either. There are places where you’re plainly about to trip and it just won’t say. That takes another line. You’ll run into one in the exercise.

### A strange config: look for four things

You open someone else’s `tsconfig.json`. There are thirty or forty lines and you’ve never seen half of them. Don’t read it from the top. For all its length it only talks about four things:

1. **Which files to check.** `include`, and also `exclude`.
2. **How strictly.** `strict`, and the ones near it that start with `no…`.
3. **Where the code will run.** `target` is how new the syntax can be. `module` is how files find each other. `lib` and `types` say what’s already available there. `document`, for example, only exists on a web page.
4. **Whether to produce `.js`.** `noEmit` means look but don’t write. Without it there’s often an `outDir`, saying which folder to write to.

Look up the rest when you meet it:

| It says | It means |
|---|---|
| `"jsx": "react-jsx"` | There’s React here. Turn the angle brackets into JavaScript the way React does. |
| `"skipLibCheck": true` | Don’t check the type files that came with installed packages. It saves time and lots of projects turn it on. |
| `"paths": { "@/*": … }` | A folder has a nickname. Only the inspector knows about it. The bundler has to be told separately. |
| `"extends": "…"` | Start with that file, then see what’s changed here. A setting you can’t find is probably over there. |

[There’s an official page](https://www.typescriptlang.org/tsconfig/) with the name and default of every one. Search it by name.

### What rubs out and what doesn’t

The config in the exercise has one more line with a very long name, `erasableSyntaxOnly`. It means only write what can be rubbed out.

Node.js can run `.ts` directly because it rubs the types out and leaves blank space. Take the end off `seat: string` and what’s left is still a whole piece of JavaScript. But TypeScript has a few older forms that don’t only add a note. They have to turn into code of their own. Rub them out and whoever comes looking for that code finds nothing.

The one you’ll meet most is `enum`. With this line on, the inspector stops you as you write it, and you don’t have to find out by running it. What one looks like, and what you’re told, can wait for the exercise.

### You changed it and nothing happened

The setting’s saved and the editor still shows the old red lines. Now and then it’s half a beat behind. Go by what `npx tsc` says. In VS Code press Command + Shift + P (Ctrl + Shift + P on Windows), find Restart TS Server and have it read everything again.

Here’s another odd one. You run `npx tsc belt.ts`, naming the file, and it grumbles that there’s a `tsconfig.json` here but it won’t be reading it. You can name files or use the config, not both. In a folder that has a config, just type `npx tsc`.

## Topic · Read a tsconfig, and what strict does

### Before we start

1. Have you opened a `tsconfig.json` in another project? Which line made the least sense?

### Starting code

This group shares one folder, `ts-signup`. If you've done the first topic, go into it and carry on. If not, run this:

```bash
mkdir ts-signup &&
cd ts-signup &&
npm init -y &&
npm pkg set type=module &&
npm install --save-dev typescript
```

Open it in VS Code and create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "erasableSyntaxOnly": true,
    "types": []
  },
  "include": ["*.ts"]
}
```

Two commands: `node filename` really runs a file, and `npx tsc` only checks types. `npx tsc` checks every `.ts` in the folder, so ignore errors from other files for now.

Create `strict.ts`:

```ts
function greet(name) {
  return 'Hello, ' + name.trim();
}

const names = ['Lin', 'Zhou'];
const found = names.find(name => name === 'May');
console.log(greet(found));
```

### Quick checks

1. (Step 1) You run `npx tsc`, and now there's a `.js` beside every `.ts`. Which line isn't in the config?
2. (Step 2) `strict` is off. Nobody objects to `function add(a, b)`, or to using something that `find` may not have found. Which two checks are missing?
3. (Step 3) With `strict` on, does it warn you that `names[5]` might not be there?

### Goals

- Open a tsconfig you've never seen and explain the lines that matter most.
- Say what turning off `strict` costs you.

### Leave out

Several tsconfigs linked together, path aliases, and compiling for old browsers.

### References

<https://www.typescriptlang.org/docs/handbook/tsconfig-json.html>
<https://www.typescriptlang.org/tsconfig/>
<https://nodejs.org/api/typescript.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write one plain sentence for every setting in `tsconfig.json`. Look up the ones you don't know on the official page | All seven have one, and you can say which sets how strictly and which sets which files |
| 2 | Change `strict` to `false` and run both commands. Change it back to `true` and fix everything it reports | With it off nothing is reported and the program still crashes. With it on you see two kinds of error, one after the other. After the fixes it prints "nobody by that name" |
| 3 | Add `console.log(names[5].trim());` at the end and look at both commands. Then add a setting that gets it reported | You've seen it crash with nothing reported. With `noUncheckedIndexedAccess` it's reported, and you've fixed it |
| 4 | Create `enum.ts`, write `enum Status { Paid, Waiting }` and print one. See what each command says, then delete the file | Both commands object. You can say which setting is there to tell you in advance |

### Tutor notes and answer key (for the AI only)

**Step 1**

`tsconfig.json` is a note to the inspector: which files, how strictly, and where the code will run. Three come first. `include` is which files, `strict` is how strictly, and `noEmit` is check only and don't produce `.js`.

The others: `target` is how new the syntax can be. `module` finds other files by Node.js's rules. `erasableSyntaxOnly` allows only syntax that still runs with the types taken out. `types` is which environments' types to bring in, and empty means none.

If I'm stuck: `//` comments are allowed in this file, so write them at the ends of the lines. Search the official page by name. Put a question mark where I can't say, because later steps come back to it.

Ask before moving on: Why do projects made with tools like Vite often have `noEmit` too?

Listen for: Producing the files for the page is the tool's job. TypeScript is only asked to check.

**Step 2**

`strict` is the master switch for a group of checks. The two most useful: a parameter with no type has to be given one (`noImplicitAny`), and a value that may not be there has to be dealt with first (`strictNullChecks`).

If I'm stuck: with it off, run `npx tsc` and then `node strict.ts`. With it on, fix the first error and run again, or you won't see the second. If nobody was found, say so before the call.

Ask before moving on: A colleague says "strict is annoying, turn it off." What do you say?

Listen for: The problems don't go away because nobody's looking. They turn into crashes for users. An old project can turn the checks on one at a time.

In recent TypeScript `strict` is on even when it isn't written. Writing it saves the reader guessing. In older versions, leaving it out means off.

**Step 3**

`strict` doesn't check everything. When you take something from an array by position, it assumes it's there. Only with `noUncheckedIndexedAccess` on does it say it may not be. That isn't part of `strict` and has to be written separately.

If I'm stuck: how many are in `names`? The setting goes under `strict`, set to `true`, and mind the comma on the line before. Fix it with `?.` and `??`.

Ask before moving on: Why isn't it on by default?

Listen for: It isn't part of the official set. With it on, you'd write extra checks in many places where the item is plainly there. Each project decides whether it's worth it.

**Step 4**

A few forms don't run once the types are taken out, and `enum` is the most common. When Node.js runs `.ts` directly it only rubs the types out. An `enum` needs code produced for it, so it can't run. `erasableSyntaxOnly` has the inspector tell you first.

If I'm stuck: run `npx tsc` first and read the sentence. Then run `node enum.ts`. Use a few fixed words in its place: `type Status = 'paid' | 'waiting'`.

Ask before moving on: An old project has lots of `enum`s. Are they broken?

Listen for: No. That project has a bundling or compiling step that produces the code they need. They just can't be handed straight to Node.js.

**Watch for**

Copying a fifty-line config from the internet without being able to explain a line of it. Changing the tsconfig while the editor still reports the old errors. Restart the TypeScript server in VS Code, or go by `npx tsc`. Covering errors up line by line with `// @ts-ignore`.

### Quick check answers (for the AI only)

1. `"noEmit": true`. It means only check, and don't write any files.
2. `noImplicitAny` for the parameters without a type, and `strictNullChecks` for what might not be there.
3. No. That takes a line of its own, `noUncheckedIndexedAccess`.

### Explain it back

1. You take over an old project with `strict` off. How would you turn it on?
2. What does strict mode do in TypeScript?

For the AI only: See how many errors turning it on would give, then start with one setting and one batch of files and merge as you go. Don't change it all at once. It turns on a group of checks. The two you notice most are no implicit any, and having to handle null and undefined.

### Next

Make sense of a very long type error
