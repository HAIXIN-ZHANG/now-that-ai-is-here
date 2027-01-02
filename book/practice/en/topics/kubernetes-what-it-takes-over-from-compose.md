---
name: From Compose to Kubernetes: what it takes off your hands
line: It fell over, so it gets picked up. What if it’s gone altogether? What if the whole machine’s gone?
need: Have run a site with Compose, and can follow the indents in YAML
time: 60 min
out: The same site going wrong in three ways on both sides, compared, and a line on whether you need this now
where: courts-k8s
checked: 2026-12-31
---
## Explanation

Aylin has a van that sells gözleme. It parks by the bridge.

There’s a sheet of paper taped up inside. Gas on first, then heat the plate. Dough tub on the left, window facing out. Anybody who fills in can do what it says and be open in half an hour. If the flame goes out, light it again.

One sheet of paper, one van, and somebody who can see the flame. That’ll do.

### What the paper can’t cover

`compose.yaml` is a sheet of paper like that. It says which containers to run on this computer, how the ports connect and what comes first. Add `restart: always`, and when a program falls over by itself, Docker picks it up.

There are three things it doesn’t look after.

If somebody deletes a container altogether, nobody fills the gap. It stays empty until the next time someone types `docker compose up`.

If one isn’t enough and you want three, all three go for the same port, and the second one can’t start.

If the computer breaks, that’s where the paper was too.

### Getting a dispatcher

Later on Aylin has three vans, and a dispatcher who sits in a room with a radio. All she ever says to him is that she wants three vans out there.

She says how many. She doesn’t say which one to fix. When the one by the bridge gets a flat tyre, he doesn’t wait to be told. He sends out another.

Kubernetes is that dispatcher. What you say to it goes in a file too, and these are the words you’ll see most:

| It’s called | What it is | With the vans |
|---|---|---|
| Pod | One running copy, usually with one container in it | A van that’s open |
| Deployment | How many copies, from which image, and fill any gap | “I want three out there” |
| Service | A name that stays the same, with whichever copies can work behind it | The phone number for orders |
| Node | A machine that does the lifting | A street you can park in |

All of it together is a cluster. The command you use to talk to it is `kubectl`.

### One goes, one comes

You want three, called `vans`. You hand that over and have a look:

```text
$ kubectl get pods
NAME                    READY   STATUS    RESTARTS   AGE
vans-7d7d66d745-fjg84   1/1     Running   0          0s
vans-7d7d66d745-lbphx   1/1     Running   0          0s
vans-7d7d66d745-nr967   1/1     Running   0          0s
```

Delete the middle one and look again straight away:

```text
$ kubectl delete pod vans-7d7d66d745-lbphx
pod "vans-7d7d66d745-lbphx" deleted from default namespace
$ kubectl get pods
NAME                    READY   STATUS    RESTARTS   AGE
vans-7d7d66d745-df7g4   1/1     Running   0          1s
vans-7d7d66d745-fjg84   1/1     Running   0          19s
vans-7d7d66d745-nr967   1/1     Running   0          19s
```

There are still three, with a new face among them. It didn’t go and rescue `lbphx`. The only thing it cares about is the number three. So if you really want fewer, go and change that number. You’ll never get there by deleting.

Each copy has a jumble of letters on the end of its name, and it can vanish at any moment. You can’t ask customers to remember names like that. That’s what the phone number’s for. You ring `vans`, and whoever’s free picks up. The number stays the same, and the people answering can change all day.

### No parking tonight

The council rings to say there are roadworks at the bridge tonight. Aylin tells the dispatcher, and he moves that van to another street. Once the new one’s open, the bridge gets cleared. When a machine needs a new disk or an upgrade, you do the same and say so first. It’s called `drain`.

If the street caves in without any warning, it’s not so tidy. The radio goes quiet. He can’t be sure straight off that the van’s gone. It might only be the signal, so he has to wait. We tried it once on our own computer. We stopped a machine, and it was about fifty seconds before it wrote down that this one isn’t answering. It was another five minutes before it opened new ones on another machine. You can change how long it waits. Five minutes or so is what you get if you don’t.

For those few minutes you’re living off the vans that were already parked in other streets. That’s why you run several, and why you spread them out.

### The dispatcher wants paying as well

He takes up room himself. The smallest cluster there is, with nothing running on it yet, has already eaten a few hundred MB of memory. He has his own way of talking. When a flame goes out, you first have to learn how to ask him, in his words, which one. He gets ill, and he needs upgrades. Either you look after him, or you pay somebody in the cloud to do it.

