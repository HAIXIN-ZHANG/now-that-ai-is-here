---
name: Deploy automatically and go back a version
line: The new version’s live. So is the new mistake.
need: Have done “Check every push automatically”, and use git revert
time: 60 min
out: A page that goes live by itself when you push, and a way back within minutes when you get it wrong
where: ci-signup
checked: 2026-12-30
---
## Explanation

The café has a new menu. It goes up on the wall at six in the morning, in nice big letters, laminated and all.

At twenty past, the first customer looks at it for some time. “Flat white, forty-five dollars?” The owner turns round. It’s meant to be four-fifty. The dot’s gone missing.

The old menu went out with last night’s rubbish. The owner grabs a sticky note to cover the price, puts it on crooked and covers the banana bread as well. Nobody can say what banana bread costs that morning.

If the old one had still been leaning behind the door, it’s down with this, up with that, ten seconds. The dot can wait until things are quiet.

### Going live is no time for shaky hands

When you put something live by hand, you have to remember to run the tests, then build it, then copy the right folder to the right place. You do it once a month, and every time’s like the first.

Write it into a pipeline, and it does the same things in the same order every time. Merge into `main` and it goes live by itself. That part’s usually called continuous deployment. The CI from the earlier topic does the checking. This carries on and does the delivering. Together they’re CI/CD.

Take the café’s menu page. It’s split into two jobs.

```yaml
jobs:
  print:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: node --test
      - run: node print-menu.js
      - uses: actions/upload-pages-artifact@v5
        with:
          path: menu

  hang:
    needs: print
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
    steps:
      - uses: actions/deploy-pages@v5
```

`print` checks it, prints it and puts the printed copy away. `hang` puts it up on the wall. The line in the middle, `needs: print`, means that if the printing didn’t work out, the hanging doesn’t start. The tests are red, and what’s on the wall is still yesterday’s.

### Why it’s two jobs

One reason is permission. Only `hang` gets the key that lets you put things on the wall. The job that runs the tests uses a lot of packages other people wrote, and there’s no need for them to get anywhere near it.

The other is that what you checked is what you hang. Don’t check one copy and then make another just before going live. In those ten minutes some package may have brought out a new version, and what goes up is something nobody’s ever checked.

When two pushes come close together, they’ll also fight over the wall. Add a `concurrency` part so that they queue, and the one that’s being hung gets finished first. Only one can wait, though. If a third push comes along, GitHub by default cancels the one that’s waiting and lets the newest take its place. Here that’s fine, because the newest already has the earlier changes in it.

### Which one’s on the wall now?

When something’s wrong, that’s always the first question. If you’re slow to answer it, you’re slow with everything after.

There’s a small way to deal with it. When you make the page, write the ID of the commit into it, in the small print right at the bottom. The pipeline has a variable ready for you, called `GITHUB_SHA`. One look at the page and you know which commit it came from.

A green pipeline says it’s been delivered. Whether what the customers see is right, somebody has to look up and check.

### Two ways back

| How you go back | How quick | What to remember |
|---|---|---|
| Find the last good run and run all of it again | Quick, with no code to change | It’s still broken in `main`. The next time anyone pushes, the broken one goes up again |
| `git revert` the bad commit, then push | You wait for the checks once more | The code and the wall match, and the history says you went back |

In a hurry, take the first to stop the damage and then do the second. The second alone is fine too, if you can afford those few minutes.

There’s a time limit on running it again. On GitHub it’s thirty days from the first run. That was looked up in December 2026, so go by the official page.

There’s another way that looks braver. Fix it on the spot and push something new. Sometimes that really works. But what people fix in a hurry is quite often a sticky note. Go back first, then take your time.

### One thing that doesn’t go back

You can put the page and the code back to yesterday’s. You can’t do that with a database.

Say the new version removed the phone column from a table. You put the old code back, it looks for the phone number, and there’s no such column any more. So change tables a step at a time. First add the new, so that both the old code and the new can use it. A few days later, when you’re sure you won’t be going back, remove the old. One step at a time, and every step has a way back.

It’s the same with emails that have gone out and money that’s been taken. You can roll back a deployment. You can’t roll back what it did.

### Do you want one more door?

Some teams put a person in front of `hang`, who has to click to say yes. Teams that check well enough, and can go back quickly enough, don’t bother. They go live a dozen times a day.

Whether you want one depends on how long it takes to go back, and what a mistake costs. If the menu can be swapped in ten seconds, nobody needs to sign for it.

## Topic · Deploy automatically and go back a version

### Before we start

1. How do the things you've made go live now? The last time something went wrong, how long did it take to put right?
2. Have you used `git revert`?

### Starting code

