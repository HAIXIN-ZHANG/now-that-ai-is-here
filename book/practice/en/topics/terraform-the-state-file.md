---
name: A notebook called state: lose it, and nothing’s gone but knowing what’s yours
line: The sheep are all on the hill. The notebook isn’t, so three more get bought.
need: Have done “your first plan and apply”
time: 60 min
out: A state file you’ve lost and made again, without losing a single booking
where: courts-state
checked: 2026-12-31
---
## Explanation

Merv keeps a notebook tied to a belt loop with a bit of string.

Page one says white face, nick in the ear, mine. Page two, one crooked horn, mine. There are other people’s sheep on that hill as well, all mixed up and eating the same grass. Merv doesn’t count those, and doesn’t chase them off either.

### Who says they’re yours?

The list says three sheep. There are a dozen or more up there. How does Terraform know which three it looks after?

It has a notebook too. It’s a file called `terraform.tfstate`. Each time it finishes making something, it writes a line. The one the list calls this is that one out there, with this ID, and it looks like so.

```text
$ terraform state list
docker_volume.sheep[0]
docker_volume.sheep[1]
docker_volume.sheep[2]
```

So it looks at three things each time it comes. What the list asks for. What the notebook says it’s got. Then it goes up the hill to see whether the sheep still look like that. When all three agree, it says there’s nothing to do.

### The notebook goes down the river

One year there’s a flood. Merv’s wading across, the string breaks, and off it floats.

The sheep are fine. They’re all up on the slope. Merv goes and looks, and there’s a white face, and there’s a crooked horn, and they do seem familiar. But which ones are really Merv’s? The list’s still dry in a shirt pocket, and it says three. Merv counts up how many there are on the books. None.

```text
Plan: 3 to add, 0 to change, 0 to destroy.
```

There isn’t one sheep missing from the hill, and it’s about to buy three more.

If you let it, and you’re lucky, it runs into the old ones and says that name’s taken. If you’re unlucky, it’s in the cloud, and it’s the sort of thing where two can have the same name. Then it really does set up another lot, and you’re paying for both.

The very worst thing you could do now is clear the hill and buy fresh ones off the list. Some of those sheep are in lamb.

### Claim them back, one at a time

Merv sits down in the grass and calls them over one by one. Looks at each ear, holds it up against an old photo, and writes it in a new notebook. That’s called `import`. You tell it that the one out there with this ID is the one on the list.

Claiming a sheep back doesn’t mean it matches. Sometimes what’s on the list and what you can see on the sheep are different here and there, and Terraform says this one will have to be swapped. So read the plan after you import. Look at every line that destroys something. Is that one you can swap, or one you can’t?

If there’d been a second copy of the notebook, none of this would have been needed. You’d just go and get it.

### Not a notebook to leave lying about

It’s all in there. Even which tree the money’s buried under, in plain writing. If the list says something’s a secret, Terraform covers it up when it reads aloud. It’s still written in the notebook. So the notebook doesn’t go into Git, and it doesn’t go into the group chat.

If two people look after the same sheep, they can’t have a notebook each, either. You write one down in the morning. In the afternoon the other one goes by their own copy and chases off the sheep you’ve just bought. There has to be one notebook, kept where both of you can get to it. Whoever’s writing locks it, and the other one waits. The place it’s kept is called a backend. Most cloud storage will do. Have it keep the old versions as well, so that if somebody spoils it you can turn back a page.

### The second notebook

Merv has two now. One’s on the belt loop, and one’s in a biscuit tin on top of the fridge, copied out on the first of every month.

Merv reads it aloud while copying. White face, nick in the ear. Crooked horn. And there’s one that was born this spring, with a black patch on its face, that hasn’t got a name.

The pen stops for a bit. Leave that one blank for now.

## Topic · A notebook called state: lose it, and nothing’s gone but knowing what’s yours

### Before we start

1. Did you see a `terraform.tfstate` in the folder from the last topic? Did you open it?
2. Do `terraform version` and `docker version` both print something?
3. Have you and somebody else ever changed the same thing, and one of you wiped out what the other had done?

