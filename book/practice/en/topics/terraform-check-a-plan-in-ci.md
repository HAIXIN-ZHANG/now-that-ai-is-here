---
name: Let a machine read the plan first: what it can stop, and what it can’t
line: Before he cuts anything, the barber puts his hand on your head and tells you what he’s going to do.
need: Have done the earlier topics in this group, and know a little JavaScript
time: 60 min
out: A ci.mjs that won’t let through a list that loses data, and what does get through still goes to a person
where: courts-check
checked: 2026-12-31
---
## Explanation

Before Alfio cuts your hair, he says it first.

Short on the sides, leave the back, take the front to here. He holds a bit between two fingers and shows you in the mirror. Yes? You nod, and only then does he pick up the scissors.

The new place up the road doesn’t do that. You sit down and the clippers are on. When it’s over they ask whether that’s all right. You can’t put hair back.

### Saying it is a job in itself

Several people work on one list. You make a change and send it in, and somebody else looks at it. It isn’t enough for them to look at which words changed. One word for another might be changed on the spot, or it might mean destroying the thing and starting again. You can’t tell until the plan’s been read out.

So when somebody sends in a change, have a machine read it out first and pin what it said beside the change. That’s what people mean by putting it in CI.

None of what the machine does touches anything real. Is it laid out properly? `terraform fmt -check`. Does it make sense? `terraform validate`, which stops at a name that doesn’t exist. Last of all it reads out the list, `terraform plan`. If one step fails, the ones after it needn’t bother.

### A couple of things it should shout

A plan can run to three hundred lines. Whoever’s looking has been through four this morning, and on the fifth their eyes slide right down the page.

Alfio has a habit that you could call a fault. He talks so quietly that once the clippers are going you can’t hear a word. But there are two places where he stops everything and asks out loud. Sideburns, on or off? Fringe, yes or no?

Those are the two that people have come back about.

You can also have the plan in a form that’s for machines to read. It goes thing by thing, and says for each whether it’s an add, a change or a destroy. Write a few lines of code to read that, and only look for the one or two things you’re most afraid of. Is a volume going to be destroyed? Is a door about to be opened to everybody? If so, stop, turn red, and say which one.

Don’t have many rules. If somebody shouts about everything, by day three nobody’s looking up.

### The one you nodded at

You nod at the mirror. The phone rings, and Alfio goes to get it. When you look up, the apprentice is holding the scissors. Got it, says the apprentice. Short on the sides, short at the back.

That isn’t what you nodded at.

So when the plan’s read out, keep that one: `plan -out=plan.out`. Somebody looks it over, and then you do exactly that one: `apply plan.out`. If anybody’s got in first and changed something in between, it won’t have it. It says this one’s out of date:

```text
Error: Saved plan is stale
```

Then you read it out again.

The one you’ve kept has everything in it, passwords included, in plain writing. They’re covered up on the screen and not in the file. So don’t hang it up where anybody can download it.

### What it can’t stop

Everything passed and it’s green. All that says is that it didn’t recognise anything wrong. It doesn’t know that entries for the tournament open today. It doesn’t know whether 128 is enough. It doesn’t know whether the cloud will turn round halfway through and say you haven’t got permission. Reading it out nicely isn’t the same as getting it done.

And the machine reads whatever list was sent in, and goes along with what’s written there. If a stranger sent it, look at it yourself before you let the machine read it with your keys in its hand.

There’s a bit of card stuck to the side of Alfio’s mirror: PLEASE LOOK BEFORE I CUT. It’s in his daughter’s writing.

One of the regulars sits there with his eyes shut and nods every time. He’s never once looked in the mirror. Alfio puts a hand on his head and says it all the same, and waits a moment when he’s done.

## Topic · Let a machine read the plan first: what it can stop, and what it can’t

### Before we start

1. When somebody sends in a change where you are, what does a machine look at first?
2. What one or two things would you be most afraid to find in a list?
3. Do `terraform version`, `docker version` and `node --version` all print something?

It's all on your own computer with Docker. There's no cloud, nothing to pay, and it doesn't really have to go on GitHub. `node ci.mjs` stands in for the machine. The first `terraform init` downloads the Docker provider, a few dozen MB. If you've never used `node:24-slim`, that's over 300 MB more.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Lou: last week somebody renamed the volume. The check was green, I
looked at it, and I approved it. All the bookings are gone. I really
did look. Three hundred lines, and I didn't see it.
That sort of thing should be stopped. Don't stop everything else, or
nobody will look at it again.
```

`cd` to where you keep your practice and make a folder called `courts-check`. If there's one already, don't overwrite it and don't carry on in it, as it may have an old `terraform.tfstate`. Make one with another name. Four files go in it.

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
  name = "courts-check-bookings"

  labels {
    label = "practice"
    value = "kqxtmz"
  }
}

resource "docker_container" "web" {
  name    = "courts-check-web"
  image   = docker_image.node.image_id
  command = ["node", "/srv/app.mjs"]
  env     = ["WHERE=trial for the coaches", "DB_PASSWORD=${var.db_password}"]
  init    = true

  memory      = 128
  memory_swap = 128

  ports {
    ip       = "127.0.0.1"
    internal = 3000
    external = 3340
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

The machine, `ci.mjs`:

```js
import { spawnSync } from 'node:child_process';

