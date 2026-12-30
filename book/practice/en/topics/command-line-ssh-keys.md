---
name: SSH keys: one stays home, one gets handed out
line: There are four padlocks on the farm gate. Undo any one of them and it opens.
need: Have pushed a repository to GitHub, and know about PATH and the current folder
time: 35 min
out: A pair of keys that belongs to this computer only, and a repository that’s stopped asking you to sign in
checked: 2026-12-31
---
## Explanation

There’s a chain round the gate at the bottom of the farm, and it isn’t held by one padlock. It’s held by four, each hooked through the next, so that the padlocks are links in the chain themselves.

One’s the farmer’s. One belongs to the woman who keeps her beehives up by the creek. One’s for the power company, and one’s for Wren, who comes on Sundays to photograph birds. Whoever turns up undoes their own. The chain comes apart at that link, and the gate opens. On the way out they click it shut again.

There are four people and four keys, and nobody’s ever seen anybody else’s.

### What you hand out is the padlock

When you push code to GitHub, or sign in to a computer a long way off, it’s often done like this. It’s called an SSH key. Make one, and you get two files:

```text
$ ssh-keygen -q -t ecdsa -b 384 -C "wren-laptop" -N "" -f key
$ ls
key
key.pub
```

The one without `.pub` is the private key. That’s the key. It stays on your computer and doesn’t go anywhere. The one with `.pub` is called the public key, and the name doesn’t help, because it’s much more like the padlock. Anybody can look at it, and you can hang it on any gate you like. Nobody can open anything by looking at a padlock.

If you can’t tell which is which, read the first line:

```text
$ head -1 key
-----BEGIN OPENSSH PRIVATE KEY-----
$ cut -c1-40 key.pub
ecdsa-sha2-nistp384 AAAAE2VjZHNhLXNoYTIt
```

If it says PRIVATE, don’t send it to anybody, and don’t paste it to an AI. The `.pub` one is a single line all told, and at the end is the name you gave when you made it. Here that’s `wren-laptop`.

`-N ""` means there’s no passphrase on this key. That’s only for showing you. For one you’re really going to use, leave that bit out, and it’ll ask you to think of a passphrase. If the laptop goes missing, whoever finds it has the key file, and is still one sentence short.

### At the gate

You paste the public key into your settings on GitHub, and your padlock’s on the gate. Every time you come after that, the other side sets you a puzzle that only the private key can answer. Get it right, and in you go. The private key itself never leaves your computer. Anybody listening on the way hears an answer, and next time it’s a different puzzle.

So you don’t have to sign in any more. The passphrase is for your own computer, and it isn’t sent to GitHub.

A server at work goes the same way. There’s a file on it called `authorized_keys`, with one padlock on each line.

### It has to show you who it is, too

The first time you go, it stops and asks:

```text
The authenticity of host '…' can't be established.
```

After that there’s a string that starts with `SHA256:`. It’s the fingerprint of the gate you’re standing at. A lot of people type `yes` without looking. The first time Wren went to the farm, she checked the number on the letterbox, because otherwise she’d have hung her padlock on somebody else’s gate. GitHub has its fingerprints on its own site. Look at them once, and if they’re the same, type `yes`. It remembers, and won’t ask again.

One day a great big notice may jump out at you saying `REMOTE HOST IDENTIFICATION HAS CHANGED`. The fingerprint isn’t the one it wrote down. They may really have changed it, or it may not be them standing there. Look on the official site, or ask whoever looks after the server. Don’t delete the old record because a page on the internet says so.

### New bees

They did change a padlock once. The woman with the bees moved away and sold the hives on.

The new man brought his own padlock and clicked it into the chain. He went in and out with it twice, to be sure. Only then did they take hers off. There wasn’t a day when somebody couldn’t get in, and nobody laid a finger on the other three.

They didn’t take the wrong one off, either. Every one of the four has a name on it, in white paint.

### It won’t open

