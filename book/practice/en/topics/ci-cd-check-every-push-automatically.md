---
name: Check every push automatically
line: You wrote the tests. Who remembers to run them every time?
need: Push to GitHub, and have opened a pull request once
time: 45 min
out: A repository where a machine runs your tests on every push, and you’ve seen it red and green
where: ci-signup
checked: 2026-12-30
---
## Explanation

It’s the school excursion. Two buses, forty-three kids.

Every time they’re about to leave, the teacher stands at the bus door and counts. After the botanic gardens, count. After lunch, count. Toilet stop, count again. One of the kids has had enough of this. We just did it, they say. “That was then,” says the teacher.

On the third count it’s forty-two. The missing one’s at the kiosk, trying to decide about an icy pole.

### Counting when you remember is not counting

You’ve written tests, and you know to run them after you change something. Then it’s six in the evening. You’ve changed one line, and that line can’t possibly be wrong, so you just push it.

That’s usually the one. It isn’t that people don’t care. It’s that people get a feeling it’ll be all right this time.

So give the job to a machine, which doesn’t get feelings. Whenever somebody pushes, it takes the code, runs the lot from the start and shows red if it doesn’t pass. That’s continuous integration, or CI. The one that comes with GitHub is called GitHub Actions.

### Tell it when to count, and how

You write that in a file in the repository, under `.github/workflows/`. Call it what you like, as long as it ends in `.yml`. It’s committed along with the code, so if anyone changes the rules, that’s in the history too.

```yaml
name: headcount

on:
  push:
  pull_request:

permissions:
  contents: read

jobs:
  count:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: node --test
```

From the top, this is what it says.

| The line | What it means |
|---|---|
| `on` | When to run: somebody pushes, or somebody opens or updates a pull request |
| `permissions` | What it may do to the repository: read it and nothing else |
| `jobs` | The jobs to do. There’s just one here, called `count` |
| `runs-on` | What kind of machine to borrow. This one’s Linux |
| `steps` | One step after another. If one falls over, the ones after it normally don’t run |

There are two kinds in `steps`. `uses` takes a step somebody else has written. `run` types a command in a terminal, the same as if you’d typed it.

### The machine you borrow is empty

Each run gets a brand new machine. It hasn’t got your code, so the first step is `checkout`, which goes and fetches it. Its Node.js may not be the version you want either, so the second step says which.

When it’s finished, the machine’s taken away. That tool you installed three years ago and forgot all about, it hasn’t got. And that’s a good thing. If it runs there, everything it needs is in the repository.

### How it knows something failed

It doesn’t read the words. It looks at one number. Every command leaves an exit code when it finishes. `0` means it went fine, and anything else means trouble. When a test fails, `node --test` finishes with `1`. That step goes red, and so does the whole job.

So you can put any command in there, tests, a type check, a style check. It only has to be willing to leave something other than `0` when it goes wrong.

It works the other way too. With no tests at all it can still be green. It only counts what you told it to count. Green means the things you wrote down are right. It doesn’t say there’s nothing wrong with the code.

### It’s red, and you can still merge it

Unless you say otherwise, it only turns on the light. It doesn’t stand in anyone’s way. The pull request has a red cross on it, and the merge button works just the same.

If you want it to really stop people, add a rule in the repository’s settings. Before anything’s merged into `main`, `count` has to pass. For a small project of your own, seeing it is enough. With more people, let the door shut itself.

### A few things to trip over

- Call the folder `.github/workflow`, without the `s`, and nothing happens at all. You don’t even get a red one.
- YAML tells what’s inside what by the indent. Use spaces, not tabs. Two spaces out, and it means something else.
- In Python, `python-version: 3.10` is read as the number 3.1. Put quotes round it, `"3.10"`, and it’s 3.10.
- What comes after the `@` in `actions/checkout@v7` is the version. Anything that starts with `actions/` is GitHub’s own. If somebody else wrote it, look who it is before you use it. When it runs, it can get at your code.

Back at school, one last count. Forty-three, all there. Two streets later a hand goes up. “Miss, did you count yourself?”

## Topic · Check every push automatically

### Before we start

1. Have you written tests before? The last time you changed some code, did you run them?
2. Do you write more JavaScript or more Python?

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

Put three files in `ci-signup`. `package.json`:

```json
{
  "name": "ci-signup",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" }
}
```

`seats.js`, which works out how many places a course has left:

```js
export function seatsLeft(seats, signups) {
  let left = seats;
  for (const signup of signups) left -= signup.people;
  return left;
}
```

`seats.test.js`:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { seatsLeft } from './seats.js';

test('a sign-up can bring more than one person', () => {
  assert.equal(seatsLeft(6, [{ people: 1 }, { people: 2 }]), 3);
});

test('a course nobody chose keeps every seat', () => {
  assert.equal(seatsLeft(6, []), 6);
});
```

**If you write Python,** use these two instead, with no `package.json`. `seats.py`:

```python
def seats_left(seats, signups):
    return seats - sum(signup["people"] for signup in signups)
```

`test_seats.py`:

```python
import unittest

from seats import seats_left


class SeatsLeft(unittest.TestCase):
    def test_a_signup_can_bring_more_than_one_person(self):
        self.assertEqual(seats_left(6, [{"people": 1}, {"people": 2}]), 3)

    def test_a_course_nobody_chose_keeps_every_seat(self):
        self.assertEqual(seats_left(6, []), 6)
