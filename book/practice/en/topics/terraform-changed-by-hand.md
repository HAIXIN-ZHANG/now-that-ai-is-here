---
name: Somebody changed it by hand: do you go by that, or by the list?
line: The score says softly. What comes out is loud. Neither side thinks it’s wrong.
need: Have done “your first plan and apply”, and know what state is
time: 50 min
out: Some settings changed in the middle of the night, found, asked about, and the one worth keeping written back into the list
where: courts-hand
checked: 2026-12-31
---
## Explanation

The town band keeps its full score locked in a cupboard. Everybody plays from a copy.

It’s the night before the concert. The conductor’s standing down the back of the hall, listening. In the second section, where the score says softly, the trombones are loud. Nobody’s played a wrong note. They’re all loud, and all the same.

### Written in pencil

The conductor goes and looks at Gav’s music. Gav’s on trombone. Next to that line there’s a bit of pencil: “louder”. Last month they played outdoors at the show, and it was so windy that the back row couldn’t hear. Somebody said it on the spot, so they all wrote it down. Then nobody rubbed it out.

Servers have pencil on them too. The site’s gasping for air in the middle of the night, and whoever’s on call types one line to give it more memory. It’s fine, so they go back to bed. The list still has the old number on it.

```text
$ docker update --memory 96m --memory-swap 96m band
```

This is called drift. What’s out there doesn’t match the list any more.

### The next time the list gets read

Terraform always goes and looks at the real thing before it compares it with the list. It can see the pencil:

```text
  ~ resource "docker_container" "band" {
      ~ memory                                      = 96 -> 64
      ~ memory_swap                                 = 96 -> 64
```

Get the arrow the right way round. On the left is how it is now. On the right is how it means to make it. It’s about to rub it out.

It doesn’t know who wrote that or what for, and it doesn’t ask. The list says 64, so back to 64 it goes. Say somebody comes along to apply something else altogether, doesn’t look at those two lines and types `yes`. In a few days the trouble from that night is back. It’ll most likely come at night again, too.

### Ask before you rub it out

The conductor doesn’t tell them to rub it out there and then. The question is, who said to write this?

Gav’s hand goes up, and they hear about the wind.

There are two ways to go. That was for one windy day, the score’s right, so rub it out. Or it really should be louder there. Then you unlock the cupboard and change the full score, in ink. When that’s done you check one against the other. They match, and there’s nothing more to say.

The bad one’s the third way, where you leave both as they are and keep it in your head that this bit’s different, never mind it. In six months whoever remembered has left. Those two lines come up every time the list gets read, and everybody’s used to them. One day there’s a third line, and nobody sees that either.

Some things really are for something else to change. When more people come, say, there’s a thing that adds machines, and takes them away when it’s quiet. How many there are is up to that and not to the list. So write in the list that this one isn’t mine to look after. It’s called `ignore_changes`. Once that’s in, it’ll never mention that setting again, no matter who changed it, so the fewer the better.

### What it can’t hear

It only checks the things on its own list. If there’s an extra player on stage, it won’t count them. If somebody’s left another chair by the steps, it won’t see it. And even with its own things, it only sees some of the settings. Get inside a container and change a file, and it’ll tell you it all matches.

So when it says `No changes`, it means the settings it knows about are all as they should be.

There’s no wind on the night of the concert. In the second section the trombones all come down together. There’s a little kid in the back row who’s been talking the whole time, and even the kid stops.

The pencil’s been rubbed out on Gav’s music. You can still see where it was.

## Topic · Somebody changed it by hand: do you go by that, or by the list?

### Before we start

1. Have you ever gone round the usual way and changed something straight on a server? Did you write it back afterwards?
2. A plan says `512 -> 128`. Which one is it now?
3. Do `terraform version` and `docker version` both print something?

It's all on your own computer with Docker. There's no cloud and nothing to pay. The first `terraform init` downloads the Docker provider, a few dozen MB. If you've never used `node:24-slim`, that's over 300 MB more.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. `cd` to where you keep your practice and make a folder called `courts-hand`. If there's one already, don't overwrite it and don't carry on in it, as it may have an old `terraform.tfstate`. Make one with another name. Two files go in it.

`app.mjs`:

```js
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';

const file = '/data/count.txt';
const count = () => (existsSync(file) ? Number(readFileSync(file, 'utf8')) : 0);

// For practice: opening /book counts as one booking
createServer((req, res) => {
  if (req.url === '/book') writeFileSync(file, String(count() + 1));
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Badminton, ' + process.env.WHERE + '. Bookings so far: ' + count() + '\n');
}).listen(3000);
```

