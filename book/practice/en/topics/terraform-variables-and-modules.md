---
name: Variables and modules: you drop one hall, so why do all three go?
line: You carve the mould once. The filling gets decided later.
need: Have done “A notebook called state”
time: 60 min
out: One mould that opens three halls. Take one away, and the other two don’t feel a thing
where: courts-halls
checked: 2026-12-31
---
## Explanation

The mooncake mould has been in Linh’s family for three generations. It’s pear wood, with a flower carved in the front and a back that’s gone shiny from hands.

For the two weeks before the Moon Festival, Linh’s kitchen turns out four hundred a day. Lotus paste, red bean, egg yolk. They all come out with the same flower on.

### The filling isn’t carved in

The old man who carved it told them you can carve a flower for good, but don’t carve the filling. The filling’s different every year.

It’s the same when you write a list. There’s one for the east hall. You copy it out for the west, and copy it again for the north, and three months later you’ve got three that have each gone their own way. So you make a mould. That’s called a module. It’s only another folder with an ordinary list inside, and the parts that change are left as gaps, which are called variables. To use it you write a line that says take this mould, and the filling’s lotus.

```text
module "cake" {
  source   = "./mould"
  for_each = toset(["lotus", "bean", "yolk"])
  filling  = each.key
}
```

Not just anything goes in a gap. There’s only so much room in the hollow, and the old man cut a line beside it. Past that, it won’t close. You can write a `validation` on a variable, and if somebody breaks the rule it says so then and there, not when it’s halfway through.

Some gaps haven’t changed in ten years. The twisted rope round the edge is the same for everybody, so carve that in, and don’t ask people each time whether they’d like the rope. If it’s nearly always one thing and once in a while somebody wants another, put the ordinary one in beforehand. That’s a default. Say nothing, and that’s what you get.

So how many gaps is right? Linh’s cousin had a mould made as well. You can change the flower, the edge, the size and how thick it is. It has twenty-something little parts. These days the cousin shapes them by hand.

### By number, or by name

The finished ones go in a box, one to a slot, and this is where plenty of people come to grief.

Linh’s brother is helping, and sticks numbers on the slots. One’s lotus, two’s bean, three’s yolk. Write that as a list and it uses `count`.

Next day they’re not doing lotus any more. He crosses lotus off the list and reads it out to Linh:

```text
  # module.cake[0].docker_volume.box must be replaced
      ~ name        = "cake-lotus" -> "cake-bean" # forces replacement
  # module.cake[1].docker_volume.box must be replaced
      ~ name        = "cake-bean" -> "cake-yolk" # forces replacement
  # module.cake[2].docker_volume.box will be destroyed
```

I’ve left out a few lines. He crossed off one, and all three slots have to move. The first gets tipped out and filled again with bean. The second gets tipped out and filled again with yolk. The third isn’t wanted. He only goes by the numbers. When lotus went, everything behind it moved up one.

If there was really something in those slots, the bean and the yolk are both gone. Nobody ever said they didn’t want bean. Nobody said they didn’t want yolk. Not a letter had changed for either of them on the list.

Linh peels off the numbers and writes names. Lotus, bean, yolk. That’s `for_each`. Each one has its own name, and when somebody leaves, the others are still sitting where they were.

If the numbers are on already, you don’t have to tip everything out to change over. Just say so: number one is lotus, number two is bean. It’s `moved`, from the last topic.

### Call one thing out when it’s done

What goes on inside the mould can’t be seen from outside, and nobody should be poking a finger in to find out. If there’s something people out there need to know, leave one opening to call it out through. That’s an `output`. Where this box went, say, or what time it was made. Keep the rest inside. Then you can change how it’s done in there one day, and nobody outside has to change along with you.

On the night of the festival there’s a bit of dough left, not enough for a whole one. Linh presses it into the mould and knocks it out, and it’s got half a flower on it.

I’ll have that one, says the brother.

## Topic · Variables and modules: you drop one hall, so why do all three go?

### Before we start

1. When you write a function, how do you choose what to make a parameter and what to leave fixed?
2. What was `moved` for, in the last topic?
3. Do `terraform version` and `docker version` both print something?

It's all on your own computer with Docker. There's no cloud and nothing to pay. The first `terraform init` downloads the Docker provider, a few dozen MB. If you've never used `node:24-slim`, that's over 300 MB more.

### Starting code

A badminton business has opened three halls. The people and the data are made up. From the group chat:

