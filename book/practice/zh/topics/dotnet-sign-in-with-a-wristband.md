---
name: 登录：手腕上的那条带子
line: 手环泡了一下午的水，上面的字还在，谁都看得见。
need: 做过“第一个接口”和“依赖注入”；知道请求头是什么
time: 约 70 分钟
out: 一排自己开自己的柜子，别人的开不了；说得清 401、403 和 404 各是谁的事
checked: 2027-01-01
---
## 讲解

水上乐园门口，买了票，阿姨往你手腕上扣一条带子。

上面印着名字、几号柜、几点到期，还有一个圆圆的章。在里面玩一天，没有人再叫你掏身份证。滑梯口的小伙子看一眼带子，挥挥手，上去吧。

他不认识你，也不用打电话去门口问。他认得那个章。

### 带子上写着什么

写接口的时候，这条带子叫 token，最常见的一种叫 JWT。它是一串很长的字，中间有两个点，分成三段。

第一段说章是用什么办法盖的。中间那一段最要紧，拆开来就是这样：

```json
{
  "unique_name": "apei",
  "aud": "http://localhost:5017",
  "exp": 1806574844,
  "iss": "dotnet-user-jwts"
}
```

`unique_name` 是谁，`exp` 是到几时，`iss` 是哪里发的，`aud` 是给哪一家用的。最后一段就是那个章。

这里有两件事常常弄混：

- **谁都读得到。** 中间那段没有加密，只是换了一种写法。所以不放密码，不放身份证号。
- **谁都改不了。** 拿笔把“儿童”改成“成人”，字改了，章就对不上了。

### 谁来看带子

客人每次来，把带子放在请求头里：

```text
Authorization: Bearer 那一长串
```

.NET 这边，登记两样，再在要看带子的门上贴一张条：

```csharp
builder.Services.AddAuthentication().AddJwtBearer();  // 会看带子
builder.Services.AddAuthorization();                  // 会判断放不放

app.MapGet("/slides", () => "排队十五分钟").RequireAuthorization();
```

没有贴条的门，谁都能进。它不会替你猜哪一扇该关。

带子没戴、过期了、章不对，都是 401。意思是，我不知道你是谁。

带子是真的，可是这扇门只给员工走，是 403。意思是，我知道你是谁，你不能进。

### 带子是真的，柜子不是他的

最容易漏的，是第三种。

十二号柜的小孩，站在十三号柜前面。他的带子是真的，没有过期，他也不是坏人，就是看错了。柜子要不要开？

`RequireAuthorization()` 答不了这个。它只看有没有带子。写着“这格是谁的”那张纸，在你手里，只有你的代码能对：

```csharp
app.MapGet("/towels/{id}", (int id, ClaimsPrincipal user) =>
    towels.TryGetValue(id, out var towel) && towel.Owner == user.Identity!.Name
        ? Results.Ok(towel) : Results.NotFound())
    .RequireAuthorization();
```

`ClaimsPrincipal` 是 .NET 把带子上的字读好以后，递给你的那个人。名字从这里拿，别从网址里拿。网址是客人自己写的，他想写谁就写谁。

不是他的，这里回 404，跟“没有这个柜子”一样。回 403，就等于告诉他，这个号有人用，再试试别的。

### 带子收不回来

客人走了，带子还在手上。店里能做的，是让它晚上自己失效。

JWT 也这样。发出去了，没到时间，它就一直是真的，你把他的账号停了，那条带子还开得了门。所以时间写短一点，几十分钟，到了再换一条。

到期那一下也不是很准。.NET 默认多给五分钟，因为两台机器的表，常常对不齐。

### 谁来发带子

自己写一个发带子的地方，要管密码、忘记密码、验证码、被人试了一万次。平常没有人自己做，交给专门的：AWS 有 Cognito，微软有 Entra ID。

你这边只要告诉程序，信哪一家发的：

```json
"Bearer": {
  "Authority": "https://那一家的地址",
  "ValidAudiences": ["你这个接口的名字"]
}
```

它会自己去那一家，拿来对章用的东西。程序里一把钥匙都不用放。

在自己电脑上练习，不用注册任何一家。.NET 带着一个小机器，叫 `dotnet user-jwts`，给自己发几条练习用的带子。

傍晚关门，出口有只桶，大家把带子剪下来丢进去。有个小孩不肯剪，戴着回家了。第二天来，滑梯口的小伙子看了看，说，这是昨天的。

## 主题 · 登录：手腕上的那条带子

### 开始前问

1. 有没有试过把网址里的编号改成别的，结果看到了不是自己的东西？不用说是哪个网站。
2. 401 和 403，凭印象说说差在哪里。

