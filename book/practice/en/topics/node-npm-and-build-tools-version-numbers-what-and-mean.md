---
name: Version numbers: what ^ and ~ mean
line: You wrote 5.0.9, and what got installed is 5.1 something.
need: Having installed a package and looked at package.json
time: 25 min
out: A table of version ranges you’ve checked yourself
checked: 2026-12-25
---
## Explanation

The email says this semester uses *Structural Mechanics*, third edition.

There are three in the second-hand bookshop. The first printing of the third edition, the seventh printing of the third edition, and a fourth edition with the shiniest cover of the lot, for five dollars.

Either of the first two will do. The later printing even has a few typos fewer. The fourth edition was laid out again from scratch, so when the lecturer says turn to page 88, you’ll be looking at the references.

### Three numbers, three kinds of change

Packages are numbered the same way, and the numbers matter less as you go from left to right. Take `3.2.1`:

| Which one | When it goes up | In book terms |
|---|---|---|
| 3 | Some old ways of using it no longer work | A new edition, all the page numbers have moved |
| 2 | Something was added, and what was there still works | There’s an extra appendix at the back |
| 1 | Only mistakes were fixed | Reprinted, with a few typos gone |

When one goes up, the ones after it start again from zero. Add an appendix to `3.2.1` and you get `3.3.0`, not `3.3.1`.

The system is called semantic versioning, or semver. It’s a promise made by the author, not something a computer has measured. If a slip at the printer’s turns a right word into a wrong one, the bookshop won’t know either. So whenever you change copies, even for a reprint, have a flick through before you use it.

### 1.10 is newer than 1.9

Each of the three numbers counts by itself, and the dots aren’t decimal points. `1.10.0` is the tenth time something was added, so it comes after `1.9.0`.

Sort them as ordinary text and they’ll come out wrong. Save this as `shelf.mjs` and run it:

```js
const books = ['1.10.0', '1.9.0', '1.2.0'];
console.log([...books].sort());

const byNumber = new Intl.Collator('en', {
  numeric: true,
});
console.log(books.sort(byNumber.compare));
```

It prints:

```text
[ '1.10.0', '1.2.0', '1.9.0' ]
[ '1.2.0', '1.9.0', '1.10.0' ]
```

The first line is in dictionary order. It compares one character at a time, `1` comes before `2`, and so the tenth goes right to the front. For the second line it was told to treat numbers as numbers, and that’s correct.

### The reading list leaves some room

The lecturer’s list says “third edition”. It doesn’t say “third edition, seventh printing”. If it did, and that happened to be the one printing the shop didn’t have, nobody in the year could buy the book.

Versions in `package.json` often leave some room too, with a small mark in front:

- **`3.2.1`**, with nothing: this one and no other.
- **`~3.2.1`**, a tilde: leave the first two numbers alone. Any reprint is fine.
- **`^3.2.1`**, a caret: leave the first number alone. An extra appendix is fine too.

One thing is the same for all three. They never go backwards. `3.2.0` is older, and none of them will take it.

On the shelf at the moment are `3.1.9`, `3.2.0`, `3.2.1`, `3.2.7`, `3.3.0`, `3.9.4` and `4.0.0`. The list says `^3.2.1`, so these four will do:

```text
3.2.1
3.2.7
3.3.0
3.9.4
```

The shop usually gives you the newest of those, `3.9.4`. You wrote 3.2.1 and came home with 3.9.4, and nobody’s made a mistake.

Change it to `~3.2.1`. Which are left? Get a pencil and circle them.

### Still a draft

Some packages have 0 as the first number, such as `0.8.2`. That’s the author saying it’s still a photocopied draft and the chapters may move at any moment.

When a caret meets a draft it tightens up by itself. It isn’t game to let as much through as usual. How tight, you’ll find out in the exercise by trying it with a command.

### Before you open the fourth edition

| What you see | Think first |
|---|---|
| From `3.9.4` to `4.0.0` | Read its release notes. Which old ways have gone, and do you use any? Upgrade this one alone, then run the tests. |
| From `3.2.1` to `3.3.0` | By the agreement, everything old still works. Run the tests anyway. |
| `*` on the list | Any version will do, fourth edition included. Don’t write that. |
| You upgraded a dozen at once and something broke | You can’t tell which did it. Go back, and change one book at a time. |

## Topic · Version numbers: what ^ and ~ mean

### Before we start

1. An app on your phone goes from 3.2.1 to 3.2.2, or from 3.2.1 to 4.0.0. Which do you think is the bigger change?

