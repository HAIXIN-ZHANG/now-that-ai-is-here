---
name: 在别人的老项目里，接一张票
line: 图书馆星期天不开门。星期一早上，它收了我两天的钱。
need: 做过“打开一个 .NET 项目”和“第一个接口”；看得懂类和接口
time: 约 75 分钟
out: 一张改好的票：动了一处，别的一个数都没有变，还带着一个问回去的问题
checked: 2027-01-01
---
## 讲解

搬进一间住过很多人的屋子，厨房第三个抽屉里，总有一把钥匙。

不知道开哪里的。前门试过，不是。信箱，不是。楼下的储物间早就没有了。你拿在手里看了看，又放回去，推上抽屉。

你做得很对。

### 第一天看什么

老项目打开来，几十个文件夹，名字都认得，加在一起不认得。不用从头看，先看三样。

**它是哪一年的。** 随便打开一个 `.csproj`：

| 看到 | 说明什么 |
|---|---|
| `<TargetFramework>net10.0</TargetFramework>`，短短十几行 | 现在的 .NET，Mac 上也能开 |
| `net6.0`、`net7.0` 这样的 | 写法差不多，只是那一版已经没有人补了，升级是另一张票 |
| `<TargetFrameworkVersion>v4.8</TargetFrameworkVersion>`，旁边有 `packages.config`、`Web.config` | 老的 .NET Framework，只在 Windows 上，多半用 Visual Studio 开 |

第三种在大一点的公司还很多，活得好好的。别第一天就说要重写。

**它开不开得起来。** 照 README 走一遍，走不通的地方记下来，那就是你能帮的第一个忙。

**客人说的那件事，在哪一扇门里。** 从外面往里走，别从里面往外猜。

### 跟着一句话往里走

客人说“催还的信写错了书名”。信里有一句“您借的”，就拿这三个字去搜。网页上的字、网址里的一段、日志里的一行，都是门把手。

.NET 的老项目，里面多半是一层套一层：

```text
Controllers    门口，收请求，回一句话
Services       想事情的，规矩在这里
Repositories   去拿东西的，数据库在这后面
Models         东西长什么样
Helpers        不知道放哪里的，都放在这里
```

门口写的是 `ILetterService`，点进去只有一个空架子，方法都没有身体。别急，这是接口。在编辑器里右键，“转到实现”，就到了真的那个。或者去 `Program.cs`（更老的在 `Startup.cs`）里找，谁登记成了它。

一路走到底，拿张纸，记四五行：从哪里进，经过谁，在哪里算的。以后你会谢谢这张纸。

### 最像答案的那个地方

走到最里面，常常碰到一个小方法，名字正好就是你要改的那件事。改它一个字，票就完了。

先停一下，问一句，还有谁在用它。

编辑器里叫“查找所有引用”，没有编辑器就搜名字。两个人在用，那你改的就是两件事，其中有一件没有人请你改。

抽屉里那把钥匙就是这样。它也许什么都不开，也许开着一样你还没见过的东西。上面要是还贴着一张纸条，写着“别动”，没有写为什么，那多半是真的有人动过。

### 改前拍一张，改后拍一张

老项目常常没有测试。没有也有办法：先别改，把它现在怎么回答的，抄下来。

挑几种问法，对的错的都要，存成一个文件。改完，再问一遍，存成另一个。两个文件一比：

```bash
diff before.txt after.txt
```

该变的变了，不该变的一个字都没有变，你就睡得着。不懂里面的道理，也能这样保住它。

### 一张票只做一件事

路上会看见很多不顺眼的。名字起得怪，同一段抄了三遍，一行注释写着 2019 年。手很痒。

记下来，先不动。一张票里又修了毛病又搬了家，审的人分不出哪一行是为了什么，出了事，也没有办法只退那一样。

真要收拾，另开一张，写清楚为什么值得。

那把钥匙，后来我也没有扔。搬走的时候，抽屉里除了它，又多了一把我自己的。

## 主题 · 在别人的老项目里，接一张票

### 开始前问