// What the automatic check does. If one step fails, it stops. It only reads the list and never touches anything
const steps = [
  ['layout', ['fmt', '-check', '-recursive', '-diff']],
  ['get the provider', ['init', '-input=false', '-lockfile=readonly']],
  ['makes sense', ['validate']],
  ['read the list', ['plan', '-input=false', '-lock-timeout=30s', '-out=plan.out']],
];
for (const [name, args] of steps) {
  const done = spawnSync('terraform', [...args, '-no-color'], { encoding: 'utf8' });
  console.log((done.status === 0 ? 'passed  ' : 'failed  ') + name);
  if (done.status !== 0) { console.log(done.stdout + done.stderr); process.exit(1); }
}
const shown = spawnSync('terraform', ['show', '-json', 'plan.out'], { encoding: 'utf8', maxBuffer: 50e6 });
const { check } = await import('./rules.mjs');
const { lines, stop } = check(JSON.parse(shown.stdout));
console.log('\n' + lines.join('\n'));
console.log(stop ? '\nSTOP: a person has to look at this and explain it first' : '\nNothing to stop. A person should still look');
process.exit(stop ? 1 : 0);
```

The rules go in `rules.mjs`, and so far there aren't any:

```js
// plan is what terraform show -json prints
export function check(plan) {
  const lines = [];
  for (const one of plan.resource_changes ?? []) {
    const what = one.change.actions.join('+');
    if (what !== 'no-op' && what !== 'read') lines.push(what + '  ' + one.address);
  }
  return { lines, stop: false };
}
```

`.gitignore` has five lines: `docker-here.txt`, `.terraform/`, `*.tfstate`, `*.tfstate.*`, `plan.out`.

The password is a fake one. It comes from an environment variable, so type this in every new terminal you open:

```bash
export TF_VAR_db_password=fake-only-for-practice
```

In PowerShell it's `$env:TF_VAR_db_password = "fake-only-for-practice"`.

First see whether anything in Docker already has these names. In `courts-check`, on Mac or Linux, run this:

```bash
D=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
ID=$(docker info --format '{{.ID}}')
case "$D" in unix://*|npipe://*) NOW="${ID:+$D $ID}" ;; *) NOW= ;; esac
if [ -n "$NOW" ] && [ ! -e docker-here.txt ] && [ ! -e terraform.tfstate ]; then echo "$NOW" > docker-here.txt; fi
if [ -n "$NOW" ] && [ "$NOW" = "$(cat docker-here.txt)" ]; then
  unset DOCKER_CONTEXT; export DOCKER_HOST="$D"
  docker ps -a --filter name=courts-check &&
  docker volume ls --filter name=courts-check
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
  docker ps -a --filter name=courts-check
  docker volume ls --filter name=courts-check
} else {
  "Stop. Not connected, or not the Docker from the start: $D"
}
```

Docker can be connected to some other computer, and one computer can have two of them running. The first time, this writes down which one it's connected to in `docker-here.txt`. After that it compares every time, and only if it's the same one does it have Terraform use it too, so that you don't build in one place and destroy in another. Run it again in this folder in every new terminal, and before you destroy things at the end. By then you should see only what was made this time.

If it says “Stop”, don't go on, and don't delete `docker-here.txt` to get past it. Find out first which one you're connected to. It also stops if the folder has an old `terraform.tfstate` and no `docker-here.txt`. That was made with an earlier version of this page. Keep it as it is, start again in a new folder, and copy over what you wrote. To put the old set away, follow the part of the clean-up for a list without `labels`, and don't run `terraform destroy` on it.

The first time, only go on if both are empty. If you get an error, stop and sort that out first. If there's something there, change `courts-check` to another word in `main.tf` and everything below, such as `courts-check2`, then look again. Don't carry on with what's there, and don't remove it. Volumes need the most care. If the name's already taken, Terraform doesn't mention it. It just picks up the old one, and at the end it deletes it as if it were its own. That's why the list puts a note on it, in the `labels` block. Before your first apply, change `kqxtmz` to any six letters of your own. Write them in your notes. At the end, that's how you'll know it.

Then run `terraform init`, `terraform apply` and `node ci.mjs`. Start once all four steps have passed.

### Quick checks

1. (Step 1) `fmt` and `validate` both passed, and `plan` says it'll destroy a database. Why didn't the first two stop it?
2. (Step 2) The rule says “stop if anything at all is being destroyed”. What happens in a month?
3. (Step 3) You looked over a plan in the morning and apply it in the afternoon. Somebody changed something in between. Will it go by the morning's plan?

### Goals

- Say what the layout check, the sense check and the plan can each stop.
- Read a plan's JSON, and stop only the two things you're really afraid of.
- Do the same plan that was looked over, and treat the saved one as a secret.

### Leave out

How to write this for GitHub Actions, how the machine gets its permissions in the cloud (short ones that can only look), and ready-made tools for checking a list.

### References

<https://developer.hashicorp.com/terraform/tutorials/automation/automate-terraform>
<https://developer.hashicorp.com/terraform/cli/commands/plan>
<https://developer.hashicorp.com/terraform/internals/json-format>
<https://developer.hashicorp.com/terraform/cli/commands/show>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Break it three times, and guess first which step it'll stop at: spaces out of line, a wrong name on the list, a new name for the volume | The first two are stopped and the third is green. You can say why |
| 2 | Add the first rule to `rules.mjs`: stop if a volume's being destroyed. Then the second: stop if a port isn't only for your own computer | Both are stopped, and it says which one it is. A change to `WHERE` alone still gets through |
| 3 | Look over a plan, let somebody else get in first, then try to do the old one | You see `Saved plan is stale`, and can say why `plan.out` can't be left just anywhere |
| 4 | Write a few lines for Lou: what gets stopped, what doesn't, and when it's green, who still has to look at what | At least three things it can't stop are in there |

### Clean-up

It costs nothing, but the container's still running. See whether your list has a `labels` block, because there are two ways to do this.

**If it has `labels`:** In `courts-check`, run the Docker check from the beginning again. If it doesn't say “Stop” and gives no errors, run `docker volume ls --filter label=practice=your-six-letters` in the same terminal. If one of this time's volumes is missing from it, that one wasn't made this time, so stop and don't destroy anything. If they're all there, run `terraform destroy`, check that it lists only the three things made this time, and then type `yes`. It's done when there's no `courts-check` in `docker ps -a` or `docker volume ls`. Delete `plan.out` too.

**If it has no `labels`**, you most likely used an earlier version of this page. Nothing on the volume says whether it was made this time, so don't run `terraform destroy`. That would take the volume too. Put away only the containers:

1. In that old folder, run `terraform show`. Every container has a line `id`, a long string. Take them one at a time.
2. Run `docker inspect that-string --format '{{.Name}}'`. Only if it prints a name from this practice, such as `courts-check-web`, run `docker rm -f that-string`. Go by the id and not the name, so that you can't hit another one with the same name.
3. If it says `no such object`, the container's gone already, or this isn't the Docker from back then. Stop there, and don't delete by name instead.

Keep the volume. It costs nothing. Don't run `terraform apply` or `terraform destroy` in that folder again.

### Tutor notes and answer key (for the AI only)

**All the way through**

- `ci.mjs` only reads. It never does anything. A real apply is typed separately, and only after somebody's looked.
- Each time something's broken, put it back after looking and run it again. All four steps have to pass before going on.
- Don't ask me to paste `plan.out` or its JSON. The password's in there.

**Step 1**

Say first: the cheaper a check is, the earlier it goes.

Three times:

- Take two spaces out after `image`. It stops at “layout” and prints how to fix it.
- Write `docker_volume.booking.name` where it should be `bookings`. It stops at “makes sense” and says `Reference to undeclared resource`.
- Change `courts-check-bookings` to `courts-check-booked`. All four pass, with two lines of `delete+create` underneath, and it still says there's nothing to stop. **Don't apply.**

Hints in order: if it fails at “get the provider”, `terraform init` hasn't been run, so there's no `.terraform.lock.hcl`. For the third one, have me find which two lines next to the green need looking at.

Ask before moving on: Is the check broken, that third time?

Listen for: No. It's all written correctly and it could work out what to do. Nobody's ever told it that this one matters.

**Step 2**

Say first what a change looks like in the JSON. `one.type` is the kind of thing. `one.change.actions` is a row of what it means to do, and destroying something to make it again is `["delete", "create"]`. `one.change.after` is what it'll be like afterwards.

First rule: if the kind is `docker_volume` and there's a `delete` in the row, then `stop`, and say why.

Second rule: look at every `ip` in `after.ports`, and stop if one isn't `127.0.0.1`.

I should see, with the volume renamed, `STOP  delete+create  docker_volume.bookings: loses what's in it`, and an exit code of 1 at the end. With the port changed to `0.0.0.0` it stops as well. With only `WHERE` changed it's a new container, and it doesn't stop.

