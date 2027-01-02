---
name: A new version, and back again: one zero too many, and 45 customers saw it
line: The bridge needs new boards, and people still have to get across.
need: Have done “Alive, ready, and a limit”, and can write a readinessProbe
time: 60 min
out: The counts from three updates, and a note that says what to do first when one goes wrong
where: courts-k8s
checked: 2026-12-31
---
## Explanation

There’s a footbridge over the creek with six boards in it. They’ve been there twenty years, and it’s time.

At the meeting somebody says to close it for three days. The baker on the far side won’t have that. In three days nobody’ll want the bread.

You don’t have to close it, says the carpenter.

### One board at a time

The carpenter nails a new one down beside the old ones, stands on it and jumps twice. It holds. Only then does an old one come up. Another nail, another jump, another old one. There’s a way across the whole time. People look down, notice that board’s a bit paler than the rest, and they’re over.

When Kubernetes changes versions it goes the same way. It’s called a rolling update. Look when it’s about halfway, and both lots are there:

```text
RS                  WANT   READY
bridge-757d6f589c   2      2
bridge-7cf66d46     6      3
```

The top row’s the old ones, and there are two left. The row underneath is the new ones. It wants six, and three of them have found their feet.

Halfway through, both sorts of board are in use. Some people step on new ones and some on old. The same person going over twice won’t step on the same ones. So a new version has to get on with the old one. If you’ve changed something in the database, the old version has to be able to make sense of it too.

### Two jumps, and a crack

One of the new boards goes down, the carpenter jumps, and it creaks and splits.

Everything stops. Not one more old board comes up. There’s one on the bridge that you can’t step on, and the rest are fine. People crossing don’t even know anything happened. The carpenter sits down on the bank and waits for somebody to bring more timber.

This is what that “are you ready?” check is for. The new one never says it’s ready, so the update stops where it is, and the old ones go on taking customers. It doesn’t go back by itself. It only stops, and after a while writes a line saying this has taken too long. Somebody has to come and look.

If you didn’t write a check, that’s the same as not jumping. The cracked ones get nailed down too, all the way across.

### The kind that doesn’t creak

The most trouble is a board that takes both jumps and doesn’t move, and is a lovely colour. It’s only been put in upside down, with the nails pointing up.

No check’s going to see that. It’s perfectly steady. You find out when somebody steps on it and yells.

Programs can be like that. It starts and it answers everything, and there’s one zero too many on the price. The checks are green, the update sails through, and it’s all done in seconds. Only customers can see this one. So when you’ve changed over, go across yourself and see what it really says.

When it happens, don’t start by working out why. Pull up the ones you just put in, and nail the old ones back. The carpenter hasn’t thrown them away. They’re stacked at the end of the bridge, ready to pick up, so going back is as quick as coming over was.

There’s one more thing after that. Go home and fix the drawing. It still has the nails pointing up, and tomorrow the apprentice will follow the drawing and nail it all down again.

### Look at the feet before you pull

One apprentice was quick. The new board was barely down, and up came the old one. There was somebody standing on it, with a tray of prawns. The creek got the prawns.

The person at the end of the bridge who tells people which way to go hadn’t had time to shout.

You lose a customer or two like that when you change versions as well. The old one hears that it’s time to go, and goes. Whoever’s sending people along hasn’t heard yet, and sends it one more. The cure isn’t clever. Have the old one stand there five more seconds, until everybody who’s pointing the way has been told, and then go.

On the day it’s finished, the baker sends over a loaf that’s still warm. The carpenter sits on a new board to eat it, and pulls in both knees when somebody comes by.

## Topic · A new version, and back again: one zero too many, and 45 customers saw it

### Before we start

1. How do you usually put in a new version of a site? How long is it down in between?
2. When it's done, what do you look at before you say it's fine?
3. The last time you had to go back to an old version, how long did it take?

It's all on your own computer and there's nothing to pay. While the cluster's running it uses a bit over 1 GB of memory altogether.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. Lou says:

```text
Lou: there are three versions to put in today, 1.1, 1.2 and 1.3.
Omar's side can't stop while you do it.
One of them's going to go wrong, and maybe more than one. When it
does, I want it fixed within two minutes.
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

Make a small folder called `price` in `courts-k8s`. If there's one already, look at what's in it first and don't overwrite it. Four files go in it, and `cd price` to work there.

`app.mjs`:

```js
import { createServer } from 'node:http';

// Which version this is, what it charges, and which extra setting it needs are all fixed when the image is made
const { VERSION, PRICE, NEEDS } = process.env;
let ready = false;
setTimeout(() => {
  ready = !NEEDS || Boolean(process.env[NEEDS]);
  console.log(ready ? VERSION + ' is ready' : VERSION + ' is missing ' + NEEDS + ', so it will not take customers');
}, 3000);
createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.url === '/ready') { res.statusCode = ready ? 200 : 503; return res.end('\n'); }
  setTimeout(() => res.end(VERSION + ', $' + PRICE + ' an hour\n'), 100);
}).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

