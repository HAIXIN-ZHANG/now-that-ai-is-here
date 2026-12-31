---
name: Cognito：登录交给别人管，自己只认卡
line: 他改了请求里的一个名字，取消了别人的报名。
need: 做过“谁能改这条数据”，或者写过一个会判断权限的接口；只在本机做的，不用账户
time: 约 60 分钟
out: 一个只认卡、不认口头名字的取消接口，和一组用来试它的卡
where: aws-practice
paid: aws
checked: 2026-12-30
---
## 讲解

夜里十一点，旅馆前台看了一眼证件，递过来一张房卡。

上到五楼，走廊很长，灯是黄的。门上没有人，也没有名单，只有一个小黑盒子。卡贴上去，绿灯，咔哒一声。

它不知道你叫什么。它只知道，这张卡是楼下发的，是这一间，还没有过期。

隔壁有人在敲门，说，我就住这儿，开一下。盒子没有反应。

### 前台一件事，门一件事

登录其实是两件事。一件是弄清楚来的人是谁：查密码、发验证码、忘了怎么办、试错太多次要锁起来。这件事难，做错了代价大，而且每家都差不多。另一件是每一次请求来的时候，看看他拿的卡对不对。

Cognito 做的是前一件。它是 AWS 的登录服务，里面的一份用户名单叫 user pool，用户池。人在它那里登录，它发一张卡，你的程序只管验卡。密码从头到尾不经过你的数据库，也就漏不出去。

它卖的是省事，不是省心。门还是你的，门怎么认卡，得你来写对。

### 卡上写着什么

这种卡叫 JWT，一长串字，两个点隔成三段：用哪把钥匙盖的章，写了些什么，章。

中间那段看着像密码，其实只是换了一种写法，谁拿到都能还原出来看。所以卡上不写秘密。章的用处不是藏，是不让改。改一个字，章就对不上。

章是用私钥盖的，私钥只有前台有。公钥贴在一个谁都能看的网址上，门拿它来核对，只能核对，盖不出来。

存成 `door.mjs`，用 `node door.mjs` 跑一下，四张卡去开同一扇门：

```js
import { generateKeyPairSync, sign, verify } from 'node:crypto';

const desk = generateKeyPairSync('ed25519');
const otherHotel = generateKeyPairSync('ed25519');
const stamp = (card, key) => ({ card, seal: sign(null, Buffer.from(JSON.stringify(card)), key.privateKey) });

function open(room, hour, { card, seal }) {
  if (!verify(null, Buffer.from(JSON.stringify(card)), desk.publicKey, seal)) return '章不对';
  if (hour >= card.until) return '过期了';
  if (card.room !== room) return '不是这一间';
  return '开';
}

const mine = stamp({ room: 502, until: 36 }, desk);
console.log('我的卡：' + open(502, 23, mine));
console.log('第二天下午再来：' + open(502, 39, mine));
console.log('自己把 502 改成 508：' + open(508, 23, { ...mine, card: { ...mine.card, room: 508 } }));
console.log('别家旅馆的 502：' + open(502, 23, stamp({ room: 502, until: 36 }, otherHotel)));
```

打印出来：

```text
我的卡：开
第二天下午再来：过期了
自己把 502 改成 508：章不对
别家旅馆的 502：章不对
```

先看章，再看上面写的字。倒过来，就是先信了，再去查该不该信。

### 验一张卡，要看几样

- 章对不对，用的是不是说好的那种盖法。卡自己写着“不用盖章”的，不收。
- 谁发的，`iss`。要正好是你的那个用户池。
- 发给哪个应用的，`client_id`。同一个池子，可能还有别的应用。
- 过期没有，`exp`。
- 哪一种卡，`token_use`。

最后一样容易忘。登录一次，Cognito 会给两张：一张 ID token，说这个人是谁，叫什么，给页面用，好写上“你好，小林”；一张 access token，用来进门，请求接口带的是这张。把第一张也放进来，就等于拿名片当钥匙。

真的做，用现成的包。官方推荐的那个叫 `aws-jwt-verify`，这几样它都查。放在 API Gateway 后面的，门口也可以替你查。自己写一遍，是为了知道它在查什么，少了哪样会怎样。

### 人，从卡上看

验过了卡，还有一步最容易写错。请求里常常另外写着一个名字：取消，小林的，周六英语。程序拿这个名字去对报名表，一看，对得上，就取消了。

名字是来的人自己写的。他写谁，就是谁。

