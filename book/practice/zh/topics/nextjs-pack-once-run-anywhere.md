---
name: 打包一次，搬到哪里都能跑：Docker，和要不要单独的后端
line: 改了环境变量，重启三次，网页上还是阿杰的分机号。
need: 写过 Dockerfile，知道环境变量是什么，会开 Git 分支、提交
time: 约 70 分钟
out: 一个搬得动的镜像，三个新测试，和一页“这件事放在哪里”的决定
where: alley-cinema
checked: 2026-12-30
---
## 讲解

搬家那天，师傅问，这几箱要不要拆开看看。

你说不用，都是要的。

到了新家，打开第一箱，是旧家的门钥匙、上个月的电费单、半瓶洗洁精，还有一张贴在冰箱上的纸：“下水道坏了找楼下王师傅。”

新家楼下没有王师傅。

### 写死的，和到了再看的

便条有两种写法。一种写着“找楼下王师傅”。一种写着“找物业，电话看门口那张表”。第二种搬到哪里都对，因为它没有把答案写上去，只写了去哪里看。

网站打包，就是装箱。有些话在装箱的时候就写死了：不等人来就先做好的页面，里面读到的环境变量，是装箱那台电脑上的；名字用 `NEXT_PUBLIC_` 开头的，直接印进送给浏览器的脚本里。到了新机器，再怎么改环境变量，印好的字不会变。

```js
const env = { FIXER: '楼下王师傅' };

const printed = '漏水找' + env.FIXER;
const lookItUp = () => '漏水找' + env.FIXER;

env.FIXER = '物业';
console.log('写死的：', printed);
console.log('到了再看：', lookItUp());
```

打印出来：

```text
写死的： 漏水找楼下王师傅
到了再看： 漏水找物业
```

两行字，差在什么时候去看。

### 箱子里放什么

不挑，最省事，也最沉。代码、几百兆装好的包、旧的记录，全搬过去。旧家的钥匙也在里面，谁拿到箱子，谁就拿到钥匙。

有些东西搬过去还不能用。给这种电脑编好的零件，换一种电脑，装不上。它会临时去外面再买一个，买得到就好了，没有网，就一直站在门口。

所以分两间屋子。第一间装工具、打包，弄得满地都是，没有关系。第二间是空的，只把做好的那一箱搬进去。第一间，锁上门，不要了。

### 要不要多租一间

搬到一半，总有人说，既然都动了，不如厨房单独租一间。

有时候是对的。隔壁也要用这个厨房，或者里面要炖八个小时的汤，占着灶，别人炒不了菜。

有时候只是想着以后会用到。然后每天端着一碗饭，过一条马路。

先问三句：除了这个网站，还有谁要用？它要干多久？是不是非得用另一种语言写？三句都是“没有”，就先放在一起，把那一块单独放在一个文件夹里，哪天要搬，搬得动。

那张冰箱上的纸，后来被改了一个字。楼下，改成了楼上。

## 主题 · 打包一次，搬到哪里都能跑：Docker，和要不要单独的后端

### 开始前问

1. 电脑上有没有 Docker，开着没有？没有也能做，第 3 步只写不跑。
2. 做过这一组前面的主题吗，`alley-cinema` 文件夹还在不在？
3. 你做过的项目，后端是和网页在一起，还是分开的？

### 起始代码

`alley-cinema` 是巷尾电影院的网站，电影院、片子和人都是编的，分机、暗号也是编的。今天的票：

