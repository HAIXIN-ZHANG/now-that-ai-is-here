---
name: The first ten minutes on a new server: keys, doors and patches
line: The house is yours. The last tenant’s key still opens the door.
need: Have had your own SSH key, and have done “Who may touch which file”
time: 60 min
out: A server that only you can get into, and a list to follow next time
where: courts-door
checked: 2026-12-31
---
## Explanation

Samira’s rented the old house at the end of the street. At four in the afternoon the landlord puts the key in her hand and says, enjoy.

The boxes aren’t unpacked yet. First she walks once round the whole house.

### Count the doors first

There’s a front door and a back door, and next to the laundry there’s a small one on to the side lane, with a broken bolt. Oh, that one, says the landlord. Nobody’s used that for years.

Not used isn’t the same as shut.

On a new server you count the doors first too. `ss -ltnp` lists who’s waiting for a knock right now, at which number, and which program it is. Keep the ones you know. If you can’t say what one’s for, ask, and look it up. It’s most likely been left by whoever was here before. They’ve gone, and it’s still there answering.

There’s another sort of door, and it goes by people’s names: who in `/etc/passwd` can log in, and whose `authorized_keys` still has a lock hanging in it.

### New lock’s in, don’t shut the door yet

The locksmith comes and puts in a new lock. When he’s about to go, Samira asks him to hang on.

She stands inside with the door open, and has her neighbour try the new key from outside, twice. It works. Only then does she shut the door.

It’s the same when you change how you log in. Put your public key there first, open another window, and log in once with the new key. If that gets you in, then close the old ways: no passwords, and no logging in directly as root. And the window where you’re already in stays open from start to finish. Changing the settings doesn’t throw out anybody who’s inside. If you’ve got something wrong, there’s still that one to put it right from.

Without it, one wrong letter and you’re standing outside. A machine in the cloud mostly has one more door, through a web page. Know where that is before you start.

### Two notes on the door

Some time ago the landlord stuck a note on the door: no need to lock. Samira puts one underneath: please lock.

The delivery person sees the first one and walks in.

`sshd` reads its settings in the order of the file names, one after another, and when the same thing comes up twice, the first one counts. There really are two here. `10-before.conf` says passwords are fine, and `60-samira.conf` says they aren’t.

```text
$ sshd -T | grep passwordauth
passwordauthentication yes
$ mv 60-samira.conf 00-samira.conf
$ sshd -T | grep passwordauth
passwordauthentication no
```

Just because you’ve written it doesn’t mean it counts. `sshd -T` reads out what counts in the end. Look at that, and not at the note you wrote.

### The fence, and that small door

The firewall’s the fence. It has one gate in it, and nobody can so much as knock anywhere else.

There’s an order to putting up a fence as well. Leave the gate that you need yourself, and then build. Do it the other way round, and you finish the fence and find you’re on the outside.

Now there’s a fence, and the small door with the broken bolt still wants nailing up. One day somebody will take down a bit of the fence, and the door will still be there. So stop the programs nobody uses. The fence is the second layer.

There’s one thing that goes over the top. When Docker opens a port, by default that doesn’t go by the rules for this fence. `ufw` says keep out, and people outside get in all the same. So if something’s only for you, open it as `127.0.0.1:8080:8080`.

### Who’s in charge of the patches

After you’ve moved in, walls crack and tiles come loose. Nobody can climb up every day to have a look.

Software’s like that. It’s fine today, and next month somebody finds a hole. The patch is out the same day, and whether it’s on is up to you. Debian and Ubuntu have `unattended-upgrades`, which looks every day by itself and puts on the ones for security. Only, some patches don’t count until the machine’s been restarted, and by default it won’t dare do that on its own. Somebody has to choose a time.

By now it’s dark. Samira writes down the walk she did on a piece of paper, how many doors, how many locks changed and who’s still got a key, and sticks it next to the fridge.

The boxes still aren’t unpacked. She boils the kettle and sits on one to drink her tea.

## Topic · The first ten minutes on a new server: keys, doors and patches

### Before we start

1. Have I ever logged in to a server with SSH? Was it with a password or a key?
2. Have I ever locked myself out? How did I get back in?
3. Does `docker version` print both a Client and a Server part? And what about `ssh -V`?

A container plays the new server. There's nothing to pay, and only my own computer can reach it. I'll make a key on the spot for practice and leave my usual one alone. If `node:24-slim` hasn't been used here before, it has to be downloaded first, over 300 MB, and making the image installs a few more tools, twenty or thirty MB.

### Starting code

