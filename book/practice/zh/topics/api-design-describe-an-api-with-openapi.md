---
name: 用 OpenAPI 写接口说明
line: 说明书上写的是 seats，寄来的是 left。两边都很认真。
need: 用 Express 写过 GET 和 POST，见过 Zod
time: 约 50 分钟
out: 一页能点能试的接口说明，和代码对得上
where: signup-api
checked: 2026-12-30
---
## 讲解

外婆的红烧肉没有菜谱。问她，她说：盐少许，糖看着放，煮到差不多。

她没有藏着什么。这道菜她做了四十年，“差不多”是几分钟，手知道。你照着做，端出来的是另一道菜。

写接口的人也常这样说话：“你调一下订花那个接口，参数差不多就那几个。”

### 一份说明，两边都看得懂

写在聊天里的说明，过两天就找不到。写成一篇文档，人看得懂，程序看不懂，也没有办法替你检查。

OpenAPI 是一种约好的写法，拿 JSON 或者 YAML 写，说清楚这几件事：

- 有哪些地址，各能用什么方法；
- 要交什么过来，哪几样不能少；
- 会回来什么，成了是什么样，没成是什么样。

一家花店，只有一条订花的接口，写下来是这样：

```json
{
  "openapi": "3.1.1",
  "info": { "title": "花店", "version": "1.0.0" },
  "paths": {
    "/bouquets": {
      "post": {
        "summary": "订一束花",
        "requestBody": {
          "required": true,
          "content": { "application/json": { "schema": { "$ref": "#/components/schemas/NewBouquet" } } }
        },
        "responses": {
          "201": { "description": "订好了" },
          "409": { "description": "今天的花卖完了" }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "NewBouquet": {
        "type": "object",
        "required": ["flower", "stems"],
        "properties": {
          "flower": { "type": "string", "examples": ["郁金香"] },
          "stems": { "type": "integer", "minimum": 1, "maximum": 99 }
        }
      }
    }
  }
}
```

看着长，顺着读就是一句话：往 `/bouquets` 寄一个 `POST`，里面要有花名和枝数，枝数从 1 到 99；订好了是 201，卖完了是 409。

`$ref` 是“样子写在那边，去那边看”。同一个样子在好几处要用，写一份就够。

外婆的“少许”，在这里是 `"minimum": 1, "maximum": 99`。

### 写完了能干什么

因为写法是约好的，很多工具都认得它。

最常见的是 Swagger UI：读这份文件，画出一页网页，每条接口能展开，填几个字，点一下就真的寄出去。写页面的人不用等你有空，也不用问“那个字段叫什么来着”。

还有的工具照着它，替前端生成 TypeScript 的类型，或者造一个假的后端，真的还没写好，页面就能先开工。

让 AI 去调一个接口，也常常是先把这份说明给它看。说明里写错的，它会照着错。

顺便认一认名字：这份规范早先就叫 Swagger，2015 年底交给一个基金会来管，后来改叫 OpenAPI，Swagger 的名字留给了那几样工具。招聘里两个词常常混着写，说的多半是同一件事。

### 最难的是不走样

说明书第一天总是对的。

后来有人把 `stems` 改名叫 `count`，改了代码，改了测试，说明书在另一个文件里，没人想起来。它不会报错，它只是安静地说着上个月的事。

过期的说明比没有还麻烦。没有，人家会来问；有，人家就信了，照着写一下午，然后怀疑自己。

想让它不走样，得让两边只剩一边：

- **从代码里长出来**：检查输入的那份规矩，和说明书上的，用同一份。改一处，两处一起变。
- **先写说明，代码照着走**：前后端先商量好这份文件，再各自动手，然后用测试去对。

小项目用第一种省事。好几个团队一起做，常用第二种，因为要紧的是先商量。

### 从 Zod 里长出来

已经用 Zod 写了检查，那份规矩就能直接变成说明书里的样子。这段要在装过 `zod` 的文件夹里跑：

```js not-run
import * as z from 'zod';

const NewBouquet = z.object({
  flower: z.string().min(1),
  stems: z.int().min(1).max(99),
});

console.log(JSON.stringify(z.toJSONSchema(NewBouquet).properties.stems));
```

打印出来：

```text
{"type":"integer","minimum":1,"maximum":99}
```

和上面手写的一样。哪天枝数改成最多 50，说明书自己就跟着改了。

它管得了样子，管不了意思。什么时候会回 409、订了能不能退，还得有人写上一句。

### FastAPI 里，它自己就在

用 FastAPI，这份文件不用写。类型和检查都在代码里，它顺手就生成了，`/openapi.json` 是给程序的，`/docs` 是给人的，画那一页的，正是 Swagger UI。

