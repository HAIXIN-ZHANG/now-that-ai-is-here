---
name: Helm：一份纸样，两家球馆
line: 袖子写错了一个字，衣服照样做好了，袖子长到膝盖。
need: 做过“换一版，退一版”，写过一份 Deployment
time: 约 60 分钟
out: 一份自己写的 chart，开出东西两家，还有一道拦得住错字的检查
where: courts-k8s
checked: 2026-12-31
---
## 讲解

阿荷做衣服，墙上挂着一叠牛皮纸，剪成前片、后片、袖子的样子。

客人来，她量几个数，写在一张小条上。纸样不动，照着条子放大缩小。十年里做了几百件，纸样还是那一叠。

### 一叠纸样，一张条子

她刚学的时候不是这样。做一件，就把上一件拿来描一遍，改几处。描到第八件，领口歪了半寸，谁也不知道是从第几件开始歪的。

Kubernetes 的文件也是。东边球馆一份，抄一份给西边，改名字，改价钱。过一个月，东边加了一道检查，西边忘了。两份看着像，已经不一样了。

Helm 就是那叠纸样。一份 chart，里面是 `templates`，该留空的地方写着 `{{ .Values.sleeve }}`。旁边有一张 `values.yaml`，是平常的尺寸。来了客人，另外给一张小条，只写跟平常不同的那几样。

拼起来是什么样，可以先看，不用真的下剪刀：

```text
$ helm template ahe shirt --set sleeve=52
---
# Source: shirt/templates/shirt.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: ahe
data:
  sleeve: "52"
  collar: 圆领
```

袖子用了条子上的，领子没有写，用平常的。

留空也有个分寸。领口的弧线，袖山的高低，剪坏过多少块布才定下来的，她不留空，徒弟问能不能让客人自己挑，她说不能。客人挑的是长短、颜色、几粒扣子。拿来问人的，都是问了人家答得出来的。

### 写错一个字，它不说话

有一回，徒弟记条子，`sleeve` 写成了 `sleve`。

衣服做好了，挂在那里。袖子长到客人的膝盖。

```text
$ helm template ahe shirt --set sleve=52 | grep sleeve
  sleeve: "58"
```

没有报错，没有黄字，它拿了平常的 58。对它来说，条子上多了一样它不认得的，不认得就不认得，又没有人叫它说。

阿荷后来印了一种条子，格子是印好的，只有那几格，多写一格就塞不进盒子。Helm 里也有，叫 `values.schema.json`，写着能有哪几样，各是数还是字，最大多少。放进去以后，写错的，当场就退回来。

### 只说改哪一样，别的呢

还有一种更不容易看出来。

老客人打电话来，说，上回那件，腰再收半寸。阿荷记下，腰，收半寸。做好了，客人一穿，领子不对，袖子不对，全是平常的尺寸，只有腰是对的。

`helm upgrade` 就是这个脾气。你这次一样都没有给，它照上回的做。你只要给了一样，它就当这是一张新的条子，上回写的全不算了，没提到的都回到平常。所以每次都把整张条子带上，`-f east.yaml`，要改就改在条子上，别在嘴上说。

### 每一件，都留了底

她还有一个本子，哪天给谁做的，第几回改，用的哪张条子。改坏了，翻回上一页，照着再来。翻回去也算一回，也要记一笔，本子只往后写，不撕页。

Helm 也记着，每装一次、改一次，是一个新的号。改坏了，`helm rollback` 回到第几号，那一次的条子和纸样一起回来。数据库里的东西它不管，那不是它剪的布。

徒弟做的那件长袖子，没有拆。冬天，阿荷剪短了自己穿，剩下的两截，做了一副袖套。

## 主题 · Helm：一份纸样，两家球馆

### 开始前问

1. 有没有抄过一份设定，后来两份不一样了，不知道哪份是对的？
2. 装过 `helm` 吗？敲 `helm version` 试试。
3. 上一个主题里，那份 yaml 有哪几处是换一家就要改的？

全在自己电脑上做，不花钱。没有 `helm` 的先装：[安装 Helm](https://helm.sh/docs/intro/install/)。这里用的是 4，敲 `helm version --short`，`v3` 开头的，第 4 步有一个参数名字不一样。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。老唐的票：

```text
东边和西边两家，用同一个镜像，名字和份数不一样。
以后还会有第三家。不要再抄 yaml 了。
东边三份，西边两份。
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

在 `courts-k8s` 里新建小文件夹 `halls`，已经有的，先看看里面是什么，别覆盖。里面放四个文件，`cd halls` 进去做。

`app.mjs`：

```js
import { createServer } from 'node:http';

createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(process.env.HALL + '，网上订场\n');
}).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
COPY app.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

