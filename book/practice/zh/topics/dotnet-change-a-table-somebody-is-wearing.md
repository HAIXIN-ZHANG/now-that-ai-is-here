---
name: 改一张正在用的表
line: 裤子还穿在身上，裁缝跪下来，嘴里含着三根针。
need: 做过“EF Core：它替你跑了几趟”；看得懂 ALTER TABLE 是在做什么
time: 约 75 分钟
out: 三次改表，一行旧数据都没有丢；和一份给管数据库的人看的 SQL
checked: 2027-01-01
---
## 讲解

裁缝铺最怕的客人，是马上要走的那种。

裤子长了一寸，婚礼三点开始，人已经站在镜子前面了。没有时间脱。裁缝跪下来，先别一圈针，让他走两步，看着对，再缝。

脱下来改，想怎么剪都行。穿着改，剪刀要想好再下。

数据库的表，一直是穿着的。

### 一张一张的改衣单

类里加了一个属性，数据库不会自己多出一列。中间要有一张改衣单，EF Core 叫它迁移（migration）。

它记得上一次量的尺寸，拿来跟现在的类对一对，差在哪里，替你写成一个文件：

```bash
dotnet ef migrations add AddFabric
```

```csharp
migrationBuilder.AddColumn<string>(
    name: "Fabric",
    table: "Coats",
    type: "text",
    nullable: true);
```

`Up` 里写怎么改过去，`Down` 里写怎么改回来。到这里，数据库还没有动。再敲这句，才真的下剪刀：

```bash
dotnet ef database update
```

做过的，它记在数据库里一张叫 `__EFMigrationsHistory` 的表上。下次再来，只做没做过的。

这些文件跟着代码一起进 Git。同事拿到，敲一句 `update`，他的表就跟你的一样了。

### 它只看见尺寸，没看见人

单子是它写的，可它只对过两次尺寸。旧的有一列“腰围”，新的没有了，多了一列“臀围”。它想了想，写：把“腰围”改名叫“臀围”。

数字都还在，一个没丢，全错了。

它也会反过来猜。你真的只是换个叫法，它写成剪掉一列、另外加一列，里面的数就没了。

这一下不会报错，也没有黄字。它真的猜不出来，你是换了个叫法，还是不要那个、另外要这个。只有你知道。

所以改衣单写出来，要先看再做。看三样：

- 有没有 `Drop`：剪掉的，缝不回来。
- 有没有 `Rename`：是不是真的只换了个叫法。
- 有没有 `Alter`：旧的东西，放进新的格子里，放不放得下。

看着不对，还没 `update` 的，`dotnet ef migrations remove` 收回去，重新来。已经给别人用过的，别收，再写一张新的。

### 先放出来，再收进去

还有一件事，在自己电脑上永远碰不到。

换版的时候，有那么几分钟，新的程序和旧的程序一起在跑，用的是同一张表。你把一列改了名，新的认得，旧的那几个还在找原来的名字，当场就倒。

老裁缝的办法是分几次来：

1. 先加一列新的，可以空着。旧程序看不见它，没事。
2. 换上新程序，两边都写，慢慢把旧的搬过去。
3. 隔些日子，没有人再碰旧的那列了，再剪掉。

三次，比一次麻烦。可是哪一步错了，都退得回去。

自己一个人用的小东西，店可以关半个钟头的，一次改完就好。

### 不写数的那几格

旧的数据总有几格不听话。有一列本来写什么都行，写了二十年，现在想改成只放数字。里面多半有“见面谈”、“同上”、一个问号。

数据库很老实，不肯猜，一碰到就全停下，一格也没有改。

看得懂的，替它换好。看不懂的，空着，列一张单子去问人。最坏的是随手填个 0：空着的，以后有人会来问；写着 0 的，就没有人问了。

### 谁来下剪刀

自己电脑上，敲 `update` 就好。正式的那边，常见的是先变成一份 SQL，给人看过，再去跑：

```bash
dotnet ef migrations script --idempotent -o change.sql
```

`--idempotent` 的意思是，跑两遍也没关系，它每一段前面都先问，这张做过没有。

