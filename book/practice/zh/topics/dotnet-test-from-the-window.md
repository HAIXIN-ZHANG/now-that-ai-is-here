---
name: 给接口写测试：站在窗口外面试
line: 墙上画着一条线，一米二。孩子踮着脚，站得笔直。
need: 做过“第一个接口”和“依赖注入”；手动用 curl 试过自己的接口
time: 约 60 分钟
out: 几条每次结果都一样的测试，和两个它们找出来的错
checked: 2027-01-01
---
## 讲解

摩天轮边上有块木牌，画着一条线：满一米二，可以自己坐。

每天早上开门前，老板要试一遍。他不拆开转盘看齿轮。他叫来隔壁卖爆米花的小孩，一米一九的，站过去。检票的说不行。再叫他哥哥，一米二整。检票的看了看线，说，上吧。

两个孩子，两句话，三分钟。规矩还在不在，就知道了。

### 在外面试，试到的最多

测试有好几种试法。把一个小函数单独拿出来，给它一个数，看它还你什么，这叫单元测试，又快又准，算价钱的那种函数很合适。

可是接口出的错，常常不在哪一个函数里。是地址写错一个字，是少登记了一样，是明明该说不行，却回了一个 200。一个一个函数地试，全是绿的。

所以还要有一种，站在客人站的地方试：送一个请求进去，看出来的是什么。

.NET 给你一样东西，把整个程序在内存里开起来，不占端口，不用另开终端：

```csharp
public class MenuTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task The_menu_is_there()
    {
        var answer = await factory.CreateClient().GetAsync("/menu");
        Assert.Equal(HttpStatusCode.OK, answer.StatusCode);
    }
}
```

`Program` 就是你那个程序。`CreateClient()` 给你一个客人，已经站在窗口前面了。路由、检查、依赖注入、JSON，都是真的走一遍。

`[Fact]` 是一件事。有好几个数要照同一个办法试，用 `[Theory]`，下面一行一个：

```csharp
[Theory]
[InlineData(119, false)]
[InlineData(120, true)]
```

### 线的两边，各站一个

挑哪些数来试？随便挑一个 165，绿的，可是什么也没说。没有人会在 165 那里写错。

错都在线上。“满一米二”，是 `>`，还是 `>=`？写的人和看的人，脑子里想的都是“高的能上”。差一个等号，只有一米二整的那个孩子知道。

所以，119、120、121。线的两边，和线上。

### 今天有没有风

有一种测试，早上是绿的，下午是红的，再跑一次又绿了。

摩天轮风大要停。检票的每放一个人，都先抬头看屋顶的风速计。那你让两个孩子去试的时候，结果就跟天气有关了。红了，是规矩坏了，还是起风了？没有人说得清。过两个礼拜，大家学会了：红了，再点一次。

风、时间、随机数、别人家的接口，这些在外面、不听你的东西，测试里要换成听你的。

依赖注入那篇留下的那个“I 开头的”，就用在这里。程序括号里要的是 `IClock`，平常递给它真的钟，测试里递一只停着的：

```csharp
factory.WithWebHostBuilder(host =>
    host.ConfigureTestServices(services =>
        services.AddSingleton<IClock>(new StoppedClock("09:00"))));
```

只换这一样。别的都用真的，越真越好。什么都换成假的，试来试去，试的是自己写的那些假东西。

数据库是中间的那一种。能用真的就用真的，开一个只给测试用的库，试完扔掉。拿另一种小数据库来顶，它跟正式的那个，脾气不一样。

### 先看它红一次

一条测试写好，跑一下，绿了。先别高兴。

它会不会红？把代码改坏一个地方，比如把 120 改成 20，再跑。还是绿的，那它就是个摆设。红了，改回来，这条才算数。

少写一个 `await`、`Assert` 写在了跑不到的地方，都是这样一直绿着的。

### 哪些不用写

框架自己的事不用试。JSON 转得对不对，别人试过了。

也不用数覆盖率到了几。先挑三种：规矩里有数字的，出过一次错的，错了会有人少收钱、多收钱、看到不该看的。

卖爆米花的小孩下个月就要过一米二了。老板在找下一个。

## 主题 · 给接口写测试：站在窗口外面试

### 开始前问

1. 改完代码以后，你平常怎么知道没有弄坏别的？
2. 有没有见过那种“红了就再跑一次”的测试？

### 起始代码

敲 `dotnet --list-sdks`，里面要有一行 10 开头的，还有更新的也不要紧。到平时放练习的地方，一个程序，一个测试，放在一起：

