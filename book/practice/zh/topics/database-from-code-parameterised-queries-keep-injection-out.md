---
name: 参数化查询，挡住注入
line: 姓 O'Brien 的人，永远搜不到自己。
need: 用 Node.js 查过 Postgres，会写 WHERE 和 ORDER BY
time: 约 40 分钟
out: 一个怎么输都不会坏的搜索
where: signup-api
checked: 2026-12-30
---
## 讲解

爱尔兰人姓 O'Brien 的很多，中间那一撇，是祖上传下来的。

拿着这个姓在网上填表，常常不太顺利。有的说“含有非法字符”，有的点了提交就是一片白，还有的客客气气地回一句：服务器出错了，请稍后再试。

稍后他还姓这个。

### 一撇，就断了句

SQL 里，文字的两头要有单引号。有人图方便，用加号把名字拼进去：

```js
const find = (name) => "SELECT * FROM guests WHERE name = '" + name + "'";
console.log(find('Murphy'));
console.log(find("O'Brien"));
```

打印出来：

```text
SELECT * FROM guests WHERE name = 'Murphy'
SELECT * FROM guests WHERE name = 'O'Brien'
```

第二句，数据库读到 `'O'` 就以为名字完了，后面冒出一个 `Brien'`，看不懂，报错。

这位客人没有恶意。可是他证明了一件事：**他打进去的字，能改动你的 SQL。** 他能，别人也能。换一个会写 SQL 的人来，断句以后接着写的，就不是半个姓了。

所以注入和 O'Brien 是同一个毛病。修好了一个，另一个也就好了。

### 表格和填表的字，分开递

办法是别拼。SQL 里留一个空，值另外送：

```js not-run
await db.query('SELECT * FROM guests WHERE name = $1', ["O'Brien"]);
```

看着只是换了个写法，其实走的是两条路。数据库先收到那句带 `$1` 的 SQL，把它读懂、定下来：要在 `guests` 里找 `name` 等于某个值的。这时候句子已经写完了，标点也落定了。然后值才到，它只能待在那个空里。

值里有引号、有分号、有一整句 `DROP TABLE`，都只是一个名字而已。数据库会老老实实去找，有没有一位客人叫这个。没有。

这叫参数化查询。它不是帮你把坏字符换掉，是让“坏字符”这件事不存在。

### 一句能干出两件事

拼出来的 SQL 比想的还危险一点。用 `pg` 送一句不带参数的 SQL，里面可以有好几句，用分号隔开，它会一句接一句全跑掉。

所以有人在搜索框里写一个分号，后面跟一句删表，真的会删。带参数的就不行，一次只许一句，多了直接报错。

### 空只能填值，不能填名字

新手常在这里绊一下。想让用户选按什么排，于是写：

```js not-run
await db.query('SELECT name FROM guests ORDER BY $1', ['age']);
```

不报错，也不管用，次序一点没变。因为 `$1` 在这里是一个值，是“age”这三个字母，不是 `age` 那一列。每一行都按同一个词来排，等于没排。

表名、列名、`ASC` 还是 `DESC`，这些是句子的骨架，不能靠参数。要让人选，就自己列一张单子：

```js
const sorts = { name: 'name ASC', newest: 'visited_at DESC' };
const pick = (asked) => (Object.hasOwn(sorts, asked) ? sorts[asked] : sorts.name);
console.log(pick('newest'));
console.log(pick('name; DROP TABLE guests'));
```

打印出来：

```text
visited_at DESC
name ASC
```

拼进 SQL 的，永远是你自己写在代码里的那几个字。用户只是在你给的几样里挑。

### 一次找好几个

想找编号是 3、8、15 的三位客人，`IN ($1)` 塞一个数组进去，不行，它只认一个值。

Postgres 里写成 `= ANY($1)`，一个空，放整个数组：

```js not-run
await db.query('SELECT name FROM guests WHERE id = ANY($1)', [[3, 8, 15]]);
```

注意有两层方括号：外面那层是“所有的参数”，里面那层才是这个数组。数组是空的也没事，找到零个，不报错。

### 挡得住什么，挡不住什么

参数化挡的是“值变成 SQL”。别的事它不管：

- **模糊搜索里的 `%`**：`LIKE` 会把 `%` 当成“什么都行”。用户搜一个 `%`，还是全出来。这不是注入，是搜索的规矩，要自己决定管不管。
- **能不能看**：编号填得好好的，可那条数据不是他的，照样会给。那是权限的事。
- **ORM**：多数时候它替你用参数。可它也留了一扇写原始 SQL 的门，从那里拼进去，一样会漏。