也有让程序开门的时候自己改的，写一句 `Database.MigrateAsync()`。省事，可是程序就得有改表的权限，改坏了，门也开不了。小项目可以，大一点的，问一下组里怎么做。

三点差五分，那条裤子改好了。走了两步，客人说，好像左边长一点。裁缝看了看，说，是您站歪了。

## 主题 · 改一张正在用的表

### 开始前问

1. 有没有改过一张已经有数据的表？改完以前的东西还在吗？
2. 你们组里（或者你自己）改表，是谁去跑那一句？

### 起始代码

敲 `dotnet --list-sdks`，里面要有一行 10 开头的，还有更新的也不要紧。

到平时放练习的地方：

```bash
dotnet new console -n Tailor -f net10.0
cd Tailor
dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL --version 10.0.4
dotnet add package Microsoft.EntityFrameworkCore.Design --version 10.0.16
dotnet new tool-manifest
dotnet tool install dotnet-ef --version 10.0.16
```

已经有 `Tailor` 的，换个名字。最后两句把 `dotnet ef` 装在这个文件夹里，不装到整台电脑上。

开一个只给这次练习用的 Postgres：

```bash
docker run -d --name tailor-db --cidfile db.cid -e POSTGRES_PASSWORD=practice -p 127.0.0.1:55435:5432 postgres:18-alpine
```

`db.cid` 里记着这个容器的编号，后面开和收都只认它。隔天回来，敲 `docker start "$(cat db.cid)"` 接着用。说 `name is already in use` 的，这个名字别人占了，不碰它，换一个，后面每一句里的 `tailor-db` 也跟着换。说 `port is already allocated` 的，先敲 `docker rm "$(cat db.cid)"` 和 `rm db.cid`，再换个端口重来，下面的 `Port` 跟着改。

新建 `ShopDb.cs`：

```csharp
using Microsoft.EntityFrameworkCore;

class Customer
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Phone { get; set; }
}

class Order
{
    public int Id { get; set; }
    public required string Work { get; set; }
    public required string Price { get; set; }
    public int CustomerId { get; set; }
    public Customer? Customer { get; set; }
}

class ShopDb : DbContext
{
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Order> Orders => Set<Order>();

    protected override void OnConfiguring(DbContextOptionsBuilder options) =>
        options.UseNpgsql("Host=127.0.0.1;Port=55435;Database=tailor;Username=postgres;Password=practice");
}
```

`Program.cs` 整个换成：

```csharp
using Microsoft.EntityFrameworkCore;

await using var db = new ShopDb();
foreach (var order in await db.Orders.Include(order => order.Customer).OrderBy(order => order.Id).ToListAsync())
{
    Console.WriteLine($"{order.Work}  {order.Customer!.Name}  {order.Price}");
}
```

第一张改衣单，把表建出来：

```bash
dotnet ef migrations add First
dotnet ef database update
```

第一次 `update`，会先闪过一行说连不上 `tailor` 这个库。那是它去看库在不在，不在，接着就建。最后一行是 `Done.` 就对了。

再放进这家店原来的几张单子。新建 `old.sql`：

```sql
INSERT INTO "Customers" ("Name", "Phone") VALUES ('老方', '0400 000 001'), ('小满', '0400 000 002'), ('顾姐', '0400 000 003');
INSERT INTO "Orders" ("Work", "Price", "CustomerId") VALUES ('改裤脚', '45', 1), ('换拉链', '120.5', 2), ('缝扣子', '免费', 3), ('大衣换里子', '等量完再说', 3);
```

```bash
docker exec -i tailor-db psql -U postgres -d tailor < old.sql
dotnet run
```

打印出四行，就准备好了。随时想看表里现在是什么样：

```bash
docker exec tailor-db psql -U postgres -d tailor -c 'SELECT * FROM "Customers" ORDER BY 1' -c 'SELECT * FROM "Orders" ORDER BY 1'
```

老板娘的两件事：

```text
一，以后都发邮件通知了，客人那里把电话换成邮箱吧。
二，月底想算算这个月一共做了多少钱的活，现在算不出来。
```