不过它只知道你告诉过它的。函数里自己抛的 404 和 409，默认不会出现在说明里，要在装饰器上补：

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="花店")


class NewBouquet(BaseModel):
    flower: str = Field(min_length=1, examples=["郁金香"])
    stems: int = Field(ge=1, le=99)


@app.post("/bouquets", status_code=201, responses={409: {"description": "今天的花卖完了"}})
def order(new: NewBouquet):
    if new.flower == "郁金香":
        raise HTTPException(status_code=409, detail="今天的花卖完了")
    return new
```

它也替你写了一条 422，因为它知道自己会检查。

### 这一页给谁看

`/docs` 很方便，对谁都方便。给自己家用的接口，上线时想一想，要不要让外面的人也看得见。

藏起来不能当锁用。接口该查登录的还是要查，说明书收进抽屉，门还是那扇门。

## 主题 · 用 OpenAPI 写接口说明

### 开始前问

1. 你用过别人的接口吗？当时是看文档、问人，还是一个一个试出来的？

### 起始代码

这一组和 Node.js、Express 共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install express zod swagger-ui-express`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod swagger-ui-express
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`express` 后面要是 5 开头的，`type` 是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

用 VS Code 打开这个文件夹，新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`docs.js`：

```js
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import * as z from 'zod';
import openapi from './openapi.json' with { type: 'json' };

const courses = [
  { id: 1, name: '英语', left: 3 },
  { id: 2, name: '数学', left: 0 },
];
const signups = [];

const NewSignup = z.object({
  courseId: z.int().min(1),
  name: z.string().trim().min(1).max(40),
  people: z.int().min(1).max(4),
});

const app = express();
app.use(express.json());

app.get('/courses', (req, res) => {
  res.json(courses);
});

app.get('/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === Number(req.params.id));
  if (!course) {
    res.status(404).json({ error: '没有这门课' });
    return;
  }
  res.json(course);
});

app.post('/signups', (req, res) => {
  const result = NewSignup.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: '有地方没填对' });
    return;
  }
  const course = courses.find((item) => item.id === result.data.courseId);
  if (!course || course.left < result.data.people) {
    res.status(409).json({ error: '位子不够' });
    return;
  }
  course.left -= result.data.people;
  const signup = { id: signups.length + 1, ...result.data };
  signups.push(signup);
  res.status(201).json(signup);
});

app.get('/openapi.json', (req, res) => {
  res.json(openapi);
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://127.0.0.1:' + port + '/docs');
});
```

`openapi.json`：

```json
{
  "openapi": "3.1.1",
  "info": { "title": "课程报名", "version": "1.0.0" },
  "paths": {
    "/courses": {
      "get": {
        "summary": "看所有课程",
        "responses": {
          "200": {
            "description": "课程名单",
            "content": {
              "application/json": {
                "schema": { "type": "array", "items": { "$ref": "#/components/schemas/Course" } }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Course": {
        "type": "object",
        "required": ["id", "name", "seats"],
        "properties": {
          "id": { "type": "integer", "examples": [1] },
          "name": { "type": "string", "examples": ["英语"] },
          "seats": { "type": "integer", "description": "还剩几位" }
        }
      }
    }
  }
}
```

运行 `node --watch docs.js`，打开 `http://127.0.0.1:3000/docs`。改完哪个文件都存盘，等终端里说重新开了，再刷新网页。

看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，也不要往下试，不然问到的是人家。换个端口开：`PORT=3005 node --watch docs.js`。下面的地址，都照“开了”后面那一句来，别只记得 3000。

### 跳过小题

1. （第 1 步）`/docs` 那一页上的内容，是从哪里来的？
2. （第 2 步）`$ref` 是做什么用的？
3. （第 4 步）说明书和代码，怎么样才不会越走越远？

### 学完能做到

- 看懂一份 OpenAPI，能给一条接口补上地址、要交的和会回的。
- 在 Swagger UI 里直接试一条接口。
- 让说明里的输入规矩从代码里来，不抄第二份。

### 不讲

YAML 写法、生成前端类型、登录怎么写进说明、接口的版本、GraphQL。

### 依据