`east.yaml`，东边的条子：

```yaml
hall: 东边羽毛球馆
replicas: 3
```

`west.yaml`，西边的条子，小庄写的：

```yaml
hall: 西边羽毛球馆
replcas: 2
```

```bash
docker build -t courts-hall:1.0 .
kind load docker-image courts-hall:1.0 --name courts
```

### 跳过小题

1. （第 1 步）`values.yaml` 写着 `replicas: 1`，你带了 `-f big.yaml`，里面 `replicas: 4`，后面又加了 `--set replicas=2`。几份？
2. （第 3 步）上回装的时候带了 `-f shop.yaml`。今天只敲 `helm upgrade shop ./chart --set image.tag=2.1`。店名还是 `shop.yaml` 里的吗？
3. （第 4 步）`helm rollback` 退回第 3 号，数据库里新加的那一栏，会不会也没了？

### 学完能做到

- 把一份写死的 yaml，改成一份 chart 加两张条子。
- 装以前先看拼出来的样子，写错的名字当场就知道。
- 升级、退回去，知道哪几样会一起回来，哪几样不会。

### 不讲

把 chart 放到网上给别人用、一个 chart 里再套别的 chart、模板里写循环和判断、装别人写好的 chart（装以前一样要先 `helm template` 看一遍里面有什么）。

### 依据