全做完了再收掉。在这个文件夹里敲，按编号看一眼，是 `tailor-db` 才往下；没有 `db.cid` 的，先别删，弄清是谁的：

```bash
docker inspect -f '{{.Name}}' "$(cat db.cid)"
docker rm -f -v "$(cat db.cid)"
rm db.cid
```

### 跳过小题

1. （第 2 步）把属性 `Phone` 改成 `Email`，EF Core 会写成加一列、删一列，还是改名？
2. （第 4 步）一列文字要改成数字，里面有一格写着“免费”，会怎样？
3. （第 5 步）换版的那几分钟，新旧两版程序一起在跑，直接给列改名会怎样？

### 学完能做到

- 每张改衣单先看再做，看得出哪一行会丢东西、哪一行会放错东西。
- 把一列文字变成数字，认不出的留着，不随手填 0。
- 拿得出一份给别人看的 SQL，说得清它跑两遍会怎样。

### 不讲

把几张改衣单合成一张、两个人同时写了改衣单、很大的表怎么改不锁住、别的数据库。

### 依据

[微软：管好改衣单](https://learn.microsoft.com/zh-cn/ef/core/managing-schemas/migrations/managing)、[微软：怎么用到数据库上](https://learn.microsoft.com/zh-cn/ef/core/managing-schemas/migrations/applying)、[微软：迁移总览](https://learn.microsoft.com/zh-cn/ef/core/managing-schemas/migrations/)、[PostgreSQL：ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照着准备好，打开 `Migrations` 里的第一张，和 `__EFMigrationsHistory` 各看一眼 | 说得出改衣单在哪里，做过没有记在哪里 |
| 2 | 照老板娘的话，把 `Phone` 直接改成 `Email`，写一张，只看不做 | 说得出照做的话，邮箱那一列里会是什么；收回去了 |
| 3 | 重新写一张：加一列可以空着的 `Email`，`Phone` 留着 | 三个电话都在，邮箱都空着 |
| 4 | 把 `Price` 直接改成数字，做一次，看它停在哪里，再收回去 | 四行原样；说得出它为什么连试都没试，真去转又会停在哪一格 |
| 5 | 加一列 `Amount`，把认得的搬过去，认不得的空着 | 45、120.5、0、空；`Price` 没有动 |
| 6 | 出一份 SQL 给管数据库的人，写几句话：做什么、怎么看成没成、以后还有什么 | 跑两遍不出错；有一张要去问顾姐的单子 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 看历史表：`docker exec tailor-db psql -U postgres -d tailor -c 'SELECT * FROM "__EFMigrationsHistory"'`，一行，就是 `First`。
- `Migrations` 里有三个文件。只看名字里带时间、后面没有 `Designer` 的那个。`ShopDbModelSnapshot` 是它记的“上一次的尺寸”。
- 敲 `dotnet ef …` 说找不到命令的：看是不是在 `Tailor` 里，有没有敲 `dotnet new tool-manifest`。

**第 2 步**
- 请他先猜，再敲 `dotnet ef migrations add UseEmail`。打开看，`Up` 里只有一句 `RenameColumn`，`Phone` 改成 `Email`。没有任何提醒。
- 提示：① 这一句跑完，老方的邮箱是什么？ ② 程序会往那里发信吗？ ③ 它为什么会这样猜？
- 参考答案：老方的邮箱是 `0400 000 001`。少了一列、多了一列、样子又一样，它就当成改了名。
- 收回去：`dotnet ef migrations remove`。
- 已经手快 `update` 了的，先别慌。`dotnet ef database update First` 会照 `Down` 退回去，再 `remove`。能退回来，是因为这次只改了名，没有剪掉。

**第 3 步**
- `Customer` 里 `Phone` 改回来，另外加 `public string? Email { get; set; }`，问号不能少。
- 写 `dotnet ef migrations add AddEmail`，看见 `AddColumn` 和 `nullable: true`，再 `update`。
- 没有写问号的，会带一句 `defaultValue: ""`。三位客人都有了一个空的邮箱，看上去像是填过了。
- 必讲：老板娘说“换成”，可是现在一个邮箱都没有。电话要留到邮箱收齐，不然谁也通知不到。这是要回去说一声的。

**第 4 步**
- `Price` 改成 `public decimal Price { get; set; }`，写一张 `PriceAsNumber`。这次它有提醒：`may result in the loss of data`。
- `update`，停在 `column "Price" cannot be cast automatically to type numeric`。它连那两格的字都还没去看，是这一类改法不肯自动做。底下的提示说可以加 `USING "Price"::numeric`，加了，才会碰到“免费”，还是停。
- 请他看表，四行原样。一张改衣单是一起成，或者一起不成的，Postgres 管着。
- 收回去：`dotnet ef migrations remove`，代码里的 `Price` 也改回 `required string`。

**第 5 步**
- `Order` 里加 `public decimal? Amount { get; set; }`，写一张 `AddAmount`。先别做，在 `AddColumn` 后面自己加一段：

```csharp
migrationBuilder.Sql("""
    UPDATE "Orders"
    SET "Amount" = CASE WHEN "Price" = '免费' THEN 0 ELSE "Price"::numeric END
    WHERE "Price" = '免费' OR "Price" ~ '^[0-9]+(\.[0-9]+)?$';
    """);
```

- 提示：① 哪些一看就是数字？ ② “免费”是多少钱，你能替老板娘定吗？ ③ “等量完再说”呢？
- “免费”算 0，是他替人定的，要写进说明里。“等量完再说”空着。
- 那句 SQL 最后的分号别省。现在省了也能跑，到第 6 步出成脚本，它会被包进一个 `IF … END IF` 里，少了分号就是 `syntax error at or near "END"`。
- 看表：45、120.5、0、空。
- 过关前问：为什么是 `Amount` 可以空，而不是空的都填 0？
- 参考答案：空着，月底会看见有一张没有价钱。填了 0，就少算了一件大衣。

**第 6 步**
- 出 SQL：`dotnet ef migrations script First --idempotent -o change.sql`，意思是从 `First` 后面开始。每一段前面都有 `IF NOT EXISTS`。
- 让它在练习的库上再跑一遍：`docker exec -i tailor-db psql -U postgres -d tailor < change.sql`，没有错，数据没有变。
- 参考：“两张，只加列，不删也不改名。跑之前请先备份。跑完看 `Orders`，只有‘大衣换里子’的 `Amount` 是空的，要去问顾姐。‘免费’当作 0，请老板娘点个头。旧程序照样能用。等邮箱收齐、新程序上去两个礼拜以后，再另外写一张，去掉 `Phone` 和 `Price`。”

### 跳过小题的答案（只给 AI 看）

1. 这一回是改名，因为两列样子一样，电话会变成邮箱那一列里的东西。样子不一样的时候，它会写成删一列、加一列，微软那页举的是这一种。两种都要先看再做。
2. 整张不做，数据原样，不会只改一半。
3. 旧的那版还在找原来的名字，会报错，直到它被换下来。

### 常见错误（只给 AI 看）

- 改了类，没有写改衣单就跑：`column o.Amount does not exist`。
- 直接进数据库改了一列，没有写改衣单：自己这边好了，同事那边没有，下一张改衣单会跟它撞上。
- 在 `Up` 里加了 SQL，没有想 `Down`。这次 `Down` 是去掉 `Amount`，`Price` 还在，所以退得回来。
- 收回已经给别人用过的改衣单：别人的历史表里还记着它。
- 同一个程序开了好几份，每份开门都去改表：新一点的 EF Core 会排队，可是改坏了，几份一起开不了门。

### 讲清楚

1. 审代码看见一张改衣单，里面是 `DropColumn`，同事说“这列没人用了”，你问哪两句？
2. 英文试一句：How do you rename a column without downtime?

答案要点（只给 AI 看）：

1. 现在线上跑着的那一版，还读不读它？剪了以后要是想退回上一版，怎么办？
2. I don't rename it in one step. I add a new column, write to both, copy the old data over, switch reads, and drop the old one in a later release.

### 下一个主题

架子搭好了。下一个，看看是谁站在柜子前面，这一格是不是他的。
