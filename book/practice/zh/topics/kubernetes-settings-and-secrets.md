---
name: 设定和密码放哪儿：改了一个字，为什么没有变
line: 奶奶把方子倒着写。她说，这样就没有人看得懂了。
need: 做过“Pod 和 Deployment”，知道环境变量是什么
time: 约 50 分钟
out: 一个镜像开出两家球馆的样子，密码不在任何一个会提交的文件里
where: courts-k8s
checked: 2026-12-31
---
## 讲解

奶奶的泡菜，全村都说好。有人来要方子，她笑一笑，不给。

方子其实贴在厨房墙上，倒着写的，从最后一个字往前写。她说，这样就没有人看得懂了。

### 坛子一样，条子不一样

奶奶有十几个坛子，都是一个窑里出来的。哪一坛放辣，哪一坛留给不吃辣的二姑，坛子上不刻，坛口压一张条子，写着。换了口味，换一张条子，坛子不用重烧。

镜像是坛子。东边那家球馆叫什么、一小时多少钱，写在条子上，别刻进镜像里，不然多开一家，就得重烧一个。Kubernetes 里放条子的地方叫 ConfigMap，一样一样写着名字和内容。

程序拿到条子，有两种拿法。

### 记在心里的，和抬头看的

早上小姑来帮忙，进门看了一眼条子，记住了，三坛不放辣。中午奶奶改了条子，变成四坛。小姑还是三坛，她早上就记住了，没有人叫她再看。

放进环境变量的，就是这种。程序开起来的那一刻看一次，以后你怎么改，它都不知道。要它知道，得让它重新开一次。

另一种是把条子贴在墙上，她每做一坛，抬头看一眼。这是把 ConfigMap 当成一个文件，放进 Pod 里。你改了，文件过一会儿会跟着变，这一会儿是几十秒，有时候一分多钟，不是马上。程序也要肯每次都去读，开门时读一遍就收起来的，还是跟小姑一样。

所以改了设定没有变，先不要怪它坏了。先想，这一样它是记在心里的，还是抬头看的。

### 倒着写的方子

密码也是条子，只是给少一点的人看，放在另一个地方，叫 Secret。

名字听着很放心。打开看看：

```text
$ kubectl get secret pickle -o jsonpath='{.data.recipe}'
55uQIOWFreS4pCDoirHmpJIg5LiA5oqK
$ kubectl get secret pickle -o jsonpath='{.data.recipe}' | base64 -d
盐 六两 花椒 一把
```

那一串怪字，叫 base64，是换了一种写法，不是锁。谁拿到，一句话就翻回来。跟倒着写一样，只挡得住没打算看的人。

那它跟普通的条子差在哪儿？差在可以另外管谁能进那个柜子，在列表里看不到内容，用的时候也只待在内存里，不写进那台机器的硬盘。至于存着的那一头有没有真的上锁，要看管集群的人开了没有，默认是没有的。

所以有一件事不能做：把写着 Secret 的那个文件提交到 Git 里，觉得反正是看不懂的。那等于把方子倒着抄一遍，贴在村口。

### 小孩子最快

过年，孙子七岁，刚学会认字，在厨房里等年糕，仰着头，一个字一个字地念。

把，一，椒，花。

奶奶的手停了一下。他从另一头又念了一遍，大声地，花椒一把，盐六两。

二姑在旁边笑得站不直。奶奶把那张纸揭下来，折了两折，放进自己的口袋。

## 主题 · 设定和密码放哪儿：改了一个字，为什么没有变

### 开始前问

1. 你做过的网站里，数据库密码放在哪儿？
2. 改了设定，网站没有变，后来发现是为什么？
3. 听过 base64 吗？你觉得它算不算加密？

全在自己电脑上做，不花钱。密码当场随机造一个，练习用的，不要用你真的在用的。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。老唐的票：

```text
要再开一家西边的分馆。同一个镜像，名字和价钱不一样。
价钱常常改，改了不想重开网站。
数据库密码现在写在 yaml 里，已经提交了三次，别再这样。
```