This one plays the customers, `visit.mjs`:

```js
// Customers keep coming, one every 0.1 seconds. Count them at the end
const end = Date.now() + Number(process.argv[2] ?? 40) * 1000;
const seen = new Map();
while (Date.now() < end) {
  const text = await fetch('http://courts-price', { headers: { connection: 'close' }, signal: AbortSignal.timeout(3000) })
    .then(async (r) => (await r.text()).trim(), () => 'Nobody answered');
  seen.set(text, (seen.get(text) ?? 0) + 1);
  await new Promise((r) => setTimeout(r, 100));
}
for (const [text, n] of seen) console.log(String(n).padStart(4), text);
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
ARG VERSION=1.0
ARG PRICE=24
ARG NEEDS=
ENV VERSION=$VERSION PRICE=$PRICE NEEDS=$NEEDS
COPY app.mjs visit.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

`price.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-price
spec:
  replicas: 4
  progressDeadlineSeconds: 60
  selector:
    matchLabels:
      app: courts-price
  template:
    metadata:
      labels:
        app: courts-price
    spec:
      containers:
        - name: web
          image: courts-price:1.0
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
            periodSeconds: 1
---
apiVersion: v1
kind: Service
metadata:
  name: courts-price
spec:
  selector:
    app: courts-price
  ports:
    - port: 80
      targetPort: 3000
```

Make four images and send them in:

```bash
docker build -t courts-price:1.0 .
docker build --build-arg VERSION=1.1 --build-arg PRICE=26 -t courts-price:1.1 .
docker build --build-arg VERSION=1.2 --build-arg PRICE=26 --build-arg NEEDS=HALL -t courts-price:1.2 .
docker build --build-arg VERSION=1.3 --build-arg PRICE=260 -t courts-price:1.3 .
kind load docker-image courts-price:1.0 courts-price:1.1 courts-price:1.2 courts-price:1.3 --name courts
kubectl apply -f price.yaml
```

### Quick checks

1. (Step 2) An update stops halfway. Two new ones say `0/1` and three old ones say `1/1`. How are the customers? How much of a hurry are you in?
2. (Step 3) The new version renamed a column in the database. If you go back to the old version, is everything all right?
3. (Step 3) You've gone back with a command. Then a colleague changes the number of copies and runs `kubectl apply` on the same file. What happens?

### Goals

- Put in a new version, count while it's happening, and say how many customers were lost and why.
- Tell “stopped halfway” from “it went in, and it's wrong”, and say what to do first in each.
- After going back, fix the file too, so that it doesn't happen again tomorrow.

### Leave out

Giving it to a few people first, setting up both side by side and switching over, how to change a table in the database (that's in the topics about releases and changing tables), and tools that release automatically.

### References

<https://kubernetes.io/docs/concepts/workloads/controllers/deployment/>
<https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/>
<https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Go from 1.0 to 1.1 while customers keep coming, and count | You can say how long both versions were in use, and how many found nobody answering |
| 2 | Go to 1.2, see where it stops, find out why, and go back to 1.1 | The customers only ever saw 1.1. You can say why there was no need to panic |
| 3 | Go to 1.3 and look at the price yourself. Go back, then put the file right | You know how many seconds going back took. `kubectl diff` shows no difference |
| 4 | Have the old ones stand there five more seconds, and change over once more. Write a note for whoever's on call | Nobody answering goes to 0. The note's five lines or fewer |

### Clean-up

It costs nothing. Go back to `courts-k8s` and run the block from the beginning that checks the cluster. Only if it says “It's the same one”, `cd price` again, then run `kubectl delete -f price.yaml` and `kubectl delete pod visitor --ignore-not-found`. There are four `courts-price` images, all made this time: `docker rmi courts-price:1.0 courts-price:1.1 courts-price:1.2 courts-price:1.3`. Whether to keep the cluster is the same as in the last topic.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Don't tell me beforehand which version's bad. I may work some of it out from those lines in the `Dockerfile`. That's fine. Have me guess first.
- To play the customers: `kubectl run visitor --image=courts-price:1.0 --restart=Never --command -- node /srv/visit.mjs 40`, and wait two or three seconds before changing over. When it's finished, `kubectl logs visitor`, then `kubectl delete pod visitor`, or the next one won't start.
- To change versions: edit `image` in `price.yaml`, look with `kubectl diff -f price.yaml`, then `kubectl apply -f price.yaml`.

**Step 1**

Say first: there are four copies. By default at most one extra is started first, and at most one is missing.

Watch it with `kubectl rollout status deploy/courts-price`. I should see both prices, $24 an hour from 1.0 to begin with, $26 from 1.1 afterwards, and a mixture in between.

The time we did it, the change took 8 seconds. 166 customers came, and 2 found nobody answering. Remember that for now. Step 4 takes care of it.

Ask before moving on: For a while, two customers who came at the same moment saw different prices. Does it matter?

Listen for: Two dollars for a few seconds doesn't matter here. If the new version stored bookings in another form that the old one couldn't read, it would. Then the change has to go in as two releases.

**Step 2**

Go to 1.2, wait ten seconds, then `kubectl get pods`. I should see two new ones with `0/1` and three old ones with `1/1`, and nothing moving any more. The customers all get 1.1, and not one's lost.

To find out why: `kubectl logs` on a new one says `1.2 is missing HALL, so it will not take customers`.

Wait a bit longer: after a minute `kubectl rollout status` says `exceeded its progress deadline`. It's only telling us. It won't go back by itself.

Go back: change the file to 1.1 and `apply`. Or `kubectl rollout undo deploy/courts-price`, and then remember to change the file as well.

Hints in order: `progressDeadlineSeconds` is ten minutes by default, and here it's sixty seconds. If something releases automatically, it has to look for this line, or it'll think it worked. Once the setting's filled in, 1.2 would go in too. Don't fill it in yet.

Ask before moving on: If we took out the `readinessProbe`, what would 1.2 do?

Listen for: It'd go in all the way and report success. All four would be the kind that won't take customers, and we'd have shut our own door.

**Step 3**

Go to 1.3. It's done in seconds, it says it worked, and they're all `1/1`. Ask me: is it fine?

Have me look myself: `kubectl exec deploy/courts-price -- node -e "fetch('http://courts-price').then(r => r.text()).then(console.log)"`. $260 an hour. If it times out, wait a few seconds and ask again. It most likely got one that had just left.

Go back: `kubectl rollout undo deploy/courts-price`, which is seconds too. It gives a warning that this is managed from a file, and the file hasn't been changed to match.

The time we did it, it took a few seconds to look at the price and decide, and 45 customers saw $260 between the change and the way back.

Fix the file: `kubectl diff -f price.yaml` shows 1.3 still there on the `+` line. Change it to 1.1, run `diff` again, and it says nothing at all.

Hints in order: `kubectl rollout history deploy/courts-price` shows which versions there are to go back to, but the column at the end says `<none>`, so there's no telling which is which. That's why the version belongs in the image's name. Don't use `latest`. Going back to it only gets you the same thing.

Ask before moving on: What about those 45 customers?

Listen for: Going back only means there won't be any more. The ones who've already paid $260 have to be found and given their money back. That's a matter of looking through the bookings, and Kubernetes can't help.

**Step 4**

Say first: the ones who found nobody answering are the board that was pulled up too quickly.

In the container's part, add `lifecycle` with a `preStop`, a `sleep` and `seconds: 5`. `apply` it once and wait until the old ones have all left. Then run `kubectl rollout restart` and count. The first time may still lose some, because the ones that are leaving don't have that line yet.

We did it twice in a row, 387 customers, and lost none. That doesn't mean we never will. Count again when there are more people.

Hints in order: if it's written and does nothing, look at the indents. `lifecycle` lines up with `image`. A somewhat older cluster doesn't know `sleep`, and needs it written as running a command.

What the note can look like:

```text
1. Stopped halfway, old ones still there: customers are fine. Read the
   log of a new one, put the old version back in the file, apply
