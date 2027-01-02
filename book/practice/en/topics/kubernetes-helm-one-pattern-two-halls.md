---
name: Helm: one pattern, two halls
line: One wrong letter in the word sleeve. The shirt got made anyway, with sleeves down to the knees.
need: Have done “A new version, and back again”, and have written a Deployment
time: 60 min
out: A chart you wrote yourself, two halls running from it, and a check that stops a misspelt word
where: courts-k8s
checked: 2026-12-31
---
## Explanation

Pilar makes clothes. There’s a stack of brown paper hanging on her wall, cut into fronts, backs and sleeves.

When somebody comes in she takes a few measurements and writes them on a slip. The paper stays as it is. She goes by the slip and makes it bigger here and smaller there. She’s made a few hundred things in ten years, and it’s still the same stack of paper.

### One stack of paper, one slip

She didn’t do it like that when she was learning. For every new shirt she’d trace round the last one and change a few bits. By the eighth, the collar was off by a good centimetre, and nobody could tell which one it had started with.

Kubernetes files go the same way. There’s one for the east hall. Copy it for the west, change the name, change the price. A month later the east has had a check added and the west hasn’t. They look alike, and they’re not the same any more.

Helm is the stack of paper. One chart has `templates` in it, and wherever there should be a gap it says `{{ .Values.sleeve }}`. Next to it there’s a `values.yaml` with the usual sizes. When a customer comes you hand over a slip as well, with only the things that aren’t the usual.

You can see what it all comes to before anybody picks up the scissors:

```text
$ helm template pilar shirt --set sleeve=52
---
# Source: shirt/templates/shirt.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: pilar
data:
  sleeve: "52"
  collar: round
```

The sleeve comes from the slip. Nobody said anything about the collar, so it’s the usual.

There’s a knack to what you leave open, too. The curve of the neck and the height of the shoulder cost her a fair bit of ruined cloth to get right. She doesn’t leave those open. Jaz, who’s learning from her, asked whether customers could choose them, and she said no. Customers choose the length, the colour and how many buttons. Only ask people what they’ll be able to answer.

### One wrong letter, and not a word

Once Jaz took down a slip and wrote `sleve` for `sleeve`.

The shirt got made. It hung there on the rail with sleeves that came down to the customer’s knees.

```text
$ helm template pilar shirt --set sleve=52 | grep sleeve
  sleeve: "58"
```

There was no error and nothing in yellow. It just used the usual 58. As far as it’s concerned there was something on the slip it didn’t recognise, and that’s all right, because nobody’d asked it to mention that sort of thing.

After that Pilar had slips printed. The boxes are already on them, and those are all the boxes there are. Helm has that as well, and it’s called `values.schema.json`. It says which things there can be, whether each one’s a number or words, and how big it may get. With that in the chart, a misspelt one gets handed straight back.

### You only mentioned one thing

There’s another one that’s harder to spot.

An old customer rings up. That shirt from last time, could you take the waist in a bit? Pilar writes it down: waist, in a bit. The customer tries it on, and the collar’s wrong and the sleeves are wrong. It’s all the usual size, and the only thing that’s right is the waist.

That’s how `helm upgrade` is. If you give it nothing at all this time, it does what it did last time. Give it even one thing, and it takes that for a whole new slip. What you wrote last time doesn’t count any more, and whatever you didn’t mention goes back to the usual. So hand over the whole slip every time, with `-f east.yaml`. If something has to change, change it on the slip, and don’t just say it.

### She keeps a book

She’s got a book, too. Which day, who for, how many times it’s been altered and which slip it was. If an alteration goes wrong, she turns back to the page before and makes it from that. Turning back counts as a go as well, and it gets written down. She only ever writes further on in that book. She doesn’t tear pages out.

Helm keeps one too. Every time you install or change something, that’s a new number. When it’s gone wrong, `helm rollback` takes you to whichever number you say, and the slip and the pattern from that time come back together. It leaves what’s in the database alone. That isn’t cloth it cut.

The shirt with the long sleeves never got unpicked. When it turned cold Pilar cut them short and wore it herself. She filled the two ends with rice, and they’ve been keeping the draught out under the workroom door.

## Topic · Helm: one pattern, two halls

### Before we start

1. Have you ever copied some settings, and later the two weren't the same and you didn't know which was right?
2. Is `helm` installed? Try `helm version`.
3. In the last topic's yaml, which places would have to change for another hall?

It's all on your own computer and there's nothing to pay. If you haven't got `helm`, install it first: <https://helm.sh/docs/intro/install/>. This uses version 4. Run `helm version --short`, and if it starts with `v3`, one option in step 4 has another name.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. Lou's ticket:

```text
East and west run from the same image, with different names and
different numbers of copies.
There'll be a third hall later on. No more copying yaml.
Three copies for the east, two for the west.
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

Make a small folder called `halls` in `courts-k8s`. If there's one already, look at what's in it first and don't overwrite it. Four files go in it, and `cd halls` to work there.

`app.mjs`:

```js
import { createServer } from 'node:http';

createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(process.env.HALL + ', online booking\n');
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

The slip for the east, `east.yaml`:

```yaml
hall: East badminton hall
replicas: 3
```

The slip for the west, which Priti wrote, `west.yaml`:

```yaml
hall: West badminton hall
replcas: 2
```

```bash
docker build -t courts-hall:1.0 .
kind load docker-image courts-hall:1.0 --name courts
```

### Quick checks

1. (Step 1) `values.yaml` says `replicas: 1`. You use `-f big.yaml`, which says `replicas: 4`, and after that you add `--set replicas=2`. How many copies?
2. (Step 3) It was installed with `-f shop.yaml`. Today you only run `helm upgrade shop ./chart --set image.tag=2.1`. Is the shop's name still the one in `shop.yaml`?
3. (Step 4) `helm rollback` takes you back to number 3. Does the new column in the database disappear as well?

### Goals

- Turn a yaml with everything fixed in it into one chart and two slips.
- Look at the finished result before installing, and find out about a misspelt name on the spot.
- Upgrade and go back, knowing what comes back together and what doesn't.

### Leave out

Putting a chart online for other people, charts inside charts, loops and conditions in templates, and installing charts that others have written (read those through with `helm template` first, in the same way).

### References

<https://helm.sh/docs/intro/using_helm/>
<https://helm.sh/docs/chart_template_guide/values_files/>
<https://helm.sh/docs/topics/charts/>
<https://helm.sh/docs/helm/helm_upgrade/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write a chart yourself. Start with everything fixed, then cut gaps where things change | `helm template` puts together the east hall, and it's the same as the fixed one |
| 2 | Install both halls, each in its own namespace, and count the copies | You've found out why the west has only one. With a schema added, the misspelt one won't go in |
| 3 | Change only the memory for the east, by saying it, without the slip. Look at the hall's name | You've seen “Practice hall”, and can say what to type every time from now on |
| 4 | Change to a version that doesn't exist, see it stop, and go back. Answer the ticket | You can say what each number in `helm history` was |

### Clean-up

It costs nothing. Go back to `courts-k8s` and run the block from the beginning that checks the cluster. Only if it says “It's the same one”, `cd halls` again, and read the names in `helm list -A`. Then `helm uninstall east -n east`, `helm uninstall west -n west`, and last `kubectl delete namespace east west`, only those two. Whether to keep the cluster is the same as before.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Before every `install` and `upgrade`, look through what `helm template` puts together.
- If I'd like to use `helm create`, that's fine. It makes a hundred or two hundred lines, so have me keep only what I understand. Here it's clearer to start from nothing.

**Step 1**

Say first: fix everything, get it working, and only then cut gaps.

There are three files: `courts-chart/Chart.yaml`, `courts-chart/values.yaml` and `courts-chart/templates/web.yaml`.

Have me circle what changes from hall to hall, which is the name and the number of copies, and what changes often, which is the image's version and the memory. Leave the rest fixed. Not everything has to be a gap.

For the names use `{{ .Release.Name }}`. Whatever it's called when it's installed is what it's called, and the two halls don't bump into each other.

Hints in order: words that go in a gap and need quotes get `| quote` after them. When an error gives a line number, it's often the line after everything's been put together, so look with `helm template --debug`. A change of hall name only counts after a restart. That's what the `checksum` line is for, and there's one in the finished version below.

Ask before moving on: Why not make every single thing a gap?

Listen for: Then the slip's longer than the pattern, and there'd be fifty boxes to fill in for each hall. If nobody's ever changed it, leave it fixed.

**Step 2**

Install: `helm install east courts-chart -f east.yaml --namespace east --create-namespace --wait`, and the same for the west.

`kubectl get deploy -A | grep -E 'east|west'` shows three for the east and one for the west. The ticket says two.

Let me look for it first. `west.yaml` says `replcas`. Installing it didn't say a word about that, and `helm lint` says there's nothing wrong either.

Add `values.schema.json`. The part that matters is `"additionalProperties": false`. Run `helm upgrade west` again and it's handed back, with `additional properties 'replcas' not allowed`. Put it right, upgrade again, and there are two.

Hints in order: don't forget a `global` box in the schema, because Helm uses it itself. Give the number of copies a smallest and a biggest, and it'll stop somebody who writes 200 as well.

Ask before moving on: Would the schema stop somebody giving the west hall the east hall's name?

Listen for: No. That's the wrong words in the right box. Have a look yourself after installing.

**Step 3**

Have me guess first, then run it: `helm upgrade east courts-chart -n east --set memory=140Mi --wait`.