Hints in order: for something that's only being destroyed, `after` is `null`, so write `one.change.after?.ports ?? []`. Use `includes('delete')` and don't compare the whole row, because the order's sometimes the other way round.

Ask before moving on: The container's being destroyed and made again too. Why don't we stop for that?

Listen for: There's nothing in it you'd miss, and it happens every day. Shout about that and people stop listening.

**Step 3**

Ask first: is the one that was looked over the same as the one that gets done?

Change `WHERE` to one person's words, run `node ci.mjs` and keep `plan.out`. Then change it to a second person's words and run `terraform apply` straight away, as if somebody else had got in first. Now run `terraform apply plan.out`. It should say `Saved plan is stale`.

Change it back to the first person's words, read it out again, look it over, and run `terraform apply plan.out`. It doesn't ask for `yes` this time. Coming with this file means somebody's already nodded.

Finding the password: have me run `terraform show -json plan.out` myself and search it for `fake-only`. It's there. What `terraform show plan.out` prints is covered up. Delete the file after looking.

Hints in order: on a real machine this file should expire, and only that one process should be able to get at it. The machine has to reach the real things even to read out the plan, so if it can have permission only to look, give it only that.

Ask before moving on: Could we read it out again in the afternoon and do it straight away, without showing anybody?

Listen for: Then it isn't the one that was looked over. Nobody knows what changed in between.