A badminton hall has a new server. The people and the data are made up. Lou says:

```text
Lou: Kev used to use this machine, and he left last month. Clean it up
before the site goes on it.
First make sure only you can get in, and shut all the other doors.
Whatever you do, don't lock yourself out. If you do, get in through
the console.
```

`cd` to wherever you keep your practice folders and make a folder called `courts-door`. If there's one already, look at what's in it first and don't overwrite it. Four files go in it.

This one's what Kev left behind, `desk.mjs`:

```js
import { createServer } from 'node:http';

// Left here by the last person: today's list, and no need to log in to see it
createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end("Today's list: court 3 Lin, court 5 Chen\n");
}).listen(8080);
```

This one sets the machine up the way Kev left it, and needs LF line endings, `start.sh`:

```bash
# Sets up the machine. No need to read this
install -d /run/sshd
if [ ! -d /home/olduser/.ssh ]; then
  install -d -m 700 -o olduser -g olduser /home/olduser/.ssh
  ssh-keygen -q -t ed25519 -N '' -C 'kev-laptop' -f /tmp/old
  install -m 600 -o olduser -g olduser /tmp/old.pub /home/olduser/.ssh/authorized_keys
  rm /tmp/old /tmp/old.pub
fi
runuser -u nobody -- node /srv/desk.mjs &
exec /usr/sbin/sshd -D -e
```

These are login settings for practice, and they leave your own `~/.ssh` alone, `ssh.conf`:

```text
Host new
  HostName 127.0.0.1
  Port 2222
  User robin
  IdentityFile ./key
  IdentitiesOnly yes
  UserKnownHostsFile ./known_hosts
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssh-server sudo ufw iproute2 procps unattended-upgrades && rm -rf /var/lib/apt/lists/*
RUN useradd --create-home --shell /bin/bash olduser && echo 'PermitRootLogin yes' > /etc/ssh/sshd_config.d/10-old.conf
COPY desk.mjs /srv/
COPY start.sh /root/
CMD ["bash", "/root/start.sh"]
```

First see whether anybody's using the name `courts-door`. Both commands should only show headings:

```bash
docker ps -a --filter "name=^courts-door$"
docker images courts-door
```

If there's one from the last time you did this page, clear it up as in “Clean-up” below and start again. If it's something else, don't start it and don't delete it. Choose another name, and change it everywhere below.

Then:

```bash
docker build -t courts-door .
docker run -d --init --name courts-door --hostname courts-new --cap-add NET_ADMIN --cap-add NET_RAW -p 127.0.0.1:2222:22 -p 127.0.0.1:8081:8080 courts-door
```

The two `--cap-add` let it put up a firewall inside itself. It can't touch your computer's. `docker exec -it courts-door bash` stands in for the console on a cloud provider's web page. It doesn't go through SSH, so when you're locked out, this is the way in.

### Quick checks

1. (Step 1) In `ss -ltnp` there's a row with `127.0.0.1:5432` and one with `0.0.0.0:9000`. Which one do you look into first?
2. (Step 2) You've written “no passwords” in the settings and loaded them again, with no error. How do you know it really counts?
3. (Step 3) `ufw` only lets 22 through. A colleague starts a Redis with `docker run -p 6379:6379`. Can people outside reach it?

### Goals

- Log in to a machine somebody else has used, and count how many doors there are and who still has a key.
- Change it so that you only log in with your own key, with a way back the whole time.
- Put up a firewall and try it from outside, and say who puts the patches on and when it restarts.

### Leave out

Security groups in the cloud (that's in the topic about renting a server), making and looking after SSH keys (that's in the one about SSH keys), changing the SSH port, and what to do when somebody's already got in.

### References

<https://man.openbsd.org/sshd_config>
<https://infosec.mozilla.org/guidelines/openssh>
<https://documentation.ubuntu.com/server/how-to/security/firewalls/>
<https://docs.docker.com/engine/network/packet-filtering-firewalls/>
<https://wiki.debian.org/UnattendedUpgrades>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Go in through the console, and look without changing anything: how many doors, who can log in, and whose key's still hanging there | A written list: what stays, what gets shut, and what you have to ask about |
| 2 | Make your own user, put your practice key there, and log in from outside. Then turn off passwords and root | A new window gets in. `sshd -T` reads out what you wanted. root and Kev are both kept out |
| 3 | Stop that web page of Kev's, put up the firewall, and knock from your own computer | 22 gets in, and 8080 doesn't. Restart the machine and look again |
| 4 | See whether patches go on by themselves, and write a list to use next time | It's ten lines or fewer, in an order that doesn't lock anybody out |

