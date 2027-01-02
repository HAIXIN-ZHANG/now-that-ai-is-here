---
name: Chat window, editor or command line?
line: Ask them the same thing. One can only answer, another goes straight for your files.
need: Have used any AI
time: 30 min
out: A chart of your own that says which one to open for what
checked: 2026-12-30
---
## Explanation

You’re looking for the fish and chip shop in a town you don’t know. There are three ways to go about it.

You can ask someone walking their dog. Second right, they say, then left at the chemist. They don’t come with you, so if you go wrong they’ll never hear about it.

You can have a friend in the passenger seat, who sees the same road you do. Right here, slow down a bit. The wheel’s in your hands.

Or you can hand over the keys, say “the fish and chip shop, please”, and sit in the back with your phone. When you look up, you’ve arrived. It may even be the right shop.

### The same model in a different seat

The chat window on a website, the helper in your editor and the tool in the terminal often come from one company, sometimes with one model behind them all. If one of them strikes you as remarkably clever, it’s mostly because it can **see more**.

In a chat window, all it knows is the few lines you pasted. You say “my program has an error”. It’s never met your program, so it starts from the most common cause and works its way down to number eight. Paste the error as well, and it gets there by number two.

In the editor, it can see the file you’ve got open and where your cursor is, and it can often look through other files too. You write half a line and it carries on with the other half.

The command line kind is also called a coding agent. You give it a job. It finds the files, changes them, runs commands, looks at what happened and has another go if it isn’t right. You say where to. You don’t say how to get there.

### The one running back and forth

When you write code with a chat window, there’s one part people forget about, and that’s you.

It gives you a piece. You copy it, paste it into the file, save, run, copy the error and paste that back. Oh, it says, change it to this, then. You copy again. Seven trips later it dawns on you that you’re working as its hands.

So what if it had hands? Change, run, look, change again. All seven trips are its own and you can go and put the kettle on.

It sounds like nothing but good news. But while you were being the hands, every piece of code passed in front of your eyes, if only for a second. Now none of it does. Your hands have been spared, and what you’ve been given instead is having to remember to look.

### The edges are getting blurry

Don’t learn them by name. Some websites can connect to your repository and make changes on a machine far away. Some editors have a mode that runs commands by itself. The command line tools have grown windows on the desktop. Next year they’ll probably be more mixed up still.

So when you meet a new tool, never mind what it’s called. Ask three things.

1. What can it see right now? Only what I paste, the whole folder, or more than that?
2. What can it touch? Can it only talk, or can it change files, run commands and go online?
3. Does it ask me before it does anything? Where do I change that?

With those three answered, you know which seat it’s in.

### What sort of job is it?

Look at the job before you look at the tool. Say you’re moving house.

Will this wardrobe come apart? You want an **answer**, and one question will do. You’re halfway through taking it apart and don’t know which screw is next. You want somebody **beside you**. Thirty boxes have to get from the third floor into the van. You want somebody to **do the work**.

You can ask the working kind about an idea, and you’ll get your answer. It may read your entire project first, eating through your allowance, and then tell you what an API is. You can also change thirty files through a chat window. It gets done. Your wrists will mention it.

Sometimes one job needs two seats. Talk it over in the chat window until you know what you actually want, then give the conclusion to the one that does things. While you’re still talking, it’s rather nice that it has no hands. It can’t start building halfway through the conversation.

### Somebody pays for the petrol

The more it sees and the more rounds it does, the more it uses. Every file it opens has to be read in, and on every round what it read before comes along again.

How paid plans set their limits, and whether chatting and coding share one allowance, changes often. Look at the plan page as it is now, not at last year’s post.

The ways to save are very plain. Ask for one thing at a time and say which file it’s in. When it’s done, start a new conversation, so this morning’s chat doesn’t have to be carried into this afternoon’s work.

### Try it once instead of reading a ranking

A ranking is about other people’s jobs. Take a small one of your own, ten minutes or so, and do it both ways. Write down three things. How long it took, how many places it changed, and whether you can explain it afterwards.

The third is the one people leave out.

## Topic · Chat window, editor or command line?

### Before we start

1. Where do you usually use AI? On a website, on your phone, in an editor or in a terminal?
2. Is it a free one or a paid one?

### Starting code

No code needed. Here are six jobs to sort in a moment:

```text
1 I don't understand an error message
2 Replace an old name in all 30 files in a folder
3 I'm in the middle of a function and want it finished
4 I want to understand what a "cache" is
5 Change the code, run the tests, and keep changing it until they pass
6 Compare two table designs before deciding whether to build either
```