这一组共用一个小集群，名字叫 `courts`，和上一个主题的是同一个。叫这个名字的，别的文件夹、别的 Docker 里也可能有，所以动手以前先认一认：每个集群有自己的一张证书、一个地址，拿现在这个 `courts` 的，跟这个文件夹的 `kubeconfig` 里记的比，两样都要对上。在 `courts-k8s` 里敲，每开一个新终端都要先敲一遍，第一段给 Mac 和 Linux，第二段给 PowerShell：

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
  echo "是同一个，接着用"
elif [ -z "$LEFT$NOW" ] && ALL="$(kind get clusters)" && ! echo "$ALL" | grep -qx "$C"; then
  echo "还没有集群，现在建"
else
  export KUBECONFIG=/dev/null
  function kubectl { echo "这个终端停着，先回 courts-k8s 认一遍集群" >&2; return 1; }
  function helm { kubectl; }
  function kind { kubectl; }
  echo "停。没连上，或者说不清是不是这个文件夹建的那一个"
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
  "是同一个，接着用"
} elseif ($ASKED -and -not $LEFT -and -not $NOW -and $ALL -notcontains $C) {
  "还没有集群，现在建"
} else {
  $env:KUBECONFIG = "$PWD\no-cluster-$([guid]::NewGuid())"
  function kubectl { Write-Warning "这个终端停着，先回 courts-k8s 认一遍集群" }
  function helm { kubectl }
  function kind { kubectl }
  "停。没连上，或者说不清是不是这个文件夹建的那一个"
}
```

看它写的是什么：

- “是同一个”：接着用。
- “还没有集群”：现在建。把下面这几行存成 `kind.yaml`，敲 `kind create cluster --name courts --config kind.yaml`，再敲 `kubectl wait --for=condition=Ready nodes --all --timeout=90s`。第一次要下载一个多 GB 的镜像。建好了，把上面那一段再敲一遍，写着“是同一个”才往下。
- “停”：后面的都别敲。它已经让这个终端里的 `kubectl`、`helm` 和 `kind` 都不干活了，免得顺手改到别的。先看 Docker 开着没有，连的是不是当初那一个，弄好了再敲一遍。还是“停”，就是有一个 `courts`，可是跟这里记的对不上，或者这里记着一个，现在找不到了，再不然，这里的 `kubeconfig` 说不清是哪来的。集群和文件都不用，也都别删。换一个新文件夹，比如 `courts-k8s-2`，自己写的抄过去，`kubeconfig` 不抄；集群也换个名字，比如 `courts2`，上面那一段的第一行、后面用到的 `--name courts` 和收尾时删集群的那一段，都跟着换。

`kubeconfig` 里有进集群用的凭证，不提交，也不贴给 AI。

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker
```

在 `courts-k8s` 里新建小文件夹 `settings`，已经有的，先看看里面是什么，别覆盖。里面先放两个文件，`cd settings` 进去做。

`settings.mjs`：

```js
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

// 名字和密码开起来时就读好；价钱每次来都重新读那个文件
const hall = process.env.HALL ?? '（没有写是哪家）';
const password = process.env.DB_PASSWORD ?? '';
createServer((req, res) => {
  let price = '（没有价目表）';
  try { price = readFileSync('/etc/courts/price.txt', 'utf8').trim(); } catch {}
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(hall + '，一小时 ' + price + '，数据库密码' + (password ? '拿到了，' + password.length + ' 个字' : '没有拿到') + '\n');
}).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
COPY settings.mjs /srv/
USER node
CMD ["node", "/srv/settings.mjs"]
```

再新建 `.gitignore`，一行：`password.txt`。然后：

```bash
docker build -t courts-settings:1 .
kind load docker-image courts-settings:1 --name courts
```

### 跳过小题

1. （第 1 步）一样设定放进了环境变量，你改了 ConfigMap，等了十分钟还是旧的。要等多久？
2. （第 2 步）同事说，Secret 的 yaml 里是乱码，提交没关系。你怎么回？
3. （第 3 步）一个程序启动时读一次设定文件，之后不再读。文件放进 Pod 以后，改了 ConfigMap，它会变吗？

### 学完能做到

- 把会变的从镜像里拿出来，同一个镜像开出两种样子。
- 改设定以前，说得出哪一样要重开、哪一样等一会儿就好。
- 说得出 Secret 挡得住什么，挡不住什么，密码从哪儿来、不进哪里。

### 不讲

云上专门放密码的服务（在“密码放哪里”那个 AWS 主题里）、怎么定期换密码、把加密过的 Secret 放进 Git 的工具。