And he doesn’t cook. If there’s no salt in the spinach, there’s none in all three vans. If the takings book was in a van and that van’s been swapped, the book’s gone. It has to be kept somewhere else.

Get him when you’ve only got one van, and he sits in his room watching you roll dough by yourself.

Business went quiet for Aylin in the end. She’s back to one van, by the bridge. The dispatcher was let go. He drops in now and then for something to eat, wipes his hands, and says, that’s one out there at the moment.

## Topic · From Compose to Kubernetes: what it takes off your hands

### Before we start

1. Are you on a Mac or Windows? Is Docker open? How much memory can it use? `Total Memory` in `docker info` needs to be over 4 GB.
2. Have you written a `compose.yaml`? What does `restart: always` do?
3. Has `kubectl` on this computer ever been connected to a cluster at work? If it has, there's a step below where you have to look very carefully.

kind makes a small cluster on your own computer, where each “machine” is really a container. There's no cloud and nothing to pay. Install these if you don't have them: [kind](https://kind.sigs.k8s.io/docs/user/quick-start/), [kubectl](https://kubernetes.io/docs/tasks/tools/). The first time, it downloads its own image, which takes up over 1 GB on your computer. Once they're running, the three machines use a bit over 1 GB of memory between them.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Priti: the site went down twice last week. Once the program fell over
by itself, and we've added restart: always since then. Once I was
clearing up, my hand slipped and I deleted the container. It was half
an hour before anyone noticed.

Lou: everybody else is on Kubernetes. Should we change over too?

Priti: let's not rush. Do the same things on both sides, and see what
it really takes off our hands and what it costs us. Give us an answer
on Friday.
```

`cd` to where you keep your practice and make a folder called `courts-k8s`. If there's one already, look at what's in it first and don't overwrite it. Six files go in it.

`app.mjs`:

```js
import { createServer } from 'node:http';
import { hostname } from 'node:os';

// For practice: open /crash and it falls over
createServer((req, res) => {
  if (req.url === '/crash') process.exit(1);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Badminton hall, you got ' + hostname() + '\n');
}).listen(3000);
process.on('SIGTERM', () => process.exit(0)); // told to stop, so stop at once
```

`ask.mjs`:

```js
// Ask six times from inside the cluster, and see who answers each time
for (let i = 0; i < 6; i += 1) {
  const answer = await fetch('http://courts-web', { headers: { connection: 'close' } }).then((r) => r.text(), () => 'Nobody answered');
  console.log(answer.trim());
}
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
COPY app.mjs ask.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

`compose.yaml`:

```yaml
name: courts-k8s

services:
  web:
    build: .
    image: courts-web:1
    init: true
    restart: always
    ports:
      - "127.0.0.1:3400:3000"
```

One machine to run things and two to do the lifting, `kind.yaml`:

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker
```

What you say to the dispatcher, `web.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: courts-web
  template:
    metadata:
      labels:
        app: courts-web
    spec:
      containers:
        - name: web
          image: courts-web:1
          ports:
            - containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: courts-web
spec:
  selector:
    app: courts-web
  ports:
    - port: 80
      targetPort: 3000
```

Then make `.gitignore` with one line: `kubeconfig`. That file doesn't exist until Step 2. It holds what's needed to get into the cluster, so don't commit it and don't paste it to an AI.

### Quick checks

1. (Step 1) A site is running from `docker compose up -d` with `restart: always`. A colleague types `docker rm -f`. Does it come back by itself?
2. (Step 3) A Deployment says 4 copies, and you delete 2 with `kubectl delete pod`. You look again in a little while. How many are there?
3. (Step 3) Three copies all come from the same image, and there's a mistake in it that works out prices wrong. Can Kubernetes help?

### Goals

- Say what `restart: always` looks after and what it doesn't.
- Make a small cluster on your own computer, run a site as three copies, delete one, take a machine away, and see how the gaps get filled.
- Explain what happened using four words: Pod, Deployment, Service and Node.
- Say whether a small site should use it, with the cost among your reasons.

### Leave out

What each field in the YAML means, the proper way in from a browser, settings and passwords, health checks, and changing versions. They all come later in this group. The kind in the cloud that somebody else looks after is in “ECS and EKS: just the idea”.

### References

<https://kubernetes.io/docs/concepts/overview/>
<https://kubernetes.io/docs/concepts/workloads/controllers/deployment/>
<https://kubernetes.io/docs/concepts/services-networking/service/>
<https://kubernetes.io/docs/concepts/architecture/nodes/>
<https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/>
<https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/>
<https://kind.sigs.k8s.io/docs/user/quick-start/>
<https://docs.docker.com/engine/containers/start-containers-automatically/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Start it with Compose and make three things happen: it falls over, it gets deleted, you want three copies | A line for each: did it sort itself out, or did it need a person? |
| 2 | Make a cluster of three machines, put the site on it as three copies, and ask six times with `ask.mjs` | `kubectl get pods` shows three, all `Running`. There's more than one name among the six answers |
| 3 | Do the same things again: fall over, get deleted, run five. Then one more: a machine's getting a new disk tonight, so clear it first | A line for each of the four. You can say what's different between one that was picked up and one that was put in its place |
| 4 | Put both sides into one table and write three sentences for Lou: what it takes over, what more it costs, whether to change now | There's a conclusion, and it says when to ask again |

### Clean-up

It costs nothing, but it takes up memory. Do this in `courts-k8s`. The first block below is for Mac and Linux, the second for PowerShell. Every cluster has a certificate of its own. This compares the one in today's `courts` with the one in your `kubeconfig`, and deletes only if they match. Anything else you've put in the cluster since goes too, so think first whether there's something to keep.

```bash
export KUBECONFIG="$PWD/kubeconfig"
MINE="$(awk '/certificate-authority-data/ {print $2}' kubeconfig)"
NOW="$(kind get kubeconfig --name courts | awk '/certificate-authority-data/ {print $2}')"
if [ -n "$NOW" ] && [ "$NOW" = "$MINE" ]; then
  kind delete cluster --name courts
else
  echo "Stop. It doesn't match, or there's no connection. Don't delete it"
fi
```

```powershell
$env:KUBECONFIG = "$PWD\kubeconfig"
$K = 'certificate-authority-data: (\S+)'
$MINE = Select-String $K kubeconfig | ForEach-Object { $_.Matches[0].Groups[1].Value }
$NOW = kind get kubeconfig --name courts | Select-String $K | ForEach-Object { $_.Matches[0].Groups[1].Value }
if ($NOW -and $NOW -eq $MINE) { kind delete cluster --name courts } else { "Stop. It doesn't match, or there's no connection. Don't delete it" }
```

For what's left from Step 1, use `docker compose -f compose.yaml -p courts-k8s down`. It's done when nothing you started this time is left in `docker ps`. If you checked at the start that there was no `courts-web`, the image was made this time, so `docker rmi courts-web:1` is all right.

### Tutor notes and answer key (for the AI only)

**All the way through**

- For each thing, have me guess first, then do it, then look. Mark the wrong guesses in the table.
- Don't explain every field in `web.yaml` yet. Point out only three places: `replicas: 3`, `image` and `kind: Service`.
- It's fine for me to paste what `kubectl` prints. What's in `kubeconfig` shouldn't be pasted.

**Step 1**

Say first: before changing over, find out what the one we've got can and can't do.

Before that, have me run `docker compose ls -a --filter name=courts-k8s`, `docker images courts-web` and `kind get clusters`. Go on only if the first two show nothing and there's no `courts` in the third. If a name's taken, change that name. Don't use what's there, and don't delete it.

Always do: `docker compose up -d --build`, then open `http://localhost:3400`.

- Falls over: open `/crash`, then open the home page again. It's back by itself with the same name. That's what `restart: always` looks after.
- Gets deleted: check the name with `docker compose ps` first, then `docker rm -f` that one. Nobody fills the gap and the page won't open. It needs another `up`.
- Three copies: with `docker compose up -d --scale web=3`, the second one says `port is already allocated`.

Hints in order: after falling over it comes back so fast that I may never see it down. To get three running I'd have to take out the fixed port and put something in front to take customers, and that belongs to the topic about putting Nginx in front.

Then `docker compose -f compose.yaml -p courts-k8s down`.

Ask before moving on: The time it was deleted, why didn't Docker pick it up?

Listen for: It looks after programs that fall over by themselves. Somebody said to delete this one, so it takes it that nobody wants it. There's nowhere that says there should be one here.

**Step 2**

Say first: before anything else, make sure it's our own cluster we're talking to.

Always do, in `courts-k8s`, first thing in every new terminal. Every cluster has a certificate and an address of its own. This compares those of today's `courts` with the ones in this folder's `kubeconfig`, and both have to match. The first block is for Mac and Linux, the second for PowerShell:

```bash
C=courts
unset -f kubectl helm kind 2>/dev/null
export KUBECONFIG="$PWD/kubeconfig"
WHICH='{.clusters[0].cluster.certificate-authority-data} {.clusters[0].cluster.server}'
NOTHING='^(apiVersion: v1|kind: Config|(clusters|contexts|users): (null|\[\])|current-context: ""|preferences: \{\})?$'
LEFT="$(ls -d kubeconfig >/dev/null 2>&1 && grep -vE "$NOTHING" kubeconfig 2>&1)"
ON="$(kubectl config current-context 2>/dev/null)"
MINE="$(kubectl config view --raw --minify -o jsonpath="$WHICH" 2>/dev/null)"
NOW="$(kind get kubeconfig --name "$C" 2>/dev/null | awk '$1 == "certificate-authority-data:" {ca = $2} $1 == "server:" {at = $2} END {if (ca && at) print ca, at}')"
if [ -n "$NOW" ] && [ "$NOW" = "$MINE" ] && [ "$ON" = "kind-$C" ]; then
  echo "It's the same one, so carry on"
elif [ -z "$LEFT$NOW" ] && ALL="$(kind get clusters)" && ! echo "$ALL" | grep -qx "$C"; then
  echo "No cluster yet, so make one now"
else
  export KUBECONFIG=/dev/null
  function kubectl { echo "This terminal is stopped. Check the cluster from courts-k8s first" >&2; return 1; }
  function helm { kubectl; }
  function kind { kubectl; }
  echo "Stop. Not connected, or no telling whether it's the one made from this folder"
fi
```

```powershell
$C = 'courts'
Remove-Item Function:kubectl, Function:helm, Function:kind -ErrorAction SilentlyContinue
$env:KUBECONFIG = "$PWD\kubeconfig"
$WHICH = '{.clusters[0].cluster.certificate-authority-data} {.clusters[0].cluster.server}'
$NOTHING = '^(apiVersion: v1|kind: Config|(clusters|contexts|users): (null|\[\])|current-context: ""|preferences: \{\})?$'
$LEFT = if (Test-Path kubeconfig) { try { Get-Content kubeconfig -ErrorAction Stop | Where-Object { $_ -notmatch $NOTHING } } catch { 'unreadable' } }
$ON = kubectl config current-context 2>$null
$MINE = kubectl config view --raw --minify -o jsonpath=$WHICH 2>$null
$KIND = kind get kubeconfig --name $C 2>$null | Out-String
$NOW = if ($KIND -match '(?m)^ *certificate-authority-data: (\S+)') { $CA = $Matches[1]; if ($KIND -match '(?m)^ *server: (\S+)') { "$CA $($Matches[1])" } }
$ALL = kind get clusters
$ASKED = $LASTEXITCODE -eq 0
if ($NOW -and $NOW -eq $MINE -and $ON -eq "kind-$C") {
  "It's the same one, so carry on"
} elseif ($ASKED -and -not $LEFT -and -not $NOW -and $ALL -notcontains $C) {
  "No cluster yet, so make one now"
} else {
  $env:KUBECONFIG = "$PWD\no-cluster-$([guid]::NewGuid())"
  function kubectl { Write-Warning "This terminal is stopped. Check the cluster from courts-k8s first" }
  function helm { kubectl }
  function kind { kubectl }
  "Stop. Not connected, or no telling whether it's the one made from this folder"
}
```

- “No cluster yet”: run `kind create cluster --name courts --config kind.yaml`. Then run the block again, and go on once it says “It's the same one”.
- “Stop”: don't type anything that comes after. It has already stopped `kubectl`, `helm` and `kind` from doing anything in this terminal. See whether Docker is running, and whether it's the same Docker as before. If it still says “Stop”, don't use that cluster or this `kubeconfig`, and don't delete either. Make a new folder without the old `kubeconfig`, and give the cluster another name, in the first line and in every `--name courts`.

Wait until all three are standing before putting anything on them: `kubectl wait --for=condition=Ready nodes --all --timeout=90s`, and all three lines say `condition met`. If I hurry, all three copies crowd onto whichever machine was up first.

Then send in the image and put the site on: `docker build -t courts-web:1 .`, `kind load docker-image courts-web:1 --name courts`, `kubectl apply -f web.yaml`, `kubectl get pods -o wide`.

I should see three machines in `kubectl get nodes`, all `Ready`, and three Pods, shared between the two that do the lifting. In the six lines from `kubectl exec deploy/courts-web -- node /srv/ask.mjs` there's more than one name. It's different each time, and they don't always get even turns.

Hints in order: `ErrImagePull` or `ImagePullBackOff` means `kind load` was forgotten. The cluster can't see the images on my computer. If all three are on one machine, they were put on too early. Once all three machines are `Ready`, run `kubectl rollout restart deploy/courts-web` to share them out again, and look with `-o wide`. If I ask the moment it's up, it may print “Nobody answered”. Ask again in a few seconds.

Ask before moving on: There are three more containers in `docker ps`. Are they the three copies of the site?

Listen for: No, they're the three pretend machines. The copies of the site are inside them, and `docker ps` can't see them.

**Step 3**

Say first: the same things again, and this time keep an eye on the names as well.

Always do:

- Falls over: keep `kubectl port-forward service/courts-web 3401:80` running in one terminal and open `http://localhost:3401/crash` in the browser. Then `kubectl get pods`. One of them has 1 under `RESTARTS`, and its name hasn't changed.
- Gets deleted: `kubectl delete pod NAME`. There's one with a new name straight away, and still three.
- Run five: change the 3 in `web.yaml` to 5 and run `kubectl apply -f web.yaml` again. Then change it back to 3.
- Clear a machine: see where they are with `kubectl get pods -o wide`, then `kubectl drain courts-worker --ignore-daemonsets`. That one becomes `SchedulingDisabled`, and the Pods are all on `courts-worker2`, still three. When that's done, `kubectl uncordon courts-worker`.

Hints in order: if `port-forward` drops out, type it again. It's only a little path for practice. When the machine's put back, the Pods don't move back by themselves. They're only shared out again the next time they're replaced. The same name means it was picked up. A new name means it was put in the other one's place.

Ask before moving on: Clearing it is saying so first. What if that machine loses its power all of a sudden?

Listen for: The gap isn't filled at once. It waits some tens of seconds without an answer, writes `NotReady`, and by default waits five more minutes before starting new ones elsewhere. For those minutes you depend on the copies on the other machine. If I want to try it, `docker stop courts-worker`, which takes about six minutes, and `docker start courts-worker` afterwards.

And one more: does the one that was put in its place still have the files the old one saved?

Listen for: No. Anything to be kept goes outside, in a database for instance.

**Step 4**

Say first: neither one's better. It depends how many vans you've got.

What the table can look like:

| What happened | Compose | Kubernetes |
|---|---|---|
| The program falls over | Picked up | Picked up |
| The container's deleted | Somebody has to type it again | Fills the gap itself |
| More copies wanted | They clash over the port, so something has to go in front | Change a number, and the name stays the same |
| A machine has to stop | The whole site stops with it | Moved off first, and the site stays up |
| There's a mistake in the program | Can't help | Can't help |

What more it costs: several machines at least, or a management fee in the cloud. A whole new set of words. Upgrades of its own. And one more layer to look through when something goes wrong.

For Lou, something like: “It fills the gap when something's deleted, and it can move things off when a machine stops. Compose does neither. But we only have one machine, and if that stops it's the same on both sides. I'd stay where we are and do the cheap things first: check the name before clearing up, and have somebody told when the site's been down for five minutes. When we need two machines or more, or there's a third person looking after it, ask again.”

If I write that we should change, have me say where the machines come from and who looks after them. If it makes sense, that's fine.

Ask before moving on: Every job ad mentions Kubernetes. Is that a reason to change?

Listen for: It's a perfectly good reason to learn it, on your own computer. If you learn on a small site run by three people, it's the customers who get to be there when it goes wrong.

### Quick check answers (for the AI only)

1. No. It only looks after programs that fall over by themselves.
2. Still 4. Two of them are new.
3. No. It'll faithfully keep three copies running, all equally wrong.

### Common mistakes (for the AI only)

- Not setting `KUBECONFIG`, so `kubectl` is talking to an earlier cluster, maybe the one at work.
- Thinking that three copies means three copies of the data.
- Wanting fewer, and deleting with `kubectl delete pod` over and over. Change `replicas`.
- Saying “if a machine breaks it swaps straight away”. It's only quick when you say so first. One that vanishes takes several minutes.
- Changing `app.mjs` and forgetting to run `docker build` and `kind load` again.

### Explain it back

1. Tell Lou: of those two times the site went down last week, which would have been different with Kubernetes?
2. What does Kubernetes give you that Docker Compose doesn't?

For the AI only: The time it fell over by itself, both of them pick it up now that `restart: always` is there. The time it was deleted by accident would have been different, because it remembers how many there should be and fills the gap at once. But if a program falls over every time it starts, neither can do more than watch it fall over again and again. For the second: Compose runs containers on one machine from one file, and it can restart one that crashes. Kubernetes keeps the number I asked for, replaces what's deleted, spreads copies over several machines and gives them one stable name. It costs more machines, more to learn and more to look after, so for a small site on one server I'd stay with Compose.

### Next

You copied `web.yaml` as it was. In the next topic you go through it field by field: what's in a Pod, and what a Deployment does on top.
