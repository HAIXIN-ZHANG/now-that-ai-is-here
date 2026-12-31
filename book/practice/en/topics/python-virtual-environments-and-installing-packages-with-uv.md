---
name: Virtual environments, and installing packages with uv
line: You installed a package for this project, and the one next door broke.
need: Change folders in a terminal, and have run a Python file
time: 35 min
out: Two small projects that each carry their own packages and leave each other alone
where: python-practice
checked: 2026-12-30
---
## Explanation

There’s a shelf in the office kitchen, and on it there’s a jar that says COFFEE. You put it there. It’s decaf. Somebody finds it a bit feeble, buys the strong stuff, and tips yours out to make room. The jar still says COFFEE.

The next afternoon you make a cup the way you always do. At three in the morning you’re looking at the ceiling.

There was nothing wrong with how you made it. What was on the shelf had changed.

When everybody installs Python packages into the same place, it goes this way sooner or later. A shelf has room for one jar of each name. Last year’s script needs the old version, today’s project needs the new one, and whichever’s installed second pushes the other off. You didn’t touch last year’s script. It broke all by itself.

### A little kitchen for each project

If you’ve used Node.js this may not have crossed your mind. `npm install` puts packages in the project’s own `node_modules` unless you say otherwise, so everyone’s had their own place from the day they were born. Python’s older than that and never got the habit. You have to put up the wall yourself. The room behind it is called a virtual environment.

It sounds grand. It’s a folder in your project, usually called `.venv`. Inside there’s a way in to Python, and the packages that belong to this project and nobody else. Go in by that door and Python looks for packages on that shelf only.

Which kitchen are you in? Python can tell you itself:

```python
import sys

print(sys.prefix != sys.base_prefix)
```

Run it with the computer’s own Python and it prints:

```text
False
```

`sys.prefix` is where you are now. `sys.base_prefix` is where the original Python lives. If they’re the same you’re standing in the shared kitchen. From inside a virtual environment they’re different and you get `True`. Next time you’re thinking “but I installed it”, ask this first. It’s a good deal quicker than installing it three more times.

### uv runs the errands

Build a room, install the packages, write down the versions. That used to be three jobs and two or three tools. A lot of people now use one called uv for the lot. It doesn’t come with Python, so you install it once.

Say you’re making a little thing that turns “1536000 bytes” into something a person would say. There’s a package called `humanize` that does just that. Here’s the whole business:

```bash
uv init --bare file-size
cd file-size
uv add humanize
uv run size.py
```

The first line makes a `file-size` folder with a `pyproject.toml` in it, which does much the same job as `package.json`. `--bare` means that’s all you want, and it can keep the sample files.

The third line does the most. It builds `.venv`, installs the package into it, adds a line to `pyproject.toml` and writes a `uv.lock`.

`size.py` in the fourth is a file you’ve written yourself. Putting `uv run` in front means run it in this project’s own room. You don’t have to walk in first, and you don’t have to remember to walk out.

### The shopping list and the receipt

`pyproject.toml` and `uv.lock` both say what’s installed, but they’re saying different things.

`pyproject.toml` is the shopping list. I want `humanize`, this version or newer. `uv.lock` is the receipt. It says exactly which version you came home with that day, and everything that came along with it, item by item. You may have asked for one thing and find several on the receipt, because packages use other packages.

And `.venv`? That’s the shelf, stocked from the receipt. You can throw the whole thing out. Type `uv sync` and it’s stocked again, with the same versions as before.

So it’s the list and the receipt that go into Git. `.venv` doesn’t. It’s big, and it’s no use on another computer. When uv builds it, it leaves a `.gitignore` inside so Git doesn’t see it. A colleague fetches the project, runs `uv sync`, and their shelf’s stocked too.

### The way older tutorials do it