```text
CIN-22  店里那台机器上的网站，还以为自己在阿杰家

小棠（前台）：网页上写的分机是 801，那是阿杰的。店里是 100。

阿杰：我把环境变量改了，重启了三次，没有变。

小棠：介绍也没有。我在店里打开，写着“暂时拿不到”。阿杰说他那边好好的。

老板：镜像传了二十分钟。昨天店里断了网，重启以后，整个网站就打不开了。

做完的样子：
- 打包一次，分机、片商的地址和暗号，都跟着机器走
- 片商的暗号不出现在浏览器里，也不出现在镜像里
- 没有外网，网站也起得来
- 镜像小下来，不用管理员的身份跑
- 阿杰想把后端单独拆出去，写清楚拆不拆，为什么
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `alley-cinema` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-cin-22.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-22';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\n什么都没动');
  process.exit(1);
};

if (!existsSync(root)) {
  mkdirSync(root);
  git(['init', '-q', '-b', branch]);
  git(['config', 'user.name', '我']);
  git(['config', 'user.email', 'practice@example.com']);
  git(['config', 'commit.gpgsign', 'false']);
  git(['config', 'core.autocrlf', 'false']);
} else {
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# alley-cinema')) stop('这里的 alley-cinema 不是这一组的项目');
  if (git(['branch', '--list', branch])) stop('已经有 ' + branch + ' 这条分支了，进去接着做：git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('alley-cinema 里有没提交的改动，先提交，或者用 git restore 还原：\n' + left);
  git(['switch', '-q', '--orphan', branch]);
}

const names = [];
const put = (name, text) => {
  mkdirSync(dirname(at(name)), { recursive: true });
  writeFileSync(at(name), text);
  names.push(name);
};
const change = (name, from, to) => put(name, readFileSync(at(name), 'utf8').replace(from, () => to));
const commit = (who, date, ...message) => {
  const time = date + 'T17:40:00+08:00';
  const email = { 阿杰: 'jie', 小棠: 'tang' }[who] ?? 'practice';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
.next/
next-env.d.ts
*.tsbuildinfo
.env
data/
`);
put('README.md', `# alley-cinema

巷尾电影院的网站。只有一个厅，六十个位子。

- \`npm install\`，然后 \`npm run dev\`，用浏览器打开 http://localhost:3000
- \`npm test\` 会先 \`npm run build\`，再把打好的网站开起来问，要等十几秒
`);
put('package.json', JSON.stringify({
  name: 'alley-cinema', private: true, type: 'module',
  scripts: { dev: 'next dev', build: 'next build', start: 'next start', test: 'next build && node --test "test/*.test.ts"' },
  dependencies: { next: '^16.4.6', react: '^19.3.1', 'react-dom': '^19.3.1' },
  devDependencies: { '@types/node': '^24.19.2', '@types/react': '^19.3.0', '@types/react-dom': '^19.3.0', typescript: '^6.0.3' },
}, null, 2) + '\n');
put('tsconfig.json', JSON.stringify({
  compilerOptions: {
    target: 'ES2023', lib: ['dom', 'dom.iterable', 'esnext'], strict: true, noEmit: true, esModuleInterop: true, skipLibCheck: true,
    module: 'esnext', moduleResolution: 'bundler', resolveJsonModule: true, isolatedModules: true, jsx: 'react-jsx', incremental: true,
    allowImportingTsExtensions: true, allowJs: true, plugins: [{ name: 'next' }], paths: { '@/*': ['./*'] },
  },
  include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts', '.next/dev/types/**/*.ts'],
  exclude: ['node_modules'],
}, null, 2) + '\n');
put('next.config.ts', `import type { NextConfig } from 'next';

const config: NextConfig = {
  // 没说要存的，每次现做；要存的，自己写明
  cacheComponents: true,
  // 跟上面那一样是一套，不写会一直提醒
  partialPrefetching: true,
  // 用 AI 工具开 npm run dev 的时候，别自己多写一个 AGENTS.md
  agentRules: false,
};
export default config;
`);
put('app/layout.tsx', `import type { ReactNode } from 'react';

export const metadata = { title: '巷尾电影院' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body style={{ fontFamily: 'system-ui', maxWidth: 640, margin: '2rem auto', padding: '0 1rem', lineHeight: 1.7 }}>{children}</body>
    </html>
  );
}
`);
put('test/site.ts', `import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';

// 把打好的网站开在一个空着的端口上，测试完关掉
export async function openSite(env: Record<string, string> = {}) {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address() as { port: number };
  probe.close();
  const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'], { stdio: 'ignore', env: { ...process.env, ...env } });
  child.unref();
  process.on('exit', () => { child.kill(); });
  const url = 'http://127.0.0.1:' + port;
  for (let i = 0; i < 100; i += 1) {
    if (await fetch(url).then(() => true, () => false)) return url;
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error('网站没有开起来');
}
`);

