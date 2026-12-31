---
name: 登录和要登录的页面：看门的站在哪里
line: 页面上写着“请先登录”，源代码里躺着王阿姨的手机尾号。
need: 知道 cookie 和登录大概怎么回事，写过服务器组件，会开 Git 分支、提交
time: 约 60 分钟
out: 一个都要从它那里过的文件，和四个新测试
where: alley-cinema
checked: 2026-12-30
---
## 讲解

你住的小区，大门口有保安。

有一天你去取快递。快递间在大门里面，架子上几百个箱子，门开着，没有人。你报了手机尾号，自己找，自己拿走。

拿的时候你忽然想到，旁边那一箱，也可以拿走。

保安在大门口站得笔直，他真的查过你的门卡。

### 大门只知道你进来了

门卡说明你住在这个小区。它不说明三号架上那个箱子是你的。

这是两个问题。**你是谁**，登录的时候问一次，以后看 cookie 就知道。**这一样东西是不是你的**，每拿一样，都要问一次。

快递寄到了，手机上收到一个链接，最后几位是单号。把末尾那个数改大一个，谁都会。登录了，查过了，是住户。然后他看到了楼上买的是什么。

### 门帘不是门

大门还有一个毛病。

在 Next.js 里，一组页面可以共用一个外框，叫 `layout`。很多人把看门的写在外框里：没有登录，就不把里面那一页放出来，只写一句“请先登录”。

看起来是关上了。其实它是一块门帘。里面那一页照样在服务器上跑，照样去查了数据，做好的东西跟着网页一起送出去了，只是没有摆在看得见的地方。

打开源代码，掀一下帘子就行。

换一页的时候，外框多半也不会重新跑一次。它就不是用来看门的。

### 站到架子旁边

那保安该站哪里？站在快递间里，手搭在架子上。

谁要拿，先看手机，再看箱子上的名字，两个对上了，由他递给你。你不用进去，也看不到别人的箱子。

写成代码，就是把“拿数据”和“问一句”放进同一个函数。页面不能自己去翻架子，只能找它要。

```js
const shelf = [
  { id: 1, owner: '楼上老张', what: '鱼竿' },
  { id: 2, owner: '三楼小李', what: '猫砂' },
];

const fromShelf = (id) => shelf.find((box) => box.id === id);
const handOver = (who, id) => shelf.find((box) => box.id === id && box.owner === who);

console.log('自己去翻：', fromShelf(1).what);
console.log('找他要：', handOver('三楼小李', 1));
console.log('找他要自己的：', handOver('三楼小李', 2).what);
```

打印出来：

```text
自己去翻： 鱼竿
找他要： undefined
找他要自己的： 猫砂
```

不是他的，就说没有。不说“有，但是不给你”，那等于告诉他，这个号是真的。

### 退货也从这里过

看，要问。退、改、删，更要问。

按钮在要登录的页面里，不等于只有登录的人才按得到。上一个主题说过，服务器动作就是一次谁都能发的请求，它不经过那一页，也就不经过门帘。所以动作里也得找架子旁边的那个人，同一个人，同一句话。

那大门口的保安呢，撤掉吗？

留着。没有卡的人，在大门口就请他去登记，省得走到快递间白跑一趟。只是别指望他认得箱子。

后来快递间换了柜子，扫一下，弹开一格。旁边那一格，怎么拽都拽不开。

## 主题 · 登录和要登录的页面：看门的站在哪里

### 开始前问

1. 你做过的网站，是在哪里看有没有登录的？
2. 做过这一组前面的主题吗，`alley-cinema` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`alley-cinema` 是巷尾电影院的网站，电影院、电影、人、票、口令都是编的。登录是阿杰照着规矩写的：口令只存算过的，cookie 里只放一个随机的编号。今天的票：