Look through a few tutorials and you’ll probably meet these:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install humanize
```

Put up the wall, walk in, install the package. It’s the same job with the tools that come with Python. In Git Bash on Windows the first line starts with `python` and the second is `source .venv/Scripts/activate`. The folder has a different name there.

“Walking in” only counts for the terminal window in front of you. Close it, or open another, and you’re back in the shared kitchen. A good many cases of “it worked yesterday” come apart at exactly that spot. `uv run` finds the right door every time, and that’s what it’s saving you.

Don’t mix the two in one project. Anything you slip in with `pip` isn’t on the list and isn’t on the receipt. It’ll run beautifully for you, and whoever fetches it will be one short.

### Installed, and yet it isn’t

| What you see | What it usually is |
|---|---|
| `uv: command not found` | You’ve only just installed uv and the terminal hasn’t heard. Close it and open it again. |
| `ModuleNotFoundError`, but you did install it | It’s installed in one room and you’re running in another. Did you leave off `uv run`? |
| It runs in the terminal, but VS Code underlines the `import` | The editor’s picked another Python. Find `Python: Select Interpreter` in the command palette and choose the one with `.venv` in it. |
| `uv add` can’t find the package | The name may be misspelt. Don’t guess. Look it up on pypi.org first. Some people put bad things under names that look nearly right. |

### Two lines at the start of every project

When you write an API with FastAPI, you begin by making the project and typing `uv add`. The official packages for calling a model go in the same way. When it’s time to put it on a server, that machine has never seen your computer. All it’s got is the list and the receipt, and it stocks the same shelf.

As for the kitchen, there’s a strip of tape down the middle of the shelf now. Left side yours, right side theirs. That’s a virtual environment of sorts.

## Topic · Virtual environments, and installing packages with uv

### Before we start

1. Are you on Mac or Windows? What does `uv --version` say?
2. Have you used `npm install`? Where did the packages go?

### Starting code

If uv isn't there, install it once. This puts software on my computer, so I type it myself, and tell me first what the line does: it fetches the installer from uv's own site and runs it. I can also open [the official installation page](https://docs.astral.sh/uv/getting-started/installation/) and choose another way. On a work computer I should ask whether I'm allowed to first.

- Mac: `curl -LsSf https://astral.sh/uv/install.sh | sh`, or `brew install uv` if I already use Homebrew.
- Windows: `winget install --id=astral-sh.uv -e`

Close the terminal afterwards, open it again and type `uv --version`.

Then go to wherever you keep your practice work and use this folder. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

### Quick checks

1. (Step 2) What does `uv add` do for you?
2. (Step 3) Two projects need different versions of the same package. What do you do?
3. (Step 4) Which of `.venv`, `pyproject.toml` and `uv.lock` go into Git?

### Goals

- Make a project with uv, install a package and run it.
- Say what a virtual environment keeps apart, and how to tell whether you're in one.
- Say what `pyproject.toml`, `uv.lock` and `.venv` are each for, and which go into Git.

### Leave out

Publishing your own code as a package, moving over from `requirements.txt`, packages you only need while developing, and changing Python versions with uv.

### References

<https://docs.astral.sh/uv/getting-started/installation/>
<https://docs.astral.sh/uv/guides/projects/>
<https://docs.astral.sh/uv/concepts/projects/init/#creating-a-minimal-project>
<https://docs.astral.sh/uv/concepts/projects/layout/>
<https://docs.python.org/3/library/venv.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | In `python-practice` type `uv init --bare uv-try`, go into `uv-try` and see what's there | There's only a `pyproject.toml`. You can find `dependencies` in it, and it's empty for now |
| 2 | Make `show.py` (the AI gives you what goes in it). Run `uv run show.py`, then `uv add rich`, then run it again | First `No module named 'rich'`, then green text, a version number and a path ending in `.venv`. You can say how many packages are in `dependencies` and why there are more in `uv.lock` |
| 3 | Go back to `python-practice`, make a second project called `uv-old`, install `"rich<15"`, copy the same `show.py` into it and run it in both | Two different versions and two different paths. The version in `uv-try` hasn't changed |
| 4 | In `uv-try` delete `.venv`, type `uv sync` and run `show.py` again | The version is the same as before you deleted it. You can say which files go into Git and why |

### Tutor notes and answer key (for the AI only)

**Step 1**

`uv init` makes a new project and `--bare` asks for the one file you can't do without. `pyproject.toml` says what the project is called, which Python it wants and which packages, much like `package.json`. Hints in order: the name goes last, `uv init --bare uv-try`. Go in with `cd uv-try`, then `ls`. Open the file in the editor and look for `dependencies`.

