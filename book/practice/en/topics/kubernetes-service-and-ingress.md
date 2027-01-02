---
name: The switchboard and the front gate: Services and Ingress
line: Whoever’s ringing says “Cardiology, please”. They’ve no idea who’s on today.
need: Have done “Pods and Deployments”
time: 60 min
out: One front gate and two desks, and when it breaks you can say where along the way
where: courts-k8s
checked: 2026-12-31
---
## Explanation

The old hospital’s switchboard was under the stairs, in a little room without a window. Doreen sat in there with a board in front of her full of holes and cables.

A call comes in. Cardiology, please. She looks at the board. There are two on in cardiology today, Dr Gupta and Dr Shaw, and she plugs the cable in to whichever’s free.

### The name stays, the people change

All the caller has to remember is “cardiology”. If Dr Gupta moves to Townsville and Dr Wu comes instead, the number’s the same and nobody outside would ever know.

In a cluster, the Pods change all the time, names and addresses and all. So you put a Service in front. Its name doesn’t change, and whoever asks for it gets passed to one of the Pods running behind it. Another program in the same cluster can write `http://cardiology` and find it.

How does Doreen know who’s in cardiology today? She doesn’t go by faces. She goes by the badge. Anybody with cardiology on their badge goes up on the board. You can look at that board too. It’s called an EndpointSlice:

```text
$ kubectl get endpointslices
NAME               ADDRESSTYPE   PORTS   ENDPOINTS                 AGE
cardiology-mmmzx   IPv4          3000    10.244.1.16,10.244.2.26   2s
```

One day somebody spells cardiology with one letter wrong on Doreen’s sheet. She looks for people with that on their badge, and there aren’t any:

```text
NAME               ADDRESSTYPE   PORTS     ENDPOINTS   AGE
cardiology-mmmzx   IPv4          <unset>   <unset>     4s
```

Two doctors sit in their rooms all morning, perfectly well, wondering where the patients are. Nobody gets an error. The number even rings. There’s just nobody behind it.

Another time she’s found the right people and pushed the cable into the empty hole next door. Cardiology, says the board, two people, all present. And no call ever gets picked up. So it isn’t enough to see whether there’s anybody on the board. Look at which hole they’re plugged into.

### Somebody on the gate

The switchboard only does calls inside the grounds. Somebody walking in off the street hasn’t got an inside line.

So a sign goes up at the front gate. Chemist to the right, everybody else straight on. The sign is an Ingress. It says which web address and which path go to which Service.

The first day it’s up, there’s chaos at the gate. The sign couldn’t be clearer, only there’s nobody standing by it. An Ingress is just a sign. It needs a gatekeeper to read it and take people where it says. The gatekeeper’s called an ingress controller. Kubernetes doesn’t come with one, and you have to get your own. If you don’t, you can still put the sign up, and nobody’s going to mention it.

### Very politely, the wrong way

The gatekeeper they get is called Clive. Clive does what it says on the sign and doesn’t ask questions.

One time, whoever writes the sign gets the chemist’s name wrong, and there’s no such place in the grounds. Clive looks. No, nowhere called that. Must be everybody else, then. Straight on. One after another, the people who came for their tablets are shown, ever so nicely, into cardiology.

```text
  clinic.localhost
                    /chemist   chemists:80 (<error: services "chemists" not found>)
                    /          cardiology:80 (10.244.1.16:3000,10.244.2.26:3000)
```

Hello, says cardiology. The door’s open and somebody answers. From outside there’s nothing wrong at all. It’s only that the people who wanted tablets still have the prescription in their hand.

Another gatekeeper might just have said there’s nowhere called that, off you go. They don’t all read a sign the same way, so find out from the instructions how yours does.

### After hours

The sign at the gate got painted again later. The word CHEMIST is very thick.

When Dr Gupta left, it was without telling the switchboard. There was only a badge, on the sill of the little hatch under the stairs. Doreen looked down at it for a second and pulled that cable out of the board.

The next call comes in. Cardiology, please.

## Topic · The switchboard and the front gate: Services and Ingress

### Before we start

1. In the last topic there were three copies of the program. Which of their addresses can you remember?
2. With a site you usually work on, what does a request go through between the web address and your program?
3. When you see a 404 or a 502, what do you think of first?

