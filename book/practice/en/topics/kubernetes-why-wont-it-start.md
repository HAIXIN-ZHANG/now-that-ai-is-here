---
name: Why won’t it start: five new halls, five ways to fail
line: Five kites, and not one in the air. No two of them had the same thing wrong.
need: Have done the earlier topics in this group, and can read kubectl get pods
time: 50 min
out: A table you wrote yourself: when you see this word, type this first
where: courts-k8s
checked: 2026-12-31
---
## Explanation

It’s kite day, and the school’s down on the foreshore. Five kids have made five kites, and not one of them’s up.

The art teacher comes running, starts with the first one, takes it to bits and glues it together again. By the second kite it’s nearly time to go home.

Don’t take them apart yet, says Reg, who looks after the reserve. Stand back a bit, and look at how each of them isn’t flying.

### Look first, hands later

One kite isn’t even here. The kid’s standing there with nothing, because the shop didn’t have that sort. One’s still on the bench. The grass is full, and it hasn’t had its turn. One’s all finished and lying ready, and it hasn’t got a string. Somebody was going to bring that from home, and didn’t. One goes up for three seconds and comes down on its nose, goes up again, and comes down again. And there’s one that’s up there flying beautifully, only the person keeping score is standing in the wrong spot, looking at another piece of sky.

They’re all “not up”, and there’s a different person to see about each one. For the first it’s the shop. For the second, whoever’s in charge of the grass. For the third, somebody goes home and gets the string. The fourth’s the only one where it’s worth looking at the frame.

In Kubernetes, the `STATUS` column of `kubectl get pods` tells you in what way it isn’t up:

- `ImagePullBackOff`: it never got hold of the thing.
- `Pending`: it hasn’t had its turn. There’s no machine with room for it.
- `CreateContainerConfigError`: a setting it was promised hasn’t been handed over.
- `CrashLoopBackOff`: it went up and came down by itself, over and over.
- `Running`, but `READY` says `0/1`: it’s in the air, and nobody’s counting it.

See which word it is, and you know who to ask next.

### Some speak for themselves

With the one that keeps coming down, ask the kite. A program that’s been running has left a few words behind, and `kubectl logs` shows them. It may have only just been started again and not have got round to saying anything. Add `--previous`, and you’ll hear what it said before it came down the last time.

The others haven’t said a thing. They haven’t opened their mouths yet. Ask `kubectl logs`, and all you’ll hear is that it hasn’t started. Then you have to look at what others have written down about it:

```text
$ kubectl describe pod NAME
```

Go right to the end, and there’s a part called `Events`. Who wanted to put it where and why that didn’t come off, who went to fetch what, and what they were told when they got there. It’s all in there. A lot of people have been stuck for an afternoon with the answer in the last three lines.

There’s one thing to watch. Those words aren’t kept for long, around an hour unless somebody’s changed it. Come in the morning to find out about the middle of the night, and they’ve most likely gone.

And some of what’s written sounds like an answer when it only happened afterwards. For the kite that came down, somebody’s put “looked a third time, not in the sky”. Well, no. It’s on the ground. You can follow that line and search the sky until dark. Find the first thing that went wrong, and start from there.

### One kite at a time

The teacher wants to swap all five for the same sort and start again. Reg shakes his head. Then you’d know there’s one sort that flies. You wouldn’t know what was the matter with these five, and next year they’d be made the same way.

Change one thing, let it go once, and see how it looks now. If it’s gone from not turning up to coming down on its nose, that’s one step further. It’s past the first thing, and now you can see the next.

When the sun’s sitting on the water, there are four up there.

Somebody’s brought the string for the fifth, and the wind’s dropped. The kid sits on the bench with the kite on their lap. Reg’s sitting there too. Give it a minute, he says.

After a while the grass moves a bit.

## Topic · Why won’t it start: five new halls, five ways to fail

### Before we start

1. The last time a Pod wouldn't start, what did you type first?
2. What can you see with `kubectl logs`, and what with `kubectl describe`?
3. Was there ever a time when you deleted it, did it again and it was fine, and you still don't know why?

It's all on your own computer and there's nothing to pay. While the cluster's running it uses a bit over 1 GB of memory altogether.

### Starting code

A badminton business is opening five new halls. The people and the data are made up. Priti says:

```text
Priti: all five use the same image. I went through and changed the
name for each one, and not one of them will start.
I've deleted them and done it again three times, and it's the same.
We open at eight tomorrow morning.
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

Make a small folder called `five` in `courts-k8s`. If there's one already, look at what's in it first and don't overwrite it. Three files go in it, and `cd five` to work there.

`app.mjs`:

```js
import { createServer } from 'node:http';