### 依据

[ConfigMap](https://kubernetes.io/docs/concepts/configuration/configmap/)、[Secret，以及它默认没有加密](https://kubernetes.io/docs/concepts/configuration/secret/)、[存着的时候怎么加密](https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/)、[把 ConfigMap 交给 Pod](https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 ConfigMap：馆名放进环境变量，价钱当成一个文件放进去 | 网站说得出东边的名字和 24 块；密码那里写着没有拿到 |
| 2 | 造一个密码，做成 Secret，交给网站。先看看少了它会怎样 | 看过 `CreateContainerConfigError`；网站说拿到了几个字；翻得出原来那串，也说得出这代表什么 |
| 3 | 馆名和价钱同时改，`apply`，盯着看 | 说得出哪个先变、等了多久；哪个一直没变，怎样才变 |
| 4 | 回老唐的票，再处理提交过的那三次 | 写着两样设定各怎么改；提交过的密码要换掉，不只是删掉那几行 |

### 清理

不花钱。先回到 `courts-k8s`，把开头认集群的那一段再敲一遍，写着“是同一个”，才 `cd settings` 进去，接着 `kubectl delete -f settings.yaml`、`kubectl delete secret courts-db`，删掉文件 `password.txt`。这一组还要接着做的，集群留着；不做了，回到 `courts-k8s`，敲下面这一段，第一段给 Mac 和 Linux，第二段给 PowerShell。每个集群有自己的一张证书，它拿现在这个 `courts` 的，跟 `kubeconfig` 里记的比，一样才删。集群里后来放的别的东西，也会一起没有，先想一想有没有要留的。

```bash
export KUBECONFIG="$PWD/kubeconfig"
MINE="$(awk '/certificate-authority-data/ {print $2}' kubeconfig)"
NOW="$(kind get kubeconfig --name courts | awk '/certificate-authority-data/ {print $2}')"
if [ -n "$NOW" ] && [ "$NOW" = "$MINE" ]; then
  kind delete cluster --name courts
else
  echo "停。对不上，或者没连上，别删"
fi
```

```powershell
$env:KUBECONFIG = "$PWD\kubeconfig"
$K = 'certificate-authority-data: (\S+)'
$MINE = Select-String $K kubeconfig | ForEach-Object { $_.Matches[0].Groups[1].Value }
$NOW = kind get kubeconfig --name courts | Select-String $K | ForEach-Object { $_.Matches[0].Groups[1].Value }
if ($NOW -and $NOW -eq $MINE) { kind delete cluster --name courts } else { "停。对不上，或者没连上，别删" }
```

### 每步怎么带（只给 AI 看）

**通用**
- 密码不要打印出来，也不要请他贴。网站只说有几个字，看这个就够。
- 你自己不要跑会把密码印在对话里的命令。要翻 base64 的那一步，请他在自己的终端里看，看完告诉你一样还是不一样。

**第 1 步**
- 先讲：哪些会变？馆名一年一次，价钱一个月几次。
- 请他写 `settings.yaml`：上面一份 ConfigMap，`data` 里两样，`HALL` 和 `price.txt`；下面一份 Deployment，两份。
- 馆名用 `env` 里的 `configMapKeyRef`；价钱用 `volumes` 加 `volumeMounts`，放在 `/etc/courts`。
- 看：`kubectl exec deploy/courts-settings -- node -e "fetch('http://127.0.0.1:3000').then(r => r.text()).then(console.log)"`。
- 提示：① `volumes` 说从哪儿来，`volumeMounts` 说放到哪儿，两处的 `name` 要一样。 ② 放进去以后，`/etc/courts` 里原来有的东西会被盖住，挑一个空的地方。
- 过关前问：为什么不干脆写在 `Dockerfile` 里？
- 参考答案：那样每家一个镜像，改一次价钱做一次。测试过的那个，和真的跑的那个，也不再是同一个。

**第 2 步**
- 先讲：先在 Deployment 里要密码，还没有给，看它怎么说。
- `env` 里加 `DB_PASSWORD`，用 `secretKeyRef` 指着 `courts-db` 里的 `password`。`apply` 以后，新的那个写着 `CreateContainerConfigError`，`kubectl describe pod` 写着找不到 `courts-db`。旧的两个还在接客人。
- 造密码，写进文件，不留在命令的历史里：

  ```bash
  node -e "process.stdout.write(require('crypto').randomBytes(12).toString('hex'))" > password.txt
  kubectl create secret generic courts-db --from-file=password=password.txt
  ```

  不要用 `--from-literal=password=……`，敲过的命令会留在历史里。
- 过几秒，网站说“数据库密码拿到了，24 个字”。
- 翻开：`kubectl get secret courts-db -o jsonpath='{.data.password}' | base64 -d`，请他自己对 `password.txt`，一样。Windows 的 PowerShell 没有 `base64`，用 `node -e "console.log(Buffer.from('贴在这里', 'base64').toString())"`，在自己终端里贴。
- 提示：① `describe` 只写几个字节，不写内容。 ② PowerShell 的 `>` 会加上别的东西，字数不是 24 的，换成 `node -e "require('fs').writeFileSync('password.txt', require('crypto').randomBytes(12).toString('hex'))"`。
- 过关前问：谁能翻出来？
- 参考答案：能读这个 Secret 的人，能在这个命名空间里开 Pod 的人，因为开一个就能把它接进来看，还有能进到网站 Pod 里的人。

**第 3 步**
- 先请他猜：两样都改，哪个先变？
- 改 `settings.yaml`，东边改成西边，24 块改成 26 块，`kubectl apply -f settings.yaml`，写着 ConfigMap `configured`，Deployment `unchanged`。
- 每十秒看一次。价钱多半一分钟上下变，馆名一直是东边。再 `kubectl rollout restart deploy/courts-settings`，馆名才变。
- 有一小会儿，网站写着东边的名字、西边的价钱。请他说这会有什么麻烦。
- 提示：① 用 `subPath` 放进去的文件，不会跟着变。 ② 想改了就自动重开，常见的办法是把设定的内容算成一串字，写进 `template` 的备注里，内容变了，班主就当成换服装。Helm 那个主题会用到。
- 过关前问：两家分馆都要开，怎么办？
- 参考答案：两份 ConfigMap，两份 Deployment，同一个镜像。抄两遍会越抄越不一样，Helm 那个主题就是管这个的。

**第 4 步**
- 票的样子：“馆名和价钱都从镜像里拿出来了，两家用同一个镜像。价钱改了，一两分钟以内自己会变，不用重开；馆名改了要重开一次。密码改放在 Secret，不在任何会提交的文件里。以前提交过的那三次，已经当作给人看过了，密码要换一个新的，换好旧的停用，再清理 Git 里的记录。这个集群存 Secret 的那一头有没有加密，我还没有问，要问管集群的人。”
- 过关前问：把那几行从最新的文件里删掉，提交，够不够？
- 参考答案：不够，以前的版本里都还在，拉过的人手上也有。先换密码，再谈清理。

### 跳过小题的答案（只给 AI 看）

1. 等多久都不会变，要重开那些 Pod。
2. 那是 base64，一句话就翻回来，等于写着原文提交。
3. 文件会变，它不会。它读过一次就不再看了。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`settings.yaml`：

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: courts-settings
data:
  HALL: 东边羽毛球馆
  price.txt: 24 块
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

### 常见错误（只给 AI 看）

- 改了 ConfigMap，没有变，就再 `apply` 五次。
- 把 `kubectl get secret -o yaml` 的结果贴给别人看，以为是乱码。
- 每样设定都做成 Secret，最后谁都能读，跟没有分开一样。
- 换了密码，忘了重开网站，它还拿着旧的。

### 讲清楚

1. 讲给老唐听：价钱改了自己会变，馆名为什么不会？
2. 英文试一句：Are Kubernetes Secrets encrypted?

答案要点（只给 AI 看）：

1. 馆名是网站开起来的时候记住的，之后不再看。价钱写在一个文件里，每来一位客人它都读一次，文件过一会儿会跟着变。
2. Not by default. The value is only base64-encoded, which anyone can decode. Whether it's encrypted where it's stored depends on how the cluster is set up. What a Secret gives me is a separate place with its own access rules, so I limit who can read it, keep the values out of Git, and rotate any password that was ever committed.

### 下一个主题

网站开起来了，设定也对了。可是开起来，不等于能接客人。下一个主题，教它自己说，我好了没有。