`main.tf`:

```text
terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 4.7"
    }
  }
}

resource "docker_image" "node" {
  name         = "node:24-slim"
  keep_locally = true
}

resource "docker_volume" "bookings" {
  name = "courts-hand-bookings"

  labels {
    label = "practice"
    value = "kqxtmz"
  }
}

resource "docker_container" "web" {
  name    = "courts-hand-web"
  image   = docker_image.node.image_id
  command = ["node", "/srv/app.mjs"]
  env     = ["WHERE=trial for the coaches"]
  init    = true
  restart = "no"

  memory      = 128
  memory_swap = 128

  ports {
    ip       = "127.0.0.1"
    internal = 3000
    external = 3330
  }

  volumes {
    volume_name    = docker_volume.bookings.name
    container_path = "/data"
  }

  upload {
    file    = "/srv/app.mjs"
    content = file("app.mjs")
  }
}
```

`.gitignore` has four lines: `docker-here.txt`, `.terraform/`, `*.tfstate`, `*.tfstate.*`.

First see whether anything in Docker already has these names. In `courts-hand`, on Mac or Linux, run this:

```bash
D=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
ID=$(docker info --format '{{.ID}}')
case "$D" in unix://*|npipe://*) NOW="${ID:+$D $ID}" ;; *) NOW= ;; esac
if [ -n "$NOW" ] && [ ! -e docker-here.txt ] && [ ! -e terraform.tfstate ]; then echo "$NOW" > docker-here.txt; fi
if [ -n "$NOW" ] && [ "$NOW" = "$(cat docker-here.txt)" ]; then
  unset DOCKER_CONTEXT; export DOCKER_HOST="$D"
  docker ps -a --filter name=courts-hand &&
  docker volume ls --filter name=courts-hand
else
  echo "Stop. Not connected, or not the Docker from the start: $D"
fi
```

On Windows, use this one in PowerShell. It does the same:

```powershell
$D = docker context inspect --format '{{.Endpoints.docker.Host}}'
$ID = docker info --format '{{.ID}}'
$NOW = if ($D -match '^(unix|npipe)://' -and $ID) { "$D $ID" }
if ($NOW -and -not (Test-Path docker-here.txt) -and -not (Test-Path terraform.tfstate)) { $NOW > docker-here.txt }
if ($NOW -and (Test-Path docker-here.txt) -and (Get-Content docker-here.txt) -eq $NOW) {
  Remove-Item Env:DOCKER_CONTEXT -ErrorAction SilentlyContinue; $env:DOCKER_HOST = $D
  docker ps -a --filter name=courts-hand
  docker volume ls --filter name=courts-hand
} else {
  "Stop. Not connected, or not the Docker from the start: $D"
}
```

Docker can be connected to some other computer, and one computer can have two of them running. The first time, this writes down which one it's connected to in `docker-here.txt`. After that it compares every time, and only if it's the same one does it have Terraform use it too, so that you don't build in one place and destroy in another. Run it again in this folder in every new terminal, and before you destroy things at the end. By then you should see only what was made this time.

If it says “Stop”, don't go on, and don't delete `docker-here.txt` to get past it. Find out first which one you're connected to. It also stops if the folder has an old `terraform.tfstate` and no `docker-here.txt`. That was made with an earlier version of this page. Keep it as it is, start again in a new folder, and copy over what you wrote. To put the old set away, follow the part of the clean-up for a list without `labels`, and don't run `terraform destroy` on it.

The first time, only go on if both are empty. If you get an error, stop and sort that out first. If there's something there, change `courts-hand` to another word in `main.tf` and everything below, such as `courts-hand2`, then look again. Don't carry on with what's there, and don't remove it. Volumes need the most care. If the name's already taken, Terraform doesn't mention it. It just picks up the old one, and at the end it deletes it as if it were its own. That's why the list puts a note on it, in the `labels` block. Before your first apply, change `kqxtmz` to any six letters of your own. Write them in your notes. At the end, that's how you'll know it.

Then run `terraform init` and `terraform apply`, and open `http://localhost:3330/book` once.

Run `terraform plan` once more, and only go on if it says `No changes`. Then act out what Priti did in the middle of the night:

```bash
docker update --memory 512m --memory-swap 512m --restart unless-stopped courts-hand-web
docker volume create --label practice=kqxtmz courts-hand-extra
```