if (!process.env.HALL) {
  console.error('There is no HALL, so I do not know which hall this is. Not opening');
  process.exit(1);
}
createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(process.env.HALL + ', online booking\n');
}).listen(3000, () => console.log('Open, listening on 3000'));
process.on('SIGTERM', () => process.exit(0));
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
COPY app.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

This one writes all five halls into one `five.yaml`. Don't read it yet, because the answers are in it. `make.mjs`:

```js
import { writeFileSync } from 'node:fs';

// Five halls, one file each, and one thing wrong in each. Don't read this yet, the answers are in it
const good = { image: 'courts-five:1', env: 'HALL', cpu: '50m', port: 3000, map: 'courts-hall' };
const halls = {
  north: { image: 'courts-fvie:1' },
  south: { env: 'HAL' },
  east: { cpu: '40' },
  west: { map: 'courts-halls' },
  centre: { port: 3001 },
};
const parts = ['apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: courts-hall\ndata:\n  hall: Practice hall\n'];
for (const [name, odd] of Object.entries(halls)) {
  const h = { ...good, ...odd };
  parts.push(`apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${name}
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ${name}
  template:
    metadata:
      labels:
        app: ${name}
    spec:
      containers:
        - name: web
          image: ${h.image}
          env:
            - name: ${h.env}
              valueFrom:
                configMapKeyRef:
                  name: ${h.map}
                  key: hall
          resources:
            requests:
              cpu: ${h.cpu}
          readinessProbe:
            httpGet:
              path: /
              port: ${h.port}
            periodSeconds: 2
`);
}
writeFileSync('five.yaml', parts.join('---\n'));
console.log('Wrote five.yaml');
```

```bash
docker build -t courts-five:1 .
kind load docker-image courts-five:1 --name courts
node make.mjs
kubectl create namespace courts-five
kubectl apply -n courts-five -f five.yaml
```

Then wait a minute, so that each has time to go wrong in its own way.

### Quick checks

1. (Step 1) A Pod's said `Pending` for ten minutes. Do you start with the program's log?
2. (Step 2) It says `CrashLoopBackOff`, and `kubectl logs` is empty. What do you type next?
3. (Step 3) You put the image's name right, and it goes from `ImagePullBackOff` to `CrashLoopBackOff`. Did you get it wrong?

### Goals

- See the word under `STATUS` and say who to ask first, and what to type.
- Find the cause of all five yourself, changing one thing at a time.
- End up with a table to follow next time, with no deleting and doing it again.

### Leave out

A machine that's broken, network rules that get in the way, and storage that won't connect. Look at `Events` for those too. If the cause isn't in the file you wrote, go to whoever runs the cluster.

### References

<https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/>
<https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/>
<https://kubernetes.io/docs/concepts/containers/images/>
<https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Only look, and change nothing. Which word does each hall have? Sort them into two piles by who to ask | One pile can speak for itself, and for the other you read `Events`. No file's been touched |
| 2 | Go through them one at a time, and copy down the one line that matters for each | Five lines, and for each you can point at the line in `five.yaml` |
| 3 | Change `five.yaml`, one hall at a time, `apply`, and see what it turns into | All five say `1/1`. If one of them did something you didn't expect, you can say what |
| 4 | Write a table for Priti, and tell her why deleting it all three times didn't help | Five rows: the word you see, what to type first, and what it most likely is |

### Clean-up

It costs nothing. Go back to `courts-k8s` and run the block from the beginning that checks the cluster. Only if it says “It's the same one”, `cd five` again, then run `kubectl delete namespace courts-five`, only that one, and everything in it goes too. The image is `docker rmi courts-five:1`. This is the last one in the group. If you don't want the cluster any more either, go back to `courts-k8s`. The first block below is for Mac and Linux, the second for PowerShell. Every cluster has a certificate of its own. This compares the one in today's `courts` with the one in your `kubeconfig`, and deletes only if they match. Anything else you've put in the cluster since goes too, so think first whether there's something to keep.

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

- For each hall, have me say first which stage the word says it didn't get past, and only then type anything.
- Don't let me read `five.yaml` looking for the odd one out. When something really goes wrong there's no good one next to it.
- Every command needs `-n courts-five`. Forget it, and it says there's nothing there.

**Step 1**

`kubectl get pods -n courts-five`. I should see these, not necessarily in this order:

- `north` is `ErrImagePull` or `ImagePullBackOff`
- `south` is `CrashLoopBackOff` or `Error`, and its `RESTARTS` keeps going up
- `east` is `Pending`
- `west` is `CreateContainerConfigError`
- `centre` is `Running` with `0/1`

The ones to ask directly are `south`, and `centre` too. The other three have never run, so they've got nothing to say.

Ask before moving on: `centre` says `Running`. Why does it count as not starting?