put('app/about.tsx', `'use client';

import { useEffect, useState } from 'react';

// 介绍在片商那边，要带上暗号去问
const partner = process.env.NEXT_PUBLIC_PARTNER_URL ?? 'http://localhost:4100';
const word = process.env.NEXT_PUBLIC_PARTNER_WORD ?? '';

export function About() {
  const [about, setAbout] = useState('正在问片商……');
  useEffect(() => {
    fetch(partner + '/about/1', { headers: { 'X-Word': word } })
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(String(res.status)))))
      .then(setAbout, () => setAbout('介绍暂时拿不到'));
  }, []);
  return <p>{about}</p>;
}
`);
put('app/page.tsx', `import { About } from './about';

export default function Home() {
  return (
    <main>
      <h1>今晚放《借来的雨伞》</h1>
      <About />
      <p>前台分机 {process.env.DESK_PHONE ?? '还没有写'}</p>
    </main>
  );
}
`);
put('scripts/partner.mjs', `// 扮片商那边的机器，开着别关：npm run partner。换一个门牌号：PORT=4200 npm run partner
import { createServer } from 'node:http';

const port = Number(process.env.PORT ?? 4100);
const free = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'X-Word' };

createServer((req, res) => {
  if (req.method === 'OPTIONS') return void res.writeHead(204, free).end();
  const known = req.headers['x-word'] === 'lianxi-anhao';
  console.log('来问了，暗号' + (known ? '对' : '不对'));
  if (!known) return void res.writeHead(401, free).end('不认识');
  res.writeHead(200, { ...free, 'Content-Type': 'text/plain; charset=utf-8' }).end('下雨天借出去一把伞，第二年春天才还回来。');
}).listen(port, () => console.log('片商那边开着，门牌号 ' + port));
`);
change('package.json', '"test":', '"partner": "node scripts/partner.mjs",\n    "test":');
put('Dockerfile', `FROM node:24-slim
WORKDIR /app
COPY . .
CMD ["npm", "start"]
`);
put('test/shop.test.ts', `import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { openSite } from './site.ts';

// 打包一次，搬到店里那台机器上：分机号、片商的地址，都是那边的
let url = '';
before(async () => {
  url = await openSite({ DESK_PHONE: '100' });
});

test('今晚放什么，看得到', async () => {
  assert.ok((await (await fetch(url)).text()).includes('借来的雨伞'), '没有片名');
});
`);
commit('阿杰', '2026-12-14', '介绍直接从片商拿，再写一个 Dockerfile');
writeFileSync(at('.env'), `# 阿杰自己电脑上用的，都是编的
DESK_PHONE=801
NEXT_PUBLIC_PARTNER_URL=http://localhost:4100
NEXT_PUBLIC_PARTNER_WORD=lianxi-anhao
`);
console.log('好了，进去看看：cd alley-cinema，现在在 ' + branch + ' 分支上');
```

运行 `node make-cin-22.mjs`。没有 `alley-cinema`，它就造一个；已经有的，它在里面另起一条分支 `cin-22`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的网站还开着，先停掉。

然后 `cd alley-cinema`，`npm install`，要联网，不花钱，装好在 Mac 上量过，是 380 MB 左右。它会顺手写一个 `package-lock.json`，提交进去，后面做镜像要用。`npm test` 会先打包，再把打好的开起来问，要等十几秒，应该 1 个全绿。

开两个终端，都在 `alley-cinema` 里。第一个扮片商，`npm run partner`，开着别关。第二个先 `npm run build`，再 `npm start`，打开 http://localhost:3000 。阿杰电脑上的那几样写在 `.env` 里，这个文件不提交。

做镜像要下载 `node:24-slim`，不花钱，放在电脑上占三百多 MB。做完的镜像用 `docker rmi alley-cinema:1` 删掉。

### 跳过小题

1. （第 1 步）`DESK_PHONE` 改成了 100，重启了，为什么还是 801？
2. （第 2 步）名字用 `NEXT_PUBLIC_` 开头，等于做了什么？
3. （第 3 步）镜像为什么分两段写？

### 学完能做到

- 说得出哪些值在打包时写死，哪些到了机器上才读，会把写死的改过来。
- 写一个分两段的 Dockerfile，检查里面没有不该有的东西。
- 用三句话判断一件事该留在 Next.js 里，还是放进单独的后端。

### 不讲

Docker 的基础（看“镜像和容器”和“写一个 Dockerfile”）、数据放在哪里（看“端口、数据卷和环境变量”）、自动部署（看“自动部署和回到上一版”）、几台机器一起跑、域名和 https。

### 依据

[Next.js：自己找机器跑](https://nextjs.org/docs/app/guides/self-hosting)、[环境变量](https://nextjs.org/docs/app/guides/environment-variables)、[output: standalone](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)、[用 Next.js 当后端](https://nextjs.org/docs/app/guides/backend-for-frontend)、[Docker：分几段做镜像](https://docs.docker.com/build/building/multi-stage/)、[.dockerignore](https://docs.docker.com/build/concepts/context/#dockerignore-files)

写这个主题的时候用的是 Next.js 16。跟装的版本一致的文档在 `node_modules/next/dist/docs` 里，拿不准先看那里。

镜像第二段是真的做出来、断着网跑过的，用的是外面打好的包。第一段里的 `npm ci` 和 `npm run build` 要联网下载，写的时候没有在镜像里跑过。这一段要是和你看到的不一样，以你看到的为准。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打包一次，用 `DESK_PHONE=100` 开起来看分机；再到 `.next/static` 里搜片商的暗号；有 Docker 的，把阿杰的镜像做出来看看里面 | 说得出分机、地址、暗号各是什么时候写死的 |
| 2 | 开分支 `fix-22`。先写三个测试，再把问片商搬回服务器，分机号等有人打开再读 | 三个测试从红到绿，一共 4 个；浏览器的脚本里搜不到暗号 |
| 3 | 改 `next.config.ts`，写 `.dockerignore`，把 `Dockerfile` 改成两段；做一个镜像，用两个分机号各开一次 | 同一个镜像，两次的分机号不一样；里面没有 `.env`，`id -un` 说的是 `node` |
| 4 | 给下面三件事各写三行：放在哪里，为什么，什么时候改主意。写进合并说明，回阿杰的评论 | 每一件都答了“谁要用、干多久、什么语言” |

第 4 步的三件事：

```text
甲  网页上写着还剩几个位子
乙  门口要装一台扫票机，别的公司做的，要来问这张票对不对
丙  每天夜里算账，要跑四十分钟；小周用 Python 写好了一半
```

### 每步怎么带（只给 AI 看）

`make-cin-22.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：阿杰说的是真的，他改了，也重启了。先照他做的做一遍，看到同一个 801。
- Mac 上 `DESK_PHONE=100 npm start`；Windows 的 PowerShell 是 `$env:DESK_PHONE='100'; npm start`，看完 `Remove-Item Env:DESK_PHONE`。
- 打包的那张表里，`/` 前面是 `○`，意思是做好了放着。做好的那一刻读到的是 801。
- 暗号：在 `.next/static` 里搜 `lianxi-anhao`，搜得到。介绍是客人的浏览器自己去问的，地址印的是 `localhost:4100`，客人的 `localhost`，是客人自己的电脑。
- 有 Docker 的：`docker build -t alley-cinema:ajie .`，看大小，再 `docker run --rm alley-cinema:ajie cat .env`。写的时候做出来八百多 MB，`.env` 整个在里面。Mac 上做的，开起来还会先下载两个包，因为装在 Mac 上的零件，在镜像里不能用；断了网，它打印 `Ready`，然后问什么都不答，老板遇到的就是这个。看完 `docker rmi alley-cinema:ajie`。
- 提示：① 三样东西，分别是在哪个文件里读的？ ② 哪些在服务器上，哪些在浏览器里？
- 过关前问：把 `DESK_PHONE` 改名叫 `NEXT_PUBLIC_DESK_PHONE`，会好吗？
- 参考答案：不会，一样在打包时写死，还多印了一份到浏览器里。