[Helm：用起来](https://helm.sh/docs/intro/using_helm/)、[values 从哪儿来](https://helm.sh/docs/chart_template_guide/values_files/)、[chart 里有什么，和 schema](https://helm.sh/docs/topics/charts/)、[helm upgrade](https://helm.sh/docs/helm/helm_upgrade/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 自己写一份 chart：先写一份写死的，再把会变的挖成空格 | `helm template` 拼得出东边的样子，跟写死的那份一样 |
| 2 | 两家都装上，各在自己的命名空间里，数一数份数 | 找出西边为什么只有一份；加上 schema，写错的装不上 |
| 3 | 东边只改内存，用嘴说，不带条子。看馆名 | 看过“练习球馆”；说得出以后每次怎么敲 |
| 4 | 换一个不存在的版本，看它停住，退回去。回票 | `helm history` 上每一号说得出是什么 |

### 清理

不花钱。先回到 `courts-k8s`，把开头认集群的那一段再敲一遍，写着“是同一个”，才 `cd halls` 进去，接着 `helm list -A` 看清名字，`helm uninstall east -n east`、`helm uninstall west -n west`，最后 `kubectl delete namespace east west`，只删这两个。集群要不要留，照前面说的。

### 每步怎么带（只给 AI 看）

**通用**
- 每次 `install`、`upgrade` 以前，先 `helm template` 看一遍拼出来的。
- 他想用 `helm create` 也可以，生出来的有一两百行，请他只留看得懂的。这里从空的写更清楚。

**第 1 步**
- 先讲：先写死，跑得通，再挖空。
- 要三样：`courts-chart/Chart.yaml`、`courts-chart/values.yaml`、`courts-chart/templates/web.yaml`。
- 请他圈出换一家就要改的，馆名、份数，还有常改的，镜像的版本、内存。别的先写死，不要每一格都挖。
- 名字用 `{{ .Release.Name }}`，装的时候叫什么，就是什么，两家才不会撞上。
- 提示：① 空格里的字要加引号的，后面接 `| quote`。 ② 报错说第几行，说的常常是拼完以后的那一行，用 `helm template --debug` 看。 ③ 馆名改了要重开才算数，用 `checksum` 那一句，样子在“做完的样子”里。
- 过关前问：为什么不把每一格都挖成空的？
- 参考答案：那样条子比纸样还长，换一家要填五十格。没有人改过的，就写死。

**第 2 步**
- 装：`helm install east courts-chart -f east.yaml --namespace east --create-namespace --wait`，西边一样。
- `kubectl get deploy -A | grep -E 'east|west'`，东边三份，西边一份。票上写的是两份。
- 先请他自己找。`west.yaml` 里写的是 `replcas`。装的时候一句话也没有说，`helm lint` 也说没有错。
- 加上 `values.schema.json`，要紧的是 `"additionalProperties": false`。再 `helm upgrade west`，被退回来，写着 `additional properties 'replcas' not allowed`。改对，再升级，两份。
- 提示：① schema 里别忘了 `global` 那一格，Helm 自己会用到。 ② 份数写上最小最大，写成 200 的也拦得住。
- 过关前问：schema 拦得住西边的馆名写成东边的吗？
- 参考答案：拦不住，那是对的格子里填了错的字。装完要自己看一眼。

**第 3 步**
- 先请他猜，再敲：`helm upgrade east courts-chart -n east --set memory=140Mi --wait`。
- 看：`kubectl get deploy -n east` 变成一份，网站说“练习球馆”，刚升级完头几秒问不到的，等一下再问。`helm get values east -n east` 只剩一行，`memory: 140Mi`。
- 救回来：把 `memory: 140Mi` 写进 `east.yaml`，`helm upgrade east courts-chart -n east -f east.yaml --wait`。
- 再告诉他，要是这次一样都不给，它会照上回的。更容易记错，所以每次都带条子。
- 过关前问：条子放哪儿？
- 参考答案：跟 chart 一起放在 Git 里，谁改了、几时改的，都看得到。密码不写进去。

**第 4 步**
- 换：`helm upgrade east courts-chart -n east -f east.yaml --set image.tag=9.9 --wait --timeout 20s`，等二十秒，说 `UPGRADE FAILED`。`kubectl get pods -n east`，旧的三个还在，新的一个 `ImagePullBackOff`。客人没事。
- `helm history east -n east`，最后一行写着 `failed`。`helm rollback east 号码 -n east --wait`，号码是上面那个好的。退回去以后又是一个新的号，不是把后面的擦掉。
- 自动退：加上 `--rollback-on-failure`，不成就自己退回去。3 里叫 `--atomic`。
- 票的样子：“两家用同一份 chart，条子是 `east.yaml` 和 `west.yaml`，都在 Git 里。第三家再写一张条子就好。份数写错字的，装以前会被退回来，馆名写成别家的拦不住，装完看一眼。升级每次都带条子，不要只用 `--set`。退回去，会把那一次的设定和版本一起退，数据库不会。”
- 过关前问：就一家球馆，要不要用 Helm？
- 参考答案：可以不用。一份 yaml 放在 Git 里就够。有第二份要抄的时候，再说。

### 跳过小题的答案（只给 AI 看）

1. 2 份。后给的盖过先给的，`--set` 最后。
2. 不是了，回到 `values.yaml` 里写的。
3. 不会，Helm 只管它装上去的那些，数据库里的它不碰。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`courts-chart/Chart.yaml`：

```yaml
apiVersion: v2
name: courts-chart
description: 羽毛球馆的订场网站
version: 0.1.0
appVersion: "1.0"
```

`courts-chart/values.yaml`：

```yaml
hall: 练习球馆
image:
  name: courts-hall
  tag: "1.0"
replicas: 1
memory: 128Mi
```

`courts-chart/templates/web.yaml`：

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

`courts-chart/values.schema.json`：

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

### 常见错误（只给 AI 看）

- `helm lint` 说没有错，就当条子也没有错。
- 出了事用 `kubectl` 直接改，下次 `helm upgrade` 又改回去，或者两边打架。
- 密码写进 `values.yaml`，提交了。Helm 每一号的记录存在集群的 Secret 里，也看得到用过的值。
- 装别人的 chart，没有看里面开了什么权限。

### 讲清楚

1. 讲给小庄听：你写错了一个字，为什么它不告诉你？
2. 英文试一句：What problem does Helm solve, and what should you watch out for?

答案要点（只给 AI 看）：

1. 条子上可以有它用不到的，它就当是用不到的，拿了平常的数。我们加了一张印好格子的单子，多一格就退回来。
2. It lets me keep one set of templates and give each environment a small values file, instead of copying YAML. It also records every release, so I can roll back. I watch out for typos in values, because they're silently ignored without a schema, and for upgrades that pass only one --set, because everything else goes back to the defaults. I render the templates and read them before I install.

### 下一个主题

写好了，递上去了，它就是不起来。下一个主题，五家分馆，五种不起来。
