---
name: Alive, ready, and a limit: the database had a rest, so why did the whole site go down?
line: The rope moved, so they’re alive down there. Alive isn’t the same as ready to work.
need: Have done “Pods and Deployments”, and know what happens when memory runs out
time: 60 min
out: Two checks that ask different things, one limit, and three results you really counted
where: courts-k8s
checked: 2026-12-31
---
## Explanation

There’s a boat that goes out after abalone, and Merle’s on it, looking after the ropes.

Whoever goes down has a rope round their waist. Every so often Merle gives it a pull, and the diver pulls back. If there’s a pull back, all’s well. If there isn’t, Merle starts hauling.

### One pull, and two

The new kid asks whether one pull back means it’s time to send the basket down.

No, says Merle. They’ve only just got down there. They need to find their feet first and see where the rocks are. Send the basket now and it lands on their head. When they’re ready, they’ll pull twice.

Two sorts of pull, for two questions.

One pull: are you still alive? If not, bring them up and send somebody else. In Kubernetes that’s a `livenessProbe`. It comes and asks every so often, and if there’s no answer several times running, the program gets restarted.

Two pulls: can we give you work yet? If not, don’t. Leave them where they are, and wait until they say so. That’s a `readinessProbe`. A Pod that hasn’t said it’s ready is alive and running, and no customers get sent to it:

```text
NAME    READY   STATUS    RESTARTS   AGE
diver   0/1     Running   0          4s
diver   1/1     Running   0          11s
```

It’s the same one, and it took a few seconds to find its feet. `STATUS` says `Running` the whole time. The only thing that changes is `READY`. Go by `Running`, and you’d think it could take customers from the start.

### Asking the wrong thing

One year somebody very keen took over the ropes. It didn’t seem enough to ask only whether they were alive. Why not ask one more thing while you’re at it? Have you got enough abalone?

The water was cloudy that week, and there wasn’t a single one. The divers were honest about it. Every one of them answered no.

That can’t be right, says the keen one, and hauls them all up. Down goes another lot. Got enough? No. Up they come. The ropes didn’t stop all afternoon, and nobody sent down one basket. If the water’s cloudy, changing the diver won’t clear it.

The check for being alive is the one people most often write like this. You have it ask whether the database is there while it’s about it, and it sounds so thorough. Then one day the database has a little rest. Every copy of the program says no, and every one gets restarted. When they’re up again they’re asked again, it’s still not there, and they’re restarted again. Before, you couldn’t book, but you could still look at the courts. Now you can’t even get in the door.

So when you ask whether it’s alive, only ask about itself, and don’t ask about the water. Put something in that check only if swapping the diver would fix it.

### One tank of air

Everybody who goes down has a tank of air, and Merle watches the gauge. The tank’s only so big. When it’s used up you come up, no matter what you’ve just got your hand on.

A memory limit, under `limits`, is that tank. Go past it and you’re stopped on the spot. It says `OOMKilled`, with exit code 137, and then another one’s started. There’s no chance to say anything first.

There’s another number, and it’s written down before anybody gets in the boat. About how much will this person need, and is there room for it? If there isn’t, they don’t get on yet. That one’s called `requests`. The scheduler goes by that number and doesn’t look at how much you really use. Make it too big, and the boat can be plainly empty and still nobody gets on. It just goes on saying `Pending`.

Where do the two numbers come from? See how much it usually uses, and leave a bit over. Don’t copy somebody else’s.

### Before the sun goes down

The keen one isn’t on ropes any more. They do the cooking, and they’re good at it. There’s ginger in the fish soup, and whoever comes up gets a bowl first.

Merle’s bringing in the last rope of the day when somebody down there pulls three times.

Nobody’s ever agreed what three means. Merle stops and thinks about it, and then goes on hauling, nice and slow. The diver comes up, takes off the mask and grins. Nothing wrong. There was a turtle. I wanted you to know.

## Topic · Alive, ready, and a limit: the database had a rest, so why did the whole site go down?

### Before we start