1. 第一次打开一个别人写的大项目，你平常从哪里看起？
2. 有没有改好一个地方，结果坏了另一个？

### 起始代码

敲 `dotnet --list-sdks`，里面要有一行 10 开头的，还有更新的也不要紧。到平时放练习的地方：

```bash
dotnet new web -n Library -f net10.0 &&
cd Library &&
mkdir Controllers Services Repositories Models Helpers
```

说 `Library` 已经有了的，后面的都没有跑，换个名字再来。

下面六个文件就是那个老项目。文件不少，每个都很短，照着路径一个一个建。建的时候先别细看，后面要练的就是从外面找进去。

`Program.cs` 整个换成，这里登记了谁是谁：

```csharp
using Library.Repositories;
using Library.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddSingleton<ILoanRepository, LoanRepository>();
builder.Services.AddScoped<ILoanService, LoanService>();

var app = builder.Build();
app.MapControllers();
app.Run();
```

`Controllers/LoansController.cs`：

```csharp
using Library.Services;
using Microsoft.AspNetCore.Mvc;

namespace Library.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LoansController : ControllerBase
{
    private readonly ILoanService _loanService;

    public LoansController(ILoanService loanService)
    {
        _loanService = loanService;
    }

    [HttpPost("{id}/return")]
    public IActionResult Return(int id, [FromQuery] DateTime on)
    {
        var slip = _loanService.Return(id, on);
        return slip == null ? NotFound() : Ok(slip);
    }
}
```

`Services/LoanService.cs`：

```csharp
using Library.Helpers;
using Library.Models;
using Library.Repositories;

namespace Library.Services;

public interface ILoanService
{
    ReturnSlip? Return(int id, DateTime on);
}

public class LoanService : ILoanService
{
    private const decimal FeePerDay = 0.5m;
    private readonly ILoanRepository _repository;

    public LoanService(ILoanRepository repository)
    {
        _repository = repository;
    }

    public ReturnSlip? Return(int id, DateTime on)
    {
        var loan = _repository.Find(id);
        if (loan == null)
        {
            return null;
        }

        var late = DateHelper.DaysBetween(loan.DueOn, on);
        return new ReturnSlip
        {
            Title = loan.Title,
            DaysKept = DateHelper.DaysBetween(loan.BorrowedOn, on),
            DaysLate = late,
            Fee = late * FeePerDay
        };
    }
}
```

`Repositories/LoanRepository.cs`，真的项目里这后面是数据库，这里放两本：

```csharp
using Library.Models;

namespace Library.Repositories;

public interface ILoanRepository
{
    Loan? Find(int id);
}

public class LoanRepository : ILoanRepository
{
    private readonly List<Loan> _loans = new()
    {
        new Loan { Id = 1, Title = "养蜂手册", BorrowedOn = new(2027, 2, 27), DueOn = new(2027, 3, 13) },
        new Loan { Id = 2, Title = "面包为什么会塌", BorrowedOn = new(2027, 2, 24), DueOn = new(2027, 3, 10) },
    };

    public Loan? Find(int id)
    {
        return _loans.FirstOrDefault(l => l.Id == id);
    }
}
```

`Models/Loan.cs`，一本借出去的书，和还书时给的小票：

```csharp
namespace Library.Models;

public class Loan
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public DateTime BorrowedOn { get; set; }
    public DateTime DueOn { get; set; }
}

public class ReturnSlip
{
    public string Title { get; set; } = "";
    public int DaysKept { get; set; }
    public int DaysLate { get; set; }
    public decimal Fee { get; set; }
}
```

`Helpers/DateHelper.cs`：

```csharp
namespace Library.Helpers;

public static class DateHelper
{
    // 2019-04 别动这个，别的地方也在用
    public static int DaysBetween(DateTime from, DateTime to)
    {
        return Math.Max(0, (to.Date - from.Date).Days);
    }

    public static string ToShelfLabel(DateTime d)
    {
        return d.ToString("yyMM");
    }
}
```

开起来，这个终端留着：

