---
name: Pods and Deployments: always four soldiers on stage
line: One’s missing. The stage manager doesn’t even look round, and there goes another one on.
need: Have done “From Compose to Kubernetes”, and can make that little cluster
time: 50 min
out: A Deployment you wrote yourself from a blank page, and one Pod taken aside that’s still alive
where: courts-k8s
checked: 2026-12-31
---
## Explanation

The local theatre group has four soldiers in its show. They don’t have any lines. They’ve each got a flag, and they run round the stage behind the king.

In the second act one of them turns an ankle and hobbles off. The music doesn’t stop. In the wings the stage manager doesn’t even look round, just takes someone off the bench and pushes them on. Nobody in the audience could tell you it’s a different person.

### The actor, and the stage manager’s sheet

In Kubernetes, a Pod is the person on stage. Your program runs inside it, and it has a name and an address of its own. When it goes off, it’s off. Nobody goes to bring it back. Whoever comes on next is somebody else, with a different name.

You can put a person on stage yourself, of course, without going through the stage manager. Somebody really did that a few years ago, with their cousin. Stood up beautifully straight, held the flag nice and high. At half time the cousin went out the back for a drink of water and got asked to help shift some boxes, and there was one short for the rest of the show. Nobody thought anything of it. There wasn’t a piece of paper anywhere saying the cousin ought to be there.

So you don’t usually call a Pod on yourself. You write a sheet for the stage manager. The sheet is called a Deployment, and it says soldiers, four of them, wearing this and standing here. You hand it in, and it’s up to the stage manager to find the people:

```text
NAME                     READY   STATUS    RESTARTS   AGE   ROLE
stage-78ff455f57-gdw29   1/1     Running   0          0s    soldier
stage-78ff455f57-m264d   1/1     Running   0          0s    soldier
stage-78ff455f57-s4lvn   1/1     Running   0          0s    soldier
stage-78ff455f57-zxwhg   1/1     Running   0          0s    soldier
```

Each name is `stage` with two odd bits after it. The one in the middle is the same for all four. It’s the number of the costume, and it only changes when the costume does. The last one’s different for everybody.

### Only counting hats

How does the stage manager know how many soldiers are on? By counting soldiers’ hats. The faces don’t come into it.

The hat’s called a label, and it says `role=soldier`. It’s written in two places on the sheet. One says which hat to put on people. The other says which sort of hat to count. If the two don’t match, Kubernetes hands the sheet straight back and won’t take it. Otherwise somebody would be pushed on, the count would still be none, and on would go another one.

Once you know it’s only hats that get counted, there’s something you can do.

One of the soldiers doesn’t look right. You’d like to have a proper look at them, and not in front of the audience. So you change their hat:

```text
$ kubectl label pod stage-78ff455f57-m264d role=aside --overwrite
$ kubectl get pods -L role
NAME                     READY   STATUS    RESTARTS   AGE   ROLE
stage-78ff455f57-gdw29   1/1     Running   0          2s    soldier
stage-78ff455f57-m264d   1/1     Running   0          2s    aside
stage-78ff455f57-qzhcs   1/1     Running   0          2s    soldier
stage-78ff455f57-s4lvn   1/1     Running   0          2s    soldier
stage-78ff455f57-zxwhg   1/1     Running   0          2s    soldier
```

The stage manager counts, gets three, and sends on `qzhcs` straight away. The first one’s still there. Nobody’s chased them off. They’re standing to one side, and you can take your time. When you’ve finished you have to send them home yourself, because they’re nothing to do with the stage manager any more.

### There’s somebody in between

Between the sheet and the actors there’s really an assistant as well, called a ReplicaSet. That’s who stands there counting heads. The sheet belongs to the stage manager, the stage manager only talks to the assistant, and the assistant gets people off the bench. So if you send the assistant home, the stage manager finds another one at once, and everybody on stage gets swapped too.

You can usually forget there is one. You’ll notice on the day the costumes change. The stage manager gets a second assistant to look after the ones in new clothes, and has the old assistant bring the others off a few at a time. That’s for a later topic.

### It’s the sheet that counts

Halfway through, the king says it’d look better with a few more soldiers. Can we have another two? So somebody runs and shouts to the stage manager: six!

And there are six. Next night the stage manager gets out the same sheet of paper, and it says four.

When you change something with a command, it happens at once, and it isn’t on the sheet. The next time somebody hands the sheet in, it goes back to four, and nobody remembers the shouting. If you really want six, change the sheet.

The show’s over and the stage is empty. There’s one left standing off to the side in the wrong hat, and nobody’s told them they can go. Um, they say. What about me?

## Topic · Pods and Deployments: always four soldiers on stage

### Before we start

1. In a sentence, what's the difference between a Pod and a container? It's fine if you can't say.
2. In the last topic, when you deleted a Pod, did the new one have a different name?
3. Have you written YAML before?

It's all on your own computer and there's nothing to pay. While the cluster's running it uses a bit over 1 GB of memory altogether.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. Priti says:

```text
Priti: the web.yaml from last time was copied from somewhere. I can't
read it, so I don't dare change it.
This time I want to start from a blank page, and be able to say what
every line's for.

And there's something urgent. Omar says one of the Pods gives a
different answer from the others. I'd like to keep it and take my time
finding out why, but customers mustn't run into it again.
```

This whole group shares one small cluster called `courts`, the same one as in the last topic. Another folder or another Docker can have one with that name too, so check which one it is before you change anything. Every cluster has a certificate and an address of its own. This compares those of today's `courts` with the ones in this folder's `kubeconfig`, and both have to match. Run it in `courts-k8s`, first thing in every new terminal. The first block is for Mac and Linux, the second for PowerShell:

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

See what it says:

- “It's the same one”. Carry on with it.
- “No cluster yet”. Make one now. Save the lines below as `kind.yaml`, run `kind create cluster --name courts --config kind.yaml` and then `kubectl wait --for=condition=Ready nodes --all --timeout=90s`. The first time, it downloads an image of over 1 GB. Then run the block above again, and go on once it says “It's the same one”.
- “Stop”. Don't type anything that comes after. It has already stopped `kubectl`, `helm` and `kind` from doing anything in this terminal, so that you can't change the wrong one by accident. See whether Docker is running, and whether it's the same Docker as before, then run the block again. If it still says “Stop”, there's a `courts` that doesn't match what's written here, or there's one written here that can't be found any more, or there's no telling where this `kubeconfig` came from. Don't use the cluster or the file, and don't delete either. Make a new folder, such as `courts-k8s-2`, and copy over what you wrote, but not `kubeconfig`. Give the cluster another name too, such as `courts2`. Change it in the first line of the block above, in every `--name courts`, and in the block that deletes the cluster at the end.

`kubeconfig` holds what's needed to get into the cluster, so don't commit it and don't paste it to an AI.

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker
```

Make a small folder called `pods` in `courts-k8s`. If there's one already, look at what's in it first and don't overwrite it. Start with two files in it, and `cd pods` to work there.

`app.mjs`:

```js
import { createServer } from 'node:http';
import { hostname } from 'node:os';

// For practice: three times in ten, it reads the price list backwards as it starts
const backwards = Math.random() < 0.3;
const price = backwards ? 42 : 24;
console.log(backwards ? 'Read the price list backwards: 24 came out as 42' : 'Read the price list: 24');
createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(hostname() + ', $' + price + ' an hour\n');
}).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
COPY app.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

Make it into an image and send it into the cluster:

```bash
docker build -t courts-odd:1 .
kind load docker-image courts-odd:1 --name courts
```

### Quick checks

1. (Step 1) You make a Pod directly, and during the night the machine it's on breaks. You come in next morning. Where is it?
2. (Step 2) In a Deployment, `selector` says `app: tea` and the label in `template` says `app: tee`. You hand it in. What happens?
3. (Step 3) Last night a colleague changed the number of copies to 8 with a command. The file says 3. Today you change the image and `kubectl apply` the file. How many will there be?

### Goals

- Write a Deployment from a blank page, and say why every line has to be there.
- Say which of Pod, ReplicaSet and Deployment looks after which.
- Take a Pod that isn't right to one side, where customers can't reach it and you can still get in and look.

### Leave out

Two containers in one Pod, StatefulSets for things that store data, DaemonSets for one on every machine, and changing versions (that has its own topic later).

### References

<https://kubernetes.io/docs/concepts/workloads/pods/>
<https://kubernetes.io/docs/concepts/workloads/controllers/deployment/>
<https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/>
<https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/>
<https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write a Pod on its own, put it on, and delete it | It doesn't come back, and you can say why |
| 2 | Write `web.yaml` from a blank page: one Deployment, three copies. Get a label wrong once on purpose | You've seen the message when it's handed back. All three are `Running`. You can draw who looks after whom |
| 3 | Change it to five with a command, look at the difference, then hand in the file again | You can say why it went back to three |
| 4 | Find the one that answers differently, take it aside, find out why, then send it home | There are always three on stage. You could still get into the one to the side, and you've sent it home |

### Clean-up

It costs nothing, but the cluster takes up memory. Go back to `courts-k8s` and run the block from the beginning that checks the cluster. Only if it says “It's the same one”, `cd pods` again, then run `kubectl delete -f web.yaml`, and look in `kubectl get pods` for anybody who was taken aside and never sent home. If you're carrying on with this group, keep the cluster. If not, go back to `courts-k8s`. The first block below is for Mac and Linux, the second for PowerShell. Every cluster has a certificate of its own. This compares the one in today's `courts` with the one in your `kubeconfig`, and deletes only if they match. Anything else you've put in the cluster since goes too, so think first whether there's something to keep.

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

### Tutor notes and answer key (for the AI only)

**All the way through**

- When I'm writing YAML, don't give me whole stretches of it. Ask what I want the next line to say, then tell me what that line's called.
- If I don't know what goes in a field, have me run `kubectl explain deployment.spec.template` and go down a level at a time.

**Step 1**

Say first: let's see what it's like without a stage manager.

