---
name: 照着同一份说明，改了谁都知道
line: 大厅的屏幕上写着：16:00，英语，[object Object]。
need: 看得懂一份 OpenAPI，写过 TypeScript 的 Express 接口
time: 约 60 分钟
out: 说明改了，用它的代码当场红；寄错了东西，测试当场红
where: signup-api
checked: 2026-12-31
---
## 讲解

装修厨房。橱柜师傅来量过，烤箱的位置留六百毫米。这个数写在图纸上，师傅拿走一份，卖烤箱的拿走一份。

过了半个月，厂里换了新款，宽六百二。卖烤箱的很负责，把自己那份图纸改了。

送货那天，两个人站在厨房里，各拿着一张图纸，都是对的。

### 说明写好了，没人回头看

接口的说明也是这样一张图纸。后端改了接口，顺手把 `openapi.json` 也改了，做到这一步已经很难得。可是写页面的人三个月前看过一次，照着抄了一份类型在自己的代码里，后来再也没打开过。

没有人偷懒。缺的是有个东西，在图纸变的那一刻，去橱柜师傅那边喊一声。

### 让说明变成代码

`openapi-typescript` 干的就是这个。它读说明，写出一份 TypeScript 的类型：

```json
"Oven": {
  "type": "object",
  "required": ["model", "width"],
  "properties": {
    "model": { "type": "string" },
    "width": { "type": "integer", "description": "宽，毫米" }
  }
}
```

变成：

```ts
Oven: {
    model: string;
    /** @description 宽，毫米 */
    width: number;
};
```

橱柜那边不再自己抄，直接拿来用：

```ts
import type { components } from './api.d.ts';

type Oven = components['schemas']['Oven'];

export const fits = (oven: Oven, hole: number) => oven.width <= hole;
```

哪天说明里的 `width` 从数字改成了一句 `"60 cm"`，重新生成一次，`tsc` 指着最后那一行：

```text
hole.ts(5,51): error TS2365: Operator '<=' cannot be applied to types 'string' and 'number'.
```

要是没有它呢？JavaScript 里，`"60 cm" <= 600` 不报错，答案是 `false`。屏幕上客客气气地写着：放不下。

生成出来的文件不要手改，改了下一次就没了。要改，去改说明。

### 它只认图纸，不认烤箱

类型说的是“说明上写着六百”。真的送来的那台有多宽，它没有量过。

说明改了，类型也生成了，两边都绿，后端的代码却忘了改，这时候寄出来的还是老样子，一声不响。所以另一头也要有人看着：写一条测试，真的去问一次接口，拿回来的东西，照着同一份说明一格一格对。

一张纸，两头都有人对，才叫合同。只有一头对，那是通知。

### 有的人听不见

还有一种麻烦，什么工具都喊不到。

隔壁那家用的是你三年前的接口，写程序的人早就走了。手机上的旧版应用，用户就是不升级。它们不会去看说明，也不会重新生成类型。它们只会照着当年的样子，接着问。

所以改之前要先想：照旧的样子写的程序，明天还能不能用？

| 改什么 | 旧的程序 |
|---|---|
| 寄出去的，多一格 | 没事，它不认得，也就不看 |
| 收进来的，多一格可以不填的 | 没事 |
| 收进来的，多一格一定要填的 | 坏，它不知道要填 |
| 去掉一格，或者改名 | 坏 |
| 名字没变，里面从数字换成了文字 | 坏，而且常常不报错 |
| 名字和类型都没变，从毫米换成了厘米 | 坏，谁也看不出来 |

最后一种，生成的类型也救不了，都是 `number`。单位最好写进名字里，`width_mm`，丑一点，不会看错。

还有一种算在中间：某一格原来只有“黑”和“白”，现在多了一个“银”。照着两种写的程序，碰到第三种会怎样，要看当年写它的人有没有留一手。

### 两个名字，一起寄一阵子

一定要改，就别在原地改。旧的那格不动，旁边添一格新的，两格一起寄。说明里给旧的那格标上 `"deprecated": true`，生成的类型会带上 `@deprecated`，很多编辑器看见它，会在旧名字上划一道线。