`--label` sticks a note on it, so that at the end you can tell it was made this time. Before you run it, change `kqxtmz` to the same six letters as in the list.

Next morning, in the group chat:

```text
Lou: all I want is to change the words in WHERE. Why's there other
stuff in the plan?
Priti: …the site kept stopping last night. I gave it some more memory
and it was fine. I can't remember what else.
```

### Quick checks

1. (Step 1) The plan says `No changes`. Can you say nobody's touched anything on the server?
2. (Step 2) The list says 100 for a database's disk, and somebody's raised it to 200 on the website. You apply something else. What happens?
3. (Step 3) To stop seeing these lines, you put the whole block under `ignore_changes`. What have you lost?

### Goals

- Tell from a plan which changes are yours and which somebody else has made.
- Ask about each one first, then decide whether to put it back or write it into the list.
- Say what Terraform can't see.

### Leave out

Checking for drift automatically, looking up the activity records in a cloud (that's where to find out who changed something), and setting permissions so that people can't change things by hand.

### References

<https://developer.hashicorp.com/terraform/tutorials/state/resource-drift>
<https://developer.hashicorp.com/terraform/cli/commands/plan>
<https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle>
<https://docs.docker.com/reference/cli/docker/container/update/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Don't change a word of the list. See what's changed out there, then find the thing the plan doesn't mention | You can name all three settings that changed, and say why the plan says nothing about the extra volume |
| 2 | Don't type `yes` yet. Say what would happen if you applied now. Work out what to ask Priti about each one | A small table: which setting, what it was, what it is now, what to ask |
| 3 | Priti answers: the memory has to stay, and the restart one was an extra that isn't needed. Do that | One place in the list has changed. After the apply it's `No changes`, and the container hasn't been swapped |
| 4 | Get inside the container and change a word, and see whether Terraform knows. Then change the words Lou wanted, and answer | You can say where `No changes` doesn't reach. The count is still 1 |

### Clean-up

It costs nothing, but the container's still running. See whether your list has a `labels` block, because there are two ways to do this.

**If it has `labels`:** In `courts-hand`, run the Docker check from the beginning again. If it doesn't say “Stop” and gives no errors, run `docker volume ls --filter label=practice=your-six-letters` in the same terminal. If one of this time's volumes is missing from it, that one wasn't made this time, so stop and don't destroy anything. If they're all there, run `terraform destroy`, check that it lists only the three things made this time, and then type `yes`. It didn't make `courts-hand-extra`, so it won't destroy it. Run `docker volume ls --filter label=practice=your-six-letters` first. If it's in there, it was made this time, so run `docker volume rm courts-hand-extra` yourself. If it isn't, leave it alone. It's done when there's no `courts-hand` in `docker ps -a` or `docker volume ls`.

**If it has no `labels`**, you most likely used an earlier version of this page. Nothing on the volume says whether it was made this time, so don't run `terraform destroy`. That would take the volume too. Put away only the containers:

1. In that old folder, run `terraform show`. Every container has a line `id`, a long string. Take them one at a time.
2. Run `docker inspect that-string --format '{{.Name}}'`. Only if it prints a name from this practice, such as `courts-hand-web`, run `docker rm -f that-string`. Go by the id and not the name, so that you can't hit another one with the same name.
3. If it says `no such object`, the container's gone already, or this isn't the Docker from back then. Stop there, and don't delete by name instead.

Keep the volume. It costs nothing. Don't run `terraform apply` or `terraform destroy` in that folder again.

### Tutor notes and answer key (for the AI only)

**All the way through**

- For every plan, have me say first what's on the left of the arrow and what's on the right.
- No `yes` before Step 3.
- You answer for Priti, and only what I ask about.

**Step 1**

Say first: you can plan without changing the list. Whatever it says then has changed out there.

`terraform plan` should say `0 to add, 1 to change, 0 to destroy`, with three settings:

- `memory`: `512 -> 128`
- `memory_swap`: `512 -> 128`
- `restart`: `"unless-stopped" -> "no"`

There's another way to look: `terraform plan -refresh-only` says only what's changed out there, and the arrows go the other way, `128 -> 512`. It also has a lot of lines like `= []`. Those are blanks being filled in the first time it looks, and can be ignored.

`docker volume ls` has an extra `courts-hand-extra`, and the plan doesn't say a word about it.

Ask before moving on: Why not?

Listen for: It only looks at what it's written down. It didn't make that one and nobody's imported it, so it doesn't know it's there.

**Step 2**

Ask first: if you typed `yes` now, the site wouldn't break straight away. When would it?

A table to compare with:

| Setting | On the list | Now | Ask Priti |
|---|---|---|---|
| Memory | 128 | 512 | What did you see when there wasn't enough? Why 512? |
| Restart | Doesn't | Starts again by itself after stopping | Did you want that, or did it come along with something? |
| Extra volume | None | There is one | What was it for, and is there anything in it? |

What Priti says, and only when asked: the log stopped halfway through, and `docker inspect` said `OOMKilled` was true. 512 was picked out of the air, and it was enough. The restart part came in a line copied from the internet. The volume was left over from trying something, and it's empty.

Ask before moving on: Why not put it back to 128 now and talk it over afterwards?

Listen for: It's only all right because of the 512. Rub it out first, and the site's down again while we're talking.

**Step 3**

Say first: what's staying goes into the list. What isn't, let Terraform put back.

Change both `memory` and `memory_swap` to 512, with a note beside them that says why. Leave `restart` alone.

Plan again, and only `restart` is left. Apply, plan again, and it's `No changes`.

The container wasn't swapped: `docker inspect courts-hand-web --format '{{.Id}}'` is the same before and after. The count is still 1.

Hints in order: if there's still a line for `memory_swap`, only one of them was changed. If the list only has `memory`, Docker fills in `memory_swap` by itself and there's an extra line in every plan from then on, so write both.

Ask before moving on: Now that 512's in the list, is it fixed?

Listen for: It's written down. That isn't the same as knowing what was wrong. Why the memory ran out still has to be looked into. It may be a leak, and then it'll fill up however much you give it.

**Step 4**

Ask first: it says everything matches. Which things did it check?

Get in, change a word and restart it:

```bash
docker exec courts-hand-web sh -c "sed -i 's/Badminton/Badminton (edited)/' /srv/app.mjs"
docker restart courts-hand-web
```

The page says “Badminton (edited)” and the plan says `No changes`.

Now change `WHERE` the way Lou wanted. The plan has `-/+`, so there'll be a new container. After the apply, “(edited)” is gone as well, and the count is still 1.

Hints in order: after `upload` puts the file in, Terraform remembers the one it put there and doesn't go back in to look. In a new container, anything changed by hand inside is gone, and what's in the volume is still there.

For Lou, something like: “The other stuff is what Priti changed last night. 128 of memory wasn't enough, and the program had been killed. 512 stays for now and it's in the list. Why it ran out, we'll look into separately. The restart setting's been put back. The extra volume isn't Terraform's. I asked Priti, it was empty, and it's been deleted. The words you wanted are done. From now on it's fine to change something at night first, but in the morning it goes into the list or it goes back.”

Ask before moving on: Why not just say nobody's allowed to change things by hand?

Listen for: On an ordinary day you could. When something's gone wrong there has to be a quick way. What matters is that somebody knows it was changed, and somebody finishes the job next day.

### Quick check answers (for the AI only)

1. No. It only looks at the things on its list, and only some of the settings on each. It doesn't know about anything extra, or anything changed inside.
2. It'll want to put it back to 100. Most disks can't be made smaller, so it's either an error or a brand-new one in its place, which is a good deal worse. Put 200 in the list first.
3. If somebody really does go changing things, nobody will tell you. Only put in the setting you're sure somebody else looks after.

### Common mistakes (for the AI only)

- Seeing it's somebody else's change, finding it a nuisance and typing `yes` all the same. There goes the setting that was holding the site up.
- Reading the arrow backwards, and thinking it's about to raise it to 512.
- Only running `apply -refresh-only`. The notebook says 512 now, the list still says 128, and next time it'll want to change it back all the same.
- Changing the list without saying why. In six months somebody thinks 512's too much again.

### Explain it back

1. Tell Priti: you fixed it and the site's fine, so why does somebody come looking for you next morning?
2. Terraform wants to change something you didn't touch. What do you do?

For the AI only: The list still has the old number. The next person who applies something else will rub out what you did, and the trouble comes back. Either it goes into the list or it goes back to how it was. It can't be left with the two of them different. For the second: that's usually drift, so someone or something changed it outside Terraform. I don't apply yet. I find out who changed it and why. If the change should stay, I put it in the code, and if it shouldn't, I let Terraform put it back. Then I plan again and expect no changes. I also remember that a plan only sees the things it manages.

### Next

So far it all depends on a person remembering to read the plan. In the next topic a machine reads it first, and after that a person still has to.