| What you see | Most likely |
|---|---|
| `Permission denied (publickey)` | Your padlock isn’t on the other side, or you’ve got the wrong key out. See whether the public key’s been pasted in, then see which account you’re using. |
| `UNPROTECTED PRIVATE KEY FILE!` | Other people on this computer can read your private key, and SSH won’t use it. Type `chmod 600` and the file name, so that only you can. |
| `already exists. Overwrite (y/n)?` | There’s already a key by that name. Type `n`. With `y`, the old one’s gone, and so is every gate it opened. |

## Topic · SSH keys: one stays home, one gets handed out

### Before we start

1. Are you on a Mac or Windows? Does anybody else use this computer?
2. Have you got a practice repository you can push to GitHub? Do you sign in through the browser now, or some other way?
3. Have you ever made an SSH key?

If it's a work computer, or a GitHub account that your work looks after, ask first whether they have rules of their own.

### Starting code

Use any practice repository that I've already pushed to GitHub. Don't make a new one. Go into its folder, then have me run:

```bash
git remote -v
ls ~/.ssh
```

If the second one says there's no such folder, that's fine. It means I've never made one.

I must never paste what's inside the private key, or the passphrase, to you. All you ever need to see is the file that ends in `.pub`, and the few lines of an error.

### Quick checks

1. (Step 2) `id_ecdsa` and `id_ecdsa.pub`. Which one can you send to somebody?
2. (Step 3) The first time you connect, it asks whether you trust this host. What do you do before typing `yes`?
3. (Step 4) You've got a new computer. What's wrong with copying the old private key across?

### Goals

- Say what each of the two is, and which one mustn't leave the computer.
- Push to GitHub with SSH, having checked the fingerprint the first time.
- Say what to do first and what to do last when you change computers.

### Leave out

Signing commits with a key, hardware keys, two GitHub accounts on one computer, and running an SSH server.

### References

<https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent>
<https://docs.github.com/en/authentication/connecting-to-github-with-ssh/adding-a-new-ssh-key-to-your-github-account>
<https://docs.github.com/en/authentication/connecting-to-github-with-ssh/testing-your-ssh-connection>
<https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints>
<https://docs.github.com/en/authentication/troubleshooting-ssh/using-ssh-over-the-https-port>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | See how things are now: what kind of address the repository has, and whether there are old keys on the computer | I can say whether the address starts with `https://` or `git@`, and whether there are files in pairs in `~/.ssh` |
| 2 | Make a pair the way GitHub's official page says, with a passphrase, and with the name of this computer | Both files are there. `ssh-keygen -lf` and the public key file prints one line, with the name I gave near the end |
| 3 | Paste the public key into GitHub, check the fingerprint, and connect once | I see `You've successfully authenticated` |
| 4 | Change the practice repository to its SSH address and push once. Then write down the four things to do when changing computers | It went up without signing in through the browser. I can give reasons for the order of the four |

### Tutor notes and answer key (for the AI only)

- Go by the commands on GitHub's official page on the day. If they differ from what's here, follow the official page and tell me where it's different.
- If `BEGIN OPENSSH PRIVATE KEY` is in anything I paste, stop at once. Treat that key as leaked and don't use it again. Have me make a new pair, and delete that public key from GitHub if it's already there.
- Don't change, delete or overwrite any keys I already have.

**Step 1**

With `https://`, a browser or a sign-in tool shows that it's me. With `git@`, an SSH key does. Both are fine, and neither's more proper than the other.

See first whether there are old ones. They come in pairs, one with `.pub` and one without. `known_hosts` isn't a key. It remembers which hosts I've been to.

If I'm stuck: the start of the address is in `git remote -v`. Look for `.pub` in `ls ~/.ssh`. If there's an old one, `ssh-keygen -lf` and the path of the `.pub` file shows the name near the end.

Ask before moving on: The old one still works. Can I just use it?

Listen for: If it was made on this computer and has a passphrase, yes, and in Step 2 I only look. If I can't say where it came from, make another pair with a different file name.

**Step 2**

You always make a pair. The one without `.pub` is the key, and it stays. The one with it is like a padlock, and gets handed out.

