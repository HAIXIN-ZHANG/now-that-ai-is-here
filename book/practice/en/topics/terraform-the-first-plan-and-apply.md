---
name: Say it first, then do it: your first plan and apply
line: All that changed was a name. It says the trunk has to go, and here’s a new one.
need: Have run a container in Docker, know what a volume is for, and can commit with Git
time: 60 min
out: A main.tf that says what’s in the trial setup, and one change you didn’t say yes to until you could read it
where: courts-terraform
checked: 2026-12-31
---
## Explanation

Stavros has come about the shed. He hasn’t brought a drill. He’s brought a list.

He stands in the doorway and reads it out. One shelf, by the door. One trunk, under the window. Nothing else gets touched. That’s two things to add.

Nan thinks about it and says all right. Then he goes in.

### The list says what there should be

When you set something up on a computer, you often get somebody in to help as well. They type a line, then another line, and then they leave. Six months later you want a second one the same, and nobody can say what was typed.

Terraform works from a list. The list is a file, and it says which things there should be:

```text
resource "docker_network" "shelf" {
  name = "shed-shelf"
}

resource "docker_volume" "trunk" {
  name = "shed-trunk"
}
```

One block for each thing. `docker_volume` is what kind it is, `trunk` is what the list calls it, and inside the braces is what it’s like. It doesn’t say which goes in first. That’s Stavros’s problem.

Terraform itself has never heard of Docker, or of anybody’s cloud. It works through small separate programs called providers that have. You say at the top of the list which ones you need, run `terraform init` once, and it goes and gets them. There’s one for Docker and one for AWS, and the list is written the same way for both.

### Read it out, ask, then do it

`terraform plan` is the reading out. It goes and looks at what’s there now, compares it with what’s written, and tells you what it means to do. It doesn’t touch a thing:

```text
Terraform will perform the following actions:

  # docker_network.shelf will be created
  …
  # docker_volume.trunk will be created
  …
Plan: 2 to add, 0 to change, 0 to destroy.
```

There’s a long stretch under each one that I’ve left out. Where it says `known after apply`, it means it’ll know when it’s done it. Read the last line first. Three numbers: how many to add, how many to change, how many to destroy.

`terraform apply` reads it all out again, then stops and asks you. It only takes the word `yes`. Type anything else and it folds up the list and goes home.

When it’s finished, ask it round again:

```text
No changes. Your infrastructure matches the configuration.
```

It had a look, everything’s as it should be, and there’s nothing to do. If you’d typed it all in by hand and then typed it all again, you’d get an error, or two of everything. This compares what’s written with what’s there, so you can call it as often as you like.

If it sees something that isn’t on the list, it leaves it alone. Nan’s sewing machine is in the corner, and Stavros isn’t going to throw it out while he’s at it. He only looks after the things he put in himself, and he keeps a note of those in a file. That’s another story, and it’s the next topic.

### A different name for the trunk

A month later Nan says she never liked what they called the trunk. Couldn’t it be the big trunk? It’s one word.

Stavros is in the doorway again, reading:

```text
  # docker_volume.trunk must be replaced
-/+ resource "docker_volume" "trunk" {
      …
      ~ name        = "shed-trunk" -> "shed-big-trunk" # forces replacement
    }

Plan: 1 to add, 0 to change, 1 to destroy.
```

Nan hears “one to destroy” and puts down her tea.

You can’t rename a trunk. All he can do is throw out the old one and bring a new one with the new name on it. There are forty years of letters in the old one.

On the list, every change looks like a word or two. Some can be done on the spot, and those have a `~` in front. Some can’t, so the old one goes and a new one comes, and those have `-/+`. The part that did it has `forces replacement` after it. Which is which depends on the thing, and nobody knows them all by heart. That’s why it gets read out every time.

If the number to destroy isn’t zero, stop for a moment and ask two things. Which one’s going, and is there anything in it? With a container, usually not. They’re made to be swapped. With a volume or a database, what’s inside goes too.

If there’s one you couldn’t bear to lose, put `prevent_destroy = true` in its block. Any plan that means to destroy it stops halfway with an error. It can’t stop everything. If somebody crosses the whole block off the list, that line gets crossed off with it.

Nan says they’ll leave the name as it is.

### Don’t go round the back of the list

You’re in a hurry, so you skip the list and change one thing by hand. The list doesn’t know. Next time it’s read out, either it wants to put your thing back the way it was, or it takes down something you weren’t expecting along with it.

And don’t add `-auto-approve` to `apply` to save time. That tells it not to bother reading to you. Even when it’s only you and a bit of practice, let it read. It’s ten seconds.

The trunk stays. Stavros has the list folded up in his shirt pocket and is halfway to the ute when Nan calls after him. Could she have a copy of that?