**第 2 步**
- 先讲：测试把“搬家”做一遍：用 `.env` 里阿杰的那几样打包，再用店里的那几样开起来。
- 三个测试：分机是 100；介绍是从店里的片商问来的；`.next/static` 里没有老地址和暗号。
- 必讲：问片商搬到 `lib/partner.ts`，在服务器上问，名字去掉 `NEXT_PUBLIC_`，变成 `PARTNER_URL` 和 `PARTNER_WORD`。`.env` 里的名字也要跟着改，别忘了。
- 分机放进一个小组件，先 `await connection()` 再读，外面包 `<Suspense>`。片名照样先做好，只有这一小块等人来。
- 暗号已经印出去过了，改代码不够，真的项目要请片商换一个。
- 提示：① 旧的 `app/about.tsx` 整个可以删。 ② 测试里的片商只认 `dianli-anhao`，所以暗号拿错了也会红。
- 过关前问：那 `NEXT_PUBLIC_` 什么时候该用？
- 参考答案：浏览器一定要知道，给谁看到都没关系，而且每个地方都一样的，比如统计用的网站编号。

**第 3 步**
- 先讲：`output: 'standalone'` 会把跑起来要用的单独挑到 `.next/standalone`，写的时候是五十 MB 上下。开它用 `node server.js`，不用 `npm start`，所以 `test/site.ts` 里开网站的那一行也要跟着改。
- 必讲：它不带 `.next/static`，要自己多搬一次，忘了，网页有字，按什么都没反应。`HOSTNAME=0.0.0.0` 是让外面进得来。`USER node` 是不用管理员的身份。
- 必讲：打包的时候要是旁边有 `.env`，它会被一起挑进 `.next/standalone`。所以 `.dockerignore` 里的 `.env*` 不能省。
- 做：`docker build -t alley-cinema:1 .`，再开：