1. In the first few seconds after a site starts, have you ever had an error that was gone when you refreshed?
2. Have you written an address like `/health`? What did it check?
3. Have you seen exit code 137?

It's all on your own computer and there's nothing to pay. While the cluster's running it uses a bit over 1 GB of memory altogether.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Omar: every time you do an update, a few customers tell me they can't
book. A bit later it's fine again.

Priti: I want to add a check, and have it look at the database as
well. If the database isn't there, restart. That'd be the safest.

Lou: don't add it yet. Count how many customers we lose in an update.
Then try that check of yours, and see what happens when the database
really isn't there.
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

Make a small folder called `gate` in `courts-k8s`. If there's one already, look at what's in it first and don't overwrite it. Six files go in it, and `cd gate` to work there.

`app.mjs`:

```js
import { createServer } from 'node:http';
import { hostname } from 'node:os';

// After it starts, it spends ten seconds reading the list of courts, and can't take customers before that
let ready = false;
setTimeout(() => { ready = true; }, 10_000);
const kept = [];
const database = () => fetch('http://courts-db', { signal: AbortSignal.timeout(800) }).then((r) => r.ok, () => false);
createServer(async (req, res) => {
  const say = (code, text) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(text + '\n'); };
  if (req.url === '/alive') return say(200, 'Alive');
  if (req.url === '/database') return (await database()) ? say(200, 'The database is there') : say(503, 'The database is not answering');
  if (req.url === '/ready') return ready ? say(200, 'Ready for customers') : say(503, 'Still reading the list of courts');
  if (req.url === '/fill') { kept.push(Buffer.alloc(40e6, 1)); return say(200, 'Took another 40 MB'); }
  if (!ready) return say(500, 'Cannot book, still reading the list of courts');
  if (!(await database())) return say(503, 'You can look at the courts, but not book right now');
  say(200, 'Booked: ' + hostname());
}).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

`db.mjs`:

```js
import { createServer } from 'node:http';

// A pretend database. All it can say is that it's here
createServer((req, res) => res.end('Here\n')).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

This one plays the customers, `visit.mjs`:

```js
// A customer every 0.2 seconds, for SECONDS seconds. At the end, count how often each answer came
const end = Date.now() + Number(process.argv[2] ?? 40) * 1000;
const seen = new Map();
while (Date.now() < end) {
  const text = await fetch('http://courts-gate', { headers: { connection: 'close' }, signal: AbortSignal.timeout(3000) })
    .then(async (r) => r.status + ' ' + (await r.text()).split(':')[0].trim(), () => 'Nobody answered');
  seen.set(text, (seen.get(text) ?? 0) + 1);
  await new Promise((r) => setTimeout(r, 200));
}
for (const [text, n] of seen) console.log(String(n).padStart(4), text);
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
COPY app.mjs db.mjs visit.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

`db.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-db
spec:
  replicas: 1
  selector:
    matchLabels:
      app: courts-db
  template:
    metadata:
      labels:
        app: courts-db
    spec:
      containers:
        - name: db
          image: courts-gate:1
          command: ["node", "/srv/db.mjs"]
---
apiVersion: v1
kind: Service
metadata:
  name: courts-db
spec:
  selector:
    app: courts-db
  ports:
    - port: 80
      targetPort: 3000
```

The site, and the only one you'll change, `gate.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-gate
spec:
  replicas: 3
  selector:
    matchLabels:
      app: courts-gate
  template:
    metadata:
      labels:
        app: courts-gate
    spec:
      containers:
        - name: web
          image: courts-gate:1
---
apiVersion: v1
kind: Service
metadata:
  name: courts-gate
spec:
  selector:
    app: courts-gate
  ports:
    - port: 80
      targetPort: 3000