### 起始代码

敲 `dotnet --list-sdks`，里面要有一行 10 开头的，还有更新的也不要紧。到平时放练习的地方：

```bash
dotnet new web -n Lockers -f net10.0
cd Lockers
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer --version 10.0.16
dotnet add package Microsoft.Bcl.Cryptography --version 10.0.16
```

已经有 `Lockers` 的，换个名字。第三句后面会有一行黄字，`NU1903`，说它顺手带来的一个小包，旧的那版有安全问题。第四句就是点名要修好的那版。

`Program.cs` 整个换成：

```csharp
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication().AddJwtBearer();
builder.Services.AddAuthorization();

var app = builder.Build();

// 谁租了哪个柜子，里面放着什么
var lockers = new Dictionary<int, Locker>
{
    [12] = new("xiaoman", "泳镜、一件红毛衣"),
    [13] = new("laofang", "钱包、半个西瓜"),
};

app.MapGet("/", () => "水上乐园，九点开门\n");

app.MapGet("/lockers/{number}", (int number) =>
    lockers.TryGetValue(number, out var locker) ? Results.Ok(locker) : Results.NotFound());

app.MapDelete("/lockers/{number}", (int number) =>
{
    lockers.Remove(number);
    return Results.NoContent();
});

app.Run();

record Locker(string Owner, string Inside);
```

开起来，这个终端留着：

```bash
dotnet run -- --urls http://127.0.0.1:5103
```

另开一个终端，也进到 `Lockers`，谁都没登录，去看十三号柜：

```bash
curl -i http://127.0.0.1:5103/lockers/13
```

失物招领处的话：

```text
昨天有位先生说，他还没开柜，里面的西瓜就少了一半。
我们查了一下，那个地址把号码换一换，谁的都看得见。
清空柜子那一个，是不是也谁都能按？
```

### 跳过小题

1. （第 2 步）带子中间那一段，没有钥匙的人读不读得到？改不改得了？
2. （第 3 步）`RequireAuthorization()` 加上了，小满能不能看老方的柜子？
3. （第 4 步）没戴带子、戴着客人的带子去清柜子，各是几？

### 学完能做到

- 分得清三个问题：你是谁，你这种人能不能进，这一样是不是你的。
- 名字从带子上拿，不从网址里拿。
- 看到带子能说出里面不该放什么，也知道它收不回来。

### 不讲

登录页和跳转（OAuth、OIDC）、换新带子（refresh token）、cookie、自己存密码、把 Cognito 或者 Entra ID 真的接上。

### 依据

