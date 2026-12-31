---
name: Put it online with GitHub Pages
line: Works on your laptop. Your friend gets nowhere.
need: A pushed repository with index.html
time: 30 min
out: A link that opens on someone else’s phone
where: course-signup
checked: 2026-12-24
---
## Explanation

“Could you check whether the bit about the glasses makes sense?”

Your friend follows the link. There’s a file called `found.html` and a few words about a commit you made minutes ago. “Very organised, your film club,” comes the polite reply.

You sent the repository. Your friend has seen how you file things. The lost property page itself is still waiting for a reader.

### The umbrella that came back

Before hunting for a publish button, look through the little ledger from our two-folder rehearsal. It has one branch, three commits and entirely invented details. Carry on in the original working folder.

```text
$ git ls-files
found.txt
$ cat found.txt
Black glasses
$ git log --format='%an <%ae> %s'
Film Club <club@example.org> Return the umbrella
Film Club <club@example.org> Record the glasses
Film Club <club@example.org> Record the umbrella
$ git show HEAD~1:found.txt
Blue umbrella
Black glasses
```

The first command lists the files Git currently tracks. Open the file and only the glasses remain. Further down, each entry has a name, an email address and a message. Ask Git to read the file from the previous commit and the umbrella is back.

Now imagine the umbrella was a phone number someone left at the box office. Today’s page can be spotless while yesterday’s number sits in the repository waiting to be read. Even a note in a commit message saying “Tried calling this number” counts if the digits follow it.

Do a fresh check in **the repository for your web page**. Inspect everything `git ls-files` lists, including the pictures. Check names, addresses and messages across known branches with `git log --all --format='%an <%ae> %s'`. Read the changes with `git log --all -p`. If a pager opens, Space moves on and `q` quits. Your computer may lack some branches on GitHub. Check the website too, including branches, old attachments and discussions. Keep the details on your own screen.

If you find personal information or you’re unsure about anything, keep the repository private. If a password or key has leaked, revoke and replace it with the provider first. Making a repository private again can’t call back the copies people have already made.

### Check the name above the door

Go ahead only with your own practice site that you’ve checked and want to make public. The little ledger with just `found.txt` has done its job. For the film club site, save the page visitors should see as `index.html`, commit it and push it to the chosen branch. If you plan to publish from the root, you should see the file as soon as you open that branch, without having to go down another folder.

Check the owner and repository name on GitHub once more. If you’re ready to go public, find [Change visibility](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility) in the Danger Zone under Settings. Read the prompts yourself before deciding. Try the repository in a signed-out private window. Your usual account can see both kinds of repository, which makes it a poor stand-in for a stranger.

Under Settings, open Pages. In the [publishing source settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), choose Deploy from a branch, the branch holding your page, say `main`, and `/ (root)`. Save. Once publication succeeds, open [Visit site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) and try that address on a phone. You might be greeted by a `404`. GitHub says it can take up to ten minutes, so put the kettle on and refresh. If it’s still a `404`, check that the file is called `index.html`, all in lower case, and sits at the top level. You should see the lost property page. If the address starts with `file:`, you’ve handed over directions to a file on your own computer again.

### Your friend still sees Monday

Change “updates this page on Mondays” to “updates this page on Thursdays”. Save and refresh locally. Stage that file, commit it and push. On GitHub, open `index.html` on the branch you selected and look for “Thursdays”.

Still Monday there? Check which version you committed and where you sent it. Already Thursday? Check whether that deployment succeeded and open the site address in a fresh signed-out window. Between the repository getting the file and the site showing the new page, there’s a publishing step.

Your friend can read the notice on a phone now. Suppose they’d like to tap “Collected” and have the glasses crossed off at the box office and on everyone else’s phone. Someone still has to receive that claim and record it. Pages can deliver the static files. Putting those words on a button alone won’t get the message to the box office.

## Topic · Put it online with GitHub Pages

### Before we start

Is this your own disposable exercise? Is index.html at the top level of the repository on GitHub? Is the repository private or public now? Are you comfortable making the files, history and attribution public?

### Starting code

Use the pushed course-signup project. If missing, do Connect to GitHub and push first. Never make a work repository public.

Before any checking or publishing, have me open the top-level index.html. Does it list three courses, with “Places left: 3” for Maths?