It's all on your own computer and there's nothing to pay. While the cluster's running it uses a bit over 1 GB of memory altogether. An Ingress doesn't take customers by itself. It needs a controller to mind the gate. Here it's Traefik, from the official image `traefik:v3.8.3`. When it goes on in Step 3 the cluster downloads it by itself, about 60 MB.

### Starting code

This is a badminton hall's site. The people and the data are made up. Priti says:

```text
Priti: the booking desk and the kiosk are both on. kubectl get pods
shows four, all Running. I can't open either of them. And Lou wants
customers to have only one address to remember: /shop goes to the
kiosk, everything else to the booking desk.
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

Make a small folder called `desk` in `courts-k8s`. If there's one already, look at what's in it first and don't overwrite it. Five files go in it, and `cd desk` to work there.

`app.mjs`:

```js
import { createServer } from 'node:http';
import { hostname } from 'node:os';

createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(process.env.DESK + ', you got ' + hostname() + ', you asked for ' + req.url + '\n');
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

Two desks with two copies each, and nothing wrong in this one, `desks.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: booking
spec:
  replicas: 2
  selector:
    matchLabels:
      app: booking
  template:
    metadata:
      labels:
        app: booking
    spec:
      containers:
        - name: web
          image: courts-desk:1
          env:
            - name: DESK
              value: Booking desk
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 2
  selector:
    matchLabels:
      app: shop
  template:
    metadata:
      labels:
        app: shop
    spec:
      containers:
        - name: web
          image: courts-desk:1
          env:
            - name: DESK
              value: Kiosk
```

What Priti wrote, `services.yaml`:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: booking
spec:
  selector:
    app: bookings
  ports:
    - port: 80
      targetPort: 3001
---
apiVersion: v1
kind: Service
metadata:
  name: shop
spec:
  selector:
    app: shop
  ports:
    - port: 80
      targetPort: 3001
```

The gatekeeper, `porter.yaml`. It isn't needed until Step 3, and there's no need to understand every line:

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: porter
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: traefik
  namespace: porter
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: traefik-read-doors
rules:
  - apiGroups: [""]
    resources: [services, nodes, secrets]
    verbs: [get, list, watch]
  - apiGroups: [discovery.k8s.io]
    resources: [endpointslices]
    verbs: [get, list, watch]
  - apiGroups: [networking.k8s.io]
    resources: [ingresses, ingressclasses]
    verbs: [get, list, watch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: traefik-read-doors
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: traefik-read-doors
subjects:
  - kind: ServiceAccount
    name: traefik
    namespace: porter
---
apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: traefik
spec:
  controller: traefik.io/ingress-controller
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: traefik
  namespace: porter
spec:
  replicas: 1
  selector:
    matchLabels:
      app: traefik
  template:
    metadata:
      labels:
        app: traefik
    spec:
      serviceAccountName: traefik
      containers:
        - name: traefik
          image: traefik:v3.8.3
          args:
            - --entrypoints.web.address=:8000
            - --providers.kubernetesingress
            - --global.checknewversion=false
            - --global.sendanonymoususage=false
          ports:
            - containerPort: 8000
          readinessProbe:
            tcpSocket:
              port: 8000
```

```bash
docker build -t courts-desk:1 .
kind load docker-image courts-desk:1 --name courts
kubectl create namespace courts-desks
kubectl apply -n courts-desks -f desks.yaml -f services.yaml
```

### Quick checks

1. (Step 1) There isn't a single address behind a Service, and the Pods are all `Running`, `1/1`. Where do you look first?
2. (Step 2) A program in the `report` namespace can't find `http://mail`. The Service for the mail is in `tools`. What should it write?
3. (Step 3) You can see it in `kubectl get ingress` and the name and address are right, but it won't open in the browser. What's missing?

### Goals

- Follow it one stretch at a time: the address, the gate, the Service, the addresses on the board, the Pod.
- Tell three kinds of break apart: nobody there, the wrong hole, the wrong way.
- Write an Ingress with two paths that go to two desks.

### Leave out

Certificates and https, starting a load balancer in the cloud, and Gateway. Ingress still works, but the official docs say it won't get anything new and recommend Gateway for new things (seen on 31 December 2026). Once you understand this sign, the other one isn't hard.