[微软：用 user-jwts 发练习用的带子](https://learn.microsoft.com/zh-cn/aspnet/core/security/authentication/jwt-authn)、[微软：看带子要对哪几样](https://learn.microsoft.com/zh-cn/aspnet/core/security/authentication/configure-jwt-bearer-authentication)、[微软：按角色放行](https://learn.microsoft.com/zh-cn/aspnet/core/security/authorization/roles)、[微软：这一样是不是他的](https://learn.microsoft.com/zh-cn/aspnet/core/security/authorization/resourcebased)、[OWASP：换个编号就看到别人的](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 不登录，看十三号柜；说出这一刻程序知不知道你是谁 | 看到了西瓜；说得出 `AddAuthentication` 写了为什么没用 |
| 2 | 给小满发一条带子，看看上面的字；看柜子的门贴上条 | 没戴是 401，戴了看十二号是 200 |
| 3 | 让小满去看十三号，再改到只能看自己的 | 十二号 200，十三号 404，九十九号也是 404 |
| 4 | 清柜子只给员工：没戴、客人、员工，各试一次 | 401、403、204 |
| 5 | 一条改过字的，一条早就到期的，一条一秒就到期的 | 前两条 401，第三条说得出为什么还能进 |
| 6 | 给失物招领处回一句，再写一张上线以前还差什么 | 有：带子以后谁来发、多久到期、日志里不记带子 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 对的样子：200，老方的钱包和半个西瓜都看得见。
- 提示：① 请求里有没有说自己是谁？ ② 上面登记了“会看带子”，哪一扇门说了要看？
- 别让他去试清空十三号，先留着。试了的，重开一次程序就回来了。

**第 2 步**
- 在第二个终端发带子，放进一个变量，不用贴来贴去：

```bash
XIAOMAN=$(dotnet user-jwts create --name xiaoman -o token | tr -d '\r')
curl -i http://127.0.0.1:5103/lockers/12 -H "Authorization: Bearer $XIAOMAN"
```

- 发第一条的时候，它把一把练习用的钥匙放进了你用户目录里的一个抽屉（叫 user-secrets，配置那篇会讲），把“信谁发的”写进了 `appsettings.Development.json`。正开着的程序不知道，要停掉重开。没有重开的，会是 401。
- 看字：`dotnet user-jwts list` 找到编号，`dotnet user-jwts print 编号`。
- 在 `MapGet("/lockers/…` 那一句的最后加 `.RequireAuthorization()`，只加这一扇。
- 后面那个 `tr` 是给 Windows 的 Git Bash 用的，去掉行尾多出来的一个看不见的字，别的电脑上加了也没事。

**第 3 步**
- 先试：小满看十三号，200，西瓜还在。停在这里，问他：带子是真的吗？有没有过期？那是哪里不对？
- 提示：① 这一格是谁的，写在哪里？ ② 来的是谁，从哪里拿？ ③ 括号里加 `ClaimsPrincipal user`，用 `user.Identity!.Name`。
- 参考：

```csharp
app.MapGet("/lockers/{number}", (int number, ClaimsPrincipal user) =>
    lockers.TryGetValue(number, out var locker) && locker.Owner == user.Identity!.Name
        ? Results.Ok(locker)
        : Results.NotFound())
    .RequireAuthorization();
```

- 有人会想在网址后面加 `?name=xiaoman`。让他自己想，老方的名字难不难猜。
- 过关前问：为什么不是他的也回 404？
- 参考答案：回 403，就告诉他这个号有人用。

**第 4 步**
- 阿姨的带子：`STAFF=$(dotnet user-jwts create --name ayi --role staff -o token | tr -d '\r')`。
- 清柜子那一句最后加 `.RequireAuthorization(policy => policy.RequireRole("staff"))`。
- 三次：不带，401；带小满的，403；带阿姨的，204。用 `-X DELETE`。
- 过关前问：小满想清自己的十二号，现在也不行。这是对的吗？
- 参考答案：代码不知道，要去问。是一条没有写清楚的规矩，不是一个错。

**第 5 步**
- 改字：把 `$XIAOMAN` 打印出来，在两个点中间那一段里换一个字母，再去试。别挑整串的最后一个字，那一个有时候换了等于没换。401，响应头里写着 `invalid_token`。
- 早就到期的：`dotnet user-jwts create --name xiaoman --not-before 2026-01-01 --expires-on 2026-01-02 -o token`。401，响应头里说了几时到期的。
- 一秒的：`--valid-for 1s`，等十秒再去，还是 200。默认多给五分钟。
- 必讲：改不了字，靠的是章。收不回来，靠的是时间短。是两件事。

**第 6 步**
- 参考：“看柜子现在要登录，只看得到自己的。清柜子只有员工能按。昨天那位先生的事，我们没有记下是谁看过，所以查不出来。”
- 上线以前还差：真的发带子的地方（Cognito 之类），`user-jwts` 只在自己电脑上用；到期时间；走 HTTPS；日志里不打印 `Authorization`；要不要记谁开过哪个柜子。
- 最后一条要是他自己想到的，夸一句。
- 以后真接 Cognito，要知道它的 access token 里一般没有 `aud`，有的是 `client_id`；要的时候写明了给哪个资源用，才会有 `aud`，得照它的文档另外对。这里只要他知道有这回事。

### 跳过小题的答案（只给 AI 看）

1. 读得到，改不了。改了章就对不上。
2. 能。它只看有没有带子，不知道柜子是谁的。
3. 401 和 403。

### 常见错误（只给 AI 看）

- 一直 401，带子明明是刚发的：程序没有重开；或者是 `--environment Production` 开的，开发用的那层没有读到。
- 少了 `Bearer` 和后面那个空格。
- 把“登录了”当成“可以看”。新加一个接口，忘了贴条：可以反过来，整组先都贴上，再把不用看的写 `AllowAnonymous()`。
- 老是 401，就把检查一项一项关掉（`ValidateLifetime = false`、`ValidateAudience = false` 这一类）：门是开了，过期的、发给别家用的带子，也都进得来。
- 把整条带子打进日志：拿到日志的人，就是他。

### 讲清楚

1. 同事说：“前端已经把别人的柜子藏起来了，后端不用再查。”你怎么说？
2. 英文试一句：What's the difference between authentication and authorization?

答案要点（只给 AI 看）：

1. 前端藏的是按钮。地址还在，用 `curl` 就看得到。你可以当场敲给他看，今天第 1 步就是。
2. Authentication is who you are; authorization is what you're allowed to do. A valid token answers the first. I still have to check that this record belongs to you.

### 下一个主题

三种带子，今天是用手一条一条试的。下一个，让机器替你每次都试一遍。
