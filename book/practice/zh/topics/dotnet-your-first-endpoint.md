---
name: 第一个接口：进来的、出去的，都先说好
line: 一条皮划艇，报名表上写着要坐五十个人。
need: 做过“C#：会别的语言，先看这几处”；知道 GET、POST 和状态码，写过别的语言的接口更好
time: 约 75 分钟
out: 一个租船的接口，乱填的收不进来，电话漏不出去
checked: 2027-01-01
---
## 讲解

海边有间租皮划艇的小屋，开一扇窗。窗口放着一叠表：几号船，谁，电话，几个人。

头一个月，看店的小伙子只管收表、给桨。有人写了五十个人，他也盖了章。有人来问七号船在谁手里，他把整张表转过来给人看，电话也在上面。

老板来了一趟，在窗口贴了两张纸。

### 一扇窗，几行字

.NET 里开一扇窗，最短是这样：

```csharp
var builder = WebApplication.CreateBuilder(args);  // 开门前的准备
var app = builder.Build();

app.MapGet("/hello/{name}", (string name) => $"{name}，早上好");

app.Run();
```

`MapGet` 前半截是地址，后半截是有人来问时要跑的那个函数。地址里的 `{name}` 和函数的 `name` 对上了，就递进来。写成 `{boat:int}`，不是整数的，这扇窗当作没听见，回 404。

`builder` 那一段是开门前的准备，`app` 那一段是开了门以后怎么接客。中间那句 `Build()` 一过，准备就停了，再想添东西已经晚了。

这种写法叫 Minimal API。

### 收表的，和给人看的，两张纸

小屋里存的那张，什么都有。客人填的，不用填编号。给别人看的，不能有电话。本来就是三张纸：

```csharp
record Rental(int Id, int Boat, string Who, string Phone, int People);  // 小屋自己留着

public record NewRental(  // 客人填的
    [Range(1, 12)] int Boat,
    [Required, StringLength(20)] string Who,
    [Required] string Phone,
    [Range(1, 2)] int People);

public record RentalView(int Boat, string Who, int People);  // 给别人看的
```

`NewRental` 是老板贴的第一张纸：十二条船，一条最多两个人，名字和电话都要填。光写上没有用，还得有个人照着看，在准备那一段说一句：

```csharp
builder.Services.AddValidation();
```

从此乱填的，在窗口就退回去，你的函数连见都没见着：

```text
{"title":"One or more validation errors occurred.",
 "errors":{"Boat":["The field Boat must be between 1 and 12."],
           "People":["The field People must be between 1 and 2."]}}
```

`RentalView` 是第二张纸，写着哪几样可以给人看。没写进去的，想漏也漏不出去。

### 少了一个词

上面三个 `record`，只有 `NewRental` 前面写着 `public`。

把它去掉试试。编译是绿的，开起来也好好的。送一张五十个人的表进去：

```text
{"boat":99,"who":"","people":50} [201]
```

收下了。

规矩一个字没少，看规矩的那位却不看了，也没有告诉你。这是 2027 年 1 月 1 日在 .NET 10 上试出来的。照规矩检查的那段，是编译的时候替你写好的，它只认得公开的类型。到了 .NET 11，不写 `public` 的也查了，只有 `private` 和 `file` 的还是看不见，编译时会有一行黄字 `ASP0034`。

所以新写一张表，送一份坏的进去，看它退不退。看它收下好的，说明不了什么。

### 该说哪个数

| 这时候 | 回什么 | C# 里写 |
|---|---|---|
| 有，给你 | 200 | `Results.Ok(…)` |
| 收下了，新的在这个地址 | 201 | `Results.Created("/rentals/7", …)` |
| 没有这一条 | 404 | `Results.NotFound()` |
| 填得都对，可是船已经出去了 | 409 | `Results.Problem("…", statusCode: 409)` |
| 填得不对 | 400 | 不用写，检查的那位替你回 |

没有这一条的时候，要是你只 `return` 一个空，.NET 会回 200，里面写着 `null`。对方的程序看见 200，就当有，往下一用，就摔了。

再添三句，出了错的回答都长成一个样，里面带一个编号，以后好查：

```csharp
builder.Services.AddProblemDetails();
```

```csharp
app.UseExceptionHandler();
app.UseStatusCodePages();
```

### 老一点的项目，长这样

你去上班，打开的多半是这一种，叫控制器（Controller）。只看样子，`rentals` 从哪里来先省掉了：

```csharp
[ApiController]
[Route("rentals")]
public class RentalsController : ControllerBase
{
    [HttpGet("{boat:int}")]
    public ActionResult<RentalView> Get(int boat)
    {
        var found = rentals.FirstOrDefault(rental => rental.Boat == boat);
        return found is null ? NotFound() : new RentalView(found.Boat, found.Who, found.People);
    }
}
```

还是那几样：地址在方括号里，地址里的数递进参数，有就给，没有就 404。窗还是那扇窗，只是几扇窗归在一个屋子里。有 `[ApiController]` 的，填得不对也会自己退 400。