### References

<https://kubernetes.io/docs/concepts/services-networking/service/>
<https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/>
<https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/>
<https://kubernetes.io/docs/concepts/services-networking/ingress/>
<https://doc.traefik.io/traefik/reference/install-configuration/providers/kubernetes/kubernetes-ingress/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Knock on both desks from inside the cluster, see how each one doesn't answer, then look at the board | You can say which one has nobody there and which one's in the wrong hole. No file has been changed yet |
| 2 | Fix `services.yaml` in two places. Then look for a desk from another namespace | Both desks answer, and not always the same Pod. You can say why the longer name is needed |
| 3 | Write the sign first, `door.yaml`, then get the gatekeeper in, and make both paths work | One address. `/shop` is the kiosk and everything else is the booking desk |
| 4 | Get the kiosk's name wrong on the sign and see where customers end up. Make Priti a table for finding a break | The table has four rows: what you see, where to look first, what it most likely is |

### Clean-up

It costs nothing. Go back to `courts-k8s` and run the block from the beginning that checks the cluster. Only if it says “It's the same one”, `cd desk` again, then:

```bash
kubectl delete namespace courts-desks porter
kubectl delete clusterrole,clusterrolebinding traefik-read-doors
kubectl delete ingressclass traefik
docker rmi courts-desk:1
```

Press Ctrl+C in the terminal that has `port-forward` running. The next topic still uses the cluster.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Look from the inside out: is the Pod all right, has the Service found it, is the gate taking people the right way. One stretch at a time.
- Every command has `-n courts-desks`.

**Step 1**

Say first: a Service is a name. An EndpointSlice is who's behind it right now.

Knock from inside:

```bash
kubectl exec -n courts-desks deploy/booking -- node -e "fetch('http://booking').then(r => r.text()).then(console.log, e => console.log('Nobody answered', e.cause.code))"
```

`booking` says `ECONNREFUSED` quickly. Change it to `http://shop`, and it waits ten seconds or so and says `UND_ERR_CONNECT_TIMEOUT`. Sometimes that's `ECONNREFUSED` too. Either way it doesn't get through, so don't go by that word to tell them apart.

In `kubectl get endpointslices -n courts-desks`, `booking` has `<unset>` after it. `shop` has two addresses, and the port is 3001.

Hints in order: `kubectl get pods -n courts-desks --show-labels` shows what the labels say. The end of `app.mjs` shows which port the program listens on.

Ask before moving on: All four Pods are `Running`, so why won't either of them open?

Listen for: Whether the Pod's all right is one stretch. Whether the name is connected to it is another. `Running` only speaks for the first.

**Step 2**

The two places: `app: bookings` has an extra `s`, and `targetPort: 3001` should be 3000. `port: 80` is the number other people call, and it doesn't need changing.

After the `apply`, knock several times. The name after “you got” changes. They don't necessarily take turns.

From somewhere else: `kubectl run ask --image=courts-desk:1 --restart=Never --rm -i --quiet -- node -e "…"`, which is in `default`. `http://booking` gives `ENOTFOUND`, and `http://booking.courts-desks` gets through.

Ask before moving on: Why not just write the Pod's address?

Listen for: It's no good once the Pod's been swapped, and it only ever finds that one.

**Step 3**

Say first: put the sign up and don't get anybody in yet. It's there in `kubectl get ingress -n courts-desks`, with nothing under `ADDRESS`, and nobody's doing what it says.

For `door.yaml`, give the request only: `ingressClassName: traefik`, the address `hall.localhost`, `/shop` to `shop` and `/` to `booking`, both on 80. It's all in “What it looks like when it's done”. Don't show me yet.

Get the gatekeeper in: `kubectl apply -f porter.yaml`, `kubectl rollout status -n porter deploy/traefik`. Then open another terminal, type the `export KUBECONFIG` line first, then `kubectl port-forward -n porter deploy/traefik 3380:8000`, and leave it running.

Open `http://hall.localhost:3380/` and `http://hall.localhost:3380/shop/tea` in the browser. Chrome and Firefox know that `.localhost` means this computer. For one that doesn't, use `curl -H "Host: hall.localhost" http://127.0.0.1:3380/shop`, and in PowerShell write `curl.exe`.

