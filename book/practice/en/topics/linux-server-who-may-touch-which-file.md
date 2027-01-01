---
name: Who may touch which file: no more 777
line: With the door off, it was much easier to get things out. The good sherry went too.
need: Can log in to a server, and have started a container with Docker
time: 50 min
out: A folder where you’ve tried who should get in and who shouldn’t, and a small table that says why
where: courts-files
checked: 2026-12-31
---
## Explanation

Under the netball clubrooms there’s a store, seven steps down. There’s a list on the door that says what’s in it.

Bev looks after the store. What’s in it belongs to the club. People who’ve only come to watch can stand out in the car park, and they don’t get in.

Linux sorts people into the same three kinds, and only those three.

### The labels on the jars

```text
$ ls -l
total 12
-rw-r----- 1 bev club 15 Dec 30 21:30 chutney
-rw-r----- 1 bev club 15 Dec 30 21:30 onions
-rw------- 1 bev club 27 Dec 30 21:30 sherry
```

There are two names in the middle. `bev` is the owner, and `club` is a group with everybody from the club in it. In the row at the front, the first box says what sort of thing it is. A dash is a file and `d` is a folder. The nine after that go in threes: what the owner can do, what people in the group can do, and what anybody else can do.

`r` is look, `w` is change, and `x` is run it as a program. If they can’t, there’s a dash.

Bev can change the chutney and the onions. People from the club can look, and nobody else can. The sherry’s for Bev and nobody but Bev. Minh’s in the club, and had a go:

```text
$ cat onions
Pickled onions
$ cat sherry
cat: sherry: Permission denied
```

Sometimes it’s written in numbers, and that says the same thing. Looking is 4, changing is 2, running is 1. Add them up, and there’s one number for each kind of person. `640` is the row with the chutney, and `600` is the one with the sherry.

### The one on the door is different

A folder has the nine boxes too, only they mean something else.

`r` is being able to read the list on the door. `x` is being able to go down the steps. `w` is being able to put things in, and also to throw them out.

Once the club had only been left the `r` on the door. Minh read out the whole list, three things, clear as anything, and couldn’t get down there:

```text
$ ls /srv/store
chutney
onions
sherry
$ cat /srv/store/onions
cat: /srv/store/onions: Permission denied
```

So when a file won’t open, don’t only stare at its own label. Go through the doors one by one, starting from the outside. If one of them has no `x`, it doesn’t matter how generous they’ve been further in.

`w` is odder still. Minh can’t open the sherry. But the door lets Minh throw things out, and so the whole bottle can go:

```text
$ rm -f sherry
$ ls
chutney
onions
```

It didn’t complain. Whether you can delete something depends on the folder it’s in, and not on the thing itself.

### A new jar

Minh made a jar of something and put it in the store. Its label says the owner’s Minh, and the group’s whatever Minh’s own is, which needn’t be `club`.

Bev went down and couldn’t open it.

Whoever puts it there owns it to start with. That’s the rule. If you want everything people put in there to belong to `club`, you need one more thing on the door, and then an `x` in `ls -l` turns into an `s`. From then on, whoever puts it there, the group goes with the door.

### They took the door off

One year Bev went to stay with her daughter for a fortnight, and so that nobody’d have any trouble getting things out, she had somebody take the door off.

It really was no trouble. That’s what `chmod -R 777` does. Owner, club and anybody else can look, change and run, all of it, from this folder right down to the bottom. A lot of people online will tell you to type it, because it does work. It works so quickly that you never find out which box was wrong.

If one box is wrong, change that box. If it’s the wrong person, change the owner with `chown`. If it’s the wrong label, change the letters with `chmod`. If several people need to share, make a group for them.

When Bev came back and wanted the door on again, there was something else to think about. Anybody at all had been down there in that fortnight. If there’s a password in one of the files, then once the door’s back on, the password has to be changed too, because you don’t know who’s seen it.

### The one that labels don’t stop

