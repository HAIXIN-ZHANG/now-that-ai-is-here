---
name: Give secrets to a pipeline
line: The machine needs a key, and anyone can see into the repository.
need: Have done “Check every push automatically”
time: 45 min
out: One fake key taken all the way through, from where it lives and who gets it to how you change it when it leaks
where: ci-signup
checked: 2026-12-30
---
## Explanation

You’re off travelling for ten days and the cat’s staying home. The neighbour downstairs has said they’ll feed it.

How do you give them the key? You could tape it to the door with a note, “Come in and feed the cat”. The neighbour can see that. So can everyone else in the building. Under the flowerpot is better, though it’s hard to say how. It’s also the first place a burglar looks.

In the end you walk downstairs, ring the bell and put it in their hand. It’s the key to the front door. You don’t give them the one for your desk. The cat food isn’t in the desk.

### What does a pipeline want a key for?

To run tests, nothing. But when it puts something on a server, uploads files to the cloud or sends a message, the other side asks who it is.

A pipeline hasn’t got a face. All it can do is hold up a string of characters. That string’s a secret, and whoever has it is you.

Writing it in the workflow file is the least trouble and the worst idea. That file goes wherever the code goes. Anyone with the repository can see it, and if it’s a public one, that’s the whole world. Deleting it doesn’t help. It’s still in Git’s history.

### Into their hand, with Secrets

There’s a place in a GitHub repository’s settings just for this, called Secrets. Once you’ve saved one, the site only shows its name. It never shows you the value again. If you forget it, all you can do is get a new one.

When a step needs it, you say so in that step.

```yaml
name: feed-the-cat

on:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  feed:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: ./buy-cat-food.sh
      - run: ./open-the-door.sh
        env:
          DOOR_KEY: ${{ secrets.DOOR_KEY }}
```

Look where the `env` is. It’s inside the step that opens the door, and the one that buys the cat food can’t get at it. It works at the top as well. But then every step along the way, and every tool somebody else wrote, is walking about with your house key in its pocket.

### Three stars don’t stop you reading it backwards

If a log prints one by accident, GitHub swaps it for `***`. That’s thoughtful of it. Just don’t take it for a lock.

It looks for exactly what you saved. When it sees that very string, it covers it up. Turn it round, encode it some other way or pick it out of a long piece of JSON and print it, and it may not know it’s the same thing. So the rule still stands. Don’t print it, not even to “check it’s right”. If you want to know whether it arrived, print how many characters it has. That’s plenty.

### Who can get at it

| Who | Can they get it? |
|---|---|
| A pipeline running from a branch in the repository itself | Yes. Anyone who can push code to the repository can write a step that sends it off somewhere |
| A pull request from somebody who copied the repository and changed their copy | Not unless you change the settings |
| An action somebody else wrote | If you gave the secret to a step, whatever’s in that step can get it |

That first row gives a lot of people a start. Putting something in Secrets keeps out passers-by. It doesn’t keep out a colleague who can push, or bad code that’s found its way in.

So for an important key there’s one more door. Put it in an environment. You might call it `production` and say that only `main` can use it. When another branch gets that far it’s stopped, and it doesn’t see so much as the shadow of a key.

For actions, use the official ones where you can. With anybody else’s, write the version as the full ID of one commit, in case the tag quietly gets moved to some other code one day.

### Better still, don’t hand over a key

Some locks these days let you give the neighbour a code that stops working after an hour. There’s nothing to lose, and you don’t have to remember to ask for it back.

Cloud platforms can do that too. It’s called OIDC. When the pipeline runs, GitHub writes it a note saying which repository this is and which branch. The cloud side looks at it, decides it can be trusted and hands over a pass that soon runs out. At no point is there a long-lived key in the repository. AWS, Azure and Google Cloud all support it. If you can use it, use it first.

There’s one more key, and that one’s handed out by itself. It’s called `GITHUB_TOKEN`. It’s only for this repository, and it’s no good once the job’s over. The `permissions` you’ve been writing in the earlier topics decide what it can do.

### If it really gets out

Change the lock first. Then clean what’s written on the door.

Don’t do it the other way round. Go to whoever issued the key, cancel the old one, get a new one and put that in Secrets. Then see whether anybody used the old one. Only after that do you delete logs and clean up the history. You can scrub that door as hard as you like, and you still won’t know who took a photo.

## Topic · Give secrets to a pipeline

### Before we start