FastAPI 那边用 `psycopg`，空写成 `%s`，值放在后面的元组里。千万别用 f 字符串去拼，看着顺眼，和加号是一回事。

再加一道保底：网站连数据库用的那个账号，只给它要用的权限。查和改要，删表不要。哪天真漏了，也只漏一小块。

### 怎么找出旧的

接手一个老项目，搜一搜 `query(` 和 `execute(`，看括号里有没有加号、有没有 `${`。有的，不一定都危险，但每一处都要说得出，拼进去的字是谁写的。

至于那位姓 O'Brien 的客人，听说他后来订餐馆，名字都留 Obrien。不是他想改，是上次那桌，到了门口说没有这个人。

## 主题 · 参数化查询，挡住注入

### 开始前问

1. 你见过哪个网站，不许名字里有某个符号？你猜它为什么不许？

### 起始代码

这一组的代码和 Node.js、Express 放在同一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install pg`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install pg
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`type` 要是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

再把数据库接进来。用的是 SQL 那一组装好的 Postgres，还没装过的，先去做“装 Postgres，连上去”。在 `signup-api` 里运行下面这句，`signup-db` 要是不在旁边，就把路径换成你放的地方：

```bash
source ../signup-db/pg.sh
```

再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。`pg` 这个包会自己去读 `PGHOST`、`PGDATABASE` 这几个环境变量，所以代码里不写地址，更不写密码。它们只在这个终端里管用，新开的终端要再 `source` 一次。

走 Docker 那条路的，`pg.sh` 只管容器里的 `psql`，Node.js 在外面，要另外告诉它。先敲 `docker port signup-pg`，箭头右边的端口不是 5432，就把下面的 `PGPORT` 换成它，不然可能连到电脑上另一个 Postgres 去，同名的库分不出来。后面的 `psql -f 文件.sql`，都写成 `psql < 文件.sql`：

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf '数据库的密码（打字时不显示）：'
read -rs PGPASSWORD
export PGPASSWORD
```

当时另起过库名的，上面的 `signup` 也换成那个。密码只留在这个终端里，今天做完，敲 `unset PGPASSWORD`，或者把终端关掉。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_safe'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_safe` 也跟着换。后面建的、删的，都只在这一格里。

新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`safe.sql`：

```sql
SET search_path TO lesson_safe; -- 后面的都只在这一格里
DROP TABLE IF EXISTS safe_students;

CREATE TABLE safe_students (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL,
  joined date NOT NULL
);

INSERT INTO safe_students (name, phone, joined) VALUES
  ('小林', '0400 000 001', '2026-11-03'),
  ('阿雅', '0400 000 002', '2026-10-12'),
  ('O''Brien', '0400 000 003', '2026-12-01');
```

`find.js`：

```js
import pg from 'pg';

// 用法：node find.js 小林
const name = process.argv[2] ?? '小林';
const sort = process.argv[3] ?? 'id';

const db = new pg.Client({ options: '-c search_path=lesson_safe' });
await db.connect();
try {
  const sql = "SELECT id, name, phone, joined::text FROM safe_students WHERE name = '" + name + "' ORDER BY " + sort;
  console.log(sql);
  const { rows } = await db.query(sql);
  console.table(rows);
} catch (error) {
  console.log('出错了：' + error.message);
} finally {
  await db.end();
}
```

运行 `psql -f safe.sql` 建好表，表坏了就再跑一次。然后运行 `node find.js 小林`。第三个位置是按什么排，比如 `node find.js 小林 joined`。

只在自己的这个库里试。去别人的网站上试，哪怕没弄坏，也可能违法。

### 跳过小题

1. （第 1 步）先把输入里的单引号全删掉，再拼。`O'Brien` 搜得到自己吗？
2. （第 2 步）`WHERE name = $1`，值是 `小林' OR '1'='1`。会把所有人都找出来吗？
3. （第 3 步）写成 `ORDER BY price $1`，值给 `DESC`，行不行？

### 学完能做到

- 所有的值都用参数送，说得出为什么这样就挡得住。
- 列名和次序用自己的单子来选。
- 用 `= ANY($1)` 一次找好几个。

### 不讲

XSS 和 CSRF（“XSS、CSRF 和 SQL 注入”讲）、数据库账号的权限怎么分、预备语句的快慢。

### 依据