root doesn’t read labels. root can open any door there is.

So if you try it as root and it opens, that doesn’t count. Try it as whoever’s really going to open it. A site is a somebody too. It has its own account, and that’s most likely not you, and not root either. This happens a lot: you put a file there as root, it looks fine, and the site says it can’t open it, because that jar belongs to root now.

It’s also why the site itself shouldn’t run as root. If somebody tricks it one day, the harm it can do is only what its own account is able to do.

Bev’s brother-in-law put the door back on. When he’d finished he nailed up a sign as well. THE SHERRY’S GONE. STOP LOOKING.

Somebody’s chalked underneath it: Who was it?

## Topic · Who may touch which file: no more 777

### Before we start

1. Am I on a Mac or on Windows? Does `docker version` print both a Client and a Server part?
2. Have I ever run into `Permission denied`? How did I get past it?
3. On my own computer, am I usually root?

A container plays the server, so there's nothing to pay, and it can't touch the files on my own computer. If `node:24-slim` hasn't been used here before, it has to be downloaded first, over 300 MB.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Priti: I moved the site to another folder yesterday, as root, and then
it said it couldn't save photos.
I ran chmod -R 777, and it was fine.

Lou: 777 means anybody can change it, and the file with the password's
in there too. Take that back today. This is what we want:
- the site itself, which runs as courts, can read the password and
  save photos, and can't change its own code
- the front desk people, in a group called desk, can look at photos
  and add photos, and can't see the password
- nobody else even needs to know which photos there are
```

`cd` to wherever you keep your practice folders, make a file called `make-files.mjs`, and save this in it exactly as it is:

```js
import { mkdirSync, writeFileSync } from 'node:fs';

const root = 'courts-files';
mkdirSync(root); // If the folder is there already, stop here and overwrite nothing

writeFileSync(root + '/Dockerfile', `FROM node:24-slim
RUN useradd --system courts && groupadd desk && useradd --create-home --shell /bin/bash --groups desk omar
COPY app.mjs secret.env /srv/courts/
COPY try.sh /root/try.sh
RUN mkdir /srv/courts/photos && echo Court 3 > /srv/courts/photos/court-3.txt && chmod -R 777 /srv/courts
CMD ["sleep", "infinity"]
`);
writeFileSync(root + '/app.mjs', `console.log('Badminton hall, online booking');\n`);
writeFileSync(root + '/secret.env', `DB_PASSWORD=made-up-only\n`);

