---
name: 写一份照着能跑的 README
line: 第一次来的人，只有这一页可以看。
need: 会提交，装好了 Node.js
time: 约 30 分钟
out: 一份照着能跑起来的 README
where: course-signup
checked: 2026-12-24
---
## 主题 · 写一份照着能跑的 README

### 开始前问

1. 手上有没有一个想给面试官看的项目？

### 起始代码

跟着报名页做到这里的，就用他自己的 `course-signup`。“怎么跑”写成用浏览器打开 `index.html`，或者直接给网址；第 2 步照 README 做，看到三门课就算过。

没有这个项目，就请他在一个新的地方运行这段：

```bash
mkdir git-readme &&
cd git-readme &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "课程报名" > README.md &&
echo "console.log('名额：20');" > seats.js &&
git add . &&
git commit -m "开始项目"
```

### 跳过小题

1. （第 1 步）README 第一屏该让人知道什么？
2. （第 2 步）怎么确定 README 没有漏写？

### 学完能做到

- 写一份陌生人照着能跑的 README。
- 用三句话介绍自己的项目，不夸大。

### 不讲

徽章、自动生成文档。

### 依据

[GitHub：关于 README](https://docs.github.com/zh/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 README：这是什么、怎么跑、现在能做什么、还不能做什么 | 四样都有，命令能复制 |
| 2 | 换一个新文件夹，照着自己的 README 从头跑一遍 | 只照 README 做，跑出了“名额：20” |
| 3 | 改最前面三句，让人不往下翻就知道这是什么 | 三句话说到：它做什么、现在能做什么、还缺什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：README 是写给第一次来的人的，不是写给自己的。
- 必讲：README 里只写真的能做到的，没做的写明没做。
- 提示：① 先写怎么跑：`node seats.js`。 ② 写上要先装什么。 ③ 不能做的也写，别人就不用猜。
- 过关前问：哪一句是你知道、但别人不知道的？
- 参考答案：答案开放，例如要先装 Node.js。

**第 2 步**
- 先讲：自己电脑上能跑，常常是因为有些事你忘了写。
- 提示：① 先提交 README，用 `cd ..` 退到上一层，再敲 `git clone git-readme git-readme-check`。用的是自己的项目，就把两处 `git-readme` 都换成自己的文件夹名。 ② 只许照 README 做，不许凭记忆。 ③ 卡住的地方，就是 README 缺的那一句。
- 过关前问：这一遍，你补了哪一句？
- 参考答案：答案开放；真的什么都没缺，就说没缺。

**第 3 步**
- 先讲：面试官可能只看第一屏。
- 提示：① 先写给谁用、解决什么。 ② 一句话只说一件事。 ③ 没做的就写没做。
- 过关前问：哪一句是真的，但听着像夸大？
- 参考答案：答案开放，找到就改平实。

### 跳过小题的答案（只给 AI 看）

1. 这是什么，怎么跑起来，现在能做什么。
2. 换一个新文件夹，只照它做一遍。

### 常见错误（只给 AI 看）

- 为了好看，把没做的功能写成做好了。
- 把密钥或公司里的信息写进 README。

### 讲清楚

1. 英文试一句：Tell me about this project in three sentences.

答案要点（只给 AI 看）：

1. 要说到：它做什么、自己做了哪部分、还缺什么。只说真的。

### 下一个主题

跟着报名页做的，下一个是“分支：开和切”。按 Git 清单做的，下一个是“密钥不小心推上去了，怎么办”。