[node-postgres：带参数的查询](https://node-postgres.com/features/queries)、[OWASP：防 SQL 注入](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)、[Postgres：ANY](https://www.postgresql.org/docs/current/functions-comparisons.html)、[Postgres：协议里的两种查询](https://www.postgresql.org/docs/current/protocol-flow.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 依次搜 `小林`、`O'Brien`、`x' OR true --`，看每次打印出来的 SQL | 第二次出错，第三次三个人的电话全出来；在打印的那句里，指得出名字从哪儿结束、哪里开始成了 SQL |
| 2 | 搜 `x'; DROP TABLE safe_students; --`，再搜一次小林；重新建表，把名字改成用 `$1` | 改之前表真的没了；改之后四种都不出错，`O'Brien` 找得到自己，后两种是零个 |
| 3 | 先把排序也改成 `$2` 试一试；再改成自己的单子，只许 `joined` 和 `name` | 查全部人时，用 `$2` 次序不变；用单子以后，`joined` 是阿雅、小林、O'Brien；写别的，按编号排 |
| 4 | 加一个 `findByIds(ids)`，一次找 1 号和 3 号；再给它一个空数组 | 得到小林和 O'Brien；空数组得到零个，不报错；整个文件里，SQL 那几句没有加号拼用户的字 |

第 3 步要看得出次序，把 `WHERE` 那一段先拿掉，查全部的人。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 命令里有单引号，外面用双引号包：`node find.js "O'Brien"`、`node find.js "x' OR true --"`。
- 必讲：`--` 后面是注释，把原来剩下的引号和 `ORDER BY` 都盖掉了。
- 过关前问：把单引号换成两个单引号，不就行了？
- 参考答案：这一种能修好，可是每一处都得记得换，漏一处就完了。数字的地方没有引号，也不需要引号就能注入。

**第 2 步**
- 先看 `find.js` 里连接那一行，写着 `search_path=lesson_safe`，删的才是练习的这一张。`psql -f safe.sql` 能建回来。
- 删表那次，终端打印的是 `undefined`：一次跑了好几句，`pg` 交回来的是一个数组，不是一份结果。
- 提示：① SQL 里写 `WHERE name = $1`，没有引号。 ② `db.query(sql, [name])`。 ③ 这时排序还是拼的，下一步再改。
- 必讲：SQL 先送到，读懂了，值才来，它只能待在那个空里。带参数时一次也只许一句。
- 过关前问：那 `$1` 两边要不要自己加引号？
- 参考答案：不要。加了就成了 `'$1'` 这两个字。

**第 3 步**
- `ORDER BY $2` 不会报错，这最容易骗人。它按“joined”这个词排，每行都一样，等于没排。
- 提示：① `const sorts = { joined: 'joined', name: 'name' };`。 ② `Object.hasOwn(sorts, sort) ? sorts[sort] : 'id'`。 ③ 这里可以拼，因为拼进去的是自己写的字。
- 过关前问：写成“把用户给的里面的分号和空格删掉再拼”，行不行？
- 参考答案：不行。没有分号也能写出别的列、别的式子，会把不该看的顺序透露出去。只许单子上的。

**第 4 步**
- 提示：① `WHERE id = ANY($1)`。 ② 参数是 `[ids]`，两层。 ③ `IN ($1)` 会报 `22P02`，说那一整串不是一个 `bigint`，可以让他先看看。
- 过关前问：编号从命令行来，写成 `abc` 会怎样？
- 参考答案：数据库报 `22P02`，不是注入。给网页用时，先检查好，回 400。

### 跳过小题的答案（只给 AI 看）

1. 搜不到，他成了 `OBrien`。没有引号的地方，比如编号，也照样能接着写别的。
2. 不会，一个也没有。整串只当成一个名字，没有人叫这个。
3. 不行，语法就错了。`DESC` 也是句子的骨架，从自己写的单子里挑。

### 常见错误（只给 AI 看）

- 用反引号和 `${name}` 拼，以为和加号不同。
- 值用了参数，表名却从地址里来。
- 先“过滤危险词”再拼，把叫 `Drop` 的人也拦了。
- 出错时把数据库的原话寄给前端，等于告诉人家表长什么样。

### 讲清楚

1. 同事说：“这个接口只有公司里的人用，拼一下没关系。”你怎么回？
2. 英文试一句：How do parameterised queries prevent SQL injection?

答案要点（只给 AI 看）：

1. 公司里也有姓 O'Brien 的人，照样会坏。而且接口会搬，账号会漏，改成参数又不多费一个字。
2. The SQL and the values are sent separately. The database reads the query first, so a value can never change what the query does. It's only ever treated as data.

### 下一个主题

连接池：一个人来，拉一条线；一百个人来呢？