等到用旧名字的人都搬走了，再把它拿掉。怎么知道搬走了没有？看日志，或者一家一家去问。都做不到，那就多寄几年，一格字也没有多重。

实在合不到一起的大改，才另开一个地址，`/v2/ovens`。那意味着有两套东西要养，旧的那套，多半会比你想的活得久。

### 值不值得

页面和接口都是你一个人写的，都是 TypeScript，又在同一个仓库里，那把类型放在一个文件里，两边一起引用就行，不必绕一圈。

隔着两个仓库、两组人、两种语言，才轮到它。Python 写的后端也一样，FastAPI 自己就会给出 `openapi.json`，前端照样能生成。

那个厨房后来是这么办的：师傅在柜门边上加了一条两厘米的木板，烤箱退回去，换了一台五百九十五的。木板现在还在，挂着一把剪刀，大家都以为是设计。

## 主题 · 照着同一份说明，改了谁都知道

### 开始前问

1. 你用过别人的接口吗？他改了东西，你是怎么知道的？
2. 用的是 Mac 还是 Windows？

### 起始代码

报名学校的大厅里有块屏幕，写着今天有哪些课。学校、老师和课都是编的。今天的票：

```text
SIGN-52  屏幕上老师的名字没了
前台：大厅写着“16:00  英语  [object Object]”，东区那块也是。
阿拓：老师那一页要用编号，我就把 teacher 从名字换成了编号加名字。说明我也一起改了，你们看说明呀。
小禾：大厅那块是我写的，东区那块是去年外面的人装的，我们改不了它。
```

做到算完：两块屏幕都写得出名字，东区的文件一个字没动；老师那一页拿得到编号；以后谁再这么改，不用等前台打电话。

这一组和 Node.js、Express 共用一个文件夹 `signup-api`。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

已经有 `signup-api` 的，进到里面，运行这两行，装过的再敲一次也没关系：

```bash
npm install express zod &&
npm install --save-dev typescript @types/node@24 @types/express
```

没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod &&
npm install --save-dev typescript @types/node@24 @types/express
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉，下面脚本里的 `signup-api` 也跟着换。

在 `signup-api` 里新建 `make-contract.mjs`，把下面这段原样存进去：