1. What's in your project that other people mustn't see? Where is it now? (Only tell me the names, don't send me the values.)
2. Apart from you, who can push to your repository?

### Starting code

This one uses a single fake key from start to finish, `fake-key-0000`. Don't put any real password, key or token in here, and don't send one to the AI.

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

If you've added a rule that checks must pass before merging, turn it off for this one, because you'll be pushing straight to `main`. You don't need any other code, and it's the same whether you write Python or JavaScript. Make `.github/workflows/secret.yml`. There are two bad things in it, and they're there on purpose:

```yaml
name: secret

on:
  push:

permissions:
  contents: read

jobs:
  use-key:
    runs-on: ubuntu-latest
    env:
      PRACTICE_KEY: fake-key-0000
    steps:
      - name: Another tool
        run: |
          echo "another tool can see: ${PRACTICE_KEY:-nothing}"
      - name: Use the key
        run: |
          if [ -z "$PRACTICE_KEY" ]; then echo "no key"; exit 1; fi
          echo "key is ready, ${#PRACTICE_KEY} characters"
```

`${PRACTICE_KEY:-nothing}` means use it if it's there, and write `nothing` if it isn't. `${#PRACTICE_KEY}` is how many characters it has.

### Quick checks

1. (Step 1) A key was only ever pushed on one branch. It never got into `main`, and the branch has been deleted. Has it leaked?
2. (Step 2) To track something down, you print just the first four characters of the key. Do they turn into `***`?
3. (Step 3) Only `main` can use the `production` environment. Somebody merges a change into `main` that prints the key. Does the environment stop it?
4. (Step 4) The new key's in and the log that showed the old one is gone. The old one hasn't been cancelled. What's missing?

### Goals

- Put a key in Secrets and give it only to the step that needs it.
- Say what the three stars stop and what they don't.
- Use an environment to decide which branch gets it.
- When one leaks, deal with it in the right order.

### Leave out

Really connecting to AWS, setting up OIDC step by step, the systems companies use to manage secrets, and commands for cleaning Git's history.

### References

<https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets>
<https://docs.github.com/en/actions/reference/security/secrets>
<https://docs.github.com/en/actions/reference/security/secure-use>
<https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments>
<https://docs.github.com/en/actions/concepts/security/openid-connect>
<https://docs.github.com/en/actions/concepts/security/github_token>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Push it and find the places where you can see this fake key. Get a new fake key and put that in the repository's Secrets | I've named at least two places. `secret.yml` has only the name and no value. The log says 13 characters |
| 2 | Give it only to the step that needs it. Then print it on purpose, look at the three stars, and print it backwards | The other tool's step says `nothing`. Printed straight it's `***`, and backwards I can read it |
| 3 | Make an environment that only `main` may use and move the key into it. Push once from another branch | It's green on `main`. The other branch is stopped, and nothing's printed |
| 4 | Pretend the key got out and go through it all: cancel, replace, delete the log. Write a table of the keys in your own project | It runs with the new key, and the log that showed it is gone. The table says for each one where it lives, who can use it and where to change it if it gets out |

### Tutor notes and answer key (for the AI only)

If I paste something that looks like a real secret, stop straight away. Have me cancel it with whoever issued it before we carry on, and don't repeat the string.

**Step 1**

Have me guess first how many places you can see this string right now. There's the file in the repository, Git's history and the log of this run. It's also on the computer that pushed it and with everyone who's cloned it. Changing the file leaves the history as it was, so this one counts as leaked. It can't just be moved into Secrets and carry on. Get a new one. Make up another fake one with 13 characters, such as `fake-key-1111`. Under Settings, Secrets and variables, Actions, make a new one called `PRACTICE_KEY`, and have me type the value myself. Then change the line to `PRACTICE_KEY: ${{ secrets.PRACTICE_KEY }}`, still in the same place for now. Hints in order: the name has to be exactly the same. There are two pairs of curly brackets with a `$` in front. If it says `no key`, the name's wrong or it wasn't saved. A Secret that can't be found isn't an error, it's only empty.

Ask before moving on: Once it's saved, can I still see the value on the site?

Listen for: No, I can only replace it. So keep the value somewhere else too, in a password manager, or have a new one issued when the time comes.

**Step 2**

At this point the other tool's step prints `***`, so it does have it, and it's only been covered up. Whichever level `env` is written at, every step inside that level gets it. Move it from under `use-key` into the `Use the key` step. For reference:

```yaml
    steps:
      - name: Another tool
        run: |
          echo "another tool can see: ${PRACTICE_KEY:-nothing}"
      - name: Use the key
        env:
          PRACTICE_KEY: ${{ secrets.PRACTICE_KEY }}
        run: |
          if [ -z "$PRACTICE_KEY" ]; then echo "no key"; exit 1; fi
          echo "key is ready, ${#PRACTICE_KEY} characters"
          echo "$PRACTICE_KEY"
          echo "$PRACTICE_KEY" | rev
```

`rev` turns a line round. We only do this because it's fake. With a real key, don't even write the first of those two. When we've seen it, delete the last two lines and push, and remember which run it showed up in, because step 4 deletes that log. Hints in order: `env` lines up with `run`. Guess what the two lines will print before looking. Anyone can turn the backwards one round again.

Ask before moving on: So how do you normally check that a key arrived?

Listen for: See whether it's empty, or how many characters it has. Don't look at what's in it.

**Step 3**

In Settings, under Environments, make a new one called `production` and limit the branches that can use it to `main`. Make a `PRACTICE_KEY` inside it by the same name, then delete the one at the repository level. Environments are free for public repositories. Under `use-key` add the line `environment: production`, in line with `runs-on`, and push to `main`. It's green. Then `git switch -c side-door`, change any one thing and push. Anyone who can push a branch can change the workflow and send the repository's Secrets off somewhere. With the key in an environment that's limited by branch, and a rule that somebody has to look before anything's merged into `main`, there's a real door. Hints in order: for branches choose the selected ones, then add a rule for `main`. If I forget to delete the repository's own one, the door's locked and the window's still open. Click into the run that was stopped and see what it says.

Ask before moving on: Somebody copies the repository and opens a pull request from their copy. Can they get it?

Listen for: Not by default. So don't put steps that need a key in checks like that, because they'd get an empty one and go red. If somebody suggests switching to `pull_request_target` to fix it, stop for a moment. That takes the key along to a stranger's code, and used wrongly it's very dangerous.

**Step 4**

Pretend the one that showed up in step 2 was real. Have me say the order first and then do it. Go to whoever issued it, cancel the old one and get a new one, which here is just making up `fake-key-2222`. Change the value in `production` and run it once. Look into whether the old one was used. Delete the log of the run that showed it. Change first, delete second, because deleting a log can't rescue a key that's been seen. Hints in order: the menu at the top right of that run has an option to delete the logs. Have me click it myself, and check which run it is first. See it run with the new key before saying it's fixed. The table has names in it and no values. It has the name, who issued it, where it lives, which step uses it, what it can do and where to change it if it gets out. Have me write two or three from my own project, or if I haven't got one, a database password and a key for deploying. For any that belong to a cloud platform, write “could this use OIDC?” next to it. If it could, don't keep a long-lived key.

Ask before moving on: Suppose whoever issued the key finds that somebody used the old one last night?

Listen for: Then it's not only about changing a key. Tell whoever's responsible at once, see what data it could reach and follow the company's rules.

Last, delete the fake key in `production` and the `side-door` branch. `secret.yml` can go too. Have me do it myself.

### Quick check answers (for the AI only)

1. Yes. It was pushed, so somebody may have it. Cancel it and get a new one.
2. No, it looks for the whole string. Four characters out is still a leak.
3. No. That's why somebody should read a change before it goes into `main`.
4. The step that matters most. The old key still works, so whoever has it can still get in.

### Common mistakes (for the AI only)

- Writing `env` at the top to save trouble, so every step has it.
- Saving a whole piece of JSON as one Secret. Print the password from inside it on its own, and it isn't covered up.
- One key used everywhere, so changing it means stopping three systems. Have one for each place, and if it gets out you change only that one.
- Giving the key for deploying every permission there is. Give it only the one or two things it has to do.

### Explain it back

A colleague says “Our repository's private, so it's fine to have it in the file.” What do you say? And a deploy key showed up in our build log. What do you do first, and why?

For the AI only: Private only means fewer people can see it. Everyone who's cloned it has a copy, on every computer they put it on, and it's still there after they leave. If the repository's ever made public, the history goes public with it. Putting it in Secrets takes five minutes. For the leaked one, revoke it and issue a new one first, because someone may already have copied it. Then I check whether it was used, delete the log, and fix the step that printed it.

### Next

Stop here for now. That's all of the CI/CD list. If you'd like to see what it looks like to put an app in the cloud, try the AWS list.