```bash
dotnet run -- --urls http://127.0.0.1:5105
```

另开一个终端，也进到 `Library`，存一个会问六句话的小脚本：

```bash
cat > ask.sh <<'EOF'
for q in "1/return?on=2027-03-13" "1/return?on=2027-03-15" "1/return?on=2027-03-16" "1/return?on=2027-03-22" "2/return?on=2027-03-09" "2/return?on=2027-03-12"; do
  echo "$q"
  curl -s -X POST "http://127.0.0.1:5105/api/loans/$q"
  echo
done
EOF
sh ask.sh
```

那张票：

```text
标题：逾期多收一天
《养蜂手册》星期六（3 月 13 日）到期，读者星期一早上就来还了，
系统收了 1 块钱，算晚了两天。星期天我们不开门，他想还也还不了。
馆长说，星期天不算。
```

### 跳过小题

1. （第 2 步）门口那里写的是 `ILoanService`，真的代码在哪里找？
2. （第 3 步）`DaysBetween` 看起来正好要改，为什么先不改它？
3. （第 5 步）没有测试的老项目，怎么知道别的没有变？

### 学完能做到

- 从客人看到的一句话，走到算它的那一行，说得出经过了谁。
- 动手以前，知道还有谁在用这一段。
- 拿得出改前改后的对照，票里没有夹带别的。

### 不讲

把老的 .NET Framework 升上来、怎么给老代码补一整套测试、重新分层、节假日怎么算。

### 依据