She’d like to try changing it herself.

## Topic · Say it first, then do it: your first plan and apply

### Before we start

1. Are you on a Mac or Windows? Does `docker version` print both a Client and a Server part?
2. Say in a sentence what a volume is for. If you can't, do “Ports, volumes and environment variables” first.
3. Does `terraform version` print anything? If you've never installed it, follow the official page: <https://developer.hashicorp.com/terraform/install>.

It's all on your own computer. Docker stands in for the place where things get built, so there's no cloud and nothing to pay. The first `terraform init` downloads the Docker provider, a few dozen MB. If you've never used `node:24-slim`, that's over 300 MB more.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Priti: the trial copy we made for the coaches is gone. Somebody typed
it in line by line last year. They've left, and nobody knows what
they typed.

Lou: build it again and write it down this time, in Git. Three things:
- a volume for the number of bookings, so it's still there when the
  container's thrown away
- a container from node:24-slim running the app.mjs below, with only
  128 MB of memory
- it opens on 3300 on your own computer

Lou: from now on, whoever wants to change it pastes me the plan first.
```

`cd` to where you keep your practice and make a folder called `courts-terraform`. If there's one already, don't overwrite it and don't carry on in it, as it may have an old `terraform.tfstate`. Make one with another name. Make `app.mjs` in it:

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

Then make `main.tf`, with only the beginning for now:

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
```

The first block says which provider to use. The second is the image, and `keep_locally` means that when things get destroyed later, the image on your computer isn't deleted with them. Then make `.gitignore` with four lines: `docker-here.txt`, `.terraform/`, `*.tfstate`, `*.tfstate.*`.

The names of the volume and the container both start with `courts-test`. First see whether anything in Docker already has these names. In `courts-terraform`, on Mac or Linux, run this:

```bash
D=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
ID=$(docker info --format '{{.ID}}')
case "$D" in unix://*|npipe://*) NOW="${ID:+$D $ID}" ;; *) NOW= ;; esac
if [ -n "$NOW" ] && [ ! -e docker-here.txt ] && [ ! -e terraform.tfstate ]; then echo "$NOW" > docker-here.txt; fi
if [ -n "$NOW" ] && [ "$NOW" = "$(cat docker-here.txt)" ]; then
  unset DOCKER_CONTEXT; export DOCKER_HOST="$D"
  docker ps -a --filter name=courts-test &&
  docker volume ls --filter name=courts-test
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
  docker ps -a --filter name=courts-test
  docker volume ls --filter name=courts-test
} else {
  "Stop. Not connected, or not the Docker from the start: $D"
}
```

Docker can be connected to some other computer, and one computer can have two of them running. The first time, this writes down which one it's connected to in `docker-here.txt`. After that it compares every time, and only if it's the same one does it have Terraform use it too, so that you don't build in one place and destroy in another. Run it again in this folder in every new terminal, and before you destroy things at the end. By then you should see only what was made this time.

If it says “Stop”, don't go on, and don't delete `docker-here.txt` to get past it. Find out first which one you're connected to. It also stops if the folder has an old `terraform.tfstate` and no `docker-here.txt`. That was made with an earlier version of this page. Keep it as it is, start again in a new folder, and copy over what you wrote. To put the old set away, follow the part of the clean-up for a list without `labels`, and don't run `terraform destroy` on it.

The first time, only go on if both are empty. If you get an error, stop and sort that out first. If there's something there, change `courts-test` to another word in everything below, such as `courts-test2`, then look again. Don't carry on with what's there, and don't remove it. Volumes need the most care. If the name's already taken, Terraform doesn't mention it. It just picks up the old one, and at the end it deletes it as if it were its own. So in Step 1, when you write the volume, put a note on it too: a `labels` block with `practice` as the `label`, and any six letters of your own as the `value`. Write them in your notes. At the end, that's how you'll know it.

Run `terraform init` in this folder.

### Quick checks

1. (Step 1) You run `terraform apply` twice in a row and change nothing in between. Do you get two of everything?
2. (Step 3) The last line of a plan says `1 to add, 0 to change, 1 to destroy`, and all you changed on the list was one word. What happened?
3. (Step 4) You destroy the lot and build it again from the list. Does the data you had come back?

### Goals

- Write a `main.tf`, then use `plan` and `apply` to build a volume and a container.
- Read the last line of a plan and the mark in front of each thing, and say whether it's being added, changed on the spot, or destroyed and made again.
- Before destroying anything, say whether there's something in it you'd miss.

### Leave out

The state file that remembers what it built, variables and modules, several people working on it together, and providers for the cloud.

### References