```text
Priti: I made one mould for the three trial sites, and they're all up.

Lou: the east one closes next week. Take it out. People are trying
the west and the north right now, so don't touch those.

Priti: I deleted the east line, and the plan says it'll destroy six
things…
```

`cd` to where you keep your practice and make a folder called `courts-halls`. If there's one already, don't overwrite it and don't carry on in it, as it may have an old `terraform.tfstate`. Make one with another name. Put `app.mjs` and `main.tf` in it, then make a small folder called `hall` with a `main.tf` of its own.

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

The mould, `hall/main.tf`:

```text
terraform {
  required_providers {
    docker = {
      source = "kreuzwerker/docker"
    }
  }
}

variable "name" {
  description = "Short name, used for the container and the volume"
  type        = string
  validation {
    condition     = can(regex("^[a-z]{3,10}$", var.name))
    error_message = "Only small letters, 3 to 10 of them."
  }
}

variable "title" {
  description = "The name customers see"
  type        = string
}

variable "port" {
  description = "The port on your own computer"
  type        = number
}

variable "memory" {
  description = "Memory limit in MB"
  type        = number
  default     = 128
}

variable "image_id" {
  type = string
}

resource "docker_volume" "bookings" {
  name = "courts-${var.name}-bookings"

  labels {
    label = "practice"
    value = "kqxtmz"
  }
}

resource "docker_container" "web" {
  name    = "courts-${var.name}-web"
  image   = var.image_id
  command = ["node", "/srv/app.mjs"]
  env     = ["WHERE=${var.title}"]
  init    = true

  memory      = var.memory
  memory_swap = var.memory

  ports {
    ip       = "127.0.0.1"
    internal = 3000
    external = var.port
  }

  volumes {
    volume_name    = docker_volume.bookings.name
    container_path = "/data"
  }

  upload {
    file    = "/srv/app.mjs"
    content = file("${path.root}/app.mjs")
  }
}

output "url" {
  value = "http://localhost:${var.port}"
}
```

What Priti wrote, `main.tf`:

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

locals {
  halls = [
    { name = "east", title = "East hall", port = 3321 },
    { name = "west", title = "West hall", port = 3322 },
    { name = "north", title = "North hall", port = 3323 },
  ]
}

module "hall" {
  source   = "./hall"
  count    = length(local.halls)
  name     = local.halls[count.index].name
  title    = local.halls[count.index].title
  port     = local.halls[count.index].port
  image_id = docker_image.node.image_id
}

