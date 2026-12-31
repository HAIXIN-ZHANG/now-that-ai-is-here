---
name: Open a pull request
line: Here’s what I changed. Would you take a look before it goes in?
need: Create a branch and push to GitHub
time: 30 min
out: A small pull request with a clear description
where: course-signup
checked: 2026-12-24
---
## Explanation

“All done. Could you take a look?”

Sure. The reading room closes at 7 pm instead of 5. The arithmetic checks out. Does the person on duty tonight know?

That last question might be the most useful thing you get out of a review. Give someone enough of the plan to think of asking it.

### Sit on the other side of the desk

Take the reading room from the branch example. The old hours are on `main` and there’s one extra commit on `late`. Before anything goes online, find out how much reading you’re asking someone to do. In that practice repository, run:

```bash
git diff --stat main...late
```

Here’s what we got:

```text
 hours.js | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

Two lines for one digit? Look at the last two lines of `git diff main...late -- hours.js`:

```text
-console.log(17 - 9);
+console.log(19 - 9);
```

One line out, one line in. The three dots ask Git to start where the branches last shared a commit and look towards `late` on the right. Pencil marks you haven’t committed won’t show up. If you changed the hours and got an empty diff, check `git status`. If the staff contact list came along for the ride, stop and find out how it got there. By the time you remember after a push, somebody may already have seen it.

### What are you asking them to agree to?

Suppose this is a practice repository you’re free to share, `origin` points to it and GitHub already has a `main` at the same commit as your local `main`, with no `late` branch yet. If the remote is brand new and empty, go back to the remote repository example before sending an experimental branch up first. Check who can see the repository and what’s in the commits. From `late`, `git push -u origin late` sends the branch to the remote. If you’re following along locally, feel free to stop at the comparison. A push can send earlier commits too, including things you’ve since edited out.

On GitHub, start a pull request. Choose `main` as the destination, labelled `base`, and `late` as the proposal, labelled `compare`. In Files changed, check that 17 goes out and 19 comes in. Swap the branches and you’re asking a different question. Opening the request puts the proposal on the table. Leave the leaflets where they are.

Try “Calculate opening hours for a proposed 7 pm close” for a title. Here’s a description I’d be happy to get.

- We’d like people who work late to have a chance to visit. This changes the example calculation only. Nobody’s agreed to a new roster yet.
- I ran `node hours.js` on both branches. It went from 8 to 10. We still open at 9 am.
- Should we use the same hours on weekends?

That last line might hold up the change. Fine by me. I’d rather get the question now than take a call at six on Saturday evening from someone standing outside a locked door.

## Topic · Open a pull request

### Before we start

Can you push to your own practice repository on GitHub? Have you opened a pull request before? Did someone read it?

### Starting code

Use course-signup on a clean, up-to-date main that's already on GitHub. Alternatively, use your earlier practice remote. If you have neither, create a private course-remote repository with a README. Copy its HTTPS address under Code, run git clone followed by that address and enter course-remote. Set the name and GitHub noreply address only in this repository.

### Quick checks

1. (Step 1) Does pushing a separate branch change main?
2. (Step 2) Is a pull request built into Git itself?
3. (Step 2) Which three things belong in the description?

### Goals

- Push one branch and open a pull request.
- Write a description a colleague can check.

### Leave out

Merging, complex approval rules, automated checks and forks.

### References

<https://docs.github.com/en/pull-requests/reference/pull-requests>
<https://docs.github.com/en/get-started/using-github/hello-world>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Start add-cancel-rule, add a cancellation rule to the README, commit and push the branch | Find the branch on GitHub |
| 2 | Open a pull request with a title and description | The description covers the change, its purpose and how you checked it |
| 3 | Ask me to read the description as a new colleague and revise it | Show one improvement or explain why the original already covers it |

### Tutor notes and answer key (for the AI only)

**Step 1**

Keep this one small. Start from main and switch to the new branch before editing. Try a proposed rule such as allowing cancellation the day before a course. Don't claim the interface implements it. Check the remote and the diff, then use `git push -u origin add-cancel-rule`.

Ask before moving on: Is the rule on main yet?

Listen for: No. Pushing the branch only makes it available for review.

**Step 2**

A pull request is a review feature on sites such as GitHub. Use the prompt after pushing or open Pull requests. Confirm base main and compare add-cancel-rule. Describe the outcome in the title. Report only checks actually performed, even if there were none.

Ask before moving on: What would a colleague still need after reading “Update README”?

Listen for: The reason for the change and where to look.

**Step 3**

As tutor, read only the title and description I share. Ask one or two genuine questions about unclear points. Don't invent an objection. Have me edit the description on GitHub if it needs clarification. Leave the pull request open.

Ask before moving on: Is a reply in this chat enough for the next person?

Listen for: No. The next person can see the description, not our conversation.

### Quick check answers (for the AI only)

1. No. main only changes when the branch is merged.
2. No. Sites like GitHub offer it, so that people can look and talk before anything's merged.
3. What changed, why, and how you checked it.

### Explain it back

What goes into a pull request description?

For the AI only: What changed, why it was needed and how I checked it.

### Next

For the project, that's version one. You have a page you can open, a README and a pull request. On the Git checklist, review your changes before merging.