Everything in this list goes in one public GitHub repository called `ci-signup`, with only made-up data in it. For a public repository, checks on GitHub's own standard machines are free. A private one gets a free allowance each month and you pay once it's used up. How much is on [GitHub's billing page](https://docs.github.com/en/billing/concepts/product-billing/github-actions). Public means anyone can see it, so no passwords, no real names and no code from work.

If you already have `ci-signup` from an earlier topic, go into it and carry on. Run `git switch main`, then `git pull`, and skip the block below. If you don't, go to where you keep your practice, not inside another project. Change the nickname and the email below first, and then run it. Both of them go public with every commit, where anyone can see them. For the nickname, use something you don't mind people seeing, such as your GitHub username, not your real name. For the email, use the private address that GitHub gives you under Emails in its settings.

```bash
mkdir ci-signup &&
cd ci-signup &&
git init -b main &&
git config user.name "your public nickname" &&
git config user.email "your private GitHub address" &&
echo "Course enrolment, for practice" > README.md &&
git add README.md &&
git commit -m "Start a practice repository"
```

Then make an empty public repository on the GitHub site, also called `ci-signup`, without ticking README. Before you push, run `git log -1 --format='%an <%ae>'` and check that the name and address are the two you just wrote. If they aren't, set them again and run `git commit --amend --reset-author --no-edit`. When they're right, push with the lines the page gives for an existing repository. Once it's pushed it's public, and it's too late to change it. Sign in through the browser, and don't send the AI a password or a token.

This one puts a public web page on GitHub Pages. On a free account that needs a public repository. If you've added a rule that checks must pass before merging, turn it off for this one, because you'll be pushing straight to `main`.

Put four files in it. If you write Python, use these as well, since the pipeline's written the same way. `package.json`. If you already have one, add the `build` part:

```json
{
  "name": "ci-signup",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test", "build": "node build.js" }
}
```

`courses.js`:

```js
export const courses = [
  { name: 'English', left: 3 },
  { name: 'Maths', left: 0 },
  { name: 'Coding', left: 1 },
];
```

`courses.test.js`:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { courses } from './courses.js';

test('no course has fewer than zero places left', () => {
  for (const course of courses) assert.ok(course.left >= 0, course.name);
});
```

`build.js`, which makes `dist/index.html` with the version at the bottom:

```js
import { mkdir, writeFile } from 'node:fs/promises';
import { courses } from './courses.js';

const version = (process.env.GITHUB_SHA ?? 'local').slice(0, 7);
const rows = courses.map((course) => `<li>${course.name}: ${course.left} left</li>`).join('\n');

await mkdir('dist', { recursive: true });
await writeFile(
  'dist/index.html',
  `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Course enrolment</title>
<h1>Course enrolment</h1>
<ul>
${rows}
</ul>
<p>Version ${version}</p>
</html>
`,
);
console.log(`built version ${version}`);
```

Write one line in `.gitignore`, `dist/`. First run `npm test` and `npm run build` on your own computer and open `dist/index.html` in a browser. The version says `local`.

### Quick checks

1. (Step 1) What happens if the job that deploys has no `needs`?
2. (Step 2) The tests are green. The job that deploys lost its connection and went red. Is the page the new one or the old one?
3. (Step 3) The last good run was forty days ago. Can you still run it again?
4. (Step 4) The new version stores prices in cents and not dollars, and has saved a hundred rows. You put the old code back. What happens to those rows?

### Goals

- Write a `deploy.yml` that only deploys once the tests pass, and deploys the copy that was checked.
- Look at the page and say which commit it is.
- Go back a version in two ways, and know what each one leaves behind.

### Leave out

Deploying to servers and containers, showing it to a few people first, database migration tools, your own domain name, and monitoring once it's live.

### References

<https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages>
<https://github.com/actions/deploy-pages>
<https://github.com/actions/upload-pages-artifact>
<https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#concurrency>
<https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs>
<https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments>
<https://git-scm.com/docs/git-revert>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Set the source for Pages to GitHub Actions. Write `deploy.yml`, push to `main` and open the page | English has 3 left on the page. The version at the bottom matches the start of `git log -1 --format=%h` |
| 2 | Change Maths to -1 and push. When you've had a look, change it back to 0 and push | In the red run, the job that deploys never started and the page didn't change. After the fix the page has a new version |
| 3 | Change English to 0 by mistake and push. When you see the page is wrong, run the last good run again | The tests are green and the page is wrong. After the rerun English is 3 again, and the version has gone back to the last one |
| 4 | Use `git revert` on that commit and push. Write a crib sheet for going back | The page is right and the version's a new one. The crib sheet has three lines: how to see which version it is, how to stop the damage and how to finish up |

### Tutor notes and answer key (for the AI only)

**Step 1**

In the repository's Settings, under Pages, set Source to GitHub Actions. Do that before pushing, or the job that deploys fails. Have me say first what has to be done, and what has to come before what. Then I write it. `.github/workflows/deploy.yml`, for reference:

```yaml
name: deploy

on:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm test
      - run: npm run build
      - uses: actions/upload-pages-artifact@v5
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```

The versions were looked up on 30 December 2026. Check the release pages once before we start. `build` puts the finished folder away and `deploy` takes that copy and puts it up, without making it again. `pages: write` and `id-token: write` are only in `deploy`. Hints in order: get `build` green first, then add `deploy`. The address is in the `deploy` box of that run. If the version doesn't match, wait a few minutes, or look again with `?v=2` on the end of the address. The browser or a cache in between may still have the old one. If I've done “Check every push automatically” before, `check.yml` will run at the same time, and that's fine. If I push three times in a hurry, the middle run may show as cancelled. That's the default for `concurrency`, not a failure.

Ask before moving on: Why write the version on the page?

Listen for: When something's wrong, the first thing to know is which version is up. The pipeline says it's delivered, and there has to be some way to check.

**Step 2**

Have me guess first. If the tests are red, is `deploy` red or some other colour? It's grey, skipped, because it `needs: build`. A mistake caught before it's live is one the users never see, which is why the checks come before the deploying. Hints in order: `left: -1`, commit and push. Refresh the page and see whether the version changed. Change it back to `0`, commit and push again, and note this version down, because step 3 needs it.

Ask before moving on: What stopped the mistake this time? What else would it stop?

Listen for: The test that says it can't be below zero. It only stops what's written in it, and the next step has one it can't stop.

**Step 3**

Change English from `left: 3` to `left: 0`, commit and push. Have me watch a clock and time it from when the page goes wrong. The tests are green because 0 is a perfectly sensible number. It just isn't the right one. Passing tests don't mean the content's right, so take a look after it goes live. Hints in order: on the Actions page, find the last green `deploy` from step 2. At the top right choose Re-run all jobs, not just the `deploy` one. Is the version on the page back to the one I noted in step 2? The rerun uses the code from that commit, and `main` hasn't moved. Have me open `courses.js` on GitHub and see what it says for English. If the page still hasn't changed after the rerun, don't sit there waiting. Go straight to the `git revert` in step 4 and look at the logs afterwards.

Ask before moving on: What happens if a colleague pushes some other change now?

Listen for: It's still broken in `main`, so the broken one goes up again. So tell everyone not to push, and get the `revert` in quickly.

**Step 4**

`git revert HEAD --no-edit`, then push. `HEAD` has to be the bad commit, so look at `git log --oneline -3` first. `revert` adds a new commit that turns that change round. No history is lost, and nobody else's repository gets in a mess. Don't use `reset` with a force push. A crib sheet for reference:

1. Look at the version at the bottom of the page and match it with `git log --oneline`.
2. Find the last good run and run all of it again. Tell everyone not to push yet.
3. `git revert` that commit and push. See that the page is right, then tell everyone.

Ask before moving on: If this one had also removed a column from the database, would the crib sheet be enough?

Listen for: No. The code goes back and the column doesn't. When you change a table, add first and remove later, over several releases, with a backup before you remove anything.

I can leave the page up. If I don't want it, it can be unpublished in Settings, under Pages, and I should click that myself.

### Quick check answers (for the AI only)

1. Both start together. The one that deploys can't find anything to put up, and a failed test wouldn't stop it.
2. The old one. The new one never got there. When you see red, look at which job it is.
3. No, it's past thirty days. Use `git revert` and push again.
4. They're still in cents. The old code reads them as dollars, a hundred times too much. The data doesn't go back with the code, so it has to be put right separately.

### Common mistakes (for the AI only)

- The source for Pages wasn't changed to GitHub Actions, so `deploy` keeps failing.
- Writing `pages: write` at the top, so the job that runs the tests gets it too.
- Seeing the pipeline go green and leaving, without opening the page.
- Fixing and pushing in a hurry, four times, until nobody can say which version is up.

### Explain it back

You've been live for five minutes and a user says the price is wrong. What are the first three things you do? And how would you roll back a bad release, and what can't be rolled back?

For the AI only: See which version is up. Go back to the last one to stop the damage, and tell everyone not to push. When the page is right, go and find out why, and add a test that would have caught it. I'd redeploy the last good version first, then revert the bad commit so main matches what's live. Data changes, sent emails and payments don't roll back, so I change the database in small steps that work with both versions.

### Next

Give secrets to a pipeline.