// Really try each one, without looking at the letters
writeFileSync(root + '/try.sh', `cd /srv/courts
try() {
  if runuser -u "$1" -- bash -c "$3" >/dev/null 2>&1; then echo "can     $1 $2"; else echo "cannot  $1 $2"; fi
}
try courts 'read the password' 'cat secret.env'
try courts 'save a photo' 'echo a > photos/try-1.txt'
try courts 'change the code' 'test -w app.mjs'
try courts 'swap the code' 'touch new.mjs && rm new.mjs'
try omar 'look at the photo the site saved' 'cat photos/try-1.txt'
try omar 'add a photo' 'echo b > photos/try-2.txt'
try courts 'look at the photo the desk added' 'cat photos/try-2.txt'
try omar 'read the password' 'cat secret.env'
try omar 'change the code' 'test -w app.mjs'
try nobody 'see which photos there are' 'ls photos'
rm -f photos/try-1.txt photos/try-2.txt
`);
console.log('Done. Now: cd ' + root);
```

First see whether anybody's using the name `courts-files`. Both commands should only show headings:

```bash
docker ps -a --filter "name=^courts-files$"
docker images courts-files
```

If there's one from the last time you did this page, clear it up as in “Clean-up” below and start again. If it's something else, don't start it and don't delete it. Choose another name, and change it everywhere below.

Then type these one line at a time:

```bash
node make-files.mjs
cd courts-files
docker build -t courts-files .
docker run -d --init --name courts-files --hostname courts-1 courts-files
docker exec -it -w /srv/courts courts-files bash
```

The last one's you logging in. This time you're root as soon as you're in, because it's other people's permissions you'll be changing. Run `bash /root/try.sh`. It tries ten things as different people, and prints can or cannot.

### Quick checks

1. (Step 1) `-rw-r--r-- 1 lin shop price.txt`. Theo isn't lin, and isn't in the shop group either. Can Theo look at it? Change it?
2. (Step 2) A file says `600`, and the owner's root. The site runs as `web`. Can it read it? How would you change that?
3. (Step 3) You can look at a file but not change it. You can write to the folder it's in, though. Can you delete it?

### Goals

- Read the ten boxes in `ls -l`, say what each of the three kinds of people can do, and say what `x` means on a folder.
- Use `chown`, `chmod` and one group to open only the boxes that should be open.
- Try it as whoever's really going to use it, and not as root.

### Leave out

Setting up `sudo`, ACLs, SELinux and AppArmor, and permissions on Windows.

### References

<https://man7.org/linux/man-pages/man1/chmod.1.html>
<https://man7.org/linux/man-pages/man1/chown.1.html>
<https://man7.org/linux/man-pages/man7/path_resolution.7.html>
<https://man7.org/linux/man-pages/man7/inode.7.html>
<https://man7.org/linux/man-pages/man1/runuser.1.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at `ls -la`, then run `try.sh`. Turn Lou's three points into ten lines of can and cannot, and hold them up against what there is now | You can say which lines are wrong now, and which thing has to be taken back first |
| 2 | Change the code and the password: who's the owner, which group, which numbers | The site can read the password and can't change the code. Omar can do neither |
| 3 | Change `photos`. The site and the desk both need to add to it, and each needs to see what the other adds. Nobody else can see even the names | All ten lines of `try.sh` are right |
| 4 | Write a small table: three things, whose they are, which group, which numbers and why. Then answer Priti in a few sentences | You can say why it “was fine” on the day of the 777. It says the password has to be changed |

### Clean-up

It costs nothing, but the container's still running. `exit` first, and on your own computer run `docker rm -f courts-files` and `docker rmi courts-files`. Delete only those two, both made this time.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Every time, have me say which lines are going to change first, and then run `try.sh`.
- If I'm about to type 777 again, have me say which box is missing first.
- In the container I'm root, and every command really changes something. Only touch what's in `/srv/courts` and nothing anywhere else. Before typing `-R`, type `pwd`.

**Step 1**

Say first: see who can do what now, and only then change anything.

I should see: all ten lines of `try.sh` say can. `ls -la` is `rwxrwxrwx` everywhere, and the owner's root for all of it.

Five lines should say can: the site reads the password, saves a photo and looks at the one the desk added, and Omar looks at the one the site saved and adds one. Five should say cannot: the site changes the code and swaps the code, Omar reads the password and changes the code, and `nobody` sees the photos.

The first to take back is `secret.env`. Every minute it's left is another minute that anybody can read it.

Hints in order: first cut the ten boxes into 1, 3, 3 and 3. `id omar` shows which groups Omar's in. `nobody` is an account in the system that isn't supposed to have anything, so it can stand in for everybody else.

Ask before moving on: What does the `x` in `777` mean for `secret.env`?

Listen for: That it can be run as a program, which makes no sense for a file with a password in it. It shows that whoever typed it hadn't thought about what it was.

**Step 2**

Say first: the code belongs to root, and the site can only look. Then even if somebody tricks the site one day, it can't change itself.

Always do: `chown -R root:root /srv/courts` first, then `chmod 755 /srv/courts` and `chmod 644 app.mjs`. For the password, `chown root:courts secret.env` and `chmod 640 secret.env`.

I should see: `-rw-r--r-- root root app.mjs` and `-rw-r----- root courts secret.env`. In `try.sh`, changing the code, swapping the code and Omar reading the password have all turned into cannot. The lines about photos aren't right yet, because `photos` is still 777. That's the next step.

Hints in order: why isn't the password `600` for root? Because then the site can't read it either. Why not make the site the owner of the password? An owner can change the label on their own things. “Swap the code” depends on whether the folder around it can be written to, not on `app.mjs` itself.

Ask before moving on: If you only change `app.mjs` to `644` and leave the folder around it at `777`, is that enough?

Listen for: No. It can't be changed, but it can be deleted, and another one with the same name put in its place.

**Step 3**

Say first: both of them need to add things, and both need to see what the other's added. Think about who's the owner first, and who's the group.

Always do: `chown -R courts:desk photos`, `chmod 2770 photos`, `chmod 640 photos/*`. The 2 at the front makes whatever's put in there take the group `desk`. Without it, what Omar adds would have Omar's own group.

I should see: `drwxrws--- courts desk photos`, with the group's `x` turned into an `s`. The ten lines of `try.sh` are the same as the ones I wrote down in step 1.

Hints in order: try `770` without the 2 first, and see what group the one Omar added has. The one the site adds is `644` by default, so people in the group can see it. The site isn't in the `desk` group, so for the one Omar adds, it goes by the last three boxes. What keeps everybody else out is that the last three boxes on the folder are all empty. It isn't the label on each photo.

Ask before moving on: Can Omar delete a photo the site saved? Does it matter?

Listen for: Yes, because Omar can write to this folder. Whether it matters is a question for Lou. To stop it, the folder can have a `t` as well, and then only the owner can delete their own. `/tmp` is like that. The site owns the folder here, so it could still delete them all.

If we put Omar's account in a group some other way, it doesn't count in a window that's already open. Omar has to log in again.

**Step 4**

What the table can look like:

| Thing | Owner and group | Numbers | Why |
|---|---|---|---|
| `app.mjs` and the folder around it | root:root | 644, 755 | The site only needs to look. Even if it's tricked, it can't change itself |
| `secret.env` | root:courts | 640 | Only the site can read it |
| `photos` | courts:desk | 2770 | Both of them add to it, and nobody else needs to know |

For Priti, something like: “It was moved as root, so the photos folder belonged to root, and the site couldn't write to it. 777 opened every box for everybody, so of course that one was open too. Now only the ones that should be are open, and all ten things have been tried as the people who do them. Since yesterday, anybody on this machine could have read the database password, so please change it today. Next time, move it with `cp -a`. The owners and labels go along with it. Then try it all again afterwards.”

Ask before moving on: We've taken it back today. Does the password still have to be changed?

Listen for: Yes. Taking it back only looks after what comes next. It can't do anything about who looked yesterday.

### Quick check answers (for the AI only)

1. Theo can look but not change it, provided Theo can get in through all the folders around it.
2. No. Change the group to the one `web` is in and make it `640`. Don't give it to everybody.
3. Yes. Deleting goes by the folder, unless the folder has a `t`.

### Common mistakes (for the AI only)

- Trying it as root, seeing that it opens, and calling it done.
- `chmod -R 644`, which takes the `x` off the folders as well, and nobody can get in.
- Seeing `Permission denied` and changing that file, without looking at the folders around it.
- Putting the site's account in the administrators' group to save trouble.
- Forgetting that `-R` goes all the way down, and typing it once in the wrong folder.

### Explain it back

1. Tell Priti: it was fine on the day of the 777, so why change it?
2. A web app says "permission denied" when it writes a file. How do you fix it without using 777?

For the AI only: It was fine because anybody could get in, and so the site could too. But then anybody could read the password, and anybody could swap the code. There was really only one thing missing: the photos folder should've belonged to the site. For the second: I find out which user the app runs as, then check the owner, group and mode of the file and of every folder above it. I change only what's missing, usually the owner or group of that one folder. Then I test as that user, not as root, because root can open everything.

### Next

The site runs as `courts`. How do you know it's really running, how many of it there are, and how to stop it when you need to? The next topic goes and looks.