```bash
mkdir Wheel &&
cd Wheel &&
dotnet new sln -n Wheel &&
dotnet new web -n Wheel.Api -f net10.0 &&
dotnet new xunit -n Wheel.Tests -f net10.0 &&
dotnet sln add Wheel.Api Wheel.Tests &&
dotnet add Wheel.Tests reference Wheel.Api &&
dotnet add Wheel.Tests package Microsoft.AspNetCore.Mvc.Testing --version 10.0.16 &&
rm Wheel.Tests/UnitTest1.cs
```

说 `Wheel` 已经有了的，后面的都没有跑，换个名字再来。

`Wheel.Api/Program.cs` 整个换成：

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<IWind, RoofWind>();
var app = builder.Build();

app.MapPost("/rides", (Ride ride, IWind wind) =>
{
    if (wind.Now() > 15)
    {
        return Results.Ok(new { message = "风大，今天不转了" });
    }
    if (ride.Height > 120 || ride.WithAdult)
    {
        return Results.Created("/rides/1", new { cabin = 7, ride.Name });
    }
    return Results.BadRequest(new { message = "不到 120 厘米，要有大人陪" });
});

app.Run();

record Ride(string Name, int Height, bool WithAdult);

public interface IWind
{
    double Now();
}

// 真的那个要去问屋顶上的风速计，这里用一个乱跳的数代替
class RoofWind : IWind
{
    public double Now() => Random.Shared.Next(0, 30);
}
```

新建 `Wheel.Tests/RideTests.cs`，上一位同事留下的，就这一条：

```csharp
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

public class RideTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task A_tall_rider_gets_a_cabin()
    {
        var client = factory.CreateClient();
        var answer = await client.PostAsJsonAsync("/rides", new { name = "小满", height = 165, withAdult = false });
        Assert.Equal(HttpStatusCode.Created, answer.StatusCode);
    }
}
```

在 `Wheel` 里跑：

```bash
dotnet test
```

木牌上写的：

```text
满 120 厘米，可以自己坐。
不到 120 厘米，要有大人陪。
风速超过每秒 15 米，停。
```

检票口的话：

```text
有个孩子刚好一米二，手机上订不了，他爸爸跟我吵了一架。
前天起风，手机上还显示订好了，二十几个人来了又回去。
```

### 跳过小题

1. （第 1 步）同一份代码，测试有时候红有时候绿，先怀疑什么？
2. （第 3 步）要试“满 120”，挑哪三个数？
3. （第 5 步）一条新写的测试，第一次跑就是绿的，接着做什么？

### 学完能做到

- 不开端口，把整个接口叫起来，像客人一样去问。
- 把不听话的那一样换成假的，别的留着真的。
- 挑数挑在线上，写完先看它红一次。

### 不讲

在浏览器里点的测试（Playwright）、各种假对象的库（Moq、NSubstitute）、用容器开测试数据库、覆盖率怎么算、先写测试再写代码。

### 依据

[微软：ASP.NET Core 集成测试](https://learn.microsoft.com/zh-cn/aspnet/core/test/integration-tests)、[微软：用 xUnit 写测试](https://learn.microsoft.com/zh-cn/dotnet/core/testing/unit-testing-csharp-with-xunit)、[微软：.NET 里的测试](https://learn.microsoft.com/zh-cn/dotnet/core/testing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把这一条连着跑五六遍，记下红绿；说出为什么 | 找到是哪一行让它看天气 |
| 2 | 在测试里递一个自己定的风，再跑五六遍 | 每一遍都绿，`Program.cs` 没有动 |
| 3 | 照木牌，用 `[Theory]` 试四种人：119、120、121 自己来，95 有大人 | 只有 120 那条红；改一个符号，四条都绿 |
| 4 | 风大的那天，写一条你觉得该回的，先看它红，再改程序 | 不再是 200；说得出为什么手机上会显示订好了 |
| 5 | 把程序改坏两处，看有没有测试喊出来，再改回来 | 每一处都至少有一条红；有一处没人喊，就补一条 |
| 6 | 写给检票口和审代码的人 | 两件事各一句；说了哪里没有试 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 风大于 15 大约是一半的时候，所以五六遍里多半有红有绿。全是同一种颜色的，再跑几遍。
- 提示：① 代码变了吗？ ② 请求变了吗？ ③ 还有什么每次不一样？
- 报的是 `Expected: Created`、`Actual: OK`。记住这个 `OK`，第 4 步要用。
- 过关前问：那我把它改成“红了就再跑一次”，行不行？
- 参考答案：真的错了，也会被再跑一次盖过去。

**第 2 步**
- 提示：① 程序的括号里要的是 `IWind`，平常递给它的是谁？ ② 测试里怎么换一个人递？ ③ 在测试类里写一个只会回答一个数的。
- 参考：

```csharp
private Task<HttpResponseMessage> Ask(double wind, int height, bool withAdult = false)
{
    var client = factory
        .WithWebHostBuilder(host => host.ConfigureTestServices(services => services.AddSingleton<IWind>(new StillWind(wind))))
        .CreateClient();
    return client.PostAsJsonAsync("/rides", new { name = "小满", height, withAdult });
}

