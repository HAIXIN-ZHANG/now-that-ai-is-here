---
name: 配置：一张盖着一张
line: 门口的牌子印着九点开门，上面贴了纸条，纸条上又贴了纸条。
need: 做过“第一个接口”；知道环境变量是什么
time: 约 60 分钟
out: 一个钥匙没给就不肯开门的小店，和一张“这个数是谁说的”的查法
checked: 2027-01-01
---
## 讲解

蛋糕店门口有块牌子，印着：九点开门，六点关门。

过年那几天，老板娘贴了一张纸条，十点到四点。有天早上孩子发烧，她又在纸条上贴了一张小的，今天晚点来，十一点。

客人站在门口，只看最上面那张。问老板娘几点开门，她得先想一想，今天门上贴了几层。

### .NET 的门上有五层

一个设定，可以写在好几个地方。.NET 从下往上贴，上面的盖住下面的：

| 层 | 写在哪里 | 谁看得见 |
|---|---|---|
| 5 最上面 | 开的时候敲在后面的，`--Shop:MaxCakes 8` | 敲的人 |
| 4 | 环境变量，`Shop__MaxCakes` | 那台机器 |
| 3 | 抽屉里的，`dotnet user-secrets`，只在开发时有 | 你自己 |
| 2 | `appsettings.Development.json`，跟着环境的名字走 | 所有人 |
| 1 最下面 | `appsettings.json` | 所有人 |

一层没有写的，就露出下面那层。不是整张换掉，是一条一条地盖：

```json
{
  "Shop": {
    "Name": "总店",
    "MaxCakes": 20
  }
}
```

这是第一层。第二层里只写 `MaxCakes` 是 3，那开发的时候，名字还是总店，数是 3。

所以“在我电脑上好好的”，常常就是这个意思：你门上比服务器多贴了一张。

### 两个下划线

JSON 里一层套一层，代码里用冒号连起来，`Shop:MaxCakes`。环境变量的名字里不方便放冒号，换成两个下划线：`Shop__MaxCakes`。

少打一个，写成 `Shop_MaxCakes`：

```text
总店，每天最多 20 个
```

没有报错。它读到了一个叫 `Shop_MaxCakes` 的东西，不知道是谁的，放在一边了。

### 这个数是谁说的

别猜。它自己说得出来：

```csharp
app.MapGet("/from", (IConfiguration settings) => ((IConfigurationRoot)settings).GetDebugView());
```

打开，往下找 `Shop`：

```text
Shop:
  MaxCakes=8 (EnvironmentVariablesConfigurationProvider)
  Name=总店 (JsonConfigurationProvider for 'appsettings.json' (Optional))
```

每一条后面的括号里，写着是哪一层说的。这一页连钥匙都会打出来，只在自己电脑上看，看完就删掉。

### 照着一张单子领，少了就不开门

代码里到处写 `settings["Shop:MaxCakes"]`，有两个毛病。名字打错了，拿到一个空，不说话。拿到的都是字，要自己换成数。

写一张单子，让它照着填：

```csharp
builder.Services.AddOptions<ShopOptions>()
    .BindConfiguration("Shop")
    .ValidateDataAnnotations()
    .ValidateOnStart();

class ShopOptions
{
    [Required] public string Name { get; set; } = "";
    [Range(1, 100)] public int MaxCakes { get; set; }
    [Required] public string PrinterKey { get; set; } = "";
}
```

要用的人，括号里写 `IOptions<ShopOptions> options`，里面的东西在 `options.Value`。

最要紧的是最后那句 `ValidateOnStart()`。少了它，单子填得不对，要等到头一个人来用才知道，那可能是星期六晚上。有了它，门根本开不了，当场说少的是哪一样：

```text
DataAnnotation validation failed for 'ShopOptions' members:
'PrinterKey' with the error: 'The PrinterKey field is required.'.
```

要是换版的时候，新的站稳了才撤旧的（ECS 平常就是这样），那么新的一版开不起来，旧的那版还在接客，这是最好的一种坏法。

### 钥匙不贴在门上

前两层的文件跟着代码走，进了 Git，谁都看得见。钥匙、密码、数据库的地址，不写在那里。

自己电脑上，放抽屉里：

```bash
dotnet user-secrets init
dotnet user-secrets set Shop:PrinterKey 你的钥匙
```

它存在你的用户目录里，在项目外面，不会跟着进 Git。它没有加密，只是不在门上，所以也只放练习和开发用的。

到了服务器上，走第四层。平台替你把钥匙从保险柜里拿出来，变成环境变量，程序一个字不用改：

| | 放平常的数 | 放钥匙 |
|---|---|---|
| AWS，容器跑在 ECS 上 | 任务定义里的 `environment`，或者 Parameter Store | Secrets Manager，在任务定义的 `secrets` 里指过去 |
| Azure，跑在 App Service 上 | 门户里的“环境变量” | Key Vault，用一行引用指过去 |

