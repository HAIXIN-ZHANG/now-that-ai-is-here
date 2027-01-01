---
name: 报错和日志：别缠胶布
line: 上一位师傅修过的地方，缠着厚厚一圈胶布，水从别处流出来。
need: 做过“第一个接口”和“依赖注入”
time: 约 65 分钟
out: 客人截一张图来，你一分钟里找得到是哪一行代码
checked: 2027-01-01
---
## 讲解

厨房的地上总有一小摊水。

师傅来了，蹲下去一看，水管上缠着厚厚一圈胶布。上一位师傅缠的。水从胶布的两头慢慢渗出来，到底是哪里裂的，看不见了。

他叹口气，先拆胶布，拆了二十分钟。

### 一段报错，从上往下读三行

.NET 的报错很长，叫堆栈（stack trace）。大部分不用看。

```text
System.NullReferenceException: Object reference not set to an instance of an object.
   at Lockers.DoorOf(Int32 id) in /app/Program.cs:line 17
   at Desk.Collect(Int32 id) in /app/Program.cs:line 25
   at Program.<>c.<<Main>$>b__0_0(Int32 id, Desk desk) in /app/Program.cs:line 6
   at lambda_method1(Closure, Object, HttpContext)
   at Microsoft.AspNetCore.HostFiltering.HostFilteringMiddleware.Invoke(HttpContext context)
```

头一行，出了什么事。第二行，在哪里出的事，它总是最里面的那一层。往下，是谁叫的它，又是谁叫的那个谁。

后面 `Microsoft` 开头的，是 .NET 自己。找第一行你认得的文件名，从那里开始看。

### 胶布长这样

```csharp
try
{
    return $"{lockers.DoorOf(id)} 号柜门开了";
}
catch (Exception problem)
{
    logger.LogError($"取件失败 {id}");
    throw problem;
}
```

写的人是好心，想留一句话。结果报错变成了这样：

```text
System.NullReferenceException: Object reference not set to an instance of an object.
   at Desk.Collect(Int32 id) in /app/Program.cs:line 32
```

`Lockers` 那一行不见了。`throw problem` 是从这里重新扔一次，最早出事的那一行，就让它盖住了。

编译其实提醒过，一行黄字，`CA2200`，说你这样会改掉堆栈。

写成 `throw;`，后面什么也不跟，原来的那几行就都留着。

更好的问题是，为什么要在这里接住？接住了，又没有办法，只是喊一声再扔出去，那就别接。让它一路冒到门口，门口有一个人统一记。

### 门口那个人

```csharp
builder.Services.AddProblemDetails();
```

```csharp
app.UseExceptionHandler();
```

从此没有人接的错，都到这里。它做两件事：把整段报错记进日志；给客人一个干净的回答，不把代码的样子露出去：

```text
{"title":"An error occurred while processing your request.","status":500,
 "traceId":"00-903f012818df66700c1ad38bd5a8ba2b-a6cd06149beac3e8-00"}
```

`traceId` 中间那一长串，是这一次来访的编号。同一个编号，.NET 也给这一次的每一行日志带着，只是平常不打印出来，要打开一个叫 `IncludeScopes` 的开关，第 5 步会开。开了以后，客人截个图来，你拿编号去搜，就是那一次。

### 有的不算出错

来取一个没有的包裹，不是程序坏了，是没有这个包裹。回 404，说清楚，不用记成红的。

红的留给“不应该发生的”。日志里一天一千行红字，真着火的那一行，没有人会看见。

| 哪一种 | 记成 |
|---|---|
| 平常的事，包裹取走了 | `LogInformation` |
| 有点怪，可是还能往下走 | `LogWarning` |
| 这一次办不成了，得有人看 | `LogError` |

### 写日志，把数放在格子里

这两句打出来一模一样：

```csharp
logger.LogInformation($"有人来取 {id}");
logger.LogInformation("有人来取 {ParcelId}", id);
```

第一句，写完就是一行字。第二句，除了那行字，`ParcelId` 是 102 这件事，单独记了一格。

换成 JSON 的样子打出来，看得清楚：

```text
{"LogLevel":"Information","Category":"Desk","Message":"有人来取 102",
 "State":{"ParcelId":102,"{OriginalFormat}":"有人来取 {ParcelId}"}}
```

有了那一格，到了 CloudWatch 这种地方，就能问：`ParcelId` 是 102 的，全都拿来。第一句只能去搜“102”，搜出来的还有 1024 号和一个电话号码。

所以前面别加 `$`。名字起得稳一点，整个项目都叫 `ParcelId`，别这里叫 `id`，那里叫 `parcel`。

电话、地址、密码，不写进去。日志很多人都看得见，留得也久。

师傅把胶布全拆了，裂的地方只有指甲盖那么长。他焊好，擦干，把那团胶布放在水槽边上，说，这个你留着做个纪念。

## 主题 · 报错和日志：别缠胶布