```bash
docker run --rm -p 3000:3000 -e DESK_PHONE=100 -e PARTNER_URL=http://host.docker.internal:4100 -e PARTNER_WORD=lianxi-anhao alley-cinema:1
```

- `host.docker.internal` 是容器里找自己电脑的名字，Docker Desktop 有。在店里，写片商真的地址。换一个分机号再开一次，不要重新做镜像。
- 检查：`docker run --rm alley-cinema:1 ls -a`，没有 `.env`；`docker run --rm alley-cinema:1 id -un`，是 `node`。大小请他和 `node:24-slim` 比：写的时候，多出来的大概六十 MB。
- 没有 Docker 的：写好 Dockerfile，逐行说给你听。没有跑过就说没有跑过。
- 提示：① `package-lock.json` 提交了没有？没有它，`npm ci` 不干活。 ② 改一行代码再做一次，`npm ci` 那一步是不是跳过了？
- 过关前问：暗号在 `-e` 后面写着，会不会留在什么地方？
- 参考答案：会留在终端的历史里，看得到这台机器容器设置的人也看得到。练习里是编的，没关系；真的项目，交给放密钥的地方，由它在开的时候递进去。

**第 4 步**
- 先讲：不讲哪种高级，只问三句：除了这个网站还有谁要用，要干多久，非得用别的语言吗。
- 甲：留在 Next.js，服务器组件直接去拿。不用先写一个接口再自己问自己，多跑一趟。
- 乙：别的公司的机器要用，得有一个说好了就不乱改的接口。可以先写成同一个网站里的 Route Handler，一样能用。什么时候改主意：网站一天更新三次，每次重启，门口都扫不了票，那就搬出去。
- 丙：单独的程序，到点自己跑，不放在网页的请求里。四十分钟，没有人会等，网站一重启它也断了。它是 Python，也不必改写成 TypeScript。
- 他的答案跟上面不一样，只要三句都答了，说得出什么时候改主意，就算过。
- 你扮阿杰，留一条：“既然都要动了，干脆前后端分开吧。后端单独一个，以后做手机应用也能用，早晚的事。”
- 必讲：对了一半。真有第二个客人的时候，分开是对的，扫票机就是一个。可是现在就全拆，每改一个字段要改两边、发两次，登录、出错、地址都要多弄一套。先把规矩那部分留在 `lib` 里，不和页面混在一起，等手机应用真的要做了，搬得动。
- 过关前问：拆开以后，浏览器直接去问后端，还是由 Next.js 在服务器上问？
- 参考答案：两种都有人用。由 Next.js 问，暗号不出门，也不用管跨域，多转一手；直接问，少转一手，登录和跨域要在后端那边管好。

