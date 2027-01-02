---
name: Where settings and passwords go: you changed a word, so why’s nothing different?
line: Yiayia writes the recipe backwards. That way, she says, nobody can read it.
need: Have done “Pods and Deployments”, and know what an environment variable is
time: 50 min
out: One image running as two different halls, and a password that isn’t in any file you’d commit
where: courts-k8s
checked: 2026-12-31
---
## Explanation

Everybody in the street says Yiayia’s pickles are the best. When somebody asks for the recipe, she smiles and doesn’t give it to them.

It’s been on the kitchen wall the whole time. It’s written backwards, starting from the last letter. That way, she says, nobody can read it.

### The jars are the same, the notes aren’t

Yiayia has a dozen or so jars, all from one shop. Which one’s hot and which one’s for Theo Nick, who can’t take chilli, isn’t painted on the jar. There’s a note tucked under the lid. If she changes her mind she changes the note, and the jar’s still the same jar.

The image is the jar. What the east hall’s called and what an hour costs go on the note. Don’t build them into the image, or you’ll have to make a new one for every hall you open. The place Kubernetes keeps notes is called a ConfigMap, and it’s just names with what goes with them.

There are two ways a program can take a note.

### In your head, or up on the wall

Cousin Eleni comes to help in the morning. She looks at the note as she walks in and remembers it. Three jars without chilli. At midday Yiayia changes the note to four. Eleni does three. She learned it this morning, and nobody told her to look again.

That’s what happens with an environment variable. It gets looked at once, the moment the program starts, and whatever you change after that, the program doesn’t know. For it to find out, it has to be started again.

The other way is to stick the note on the wall, and she looks up at it for every jar. That’s putting the ConfigMap in the Pod as a file. When you change it, the file changes too after a while. A while is some tens of seconds, sometimes over a minute. It isn’t straight away. And the program has to be willing to read it every time. If it reads it once at the door and puts it away, it’s no different from Eleni.

So when you’ve changed a setting and nothing’s different, don’t decide it’s broken yet. Ask first whether this one’s in its head or up on the wall.

### The recipe written backwards

A password’s a note as well. Fewer people get to see it, and it’s kept in another place, called a Secret.

It’s a comforting sort of name. Have a look inside:

```text
$ kubectl get secret pickle -o jsonpath='{.data.recipe}'
Y2hpbGxpIG9uZSBoYW5kZnVsLCBzYWx0IHR3byBjdXBz
$ kubectl get secret pickle -o jsonpath='{.data.recipe}' | base64 -d
chilli one handful, salt two cups
```

That jumble is called base64. It’s another way of writing the same thing, and it isn’t a lock. Anybody who gets hold of it can turn it back with one command. It’s just like writing backwards. It only keeps out people who weren’t going to look.

So how’s it any different from an ordinary note? You can decide separately who’s allowed in that cupboard. You don’t see what’s in it when it’s listed. When it’s in use it stays in memory, and isn’t written to that machine’s disk. Whether there’s really a lock on it where it’s stored depends on whether the people running the cluster turned that on. If nobody has, there isn’t one.

That leaves one thing you mustn’t do. Don’t commit the file with the Secret in it to Git because nobody could read it anyway. That’s copying the recipe out backwards and pinning it up at the bus stop.

### It takes a child

It’s Easter. The grandson’s seven and he’s only just learned to read. He’s in the kitchen waiting for the biscuits, with his head tipped back, spelling out the wall one letter at a time.

S, P, U, C.

Yiayia’s hand stops. He has another go from the other end, nice and loud. Chilli one handful, salt two cups.

Theo Nick is laughing so much he has to hold on to the bench. Yiayia takes down the bit of paper, folds it, folds it again, and puts it in her pocket.

## Topic · Where settings and passwords go: you changed a word, so why’s nothing different?

### Before we start

1. In a site you've made, where did the database password go?
2. Have you ever changed a setting and the site stayed the same? What was it in the end?
3. Have you heard of base64? Would you say it's encryption?

It's all on your own computer and there's nothing to pay. The password's a random one made on the spot, for practice. Don't use one you really use.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. Lou's ticket:

```text
We're opening another hall, in the west. Same image, different name
and price.
The price changes often, and I don't want to restart the site for it.
The database password's sitting in the yaml now, and it's been
committed three times. No more of that.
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

Make a small folder called `settings` in `courts-k8s`. If there's one already, look at what's in it first and don't overwrite it. Start with two files in it, and `cd settings` to work there.

`settings.mjs`:

```js
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