```text
CIN-16  李先生看到了王阿姨的票

李先生：我想看自己那张，网址最后打错了一个数，出来的是别人的，还有手机尾号。

小棠（前台）：王阿姨说她的票被退了，她没有退过。

阿杰：可是“我的票”下面都要登录的啊，layout 里看着呢。我退出来试过，页面上只有“请先登录”。

做完的样子：
- 只看得到自己的票，把号改成别人的，跟没有这张票一样
- 没有登录的，页面上没有，源代码里也没有
- 只退得掉自己的票，没有登录的什么也退不掉
- 自己的票照样看，照样退
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `alley-cinema` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-cin-16.mjs`，把下面这段原样存进去：

```js
import { randomBytes, scryptSync } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-16';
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

put('test/form.ts', `// 不开浏览器，也不靠网页上的脚本，像一个最普通的表单那样交上去
const unquote = (text: string) => text.replaceAll('&quot;', '"').replaceAll('&amp;', '&');
type Who = { cookie?: string; sendAs?: string };

// cookie 是谁打开的网页，sendAs 是谁交的表单，不写就是同一个人
export async function post(url: string, fields: Record<string, string>, { cookie = '', sendAs = cookie }: Who = {}) {
  const page = await (await fetch(url, { headers: { Cookie: cookie } })).text();
  const html = /<form[\\s\\S]*?<\\/form>/.exec(page)?.[0] ?? '';
  const form = new FormData();
  for (const [input] of html.matchAll(/<input[^>]*>/g)) {
    const name = /name="([^"]*)"/.exec(input)?.[1];
    if (name) form.set(unquote(name), unquote(/value="([^"]*)"/.exec(input)?.[1] ?? ''));
  }
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return fetch(url, { method: 'POST', body: form, redirect: 'manual', headers: { Origin: new URL(url).origin, Cookie: sendAs } });
}

// 服务器回的那句话，和网页一起送回来，夹在脚本里
export async function submit(url: string, fields: Record<string, string>, who: Who = {}) {
  const found = /push\\(\\[2,([\\s\\S]*?)\\]\\)<\\/script>/.exec(await (await post(url, fields, who)).text());
  return found ? JSON.parse(found[1])[0] : null;
}
`);

put('lib/store.ts', `import 'server-only';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export type Person = { id: number; name: string; salt: string; hash: string };
export type Ticket = { id: number; personId: number; film: string; seat: string; phone: string; cancelled?: true };
type Store = { people: Person[]; sessions: Record<string, number>; tickets: Ticket[] };

const file = () => process.env.MEMBERS_FILE ?? 'data/members.json';

export const read = (): Store => {
  if (!existsSync(/* turbopackIgnore: true */ file())) return { people: [], sessions: {}, tickets: [] };
  return JSON.parse(readFileSync(/* turbopackIgnore: true */ file(), 'utf8'));
};
export const write = (store: Store) => writeFileSync(file(), JSON.stringify(store, null, 2) + '\\n');
`);
put('lib/session.ts', `import 'server-only';
import { randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { read, write } from './store';

// 对得上，就记下一次登录，把编号放进 cookie。cookie 里只有编号，是谁，记在我们这边
export async function signIn(name: string, word: string) {
  const store = read();
  const person = store.people.find((p) => p.name === name);
  if (!person) return false;
  if (!timingSafeEqual(scryptSync(word, person.salt, 32), Buffer.from(person.hash, 'hex'))) return false;
  const session = randomUUID();
  write({ ...store, sessions: { ...store.sessions, [session]: person.id } });
  // 放到网上去，还要加 secure: true，只走 https。这里在自己电脑上，先不加
  (await cookies()).set('session', session, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 });
  return true;
}

export async function currentPerson() {
  const session = (await cookies()).get('session')?.value;
  const { people, sessions } = read();
  const person = people.find((p) => session !== undefined && Object.hasOwn(sessions, session) && p.id === sessions[session]);
  return person ? { id: person.id, name: person.name } : null;
}
`);
put('app/actions.ts', `'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { signIn } from '@/lib/session';
import { read, write } from '@/lib/store';

export async function enter(_before: string, form: FormData) {
  if (!(await signIn(String(form.get('name')), String(form.get('word'))))) return '名字或者口令不对';
  redirect('/my');
}