新的写法更短，老的写法更多。两种都要看得懂，项目里用哪种，就跟着写哪种。

后来那扇窗前面排起了队。小伙子接过一张表，看了一眼，又推回去，说，十三号船还没造出来呢。

## 主题 · 第一个接口：进来的、出去的，都先说好

### 开始前问

1. 用别的语言写过接口吗？用的是 Express、FastAPI，还是别的？
2. “没有这一条”和“填得不对”，你会各回哪个状态码？

写过 FastAPI 的，检查和出门那张单子都见过，第 3、4 步可以快一点，时间留给第 4 步那个坑和第 6 步。

### 起始代码

敲 `dotnet --list-sdks`，里面要有一行 10 开头的。这篇照 .NET 10 写，所以建的时候说明白，电脑上还有更新的也不要紧。到平时放练习的地方：

```bash
dotnet new web -n Boats -f net10.0
cd Boats
```

已经有 `Boats` 的，换个名字。`Program.cs` 整个换成这份，是看店的人写的，能跑：

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// 先放在内存里，关了就没了
List<Rental> rentals = [new(1, 7, "小满", "0400 000 001", 2)];

app.MapGet("/rentals/{boat:int}", (int boat) => rentals.FirstOrDefault(rental => rental.Boat == boat));

app.MapPost("/rentals", (NewRental asked) =>
{
    var saved = new Rental(rentals.Count + 1, asked.Boat, asked.Who, asked.Phone, asked.People);
    rentals.Add(saved);
    return saved;
});

app.Run();

record Rental(int Id, int Boat, string Who, string Phone, int People);
record NewRental(int Boat, string Who, string Phone, int People);
```

开起来，这一个终端留着：

```bash
dotnet run -- --urls http://127.0.0.1:5080
```

另开一个终端来问。Windows 的 PowerShell 里，把 `curl` 写成 `curl.exe`，单引号里的双引号要是出错，就请 AI 换成 `Invoke-RestMethod` 的写法：

```bash
curl -i http://127.0.0.1:5080/rentals/7
curl -i http://127.0.0.1:5080/rentals/8
curl -i http://127.0.0.1:5080/rentals -H 'content-type: application/json' -d '{"boat":99,"who":"","phone":"1","people":50}'
```

老板的话：

```text
十二条船，编号 1 到 12，一条最多坐两个人。名字、电话都要有。
同一条船不能租给两个人。
电话只有店里的人能看，不要在网上露出来。
```

### 跳过小题

1. （第 2 步）没有找到，直接 `return` 一个空，对方收到的是几？
2. （第 4 步）`[Range(1, 2)]` 写上去了，还要做哪两件事，它才真的有人看？
3. （第 5 步）船号、名字、电话都填对了，可是船已经出去了，回 400 还是 409？

### 学完能做到

- 用 Minimal API 写一条 GET、一条 POST，状态码说的是实话。
- 收进来的、存着的、给出去的，分成三张表。
- 写完一条规矩，会送一份坏的去试它。
- 看得懂控制器的写法，说得出跟 Minimal API 哪一行对哪一行。

### 不讲

登录、数据库、接口说明书（OpenAPI）要另外装的包、版本号、文件上传。数据放在内存里，关掉就没了。

### 依据

[微软：Minimal API 一览](https://learn.microsoft.com/zh-cn/aspnet/core/fundamentals/minimal-apis)、[微软：Minimal API 里的检查](https://learn.microsoft.com/zh-cn/aspnet/core/fundamentals/validation)、[微软：怎么回答](https://learn.microsoft.com/zh-cn/aspnet/core/fundamentals/minimal-apis/responses)、[微软：用控制器写接口](https://learn.microsoft.com/zh-cn/aspnet/core/web-api/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开起来，三句都问一遍，照老板的话，写下有几处不对 | 至少四处：露了电话、没有的回 200、五十个人收了、同一条船租两次 |
| 2 | 没有这条船的时候，说实话 | `/rentals/8` 是 404；`/rentals/7` 还是 200 |
| 3 | 给别人看的，换成另一张纸 | 两条接口的回答里都没有电话，也没有编号 |
| 4 | 把老板的规矩写在收的那张表上，再送坏的去试 | 九十九号船、五十个人、没有名字，三样都退 400，写着是哪一格 |
| 5 | 船已经出去的，不再租；租成了，回 201 | 同一条船送两次，第一次 201，第二次 409 |
| 6 | 看讲解里那段控制器，跟自己的 `Program.cs` 一行一行对上 | 说得出地址、进来的、没有的、检查，各在哪一行 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他自己照着老板的三句话去对，找不全再提醒。
- 现在的回答：7 号船，整张都在，有电话；8 号船，`null`，200；九十九号，收了，200。
- 顺手再送两次一样的船号，看它收不收。
- 过关前问：`/rentals/abc` 为什么是 404，不是 400？
- 参考答案：地址里写了 `:int`，不是整数，就当这扇窗不存在。

**第 2 步**
- 提示：① 找到的先放在一个名字里。 ② 空的时候用哪一个 `Results`？ ③ `is { } found` 的意思是“不是空的话，叫它 found”。
- 参考：

```csharp
app.MapGet("/rentals/{boat:int}", (int boat) =>
    rentals.FirstOrDefault(rental => rental.Boat == boat) is { } found
        ? Results.Ok(found)
        : Results.NotFound());