// The name and the password are read once, at the start. The price is read from the file again every time
const hall = process.env.HALL ?? '(nobody said which hall)';
const password = process.env.DB_PASSWORD ?? '';
createServer((req, res) => {
  let price = '(no price list)';
  try { price = readFileSync('/etc/courts/price.txt', 'utf8').trim(); } catch {}
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(hall + ', ' + price + ' an hour, database password: ' + (password ? 'got it, ' + password.length + ' characters' : 'missing') + '\n');
}).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
COPY settings.mjs /srv/
USER node
CMD ["node", "/srv/settings.mjs"]
```

Then make `.gitignore` with one line: `password.txt`. After that:

```bash
docker build -t courts-settings:1 .
kind load docker-image courts-settings:1 --name courts
```

### Quick checks

1. (Step 1) A setting's in an environment variable. You changed the ConfigMap, and ten minutes later it's still the old one. How long do you have to wait?
2. (Step 2) A colleague says what's in a Secret's yaml is all gibberish, so it's fine to commit it. What do you say?
3. (Step 3) A program reads its settings file once when it starts and never again. The file's been put in the Pod, and you change the ConfigMap. Does the program change?

### Goals

- Take what changes out of the image, and run one image as two different halls.
- Before changing a setting, say whether it needs a restart or only a little while.
- Say what a Secret keeps out and what it doesn't, where the password comes from, and where it must never go.

### Leave out

Cloud services made for keeping passwords (they're in the AWS topic “Where to keep secrets”), changing passwords regularly, and tools for putting encrypted Secrets in Git.

### References

<https://kubernetes.io/docs/concepts/configuration/configmap/>
<https://kubernetes.io/docs/concepts/configuration/secret/>
<https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/>
<https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write a ConfigMap. The hall's name goes in an environment variable, and the price goes in as a file | The site knows it's the east hall and $24. It says the password's missing |
| 2 | Make a password, turn it into a Secret and give it to the site. First see what happens without it | You've seen `CreateContainerConfigError`. The site says how many characters it got. You can turn it back into the original, and say what that means |
| 3 | Change the name and the price together, `apply`, and keep watching | You can say which changed first and how long it took, and which never changed and what it takes to change it |
| 4 | Answer Lou's ticket, then deal with those three commits | It says how to change each of the two settings. The password that was committed has to be replaced, not only deleted from the file |

### Clean-up

It costs nothing. Go back to `courts-k8s` and run the block from the beginning that checks the cluster. Only if it says “It's the same one”, `cd settings` again, then run `kubectl delete -f settings.yaml` and `kubectl delete secret courts-db`, and delete the file `password.txt`. If you're carrying on with this group, keep the cluster. If not, go back to `courts-k8s`. The first block below is for Mac and Linux, the second for PowerShell. Every cluster has a certificate of its own. This compares the one in today's `courts` with the one in your `kubeconfig`, and deletes only if they match. Anything else you've put in the cluster since goes too, so think first whether there's something to keep.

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

- Don't print the password and don't ask me to paste it. The site only says how many characters it has, and that's enough.
- Don't run any command yourself that would print the password in the chat. For the step that turns base64 back, have me look in my own terminal and tell you whether they're the same.

**Step 1**

Ask first: which things change? The name, once a year. The price, several times a month.

Have me write `settings.yaml`. At the top there's a ConfigMap with two things under `data`: `HALL` and `price.txt`. Below it there's a Deployment with two copies.

The name uses `configMapKeyRef` under `env`. The price uses `volumes` and `volumeMounts`, and goes in `/etc/courts`.

To look: `kubectl exec deploy/courts-settings -- node -e "fetch('http://127.0.0.1:3000').then(r => r.text()).then(console.log)"`.

Hints in order: `volumes` says where it comes from and `volumeMounts` says where it goes, and the `name` has to be the same in both. Whatever was in `/etc/courts` before gets covered up, so choose an empty place.

Ask before moving on: Why not simply put it in the `Dockerfile`?

Listen for: Then there's an image for every hall, and a new one every time the price changes. And the one that was tested isn't the one that's really running any more.

**Step 2**

Say first: ask for the password in the Deployment before there is one, and see what it says.

Add `DB_PASSWORD` under `env`, with a `secretKeyRef` that points at `password` in `courts-db`. After the `apply`, the new one says `CreateContainerConfigError`, and `kubectl describe pod` says it can't find `courts-db`. The two old ones are still taking customers.

Make a password straight into a file, so that it isn't left in the terminal's history:

```bash
node -e "process.stdout.write(require('crypto').randomBytes(12).toString('hex'))" > password.txt
kubectl create secret generic courts-db --from-file=password=password.txt
```

Don't use `--from-literal=password=…`. What's been typed stays in the history.

A few seconds later the site says `database password: got it, 24 characters`.

Turn it back: `kubectl get secret courts-db -o jsonpath='{.data.password}' | base64 -d`. Have me compare it with `password.txt` myself. They're the same. PowerShell on Windows has no `base64`, so use `node -e "console.log(Buffer.from('PASTE HERE', 'base64').toString())"` and paste it in my own terminal.

Hints in order: `describe` only says how many bytes there are, not what they are. PowerShell's `>` adds things of its own. If it isn't 24 characters, use `node -e "require('fs').writeFileSync('password.txt', require('crypto').randomBytes(12).toString('hex'))"`.

Ask before moving on: Who's able to turn it back?

Listen for: Anybody who may read this Secret. Anybody who may start a Pod in this namespace, because they can start one that has it connected and look. And anybody who can get inside the site's Pods.

**Step 3**

Have me guess first: if both are changed, which one changes first?

In `settings.yaml`, change east to west and $24 to $26, and run `kubectl apply -f settings.yaml`. It says `configured` for the ConfigMap and `unchanged` for the Deployment.

Look every ten seconds. The price most likely changes in around a minute. The name stays east for good. Then `kubectl rollout restart deploy/courts-settings`, and only then does the name change.

For a little while the site has the east hall's name and the west hall's price. Have me say what trouble that could cause.

Hints in order: a file that was put in with `subPath` never changes along with it. To have it restart by itself when a setting changes, the usual way is to turn what's in the settings into a short string and write it in the notes of the `template`. When the settings change, the stage manager takes it for a change of costume. The Helm topic uses this.

Ask before moving on: What if both halls have to run?

Listen for: Two ConfigMaps, two Deployments, one image. Copy it out twice and the two drift apart as you go. That's what the Helm topic's for.

**Step 4**

What the answer to the ticket can look like: “The name and the price are both out of the image, and the two halls use the same one. When the price changes, the site picks it up by itself within a minute or two, without a restart. A change of name needs one restart. The password's in a Secret now, and it isn't in any file that gets committed. Since it was committed three times, I'm treating it as seen. It has to be replaced with a new one, the old one switched off after that, and then we clean up the Git history. I haven't asked yet whether this cluster encrypts Secrets where they're stored. That's a question for whoever runs it.”

Ask before moving on: Is it enough to delete those lines from the latest file and commit?

Listen for: No. They're in all the earlier versions, and everybody who's pulled has them too. Change the password first, and talk about cleaning up after that.

### Quick check answers (for the AI only)

1. It'll never change, however long you wait. The Pods have to be restarted.
2. It's base64. One command turns it back, so it's the same as committing it in plain writing.
3. The file changes and the program doesn't. It read it once and doesn't look again.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `settings.yaml`:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: courts-settings
data:
  HALL: East badminton hall
  price.txt: $24
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-settings
spec:
  replicas: 2
  selector:
    matchLabels:
      app: courts-settings
  template:
    metadata:
      labels:
        app: courts-settings
    spec:
      containers:
        - name: web
          image: courts-settings:1
          env:
            - name: HALL
              valueFrom:
                configMapKeyRef:
                  name: courts-settings
                  key: HALL
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: courts-db
                  key: password
          volumeMounts:
            - name: price
              mountPath: /etc/courts
      volumes:
        - name: price
          configMap:
            name: courts-settings
            items:
              - key: price.txt
                path: price.txt
```

### Common mistakes (for the AI only)

- Changing the ConfigMap, seeing nothing change, and running `apply` five more times.
- Pasting what `kubectl get secret -o yaml` prints to somebody else because it looks like gibberish.
- Making every single setting a Secret. In the end everybody's allowed to read them, and it's the same as not separating them at all.
- Changing the password and forgetting to restart the site, which is still holding the old one.

### Explain it back

1. Tell Lou: when the price changes the site picks it up by itself, so why doesn't it with the name?
2. Are Kubernetes Secrets encrypted?

For the AI only: The site learned its name when it started, and hasn't looked since. The price is in a file that it reads again for every customer, and after a while the file changes too. For the second: not by default. The value is only base64-encoded, which anyone can decode. Whether it's encrypted where it's stored depends on how the cluster is set up. What a Secret gives me is a separate place with its own access rules, so I limit who can read it, keep the values out of Git, and replace any password that was ever committed.

### Next

The site's up and the settings are right. Being up isn't the same as being able to take customers, though. In the next topic you teach it to say for itself whether it's ready.