Listen for: `READY` is 0, so no customers get sent to it. For a customer it might as well be shut.

**Step 2**

Say first: `kubectl describe pod -n courts-five -l app=north`, and go right to the end.

The lines to find:

- `north`: `Failed to pull image "courts-fvie:1"`. The name's misspelt.
- `south`: `kubectl logs -n courts-five -l app=south --previous` says “There is no HALL, so I do not know which hall this is. Not opening”. The file says `HAL`. Now and then `--previous` says it can't get the log. Wait a few seconds and type it again.
- `east`: `0/3 nodes are available` and `2 Insufficient cpu`. It's asking for 40. There's also one with an `untolerated taint`. That's the machine that runs things, and it doesn't take customers' programs in the first place.
- `west`: `configmap "courts-halls" not found`. There's an `s` too many.
- `centre`: the log says “Open, listening on 3000”, and `Events` says `Readiness probe failed`. It's knocking at `3001`.

Hints in order: the `Events` for `south` can say the check failed as well. That's because it had already fallen over, so don't follow that one. If there are too many events, use `kubectl get events -n courts-five --sort-by=.lastTimestamp`. The line about not getting the image goes on to say it may need a login. It gives the same answer for a wrong name as for no permission.

Ask before moving on: With `centre`, is the program wrong or the check? How do you know?

Listen for: The check. Go in and ask: `kubectl exec -n courts-five deploy/centre -- node -e "fetch('http://127.0.0.1:3000').then(r => r.text()).then(console.log)"`. It answers perfectly well.

**Step 3**

Say first: one hall at a time. After changing it, say what it's going to turn into, and then `apply`.

Change only `five.yaml`. Leave `make.mjs` alone, and don't use `kubectl edit`. What's changed in the cluster gets covered over next time.

What should `east` be? Have me decide, and say why. The others say `50m`.

Hints in order: after `apply` the old one takes a while to go, so look for the one with a new name. If the old one lingers, go by `kubectl get deploy -n courts-five`.

Ask before moving on: Why not change all five together and then send them up?

Listen for: Here you could, because the halls are separate. If one hall has two things wrong and you change both together, then when it works you don't know which it was, and when it doesn't you know even less.

**Step 4**

What the table can look like:

| What you see | What to type first | What it most likely is |
|---|---|---|
| `ImagePullBackOff` | `describe`, the last few lines | The name or version's wrong, or there's no permission to fetch it |
| `CrashLoopBackOff` | `logs --previous` | The program says why itself. Often there's a setting missing |
| `Pending` | `describe` | It's asking for too much, or no machine will have it |
| `CreateContainerConfigError` | `describe` | The ConfigMap or Secret isn't there, or the name's wrong |
| `Running`, `0/1` | `describe`, then `logs` | The check's knocking at the wrong place, or it really isn't ready |

For Priti: “All five are up. Each had one thing wrong. An image name was misspelt, `HALL` was written `HAL`, one asked for 40 processors, one ConfigMap name had an s too many, and one check knocked one port along. Deleting and doing it again sent up the same file, so it broke in exactly the same way, and it threw away what the last one had said. Next time, look at which word's in that column first.”

Ask before moving on: When is deleting it and starting again the right thing to do?

Listen for: When there's nothing wrong with the file and that one copy's got itself stuck. Save the log first, then delete it and let another take its place. If the new one does the same, go back to the file.

### Quick check answers (for the AI only)

1. No. It's never run, so there's no log. Look at the end of `describe`, to see whether nowhere has room or nowhere will have it.
2. `kubectl logs --previous`, for the time before. If that's empty too, look at the exit code in `describe`. 137 is most likely memory.
3. No. It's got the image now, and this is about what happens after the program starts. That's one step further.

### Common mistakes (for the AI only)

- Going to `kubectl logs` for everything, being told it hasn't started, and deciding there's nothing to go on.
- Seeing `CrashLoopBackOff` and giving it more memory. See what it says for itself first.
- Reading only the first line of the events. That's the oldest.
- Fixing it straight in the cluster, and not in the file.

### Explain it back

1. Tell Priti: you deleted it and did it again three times, so why's it still the same?
2. A Pod won't start. How do you find out why?

For the AI only: The one that's running is made from the file. The file hasn't changed, so however many times you make it, it comes out the same. See which stage it's stuck at first, then change that line in the file. For the second: I look at the status first, because it tells me which step failed. If it's Pending, or can't pull the image, or is missing a config, the container never started, so I read the events at the end of kubectl describe. If it's crash looping, I read the logs from the previous run. If it's running but not ready, I check the readiness probe. Then I fix one thing in the manifest and apply it again.

### Next

That's where this group ends. Take a small site of your own, write a Deployment and a Service for it from an empty page, and put it on. It'll most likely break for you first, so follow the table.