```

- 改了代码要停下来（`Ctrl+C`）再开。嫌麻烦，用 `dotnet watch -- --urls http://127.0.0.1:5080`，它看见改动会自己重来。
- 过关前问：回 200 加一个 `null`，对方的程序会怎么摔？
- 参考答案：它先看状态码，200，就去拿里面的名字，没有，就停在那里，错还记在它那边。

**第 3 步**
- 提示：① 给别人看的有哪几样？ ② 新写一个 `record RentalView(int Boat, string Who, int People)`。 ③ POST 那条也要换，别漏。
- 必讲：页面上没有画出来，不算没有给。打开浏览器的 Network 就看得见。
- 过关前问：以后 `Rental` 多了一格“身份证号”，会不会漏出去？
- 参考答案：不会。给别人看的那张没有写，就出不去。

**第 4 步**
- 请他先只把 `[Range]`、`[Required]` 写上去，文件头上加 `using System.ComponentModel.DataAnnotations;`，别的都不做，送一份坏的。还是收下了。
- 再加 `builder.Services.AddValidation();`，要在 `Build()` 前面。再送坏的，还是收下了。这时候请他别急着找自己的错，回讲解里“少了一个词”那一段。
- 加上 `public`，再送，退 400。
- 必讲：三次编译都是绿的。检查有没有在看，只有送坏的才知道。
- 提示：① 规矩写了没有？ ② 有没有人照着看？ ③ 看的人看不看得见这张表？
- 再送一份 `"people":"两个"`。在自己电脑上（Development），回来的是一大段报错，或者 500；在正式环境是干净的 400。说一句就好，不用修。
- 过关前问：名字填了一个空格，过得去吗？
- 参考答案：过不去，`[Required]` 把空的和全是空格的都算没填。让他真的送一次。

**第 5 步**
- 提示：① 存以前先看一眼有没有。 ② 填得都对，是眼下办不成，回哪个数？ ③ 租成了，新的那条地址是什么？
- 参考：

```csharp
app.MapPost("/rentals", (NewRental asked) =>
{
    if (rentals.Any(rental => rental.Boat == asked.Boat))
    {
        return Results.Problem("这条船已经出海了", statusCode: 409);
    }
    var saved = new Rental(rentals.Count + 1, asked.Boat, asked.Who, asked.Phone, asked.People);
    rentals.Add(saved);
    return Results.Created($"/rentals/{saved.Boat}", new RentalView(saved.Boat, saved.Who, saved.People));
});
```

- 再加上讲解里那三句 `ProblemDetails`，看 404 和 409 的回答变成一个样子。
- 过关前问：两个人同一秒来租同一条船，这段守得住吗？
- 参考答案：守不住。看一眼和放进去，中间有一条缝，`List` 也不是给几个人同时用的。正式的要靠数据库守着。

**第 6 步**
- 请他自己连线，你只说对不对。检查那一行在控制器里没有写出来，是 `[ApiController]` 带来的，多半要提醒。
- 过关前问：组里都是控制器，你新加一条，用哪种写？
- 参考答案：跟着组里的写。换写法是另一件事，要大家商量。

### 跳过小题的答案（只给 AI 看）

1. 200，里面是 `null`。
2. `AddValidation()`；在 .NET 10 上，那张表还要是 `public`。然后送一份坏的。
3. 409。填得没错，改表也没用，是船不在。

### 常见错误（只给 AI 看）

- `address already in use`：上一次没有关。回到那个终端按 `Ctrl+C`，或者换一个端口。别去关不认识的程序。
- 415：忘了带 `content-type: application/json`。
- 回来的格子名字是小写开头，以为写错了：C# 里 `Boat`，JSON 里 `boat`，它替你换的。
- `AddValidation` 写在了 `Build()` 后面：报错说已经不能再添了。
- 把电话从 `Rental` 里删了。店里要用的，只是不给别人看。

### 讲清楚

1. 新同事说：“我写了 `[Range]` 啊，怎么还有五十个人的？”你请他先做哪件事？
2. 英文试一句：What status code would you return when the boat is already taken, and why not 400?

答案要点（只给 AI 看）：

1. 先送一份坏的，亲眼看它收不收。再看有没有 `AddValidation()`；项目是 .NET 10 的，再看那张表是不是 `public`。
2. 409. The request is fine, but it conflicts with what's already there. Changing the form won't help; picking another boat will.

### 下一个主题

窗口开好了。下一个，屋子里的东西该一人一份，还是大家共用。
