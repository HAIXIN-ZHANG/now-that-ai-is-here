---
name: What’s in package.json
line: Every project has one, and you open it to find dozens of lines.
need: Running commands in the terminal
time: 25 min
out: A package.json in which you can say what every line is for
checked: 2026-12-25
---
## Explanation

A dog comes trotting across the park with nobody attached to it. You crouch down and turn over the tag on its collar.

“I’m Crumpet. I can sit. Please don’t give me chocolate.”

Three lines, and you know how to get along.

### Hang one on the project

Start with an empty folder and go into it:

```text
$ cd ~
$ mkdir park && cd park
$ pwd
/Users/lin/park
```

When it ends in `park`, carry on. If it says `File exists`, choose another name and type these lines again. All the files after this go into the one you named.

The first file is called `package.json`. You can’t rename it, because it’s the only name npm looks for:

```json
{
  "name": "crumpet",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22" },
  "scripts": {
    "hello": "node hello.js",
    "sit": "node sit.js"
  }
}
```

Save the second as `hello.js`. It’s one line:

```js not-run
console.log("Woof, I'm Crumpet");
```

Don’t make `sit.js` yet.

### Who the tag is written for

- **`name`**: what it’s called. Lower case, no spaces.
- **`private`**: this one’s ours and we’re not giving it away. npm can publish a folder for the whole world to use. With this line in, a slip of the hand won’t do it.
- **`type`**: a note for Node.js. `module` means the `.js` files here are written the `import` way.
- **`engines`**: what it eats. This one wants Node.js 22 or newer.
- **`scripts`**: the commands it knows. On the left is the word you say, on the right is what it actually does.

Later there’ll be a list or two more, naming the other people’s packages this project relies on. npm adds those for you when you install them.

### Give it a command

Stand in this folder and say the word:

```text
$ npm run hello

> hello
> node hello.js

Woof, I'm Crumpet
```

The two lines with the pointy brackets are npm repeating back what it heard and what it’s about to do. Only the last line comes from the program.

If you don’t know what it can do, just say `npm run` with nothing after it:

```text
$ npm run
Scripts available in crumpet via `npm run`:
  hello
    node hello.js
  sit
    node sit.js
```

When you take over a project you’ve never seen, there’s no easier way to open the conversation. A slightly older npm says `npm run-script` in the first line and means the same.

### It didn’t move, two ways

Try something it was never taught:

```text
$ npm run roll
npm error Missing script: "roll"
```

Now try one that’s right there on the tag:

```text
$ npm run sit
Error: Cannot find module '/Users/lin/park/sit.js'
```

The second error is a good deal longer. This is the line in the middle that matters.

The first time, it had never heard the command, so look at the tag. The second time it understood and went off to do it, but `sit.js` isn’t there, so look at the files. It didn’t move either time, and you look in a different place for each.

### When the tag’s scratched

This file is JSON, which is fussier than the JavaScript you usually write. Names and text need double quotes, comments aren’t allowed, and one comma too many is too many. Change the quotes round `"crumpet"` to single ones and try:

```text
$ npm run hello
npm error code EJSONPARSE
npm error JSON.parse Invalid package.json: JSONParseError: Unexpected token "'" (0x27), ..."  "name": 'crumpet',"…
```

`EJSONPARSE` means the writing on the tag can’t be read. When it can’t, no command works at all, however correct the command is. After that it tells you where it had got to when it gave up. Put the double quotes back and it’ll say hello again.

Then there’s `Could not read package.json`, followed by `no such file or directory`. That means you’re standing in the wrong place and there’s no dog in front of you. Start with `pwd`.

## Topic · What's in package.json

### Before we start

1. Have you seen a `package.json`? Which lines do you recognise?

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

Have me make a new folder called `manifest-signup`, open it in VS Code and copy two files. There's a mistake in there. Don't fix it yet.

`package.json`:

```text
{
  "name": "manifest-signup",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22.18" },
  "scripts": {
    "start": "node index.js",
    "check": "node check.js",
  }
}
```

`index.js`:

```js
console.log('Course sign-up has started');
```

### Quick checks

1. (Step 1) There's one entry in `scripts` and you add a second one below it. Where does the comma go?
2. (Step 2) The code's in a public repository on GitHub. Does `"private": true` stop people from reading it?
3. (Step 3) Can you make up the names in `scripts` yourself?

### Goals

- Open a project you've never seen, look at this file first, and know how to run it.
- Make sense of `EJSONPARSE` and `Missing script`.

### Leave out

Installing packages and version numbers, which the next few topics cover. Publishing a package of your own.

### References

<https://docs.npmjs.com/cli/v11/configuring-npm/package-json>
<https://docs.npmjs.com/cli/v11/commands/npm-run>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `npm start`, read the error, find the place and fix it | It says "Course sign-up has started". You can say which words in the error pointed to the place |
| 2 | Write one plain sentence for each entry: who it's for, and what happens without it | All six have one. You can say which are for npm and which is for Node.js |
| 3 | Run `npm run chek` first, then `npm run check`. Say what each error means, then add the missing file | You can tell "there's no such command" from "the file the command needs isn't there". `npm run check` prints a sentence you wrote |

### Tutor notes and answer key (for the AI only)

**Step 1**

`package.json` is the project's tag. npm reads it before it does anything. It's JSON, which is stricter than JavaScript: names in double quotes, no comments, no comma after the last entry.

If I'm stuck: `EJSONPARSE` means this JSON can't be read. The error gives a line and a column. It's pointing at the closing bracket, and the mistake is at the end of the line before.

Ask before moving on: Why isn't the line it points at the same as the line you changed?

Listen for: It saw a comma and expected another entry. What came was a bracket, and only there did it know something was wrong.

**Step 2**

Guess first, then look at the official page. `name` is the name, `version` the version. `private` stops it being published to the public registry. `type` tells Node.js which kind of modules `.js` files use. `engines` is how new a Node.js it needs. `scripts` are the commands you can run.

If I'm stuck: search the official page by name. If this line were deleted, who'd be affected? `private` is a safety catch, not a secret.

Ask before moving on: With `private: true`, can people still see it on GitHub?

Listen for: Yes. It only stops `npm publish` and has nothing to do with whether the repository is public.

**Step 3**

Run it, then read. Both fail, for different reasons. `Missing script` means that name isn't on the tag, and it'll even guess what you meant to type. `Cannot find module` means the name is there but the file it runs isn't.

If I'm stuck: is there a Did you mean in the first error? Which file can't be found in the second? Create it and print any sentence.

Ask before moving on: You take over a project you've never seen. Where do you look to find out how to start it?

Listen for: `scripts`, or just run `npm run`, which lists every command. Then the README.

**Watch for**

Writing `//` comments in `package.json`. Typing `npm start` in another folder, where it says it can't find `package.json`. Start with `pwd`. Putting passwords or keys in here. It's committed along with the code.

### Quick check answers (for the AI only)

1. After the first, between the two. There's none after the last one, or it can't be read as JSON.
2. No. It only stops npm from publishing it as a package. Who can read the repository is set on GitHub.
3. Yes. A few names are what everybody expects, such as `start`, `dev`, `build` and `test`, so use those when they fit.

### Explain it back

1. You're given a front-end project you've never seen. What do you look at in the first three minutes?
2. What do you look at first in package.json?

For the AI only: `scripts` for how to run it, `engines` for which version it needs, the dependencies for what it uses. The scripts first, because they tell me how to run, test and build the project. Then the dependencies, to see what it's made of.

### Next

Installing packages: dependencies and devDependencies