On 31 December 2026 the official page says `ssh-keygen -t ecdsa -b 384 -C "your_email@example.com"`. In the quotes they put an email. A name such as `practice-laptop` is fine too. It's only a note, and whoever sees the public key can read it.

It asks three things. Where to put it: press Enter for the usual place. The passphrase: nothing appears on the screen while I type, and that isn't a fault. Then the passphrase once more.

If I'm stuck: if it says `already exists`, type `n` and use another file name, such as `~/.ssh/github_laptop`. With a name that isn't the usual one, I have to put `IdentityFile` in `~/.ssh/config`, the way the official page says. If I don't want to type the passphrase every time, hand it to ssh-agent, the way the official page says. A Mac can keep it in the keychain, and what to do on Windows is on the same page.

Ask before moving on: Is the passphrase the same thing as my GitHub password?

Listen for: No. It only locks this file on my own computer and doesn't get sent anywhere. If I forget it, nobody can get it back, and I have to make a new pair.

**Step 3**

What gets pasted is the whole line in `.pub`, from the beginning to the name at the end.

On GitHub: my picture at the top right, Settings, SSH and GPG keys, New SSH key. The type's Authentication Key, and the title says which computer it is. I click all of this myself.

Then `ssh -T git@github.com`. The first time, it asks whether I trust it. Have me open the official page with the fingerprints, compare the first few and the last few characters one by one, and type `yes` when they're the same.

If I'm stuck: an extra space or a line break is enough for it not to know me. Copy it again, with `pbcopy < ~/.ssh/id_ecdsa.pub` on a Mac or `clip < ~/.ssh/id_ecdsa.pub` in Git Bash. For `Permission denied (publickey)`, type `ssh -vT git@github.com` and see which keys it tried. If nothing happens for a long time, the network may not allow port 22. Go through 443, the way the official page says.

Ask before moving on: It says it worked, but that it doesn't provide shell access. Is that bad news?

Listen for: No. GitHub only takes code. It never lets anybody sign in and type commands.

**Step 4**

The key works, but the repository still remembers the old address, so that has to change.

On the repository's page, click Code, choose SSH, and copy the address that starts with `git@github.com:`. Then `git remote set-url origin` and the new address. How we get there has changed. It's still the same repository.

If I'm stuck: afterwards, check the account and the repository name with `git remote -v`. Change a line in the README, commit and push. If the push doesn't work, I can change back to the `https://` address and carry on. Nothing's broken.

Have me write the four things for changing computers before you compare. Make a pair on the new computer. Add the public key to GitHub. Push once to be sure it works. Only then delete the old computer's.

Ask before moving on: The old computer's been lost. Is it still the same order?

Listen for: No. First go to GitHub and delete that one, then set up the new one in my own time. With a lost key, every minute sooner is better.

### Quick check answers (for the AI only)

1. The one with `.pub`.
2. Open the page with the fingerprints on the official site and compare.
3. Both computers have the same key. If the old one's lost or given away, you can't tell which to stop.

### Common mistakes (for the AI only)

- Pasting the one without `.pub` into GitHub, or sending it to a colleague. Treat it as leaked and make a new one.
- Making several pairs and not knowing which one SSH uses. `ssh -vT git@github.com` writes them out one by one.
- Putting the private key inside the repository's folder, so that it gets committed.
- Seeing two places to add one on GitHub: in the account's settings, and under Deploy keys in a single repository. Here we use the account's.
- Saying the private key "gets sent over to be checked". Only an answer's sent. The private key never leaves.

### Explain it back

1. A colleague's going to give you access to a server, and says, "Send me your key." Which one do you send, and what do you say?
2. You got a new laptop. What do you do about your SSH key?

For the AI only: Send only the line in `.pub`, and say which computer it's from. If they want the one without `.pub`, don't send it, and ask them to look again. For the second: generate a new key on the new laptop and add its public key to GitHub. Once a push works, remove the old laptop's key. Don't copy the private key across, so that each machine can be switched off on its own.

### Next

The port's taken: see who it is before you shut anything down.