```js
// 造出这个主题要用的几个文件，都放进 contract 文件夹。学校、老师和课都是编的。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

function stop(why) {
  console.error(why + '\n什么都没动。');
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop('要 Node.js 22.18 以上，现在是 ' + process.version);
if (!existsSync('package.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'signup-api') stop('请在 signup-api 里运行');
if (existsSync('contract')) stop('这里已经有一个 contract 文件夹');
const put = (name, text) => {
  mkdirSync(dirname('contract/' + name), { recursive: true });
  writeFileSync('contract/' + name, text);
};

put('package.json', `{
  "name": "contract",
  "private": true,
  "type": "module",
  "scripts": {
    "show": "node show.ts",
    "test": "tsc && node --test",
    "types": "npm --prefix tools run types"
  }
}
`);

// 生成类型的工具自己住一间，用它自己的 TypeScript 5
put('tools/package.json', `{
  "name": "contract-tools",
  "private": true,
  "scripts": {
    "types": "openapi-typescript ../openapi.json -o ../api.d.ts"
  },
  "devDependencies": {
    "openapi-typescript": "7.13.0",
    "typescript": "5.9.3"
  }
}
`);

put('tsconfig.json', `{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "allowJs": true,
    "target": "esnext",
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "exclude": ["tools"]
}
`);

put('openapi.json', `{
  "openapi": "3.1.1",
  "info": { "title": "今天的课", "version": "1.0.0" },
  "paths": {
    "/lessons": {
      "get": {
        "summary": "今天有哪些课",
        "responses": {
          "200": {
            "description": "按开始的时间排好",
            "content": {
              "application/json": {
                "schema": { "type": "array", "items": { "$ref": "#/components/schemas/Lesson" } }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Lesson": {
        "type": "object",
        "required": ["id", "start", "title", "teacher", "left"],
        "properties": {
          "id": { "type": "integer" },
          "start": { "type": "string", "description": "几点开始", "examples": ["16:00"] },
          "title": { "type": "string" },
          "teacher": {
            "type": "object",
            "required": ["id", "name"],
            "properties": {
              "id": { "type": "integer" },
              "name": { "type": "string" }
            }
          },
          "left": { "type": "integer", "minimum": 0, "description": "还剩几位" }
        }
      }
    }
  }
}
`);

// 装成数据库
put('rows.json', `[
  { "id": 1, "start": "16:00", "title": "英语", "teacher_id": 7, "teacher_name": "林老师", "left": 3 },
  { "id": 2, "start": "17:30", "title": "数学", "teacher_id": 4, "teacher_name": "周老师", "left": 0 },
  { "id": 3, "start": "19:00", "title": "编程", "teacher_id": 7, "teacher_name": "林老师", "left": 5 }
]
`);

put('app.ts', `import { readFileSync } from 'node:fs';
import express from 'express';

type Row = { id: number; start: string; title: string; teacher_id: number; teacher_name: string; left: number };

export function createApp() {
  const app = express();
  const rows = JSON.parse(readFileSync(new URL('./rows.json', import.meta.url), 'utf8')) as Row[];

  app.get('/lessons', (req, res) => {
    res.json(rows.map((row) => ({
      id: row.id,
      start: row.start,
      title: row.title,
      teacher: { id: row.teacher_id, name: row.teacher_name },
      left: row.left,
    })));
  });

  return app;
}
`);

put('board.ts', `// 大厅的屏幕。真的项目里它在网页里，这里只把要显示的字拼出来
type Lesson = { id: number; start: string; title: string; teacher: string; left: number };

const line = (cells: string[]) => cells.join('  ');

export async function board(api: string) {
  const res = await fetch(api + '/lessons');
  const lessons = (await res.json()) as Lesson[];
  return lessons.map((l) => line([l.start, l.title, l.teacher, l.left ? '还有 ' + l.left + ' 位' : '满了'])).join('\\n');
}
`);

put('east-board.mjs', `// 东区那块屏幕。程序是去年装的，做它的人已经走了，今年谁也改不了它。不要动这个文件
export async function eastBoard(api) {
  const res = await fetch(api + '/lessons');
  const lessons = await res.json();
  return lessons.map((l) => l.start + ' ' + l.title + '（' + l.teacher + '）').join('\\n');
}
`);

put('serve.ts', `import { createApp } from './app.ts';

// 随便找一个空着的端口开起来，用完自己关
export async function serve() {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('没有开起来');
  return { api: 'http://127.0.0.1:' + address.port, close: () => server.close() };
}
`);

put('show.ts', `import { board } from './board.ts';
import { eastBoard } from './east-board.mjs';
import { serve } from './serve.ts';

const { api, close } = await serve();
console.log('大厅：\\n' + (await board(api)));
console.log('东区：\\n' + (await eastBoard(api)));
close();
`);

put('from-contract.ts', `import { readFileSync } from 'node:fs';
import * as z from 'zod';

// 从说明里拿出一个样子，变成跑的时候真的能拿来查的 Zod
export function fromContract(name: string) {
  const text = readFileSync(new URL('./openapi.json', import.meta.url), 'utf8');
  const { schemas } = JSON.parse(text.replaceAll('#/components/schemas/', '#/$defs/')).components;
  return z.fromJSONSchema({ ...schemas[name], $defs: schemas });
}
`);

put('contract.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { serve } from './serve.ts';

test('今天有三节课', async (t) => {
  const { api, close } = await serve();
  t.after(close);
  const res = await fetch(api + '/lessons');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).length, 3);
});
`);

console.log('好了，进去看看：cd contract');
```

运行 `node make-contract.mjs`。它只新建一个 `contract` 文件夹，别的都不碰；说“什么都没动”，就照它前面那句话做。然后敲 `cd contract`，后面的命令都在这里面跑：

```text
npm run show                 印出两块屏幕上的字
npm test                     先查类型，再跑测试，现在 1 个是绿的
npm --prefix tools install   装生成类型的工具，第 2 步要用，要联网，不花钱
npm run types                照着 openapi.json 生成 api.d.ts
```

`tools` 为什么单独一间：2026 年 12 月，`openapi-typescript` 最新的 7.13.0 还要用 TypeScript 5，和 7 放在一起会停在一句 `Cannot read properties of undefined (reading 'createKeywordTypeNode')`。工具住自己那间，用 5.9.3；我们的代码在外面，照样用新的。两边只隔着一个生成出来的文件。哪天它支持新的了，这一间就可以拆掉，先看看[它的说明](https://openapi-ts.dev/introduction)。

### 跳过小题

1. （第 2 步）说明改了，用 `api.d.ts` 的代码什么时候才会红？
2. （第 3 步）给回答里多加一格，和把一格从文字换成对象，哪个会弄坏旧的程序？
3. （第 4 步）类型都绿了，能说明接口真的寄对了吗？

### 学完能做到

- 从 OpenAPI 生成类型，两边都用它，说明一改就知道要动哪里。
- 用一条测试，拿真的回答去对说明。
- 分得出哪些改动会弄坏旧的程序，改不得的，用两格一起寄。

### 不讲

OpenAPI 怎么写（前一个主题讲）、`openapi-fetch` 这些照说明发请求的工具、`/v2` 怎么管、写请求体的类型。

### 依据

[openapi-typescript：怎么用](https://openapi-ts.dev/introduction)、[openapi-typescript：命令和 --check](https://openapi-ts.dev/cli)、[openapi-typescript 和 TypeScript 7](https://github.com/openapi-ts/openapi-typescript/issues/2841)、[Zod：从 JSON Schema 来](https://zod.dev/json-schema)、[Google 的接口规矩：什么算兼容](https://google.aip.dev/180)、[OpenAPI 规范](https://spec.openapis.org/oas/latest.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `npm run show`，再读 `openapi.json`、`app.ts`、`board.ts` | 说得出“一节课长什么样”写在哪几处，哪几处对得上，为什么全绿 |
| 2 | 装工具，生成 `api.d.ts`，`board.ts` 换成用它 | `tsc` 指着 `board.ts` 里写老师的那一行 |
| 3 | 先写一个测试，两块屏幕都要有名字；再改说明，改 `app.ts`，东区的文件不动 | 两块屏幕都对；`teacher_id` 拿得到；六种改法分得出哪几种会弄坏旧的 |
| 4 | 再写一个测试，拿真的回答去对说明；把 `rows.json` 里的一个 `3` 改成 `"3"` 试试 | 改坏时 `tsc` 不说话，这个测试红；改回来 3 个全绿 |
| 5 | 加一条 `npm run check`：说明改了没重新生成，就不让过；写 PR 描述，回阿拓的评论 | 只改说明，`npm run check` 停下来；三种坏法各由谁拦住，说得出来 |

### 每步怎么带（只给 AI 看）

`make-contract.mjs` 不短，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：先看屏幕，再找“一节课长什么样”写了几遍。
- 该看到的：三处。`openapi.json` 和 `app.ts` 都说 `teacher` 是编号加名字，对得上；`board.ts` 开头自己抄了一份，还写着 `teacher: string`。东区那块没有写，也是照名字在用。
- 必讲：`as Lesson[]` 是告诉 TypeScript“你信我”，它就信了，不会去看真的来了什么。所以类型是绿的，字是错的。
- 提示：① 对象拼进一句话里，JavaScript 会变成什么字？ ② 阿拓说他改了说明，他真的改了吗？ ③ 那个绿的测试，查了什么？
- 过关前问：阿拓做错了哪一步？
- 参考答案：说明和代码他都改了，也是对的。问题是没有东西能告诉另外两家，而且有一家告诉了也没用。

**第 2 步**
- 敲 `npm --prefix tools install`，再敲 `npm run types`，打开 `api.d.ts`，找到 `components` 里的 `Lesson`。
- `board.ts` 里手抄的那行换成 `import type { components } from './api.d.ts';` 和 `type Lesson = components['schemas']['Lesson'];`。
- 该看到的：`Type '{ id: number; name: string; }' is not assignable to type 'string'`，指着 `line([…])` 里的 `l.teacher`。
- 先别急着修。请他把 `l.teacher` 换成 `'老师：' + l.teacher` 跑一次 `npx tsc`，它又不说话了：文字加对象，TypeScript 许你加。看完改回来。
- 必讲：它能喊，是因为 `line` 说好了只收文字。用的地方类型写得越清楚，它喊得越准。
- 过关前问：说明改了，别的什么都没做，`board.ts` 会红吗？
- 参考答案：不会，要重新生成了 `api.d.ts` 才会。第 5 步来补这个洞。

**第 3 步**
- 先请他试最近的一条路：`board.ts` 里写 `l.teacher.name`。大厅好了，东区还是坏的。改回来。
- 先写测试，两块屏幕各看一行，跑一次看它红。
- 再改说明：`teacher` 变回文字，旁边加一格 `teacher_id`，两格都放进 `required`。重新生成，`board.ts` 自己就绿了。
- 停在这里跑一次 `npm run show`，屏幕还是坏的。必讲：说明和类型都好了，`app.ts` 没动过，寄的还是老样子。类型说的是图纸，不是真的寄来的东西。
- 再改 `app.ts`：先写 `const lessons: Lesson[] = rows.map(…)`，`tsc` 会指出寄的和说明不一样，照着改成两格，再 `res.json(lessons)`。
- 然后请他把这六种分一分，会不会弄坏东区那块屏幕，或者照旧样子来报名的人：① 回答里多一格 `room`；② `start` 改名叫 `starts_at`；③ `left` 满了的时候从 0 改成 `null`；④ 报名时多一格可以不填的 `note`；⑤ 报名时 `phone` 从可以不填变成一定要填；⑥ 人数上限从 4 改成 3。
- 参考答案：①④ 不会。②③⑤⑥ 都会。③ 最容易漏，东区那块不看 `left`，所以它没事，别的照着数字算的就坏了，说得出“看谁在用”最好。⑥ 是收得更紧了，原来报得上的四个人，今天报不上。
- 过关前问：阿拓就是想要编号加名字放在一起，以后怎么换过去？
- 参考答案：另起一个名字，例如 `teacher_info`，和 `teacher` 一起寄；说明里给旧的标 `"deprecated": true`；东区那块屏幕换掉以后再拿掉旧的。

**第 4 步**
- 先讲：第 3 步中间那一停，已经看见过一次了，说明是好的，寄的是坏的。`app.ts` 现在有类型看着，还会寄错吗？会，从数据库来的那一头，`as Row[]` 也是一句“你信我”。
- `from-contract.ts` 是现成的：从说明里拿出一个样子，交给 Zod 的 `z.fromJSONSchema`，变成跑的时候能查的。这个函数官方标着还在试验，换版本时先看说明；不想用它，专门查 JSON Schema 的 `ajv` 也行。
- 测试一句话：`fromContract('Lesson').array().parse(真的回答)`，对不上它自己会抛错。
- 改坏一次：`rows.json` 里第一行的 `"left": 3` 改成 `"left": "3"`。`tsc` 不说话，屏幕上也看不出来，还是“还有 3 位”，这个测试红，写着哪一格、要数字、来的是文字。看完改回来。
- 必讲：数据库给回来的数，有时就是文字，例如 Postgres 里 `count` 出来的，`pg` 这个包会给成文字。屏幕上看不出来，谁拿它去加一，就成了 `"31"`。
- 过关前问：接口多寄了一格说明里没写的，例如内部备注，这个测试会红吗？
- 参考答案：不会，说明没有说不许多。那要靠“寄出去的单独写一个样子”，再比整个回答。

**第 5 步**
- `tools/package.json` 加一条 `"check": "openapi-typescript ../openapi.json -o ../api.d.ts --check"`，外面的 `package.json` 加 `"check": "npm --prefix tools run check && npm test"`。
- 试三种坏法，一种一种来，看完改回去：只在说明里给 `Lesson` 加一格 `room`，`check` 说 `Generated types are not up-to-date!`；重新生成以后，把 `room` 也放进 `required`，再生成，`app.ts` 红，因为它没寄；`rows.json` 里的 `"3"`，测试红。
- `api.d.ts` 要提交进仓库。别人看改动的时候，看得见类型变了什么。这条命令放进每次提交都会跑的检查里才算数。
- PR 描述写在聊天里，四句：为什么、改了什么、怎么试的、没动什么。
- 收到描述以后，你扮阿拓，只留这一条：“说明我改了，代码我也改了，两边是对的。前端自己不看说明，怎么现在要我把 `teacher` 改回去？”
- 他说得对的：说明确实跟着改了，很多人连这个都不做；从今天起，大厅那边不用靠人去看了。他没看到的：东区那块屏幕，改了说明也没有人会去改它；已经有人在用的一格，换了样子就是坏了，写不写说明都一样。
- 你扮阿拓，听到“东区改不了”和“编号照样给你”就点头。
- 过关前问：小禾说，以后就让检查去拦，改接口不用先打招呼了吧？
- 参考答案：还是要说一声。它拦得住样子，拦不住意思，比如从“还剩几位”改成“已经报了几位”，都是数字。它也只看得见用了这份类型的人。

### 跳过小题的答案（只给 AI 看）

1. 重新生成 `api.d.ts`，再跑 `tsc` 的时候。所以要有一条检查，盯着有没有忘了生成。
2. 换成对象的会。多一格，旧的程序不看它就是了。
3. 不能。类型是照说明来的，没有看过真的回答。要真的问一次，再去对。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`openapi.json` 里，`Lesson` 的 `required` 是 `["id", "start", "title", "teacher", "teacher_id", "left"]`，`teacher` 那一段换成：

```json
          "teacher": { "type": "string", "description": "老师的名字，可以直接显示" },
          "teacher_id": { "type": "integer", "description": "老师的编号" },
```

`board.ts` 开头：

```ts
import type { components } from './api.d.ts';

type Lesson = components['schemas']['Lesson'];
```

`app.ts`：

```ts
import { readFileSync } from 'node:fs';
import express from 'express';
import type { components } from './api.d.ts';

type Lesson = components['schemas']['Lesson'];
type Row = { id: number; start: string; title: string; teacher_id: number; teacher_name: string; left: number };

export function createApp() {
  const app = express();
  const rows = JSON.parse(readFileSync(new URL('./rows.json', import.meta.url), 'utf8')) as Row[];

  app.get('/lessons', (req, res) => {
    const lessons: Lesson[] = rows.map((row) => ({
      id: row.id,
      start: row.start,
      title: row.title,
      teacher: row.teacher_name,
      teacher_id: row.teacher_id,
      left: row.left,
    }));
    res.json(lessons);
  });

  return app;
}
```

`contract.test.ts` 引入 `board`、`eastBoard`、`fromContract`，再加上：

```ts
test('两块屏幕都写得出老师的名字', async (t) => {
  const { api, close } = await serve();
  t.after(close);
  assert.match(await board(api), /^16:00  英语  林老师  还有 3 位$/m);
  assert.match(await eastBoard(api), /^16:00 英语（林老师）$/m);
});

test('真的寄出来的，和说明里写的一样', async (t) => {
  const { api, close } = await serve();
  t.after(close);
  fromContract('Lesson').array().parse(await (await fetch(api + '/lessons')).json());
});
```

### 常见错误（只给 AI 看）

- 手改 `api.d.ts` 让它变绿。下次生成就没了，说明还是错的。
- 写 `as unknown as Lesson[]`，或者把 `l.teacher` 包一层 `String(…)`。红线没了，屏幕上还是 `[object Object]`。
- 把 `openapi-typescript` 和 TypeScript 7 装在一起，再加 `--force` 或者 `--legacy-peer-deps`。装得上，一跑就停。
- 用类型去代替检查。来自外面的东西，该用 Zod 查的还是要查。
- 为了改一格的名字，开了一个 `/v2`。

### 讲清楚

1. 面试官问：“后端改了接口，怎么不让前端坏掉？”你怎么答？
2. 英文试一句：How do you change an API without breaking the people who already use it?

答案要点（只给 AI 看）：

1. 说明是一份，前端的类型从它生成，改了当场红；后端有测试，拿真的回答去对同一份。看不到这些的旧程序，靠只加不改，旧的那格留到没人用。
2. I only add things: a new optional field, never a renamed or retyped one. If I have to replace a field, I send both for a while, mark the old one as deprecated, and remove it once nobody uses it. A check in CI compares the types and the real responses with the same OpenAPI file.

### 下一个主题

认证和授权有什么不同：接口都写好了，谁能来用？