```

English has 6 places. Lin signs up 1 person and Joe signs up 2, so there are 3 left. To run the tests on your own computer, it's `npm test` for JavaScript. For Python it's `python3 -m unittest`, or most likely `python -m unittest` on Windows.

### Quick checks

1. (Step 1) Later you split it into two jobs. The first runs `npm ci`, and the second goes straight to `npm test`. Will that work?
2. (Step 2) Somebody deletes two of the three tests and the check's still green. Could you tell from the light?
3. (Step 3) One step says `node check.js || true`. `check.js` finds a mistake. Does the step go red?

### Goals

- Write a `.github/workflows/check.yml` that runs the tests on every push.
- See a green one and a red one on GitHub, and find your way into both.
- Say what a green light promises and what it doesn't.

### Leave out

Reading long logs (that's the next topic), deploying automatically, secrets, caching, running on several machines at once, and CI from other companies.

### References

<https://docs.github.com/en/actions/get-started/quickstart>
<https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax>
<https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows>
<https://github.com/actions/checkout>
<https://github.com/actions/setup-node>
<https://github.com/actions/setup-python>
<https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run the tests on your own computer. Write `check.yml` and say what each line means | Both pass here. I can say what `on`, `runs-on`, `uses` and `run` each look after |
| 2 | Commit, push and watch it run on the repository's Actions page | That run is green. I can click into it and find the names of my two tests |
| 3 | Make a branch, break `seats.js`, push it and open a pull request | There's a red cross on the pull request. I can find `4 !== 3` in the log, or `4 != 3` in Python |
| 4 | Put it right on the same branch and push again. Watch it go green, then merge | I didn't open a new pull request, and it ran again by itself. After the merge `main` is green too |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess first. To run `npm test`, what does an empty machine you've just borrowed need to have on it? The file goes at `.github/workflows/check.yml`, with the `s` in `workflows`, and it's indented with spaces. For reference:

```yaml
name: check

on:
  push:
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm test
```

For Python, the end becomes `uses: actions/setup-python@v7`, `python-version: "3.14"` and `run: python -m unittest`. The quotes round `"3.14"` have to stay. The versions were looked up on 30 December 2026. Before we start, check those actions' release pages for a newer major version. Hints in order: write `on` first, for when it runs. Then `jobs`, with one job in it called `test`. Under `steps`, every step starts with a dash.

Ask before moving on: Why does `permissions` only say read?

Listen for: To run tests it only has to look at the code, not change the repository. Give it less, and if a step goes wrong there's less it can wreck.

**Step 2**

Commit those files together with `check.yml` and push to `main`. A yellow dot is running, a green tick has passed and a red cross hasn't. You click in by run, then job, then step. Hints in order: if the Actions page is empty, check the folder name and whether it really got pushed. If it's red straight away with `Invalid workflow file`, the YAML's wrong and it says which line. Open up `Run npm test`. If the push is refused and it mentions the `workflow` permission, the token I sign in with isn't allowed to change this kind of file. Follow GitHub's official “Set up Git” page and sign in again through the browser. I shouldn't paste a token.

Ask before moving on: It's green. Does that mean the places are always worked out right?

Listen for: No. It only means those two passed. Nobody wrote down whether people who cancelled still count, so it didn't check.

**Step 3**

To break it, change `left -= signup.people` to `left -= 1`. In Python, change the `sum(...)` to `len(signups)`. Have me guess first how many of the two tests go red. It's one, because the course nobody signed up for is still right. When a test fails, the command finishes with a number that isn't `0`, and the step goes red. It doesn't read the screen. Hints in order: `git switch -c break-seats`, commit the change, then push that branch. A button for opening a pull request appears on the site. The same change may be listed twice, once as `push` and once as `pull_request`. Both are right. The second one checks what it looks like merged with `main`.

Ask before moving on: Does the merge button work right now?

Listen for: Yes, by default. It only turns on the light. To stop people you need a rule, which is in step 4. Don't merge yet.

**Step 4**

Put it right, commit and push the same branch. Wait for green before merging. Then `git switch main` and `git pull`. Push to the same branch and the pull request checks itself again, so there's no need to close it and open another. To make it really stop people, go to Settings, Rules, Rulesets in the repository and make a new one for the default branch. Tick that status checks must pass before merging and choose `test`. It's free for public repositories. This part is optional, and the wording on the page may change, so go by what's there. Once it's on, pushing straight to `main` is stopped too. Later topics need to do that, so turn it off when we're done.

Ask before moving on: Is it worth having this on a small project I write by myself?

Listen for: Yes. It's a dozen or so lines and looks after itself. When I come back in three months to change one line, it'll remember better than I do.

### Quick check answers (for the AI only)

1. No. Each job gets another empty machine, so it has to fetch the code and install all over again.
2. No. It just runs the one that's left. You have to look at what the change took out.
3. No. The part at the end turns the exit code into `0`, and that counts as passed.

### Common mistakes (for the AI only)

- The folder is missing its `s`, or the file is directly under `.github`, and pushing does nothing.
- Indenting with tabs, or not indenting `with` so that it's inside `uses`.
- Deleting the test when it goes red. First see whether the code's wrong or what the test asks for has changed.
- Copying `actions/checkout@v2` from somewhere online. You still see it about, and it's long out of date. Look at the release page for the current one.

### Explain it back

A colleague says “I always run the tests myself before I push, so I don't need this.” What do you say? And what does a green check on a pull request tell you, and what doesn't it?

For the AI only: When it passes for them, that's on their own computer. The machine runs it again for everyone on an empty one, so it also finds a file they forgot to commit. And sooner or later everybody forgets. A green check tells me the checks we wrote passed on a clean machine. It doesn't tell me the code has no bugs, only that none of our checks caught one.

### Next

Read a failed check.