2. It went in, and it's wrong: kubectl rollout undo first, then fix the
   file until diff shows nothing
3. After every change, look at the real price yourself. "Success" isn't
   enough
4. If that version changed the database, don't go back yet. Ring Lou
5. Tell the group: when it went in, when it came out, how many saw it
```

Ask before moving on: Why does number 4 say to ring somebody first?

Listen for: The old version may not be able to read the new tables. Going back could break it worse.

### Quick check answers (for the AI only)

1. They're fine. They're all on the three old ones, and there's just one fewer to serve them. No need to panic. Go and see why the new ones aren't well.
2. Most likely not. The old version's still looking for the old name.
3. The wrong version goes back in, because that's still what the file says.

### Common mistakes (for the AI only)

- Seeing that the update's stopped, and running `apply` again and again.
- Walking off as soon as it says it worked, without looking at the real page.
- Going back without changing the file. Next day somebody runs `apply`, and there it is again.
- Calling every image `latest`, so there's no telling whether anything changed.

### Explain it back

1. Tell Omar: 1.2 really was broken, so why didn't you get a single phone call?
2. How would you roll back a bad release on Kubernetes?

For the AI only: The two new ones never said they were ready, so no customer was ever sent to them, and no more of the old ones were stopped. 1.3's different. It said it was ready, and only the price was wrong. That kind needs a person to look. For the second: first I check whether the rollout is stuck or finished. If it's stuck, the old Pods are still serving, so there's time. If it finished and it's wrong, I run kubectl rollout undo, which brings back the previous version in seconds. Then I fix the manifest so the next apply doesn't bring the bad version back. If the release changed the database, I check first that the old version can still read it.

### Next

The file for one hall is fifty or sixty lines by now. Copy it out for the east and the west, and a month later they're not the same. In the next topic you keep only one pattern.
