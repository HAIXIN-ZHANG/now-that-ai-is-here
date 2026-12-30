---
name: Homebrew and winget: install, update, remove
line: There are four installers in the Downloads folder. Nobody remembers which one was used.
need: Know what PATH is and can use which
time: 30 min
out: A list of who looks after what on this computer
checked: 2026-12-31
---
## Explanation

Sami wants to make some room on the computer and opens Downloads. In there are `setup.dmg`, `setup (1).dmg`, `setup (2).dmg`, and one with a name too long to read. Which of them was installed? Where did it go? Has there been a newer one since? They lie there and don’t say a word.

It isn’t like that on a phone. If you want something, you look for it in the shop. If there’s a newer one, you tap in one place. If you don’t want it any more, you hold your finger on it and it goes.

Somebody’s opened a shop like that for the little tools you type, too. The one you’ll meet most on a Mac is called Homebrew, and the command is `brew`.

### Have a look before you carry it home

Sami wants `wget`, a tool that fetches files from the internet. There’s no hurry to install it. `brew info` only looks, and changes nothing:

```text
$ brew info wget
==> wget: stable 1.25.0 (bottled), HEAD (Formula)
Internet file retriever
https://www.gnu.org/software/wget/
Not installed
…
==> Dependencies
Required (5): libidn2, libpsl, openssl@4, gettext, libunistring
```

I’ve left out a few lines in the middle. See first what it does and which site it belongs to, because a lot of things have names that look alike. Then see whether you’ve already got it. The last line says it isn’t coming by itself. It’s bringing five friends.

If that’s all right with you, now it’s `brew install wget`. A good many lines go past, the five first and then the one you asked for. Don’t close the window as soon as it stops. Sometimes there’s a bit at the end headed Caveats. That’s the shopkeeper calling after you: there’s one more thing to do, or a setting that has to go somewhere.

The word Formula at the end of the first line is for this kind of thing. It mostly has no window, and you use it by typing its name. The other kind’s called a cask. That’s mostly an app with an icon, such as VS Code, and you type a bit more to install one: `brew install --cask visual-studio-code`.

### Where did it go?

Take one that’s already installed, `git`:

```text
$ which git
/opt/homebrew/bin/git
$ readlink /opt/homebrew/bin/git
../Cellar/git/2.56.1/bin/git
```

`readlink` asks where a file really points. So all that’s in `bin` is a signpost. The thing itself is down in the `Cellar`, where everything has a room of its own by name and version. If you put it all together, they brew things from a formula, they come bottled, and they’re kept in casks in a cellar. Whoever chose the names had one idea and never went home.

It’s because all this is written down that it can be removed. Take away the signpost and empty the room. Anything you dragged home from the internet yourself, it’s never heard of, and it can’t help you with. That’s how those four installers ended up with nobody to claim them.

`/opt/homebrew` is where it lives on a Mac with an Apple chip. To find out where yours is, type `brew --prefix`, and it’ll tell you.

### When you update, say who

`brew outdated` lists what has a newer version. It may fetch the latest catalogue first, but it doesn’t touch your tools. To update one, give its name: `brew upgrade wget`.

With no name after it, it means something else: everything that has a newer one, change it. It’s five o’clock on Friday and there’s something you’ve still got to hand in. Don’t type that one now. Even with a name, a few of the things it needs, or that need it, may change along with it.

Don’t want it any more? `brew uninstall wget`. If nobody else needs the five that came with it, they’re shown out too. So is anybody left over from before that nothing needs any more. To see who that would be, add `--dry-run`, which gives you the names and doesn’t lift a finger. It doesn’t touch your own settings. Install the thing again in six months, and it’ll most likely be just the way you left it.

### If somebody’s already looking after it

Sami’s Node.js is looked after by nvm, and the project needs 24. One day, to save time, Sami typed `brew install node` as well. A few days later the project wouldn’t run:

```text
$ nvm use 24
Now using node v24.14.1 (npm v11.11.0)
$ node -v
v26.15.1
$ which -a node
/opt/homebrew/bin/node
/Users/sami/.nvm/versions/node/v24.14.1/bin/node
```

The first one says it’s changed to 24. The second one says, I’m 26.

Neither of them is lying. Both Node.js are there, and nvm changed the one in its own room. But on the PATH list Homebrew’s comes first, and when you type `node` you get whichever’s first. Who comes first mostly depends on whose lines are further down in a file like `~/.zshrc`. Today Homebrew won. Move a line, and it’s the other one.

It can happen more quietly than that. Sami may never have typed `brew install node` at all, only installed `eslint`. `brew info eslint` says that it brings a `node` with it. To find out who brought one in, ask `brew uses --installed node`.

From then on, whenever Homebrew updates, its `node` moves up to the next big version along with everything else. It won’t come and ask whether your project minds.

So before you install something, decide who’s going to look after it:

| What you’re installing | Who looks after it |
|---|---|
| Small tools you type, that have nothing to do with any project, such as `wget` | Homebrew |
| Things where a project needs a certain version: Node.js, Python | Something made for switching versions, such as nvm or uv |
| Packages only this project uses, such as `eslint` | The project itself, with `npm install --save-dev`, so that the version’s written down there |
| nvm itself | Install it the way its own page says. That page says installing it with Homebrew isn’t supported |

### Over on Windows

The shop there is called winget, and Windows 10 and 11 mostly have it already. `winget show` looks and `winget install` installs. `winget upgrade` with nothing after it only lists what has a newer version, which is exactly the opposite of brew. After installing, open the terminal again, or it won’t find the newcomer.

The table of who looks after what is just as good over there.

## Topic · Homebrew and winget: install, update, remove

### Before we start

1. Are you on a Mac or Windows? Is this computer your own, or does a company or a school look after it?
2. Have you ever typed `brew` or `winget`? How was Node.js installed on it?

If a company or a school looks after the computer, ask them before installing anything. If I'm not allowed to install, do only the looking parts of Steps 1, 3 and 4, and explain Steps 2 and 5 to me. Don't show me a way round it.

### Starting code

This is a small exercise of its own. `cd` to wherever you keep your practice folders, then have me run:

```bash
mkdir my-tools &&
cd my-tools &&
mkdir -p 2026/photos 2026/bills &&
touch 2026/photos/cat.jpg 2026/bills/water.txt tools.md &&
ls
```

These are a few empty folders and files for the new tool to look at. `tools.md` is the list I'm going to write.

### Quick checks

1. (Step 2) Before installing something, which command shows you what it is?
2. (Step 3) With nothing after `brew upgrade`, what gets updated?
3. (Step 4) There are two programs with the same name. Which one do you get when you type it? Which command tells you?

### Goals

- Install a small tool with Homebrew or winget, find out where it is, and remove it again.
- Before updating, see what's going to change.
- Say who should look after something, and not have two of them looking after Node.js.

### Leave out

Writing a formula, `Brewfile`, installing a database with Homebrew, and removing Homebrew altogether.

### References

<https://docs.brew.sh/Installation>
<https://docs.brew.sh/FAQ>
<https://docs.brew.sh/Manpage>
<https://github.com/nvm-sh/nvm>
<https://learn.microsoft.com/en-us/windows/package-manager/winget/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | See whether Homebrew is there (winget on Windows) and where it lives. If it isn't, install it the way the official site says | It prints a version number, and on a Mac I can say where `brew --prefix` is |
| 2 | Look at what `tree` is, then install it and use it once in `my-tools` | Before installing I can say what it does and whether it brings anybody with it. After that I see `my-tools` drawn as a tree |
| 3 | Find where `tree` really is. Then see what could be updated, without updating it | I can paste the path with the version number in it, and say how many things would change if I updated everything now |
| 4 | Find out who looks after Node.js and whether there are two. Write `tools.md` | `tools.md` has `tree`, Node.js, `prettier` and one more that I use, each with who looks after it and why |
| 5 | Remove `tree` and make sure it's gone | `which tree` can't find it, and `brew list --versions tree` prints nothing |

On Windows, use `jq` instead of `tree`. How to do it is in each step.

### Tutor notes and answer key (for the AI only)

- In this whole topic we install one thing and remove one thing, and it's the same thing. Don't update or remove anything that was already on my computer, and don't ask me to.
- Don't run `brew upgrade` without a name, or `brew cleanup`. If a lot of things could be updated, just note it down.
- If I already have `tree`, choose another small tool I haven't got for Steps 2, 3 and 5, and look at it together with `brew info` first.
- For Windows, go by the official pages. If they differ from what's here, tell me first.

**Step 1**

Homebrew is a tool that installs tools for you. It keeps a record of what's installed, where it is and whether there's a newer one.

If I haven't got it, go to `brew.sh` and use the line given there, or the official `.pkg` installer (only for Macs with an Apple chip). Before running a command copied from the internet, make sure it's the official site, and have me say in a sentence what it's going to do.

At the end of the install there are often two or three commands for adding Homebrew to PATH. Skip those and it'll say that `brew` can't be found.

If I'm stuck: `brew --version`. Then `brew --prefix`, which is usually `/opt/homebrew` with an Apple chip and `/usr/local` with an Intel one. On Windows, `winget --version`. If it isn't there, install App Installer from the Microsoft Store, the way the official page says.

On an older Mac, check first which systems and chips the official site supports now. If mine isn't one of them, don't force it. Show me how it goes and let me watch.

Ask before moving on: Does Homebrew know about an app I downloaded myself and dragged into Applications?

Listen for: No. It only looks after what came through its own hands.

**Step 2**

`brew info` and a name only looks. See three things: what it does, whether it's already installed, and how many others it brings.

`tree` draws a folder as a tree, and brings nobody with it. When I've had a look, `brew install tree`.

If I'm stuck: in `brew info tree`, the second line says what it does. After installing, type `tree` in `my-tools`. If the command isn't found, open a new terminal first.

Windows: `winget show --id jqlang.jq -e`, then `winget install --id jqlang.jq -e`. Open the terminal again and type `echo '{"seats":3}' | jq .seats`. If it says `3`, it works. `jq` takes things out of JSON, and there's a topic about it later on.