[OpenAPI 规范](https://spec.openapis.org/oas/latest.html)、[OpenAPI：入门](https://learn.openapis.org/)、[Zod：JSON Schema](https://zod.dev/json-schema)、[swagger-ui-express](https://github.com/scottie1984/swagger-ui-express)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开 `/docs`，展开 `GET /courses`，点 Try it out，再点 Execute；把说明里 `Course` 的样子和真的回来的，一项一项对 | 找得到那处不一样：说明里是 `seats`，回来的是 `left`；改说明，不改代码，刷新后对上了 |
| 2 | 给 `/courses/{id}` 补一段：一个编号，200 是一门课，404 是一句错误；错误的样子写成 `Error`，放在 `components` 里 | 页面上多了一条；填 1 是英语，填 9 是 404，两种在说明里都有 |
| 3 | 给 `POST /signups` 补一段：要交的样子 `NewSignup` 先手写，三种回答 201、400、409 | 在页面上改一改例子就能报上名，看到 201；给数学报名，看到 409 |
| 4 | 把人数上限从 4 改成 6，只改代码里的 Zod，看说明；再让 `NewSignup` 由 `z.toJSONSchema` 来，重做一次 | 第一次说明里还是 4，第二次自己变成 6；`openapi.json` 里手写的那份删掉了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他说说，这一页是谁写的。`docs.js` 把 `openapi.json` 交给 Swagger UI，它只管画。
- 必讲：说明和代码不一样，不会有任何报错。哪边算对？已经有人在用 `left`，改代码会弄坏别人，所以这里改说明。`required` 里那处也要改。
- 过关前问：前端照着旧的说明写了 `course.seats`，会看到什么？
- 参考答案：`undefined`，页面上写着“还剩 undefined 位”，或者一片空白，也没有报错。

**第 2 步**
- 提示：① 说明里的地址写 `/courses/{id}`，花括号，不是冒号。 ② 编号写在 `parameters` 里：`{ "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }`，路径里的一定是 `required`。 ③ 有正文的回答，照着 `/courses` 那一段抄，把 `items` 那层拿掉，直接 `$ref` 到 `Course`。
- JSON 里少一个逗号，`node` 会直接停掉，报 `SyntaxError`，里面有第几行、第几个字。VS Code 也会画红线。
- 过关前问：为什么 404 也要写进说明？
- 参考答案：写页面的人要为它准备一句话。没写，他会以为一定找得到。

**第 3 步**
- 提示：① `requestBody` 和 `responses` 是并排的。 ② `NewSignup` 的三样：`courseId` 是整数，`name` 是 1 到 40 个字，`people` 是 1 到 4 的整数，三样都在 `required` 里。 ③ 201 先只写 `description` 就行，愿意的话再补一个 `Signup`。
- `description` 是每种回答都要有的，少了不合规范，页面不一定会提醒。
- 必讲：400 是填得不对，409 是位子不够。为什么会有 409，样子里写不出来，要写在 `description` 里。
- 过关前问：在这一页点 Execute，是真的报名吗？
- 参考答案：是，它真的寄了请求，名额真的少了。练习的服务器重开就复原，线上的不会。

**第 4 步**
- 第一次：`max(4)` 改成 `max(6)`，存盘，看说明里还是 4。这就是走样。
- 第二次，在 `docs.js` 里，`app.get('/openapi.json', …)` 的前面加一行：

  ```js
  openapi.components.schemas.NewSignup = z.toJSONSchema(NewSignup, { io: 'input' });
  ```

- 必讲：`io: 'input'` 是说要“交进来的样子”。这里两种一样，有默认值、有转换的时候就不同了。
- 回来的 `courseId` 会多一个很大的 `maximum`，那是 JavaScript 能算准的最大整数，不用管。多一行 `$schema` 也正常，3.1 用的就是 JSON Schema 的写法。
- 过关前问：现在还有哪些地方会走样？
- 参考答案：`Course` 还是手写的，状态码也是。可以给回去的东西也写一份 Zod，再加一条测试去对。
- 试完可以把 6 改回 4。

### 跳过小题的答案（只给 AI 看）

1. 从 `openapi.json` 来。Swagger UI 只是把它画成网页。
2. 说“样子写在别处”，好几条接口可以共用一份。
3. 只留一份规矩，说明从代码里生成；或者先定说明，用测试去对。

### 常见错误（只给 AI 看）

- 照老教程写 `"swagger": "2.0"`，参数的写法也不一样。这里是 `"openapi": "3.1.1"`。
- 用注释写说明，一大段 `@swagger` 放在每条路由上面。能用，可它还是手写的第二份。
- 把真的密码、手机号写进例子。说明书会给很多人看。
- 只写成了的样子，不写没成的。
- 让 AI 照着说明写前端，却没先核对说明是不是新的。

### 讲清楚

1. 同事说：“代码就是最好的文档，不用写这个。”你怎么回？
2. 英文试一句：How do you keep your API docs in sync with the code?

答案要点（只给 AI 看）：

1. 写页面的人不一定看得懂后端的代码，也不该为了一个字段名去翻。一份说明能看、能试，还能让工具用。从代码里生成一大半，也不费事。
2. I generate the request schemas from the same Zod rules the server uses to check input, so there's only one copy. For the rest, I try the endpoints against the docs or add a test.

### 下一个主题

照着同一份说明：写好了一份单子，代码改了，它没有跟着改，谁会知道？