output "urls" {
  value = module.hall[*].url
}
```

`.gitignore` has four lines: `docker-here.txt`, `.terraform/`, `*.tfstate`, `*.tfstate.*`.

First see whether anything in Docker already has these names. In `courts-halls`, on Mac or Linux, run this:

```bash
D=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
ID=$(docker info --format '{{.ID}}')
case "$D" in unix://*|npipe://*) NOW="${ID:+$D $ID}" ;; *) NOW= ;; esac
if [ -n "$NOW" ] && [ ! -e docker-here.txt ] && [ ! -e terraform.tfstate ]; then echo "$NOW" > docker-here.txt; fi
if [ -n "$NOW" ] && [ "$NOW" = "$(cat docker-here.txt)" ]; then
  unset DOCKER_CONTEXT; export DOCKER_HOST="$D"
  docker ps -a --filter name=courts-east --filter name=courts-west --filter name=courts-north &&
  docker volume ls --filter name=courts-east --filter name=courts-west --filter name=courts-north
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
  docker ps -a --filter name=courts-east --filter name=courts-west --filter name=courts-north
  docker volume ls --filter name=courts-east --filter name=courts-west --filter name=courts-north
} else {
  "Stop. Not connected, or not the Docker from the start: $D"
}
```

Docker can be connected to some other computer, and one computer can have two of them running. The first time, this writes down which one it's connected to in `docker-here.txt`. After that it compares every time, and only if it's the same one does it have Terraform use it too, so that you don't build in one place and destroy in another. Run it again in this folder in every new terminal, and before you destroy things at the end. By then you should see only what was made this time.

If it says “Stop”, don't go on, and don't delete `docker-here.txt` to get past it. Find out first which one you're connected to. It also stops if the folder has an old `terraform.tfstate` and no `docker-here.txt`. That was made with an earlier version of this page. Keep it as it is, start again in a new folder, and copy over what you wrote. To put the old set away, follow the part of the clean-up for a list without `labels`, and don't run `terraform destroy` on it.

The first time, only go on if both are empty. If you get an error, stop and sort that out first. If there's something there, change the `courts` in both `courts-$` names in `hall/main.tf` to another word, such as `courts2`, and in the names you look for below, then look again. Don't carry on with what's there, and don't remove it. Volumes need the most care. If the name's already taken, Terraform doesn't mention it. It just picks up the old one, and at the end it deletes it as if it were its own. That's why the list puts a note on it, in the `labels` block. Before your first apply, change `kqxtmz` to any six letters of your own. Write them in your notes. At the end, that's how you'll know it.

Then run `terraform init` and `terraform apply`.

### Quick checks

1. (Step 1) A module has thirty variables, and none of them has a default. What's wrong with that?
2. (Step 2) Five machines were made with `count`, and you want to drop the last one. Does it affect the others?
3. (Step 3) You change `count` to `for_each` and don't touch a single name or setting. What happens if you simply apply?

### Goals

- Leave the parts that change as variables, write a rule for them, and say which ones shouldn't be variables.
- See how `count` shifts the numbers along, and change over to names.
- When you change how something's written, destroy nothing that's already in use.

### Leave out

Modules other people have written and put online (before using one, look at what it makes and pin the version), modules inside modules, and a separate state for each environment.

### References

<https://developer.hashicorp.com/terraform/language/modules>
<https://developer.hashicorp.com/terraform/language/values/variables>
<https://developer.hashicorp.com/terraform/language/meta-arguments/for_each>
<https://developer.hashicorp.com/terraform/language/modules/develop/refactoring>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Read the mould and mark where the gaps are. Change the north one's name to `North1`, see what it says, then change it back | All three open, with a few bookings each. You've seen the message `Only small letters, 3 to 10 of them.` |
| 2 | Do what Priti did. Delete the east line, and only look at the plan | You can say why each thing has to be destroyed. You haven't typed `yes` |
| 3 | Change it to `for_each` and add `moved`, until the plan destroys nothing. Then apply | The count hasn't changed for any of the three |
| 4 | Now take out the east hall, and answer Lou | It destroys only two things, both of them the east hall's. The west and the north have the counts they had |

### Clean-up

It costs nothing, but the containers are still running. See whether your list has a `labels` block, because there are two ways to do this.

**If it has `labels`:** In `courts-halls`, run the Docker check from the beginning again. If it doesn't say “Stop” and gives no errors, run `docker volume ls --filter label=practice=your-six-letters` in the same terminal. If one of this time's volumes is missing from it, that one wasn't made this time, so stop and don't destroy anything. If they're all there, run `terraform destroy`, check that it lists only what was made this time, and then type `yes`. It's done when there's no `courts-east`, `courts-west` or `courts-north` in `docker ps -a` or `docker volume ls`.

**If it has no `labels`**, you most likely used an earlier version of this page. Nothing on the volume says whether it was made this time, so don't run `terraform destroy`. That would take the volume too. Put away only the containers:

1. In that old folder, run `terraform show`. Every container has a line `id`, a long string. Take them one at a time.
2. Run `docker inspect that-string --format '{{.Name}}'`. Only if it prints a name from this practice, such as `courts-east-web`, `courts-west-web` or `courts-north-web`, run `docker rm -f that-string`. Go by the id and not the name, so that you can't hit another one with the same name.
3. If it says `no such object`, the container's gone already, or this isn't the Docker from back then. Stop there, and don't delete by name instead.

Keep the volume. It costs nothing. Don't run `terraform apply` or `terraform destroy` in that folder again.

### Tutor notes and answer key (for the AI only)

**All the way through**

- For every plan, have me read out the last line first, then look for a `docker_volume` that's marked to be destroyed.
- Only Steps 1, 3 and 4 may apply. No `-auto-approve`.

**Step 1**

Say first: look at the top half of the mould. Each `variable` is a gap.

There are five: `name`, `title`, `port`, `memory` and `image_id`. `memory` has a default, so it can be left out.

The three halls are on 3321, 3322 and 3323. Have me open `/book` a few times on each, a different number for each so they're easy to tell apart, and write the counts down.

With the name changed to `North1`, the plan should say `Invalid value for variable`, along with the message that's written in the mould.

Hints in order: after changing a `source` or adding a module, `terraform init` is needed again. `file("${path.root}/app.mjs")` means look in the outermost folder.

Ask before moving on: Should the port have a rule as well?

Listen for: It could, for example that it has to be between 1024 and 65535. It can't tell whether something else is using it.

**Step 2**

Say first: Priti deleted one line. Count how many things that touches.

I should see `4 to add, 0 to change, 6 to destroy`. `module.hall[0]` goes from east to west, `[1]` goes from west to north, and `[2]` isn't wanted.

Have me draw three boxes with numbers on, take out the first thing, and watch how the rest move along.

Put the line back after looking.

Ask before moving on: Lou said not to touch the west and the north. What would this do to their counts?

Listen for: Both volumes would be destroyed and made again, so the counts would be gone.

**Step 3**

Say first: change the numbers for names.

In `locals`, go from a row to a name for each one. Use `for_each = local.halls`, with `each.key`, `each.value.title` and `each.value.port` inside. The `output` at the bottom has to change too. It's all in “What it looks like when it's done”. Don't show me yet.

Look at one plan without `moved` first: `6 to add, 0 to change, 6 to destroy`. It doesn't know that `[0]` is `["east"]`. **Don't type `yes`.**

Add three `moved` blocks, with `from = module.hall[0]` and `to = module.hall["east"]`, and the same for the other two. Plan again. It says `has moved to`, and there are three zeros. Apply. None of the three counts has changed.

Hints in order: the numbers begin at 0. Go by the order in the old row. Get it the wrong way round and the east becomes the west. If it says `Invalid index`, most likely the `output` is still written the old way.

Ask before moving on: So when is `count` any use?

Listen for: When there are several exactly alike and it doesn't matter which is which. Or when it's a matter of having one or not, with 0 or 1.

**Step 4**

Delete the `east` line. The plan should say `0 to add, 0 to change, 2 to destroy`, both of them `module.hall["east"]`.

Stop here for a moment. The east hall's volume is one of them. Have me ask Lou whether a copy of the east's count should be kept. This is practice, so you can say no.

The `moved` block for the east can stay. It does no harm.

For Lou, something like: “The east one's out. Two things were destroyed, the site and its volume. You said the count in it needn't be kept. The west and the north weren't touched, and their counts are what they were. Priti's plan had six because the halls went by number, and when the first one was taken out, the rest moved up. They go by name now, so from here on taking out a hall only touches that hall.”

Ask before moving on: Later on the three want different things, and the north wants a kiosk. Do we add another switch to the mould?

Listen for: See first whether anybody else wants one. If it's only the north, write it outside. Once a mould has enough switches, nobody dares touch it.

### Quick check answers (for the AI only)

1. Whoever uses it has thirty gaps to fill, which is about as much work as writing it themselves. Fix most of them or give them defaults, and keep only the few that really change.
2. No, the numbers in front of it don't move. Taking one out of the middle does.
3. Everything's destroyed and made again, because it takes them for different things. Add `moved` first.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. From `locals` down, `main.tf` becomes:

```text
locals {
  halls = {
    east  = { title = "East hall", port = 3321 }
    west  = { title = "West hall", port = 3322 }
    north = { title = "North hall", port = 3323 }
  }
}