- All three are there: leave the page exactly as it is and go to step 1. If Maths shows another number, keep it and count down from there in step 4.
- The whole file is the exercise's one line, `<h1>Course enrolment</h1>`, and I say it can go: replace it with the page below. If the repository has no index.html anywhere, create it from the same page.
- Anything else, or any doubt: ask me first and replace nothing. Add the missing courses to my own page.

index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Course enrolment</title>
  </head>
  <body>
    <header>
      <h1>Course enrolment</h1>
    </header>
    <main>
      <article id="english">
        <h2>English</h2>
        <p>Sunday 10:00</p>
        <p>Places left: 10</p>
      </article>
      <article id="maths">
        <h2>Maths</h2>
        <p>Saturday 14:00</p>
        <p>Places left: 3</p>
      </article>
      <article id="coding">
        <h2>Coding</h2>
        <p>Saturday 10:00</p>
        <p>Full</p>
      </article>
    </main>
    <footer>
      <p>Practice only. These courses are fictional.</p>
    </footer>
  </body>
</html>
```

If we used this page or added a course, finish these before step 1:

1. Open index.html in a browser on my computer. English has 10 places left, Maths has 3 and Coding is full.
2. If README.md is still just the exercise's one line about places, change it to “A practice enrolment page. The courses are made up.” Otherwise it won't match the page.
3. Read git status, stage only the files we changed, commit and push.
4. Open index.html on GitHub and find “Places left: 3”.

### Quick checks

1. (Step 1) There's an old branch you once pushed and never merged into main. It has a class photo in it. If the repository goes public, can people see it?
2. (Step 2) Can you use a private repository for this Pages exercise on GitHub Free?
3. (Step 4) If you edit and save index.html, will the live page change?

### Goals

- Check what will become public.
- Publish a static site.
- Trace an edit from the editor to a visitor.

### Leave out

Custom domains, back ends and paid upgrades.

### References

<https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site>
<https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site>
<https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility>
<https://docs.github.com/en/pages/getting-started-with-github-pages/unpublishing-a-github-pages-site>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Audit the whole repository before going public | Name the three things exposed and privately confirm no secrets or real personal data |
| 2 | Make only the cleared practice repository public | Open its page in a signed-out private window |
| 3 | Turn on Pages and open the site address | See three courses signed out, on another computer or on a phone |
| 4 | Change Maths from “Places left: 3” to “Places left: 2” and trace the edit all the way to the live page | The live page says “Places left: 2” after a refresh. Explain each stage |

### Tutor notes and answer key (for the AI only)

**Step 1**

Inspect files with git ls-files, identities with `git log --all --format='%h %an %ae %s'` and changes with git log --all -p. Space advances, q quits. Include every branch and any other public material. Don't paste private details. Stop if uncertain. If anything turns up, don't go public and don't rewrite history. Copy only the safe files into a new folder, run `git init -b main` there, set the name and GitHub noreply address, check them, commit and push to a new repository. Use that one from here on and leave the old one private.

Ask before moving on: Is a password safe if I removed it yesterday?

Listen for: No. History may contain it. Revoke and replace it first. Keep this repository private if any sensitive history remains.

**Step 2**

Stop unless step one passed and I still agree. Copies can outlive a switch back to private. I'll read and confirm the visibility warnings myself in repository Settings → Danger Zone.

Ask before moving on: Why sign out?

Listen for: My account can also see my private repositories.

**Step 3**

Under Settings → Pages choose Deploy from a branch, main and / (root). Save and allow time to publish. Check index.html sits at the source root. Pages serves static files and won't run a back end. Use the address GitHub gives you.

Ask before moving on: How does this differ from opening a local file?

Listen for: The browser requests a file over the network instead of reading my disk.

**Step 4**

Check locally. Save, commit, push and wait for publication. Compare the GitHub file and a fresh private window.

Ask before moving on: Where would you look first if a friend sees old wording?

Listen for: Check GitHub. If the file changed there, check deployment and the browser cache.

### Quick check answers (for the AI only)

1. Yes. The whole repository goes public, with every branch and every earlier commit.
2. No, it has to be public.
3. No. You have to commit, push and wait for it to be published.

### Explain it back

How did the page reach the web? If you want, ask a friend which course is full and where they'd click first.

For the AI only: The browser requests what Pages published from main after a push.

### Next

The box model.
