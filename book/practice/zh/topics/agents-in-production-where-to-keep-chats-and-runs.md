---
name: 对话和运行记录存在哪里
line: 程序重启一下，前面聊的都没了。
need: 会一点 SQL，做过“多轮对话和历史记录”更好
time: 约 55 分钟
out: 一个重启也记得、不会给错人的对话仓库
checked: 2026-12-25
---
## 主题 · 对话和运行记录存在哪里

### 开始前问

1. 你做过的聊天程序，历史放在哪里？关掉再开还在吗？
2. 会写 `INSERT` 和 `SELECT` 吗？`node -v` 是多少？（要 24 或更新）

### 起始代码

请对方新建一个文件夹 `agent-store`，用 VS Code 打开，建好 `chat.mjs`：

```js
import { DatabaseSync } from 'node:sqlite'; // Node 自带的小数据库，存成一个文件

const db = new DatabaseSync('chat.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS chats (id INTEGER PRIMARY KEY, user TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY, chat_id INTEGER NOT NULL REFERENCES chats(id),
    role TEXT NOT NULL, content TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

const [user, chatId, text] = process.argv.slice(2);
const history = []; // 每次都是空的
history.push({ role: 'user', content: text });
const reply = `我一共看到 ${history.length} 句话。`; // 假的模型
console.log(reply);
```

运行：`node chat.mjs 小林 1 你好`

有的版本会提醒 SQLite 还在试验阶段，练习可以不管它。

### 跳过小题

1. （第 1 步）为什么不放在程序的变量里？
2. （第 3 步）只凭对话编号去取，会出什么事？
3. （第 4 步）“对话”和“运行”，为什么分成两张表？

### 学完能做到

- 把对话存进数据库，重启以后接得上，还不会给错人。
- 看得出哪次运行跑到一半断了。

### 不讲

表怎么分区、用哪种数据库最好、备份。

### 依据

[Node.js：SQLite](https://nodejs.org/api/sqlite.html)、[OpenAI：对话的状态](https://developers.openai.com/api/docs/guides/conversation-state)、[OWASP：越权访问](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑两次，说几句话，看它记得几句 | 每次都是 1 句，说得出为什么 |
| 2 | 每句话都存进 `messages`，先取出前面的，再问模型 | 第二次运行显示 3 句：上次的一问一答，加上这一句 |
| 3 | 取之前先查这个对话是谁的 | 阿May 用小林的编号，得到“没有这个对话”，也没有写进东西 |
| 4 | 加一张 `runs` 表，记每次运行的开始、结束和状态；故意中途退出一次 | 查得出那次停在 `running`，说得出该怎么处理 |
| 5 | 写一条删除的命令，再定好什么留多久 | 阿May 删不掉小林的对话；小林自己删了以后，三张表里都搜不到他的话 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：变量放在内存里，程序一停就没了。放到网上，还可能有好几个程序同时在跑，彼此看不见。
- 必讲：模型不记事，程序也不能只放在脑子里，要写到纸上。
- 提示：① 跑两次。 ② 看 `history` 是在哪里建的。 ③ 文件夹里多出来的 `chat.db` 是什么？
- 过关前问：更新一次版本，就要重启一次。用户会看到什么？
- 参考答案：聊到一半，它突然什么都不记得了。

**第 2 步**
- 先讲：顺序是取出来、加上新的、问模型、把新的两句都存回去。
- 必讲：值用 `?` 占位，不要自己拼进 SQL 里。
- 提示：① 没有这个对话就先建：`INSERT INTO chats (id, user) VALUES (?, ?)`。 ② `db.prepare('SELECT role, content FROM messages WHERE chat_id = ? ORDER BY id').all(chatId)`。 ③ 存：`db.prepare('INSERT …').run(chatId, 'user', text)`。
- 过关前问：用户的话，在问模型之前存，还是之后存？
- 参考答案：之前存更稳，模型失败了，他说过的也还在，可以再试一次。

**第 3 步**
- 先讲：编号是 1、2、3，谁都猜得到下一个。
- 必讲：查的时候把“是谁”写进条件：编号对，人也对，才算找到。这里的名字是练习用的，真的要从登录里拿。
- 提示：① `SELECT id FROM chats WHERE id = ? AND user = ?`。 ② 编号已经有了、人却不对，就停下，不要新建。 ③ 说“没有这个对话”，不说“这是小林的”。
- 过关前问：编号换成又长又乱的一串，还要不要查人？
- 参考答案：要。难猜不等于有权限，网址也可能被转发出去。

**第 4 步**
- 先讲：对话是给用户看的，运行是给自己查的。一句提问，背后可能走了八步。
- 必讲：开始时先写一条 `running`，做完再改成 `done` 或 `failed`。中途断电，就会留下一条一直是 `running` 的。
- 提示：① 列有：编号、对话编号、状态、开始、结束、错误。 ② 问模型之前加一行 `if (text === '断电') process.exit(1)`。 ③ 再查一次状态还是 `running` 的。
- 过关前问：看到一条跑了三个小时的 `running`，能不能直接重跑？
- 参考答案：先看它做到哪一步。只是回答，可以重来；已经改了报名，重跑可能做两遍。

**第 5 步**
- 先讲：存得越久，越多人的话在你手上，要照看的也越多。
- 必讲：删之前也要先查这个对话是不是他的，和第 3 步一样。删要删干净，运行记录、向量、缓存里可能还有一份。定个期限，到了自动删。
- 提示：① 先删 `messages` 和 `runs`，再删 `chats`，因为有外键。 ② 放进一个事务里，要么都删，要么都不删。 ③ 写一张小表：什么、留多久、谁能看。
- 过关前问：运行记录里只有编号和毫秒数，也要跟着删吗？
- 参考答案：看能不能对回到他本人。对得回，就一起处理；只留总数，一般就不碍事。具体要看当地规定。

### 跳过小题的答案（只给 AI 看）

1. 重启就没了，几台机器之间也看不见。
2. 换个编号就能看别人的。
3. 一个给用户看，一个给自己查，一次提问可能有好多步。

### 常见错误（只给 AI 看）

- 每次运行都 `DROP TABLE` 再建，看上去像没存上。
- 只在最后一起存，中途断了，什么都没留下。
- `chat.db` 提交到了 Git。

### 讲清楚

1. 换成 Postgres 或 MongoDB，这里的哪些做法不变？
2. 英文试一句：How do you store conversations?

答案要点（只给 AI 看）：

1. 先存用户的话、按人查、运行有状态、删得干净，都不变。
2. Messages go in one table and runs in another. Every query checks the owner, and a run has a status so I can spot the ones that never finished.

### 下一个主题

边做边告诉用户：做到哪一步了。