### 跳过小题的答案（只给 AI 看）

1. 那一页在打包的时候就做好了，读到的是打包那台电脑上的 801，开的时候只是端出来。
2. 把值印进送给浏览器的脚本里，谁都看得到，也改不动了。
3. 第一段要装工具、打包，东西很多；第二段只拿做好的，小，干净，也不带打包用的东西。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`lib/partner.ts`：

```ts
import 'server-only';

// 在服务器上问，地址和暗号都是那台机器自己的，客人看不到
export async function askAbout() {
  const url = (process.env.PARTNER_URL ?? 'http://localhost:4100') + '/about/1';
  const res = await fetch(url, { headers: { 'X-Word': process.env.PARTNER_WORD ?? '' }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('片商那边回了 ' + res.status);
  return res.text();
}
```

`app/page.tsx`，`app/about.tsx` 删掉：

```tsx
import { connection } from 'next/server';
import { Suspense } from 'react';
import { askAbout } from '@/lib/partner';

async function About() {
  await connection();
  const about = await askAbout().catch((error) => {
    console.error(error);
    return '介绍暂时拿不到';
  });
  return <p>{about}</p>;
}

// 先等有人打开，再读分机号。不等这一下，读到的就是打包那台电脑上的
async function Desk() {
  await connection();
  return <p>前台分机 {process.env.DESK_PHONE ?? '还没有写'}</p>;
}

export default function Home() {
  return (
    <main>
      <h1>今晚放《借来的雨伞》</h1>
      <Suspense fallback={<p>正在问片商……</p>}><About /></Suspense>
      <Suspense fallback={<p>前台分机……</p>}><Desk /></Suspense>
    </main>
  );
}
```

`next.config.ts`：

```ts
import type { NextConfig } from 'next';

const config: NextConfig = {
  // 跑起来要用的，单独挑到 .next/standalone
  output: 'standalone',
  // 没说要存的，每次现做；要存的，自己写明
  cacheComponents: true,
  // 跟上面那一样是一套，不写会一直提醒
  partialPrefetching: true,
  // 用 AI 工具开 npm run dev 的时候，别自己多写一个 AGENTS.md
  agentRules: false,
};
export default config;
```

`.dockerignore`：

```text
node_modules
.next
.git
.env*
data
```

`Dockerfile`：

```dockerfile
# 第一间：装东西，打包。做完就不要了
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# 第二间：只搬跑起来要用的
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
CMD ["node", "server.js"]
```

`test/site.ts`：