Ask before moving on: Is there a `.venv` yet?

Listen for: No. It's built the first time you use `uv run`, `uv add` or `uv sync`. You need `ls -a` to see names that start with a dot.

**Step 2**

Give me this `show.py`. I don't have to write it:

```python
import sys
from importlib.metadata import version

import rich

rich.print("[bold green]The environment is ready[/bold green]")
print(version("rich"))
print(sys.prefix)
```

`rich` is a package that puts colour in terminal text. `version("rich")` says which version is installed and `sys.prefix` says which room it's using. The essential point: `uv add` does four things at once. It builds `.venv` if there isn't one, installs the package, writes it in `pyproject.toml` and records the exact version in `uv.lock`. Hints in order: the first error is meant to happen, so read its last line. Type `uv add rich` and run it again. Search `uv.lock` for `[[package]]` and count them. Besides `rich` it lists the packages `rich` needs and this project itself. The count changes with the version, so don't check me against a number.

Ask before moving on: What happens if you leave off `uv run` and type `python3 show.py` (`python show.py` on Windows)? Guess first, then try it.

Listen for: Probably `No module named 'rich'` again, because that's the computer's Python and not the one in this room. If `rich` was once installed outside, it runs, but the path has no `.venv` in it.

**Step 3**

Go back to `python-practice` with `cd ..` and check with `pwd` before making the second one. The essential point: each project has its own `.venv`, so the same package can be there in two versions and neither pushes the other out. `"rich<15"` needs its quote marks or the terminal reads `<` as something else. When this prompt was written the latest was 15.0.0. If even the newer side gives me less than 15, look at the number `uv-try` prints and use one below it. Hints in order: `uv init --bare uv-old`, then `cd uv-old`. `uv add "rich<15"`. From inside `uv-old`, copy with `cp ../uv-try/show.py .`.

Ask before moving on: What would happen to these two projects if everything went into the computer's shared Python?

Listen for: There's only room for one version. The later install replaces the earlier one, and one of the projects may break.

**Step 4**

Write down the current version first. The only thing to delete is the `.venv` inside `uv-try`. It was stocked from the list and can be stocked again. Have me type `pwd` before deleting, and go on only when it ends in `uv-try`. The command is `rm -r .venv`. Explain that `-r` means everything inside it too, and that it doesn't go to the bin. The essential point: `pyproject.toml` is what you want, `uv.lock` is exactly which versions, and `.venv` is the installed stuff. The first two go into Git and `.venv` doesn't. Hints in order: look with `ls -a` once it's deleted. `uv sync` installs what `uv.lock` says. Run it again and compare it with what you wrote down.

Ask before moving on: A colleague gets `pyproject.toml` but not `uv.lock`. What's the difference?

Listen for: It installs, but the versions may be newer than yours. They could have a problem you've never seen.

### Quick check answers (for the AI only)

1. Builds the virtual environment if there isn't one, installs the package, writes it in `pyproject.toml` and records the exact version in `uv.lock`.
2. Make each its own project, with its own `.venv`.
3. `pyproject.toml` and `uv.lock` do. `.venv` doesn't.

### Common mistakes (for the AI only)

- Making `uv-old` inside `uv-try`. uv takes them for one family sharing an environment and the versions don't come out right. Go back out and make it alongside.
- Giving the project folder the same name as the package, such as `rich`. A project can't depend on a package with its own name, so `uv add` reports an error. Choose another name.
- Typing `pip install` inside a uv project. Whether or not it goes in, it isn't on the list, so next time it's gone. Use `uv add`.
- Windows says `.venv` is in use when you try to delete it. VS Code or another terminal is holding it. Close that first.

### Explain it back

You've got the project on a new computer and there's no `.venv`. What do you do, and why is that enough? Why use a virtual environment for each project?

For the AI only: Install uv and type `uv sync` in the project. `pyproject.toml` and `uv.lock` record which packages and which versions, so installing from them gives the same set. With an environment each, every project has its own packages and versions, and installing something for one can't break another.

### Next

Variables, strings and indentation