Look: `kubectl get deploy -n east` is down to one, and the site says “Practice hall”. If there's no answer in the first few seconds after the upgrade, wait a little and ask again. In `helm get values east -n east` there's only `memory: 140Mi` left.

To rescue it: put `memory: 140Mi` in `east.yaml`, and run `helm upgrade east courts-chart -n east -f east.yaml --wait`.

Then tell me that if I'd given nothing at all, it would've used the last ones. That makes it even easier to get wrong, so give it the slip every time.

Ask before moving on: Where do the slips go?

Listen for: In Git with the chart. Then anybody can see who changed what, and when. Passwords don't go in them.

**Step 4**

Change it: `helm upgrade east courts-chart -n east -f east.yaml --set image.tag=9.9 --wait --timeout 20s`. After twenty seconds it says `UPGRADE FAILED`. In `kubectl get pods -n east` the three old ones are still there, and there's a new one that can't get its image. The customers are fine.

The last line of `helm history east -n east` says `failed`. Then `helm rollback east NUMBER -n east --wait`, where the number is the good one before it. Going back makes a new number too. It doesn't rub out the ones after it.

To have it go back by itself, add `--rollback-on-failure`. If it doesn't work it goes back on its own. In version 3 that's called `--atomic`.

What the ticket can look like: “Both halls use one chart. The slips are `east.yaml` and `west.yaml`, and they're all in Git. For a third hall, write another slip. If somebody misspells the number of copies, it's handed back before it goes in. It can't tell if a hall's been given another hall's name, so look after installing. Use the slip for every upgrade, never only `--set`. Going back takes that time's settings and version back together. It doesn't touch the database.”

Ask before moving on: Do you need Helm for a single hall?

Listen for: You can do without it. One yaml in Git is enough. Think about it when there's a second one to copy.

### Quick check answers (for the AI only)

1. Two. Later ones win over earlier ones, and `--set` comes last.
2. No. It's gone back to what's in `values.yaml`.
3. No. Helm only looks after what it put on. It doesn't touch what's in the database.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `courts-chart/Chart.yaml`:

```yaml
apiVersion: v2
name: courts-chart
description: The booking site for a badminton hall
version: 0.1.0
appVersion: "1.0"
```

`courts-chart/values.yaml`:

```yaml
hall: Practice hall
image:
  name: courts-hall
  tag: "1.0"
replicas: 1
memory: 128Mi
```

`courts-chart/templates/web.yaml`:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ .Release.Name }}
data:
  HALL: {{ .Values.hall | quote }}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicas }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}
      annotations:
        checksum/settings: {{ .Values.hall | sha256sum }}
    spec:
      containers:
        - name: web
          image: "{{ .Values.image.name }}:{{ .Values.image.tag }}"
          envFrom:
            - configMapRef:
                name: {{ .Release.Name }}
          readinessProbe:
            httpGet:
              path: /
              port: 3000
            periodSeconds: 1
          resources:
            requests:
              cpu: 50m
              memory: {{ .Values.memory }}
            limits:
              memory: {{ .Values.memory }}
---
apiVersion: v1
kind: Service
metadata:
  name: {{ .Release.Name }}
spec:
  selector:
    app: {{ .Release.Name }}
  ports:
    - port: 80
      targetPort: 3000
```

`courts-chart/values.schema.json`:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "additionalProperties": false,
  "required": ["hall", "image", "replicas", "memory"],
  "properties": {
    "hall": { "type": "string", "minLength": 1 },
    "image": { "type": "object" },
    "replicas": { "type": "integer", "minimum": 1, "maximum": 5 },
    "memory": { "type": "string" },
    "global": { "type": "object" }
  }
}
```

### Common mistakes (for the AI only)

- `helm lint` finds nothing wrong, so the slip must be right too.
- Fixing something with `kubectl` directly when there's trouble. The next `helm upgrade` changes it back, or the two of them fight over it.
- Putting a password in `values.yaml` and committing it. Helm keeps the record of every number in the cluster's Secrets, and the values that were used can be seen there as well.
- Installing somebody else's chart without looking at what it's allowed to do.

### Explain it back

1. Tell Priti: you misspelt one word, so why didn't it tell you?
2. What problem does Helm solve, and what should you watch out for?

For the AI only: There can be things on the slip that it has no use for. It took this for one of those, and used the usual number. We added a printed form with boxes, so one box too many gets handed back. For the second: it lets me keep one set of templates and give each environment a small values file, instead of copying YAML. It also records every release, so I can roll back. I watch out for typos in values, because they're silently ignored without a schema, and for upgrades that pass only one --set, because everything else goes back to the defaults. I render the templates and read them before I install.

### Next

It's written, it's been sent up, and it just won't start. In the next topic there are five new halls, with five ways of not starting.