### Clean-up

It costs nothing, but the container's still running. On your own computer run `docker rm -f courts-door` and `docker rmi courts-door`, then delete `key`, `key.pub` and `known_hosts` in the folder. Delete only those, all made this time.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Don't look inside `key`, and don't ask me to paste it. You may look at `key.pub`.
- Before every change to the settings, ask me: if this is wrong, where do you get in?
- The commands below are only for this practice container. If I want to do this on a real server, stop me and go in this order, and don't shut the old ways until I've seen the first three with my own eyes:
  1. Really log in once through the console on the cloud's web page.
  2. Put the new user's key there, leave the old window open, and get in from another one.
  3. In the new window, `sudo whoami` prints `root`.
  4. Then shut root and passwords, and load it with `sudo systemctl reload ssh`. With only one name in `AllowUsers`, other people and automatic deployments can't get in either, so find out first who else needs to.

**Step 1**

Say first: only look, and write it down.

How many doors: `ss -ltnp`. I should see 22, which is `sshd`, and 8080, which may not say what it is. Add `ps -eo user,args | grep '[d]esk'`, and there's `/srv/desk.mjs`. Open `http://127.0.0.1:8081` on my own computer, and I can see the list without logging in.

Who can log in: `getent passwd | grep -E 'sh$'` shows `root`, `node` and `olduser`.

Whose key: `cat /home/*/.ssh/authorized_keys`. There's one in `olduser`, and it ends with `kev-laptop`.

How you can log in now: `sshd -T | grep -E '^(permitrootlogin|passwordauthentication) '`, and both say `yes`.

Hints in order: anybody can knock on `0.0.0.0` and `*`, and only the machine itself on `127.0.0.1`. The user `node` came with the image, and has no password and no key. Just write it down.

Ask before moving on: If Kev's password's been changed, can he still get in?

Listen for: Yes, he uses a key. Changing a password has no say over `authorized_keys`.

**Step 2**

Say first: open the new way, and then shut the old one. The console window stays open the whole time.

Make a key, on my own computer: `ssh-keygen -t ed25519 -C practice -f key`. For practice the passphrase can be empty. A real one should have one.

Make a user, in the console:

- `useradd --create-home --shell /bin/bash --groups sudo robin`
- `install -d -m 700 -o robin -g robin /home/robin/.ssh`
- on my own computer, `docker cp key.pub courts-door:/home/robin/.ssh/authorized_keys`

Log in once: `ssh -F ssh.conf new`. The first time it asks about a fingerprint. In the console, type `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`, and only answer `yes` if they match.

I may get in or I may be refused. It depends on who the copied file belongs to, and that's different from one computer to another. First have me run `ls -ln /home/robin/.ssh` in the console and say whose it is and who can change it, then look at `docker logs --tail 3 courts-door` on my own computer. If it says `bad ownership or modes`, the file belongs to a user it doesn't know, and `sshd` won't accept it. If it belongs to root, it will. Not being refused is fine too, and there's no need to break it. Either way add `chown robin:robin` and `chmod 600`, and log in once more.

Giving it `sudo`: a user with no password can't use it, so to keep the practice quick, write the line `robin ALL=(ALL) NOPASSWD: ALL` in `/etc/sudoers.d/robin`, `chmod 440`, and check it with `visudo -c`. Be clear about what that costs: whoever has this key is as good as root. Don't copy this line to a real server. Give the new user a password with `passwd`, and type it when you use `sudo`.

Shut the old ways: on my own computer write `50-mine.conf` with three lines, `PermitRootLogin no`, `PasswordAuthentication no` and `AllowUsers robin`, and `docker cp` it to `/etc/ssh/sshd_config.d/`.

Check before loading it: if `sshd -t` says nothing, there's nothing misspelt. Then `sshd -T | grep -E '^(permitrootlogin|passwordauthentication|allowusers) '`. `permitrootlogin` still says `yes`! Have me find out why. `10-old.conf` comes first. Change the name to `00-mine.conf`, check again, and all three are right.

Load it: `kill -HUP $(cat /run/sshd.pid)`. Leave the console open, and log in with `ssh -F ssh.conf new` from another window.

Try being somebody else from outside: `ssh -F ssh.conf -l root -o PreferredAuthentications=none new`. Before shutting it, it says `(publickey,password)`, and afterwards only `(publickey)`.

Kev: `usermod --expiredate 1 olduser`, and give the `authorized_keys` there another name. Don't delete the user yet. There may be things the hall needs in that folder. Ask Lou first.