Ask before moving on: The shop also has a `tre`, with one letter fewer. What happens if I install that by mistake?

Listen for: I get something else altogether, for working with text. A name that looks right doesn't count, so read the sentence in `brew info` first.

**Step 3**

`which` says which one I get when I type a name. What Homebrew puts in `bin` is a signpost. The real file is in the `Cellar`.

`brew outdated` only lists, and leaves the tools alone. `brew upgrade tree` only touches the one I've named, along with whatever it needs or needs it. With nothing after it, it's everything.

If I'm stuck: `which tree`. Then `readlink "$(which tree)"` to see where it points, with the version number in the path. Then `brew outdated`, and count the lines.

Windows: `which jq` for where it is, `winget list --id jqlang.jq -e` for the version, and `winget upgrade` with nothing after it for the list of what could be updated.

Ask before moving on: The project's due tomorrow, and today I see twenty things that could be updated. Do I?

Listen for: There's no hurry to update them all. Leave alone whatever I need right now. If I do have to, name one at a time and try it afterwards. A security problem shouldn't wait long, but that's by name as well, and only that one.

**Step 4**

When two of them look after the same thing, one says it's changed, and the other's still standing in front.

`which -a node` lists every one on the PATH, and the first line's the one in use. With `.nvm` in it, nvm looks after it. With `homebrew` in it, Homebrew does. `/usr/local/bin/node` may have come from the official installer, or on an Intel Mac from Homebrew. `brew list --versions node` tells them apart.

If I'm stuck: `which -a node`, and count the lines. If `brew list --versions node` prints nothing, Homebrew hasn't installed one. If it does, `brew uses --installed node` shows who brought it. Write four lines like this: `tree: looked after by …, because …`.

If there are two, only write it down, with which one's in use now. Whether to take one away is for another day, once I've worked out what's using it. Leave it alone here.

Windows: `which -a node` works in Git Bash too, and then `winget list node`. For switching versions, fnm and nvm-windows are common.

Ask before moving on: `prettier` can be installed with Homebrew. Why put it in the project instead?

Listen for: The version has to go with the project, in `package.json` and the lock file, so that everybody gets the same one. Homebrew would bring another Node.js along as well.

One way `tools.md` could look:

```text
tree: Homebrew. Useful in any folder, nothing to do with a project
Node.js: nvm. Different projects need different versions
prettier: the project itself. The version's in package.json, so it comes out the same for everybody
VS Code: downloaded from its own site. It tells me when there's an update, so nobody else needs to
```

If Node.js came from the official installer, write that, and add a line about changing to nvm when there are more projects.

**Step 5**

It was written down when it was installed, so it can be removed cleanly.

Read the name again before pressing Enter. Only remove the one we installed. First `brew uninstall --dry-run tree`, which lists what it would remove. If that's only `tree`, then `brew uninstall tree`.

If it lists others, they were left over on my computer from before, and we don't touch them. Type `HOMEBREW_NO_AUTOREMOVE=1 brew uninstall tree` instead, which removes only `tree`.

If I'm stuck: type `which tree` afterwards. Then `brew list --versions tree`, and nothing printed is right. If I've grown fond of it and want to keep it, I can install it again. That's done as well.

Windows: `winget uninstall --id jqlang.jq -e`.

Ask before moving on: Installing `jq` brings along something called `oniguruma`. When I remove `jq`, what happens to that?

Listen for: If nothing else needs it, it goes too. That's the default. To see first, add `--dry-run`. We're only talking about this one. Don't run it.

### Quick check answers (for the AI only)

1. `brew info` and the name. On Windows, `winget show` and the name.
2. Everything that has a newer version, apart from what's been pinned with `brew pin`.
3. The one that comes first in PATH. `which -a` and the name lists them all, and it's the first line.

### Common mistakes (for the AI only)

- `command not found: brew` after installing Homebrew. The last bit, adding it to PATH, was skipped, or the terminal hasn't been opened again.
- Seeing an error about permission and adding `sudo`. Don't. Paste the whole error, and go by what `brew doctor` and the official site say. `brew doctor` only checks. It doesn't change anything.
- Taking `brew update` and `brew upgrade` for the same thing. The first only fetches the latest catalogue. The second changes what's installed.
- Removing something and thinking the settings have gone too. The ones in your own folder are mostly still there.
- Typing `tree` on Windows and getting the one that comes with the system. It has nothing to do with this one.

### Explain it back

1. A new colleague says, "All I did was install `prettier` with Homebrew. Why has my Node.js changed version?" Which two commands do you have them type, and what do you tell them?
2. Would you install Node.js with Homebrew?

For the AI only: `which -a node` shows how many there are and whose the first line is. `brew uses --installed node` shows who brought one in. `prettier` needs Node.js, so it came with one, and that one happened to end up in front. A package like this belongs in the project. For the second: not for project work. Homebrew keeps one version and moves it forward on upgrade. With nvm, each project gets the version it asks for.

### Next

What environment variables are