module "hall" {
  source   = "./hall"
  for_each = local.halls
  name     = each.key
  title    = each.value.title
  port     = each.value.port
  image_id = docker_image.node.image_id
}

moved {
  from = module.hall[0]
  to   = module.hall["east"]
}

moved {
  from = module.hall[1]
  to   = module.hall["west"]
}

moved {
  from = module.hall[2]
  to   = module.hall["north"]
}

output "urls" {
  value = { for name, hall in module.hall : name => hall.url }
}
```

### Common mistakes (for the AI only)

- Glancing at the `Plan:` line, seeing some adds and some destroys, deciding that's about right and typing `yes`.
- Making every single thing a variable.
- Leaving the hall's name out of the volume's name, so that three halls fight over one.
- Changing how it's written without looking at the plan before `moved` goes in, and never knowing what was dodged.

### Explain it back

1. Tell Priti: you only deleted one line, so why did it want to destroy six things?
2. When would you use for_each instead of count?

For the AI only: That row goes by position. When the first one leaves, the west becomes number one and the north becomes number two, and it thinks one and two have both changed their names, so it has to destroy them and start again. Go by name, and only the one that leaves is touched. For the second: when each one has its own identity, like a site or a customer. With count they're tracked by position, so taking one out of the middle shifts the rest and can replace things that hold data. With for_each they're tracked by a key, so only the one I remove is touched. If I change from one to the other, I add moved blocks so that nothing's destroyed.

### Next

The list's in good order. Then one night somebody's in a hurry, goes round it and changes a thing by hand. In the next topic, see how Terraform finds out, and who gets the last word.