A Pod on its own, `one.yaml`, is only six or seven lines: `apiVersion: v1`, `kind: Pod`, a name, `courts-alone`, under `metadata`, and a container with an image under `spec`.

`kubectl apply -f one.yaml`, `kubectl get pods`, then `kubectl delete pod courts-alone`. Look again in a while, and it's gone: `NotFound`.

For comparison: if it falls over by itself it does get picked up, by whoever's in charge on that one machine. If it's deleted, or the machine's gone, nobody fills the gap.

Ask before moving on: So when would you ever use a Pod on its own?

Listen for: For popping in to have a look, and deleting it afterwards. Anything that has to stay up goes to the stage manager.

**Step 2**

Say first: the sheet has three parts. How many. Which sort of hat to count. What the people look like.

Have me put it together myself. It's all in “What it looks like when it's done”. Don't show me yet.

The mistake on purpose: get a letter wrong in the `courts-odd` under `selector`, then `kubectl apply`. It should say `selector does not match template labels`, and not one Pod gets made.

When it's on, draw it: `kubectl get deploy,rs,pods`, then `kubectl get pod NAME -o jsonpath='{.metadata.ownerReferences[0].kind}'`, which says `ReplicaSet`.

Hints in order: `spec` appears twice. The outer one is about the sheet and the inner one's about the people. The bit in the middle of the name is the `pod-template-hash` in the labels.

Ask before moving on: What happens if I delete the ReplicaSet?

Listen for: The Deployment finds another one at once, and all the Pods get swapped too. Have me try it.

**Step 3**

Say first: change it by shouting, then change it on paper.

`kubectl scale deploy/courts-odd --replicas=5`, and there really are five. Then `kubectl diff -f web.yaml` shows `-  replicas: 5` and `+  replicas: 3`. `kubectl apply -f web.yaml`, and it's back to three.

Hints in order: `diff` only looks and changes nothing, so run it before every `apply`. When something's gone wrong there's nothing bad about changing it with a command. Just remember to put it in the file afterwards.

Ask before moving on: If I want the number to go up and down by itself as people come and go, should `replicas` still be in the file?

Listen for: If something else is changing it automatically, take that line out. Otherwise every `apply` pulls it back.

**Step 4**

Say first: find out which one it is.

To find it, ask each Pod once: `kubectl exec NAME -- node -e "fetch('http://127.0.0.1:3000').then(r => r.text()).then(console.log)"`. Most say $24 an hour. The odd one says $42.

If there's nothing wrong with any of the three, this program gets it wrong three times in ten when it starts. `kubectl rollout restart deploy/courts-odd` gives a fresh lot. It may take a couple of goes.

To take it aside, have me guess first how many there'll be altogether once the label's changed. Then `kubectl label pod NAME app=courts-look --overwrite`. There should be four, three of them in the usual hat.

Why customers can't reach it any more: the Service that takes customers counts the same hat. That's in the next topic.

To find out why: `kubectl logs NAME` says `Read the price list backwards: 24 came out as 42`. It's still alive, so I can get in and see what it was like at the time.

To send it home: `kubectl delete pod NAME`. Nobody takes its place.

For Priti, something like: “The odd one's been taken aside, and there's a new one in its place. It reads the price list backwards as it starts up, about three times in ten. The new one might do it too, so the program has to be changed. Swapping one isn't enough. Until that's done, have it check its own price when it starts, and not take customers if it's wrong.”

Ask before moving on: Wouldn't it be quicker just to delete it?

Listen for: Yes, and the customers would be fine too. But the log goes with it, and what it was like at the time. The next time it happens we still don't know why.

### Quick check answers (for the AI only)

1. It's gone. Nobody had it down that there should be one.
2. It's handed straight back, and nothing gets made.
3. 3. However many it says in the file, that's how many.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `web.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-odd
spec:
  replicas: 3
  selector:
    matchLabels:
      app: courts-odd
  template:
    metadata:
      labels:
        app: courts-odd
    spec:
      containers:
        - name: web
          image: courts-odd:1
          ports:
            - containerPort: 3000
```

### Common mistakes (for the AI only)

- Treating a Pod like a small computer. I get in and change a file, and when it's swapped the change is gone.
- Thinking that deleting the bad one fixed it, when all three come from the same image.
- Changing the `selector`. Kubernetes won't allow it. Once it's set it can't be changed, and the Deployment has to be deleted and made again.
- Forgetting to send home the one that was taken aside. It goes on using memory.

### Explain it back

1. Tell Omar: I deleted one, and another popped up straight away. Didn't it get deleted?
2. What's the difference between a Pod and a Deployment?

For the AI only: It was deleted, and the one that popped up is a different one with a different name. The sheet says three, so when there's one short it fills the gap. If I really want one fewer, I change the number on the sheet. For the second: a Pod is one running copy of the app, and nobody replaces it if it's deleted or its machine goes away. A Deployment is a description of how many copies I want and what they look like. It uses a ReplicaSet to keep that number, matching Pods by their labels, so if I relabel a bad Pod I can take it aside and a new one replaces it.

### Next

There are three copies running, and their names and addresses keep changing. Customers can't possibly keep up. In the next topic, you get a switchboard.