要用卡上的那个人。卡上有一格 `sub`，是用户池给每个人的号，不会变，也不会重。报名表里存这个号。名字会改，会有两个小林，邮箱也会换。

### 卡发出去了，收不回来

门只看卡，不去问前台，所以快。代价是，前台刚把谁拉黑了，他手里那张没过期的卡，门还认。Cognito 的 access token 默认能用一个钟头，这一个钟头就是代价。要紧的门，例如退钱、删账号，可以把时间调短，或者当场再问一次。

早上退房，那个人又来敲隔壁的门。这回是真的把卡忘在里面了。

## 主题 · Cognito：登录交给别人管，自己只认卡

### 开始前问

1. 登录和权限，是两件事，说得出差在哪吗？接口回 401 和 403，各是什么意思？
2. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
3. 这次想花钱做完整的，还是只在自己电脑上做？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 4 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账户：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 1 到 3 步不收，都在本机。第 4 步起，按这个月有多少人登录过来收。2026-12-30 查到的 `us-east-1` 标价，用 Lite 这一档，每月头 10,000 人不收，往后每人 0.0055 美元。这次只有一个编的人。
- **会花钱的是短信和更高的那一档：** 发短信验证码另外收，Plus 那一档没有不收钱的人数。这次两样都不开。新建的用户池默认是 Essentials，命令里要写明 `LITE`。
- **做到一半要走：** 删掉用户池就行，里面的人、应用和发出去的卡都跟着作废。再收回权限。
- **第二天查：** 账单里 Cognito 那行有没有动；用户池是不是真的没了。
- 价格会变，各地区也不一样。开始之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，做第 1、2、3、5 步，用下面那个假的前台，不用账户。第 4 步看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 第 4 步的密码，请对方自己在 CloudShell 里敲，屏幕上不显示，也不要告诉 AI。发回来的卡存在文件里，不打开，不贴出来：谁拿到它，谁就能在过期之前冒充这个人。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号遮掉。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **有人能取消别人的报名，急**
> 小周告诉我们，他在浏览器里把请求的 `owner` 改成小林的号，小林的周六英语就没了。他没有恶意，截图也给我们了。
> 接口是 `cancel.mjs`。登录下个月会换成 Cognito，这次一起改成看卡。
> 验收：每个人只能取消自己的；没有卡、卡不对的，一律 401；卡对、但不是他的，403；每种情况都有测试。

### 记下这次建的

第 4 步之前再填。**先起一个批号**：日期加三个随便的小写字母，例如 `1230kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 4 | 内联权限 | `practice-people-批号` | 没有编号，记名字 |
| 4 | 用户池，带一张标签 `practice=批号` | `practice-people-批号` | `us-east-1_` 开头那一串 |
| 4 | 池子里的应用 | `web` | `ClientId`，跟着用户池一起没 |

- **建之前，先按全名查。** 查不通就停，先查明原因。撞名了，先按旧表收尾，另起一张表，换批号从第一样重新查。再撞再换，临时权限也跟着换。
- **一建成就填一行。** 下手前记时间和全名，拿到编号马上补上。断线、该有编号却没拿到，都记“待查”。请管理员核对账户、地区、创建人和操作记录。仅凭同名或列表暂时为空，不能认领、重建或删除。
- **清理只认表上的编号。** 先分清原有、这次建的和待查的。只动这次建的，没做的跳过。待查的当天找管理员核实，别忘了它可能还在计费。
- **权限只收这次加的。** 按账户、实际用户名和 UserId 核对原权限，只撤这次新增且没被改过的。分两天做，回来先重新核对，只补清理还缺的那几条。
- 账户编号和 ARN 自己留着，贴给 AI 前，把里面的 12 位编号遮掉。

### 起始代码

花钱做的，用练习身份登录，地区选 `us-east-1`，打开 CloudShell，文件都放在那里面。不花钱的，在自己电脑上做，先敲 `node -v`，要 22.18 以上。两边都是先建一个只给这次用的文件夹，第一行换成自己的批号，说已经存在，就换一个：

```bash
RUN=1230kqx &&
mkdir -p ~/aws-practice &&
mkdir ~/aws-practice/people-$RUN &&
cd ~/aws-practice/people-$RUN
```

成功了，再新建三个文件。`desk.mjs` 是一个假的前台，会盖章，每次跑都换一把新的私钥：

```js
import { generateKeyPairSync, sign } from "node:crypto";

const pack = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