```

Make the image and put it all on:

```bash
docker build -t courts-gate:1 .
kind load docker-image courts-gate:1 --name courts
kubectl apply -f db.yaml -f gate.yaml
```

### Quick checks

1. (Step 1) `kubectl get pods` says `0/1 Running`. Is it broken? Can customers get to it?
2. (Step 2) A program that sends text messages relies on another company to deliver them. That company's down for an hour. Should the check for being alive fail?
3. (Step 3) A Pod usually uses 90 MB, and you set the limit to 100 MB. What are you going to run into?

### Goals

- Say which check is in charge of restarting, which decides whether customers come, and what each should ask.
- Use results you've counted to show how much harm a badly written check can do.
- Write a memory limit and a request, and recognise `OOMKilled` and `Pending`.

### Leave out

`startupProbe` (only for programs that are very slow to start, and it's enough to know there is one), whether to set a limit on CPU, and changing the number of copies automatically as people come and go.

### References

<https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/>
<https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/>
<https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | With no checks at all, restart it while customers keep coming, and count. Add `/ready` and count again | The two counts are side by side. “Cannot book” goes from dozens to none |
| 2 | Do what Priti says and have the alive check ask the database. Turn the database off for a minute and a half, and watch | You've seen `RESTARTS` climb. Change it to ask only about itself and do it again, and `RESTARTS` is 0 |
| 3 | Set a memory limit and fill it up. Then make the request too big | You've seen `OOMKilled` and `Pending`, and can say which number caused each |
| 4 | Answer Priti | There are numbers in it, and it says where that check really belongs |

### Clean-up

It costs nothing. Go back to `courts-k8s` and run the block from the beginning that checks the cluster. Only if it says “It's the same one”, `cd gate` again, then run `kubectl delete -f gate.yaml -f db.yaml` and `kubectl delete pod visitor --ignore-not-found`. If you're carrying on with this group, keep the cluster. If not, go back to `courts-k8s`. The first block below is for Mac and Linux, the second for PowerShell. Every cluster has a certificate of its own. This compares the one in today's `courts` with the one in your `kubeconfig`, and deletes only if they match. Anything else you've put in the cluster since goes too, so think first whether there's something to keep.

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

- Each time, have me guess the number first, then run it. It's normal for mine to be different from the ones below. What matters is how far apart they are.
- After every change to `gate.yaml` and `kubectl apply`, wait for `kubectl rollout status deploy/courts-gate` to say it's done before counting.

**Step 1**

Say first: Omar says “a few customers”. Let's count how many.

Always do: open a terminal to play the customers, `kubectl exec deploy/courts-db -- node /srv/visit.mjs 40`. Three seconds later, in another terminal, `kubectl rollout restart deploy/courts-gate`. Check the cluster from `courts-k8s` in both terminals first.

The time we did it, 179 came. 145 booked, 32 couldn't, and 2 found nobody answering.

Then add a `readinessProbe`: under `httpGet`, `path: /ready` and `port: 3000`, and `periodSeconds: 2`. Do it again, and have the customers come for 60 seconds, because the swap's slower now that it waits for each one to find its feet.

That time we had 231. 226 booked and 5 found nobody answering. Not one of them got “Cannot book”.

Hints in order: the `apply` that adds the check swaps them all as well, so wait until that's done before counting. If there are still a few of “Nobody answered”, it's because the old one leaves too fast while somebody's on their way to it. The topic about changing versions takes care of that.

Ask before moving on: Why's it better when it's slower?

Listen for: An old one's only stopped once a new one has said it's ready, so there's somebody taking customers all the way through.

**Step 2**

Say first: write it the way Priti said and look once. It's quicker than arguing.

Add a `livenessProbe` with `path: /database`, `initialDelaySeconds: 15`, `periodSeconds: 5` and `failureThreshold: 2`. When they've been swapped, there are `0` restarts everywhere.

Turn off the database: `kubectl scale deploy/courts-db --replicas=0`. The customers have to stand somewhere else too: `kubectl run visitor --image=courts-gate:1 --restart=Never --command -- node /srv/visit.mjs 90`, and after ninety seconds, `kubectl logs visitor`.

The time we did it, all three were restarted 4 times in those ninety seconds, and two of them said `CrashLoopBackOff`. Of 234 customers, 56 found nobody answering. After the database was switched back on, it was most of a minute before those two were back, because each restart waits longer than the last.

Change it to `path: /alive` and bring the database back. Wait until they're all fine, then turn it off again. The time we did it, `RESTARTS` was 0, and all 260 customers were told “You can look at the courts, but not book right now”.

Hints in order: after a few restarts the gaps get longer, ten seconds, twenty seconds, up to five minutes. The end of `kubectl describe pod` says which check it was that failed.

Ask before moving on: So should `/ready` ask about the database?

Listen for: See whether it's still any use without one. Here you can still look at the courts, so it doesn't ask. If it can't do a thing without it, it could. Only then, the moment the database rests, all of them say they're not ready and customers find nobody answering. That needs thinking about as well.

**Step 3**

Say first: set it, then burst it.

Add `resources`: under `requests`, `cpu: 100m` and `memory: 64Mi`. Under `limits`, `memory: 160Mi`.

To burst it, choose a Pod and run `kubectl exec NAME -- node -e "fetch('http://127.0.0.1:3000/fill').then(r => r.text()).then(console.log)"` over and over. The first three times it says it took another 40 MB. The fourth ends in `exit code 137`.

Look: `RESTARTS` is 1, and `kubectl describe pod NAME` says `OOMKilled`.

Too big: change `cpu` to `20` and `apply`. The new one says `Pending`, and the last line of `describe` has `Insufficient cpu`. The three old ones are still taking customers. Change it back after looking.

Hints in order: it hasn't used any yet and still can't get in, because the scheduler only looks at the number that's written down. On a very big computer 20 might fit, so write 200.

Ask before moving on: If we take the limit out, does `OOMKilled` go away?

Listen for: That one won't be the first to fall over. It'll go on eating until the whole machine runs short, and then others on the same machine fall over with it.

**Step 4**

For Priti, something like: “We lose customers in an update because the new one takes them before it's finished reading the list of courts. With /ready, the ones who couldn't book went from 32 to 0. I tried that check of yours. The database rested for ninety seconds, all three copies were restarted 4 times each, and 56 customers couldn't even get in the door. The database came back, and two of the three still took most of a minute. So the alive check only asks about itself. Somebody does need to keep an eye on whether the database is there. That goes in an alert, which wakes a person and doesn't restart the site.”

Ask before moving on: `/alive` only says “Alive”. Isn't that too little?

Listen for: If it can answer, it isn't stuck, and being stuck is exactly the sort of thing a restart can cure. Other troubles won't be cured by restarting.

### Quick check answers (for the AI only)

1. Not necessarily. Most likely it isn't ready yet, or the check's asking in the wrong place. Customers don't get sent to it.
2. No. Restarting this program won't bring that company back.
3. As soon as it's a bit busy it's `OOMKilled`, and restarted again and again. For a limit, look at the busiest time and leave a bit over.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. What's been added below `image` in `gate.yaml`:

```yaml
resources:
  requests:
    cpu: 100m
    memory: 64Mi
  limits:
    memory: 160Mi
readinessProbe:
  httpGet:
    path: /ready
    port: 3000
  periodSeconds: 2
livenessProbe:
  httpGet:
    path: /alive
    port: 3000
  initialDelaySeconds: 15
  periodSeconds: 5
  failureThreshold: 2
```

### Common mistakes (for the AI only)

- Both checks have the same address, and it checks everything.
- The program takes thirty seconds to start, and the alive check starts asking after ten. It never gets up.
- Seeing `Running` and calling it done, without looking at `READY`.
- Copying a limit of `512Mi` from the internet without ever looking at how much this one uses.

### Explain it back

1. Tell Priti: we check one more thing, so how can it be less steady?
2. What's the difference between a liveness probe and a readiness probe?

For the AI only: When that check fails, what it does is restart the site. The database isn't there. Restart the site, and the database still isn't there, and now there's one more thing broken. What to check depends on what happens when it fails. For the second: readiness decides whether a Pod gets traffic. If it fails, the Pod keeps running but no requests are sent to it. Liveness decides whether the container is restarted. So liveness should only check things a restart can fix. If it checks the database, a short database outage restarts every copy and makes things worse.

### Next

It can say for itself whether it's ready. The next topic relies on just that, to put in a new version without the customers knowing.
