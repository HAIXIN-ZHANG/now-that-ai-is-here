---
name: A README someone can actually follow
line: A stranger has just landed on your project. This may be the only page they read.
need: Make a commit and run Node.js
time: 30 min
out: A README you can follow from a fresh copy
where: course-signup
checked: 2026-12-24
---
## Explanation

“How do I run it?”

“Same as last time.”

A small snag. This is my first time. Give me three months and it’ll be my first time again.

### Three ways to read an eight

A friend sends you a folder with a file called `hours.js`. You’ve got Node.js installed. You run `node hours.js` in that folder and get an 8.

Open at eight? Eight hours until closing? An eight-hour shift?

Here’s the entire program. To try it, make a folder called `reading-room` inside `practice` and save this line there as `hours.js`.

```js
console.log(17 - 9);
```

It prints:

```text
8
```

That clears up the arithmetic. Whose opening hours are we looking at? While the author still remembers, put three lines in a file called `README.md` alongside the program.

- This example works out how long the community reading room is open. It opens at 9 am and closes at 5 pm.
- With Node.js installed, run `node hours.js` in the folder containing `hours.js`.
- Expect `8` for eight hours of opening time that day. The hours are fixed in the file. The program doesn’t check for public holidays.

The `.md` stands for Markdown, which does its formatting with ordinary characters. Start a line with `#` and a space for a heading, or `-` and a space for a list item. Put a backtick on each side of a command to set it apart from the sentence. Push the repository to GitHub and its front page lays `README.md` out below the list of files. People see it before they’ve clicked on anything.

### Would the author kindly leave the room?

Open a fresh terminal and put yourself in the shoes of the person who got the folder. Where do you start? When do you find out which file to open? What would convince you it worked? Every time you feel a text message coming on, “Oh, you’ll need to …”, put that sentence in the README at the point where you needed it.

It’s hard to pretend you’ve never been here before. Ask Git to make the visitor a copy instead. Say `reading-room` is already a repository and you’ve committed the README. Go up a level, make a copy called `guest` and do what the README says.

```text
$ cd ..
$ git clone -q reading-room guest
$ cd guest
$ node hours.js
```

No 8 this time. Somewhere in a screenful of red there’s this line:

```text
Error: Cannot find module '/Users/lin/practice/guest/hours.js'
```

You see `hours.js` in your own folder every day. You just never committed it. The copy only gets what’s been committed, so your visitor has walked in with a sheet of instructions and found no machine in the room. Go back to `reading-room`, commit the file and make another copy under a new name.

Notice what it took to get the result. If the reader only needs a browser, your editor doesn’t belong on the shopping list just because you spend all day in it. If a page opens with all the names you entered yesterday, look again in a fresh browser profile. You might be the only one who got the names.

When someone at an interview asks about your project, you’ve got a way in. Who needed what? Which bit did you build? What would worry you if someone started using it tomorrow? With the reading room, I’d worry about someone taking two buses to get there on a public holiday.

## Topic · A README someone can actually follow

### Before we start

Do you have a project you'd like to show someone interviewing you?

### Starting code

Keep your own course-signup project. Explain how to open index.html or give its working address. If you have no project, run this only in a new location.

```bash
mkdir git-readme &&
cd git-readme &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Course enrolment" > README.md &&
echo "console.log('Places: 20');" > seats.js &&
git add . &&
git commit -m "Start the project"
```

### Quick checks

1. (Step 1) A README starts with how the author came up with the idea. What should a stranger find before that?
2. (Step 2) A friend makes a copy, follows your README and gets Cannot find module 'express'. Which line did you leave out?

### Goals

- Write instructions someone else can follow.
- Describe my project in three honest sentences.

### Leave out

Badges and generated documentation.

### References

<https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write what the project is, how to run it, what works and what's missing | Find all four parts and check that any commands can be copied |
| 2 | Try a fresh copy with only the README to guide you | See three courses in the site or Places: 20 in the starter |
| 3 | Rewrite the first three sentences for a visitor in a hurry | Explain purpose, current behaviour and a limitation without scrolling |

### Tutor notes and answer key (for the AI only)

**Step 1**

Think of someone arriving cold. With the starter, mention Node.js and show `node seats.js`. With the website, open the page instead. Keep credentials and workplace details out.

Ask before moving on: What have you taken for granted that a visitor might not know?

Listen for: One possibility is needing Node installed. Use the actual project as evidence.

**Step 2**

Commit the README. Go up one level with `cd ..` and use `git clone git-readme git-readme-check` for the starter. Adapt both folder names for your own project and choose an unused destination. Work inside the new copy. Mark any point where you relied on memory.

Ask before moving on: What sentence did you need to add?

Listen for: A real missing instruction, or none if the check worked unaided.

**Step 3**

Say who it's for and what they can do. Give each sentence one job. Don't promise a feature just because you plan to build it.

Ask before moving on: Which claim sounds grander than it is?

Listen for: Find a plain description you can demonstrate.

### Quick check answers (for the AI only)

1. What it is, how to run it, and what they should see when it works.
2. The one that says to run npm install first. You did it months ago, and node_modules doesn't come with the copy.

### Explain it back

Tell me about this project in three sentences.

For the AI only: Explain its purpose, your own contribution and what's missing.

### Next

For the site, try branches next. On the Git checklist, look at what to do after pushing a secret.