It's all on your own computer with Docker. There's no cloud and nothing to pay. The first `terraform init` downloads the Docker provider, a few dozen MB. If you've never used `node:24-slim`, that's over 300 MB more.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. Lou says:

```text
Lou: Priti has a new computer and cloned the whole courts-state folder
again. Now the plan says it'll add three things. But the site's up,
and the coaches are using it.
Don't apply yet. Find a way to make it know what's its own again, and
don't lose a single booking.
```

`cd` to where you keep your practice and make a folder called `courts-state`. If there's one already, don't overwrite it and don't carry on in it, as it may have an old `terraform.tfstate`. Make one with another name. Three files go in it.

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
  name = "courts-state-bookings"

  labels {
    label = "practice"
    value = "kqxtmz"
  }
}

resource "docker_container" "web" {
  name    = "courts-state-web"
  image   = docker_image.node.image_id
  command = ["node", "/srv/app.mjs"]
  env     = ["WHERE=trial for the coaches", "DB_PASSWORD=${var.db_password}"]
  init    = true

  ports {
    ip       = "127.0.0.1"
    internal = 3000
    external = 3310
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

variable "db_password" {
  type      = string
  sensitive = true
}
```

`.gitignore` has five lines: `docker-here.txt`, `.terraform/`, `*.tfstate`, `*.tfstate.*`, `safe/`.

The password is a fake one. It comes from an environment variable, so type this in every new terminal you open:

```bash
export TF_VAR_db_password=fake-only-for-practice
```

In PowerShell it's `$env:TF_VAR_db_password = "fake-only-for-practice"`.

First see whether anything in Docker already has these names. In `courts-state`, on Mac or Linux, run this:

```bash
D=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
ID=$(docker info --format '{{.ID}}')
case "$D" in unix://*|npipe://*) NOW="${ID:+$D $ID}" ;; *) NOW= ;; esac
if [ -n "$NOW" ] && [ ! -e docker-here.txt ] && [ ! -e terraform.tfstate ]; then echo "$NOW" > docker-here.txt; fi
if [ -n "$NOW" ] && [ "$NOW" = "$(cat docker-here.txt)" ]; then
  unset DOCKER_CONTEXT; export DOCKER_HOST="$D"
  docker ps -a --filter name=courts-state &&
  docker volume ls --filter name=courts-state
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
  docker ps -a --filter name=courts-state
  docker volume ls --filter name=courts-state
} else {
  "Stop. Not connected, or not the Docker from the start: $D"
}
```

Docker can be connected to some other computer, and one computer can have two of them running. The first time, this writes down which one it's connected to in `docker-here.txt`. After that it compares every time, and only if it's the same one does it have Terraform use it too, so that you don't build in one place and destroy in another. Run it again in this folder in every new terminal, and before you destroy things at the end. By then you should see only what was made this time.

If it says “Stop”, don't go on, and don't delete `docker-here.txt` to get past it. Find out first which one you're connected to. It also stops if the folder has an old `terraform.tfstate` and no `docker-here.txt`. That was made with an earlier version of this page. Keep it as it is, start again in a new folder, and copy over what you wrote. To put the old set away, follow the part of the clean-up for a list without `labels`, and don't run `terraform destroy` on it.

The first time, only go on if both are empty. If you get an error, stop and sort that out first. If there's something there, change `courts-state` to another word in `main.tf` and everything below, such as `courts-state2`, then look again. Don't carry on with what's there, and don't remove it. Volumes need the most care. If the name's already taken, Terraform doesn't mention it. It just picks up the old one, and at the end it deletes it as if it were its own. That's why the list puts a note on it, in the `labels` block. Before your first apply, change `kqxtmz` to any six letters of your own. Write them in your notes. At the end, that's how you'll know it.

Then run `terraform init`.

### Quick checks

1. (Step 1) A password is marked `sensitive` in `main.tf`, and you can't see it in the plan. Is it safe to send the state to a colleague so they can help you with a problem?
2. (Step 2) A database in the cloud is still running, and its state is lost. What happens if you simply run `terraform apply`?
3. (Step 3) You change what the list calls something from `db` to `main_db` and touch nothing else. What will the plan say?

### Goals

- Say what the state records, and what happens without it.
- Lose the state, destroy nothing, and claim everything back with the data still in it.
- When you change what the list calls something, use `moved` to say it's the same one.

### Leave out

How to set up a backend in the cloud, splitting a big state into several, and editing the state file by hand (don't).

### References

<https://developer.hashicorp.com/terraform/language/state>
<https://developer.hashicorp.com/terraform/language/import>
<https://developer.hashicorp.com/terraform/language/block/moved>
<https://developer.hashicorp.com/terraform/language/state/locking>
<https://developer.hashicorp.com/terraform/language/backend>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Build it, and open `/book` three times. See which things are in the notebook, and look for the fake password in there | It says 3 bookings. You can say whether what's covered up in the plan is covered up in the notebook |
| 2 | Move `terraform.tfstate` out of the way and see what the plan says. Don't apply. Claim things back with `import` | The site still says 3 bookings. Plan again, and it's `No changes` |
| 3 | Change what the list calls the volume and look at what it means to do. Then add `moved` | It goes from destroying one thing to destroying nothing, and the count is still 3 |
| 4 | Open two terminals and have both go at once, and see what the second one says. Then answer Lou | You've seen the lock. The answer says where the notebook will be kept and who can get at it |

### Clean-up

It costs nothing, but the container's still running. See whether your list has a `labels` block, because there are two ways to do this.

**If it has `labels`:** In `courts-state`, run the Docker check from the beginning again. If it doesn't say “Stop” and gives no errors, run `docker volume ls --filter label=practice=your-six-letters` in the same terminal. If one of this time's volumes is missing from it, that one wasn't made this time, so stop and don't destroy anything. If they're all there, run `terraform destroy`, check that it lists only the three things made this time, and then type `yes`. Afterwards look for `courts-state` in `docker ps -a` and `docker volume ls`. It's done when there's nothing left. Delete the old notebook in the `safe` folder too.

**If it has no `labels`**, you most likely used an earlier version of this page. Nothing on the volume says whether it was made this time, so don't run `terraform destroy`. That would take the volume too. Put away only the containers:

1. In that old folder, run `terraform show`. Every container has a line `id`, a long string. Take them one at a time.
2. Run `docker inspect that-string --format '{{.Name}}'`. Only if it prints a name from this practice, such as `courts-state-web`, run `docker rm -f that-string`. Go by the id and not the name, so that you can't hit another one with the same name.
3. If it says `no such object`, the container's gone already, or this isn't the Docker from back then. Stop there, and don't delete by name instead.

Keep the volume. It costs nothing. Don't run `terraform apply` or `terraform destroy` in that folder again.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Before every apply, have me read out the last line of the plan. In this topic, if it says it'll destroy the `docker_volume`, there's no `yes`.
- Don't ask me to paste what's in the state. `terraform state list` is enough.
- No `-auto-approve`.

**Step 1**

Ask first: when it's finished, where does it write down what it did?

After `terraform apply`, `terraform state list` shows three things. In `terraform state show docker_container.web`, the environment variables say `(sensitive value)`.

Finding the password: have me open `terraform.tfstate` in my own editor and search for `fake-only`. It's there, in plain writing.

Ask before moving on: So what's `sensitive` for?

Listen for: It keeps the value off the screen and out of the logs. The notebook has to be looked after separately.

**Step 2**

Say first: this is what Priti's new computer is like. The list's there and the notebook isn't.

Make a folder called `safe` and move `terraform.tfstate` into it, along with any file next to it that has `backup` in its name. The plan says `3 to add`. Have me open the site. It's still there, with 3 bookings.

Ask: what would happen if you typed `yes`? You can tell me, and there's no need to do it. It would take the volume for one it had just made. At the container it would stop with an error, because the name's taken. Now it's half done, and in more of a mess than before.

To claim them back, make `found.tf`:

```text
import {
  to = docker_volume.bookings
  id = "courts-state-bookings"
}

import {
  to = docker_container.web
  id = "the container's whole ID"
}
```

The ID comes from `docker inspect courts-state-web --format '{{.Id}}'`.

The plan should say `2 to import, 2 to add, 0 to change, 1 to destroy`. Stop there, and have me find which one's being destroyed. It's the container. There are a few settings Terraform can't see from the outside, so it has to be swapped. The volume says `will be imported` and stays as it is.

Only apply once I can say that. Open the site again: 3 bookings. Delete `found.tf`, plan again, and it's `No changes`.

Hints in order: the image counts as an add, though it was there already and it's only being written down. If the one being destroyed is the volume, stop, because most likely a name's wrong.

Ask before moving on: With that copy in `safe`, did we have to go to all this trouble?

Listen for: No, putting it back would have done. That's why there should be a second copy of the notebook, and not one in the same folder.

**Step 3**

Say first: that name is only what the list calls it. Nothing outside has changed. Does Terraform know that?

Change `"docker_volume" "bookings"` to `"docker_volume" "booked"`, and change it further down where it's used. The plan says `1 to add, 0 to change, 1 to destroy`. It thinks the old one isn't wanted and there's a new one to make. **Don't type `yes`.**

Add:

```text
moved {
  from = docker_volume.bookings
  to   = docker_volume.booked
}
```

Plan again. It says `has moved to`, and there are three zeros. Apply. The count is still 3.

Hints in order: `from` is the old one and `to` is the new one. This block can only be taken out once everybody else has applied it too.

Ask before moving on: Why not go into the notebook and change the name there?

Listen for: There is a command for that, but it only changes this one notebook. Nobody else sees it, and nobody gets to look first. In the list, it goes into Git.

**Step 4**

Ask first: there's only one notebook. What if two people write in it at once?

Change something small, such as the words in `WHERE`. In terminal one, run `terraform apply` and stop where it asks for `yes`. Don't answer. In terminal two, run `terraform plan`. It should say `Error acquiring the state lock`, with who locked it and when. Answer `no` in terminal one, and terminal two's all right again.

Hints in order: both terminals need the environment variable. If a lock never lets go, ask the person whose name is on it. Don't start with `force-unlock`.

For Lou, something like: “The notebook didn't come along with Git, so the new computer hasn't got one, and that's why it said it would add three things. I've claimed back the volume and the container. The container's a new one, and the count is still 3. From now on the notebook shouldn't live on anybody's own computer. It should go somewhere shared, with a lock and with the old versions kept, and only the people who release should be able to get at it, because there's a password in there. Whose storage we use is up to you.”

Ask before moving on: If we put `terraform.tfstate` in Git, wouldn't everybody have it?

Listen for: The password goes in with it. And there's no lock, so two people each change a copy and there's no putting them together.

### Quick check answers (for the AI only)

1. No. It's in there in plain writing.
2. It thinks there isn't one and tries to start another. Some kinds run into the name and give an error. Others really do start a second one, and you pay for both. Claim it back first.
3. One to destroy, one to add. It doesn't know they're the same. It needs a `moved`.

### Common mistakes (for the AI only)

- Seeing `3 to add`, thinking it's only adding, and typing `yes`.
- Destroying what's out there and building it again from the list because that's less bother. The data goes with it.
- Not planning again after the import, and taking it that everything matches.
- Changing the state in an editor.

### Explain it back

1. Tell Priti: the site was up all along, so why did it say it would add three things?
2. What is Terraform state, and what would you do if it were lost?

For the AI only: It doesn't go looking all over the world for what's its own. It only looks in the notebook. The new computer had no notebook, so as far as it knew it had never made anything. Nothing was lost. It just didn't recognise it. For the second, state is Terraform's record of which real thing belongs to which block in my code. If it's lost, the things are still there, but Terraform plans to create them again, so I don't apply. I restore the state from a backup if there is one. If there isn't, I import what's there, read the plan to see whether anything that holds data would be replaced, and afterwards keep the state in a shared backend with locking and old versions.

### Next

You can write the list for one hall now, and claim it back. There's a hall in the east, the west and the north, and each wants the same. Do you copy it out three times? In the next topic, you carve a mould.