Azure 那一列，认得就行。很多 .NET 的团队在用，人家说“去 Key Vault 里看一眼”，你知道他说的是保险柜。

过完年，老板娘把两张纸条都撕了。下面那块牌子上，九点的“九”字，让胶带粘掉了一半。

## 主题 · 配置：一张盖着一张

### 开始前问

1. 有没有改过一个设定，结果没有生效，后来发现别的地方还写着一份？
2. 密码写进过代码里吗？不用说是哪个。

### 起始代码

`dotnet --version` 要 10 以上。到平时放练习的地方：

```bash
dotnet new web -n CakeShop
cd CakeShop
```

已经有 `CakeShop` 的，换个名字。三个文件整个换掉。

`appsettings.json`：

```json
{
  "Shop": {
    "Name": "总店",
    "MaxCakes": 20
  }
}
```

`appsettings.Development.json`：

```json
{
  "Shop": {
    "MaxCakes": 3
  }
}
```

`Program.cs`：

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/shop", (IConfiguration settings) =>
    $"{settings["Shop:Name"]}，每天最多 {settings["Shop:MaxCakes"]} 个\n");

app.MapPost("/print", (IConfiguration settings) =>
    $"打印机收到一把 {settings["Shop:PrinterKey"]!.Length} 位的钥匙\n");

app.Run();
```

平常这样开，是开发环境：

```bash
dotnet run -- --urls http://127.0.0.1:5092
```

要装成服务器上的样子，这样开：

```bash
dotnet run --no-launch-profile -- --urls http://127.0.0.1:5092 --environment Production
```

另开一个终端来问：

```bash
curl http://127.0.0.1:5092/shop
curl -i -X POST http://127.0.0.1:5092/print
```

老板娘的话：

```text
我在服务器上设了 Shop_MaxCakes=8，这两天烤箱坏了一个，只接八个。
今天早上一看，已经接了十五个。
还有，小票一张也没有打出来，到中午才有人告诉我。
```

### 跳过小题

1. （第 1 步）两个文件里都写了 `MaxCakes`，开发的时候听谁的？`Name` 呢？
2. （第 2 步）环境变量里，冒号换成什么？
3. （第 4 步）`ValidateOnStart()` 去掉，毛病会在什么时候冒出来？

### 学完能做到

- 一个数不对，两分钟里查得出是哪一层说的。
- 少了要紧的设定，程序一开始就不肯开，说得出少什么。
- 钥匙不进 Git，也说得出到了 AWS 上它从哪里来。

### 不讲

设定改了不重开就生效（`IOptionsMonitor`）、功能开关、AWS 和 Azure 上真的去建。建钥匙的那一步，在 AWS 那组“放密钥的地方”里。

### 依据

[微软：ASP.NET Core 的配置](https://learn.microsoft.com/zh-cn/aspnet/core/fundamentals/configuration/)、[微软：照单子领设定](https://learn.microsoft.com/zh-cn/dotnet/core/extensions/options)、[微软：开发时放钥匙](https://learn.microsoft.com/zh-cn/aspnet/core/security/app-secrets)、[AWS：把 Secrets Manager 里的东西交给 ECS 的容器](https://docs.aws.amazon.com/zh_cn/AmazonECS/latest/developerguide/specifying-sensitive-data.html)、[微软：App Service 里引用 Key Vault](https://learn.microsoft.com/zh-cn/azure/app-service/app-service-key-vault-references)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先猜再跑：两种开法，各说每天最多几个 | 开发是 3，像服务器那样开是 20；说得出为什么 |
| 2 | 照老板娘说的设一次，看它不听；用 `/from` 找出那个数是谁说的，再设对 | 像服务器那样开，说 8 个；说得出少了什么 |
| 3 | 把到处写字的地方，换成照单子领 | `/shop` 的回答不变，代码里没有 `"Shop:MaxCakes"` 了 |
| 4 | 没有钥匙，就不开门 | 开的时候停下来，说的是 `PrinterKey` |
| 5 | 把练习用的钥匙放进抽屉，再看两种开法 | 开发开得起来；像服务器那样开，还是说没有钥匙；`git status` 里看不见它 |
| 6 | 写一张给老板娘的回话，和一张给同事的“钥匙放哪里” | 第二张有三行：自己电脑、AWS、认得 Azure 叫什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先猜，写下来。
- 提示：① 两个文件哪个贴在上面？ ② `Development` 这个名字是谁给的？看 `Properties/launchSettings.json`。 ③ 第二种开法不看那个文件。
- 过关前问：把第二个文件里的 3 删掉，开发的时候是几？
- 参考答案：20，露出下面那层。

**第 2 步**
- 照她设的试，macOS 和 Linux：

```bash
Shop_MaxCakes=8 dotnet run --no-launch-profile -- --urls http://127.0.0.1:5092 --environment Production
```

- Windows 的 PowerShell 先写 `$env:Shop_MaxCakes = "8"`，再开；做完 `Remove-Item Env:Shop_MaxCakes`。
- 还是 20。请他加上讲解里 `/from` 那一条，用 `curl -s http://127.0.0.1:5092/from` 找 `Shop`。`Shop_MaxCakes=8` 也在里面，孤零零一条。
- 提示：① `MaxCakes` 后面括号里写着谁？ ② 代码里用冒号的地方，环境变量里用什么？ ③ 数一数下划线。
- 改成 `Shop__MaxCakes=8`，是 8。
- 做完把 `/from` 删掉。必讲为什么：它连钥匙都打出来。
- 过关前问：直接去服务器上改 `appsettings.json` 不是更快？
- 参考答案：下次上新的一版，文件整个换掉，改的就没了，也没有人知道改过。