### Starting code

It needs the internet but no project. Have me copy this table onto paper or into a file, and leave it empty for now:

| Written as | 1.4.1 | 1.4.2 | 1.4.9 | 1.5.0 | 2.0.0 |
|---|---|---|---|---|---|
| `1.4.2` | | | | | |
| `~1.4.2` | | | | | |
| `^1.4.2` | | | | | |

The command that checks it in Step 2 asks whether to download a small tool called `semver`. It's npm's own, so answer `y`:

```bash
npx semver -r "^1.4.2" 1.4.1 1.4.2 1.4.9 1.5.0 2.0.0
```

### Quick checks

1. (Step 1) A package goes from `2.4.1` to `2.5.0`, and your code stops working. Did the author keep the promise?
2. (Step 2) The list says `^1.4.2`, and the shelf has `1.4.9`, `1.12.0` and `2.0.0`. Which one do you get?
3. (Step 3) Will `^0.4.2` install `0.5.0`?

### Goals

- Look at a version number and guess how much work an upgrade will be.
- Say how far `^` and `~` will let you go.

### Leave out

The lock file, which is the next topic. Choosing version numbers for your own package.

### References

<https://semver.org/>
<https://docs.npmjs.com/about-semantic-versioning>
<https://semver.npmjs.com/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Decide which number changes for each of three updates: one mistake fixed, one new feature you can ignore, one function renamed. All start from 1.4.2 | You've written 1.4.3, 1.5.0 and 2.0.0, with a one-sentence reason for each |
| 2 | Fill in the table from what you understand, with a tick where it can be installed. Then check it row by row with the command | All three rows are checked, and you can say what was wrong with any box you missed |
| 3 | Guess whether `^0.4.2` lets 0.4.9 and 0.5.0 through, then check. Then run `npm view "nanoid@^5.0.0" version` and look at the last line | You can say what's different about versions starting with 0, which version `^5.0.0` would install today, and why it isn't 6 |

### Tutor notes and answer key (for the AI only)

**Step 1**

Lots of packages are numbered by the same agreement, semantic versioning (semver). The three numbers are big change, something added, mistake fixed. When the first goes up, old ways of using it may have stopped working, so read the notes first. When either of the others goes up, by the agreement old code needn't change.

If I'm stuck: do the people using it have to change their old code? If they do, it's the first number. Add one to that number, and those after it go back to zero.

Ask before moving on: The author says it only fixes one mistake. Can your program still break?

Listen for: Yes. An agreement is kept by people, and somebody may have been relying on that very mistake. So run the tests after an upgrade.

**Step 2**

What's in `package.json` is often a range, not one exact version. With nothing in front it's this version only. `~` lets only the last number move. `^` lets the last two move and not the first.

If I'm stuck: none of the rows goes backwards, so 1.4.1 is out for all of them. Does `~1.4.2` take 1.5.0? Change what's inside the quotes in the command. It prints only the ones that are let through.

Ask before moving on: Which one does `npm install` write by default?

Listen for: `^`. So the same `package.json`, installed a few months later, may get something newer.

**Step 3**

A package that starts with 0 is its author saying it hasn't settled yet. There, `^` lets only the last number move, because a change in the middle one may be a big change too.

If I'm stuck: guess, then run it. Change the versions in the command to 0.4.2, 0.4.9 and 0.5.0. `npm view` lists every version in the range and the last line is the newest.

Ask before moving on: You want to go from 5 to 6. Is `npm update` enough?

Listen for: No, it won't go outside the range you've written. Read its upgrade notes, then install 6 explicitly.

**Watch for**

Thinking 1.10.0 is smaller than 1.9.0. Compare each part as a whole number. Deciding the wider the range the better and writing `*`, which lets big changes in too. Upgrading everything as soon as there's something new. Do one at a time and run it after each, so you know which one broke it.

### Quick check answers (for the AI only)

1. No. When the middle number goes up, the old ways should still work. It happens all the same, and that's why you run the tests.
2. `1.12.0`. The first number has to stay 1, and 12 is newer than 4.
3. No. With 0 in front, only the last number may go up, so `0.4.9` would do.

### Explain it back

1. A package has gone from 5.1.2 to 6.0.0. What do you look at before upgrading?
2. What does the caret mean in `"^1.4.2"`?

For the AI only: Which old ways its release notes say have gone, then whether I use any of them, then upgrade it alone and run the tests. It allows newer minor and patch versions, up to but not including 2.0.0.

### Next

Why commit package-lock.json: npm install and npm ci