export async function cancel(_before: string, form: FormData) {
  const store = read();
  const ticket = store.tickets.find((t) => t.id === Number(form.get('id')));
  if (!ticket) return '没有这张票';
  ticket.cancelled = true;
  write(store);
  revalidatePath('/my', 'layout');
  return '退好了';
}
`);
put('app/page.tsx', `import Link from 'next/link';

export default function Home() {
  return (
    <main>
      <h1>巷尾电影院</h1>
      <p><Link href="/my">我的票</Link></p>
    </main>
  );
}
`);
put('app/ask-form.tsx', `'use client';

import { type ReactNode, useActionState } from 'react';

type Action = (before: string, form: FormData) => Promise<string>;

export function AskForm({ action, button, children }: { action: Action; button: string; children: ReactNode }) {
  const [says, submit, waiting] = useActionState(action, '');
  return (
    <form action={submit}>
      {children}
      <button disabled={waiting}>{button}</button>
      <p role="status">{says}</p>
    </form>
  );
}
`);
put('app/sign-in/page.tsx', `import { enter } from '../actions';
import { AskForm } from '../ask-form';

export default function SignIn() {
  return (
    <main>
      <h1>登录</h1>
      <AskForm action={enter} button="进来">
        <p><label>名字 <input name="name" required autoComplete="username" /></label></p>
        <p><label>口令 <input name="word" type="password" required autoComplete="current-password" /></label></p>
      </AskForm>
    </main>
  );
}
`);
put('app/my/layout.tsx', `import Link from 'next/link';
import { type ReactNode, Suspense } from 'react';
import { currentPerson } from '@/lib/session';

// 这下面的页面都要登录，在这里一起看着
async function Door({ children }: { children: ReactNode }) {
  const person = await currentPerson();
  if (!person) return <p>请先<Link href="/sign-in">登录</Link></p>;
  return <><p>{person.name}，你好</p>{children}</>;
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main>
      <h1>我的票</h1>
      <Suspense fallback={<p>正在找……</p>}><Door>{children}</Door></Suspense>
    </main>
  );
}
`);
put('app/my/page.tsx', `import Link from 'next/link';
import { currentPerson } from '@/lib/session';
import { read } from '@/lib/store';

export default async function MyTickets() {
  const person = await currentPerson();
  const mine = read().tickets.filter((ticket) => ticket.personId === person?.id);
  return <ul>{mine.map((t) => <li key={t.id}><Link href={'/my/' + t.id}>{t.film}，{t.seat}</Link></li>)}</ul>;
}
`);
put('app/my/[id]/page.tsx', `import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { cancel } from '@/app/actions';
import { AskForm } from '@/app/ask-form';
import { read } from '@/lib/store';

export default async function OneTicket({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  const ticket = read().tickets.find((t) => t.id === Number(id));
  if (!ticket) notFound();
  return (
    <>
      <h2>{ticket.film}</h2>
      <p>{ticket.seat}，手机尾号 {ticket.phone}{ticket.cancelled && '，已经退了'}</p>
      <AskForm action={cancel} button="退票"><input type="hidden" name="id" value={ticket.id} /></AskForm>
    </>
  );
}
`);
put('test/my.test.ts', `import assert from 'node:assert/strict';
import { randomBytes, scryptSync } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, beforeEach, test } from 'node:test';
import { post, submit } from './form.ts';
import { openSite } from './site.ts';

const file = join(mkdtempSync(join(tmpdir(), 'alley-cinema-')), 'members.json');
const person = (id: number, name: string, word: string) => {
  const salt = randomBytes(16).toString('hex');
  return { id, name, salt, hash: scryptSync(word, salt, 32).toString('hex') };
};
const people = [person(1, '甲', 'ceshi-jia'), person(2, '乙', 'ceshi-yi')];
const cancelled = (id: number) => JSON.parse(readFileSync(file, 'utf8')).tickets.find((t: { id: number }) => t.id === id).cancelled === true;