```ts
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';

// 把打好的网站开在一个空着的端口上，测试完关掉
export async function openSite(env: Record<string, string> = {}) {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address() as { port: number };
  probe.close();
  const child = spawn(process.execPath, ['.next/standalone/server.js'], { stdio: 'ignore', env: { ...process.env, PORT: String(port), HOSTNAME: '127.0.0.1', ...env } });
  child.unref();
  process.on('exit', () => { child.kill(); });
  const url = 'http://127.0.0.1:' + port;
  for (let i = 0; i < 100; i += 1) {
    if (await fetch(url).then(() => true, () => false)) return url;
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error('网站没有开起来');
}
```

`test/shop.test.ts`：

```ts
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { openSite } from './site.ts';

// 打包一次，搬到店里那台机器上：分机号、片商的地址，都是那边的
let url = '';
const partner = createServer((req, res) => {
  if (req.headers['x-word'] !== 'dianli-anhao') return void res.writeHead(401).end();
  res.end('店里问来的故事');
});
before(async () => {
  await new Promise<void>((done) => { partner.listen(0, '127.0.0.1', done); });
  const { port } = partner.address() as AddressInfo;
  url = await openSite({ DESK_PHONE: '100', PARTNER_URL: 'http://127.0.0.1:' + port, PARTNER_WORD: 'dianli-anhao' });
});
after(() => { partner.close(); partner.closeAllConnections(); });

test('今晚放什么，看得到', async () => {
  assert.ok((await (await fetch(url)).text()).includes('借来的雨伞'), '没有片名');
});

test('分机号跟着机器走，不用重新打包', async () => {
  const page = (await (await fetch(url)).text()).replaceAll('<!-- -->', '');
  assert.ok(page.includes('前台分机 100'), '还不是店里的分机');
});

test('片商的地址和暗号也跟着机器走', async () => {
  assert.ok((await (await fetch(url)).text()).includes('店里问来的故事'), '没有问到店里的片商');
});

test('送给浏览器的脚本里，没有片商的地址和暗号', () => {
  const folder = '.next/static';
  const scripts = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((name) => name.endsWith('.js'));
  assert.ok(scripts.length > 0, '没有找到脚本');
  for (const name of scripts) {
    const script = readFileSync(folder + '/' + name, 'utf8');
    assert.ok(!script.includes('localhost:4100') && !script.includes('lianxi-anhao'), name + ' 里有');
  }
});
```

回阿杰：“扫票机那个接口，我照你说的单独想过了，先放在网站里，写成一个地址不乱改的接口。算账的不放进来，自己到点跑。别的先不拆，拿数据的都在 `lib` 里，真要做手机应用了，搬它就行。”

### 常见错误（只给 AI 看）

- 给店里再打一个包。每台机器一个镜像，测过的和跑着的就不是同一个了。
- 把 `.env` 从镜像里 `RUN rm` 掉。前面那一层里还有。
- 忘了搬 `.next/static`，自己看着有字，就当好了。
- 把暗号写成 Dockerfile 里的 `ENV` 或者 `ARG`。
- 因为以后可能要用，先拆成三个服务。

### 讲清楚

1. 用一分钟讲给老板听：为什么改了设置没有用，现在为什么同一个包裹搬到哪里都对？
2. 英文试一句：When would you add a separate back end to a Next.js app?

答案要点（只给 AI 看）：

1. 以前分机号是装箱的时候印上去的，搬到店里也改不了；现在箱子上只写“到了看墙上那张表”，所以同一个箱子，在哪里打开，就用哪里的号。不说“环境变量”也讲得通。
2. I start with one app and keep the business rules in their own folder. I'd split when something other than the website needs the same data and has its own release schedule, when the work runs far longer than a web request, or when it has to be in another language, like a Python job. Splitting early costs two deployments, another sign-in to handle, and a contract to keep in sync, so I want a real reason first.

### 下一个主题

六张票里，挑一张你做得最不顺的，隔两天再做一次，这次不看答案。