### 开始前问

1. 看到一长段报错，你先看第一行，还是最后一行？
2. 有没有写过 `catch`，里面只有一句打印？

### 起始代码

`dotnet --version` 要 10 以上。到平时放练习的地方：

```bash
dotnet new web -n Lockers
cd Lockers
```

已经有 `Lockers` 的，换个名字。`Program.cs` 整个换成这份，行数要对得上，别自己加空行：

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Lockers>();
builder.Services.AddScoped<Desk>();
var app = builder.Build();

app.MapPost("/parcels/{id:int}/collect", (int id, Desk desk) => desk.Collect(id));

app.Run();

class Lockers
{
    private readonly Dictionary<int, string?> parcels = new() { [101] = "a3", [102] = null, [103] = "c1" };

    public string DoorOf(int id)
    {
        var door = parcels[id];
        return door.ToUpperInvariant();
    }
}

class Desk(Lockers lockers, ILogger<Desk> logger)
{
    public string Collect(int id)
    {
        try
        {
            return $"{lockers.DoorOf(id)} 号柜门开了\n";
        }
        catch (Exception problem)
        {
            logger.LogError($"取件失败 {id}");
            throw problem;
        }
    }
}
```

像服务器那样开，日志才像真的。这个终端留着，等会儿就看它：

```bash
dotnet run --no-launch-profile -- --urls http://127.0.0.1:5100 --environment Production
```

另开一个终端来取件：

```bash
curl -i -X POST http://127.0.0.1:5100/parcels/101/collect
curl -i -X POST http://127.0.0.1:5100/parcels/102/collect
curl -i -X POST http://127.0.0.1:5100/parcels/999/collect
```

前台的话：

```text
有人来取 102，网页上什么也没有，就一片白。
102 号今天早上到的，还没有放进柜子。
还有人老是输错单号，输错了也是一片白。
```

### 跳过小题

1. （第 1 步）堆栈里第二行和倒数第二行，哪个是最先出事的？
2. （第 2 步）`throw;` 和 `throw problem;` 差在哪？
3. （第 5 步）写日志的时候，前面为什么不加 `$`？

### 学完能做到

- 一段很长的堆栈，半分钟里指得出该打开哪个文件、哪一行。
- 分得出“程序坏了”和“没有这个东西”，各回各的状态码。
- 拿着客人截图上的编号，找到那一次的日志。

### 不讲

把日志送到 CloudWatch、Application Insights 或者别的地方，OpenTelemetry 怎么接，日志该留多久。看一个上了线的系统，另有一组清单。

### 依据

[微软：ASP.NET Core 里处理错误](https://learn.microsoft.com/zh-cn/aspnet/core/fundamentals/error-handling)、[微软：CA2200，重新扔的时候别改堆栈](https://learn.microsoft.com/zh-cn/dotnet/fundamentals/code-analysis/quality-rules/ca2200)、[微软：.NET 的日志](https://learn.microsoft.com/zh-cn/dotnet/core/extensions/logging/overview)、[微软：日志打成 JSON](https://learn.microsoft.com/zh-cn/dotnet/core/extensions/logging/console-log-formatter)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 三句都取一次，读 102 那一次的报错，说它指着哪一行 | 说得出它指的是第 32 行，而第 32 行没有错 |
| 2 | 拆胶布，让报错指到真的那一行 | 看到 `Lockers.DoorOf` 和第 17 行 |
| 3 | 在门口放一个人，客人那边不再是一片白 | 102 回 500，里面有 `traceId`；日志里有整段报错 |
| 4 | 三种情形各说各的：取走了、没有这个单号、到了还没放进柜子 | 101 是 200，999 是 404，102 是 409，后两种日志里没有红字 |
| 5 | 日志换成 JSON，把单号放进格子里 | 找得到 `"ParcelId":102` |
| 6 | 让 103 号故意坏一次，只看客人截图上的编号，找到那一行代码 | 从编号到文件和行数，一分钟以内 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 编译的时候有两行黄字，`CS8602` 和 `CA2200`。先不说，等第 2 步再回头看。
- 提示：① 头一行说什么？ ② 第一个带 `Program.cs` 的是哪一行？ ③ 打开第 32 行，它能自己变空吗？
- 999 那一次是 `KeyNotFoundException`，也指着第 32 行。
- 过关前问：两次都说第 32 行，是不是同一个毛病？
- 参考答案：不是。两件事，都从同一个地方重新扔出来，看着就一样了。

**第 2 步**
- 先改成 `throw;`，再跑。报错里多了 `Lockers.DoorOf` 那一行。编译会换一行黄字，说 `problem` 没有用上，不用管它，下一句就整段拿掉了。
- 再问他：这个 `try` 留着，是为了什么？它没有办法，只是喊了一声。整段拿掉，报错一样清楚，只记一遍。请他选，说理由。建议拿掉。
- 拿掉以后，`Collect` 里只剩一行 `return`。`logger` 暂时没有人用，也有一行黄字，留着，第 4 步要用。
- 过关前问：什么时候该接住？
- 参考答案：接住了真有办法。比如问别人家的接口没有回，换一个旧的价钱先用着；或者要补一句它不知道的，那就包一层：`throw new InvalidOperationException($"取 {id} 号的时候", problem);`，原来的放在里面，不丢。

**第 3 步**
- 加讲解里那两句，`AddProblemDetails()` 在 `Build()` 前面，`UseExceptionHandler()` 在后面。
- 过关前问：为什么不把整段报错给客人看，他截图来不是更清楚？
- 参考答案：那里面有文件在哪、用了什么包、有时还有数据。给编号就够了，自己去日志里看。

**第 4 步**
- 提示：① 没有这个单号，在哪里先问一声？`TryGetValue`。 ② 有单号，柜子是空的，这算谁的错？ ③ `Collect` 要交回“怎么答”，不只是一句话。
- 参考：

```csharp
app.MapPost("/parcels/{id:int}/collect", (int id, Desk desk) => desk.Collect(id));