let url = '';
const open = async (path: string, cookie = '') => (await fetch(url + path, { headers: { Cookie: cookie } })).text();
before(async () => { url = await openSite({ MEMBERS_FILE: file }); });
beforeEach(() => writeFileSync(file, JSON.stringify({
  people,
  sessions: { jia: 1, yi: 2 },
  tickets: [{ id: 1, personId: 1, film: '片子', seat: '一排一座', phone: '1111' }, { id: 2, personId: 2, film: '片子', seat: '二排二座', phone: '2222' }],
})));

test('登录以后，看得到自己的票', async () => {
  const res = await post(url + '/sign-in', { name: '甲', word: 'ceshi-jia' });
  const cookie = res.headers.getSetCookie()[0].split(';')[0];
  assert.ok((await open('/my', cookie)).includes('一排一座'), '看不到');
});

test('口令不对，进不来', async () => {
  assert.equal(await submit(url + '/sign-in', { name: '甲', word: 'luanxie' }), '名字或者口令不对');
});

test('自己的票，退得掉', async () => {
  await post(url + '/my/1', {}, { cookie: 'session=jia' });
  assert.equal(cancelled(1), true);
});
`);
const members = () => {
  const person = (id, name, word) => {
    const salt = randomBytes(16).toString('hex');
    return { id, name, salt, hash: scryptSync(word, salt, 32).toString('hex') };
  };
  return {
    people: [person(1, '李先生', 'yusan-yusan'), person(2, '王阿姨', 'huanggua-huanggua')],
    sessions: {},
    tickets: [
      { id: 1, personId: 1, film: '借来的雨伞', seat: '3 排 5 座', phone: '0012' },
      { id: 2, personId: 1, film: '夜班公交', seat: '1 排 2 座', phone: '0012' },
      { id: 3, personId: 2, film: '借来的雨伞', seat: '6 排 1 座', phone: '0013' },
    ],
  };
};
commit('阿杰', '2026-12-10', '可以登录，看自己的票，也可以退');
mkdirSync(at('data'), { recursive: true });
writeFileSync(at('data/members.json'), JSON.stringify(members(), null, 2) + '\n');
console.log('好了，进去看看：cd alley-cinema，现在在 ' + branch + ' 分支上');
```

运行 `node make-cin-16.mjs`。没有 `alley-cinema`，它就造一个；已经有的，它在里面另起一条分支 `cin-16`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的网站还开着，先停掉。

然后 `cd alley-cinema`，`npm install`，要联网，不花钱，装好在 Mac 上量过，是 380 MB 左右。`npm test` 会先打包，再把打好的开起来问，要等十几秒，应该 3 个全绿。

先 `npm run build`，再 `npm start` 开着，打开 http://localhost:3000 。两个编出来的人可以登录：李先生，口令 `yusan-yusan`；王阿姨，口令 `huanggua-huanggua`。李先生的票是 1 号和 2 号，王阿姨的是 3 号。都记在 `data/members.json` 里。**别在这里用你自己真的口令。**

### 跳过小题

1. （第 1 步）只在 `layout` 里查是不是会员，不是就只写“请先开通”，里面那篇文章漏得出去吗？
2. （第 2 步）登录过了，为什么每拿一张票还要再问一次？
3. （第 3 步）退票的按钮在要登录的页面里，动作里还要再问吗？

### 学完能做到

- 分得清“你是谁”和“这是不是你的”，说得出 `layout` 为什么看不住门。
- 把拿数据和问一句放在同一个地方，看、改都从那里过。
- 用测试扮成别人、扮成没登录的人，看拿不拿得到。

### 不讲

口令怎么存（看“密码怎么存”）、cookie 和登录怎么记住（看“Session 和 cookie”）、用 Google 登录、店员能看所有票这样的角色、现成的登录服务。真的项目里，登录这一段常常用现成的库，这个主题讲的看门，用了库也得自己写。

### 依据