[微软：用控制器写接口](https://learn.microsoft.com/zh-cn/aspnet/core/web-api/)、[微软：.NET Framework 入门](https://learn.microsoft.com/zh-cn/dotnet/framework/get-started/)、[微软：从 packages.config 搬到 PackageReference](https://learn.microsoft.com/zh-cn/nuget/consume-packages/migrate-packages-config-to-package-reference)、[微软：把老项目搬过来](https://learn.microsoft.com/zh-cn/dotnet/core/porting/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开起来，跑 `ask.sh`，存成 `before.txt`；找到票里说的那一行 | 看见养蜂手册星期一还，晚 2 天，1 块钱 |
| 2 | 从网址走到算天数的那一行，记四五行字 | 说得出经过哪四个文件，各管什么 |
| 3 | 找出 `DaysBetween` 有谁在用；试着改它，看哪些数跟着变，再改回去 | 说得出那张纸条“别动”是为了什么 |
| 4 | 动手以前，写出票里没有说清的事，挑一件去问 | 至少一件，写成一句能回“是”或“不是”的话 |
| 5 | 只在算逾期的地方改，跑一遍，和 `before.txt` 比 | 星期一还是 1 天、0.5；借了几天，一个都没变 |
| 6 | 写这次改动的说明，路上看见的另外记一张单子 | 说明里没有“顺便” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- `sh ask.sh > before.txt`，再打开看。六句里，`1/return?on=2027-03-15` 是票上的：`"daysKept":16,"daysLate":2,"fee":1.0`。
- 整个对照：3 月 13 日还，晚 0；15 日，晚 2；16 日，晚 3；22 日，晚 9、4.5 元；第二本 9 日还，晚 0；12 日还，晚 2。
- 过关前问：第二本晚两天，也收 1 块。这个要不要变？
- 参考答案：不要。10 日是星期三，中间没有星期天。

**第 2 步**
- 提示：① 网址里有 `loans`，哪个文件名里也有？ ② 门口把事情交给了谁？ ③ `ILoanService` 只有一行，真的那个类在哪里？
- 参考的纸：`LoansController.Return` 收 → `LoanService.Return` 算 → `LoanRepository.Find` 拿到这一本 → `DateHelper.DaysBetween` 数天数 → 乘 0.5。
- 过关前问：`LoanRepository` 真的项目里会换成什么？
- 参考答案：去问数据库的。这张票不用碰它。

**第 3 步**
- 搜：`grep -rn DaysBetween --include='*.cs' .`，用它的有两处，一处算晚几天，一处算借了几天。
- 让他真的改一次，把星期天跳过去，重开，跑 `sh ask.sh | diff before.txt -`。星期一那条对了，可是 `daysKept` 从 16 变成 13，六条全变了。
- 必讲：借了几天，馆里拿去做别的统计，少三天没有人会发现。纸条没有写为什么，现在他知道了。
- 改回去，再比一次，没有差别才往下走。

**第 4 步**
- 先让他自己想，想不出再给：
  - 到期那天就是星期天的，星期一来还，算不算晚？
  - 公共假期呢？
  - 已经多收的，要不要退？
- 最该问的是第一件。照现在要写的算法，星期天到期，星期一还，算晚 1 天。票里说“想还也还不了”，那照理不该算。这是馆长定的，不是他定的。
- 参考的一句：“到期日本身就是星期天，星期一还，按 0 天算，对吗？”回音没有来以前，先做票上写清楚的那一件，在说明里留着这一问。

**第 5 步**
- 提示：① 该知道星期天不开门的，是数日子的工具，还是图书馆？ ② 在 `LoanService` 里加一个自己的小方法。 ③ 从到期的第二天数到还的那天，是星期天的不数。
- 参考：

```csharp
// 星期天不开门，想还也还不了，不算晚
private static int OpenDaysLate(DateTime due, DateTime on)
{
    var days = DateHelper.DaysBetween(due, on);
    return Enumerable.Range(1, days).Count(n => due.Date.AddDays(n).DayOfWeek != DayOfWeek.Sunday);
}
```

- `var late = …` 那一行改成叫它。重开，`sh ask.sh > after.txt`，`diff before.txt after.txt`。
- 变了的三条：15 日 2 变 1，16 日 3 变 2，22 日 9 变 7（中间两个星期天）。借了几天都没变，第二本都没变。
- 星期天当天自己来还（投进还书箱）的呢？到期 13 日，14 日还，算 0 天。请他想想对不对，说得通就行。

**第 6 步**
- 参考：“逾期天数不再算星期天。只改了 `LoanService`，没有动 `DateHelper`，因为借阅天数也在用它。对照了六种还法，三种变了，都是中间隔着星期天的。没有处理公共假期，也没有退以前多收的。等馆长回一句：到期日就是星期天的怎么算。”
- 另一张单子：那行 2019 年的注释可以写清楚是谁在用；`ToShelfLabel` 好像没有人用；没有测试，今天这六句可以变成第一批。都不放进这次。

### 跳过小题的答案（只给 AI 看）

1. 转到实现，或者去 `Program.cs` 看谁登记成了它。是 `LoanService`。
2. 还有别人在用，改了它，借阅天数也变了。
3. 改前把它怎么回答的存下来，改后再问一遍，比一比。

### 常见错误（只给 AI 看）

- 改完没有重开，比出来没有差别，以为没改到。
- 请 AI “把这个项目看一遍再改”，改回来二十个文件：说清楚只许动哪一个，改完再跑一遍 `ask.sh`，跟 `before.txt` 比。
- 为了这张票，先把接口、仓储那几层都拆了，说是多余。也许是，可是不在这张票里。
- 给 `DaysBetween` 加一个 `bool skipSunday = false`：也能用，可是图书馆几点开门，跑进了数日子的工具里。下一位要加公共假期，它就会有五个开关。
- 时间带着钟点：星期一早上九点还，和星期六半夜比。这里先取了 `.Date`，自己写的时候别漏。

### 讲清楚

1. 你改了一行，审的人问“为什么不直接改 `DaysBetween`，那样更短”，你怎么回？
2. 英文试一句：How do you get started in a codebase you've never seen?

答案要点（只给 AI 看）：

1. 那样借阅天数也会变，把前后的对照给他看，六条全动了。
2. I pick one real request and follow it from the URL to the line that does the work. I write down the files it passes through, and I save the current output before I change anything.

### 下一个主题

老项目里的词都认得了。下一个，坐下来听：人家开口闭口都是 Azure，你怎么听得懂。