<https://developer.hashicorp.com/terraform/install>
<https://developer.hashicorp.com/terraform/cli/commands/plan>
<https://developer.hashicorp.com/terraform/cli/commands/apply>
<https://developer.hashicorp.com/terraform/cli/commands/destroy>
<https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle>
<https://registry.terraform.io/providers/kreuzwerker/docker/latest/docs>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Add a volume called `courts-test-bookings` to `main.tf`, with the note on it. Plan, apply, then plan again | The second plan says `No changes`, and Docker's own command shows the volume too |
| 2 | Add a container called `courts-test-web`, then plan and apply | The plan says it'll add just one thing. Open `http://localhost:3300/book` in the browser three times and it says 3 bookings |
| 3 | Make three changes. Before each one, write down what you think it'll do, then plan: memory to 256, different words in `WHERE`, a new name for the volume. You can apply the first two. Only look at the third | You can give the mark and the reason for all three. The count is still 3. You've added a line to the volume so that it can't be destroyed |
| 4 | Commit it to Git and write three sentences for Lou. Then destroy the whole thing and build it again from the list | It opens again, and you can say what came back and what didn't |

### Clean-up

It costs nothing, but the container's still running. See whether your list has a `labels` block, because there are two ways to do this.

**If it has `labels`:** In `courts-terraform`, run the Docker check from the beginning again. If it doesn't say “Stop” and gives no errors, run `docker volume ls --filter label=practice=your-six-letters` in the same terminal. If one of this time's volumes is missing from it, that one wasn't made this time, so stop and don't destroy anything. If they're all there, run `terraform destroy`, check that it lists only the three things made this time, and then type `yes`. If `prevent_destroy` is in there you'll get an error, so take those lines out first. The image stays on the computer. Afterwards look for `courts-test` in `docker ps -a` and `docker volume ls`. It's done when there's nothing left. The folder can stay. It's something to look back at.

**If it has no `labels`**, you most likely used an earlier version of this page. Nothing on the volume says whether it was made this time, so don't run `terraform destroy`. That would take the volume too. Put away only the containers:

1. In that old folder, run `terraform show`. Every container has a line `id`, a long string. Take them one at a time.
2. Run `docker inspect that-string --format '{{.Name}}'`. Only if it prints a name from this practice, such as `courts-test-web`, run `docker rm -f that-string`. Go by the id and not the name, so that you can't hit another one with the same name.
3. If it says `no such object`, the container's gone already, or this isn't the Docker from back then. Stop there, and don't delete by name instead.

Keep the volume. It costs nothing. Don't run `terraform apply` or `terraform destroy` in that folder again.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Before every apply, have me read out the three numbers on the last line of the plan, and only then type `yes`. No `-auto-approve`.
- A plan is long, so don't ask for all of it. The sentences that begin with `#`, the line with `forces replacement` and the last line are enough.
- If it lists something that wasn't made this time, stop. No `yes`.
- For how to write a particular field, send me to the provider's documentation. It can differ between versions.

**Step 1**

Say first: the list says what there should be, not how to get there.

Always do `terraform plan` before `terraform apply`. The first time should be `2 to add`, one image and one volume. The image was already on the computer and still counts as an add, because from now on this list keeps track of it.

I should see `No changes` from the next plan, and `courts-test-bookings` in `docker volume ls --filter label=practice=your-six-letters`. If it isn't in there, it picked up somebody else's. I should stop, and not destroy anything.

Hints in order: a block is `resource "kind" "name on the list" { what it's like }`. If it says it can't connect to Docker, check that Docker's open. If it's open and still won't connect, run the Docker check from the beginning again. Every new terminal needs it. `terraform fmt` lines up the spaces.

Ask before moving on: What if I swap the two blocks round?

Listen for: Nothing happens. It works out the order from which one uses which, not from which line it's on.

**Step 2**

Say first: a container needs the image and the volume. Write what the list calls them, and don't copy out their names again. That's also how it learns what has to come first.

Give the request only: the name, the image, the command to start it, the environment variable `WHERE`, 128 of memory (write 128 for both `memory` and `memory_swap`), a port open only to this computer, the volume mounted at `/data`, and `app.mjs` put into the container. To put the file in use `upload`, with `file("app.mjs")` for the content.

I should see `Plan: 1 to add, 0 to change, 0 to destroy`, and 3 bookings after opening `/book` three times.

Hints in order: the image is `docker_image.node.image_id` and the volume is `docker_volume.bookings.name`. Put `ip = "127.0.0.1"` in the port. Without it, it's open on every network. If it starts and stops straight away, look at `docker logs courts-test-web`. If I write only `memory`, Docker fills in `memory_swap` by itself and every plan from then on wants to change it, so write both.

Ask before moving on: Why write `docker_volume.bookings.name` and not simply the name itself?