[Next.js：登录和权限](https://nextjs.org/docs/app/guides/authentication)、[Next.js：开着 Cache Components 的登录](https://nextjs.org/docs/app/guides/authentication-with-cache-components)、[Next.js：数据安全](https://nextjs.org/docs/app/guides/data-security)、[Next.js：proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)、[OWASP：越权访问](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)

写这个主题的时候用的是 Next.js 16。跟装的版本一致的文档在 `node_modules/next/dist/docs` 里，拿不准先看那里。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用李先生登录，打开 `/my/3`。再开一个无痕窗口，不登录，打开 `/my/3`，看源代码 | 两个洞都亲眼看到，说得出各是哪个文件放过去的 |
| 2 | 开分支 `fix-16`。先写两个看票的测试，再写 `lib/my-tickets.ts`，看票都从它过，`layout` 只管打招呼 | 两个测试从红到绿；没登录的打开 `/my/3`，去了登录页，源代码里没有 `0013` |
| 3 | 再写两个退票的测试：李先生把号改成别人的，没登录的直接交上来。退票也从 `lib/my-tickets.ts` 过 | 测试 7 个全绿；自己的票照样退得掉，页面上写着“已经退了” |
| 4 | 照阿杰的想法写一个 `proxy.ts`，在旧代码上跑一次测试，数一数它拦住几个；写合并说明，回他的评论 | 说得出它拦住哪两个，拦不住哪两个 |

### 每步怎么带（只给 AI 看）

`make-cin-16.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。口令都是编的，他要是想换成自己平时用的，请他别这么做。

**第 1 步**
- 先讲：两个洞不一样，分开看。
- 第一个：李先生登录了，打开 `/my/3`，王阿姨的票整张在页面上。`app/my/[id]/page.tsx` 拿着号就去找，从头到尾没有问过是谁。
- 第二个：没有登录，页面上只有“请先登录”，源代码里搜 `0013`，搜得到。`layout.tsx` 只是没有把里面那一页摆出来，那一页已经在服务器上做好了，跟着送出来。
- 提示：① 要看的是“查看网页源代码”，不是开发者工具里的元素。 ② 把 `layout.tsx` 整个读一遍，哪一行决定摆不摆出来？ ③ 列表那一页 `/my` 有没有这个毛病？它自己按人找过，所以没有。
- 过关前问：王阿姨的票，是怎么被退掉的？先猜。
- 参考答案：可能是李先生在她那一页按了退票，也可能是谁直接把退票的请求交上来，号写 3。动作里没有问过是谁，两种都行得通，光看现在的记录分不出来。

**第 2 步**
- 先讲：以后页面不许自己去翻 `lib/store.ts`，只能找 `lib/my-tickets.ts` 要。
- 必讲：里面有一个 `me()`，先问是谁，没有登录就 `redirect('/sign-in')`。`myTickets()` 只在他的票里挑，`myTicket(id)` 从 `myTickets()` 里再找，所以不会有哪一条路忘了问。
- 递出去的，也一样一样挑，不要把 `personId` 一起递出去。
- 不是他的，返回 `null`，页面用 `notFound()`，和真的没有这张票一模一样。
- `layout.tsx` 改成只打招呼。`{children}` 从 `Door` 里搬出来，自己包一个 `<Suspense>`。
- 提示：① 测试里扮谁，就在 `Cookie` 上写谁，`session=jia` 已经在文件里登记好了。 ② 断言用 `!page.includes(…)`，加一句话。 ③ 没登录的那个测试，找的是源代码，不是页面上写了什么。
- 过关前问：店里以后多一个“我的收藏”页面，新来的同事会不会忘了问？
- 参考答案：他要拿票，只能找 `my-tickets.ts`，忘不了。他要是另外写一个地方去拿别的，还是会忘，所以那一份数据也要有自己的看门人，看合并请求的人要盯这一点。

**第 3 步**
- 先讲：动作不经过页面。先写测试看它红。
- 两个测试：李先生打开自己的 1 号，交上来的时候把号改成 2；没有登录，把一张别人打开过的表单直接交上来。
- `cancelMyTicket(id)` 里先 `me()`，再用号和人一起找，找不到就说“没有这张票”。
- 退完用 `revalidatePath('/my', 'layout')`，列表和单张都重新拿。这份代码里原来就是它，别换成 `refresh()`：写这个主题的时候试过，在这个带 `[id]` 的页面上，换了以后那句“已经退了”不会马上出来。
- 提示：① 浏览器里也能试：开发者工具里把隐藏的 `id` 改成 3，再按退票。 ② 先找票，再看是不是他的，和一次就用两个条件找，哪一种不容易漏？
- 过关前问：找不到的时候，要不要说“这张票不是你的”？
- 参考答案：不说。说了，他就知道 3 号是真的，可以一个一个试下去。

**第 4 步**
- 先讲：阿杰说：“那就写一个 `proxy.ts`，没有登录的一律请去登录，一处搞定，不用每个函数都问。”先别回，照他说的试一次。
- 怎么试：先提交好自己的，再 `git switch -c try-proxy`，用 `git restore --source cin-16 app lib` 把 `app` 和 `lib` 换回原来的，加上 `proxy.ts`，跑测试。试完提交或者扔掉都行，回到 `fix-16`。Next.js 16 里它叫 `proxy.ts`，以前叫 `middleware.ts`。
- 结果：没登录的两个绿了，改号码的两个还是红的。它只看有没有 cookie，不知道箱子是谁的。
- 必讲：对了一半。一处拦住没登录的，这很好，走得也快，可以加在外面。可是它连 cookie 是真是假都没有问，随便写一个就过去了。真正算数的，还是拿数据的那一句。
- 过关前问：回小棠的时候，除了修好了，还要说什么？
- 参考答案：王阿姨那张票要给她恢复，跟她说一声对不起。她的手机尾号被别人看到过，要告诉她。再请老板决定，要不要翻一翻记录，看还有谁的票被别人打开过。

### 跳过小题的答案（只给 AI 看）

1. 漏得出去。里面那一页自己跑过了，做好的内容跟着网页送出来，`layout` 只是没有把它摆出来。
2. 登录只说明他是谁，不说明这张票是他的。
3. 要。动作是单独一次请求，不经过那一页，也不经过 `layout`。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`lib/my-tickets.ts`：

```ts
import 'server-only';
import { redirect } from 'next/navigation';
import { currentPerson } from './session';
import { read, type Ticket, write } from './store';

// 要看票、要退票，都从这里过。每一个都先问你是谁，再只在你的票里找
async function me() {
  const person = await currentPerson();
  if (!person) redirect('/sign-in');
  return person;
}

const show = ({ id, film, seat, phone, cancelled }: Ticket) => ({ id, film, seat, phone, cancelled: cancelled === true });

export async function myTickets() {
  const { id: personId } = await me();
  return read().tickets.filter((ticket) => ticket.personId === personId).map(show);
}

export async function myTicket(id: number) {
  return (await myTickets()).find((ticket) => ticket.id === id) ?? null;
}

export async function cancelMyTicket(id: number) {
  const { id: personId } = await me();
  const store = read();
  const ticket = store.tickets.find((t) => t.id === id && t.personId === personId);
  if (!ticket) return false;
  ticket.cancelled = true;
  write(store);
  return true;
}
```

`app/actions.ts`：

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cancelMyTicket } from '@/lib/my-tickets';
import { signIn } from '@/lib/session';

export async function enter(_before: string, form: FormData) {
  if (!(await signIn(String(form.get('name')), String(form.get('word'))))) return '名字或者口令不对';
  redirect('/my');
}

export async function cancel(_before: string, form: FormData) {
  if (!(await cancelMyTicket(Number(form.get('id'))))) return '没有这张票';
  revalidatePath('/my', 'layout');
  return '退好了';
}
```

`app/my/layout.tsx`：

```tsx
import Link from 'next/link';
import { type ReactNode, Suspense } from 'react';
import { currentPerson } from '@/lib/session';

// 只管打招呼，不管看门。看门的在 lib/my-tickets.ts
async function Hello() {
  const person = await currentPerson();
  return <p>{person ? person.name + '，你好' : <Link href="/sign-in">登录</Link>}</p>;
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main>
      <h1>我的票</h1>
      <Suspense fallback={<p>……</p>}><Hello /></Suspense>
      <Suspense fallback={<p>正在找……</p>}>{children}</Suspense>
    </main>
  );
}
```

`app/my/page.tsx`：

```tsx
import Link from 'next/link';
import { myTickets } from '@/lib/my-tickets';

export default async function MyTickets() {
  const mine = await myTickets();
  return <ul>{mine.map((t) => <li key={t.id}><Link href={'/my/' + t.id}>{t.film}，{t.seat}</Link></li>)}</ul>;
}
```

`app/my/[id]/page.tsx`：

```tsx
import { notFound } from 'next/navigation';
import { cancel } from '@/app/actions';
import { AskForm } from '@/app/ask-form';
import { myTicket } from '@/lib/my-tickets';

export default async function OneTicket({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = await myTicket(Number(id));
  if (!ticket) notFound();
  return (
    <>
      <h2>{ticket.film}</h2>
      <p>{ticket.seat}，手机尾号 {ticket.phone}{ticket.cancelled && '，已经退了'}</p>
      <AskForm action={cancel} button="退票"><input type="hidden" name="id" value={ticket.id} /></AskForm>
    </>
  );
}
```

`test/my.test.ts` 后面加上：

```ts
test('把网址里的号改成别人的，什么也看不到', async () => {
  const page = await open('/my/2', 'session=jia');
  assert.ok(!page.includes('2222') && !page.includes('二排二座'), '看到乙的票了');
});

test('没有登录的，源代码里也什么都没有', async () => {
  const page = await open('/my/1');
  assert.ok(!page.includes('1111') && !page.includes('一排一座'), '甲的票在源代码里');
});

test('退别人的票，退不掉', async () => {
  await post(url + '/my/1', { id: '2' }, { cookie: 'session=jia' });
  assert.equal(cancelled(2), false);
});

test('没有登录，直接把退票交上来，退不掉', async () => {
  await post(url + '/my/1', {}, { cookie: 'session=jia', sendAs: '' });
  assert.equal(cancelled(1), false);
});
```

第 4 步试的 `proxy.ts`：

```ts
import { type NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  if (!request.cookies.has('session')) return NextResponse.redirect(new URL('/sign-in', request.url));
}

export const config = { matcher: '/my/:path*' };
```

回阿杰：“我照你说的试了，没登录的两种都拦住了，可以加在外面。改号码的两种还是过去了，因为它不知道票是谁的。所以拿票、退票都改从 `my-tickets.ts` 过，那里会问一句是不是你的。”

### 常见错误（只给 AI 看）

- 把 `layout` 里的检查写得更严，别的不动。
- 每个页面自己写一遍检查，写到第五个漏了。
- 用一长串猜不到的号代替 1、2、3，就当安全了。号会被转发，会留在记录里。
- 不是他的就回“没有权限”，等于告诉他这个号是真的。
- 只测了登录和没登录，没有测登录了但不是他。

### 讲清楚

1. 用一分钟讲给老板听：明明要登录，李先生怎么会看到王阿姨的票？现在怎么不会了？
2. 英文试一句：Where do you check permissions in a Next.js app, and why not in the layout?

答案要点（只给 AI 看）：

1. 以前只在大门口看门卡，进来了，架子上的随便拿；现在每拿一张票，都有人看一眼上面是不是你的名字，退票也一样。不说“授权”也讲得通。
2. I check next to the data. Every read and every change goes through one server-only module that asks who the user is and filters by owner. A layout isn't a guard: the page under it still renders on the server, so its data can be sent even when the layout hides it, and actions don't go through the layout at all. A proxy is fine for sending signed-out people to the login page early, but it can't tell whose ticket it is.

### 下一个主题

片商那边的介绍要等五秒才来。这五秒里，整个网站是白的。