**第 3 步**
- 提示：① 单子上有哪几样，各是什么类型？先只写 `Name` 和 `MaxCakes`。 ② 在 `Build()` 前面登记。 ③ 接口的括号里换成 `IOptions<ShopOptions> options`，文件头上加 `using Microsoft.Extensions.Options;`。
- 过关前问：单子上的名字写成了 `MaxCake`，少一个 s，会怎样？
- 参考答案：对不上，留着 0，不报错。下一步的 `[Range(1, 100)]` 就是来接住它的。

**第 4 步**
- 先请他打一次 `/print`，看现在：500，`NullReferenceException`。这就是没有人告诉老板娘的那一种。
- 单子上加 `PrinterKey`，三样都写上规矩，文件头上加 `using System.ComponentModel.DataAnnotations;`，登记那里接上 `.ValidateDataAnnotations()` 和 `.ValidateOnStart()`。
- `/print` 也换成照单子领，`options.Value.PrinterKey.Length`。
- 有意先不写 `.ValidateOnStart()` 开一次：门开了，问 `/shop` 才出错。再加上。
- 过关前问：店开不了门，不是更糟吗？
- 参考答案：换版的时候新的站稳了才撤旧的，新的没起来，客人看不出来。开了门才坏，坏的是客人手上那一次。

**第 5 步**
- 敲那两句 `user-secrets`，钥匙写一个练习用的，比如 `practice-only`，不用真的。
- 像服务器那样开，还是说没有钥匙：抽屉只在 `Development` 时才打开。用环境变量给一次，`Shop__PrinterKey=practice-only`，就开了。
- 没有 Git 的文件夹，不用为了这一步去建，看一眼 `.csproj` 里多的那行编号，说得出它只是抽屉的号码，不是钥匙。
- 过关前问：真的生产钥匙，能不能也放进这个抽屉？
- 参考答案：不放。抽屉没有锁，谁能用你的电脑，谁就能看。

**第 6 步**
- 给老板娘的参考：“名字里要两个下划线，少了一个，它没有认出来，所以还照二十个接。现在改好了。打小票的钥匙没有放上去，以后没有钥匙，新的一版就不会上线，不会等到中午。”
- 第二张，请他自己写，你只补漏的。AWS 那行要说得出“程序看见的是一个环境变量”。

### 跳过小题的答案（只给 AI 看）

1. `MaxCakes` 听 `appsettings.Development.json`；`Name` 它没有写，还是总店。
2. 两个下划线。
3. 第一次有人要用那张单子的时候。

### 常见错误（只给 AI 看）

- 改了 `appsettings.json`，开发时没有变：上面那层盖着。
- 以为 `--environment Production` 前面不用空出 `--`：中间那个 `--` 前面是给 `dotnet run` 的，后面才是给程序的。
- 一个数组，想在上面那层写短一点：数组也是一格一格盖的，第三格还会露出来。
- 把钥匙打进日志，说是为了看它对不对。看长度就够了。
- 钥匙已经进过 Git：删掉那一行没有用，历史里还有。去发钥匙的地方把旧的作废，换一把。

### 讲清楚

1. 新同事说：“我把 `appsettings.json` 里改成 8 了，测试环境还是 20。”你请他先看哪一页？
2. 英文试一句：Where do you keep the connection string in production?

答案要点（只给 AI 看）：

1. 先别改第二遍，去看这个数是哪一层说的。多半是环境变量盖着，或者新的一版没有上去。
2. Not in appsettings.json. On AWS it's in Secrets Manager, and ECS passes it to the container as an environment variable, so the code just reads configuration.

### 下一个主题

门开了，客人也来了。下一个，出了错的时候，怎么让后来的人找得到是哪里。