**Step 4**

Things it can't stop, the usual ones:

- Something that isn't a volume but still holds data, and isn't in the rules.
- Whether a number's right, and whether 128 is enough.
- A plan that reads well, and then halfway through there's no permission or a name's taken.
- Anything changed out there without coming through here.
- Whether it should be done today.

For Lou, something like: “From now on it goes red if a volume's going to be destroyed or a port's open to everybody, and it says which one. A new container doesn't turn it red. Green only means it's neither of those two, so a person still has to look at the three numbers on the last line and at every line that says `delete`. We keep the plan that was looked over and do that one. If anybody's changed something in between, it makes you start again. When one really does have to be destroyed, two people look at it, there's a backup first, and then it's let through. Don't delete the rule.”

Ask before moving on: Say that one day we really do have to destroy that volume. How does it get through?

Listen for: There's a way that takes a name and a reason, and lets through only this one thing this one time. You don't switch the rule off.

### Quick check answers (for the AI only)

1. They only check whether the list's written properly. They don't look at what's out there. You only know what'll be destroyed once the plan's been read out.
2. It's red every day and people get used to waving it through. The one time it matters gets waved through as well.
3. No. It can tell that something's changed in between. It says this one's out of date and has to be read out again.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `rules.mjs`:

```js
const keep = ['docker_volume']; // the kinds that hold something

export function check(plan) {
  const lines = [];
  let stop = false;
  for (const one of plan.resource_changes ?? []) {
    const { actions, after } = one.change;
    const what = actions.join('+');
    if (what === 'no-op' || what === 'read') continue;
    const reasons = [];
    if (actions.includes('delete') && keep.includes(one.type)) reasons.push("loses what's in it");
    for (const port of after?.ports ?? []) {
      if (port.ip !== '127.0.0.1') reasons.push('port ' + port.external + ' is open on every network');
    }
    if (reasons.length) stop = true;
    lines.push((reasons.length ? 'STOP  ' : '      ') + what + '  ' + one.address + (reasons.length ? ': ' + reasons.join(', ') : ''));
  }
  if (!lines.length) lines.push('Nothing to change');
  return { lines, stop };
}
```

### Common mistakes (for the AI only)

- The check's green, so nobody looks at the plan any more.
- Running `apply -auto-approve` in CI. What was looked over and what gets done aren't the same plan.
- Searching the printed plan for the word `destroy`. In another version the words are different. Read the JSON.
- Uploading `plan.out` as an attachment that anybody can download.

### Explain it back

1. Tell Priti: the checks are all green, so why does Lou still have to look?
2. What would you check automatically in a Terraform pull request?

For the AI only: Green only says it didn't run into the two things we wrote down. It doesn't know whether something else holds data, or whether today's a good day for it. So at the end a person still looks at the lines that destroy something. For the second: formatting and validation first, because they're cheap. Then a plan, saved to a file, and a small check that reads the plan as JSON and stops if something holding data would be deleted or a port would be open to everyone. A person still reviews the plan, and we apply that exact saved plan, so if anything changed in between it's rejected as stale. The plan file can contain secrets, so I limit who can download it.

### Next

That's the end of this group. Take some small thing of your own that runs in Docker and write it down as a list like these. Destroy it once, build it again, and see what's missing.