I should see the kiosk say “you asked for /shop/tea”. The whole path gets handed over as it is, and nobody's taken off the `/shop`. `127.0.0.1:3380` without the name is a 404, because there's no such door on the sign.

`ADDRESS` stays empty all along. Here that doesn't matter.

There's one thing in `porter.yaml` to tell me about: the gatekeeper can see the Secrets in every namespace, because that's where certificates are kept. On my own computer that's nothing. In a real cluster, think hard about who's in charge of this one.

Hints in order: if it won't open, check first that `port-forward` is still running. It drops whenever Traefik's been swapped. A 404 means I got to the gate and there was no such path.

Ask before moving on: Open `/shopping`. Which desk is it? Guess first.

Listen for: The kiosk. Kubernetes says `Prefix` has to be compared one whole part at a time, so `/shopping` shouldn't count. This version of Traefik normally only checks whether the beginning looks the same, and it takes an extra `--providers.kubernetesingress.strictprefixmatching=true` to make it follow the rule. It's the same sign, and gatekeepers read it differently.

**Step 4**

Say first: a break is easy to find. The wrong way is the hardest, because somebody answers.

In `door.yaml`, change `name: shop` to `shops` and `apply`. Open `/shop` and it's the booking desk, with a 200.

Where it shows: `kubectl describe ingress hall -n courts-desks` says `services "shops" not found`, and `kubectl logs -n porter deploy/traefik` has `service not found` as well. Change it back afterwards.

Then break each of the two places in `services.yaml` once more, open `/`, and see what number the gate gives. With nobody there it's a 404. With the wrong hole it's a 502. That's how Traefik does it. With another one, nobody there is most often a 503.

What the table can look like:

| What you see | Where to look first | What it most likely is |
|---|---|---|
| No addresses on the board | `get endpointslices`, `--show-labels` | The labels don't match, or the Pod isn't ready yet |
| Addresses, but it doesn't get through, 502 at the gate | The port on the board, and the one the program listens on | A wrong `targetPort` |
| 404 at the gate | `get ingress`, the address and the path | There's no such path, or nobody behind it |
| Somebody answers, and it's the wrong one | `describe ingress` | A wrong name, so it fell through to `/` |

Ask before moving on: How could we find out sooner that it's taking people the wrong way?

Listen for: After putting it up, really go to `/shop` and read what it says. Don't only look for a 200.

### Quick check answers (for the AI only)

1. Compare the Service's `selector` with the labels on the Pods first. One letter out, and it finds nobody.
2. `http://mail.tools`. With the name alone, it looks in its own namespace.
3. Most likely there's no ingress controller, or `ingressClassName` doesn't name it. The sign's up and nobody's on the gate.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `door.yaml`:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: hall
spec:
  ingressClassName: traefik
  rules:
    - host: hall.localhost
      http:
        paths:
          - path: /shop
            pathType: Prefix
            backend:
              service:
                name: shop
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: booking
                port:
                  number: 80
```

### Common mistakes (for the AI only)

- Restarting the Pods the moment it won't open. There was never anything wrong with the Pods.
- Taking `port` and `targetPort` for the same thing. The first is the number other people call. The second is the one the program listens on.
- Seeing a 200 and not looking at which desk it was.
- Using `port-forward` straight to the Service and thinking that's the way customers come.

### Explain it back

1. Tell Priti: all four Pods were running, so why wouldn't a single address open?
2. What is the difference between a Service and an Ingress?

For the AI only: Running only says the programs are going. Behind the booking desk's name, it looked for the label as it was misspelled and found nobody. For the kiosk it found the people and knocked on the wrong door. And for customers outside there has to be a sign and a gatekeeper, and there was neither. For the second: a Service gives a stable name inside the cluster to a changing set of Pods, chosen by labels. An Ingress is a set of rules for HTTP traffic coming from outside: which host and path go to which Service. The rules do nothing until an ingress controller is running to read them. When something doesn't work, I check the Pods, then the Service's endpoints, then the Ingress.

### Next

The two desks share one image, and the only difference is a `DESK`. In the next topic, settings move outside, and you find out where they belong.