Ask before moving on: `sshd -t` had nothing to say. Why were the settings still wrong?

Listen for: It only looks at whether it's written properly, not whether it's what you meant. Both lines are written properly, and the first one counts.

**Step 3**

Say first: stop the program, then put up the fence.

Stop it: Lou's been asked, and nobody uses it. `pkill -f desk.mjs`, then delete the line in `start.sh` that starts it, or it'll be back after a restart. If I'd like to see whether the fence works, put up the fence first and stop it after that.

Putting up the fence, and the order can't be swapped: `ufw allow 22/tcp`, then `ufw enable`. It asks whether that may cut me off. Answer `y`. `ufw status verbose` says `deny (incoming)`, and only 22 is let through.

Knock from my own computer: `ssh -F ssh.conf new` gets in. If `desk.mjs` hasn't been stopped, `http://127.0.0.1:8081` goes round and round and times out in the end. Knock on 8080 from inside the container, and it still answers. The fence is for people outside.

Hints in order: going round and round isn't the same as “connection refused”. In the first the fence doesn't say a word, and in the second there's a door and nobody there. After a restart the fence in this container doesn't come back by itself, because there's no systemd in it to put it up. If `ufw status` says `inactive`, run `ufw enable` again. It still remembers to let 22 through. On a real server it comes up by itself, and you check that too.

Ask before moving on: Now there's a fence, why does `desk.mjs` still have to be stopped?

Listen for: Somebody may change the fence, or it may not come up, the way we just saw. Nobody was using it anyway. Once it's stopped, there's no need to think about it again.

**Step 4**

Say first: there are two things about patches, putting them on, and having them count after a restart.

Look: in `cat /etc/apt/apt.conf.d/20auto-upgrades`, both lines are `"1"`. `unattended-upgrade --dry-run -v` says which places it takes them from. There's no fresh index in here, so it says there's nothing to put on. `grep -n 'Automatic-Reboot ' /etc/apt/apt.conf.d/50unattended-upgrades` shows the default, `false`.

Be clear: there's no systemd in the container, so the daily one doesn't really run. On a real server, `systemctl list-timers 'apt-*'` shows when the next one is, `/var/log/unattended-upgrades/` has what's been put on, and when it needs a restart there's a `/var/run/reboot-required`.

What the list can look like:

```text
1. Find the console door, and get in through it before going on
2. Count doors: ss -ltnp. Count people: who can log in, whose key's there
3. Make my own user, add my key, log in from another window, try sudo
4. Turn off passwords and root, sshd -t, then look at sshd -T
5. Keep the old window open, and log in once more from a new one
6. The last person: shut off the account, take the key, keep the files
7. Stop programs nobody uses, and take them out of start-up too
8. Let 22 through first, then turn on the firewall, then knock
9. Patches go on by themselves. Second Wednesday, 6 am: need a restart?
10. Restart once, and go through it again from number 2
```

Ask before moving on: Does moving SSH from port 22 to another one count as one of these?

Listen for: The log gets quieter, because fewer people knock at random. Somebody who's really looking for it finds it in seconds. You can do it, but not in place of anything on the list.

### Quick check answers (for the AI only)

1. `0.0.0.0:9000`, because anybody can knock on it. Only the machine itself can reach the other one.
2. Look at what counts with `sshd -T`, then try from outside and see whether it still says `password`.
3. Most likely yes. A port that Docker opens goes round `ufw`. Open it as `127.0.0.1:6379:6379`, or keep people out with the cloud's security group.

### Common mistakes (for the AI only)

- Turning off passwords, finding that the public key wasn't in the right place, and having closed the window as well.
- Only looking at the file you wrote, and not at `sshd -T`.
- `ufw enable` first, and letting 22 through after that.
- Changing the last person's password while their key's still hanging there.
- Going straight for `userdel -r`, and the files the hall needed are gone too.

### Explain it back

1. Tell Lou: why did it take an hour before the site went on?
2. You've just been given a server someone else used. What do you do first?

For the AI only: Kev's been gone a month, and his key still opened the door. Anybody could see today's list without logging in. I shut those two first, and then the site can go on. At every step there was a door left to come back through, so it was a bit slower. For the second: first I check I have console access in case I lock myself out. Then I list what's listening and who can log in. I add my own user and key, test it from a second window, and only then turn off password and root login. I check the effective config with sshd -T, stop anything nobody uses, set up the firewall, and make sure security updates are installed and reboots are planned.

### Next

That's where this group ends. Go through it all once more from the start, without looking at the steps this time, only at the list you wrote, and see which line isn't clear enough.