class Lockers
{
    private readonly Dictionary<int, string?> parcels = new() { [101] = "a3", [102] = null, [103] = "c1" };

    public bool TryFind(int id, out string? door) => parcels.TryGetValue(id, out door);
}

class Desk(Lockers lockers, ILogger<Desk> logger)
{
    public IResult Collect(int id)
    {
        logger.LogInformation("来取包裹 {ParcelId}", id);
        if (!lockers.TryFind(id, out var door))
        {
            return Results.Problem("没有这个单号，看看有没有输错", statusCode: 404);
        }
        if (door is null)
        {
            return Results.Problem("包裹到了，还没有放进柜子，晚点再来", statusCode: 409);
        }
        return Results.Text($"{door.ToUpperInvariant()} 号柜门开了\n");
    }
}
```

- 这么改完，`CS8602` 那行黄字也没有了。它一开始就说对了。
- 过关前问：输错单号，要不要记一行日志？
- 参考答案：可以记，记成 `Information`，不记成红的。一天一千个人输错，也不用叫醒谁。

**第 5 步**
- 准备那一段加两句：

```csharp
builder.Logging.ClearProviders();
builder.Logging.AddJsonConsole(options => options.IncludeScopes = true);
```

- 中文在 JSON 里会变成 `\u6765` 这种，不是坏了，读它的程序会换回来。
- 有意让他先写一次带 `$` 的，看 `State` 里没有 `ParcelId`；编译也会提醒，叫 `CA2254`，默认不一定显示。再换过来。
- 过关前问：为什么要 `IncludeScopes`？
- 参考答案：没有它，编号那一串就不在这一行里，截图上的号码对不上。

**第 6 步**
- 请他在 `Collect` 最前面加一行 `if (id == 103) throw new InvalidOperationException("柜门卡住了");`，再去取 103。
- 你扮客人，只给他 `traceId` 里两个短横中间那一长串。他到另一个终端里找，别往上翻着看。可以把日志写进文件再搜：开的时候后面接 `> log.txt`，搜用 `grep`，Windows 用 `Select-String`。
- 找到的那一行里，`Exception` 那格写着 `Program.cs:line` 几。
- 做完把那一行故意坏的拿掉。
- 过关前问：编号是谁给的？前面还有一个网站来叫你的接口，两边的编号一样吗？
- 参考答案：.NET 开头就给了。前面那家要是照规矩（`traceparent` 请求头）把编号带过来，就一样，从头到尾一串号。

### 跳过小题的答案（只给 AI 看）

1. 第二行。最里面的在最上面。
2. `throw;` 留着原来的那几行，`throw problem;` 从这里重新数。
3. 加了就只剩一行字，单号没有单独一格，以后没有办法按单号找。

### 常见错误（只给 AI 看）

- 行数对不上：多贴了空行，或者换了 Release。照自己打出来的那个数走。
- `catch { }` 里什么也不写。红字没有了，毛病还在，这是缠得最厚的一种。
- 每一层都接住、记一遍、再扔：一个毛病，日志里五段红字。
- 看到 500 就去改前端。先看 `traceId`。

### 讲清楚

1. 审代码看见 `catch (Exception ex) { _logger.LogError(ex.Message); throw ex; }`，说得出两处不好吗？
2. 英文试一句：Could you send me the trace ID from the error page? I'll look it up.

答案要点（只给 AI 看）：

1. `throw ex` 盖住了最早出事的那一行；日志里只有一句话，没有整段报错，也没有是哪一单。换成 `_logger.LogError(ex, "… {ParcelId}", id); throw;`，或者干脆不接。
2. 对方把编号给你了，接一句：Thanks, found it. It's on our side, and I'll let you know when it's fixed.

### 下一个主题

有的活不能让客人站着等。下一个，先说一声收到，再慢慢做。