export function makeDesk(issuer) {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  return {
    keys: [{ ...publicKey.export({ format: "jwk" }), kid: "key-1", alg: "RS256", use: "sig" }],
    card(claims) {
      const now = Math.floor(Date.now() / 1000);
      const basic = { iss: issuer, client_id: "school-web", token_use: "access", iat: now, exp: now + 3600 };
      const front = pack({ alg: "RS256", kid: "key-1" }) + "." + pack({ ...basic, ...claims });
      return front + "." + sign("RSA-SHA256", Buffer.from(front), privateKey).toString("base64url");
    },
  };
}

// 不盖章，只在头上写一句“不用盖章”
export const noSeal = (claims) => pack({ alg: "none", kid: "key-1" }) + "." + pack(claims) + ".";
export const read = (part) => JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
```

`cancel.mjs` 是现在的接口，**先不要改，也不要告诉对方哪里有毛病**：

```js
export const signups = new Map([
  ["a1", { owner: "u-lin", slotId: "eng-sat" }],
  ["a2", { owner: "u-zhou", slotId: "math-sun" }],
]);

export function cancel(request) {
  const { signupId, owner } = JSON.parse(request.body);
  const signup = signups.get(signupId);
  if (!signup) return 404;
  if (signup.owner !== owner) return 403;
  signups.delete(signupId);
  return 200;
}
```

`try.mjs` 换着卡去试，每次都是要取消小林的 a1：

```js
import { cancel, signups } from "./cancel.mjs";
import { makeDesk, noSeal, read } from "./desk.mjs";

const issuer = "https://desk.example/school";
const desk = makeDesk(issuer);
const stranger = makeDesk(issuer);
const lin = desk.card({ sub: "u-lin" });
const zhou = desk.card({ sub: "u-zhou" });
const claims = read(lin.split(".")[1]);
const [head, body, seal] = zhou.split(".");
const changed = Buffer.from(JSON.stringify({ ...read(body), sub: "u-lin" })).toString("base64url");

const cards = {
  "小林自己来": [200, lin],
  "小周的卡，写小林的号": [403, zhou],
  "没有带卡": [401, undefined],
  "乱写的一串": [401, "abc"],
  "过期了的": [401, desk.card({ sub: "u-lin", exp: claims.iat - 60 })],
  "别人自己盖的章": [401, stranger.card({ sub: "u-lin" })],
  "小周把卡上的号改了": [401, head + "." + changed + "." + seal],
  "写着不用盖章的": [401, noSeal(claims)],
  "写着别处发的": [401, desk.card({ sub: "u-lin", iss: "https://desk.example/library" })],
  "发给别的应用的": [401, desk.card({ sub: "u-lin", client_id: "library-web" })],
  "拿 ID token 来的": [401, desk.card({ sub: "u-lin", token_use: "id" })],
};

const settings = { issuer, clientId: "school-web", keys: desk.keys };
for (const [name, [wanted, card]] of Object.entries(cards)) {
  const before = new Map(signups);
  const headers = card ? { authorization: "Bearer " + card } : {};
  const got = cancel({ headers, body: JSON.stringify({ signupId: "a1", owner: "u-lin" }) }, settings);
  console.log(`${got === wanted ? "对" : "不对"}  ${name}：${got}，要 ${wanted}`);
  for (const [id, signup] of before) signups.set(id, signup);
}
```

运行：`node try.mjs`。

第 4 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账户”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），做一件事。**先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停，弄清来路再开始。

给练习身份临时加一份内联权限，名字叫 `practice-people-批号`，下面的两处 `批号` 换成自己的。用户池的编号要建好才知道，所以这里认的是标签：没有贴着这个批号的，它删不了。可是第一段也能把这个标签贴到老的池子上，贴上就删得动了。所以第 4 步池子一建好，就把第一段拿掉。

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["cognito-idp:CreateUserPool", "cognito-idp:TagResource"],
      "Resource": "*",
      "Condition": { "StringEquals": { "aws:RequestTag/practice": "批号" } }
    },
    {
      "Effect": "Allow",
      "Action": [
        "cognito-idp:DescribeUserPool",
        "cognito-idp:CreateUserPoolClient",
        "cognito-idp:AdminCreateUser",
        "cognito-idp:AdminSetUserPassword",
        "cognito-idp:DeleteUserPool"
      ],
      "Resource": "arn:aws:cognito-idp:us-east-1:*:userpool/*",
      "Condition": { "StringEquals": { "aws:ResourceTag/practice": "批号" } }
    },
    { "Effect": "Allow", "Action": "cognito-idp:ListUserPools", "Resource": "*" }
  ]
}
```