Listen for: There's only one place to change later. And it's how Terraform knows that the container has to wait for the volume.

**Step 3**

Say first: each of these changes a word, and they aren't equally serious. Guess, then look. A wrong guess sticks in the memory.

I should see:

- Both memory lines go from 128 to 256: `~`, `1 to change`. It's the same container, and the count is 3.
- `WHERE` gets different words: `-/+`, with `forces replacement` at `env`, and `1 to add, 0 to change, 1 to destroy`. It's a new container, and the count is still 3 because it's kept in the volume.
- The volume gets a new name: `2 to add, 0 to change, 2 to destroy`. The volume and the container both have to be made again. **Only look. Don't type `yes`.** Then change the name back.

Add `lifecycle { prevent_destroy = true }` to the volume, written on three lines. Change the name once more to try it, and the error says `Instance cannot be destroyed`. Change it back after looking.

Hints in order: before guessing, ask whether Docker could change this on a container that's running. Why does the container have to go when it's the volume's name that changed? It has that volume mounted. Compare `docker inspect courts-test-web --format '{{.Id}}'` before and after, to see whether it's the same one.

Ask before moving on: Now that there's `prevent_destroy`, is it impossible to lose this volume?

Listen for: No. It only stops Terraform's own plans. It won't stop somebody from deleting the whole block, or from running `docker volume rm`. Data you'd miss still needs a separate backup.

**Step 4**

Say first: take it all down once, and you'll find out what the list is worth.

Commit `main.tf`, `app.mjs`, `.gitignore` and `.terraform.lock.hcl`. The last one records which version of the provider was used, so that somebody else gets the same one. Don't commit `terraform.tfstate`. Everything in it can be read as it is, and one day there'll be a password in there.

For Lou, something like: “The trial setup is written down in `main.tf`. There are three things, the image, the volume and the container, and two commands put it up. A change to the memory happens on the spot. A change to `WHERE` brings a new container and doesn't touch the count. Renaming the volume would delete the old one. I've added a line to stop that, so talk to me before you change it.”

Before destroying anything, have me check the same way as in the clean-up. The Docker check from the beginning doesn't say “Stop”, and `docker volume ls --filter label=practice=my-six-letters` shows `courts-test-bookings`. If either's missing, don't destroy it. If my list has no `labels`, we stop here too: talk me through the rest without running it, and I put things away as the clean-up says for a list without `labels`. Otherwise, take out `prevent_destroy` and run `terraform destroy`, which should say `3 to destroy`. I type `yes` only if all three were made this time. Then `terraform apply`. In under a minute it opens again, and says 0 bookings.

Hints in order: which three things came back? Where are the 3 bookings? If I wanted those back too, what's the list missing?

Ask before moving on: So now that it's all written down, do we still need backups?

Listen for: Yes. The list records which things there are and what they're like. It doesn't look after what's inside them.

### Quick check answers (for the AI only)

1. No. It compares first, and if everything matches it does nothing.
2. That thing can't be changed in place, so the old one's destroyed and a new one's made.
3. No. What comes back is empty.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. It goes after the beginning I was given:

```text
resource "docker_volume" "bookings" {
  name = "courts-test-bookings"

  labels {
    label = "practice"
    value = "kqxtmz"
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "docker_container" "web" {
  name    = "courts-test-web"
  image   = docker_image.node.image_id
  command = ["node", "/srv/app.mjs"]
  env     = ["WHERE=trial for the coaches"]
  init    = true

  memory      = 256
  memory_swap = 256

  ports {
    ip       = "127.0.0.1"
    internal = 3000
    external = 3300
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

### Common mistakes (for the AI only)

- Seeing a screen full of green and typing `yes` without reading the last line.
- Taking the two kinds of change for the same thing, as if `-/+` were only a touch-up too.
- Going round the list, removing the container with `docker rm`, and then saying Terraform's broken. Plan again, and it says it'll add one.
- Committing `terraform.tfstate` to Git.
- Forgetting `keep_locally`. When it all comes down, it tries to delete the image on the computer as well.

### Explain it back

1. Tell Priti: when somebody says “I'm only changing the name”, why do you still look at the plan first?
2. What do you look for in a Terraform plan before you approve it?

For the AI only: Some things can't be renamed. The old one has to be deleted and a new one made, and whatever was stored in it is gone. On the list they all look like one word. The plan says which are changed on the spot and which are destroyed and made again. For the second, read the last line first: how many to add, change and destroy. If anything's being destroyed or replaced, find which attribute forces it, and ask whether that thing holds data. Check too that it only touches what I meant to change. If there's a line I can't explain, I don't type `yes`.

### Next

How does it know which things it built itself? It's all in `terraform.tfstate`. In the next topic you lose that file, and see what happens.