private class StillWind(double speed) : IWind
{
    public double Now() => speed;
}
```

- 原来那条改成 `var answer = await Ask(wind: 3, height: 165);`。
- 过关前问：为什么是写成 `IWind`，不是直接 `new` 一个风速计？
- 参考答案：有了这个名字，才能换人来递。

**第 3 步**
- 参考：

```csharp
[Theory]
[InlineData(119, false, HttpStatusCode.BadRequest)]
[InlineData(120, false, HttpStatusCode.Created)]
[InlineData(121, false, HttpStatusCode.Created)]
[InlineData(95, true, HttpStatusCode.Created)]
public async Task The_line_on_the_wall(int height, bool withAdult, HttpStatusCode expected)
{
    var answer = await Ask(wind: 3, height, withAdult);
    Assert.Equal(expected, answer.StatusCode);
}
```

- 红的只有 `height: 120`，期望 `Created`，来的是 `BadRequest`。就是跟检票口吵架的那位。
- 改 `>` 为 `>=`。要改的是程序，不是把测试里的期望改成 `BadRequest`。有人会这么做，问他木牌上写的是什么。

**第 4 步**
- 提示：① 手机那边怎么知道订成了没有？多半只看是不是 2 开头。 ② 那该回一个什么？
- 409（`Results.Conflict`）说得通：现在这个情形办不了。503 也有人用。由他挑，说得出理由就行。测试照他挑的写，风用 15.1。
- 先写测试，看见 `Expected: Conflict`、`Actual: OK`，再去改 `Results.Ok(new { message = "风大…` 那一句。
- 请他再补一条风刚好 15 的。木牌写的是“超过”，15 应该还转。
- 手机那边要跟着改吗？它看到不是 2 开头，应该不再说订好了，可是要去跟写手机的人说一声，不能猜。

**第 5 步**
- 两处可以这样挑：把 `|| ride.WithAdult` 去掉；把 15 改成 50。第一处 95 那条会红，第二处风大那条会红。
- 他自己想一处没有人喊的，比如 `cabin = 7` 改成 8，或者名字写反了。没有人喊。要不要补，由他说：客人会不会因为它走错车厢？
- 改坏的都要改回来，最后再跑一遍，全绿再停。

**第 6 步**
- 给检票口：“刚好一米二的，现在可以自己订了。风大停的时候，手机上不会再显示订好了。已经订了的人会不会收到通知，这次没有做。”
- 给审代码的：加了几条，改了哪两行，真的风速计没有试到，试的是假的风。

### 跳过小题的答案（只给 AI 看）

1. 有一样东西每次不一样，又不归测试管：时间、随机数、别人家的接口、上一条留下的数据。
2. 119、120、121。
3. 把代码改坏一下，看它会不会红。

### 常见错误（只给 AI 看）

- `'IWind' is inaccessible due to its protection level`：接口前面少了 `public`，测试在另一个项目里，看不见。
- 测试项目里找不到 ASP.NET 的东西：把 `Wheel.Tests.csproj` 第一行的 `Microsoft.NET.Sdk` 改成 `Microsoft.NET.Sdk.Web`。
- `Program` 找不到：测试项目没有引用那个程序，或者你在用旧一点的 .NET，要在 `Program.cs` 最后加一句 `public partial class Program;`。
- 一条测试靠上一条留下的东西，换个次序就红：每一条自己准备自己的。
- 为了变绿，去改期望的那个数。
- 把整段 JSON 拿来比，一个空格不一样就红：只比你在意的那一格。

### 讲清楚

1. 同事说：“这条老是红，再跑一次就好，别管它。”你怎么回？
2. 英文试一句：What do you test first on a new endpoint?

答案要点（只给 AI 看）：

1. 请他跟你一起看十分钟，它到底在看什么的脸色。查出来以前，先别让它混在别的里面，不然别的红了，也没有人信。
2. The rules with numbers in them, right at the boundary, and the cases where it should say no. I send a real request and check the status code first.

### 下一个主题

同一份程序，在你电脑上和在服务器上，读到的数不一样。下一个，看它到底听谁的。