用 Google、GitHub 账号登录的那种新账户，权限不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）请求里写着 `owner: u-lin`，能信吗？
2. （第 2 步）卡中间那段，别人看得懂吗？
3. （第 3 步）章是对的，还要看什么？

### 学完能做到

- 说得出登录服务管什么，自己的程序还得管什么。
- 拆开一张 JWT，写出验它的几样，少了哪样会放进谁。
- 接口里只用卡上的那个人，分得清 401 和 403。

### 不讲

登录页面怎么做、用 Google 账号登录、两步验证、refresh token 放哪里、一个人有几种权限、Cognito 的 identity pool。

### 依据

[AWS：Cognito 是什么](https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html)、[AWS：怎么验这张卡](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html)、[AWS：access token](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-access-token.html)、[AWS：ID token](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-id-token.html)、[AWS：在门口替你验](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-jwt-authorizer.html)、[JWT 的标准](https://www.rfc-editor.org/rfc/rfc7519)、[Node.js：验章](https://nodejs.org/api/crypto.html)、[价格](https://aws.amazon.com/cognito/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `try.mjs`，看十一行里有几行不对；说出接口信了谁 | 只有小林自己来那一行是对的；说得出 `owner` 是谁写的 |
| 2 | 新建 `look.mjs`，把一张卡拆开，打印前两段；改一个字再拼回去 | 看得到 `sub`、`exp` 这几格；说得出为什么能看，却不能改 |
| 3 | 写 `check.mjs`，再改 `cancel.mjs`，只用卡上的人 | 十一行全对 |
| 4 | （要花钱）建真的用户池，造一个编的人，登录，用自己写的 `check` 验真的卡 | access token 通过，打出 `sub`；ID token 被挡下 |
| 5 | 写修改说明，答一条审查意见 | 说明里有十一行前后的结果；写明报名表里存的号要怎么换 |
| 6 | 删干净，收回权限；只在本机做的，说出要删哪几样 | “清理”里每一样都查过，贴了结果 |

### 清理

第 6 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

命令里的名字和编号都从表上贴，不靠变量，都加 `--region us-east-1`。

- **发回来的卡：** 在这次的文件夹里 `rm card.json`。
- **用户池：** `aws cognito-idp delete-user-pool --user-pool-id 表上的编号`，里面的人和应用会跟着没，删了找不回来。先对一遍编号。
- **确认真的删掉了：** 把第 4 步查同名的那几条再跑一遍，表上的都没有了。报错不算。
- **换个地方再查一遍：** 在管理员窗口打开 Cognito 的 User pools，地区先看 `us-east-1`，再看自己平时常用的那个。它们是分地区看的。不认识的记下来，不删。
- **收回权限：** 以上都确认了，从练习身份上删掉内联权限 `practice-people-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws cognito-idp list-user-pools --max-results 10 --region us-east-1`，应该是没有权限（报错里有 `AccessDenied`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 Cognito 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。
- **本机的文件：** 都是编的，留着或者删掉都行。

### 每步怎么带（只给 AI 看）

AWS 的命令他没见过，直接给，一条一条跑，说清每条做什么。验章的那几个函数没见过的，也直接给。

**第 1 步**
- 先请他读 `cancel.mjs`，猜十一行里有几行会放进去，再跑。
- 十一行都是 200，没带卡的也是。只有第一行该是 200。
- 必讲：`signup.owner !== owner` 看着像在查权限，其实是拿来的人自己写的字，去对他想要的答案。
- 提示：① 请求的 `body` 是谁写的？ ② 页面上没有这个输入框，就改不了吗？
- 过关前问：把页面上的 `owner` 藏起来，行不行？
- 参考答案：不行。不用页面也能发请求。门得自己认。

**第 2 步**
- 只说要求：`look.mjs` 里用 `makeDesk` 发一张小林的卡，按点拆开，用 `read` 打印前两段。
- 再请他把中间那段的 `sub` 改成 `u-zhou`，拼回去，存着，第 3 步拿来试。
- 必讲：真的卡，别贴到网上那种“帮你看 JWT”的页面里。看得懂的人，也用得了它。
- 提示：① `token.split(".")`。 ② `exp` 是从 1970 年起的秒数，乘 1000 才能给 `new Date`。
- 过关前问：卡上能不能写这个人的手机号？
- 参考答案：别写。谁拿到都看得见，浏览器里、日志里都可能留下来。

**第 3 步**
- 只说要求：`check(token, { issuer, clientId, keys })`，对就交回卡上写的，不对就抛错。`cancel` 先验卡，抛错回 401；再用 `claims.sub` 去对报名表，不是他的回 403。
- 验章的两句直接给：
  - `const key = createPublicKey({ key: jwk, format: "jwk" });`
  - `verify("RSA-SHA256", Buffer.from(head + "." + body), key, Buffer.from(seal, "base64url"))`，对就是 `true`
- 提示：① 先看 `alg` 是不是 `RS256`，由你说了算，不听卡上的。 ② 按 `kid` 从 `keys` 里找公钥，找不到就不收。 ③ 章对了，再看 `iss`、`client_id`、`token_use`、`exp`。 ④ 乱写的一串，拆的时候自己会报错，接住就行。
- 做完请他一样一样注释掉，每次跑一遍，看哪一行变成不对。注释掉 `alg` 那句，“写着不用盖章的”还是进不来，因为章仍旧按 RSA 去验；说清这一点，那句照样留着，不靠运气。
- 过关前问：为什么卡不对是 401，不是他的是 403？
- 参考答案：401 是不知道你是谁，去登录。403 是知道你是谁，这件事你不能做，再登录一次也没用。

**第 4 步**
- 建之前请他说一次按什么收费、怎么删，他同意才建。先查 `aws cognito-idp list-user-pools --max-results 60 --query "UserPools[].Name" --region us-east-1`，没有同名才往下。
- 一条一条来：
  - `N="practice-people-$RUN"`
  - `POOL=$(aws cognito-idp create-user-pool --pool-name "$N" --user-pool-tier LITE --user-pool-tags "practice=$RUN" --admin-create-user-config AllowAdminCreateUserOnly=true --query UserPool.Id --output text --region us-east-1); echo "$POOL"`，马上填表。最后那个设定，是不让外面的人自己注册
  - 请他回管理员窗口，把 `practice-people-批号` 里的第一段（`CreateUserPool` 和 `TagResource`）整段删掉，存好。后面用不上了。没加过权限的跳过
  - `CLIENT=$(aws cognito-idp create-user-pool-client --user-pool-id "$POOL" --client-name web --explicit-auth-flows ALLOW_USER_PASSWORD_AUTH ALLOW_REFRESH_TOKEN_AUTH --query UserPoolClient.ClientId --output text --region us-east-1); echo "$CLIENT"`
  - `aws cognito-idp admin-create-user --user-pool-id "$POOL" --username xiaolin --message-action SUPPRESS --region us-east-1`，不发通知
- 密码请他自己来，AI 不看：`read -rs PW`，敲一个只在这里用的，八位以上，大小写字母、数字、符号都要有，符号用 `!` 或者 `-`，不用逗号和引号。屏幕上不动是正常的，敲完按回车。
  - `aws cognito-idp admin-set-user-password --user-pool-id "$POOL" --username xiaolin --password "$PW" --permanent --region us-east-1`
  - `(umask 077; aws cognito-idp initiate-auth --auth-flow USER_PASSWORD_AUTH --client-id "$CLIENT" --auth-parameters "USERNAME=xiaolin,PASSWORD=$PW" --region us-east-1 > card.json); unset PW`。`umask 077` 是让 `card.json` 只有自己读得到
  - 必讲：屏幕上没有显示，不等于没有露出来。命令跑着的时候，密码就写在它后面，同一台机器上列得出进程的人看得到。这里是编的人、当天就删的池子，才这样传；真的密码不这样
- 新建 `real.mjs`，公钥从用户池公开的网址拿：

  ```js not-run
  import { readFileSync } from "node:fs";
  import { check } from "./check.mjs";

  const [pool, clientId] = process.argv.slice(2);
  const issuer = "https://cognito-idp.us-east-1.amazonaws.com/" + pool;
  const { keys } = await (await fetch(issuer + "/.well-known/jwks.json")).json();
  const { AuthenticationResult } = JSON.parse(readFileSync("card.json", "utf8"));

  for (const kind of ["AccessToken", "IdToken"]) {
    try {
      console.log(kind + "：通过，" + check(AuthenticationResult[kind], { issuer, clientId, keys }).sub);
    } catch (error) {
      console.log(kind + "：不收，" + error.message);
    }
  }
  ```

  `node real.mjs "$POOL" "$CLIENT"`
- 必讲：用管理员造人、直接拿密码换卡，是为了练习快。真的网站，人在 Cognito 的登录页上敲密码，你的程序碰不到。
- 提示：① 说 `NotAuthorizedException`，多半是密码敲错，重来一次。 ② 说密码不合要求，看少了哪一种。 ③ ID token 说不是这个应用的，也对：它把应用写在 `aud` 那一格，不叫 `client_id`。
- 过关前问：现在把用户池删了，`card.json` 里那张卡，你的 `check` 还认吗？
- 参考答案：公钥已经拿在手里的，还认，直到过期。它只看卡，不去问前台。

**第 5 步**
- 修改说明，三五句：小周是怎么做到的，现在从哪里看是谁，十一行前后的结果。写明一件没做完的：报名表里现在的号，要换成 Cognito 的 `sub`，怎么一个一个对上。
- 审查意见：“`check.mjs` 自己写的，我不放心。要不要换成 `aws-jwt-verify`？”请他回。
- 提示：① 自己写的，以后谁来补漏洞？ ② 换了，这十一行还能留着吗？
- 过关前问：十一行都对了，还有什么没有试？
- 参考答案：换。官方推荐的包有人一直在看，密钥换了它会自己去拿新的，自己这份没有做。十一行留着，换完再跑一遍。没有试的有：前台换了一对密钥，几台机器的钟不一样。

**第 6 步**
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 过关前问：真的上线以后，用户池能不能这样随手删？
- 参考答案：不能。里面是所有人的账号，删了找不回来，密码也导不出来。要打开防删的那个设定。

### 跳过小题的答案（只给 AI 看）

1. 不能。是来的人自己写的，要看卡上的 `sub`。
2. 看得懂，只是换了一种写法。章只管不让改。
3. 谁发的、发给哪个应用、过期没有、是不是 access token。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`check.mjs`：

```js not-run
import { createPublicKey, verify } from "node:crypto";
import { read } from "./desk.mjs";

export function check(token, { issuer, clientId, keys }) {
  const [head, body, seal] = (token ?? "").split(".");
  const { alg, kid } = read(head);
  if (alg !== "RS256") throw new Error("不是说好的盖法");
  const jwk = keys.find((one) => one.kid === kid);
  if (!jwk) throw new Error("没有这把公钥");
  const key = createPublicKey({ key: jwk, format: "jwk" });
  if (!verify("RSA-SHA256", Buffer.from(head + "." + body), key, Buffer.from(seal, "base64url"))) {
    throw new Error("章不对");
  }
  const claims = read(body);
  if (claims.iss !== issuer) throw new Error("不是我们的前台发的");
  if (claims.token_use !== "access") throw new Error("不是进门用的卡");
  if (claims.client_id !== clientId) throw new Error("发给别的应用的");
  if (claims.exp <= Date.now() / 1000) throw new Error("过期了");
  return claims;
}
```

`cancel.mjs` 里的函数，前面的 `signups` 不动，最上面加 `import { check } from "./check.mjs";`：

```js not-run
export function cancel(request, settings) {
  let claims;
  try {
    claims = check(request.headers.authorization?.replace("Bearer ", ""), settings);
  } catch {
    return 401;
  }
  const { signupId } = JSON.parse(request.body);
  const signup = signups.get(signupId);
  if (!signup) return 404;
  if (signup.owner !== claims.sub) return 403;
  signups.delete(signupId);
  return 200;
}
```

### 常见错误（只给 AI 看）

- 只拆开看，没有验章。拆得开不等于是真的。
- 用 ID token 去请求接口。
- 卡验过了，后面还是拿 `body` 里的名字去查。
- 把卡打进日志。日志谁都看得到，卡还没过期。
- 拿邮箱当号。人会换邮箱，换下来的邮箱还可能给别人。

### 讲清楚

1. 老师问：都用了 Cognito 了，怎么还会有人取消别人的？你怎么答？
2. 英文试一句：Why isn't it enough to check that the token's signature is valid?

答案要点（只给 AI 看）：

1. Cognito 只管他是谁。能不能取消这一条，得我们自己拿卡上的号，去对报名表里的号。以前对的是他自己写的号。
2. A valid signature only proves who issued the token and that nobody changed it. I still check the issuer, the app, the expiry and the token type, and then whether this person may touch this record.

### 下一个主题

把建过的东西写成代码：手点出来的，没人能再点一遍。
