---
name: Connect to GitHub and push
line: You committed it. Why can’t your colleague see it?
need: A local commit and your own GitHub account
time: 30 min
out: Matching local and remote copies
where: course-signup
checked: 2026-12-24
---
## Explanation

“Someone’s collected the umbrella.”

“It’s still here on my screen.”

Both volunteers hit refresh. Lin is looking at a file on a laptop. The other volunteer is looking at GitHub. Each sees exactly what they saw a moment ago.

### A short name for the other end

Git can keep records on your computer all by itself. To share them with the other box office, you can keep a repository on GitHub and give the right people access. With two copies, there’s room for a little disagreement.

In the repository you plan to send, use `git config user.email` to check the address for future commits. Then look at `git log --format='%an <%ae> %s'` on your own screen to see the names, addresses and messages already on record. New settings only affect new commits. Check past contents too. Keep personal details, passwords and keys out of the upload even if the destination will be private.

On GitHub choose New repository, check who will own it and pick Private. If you already have commits on your machine, leave the new repository empty. Skip the README, licence and ignore file on the website. Give each end a first entry of its own and Git has good reason to ask why one book should be allowed to overwrite the other.

The empty repository has instructions for pushing an existing repository. Find the HTTPS address with your account and repository name in it. That’s what goes after `git remote add origin`. The word `origin` is a local nickname for the address. Put it in the address book and the letter is still on the desk.

### A rehearsal in the next folder

You can do this part offline. Continue with **the practice ledger from last time** in `lost-property`, with two commits for the umbrella and the glasses and no remote yet. Check that its parent is your own scratch folder and there’s nothing called `desk.git` there. Skip this example in a project that’s already connected to GitHub. We’re borrowing two folders to see what travels between them.

```text
$ git init --bare -q -b main ../desk.git
$ git remote add origin ../desk.git
$ git remote -v
origin	../desk.git (fetch)
origin	../desk.git (push)
$ git push -u origin main
To ../desk.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

The first line makes a repository next door to hold the records, so we can skip signing in. `remote -v` lists the name twice, once for fetching and once for sending. For a real GitHub destination, check both here, especially the account name. Stop if you don’t recognise the address.

In the last command `push` does the sending, `origin` says where and `main` names the branch we’re sending. The `-u` remembers which branch to compare this one with. Both are called `main` here. With Git’s defaults we can now use just `git push` on this branch.

### All the work is in. Why are we one ahead?

Continue the local rehearsal. The umbrella has gone home. Take its line out of `found.txt`, leave the glasses and save.

```text
$ git add found.txt
$ git commit -qm "Return the umbrella"
$ git status -sb
## main...origin/main [ahead 1]
$ git log -1 --format=%s origin/main
Record the glasses
```

No file is waiting to be committed. There’s still an `ahead 1`. Both can be true. All the edits are accounted for, and the newest entry lives only here. `origin/main` is your computer’s memory of the other end. Checking status doesn’t call home. If someone else has just changed something over there, that memory can be out of date.

Now send the entry.

```text
$ git push
To ../desk.git
   cb66c66..7ac1a87  main -> main
$ git status -sb
## main...origin/main
$ git log -1 --format=%s origin/main
Return the umbrella
```

Your two short IDs will differ. Look at the last line. The other desk has the return on record too.

For your own project, use the address GitHub gives you and follow its [instructions for an existing repository](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) in that project’s folder. Use the official sign-in window if asked. Keep passwords and tokens out of the chat. If the push is rejected, check the address, permissions and existing commits at the destination before going any further. Don’t force it. After a successful push, open the website, select the branch you just sent and check both the latest message and the line in the file.

## Topic · Connect to GitHub and push

### Before we start

Do you have a GitHub account? Is course-signup already a repository?

### Starting code

Use your own committed project. Only for a fresh start, replace the example name and email before running this in a new location. Anyone can see both once the repository is public, so use a name you are happy to show, such as your GitHub username, and your GitHub noreply address.

```bash
mkdir course-signup &&
cd course-signup &&
git init -b main &&
git config user.name "A public name" &&
git config user.email "YOUR_GITHUB_NOREPLY_EMAIL" &&
echo "Places: 10" > README.md &&
echo "<h1>Course enrolment</h1>" > index.html &&
git add README.md index.html &&
git commit -m "Record capacity and add the first page"
```

### Quick checks

1. (Step 2) On a colleague's computer the same address is called github, not origin. Can they still push?
2. (Step 3) git status says ahead 2, and then the laptop falls in the river. What's gone?

### Goals

- Connect a local repository to GitHub and push a branch.
- Explain how a commit can be on my computer but still be missing from GitHub.

### Leave out

Publishing the site, force pushes and rewriting history.

### References

<https://docs.github.com/en/get-started/git-basics/set-up-git>
<https://git-scm.com/docs/git-push>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Check your commit email and create an empty private GitHub repository | Verify your own GitHub noreply address privately and find the instructions for an existing repository |
| 2 | Connect to the remote and push | After a refresh the files and messages appear on GitHub |
| 3 | Change ten places to twelve in every file that gives the number, commit, inspect and push | Status says ahead by one before the push, and GitHub shows 12 afterwards |

### Tutor notes and answer key (for the AI only)

**Step 1**

Read `git config user.email`. Replace practice@example.com locally using Settings → Emails. GitHub uses the email for attribution. Old commits stay as they are. Choose a new private course-signup repository. No README, licence or starter files.

Ask before moving on: Why skip the README?

Listen for: It would create a remote commit my local branch lacks and could block the first push.

**Step 2**

Use the existing repository instructions. Check the destination privately with git remote -v. Sign in through the browser or official tool. Never paste tokens or passwords. If Git asks for a password, my GitHub account password won't work there. Use the browser sign-in.

Ask before moving on: Will the next commit arrive on its own?

Listen for: No. It needs another push.

**Step 3**

If both the README and the page give the number, change both or readers will see two answers. Stage the changed files, commit, inspect status and push. Refresh the repository page.

Ask before moving on: What if I lose the computer before pushing?

Listen for: Without another copy, that local change could be lost.

### Quick check answers (for the AI only)

1. Yes, with git push github. The name's only a nickname on their own computer.
2. The last two commits. Everything before them is at the other end too.

### Explain it back

How do a commit and a push differ?

For the AI only: A commit records a local snapshot. A push sends commits to the remote.

### Next

Put it online with GitHub Pages