### Quick checks

1. (Step 1) Can an AI on a website see the files on your computer?
2. (Step 2) What's good and what's bad about a tool that runs commands by itself?
3. (Step 4) Without paying, how can you still use these?

### Goals

- Say what each of the three kinds can see and what it can touch.
- Choose by the job, not by which one is newest.

### Leave out

Installing each tool, keyboard shortcuts and rankings.

### References

<https://code.claude.com/docs/en/overview>
<https://learn.chatgpt.com/docs/codex/cli>
<https://learn.chatgpt.com/docs/pricing>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Fill in a table. For each of the three kinds, what can it see, what can it touch, and who checks? | All nine boxes are filled and I can name the biggest difference |
| 2 | Choose one kind for each of the six jobs, with a reason in one sentence | All three are used, and for one job I can say why another would do as well |
| 3 | Pick a small job of my own and do it two ways | I've written down the minutes, the number of files changed and how much I understood for each |
| 4 | Write my own chart for choosing, and three rules for saving my allowance | The chart says when not to use AI, and the rules fit the plan I'm on |

### Tutor notes and answer key (for the AI only)

**Step 1**

A chat window is like asking for help over the phone. I read it out and it talks back. The one in the editor sits beside me and looks at my screen. The command line one has a key and comes in to do the work. The difference isn't how clever it is but what it can see and touch. They're also growing alike, since some websites connect to a repository and some editors run commands. The rows are chat, editor and command line. The columns are sees, touches and who checks. Where I'm not sure, I write “look in the settings”.

Ask before moving on: Which kind does the most damage when it goes wrong?

Listen for: The kind that can change files and run commands. It depends on the permissions it was given.

**Step 2**

Look at the job first, then the tool. To understand or compare, chat. While writing, to carry on, the editor. To change many files or go round and round with tests, the command line kind. Hints: Do 4 and 6 touch any files? How many files are in 2? Who runs the tests in 5?

Ask before moving on: Which would you choose for the first job, the error message?

Listen for: Either is fine. Chat if the error is enough by itself, or one that sees the project if the cause may be in several files.

**Step 3**

Trying it on a job of my own says more than ten comparisons. It changes files directly, so I need a way back first. Ask whether I've used Git and explain only the way I need.

- With Git: look at `git status`, add my own changes with `git add filename`, then `git commit -m "Before"`. Look at `git status` again and don't let it start until all my own changes are in. Leave files with passwords out.
- Without Git: copy the whole folder and work only in the copy. The original isn't touched.
- Undoing it with Git: look at `git status`, `git diff` and `git diff --staged` first. Use `git restore filename` only when I want none of the changes in that file that haven't been added, one file at a time, because they can't be recovered. It doesn't undo what's been added. If I don't want that either, take it out with `git restore --staged filename` first. Files it created stay, so I look at them and delete them myself.
- Undoing it without Git: delete the copy and make a new one from the original.

With only a chat window, I can compare two ways of asking. Suggest a ten-minute job, such as changing some text or adding a check. Afterwards I look at `git diff`, or compare with the original, and then explain the change without looking at the code.

Ask before moving on: Did you understand more or less with the faster one?

Listen for: Whatever really happened. The faster it goes, the less people often understand, which matters while they're learning.

**Step 4**

I don't have to pick only one, and I needn't install them all. Coding tools may share an allowance with chat or have limits of their own, and that changes, so I look at the plan page myself. I start with the one I already have, and a free plan is worth a try. If it keeps running out, I decide for myself whether to pay. Hints: Think it through in chat, then let the tool do it. One job per conversation. If a search will find it, don't send the tool through the whole project.

Ask before moving on: Name one thing you wouldn't use AI for, and why.

Listen for: Something I'm practising, say, or material that mustn't leave the building. Any good reason will do.

Quick checks: 1. Usually not, unless I upload them or connect it. 2. It can keep trying until things pass, and it can also run something it shouldn't. 3. In a chat window, pasting in the lines that matter and making and running the changes myself.

Watch for four tools installed and each used once, a whole project searched to explain one idea, and no commit beforehand, so nobody can tell whose changes are whose.

### Explain it back

A friend says “the website's all I need”. What do you think? And when would you use a coding agent instead of a chat window?

For the AI only: It depends what they do. It's enough for learning ideas and changing small things, and tiring when a job runs across many files and needs its tests run again and again. That's when the agent earns its place.

### Next

Writing an AGENTS.md and a CLAUDE.md
