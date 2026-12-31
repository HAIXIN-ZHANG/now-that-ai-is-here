---
name: Ports, volumes and environment variables
line: It’s running perfectly in there. You just can’t open it from out here.
need: Write a Dockerfile, and start, look at and remove containers
time: 50 min
out: A small app you can open and set up, with a list that’s still there after you’ve thrown the container out
where: docker-signup
checked: 2026-12-30
---
## Explanation

There’s a bubble tea stall at the market, in an old shipping container.

On the first day the owner’s flat out in there, and there isn’t a single customer. At lunchtime they go out the door to have a look. The container’s been put down facing the back lane, with the window up against a wall.

On the second day there’s a new container. Now they can sell tea. But half a bucket of tapioca pearls went off on the truck with the old one.

On the third day it’s a different market. The sign still has the name of the last one on it, painted on the steel, and it won’t come off.

Three days and three problems. They happen to be the first three you’ll run into when you put something in a container.

### A window on the street side: ports

A container has a network of its own. When the program in there listens on 8000, that’s its own 8000. It’s got nothing to do with the 8000 on your computer. You have to connect the two.

```bash
docker run --rm --init -p 127.0.0.1:8081:8000 node:24-slim node -e "require('http').createServer((q,s)=>s.end('open\n')).listen(8000,'0.0.0.0')"
```

Read `-p 127.0.0.1:8081:8000` from right to left. 8000 in the container is connected to 8081 on this computer, and only this computer can get in. Open `http://127.0.0.1:8081` in the browser and you’ll see `open`. When you’ve seen it, press Ctrl + C, and `--rm` clears it away. The `--init` in the middle puts somebody in charge at the door. Without it, this one can’t hear Ctrl + C.

People often leave off the `127.0.0.1` and write `-p 8081:8000`. Then it’s open on every network you’re on. Somebody on the same Wi-Fi in a café may be able to walk in, and on some computers the firewall doesn’t stop them. For practice, always write it.

If you’ve connected it and it still won’t open, most likely the window’s in the right place and whoever’s inside has their back to it. The program says it’s listening on `127.0.0.1`, and inside a container that means “only to the container itself”. You’re outside, so that isn’t you. It has to listen on `0.0.0.0`, which means anyone who comes up, from whichever side.

`EXPOSE 8000` in a Dockerfile is a note stuck on the side that says this one uses 8000. It doesn’t cut a window.

### Don’t paint on the steel: environment variables

The same container should be able to go to different markets. What the school’s called, which database to use, whether this one’s for testing. Things that change don’t go in the image. You hand them over when you start it.

With `docker run -e CITY=Perth …`, the program inside reads it with `os.environ` or `process.env`. If there are a lot, write them in a file and use `--env-file`.

There are two things it’s easy to take for granted. Environment variables are settled at the moment the container’s made. To change one, you make a new container. `docker restart` only has the old one go round again, with the old values.

And they don’t hide secrets. Anybody who can use Docker on this computer can type `docker inspect` and see the lot. You can hand over a password this way, and it’s far better than putting it in the image. Just don’t think of it as locked.

### Keep it outside: volumes

Files written in a container go where the container goes. If you want them to stay, connect it to a fridge outside. That’s a volume. First run `docker volume ls --filter name=tea-box`. If it’s empty, nobody’s using that name. If there’s one already, use another name, or you’ll be putting things in somebody else’s fridge.

```bash
docker run --rm -v tea-box:/box node:24-slim sh -c "echo pearls >> /box/left.txt; cat /box/left.txt"
```

`tea-box` is the name of the fridge, and if there isn’t one it gets made. `/box` is where it is in the container. Whatever you write to `/box` is really going into `tea-box`.

Run the same line twice, and the second time it prints two lines. The container from the first time is long gone and the fridge never moved. When you’re finished, `docker volume rm tea-box` takes it away. If you used another name, write that.

It has to be connected in the right place. If the program writes to `/data` and you’ve connected `/box`, there’s no error, and nothing gets kept. With database images especially, read the instructions. Where the data goes, and in which version that moved, is all there in black and white. The people who read it are the ones it’s just happened to.

### There’s another way to connect one

If what comes before the colon in `-v` is a path, as in `-v "$PWD/notes:/box"`, it connects that folder on your own computer. That’s a bind mount. Both sides are looking at the same files. Change one in your editor and it’s changed in there.

It’s handy while you’re writing code. For something like a database that looks after its own files, use a volume with a name and leave it to Docker. On a Mac that’s faster too.

A bind mount really is an open door. Delete something in the container and it’s gone from your folder. If you don’t know where an image came from, don’t connect it to your home folder. If it only needs to look, put `:ro` on the end.

### Won’t open, won’t stay, won’t change

| You see | Look at |
|---|---|
| `Connection refused` | Is there a `-p`? Are the numbers the wrong way round? Is the app still starting? |
| It connects and drops straight away, empty | Is the program listening on `127.0.0.1`? |
| `port is already allocated` | Something else is using that port. Change the number on the left |
| The data’s gone after starting again | Is there a volume, and is it connected in the right place? |
| You changed a setting and nothing happened | Did you only `restart`, and not make a new one? |

`docker rm` doesn’t take a volume with a name along with it, which is a good thing. It does mean they pile up. One day `docker volume ls` prints a long list and nobody dares touch any of it. Put another word or two in the name, and you’ll thank yourself later.

On the fourth day the window faces the street, there’s a chalkboard for a sign and the pearls are in a fridge outside. Business is good. At closing time somebody pulls out the plug of the fridge, to charge their phone.

## Topic · Ports, volumes and environment variables

### Before we start

1. Have you ever had something that was definitely running and wouldn't open in the browser? What was it in the end?
2. Do you write more Python or more JavaScript? Are you on a Mac or Windows?

### Starting code

Run `docker version` first. If you see both a `Client` and a `Server` part, you're ready. If there's only the first, or it says it can't connect, Docker Desktop isn't open. If you've never installed it, get it from [Docker's site](https://docs.docker.com/get-started/get-docker/). On a work computer, ask first whether you may. Larger companies have to pay for Docker Desktop.

On Windows, type these in Git Bash. If a command has a path that starts with a slash, like `/data`, Git Bash takes it on itself to change it to `C:/…`. When that happens, put `MSYS_NO_PATHCONV=1` at the very front of the command.

The files for the Docker list all go in `docker-signup`, with a small folder for each topic. If you don't have it, go to where you keep your practice, not inside another project, and run this.

```bash
mkdir docker-signup &&
cd docker-signup
```

If the terminal says `File exists`, there's already a `docker-signup` here and nothing in it was touched. Look with `ls docker-signup`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change it in both places above.

This time you'll make two containers, two volumes and one image, all with names that start with `desk`. First see whether anybody has used those names.

```bash
docker ps -a --filter name=desk
docker volume ls --filter name=desk
docker images desk
```

Only go on if all three are empty. If there's something there, stop and change `desk` to another word in everything below, such as `desk2`. Don't carry on with what's there, and don't remove it. Volumes need the most care. If the name's already taken, Docker doesn't mention it. It just connects the old one.

Then start a list, write down each thing as you make it and at the end clear up only what's on the list. For containers write the ID. `docker run -d` prints a long string of letters and numbers, and the first twelve are enough. It prints one even when the port is taken. The container was made and just didn't start, so write that down as well. Remove containers by ID and not by name. If no ID appears, read what it said, then compare `docker ps -a` with what was there at the start. If you're not sure whose one is, leave it.

Make a folder in there called `desk` with two files. It's the smallest front desk there is. Open it and you see the school's name and who has signed up. Send it a name and it writes it down. It only uses what comes with Python, so there's nothing to install. `app.py`:

```python
import os
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

SCHOOL = os.environ.get("SCHOOL", "A school with no name yet")
HOST = os.environ.get("HOST", "127.0.0.1")
FILE = Path(os.environ.get("DATA_DIR", "/data")) / "signups.txt"


class Handler(BaseHTTPRequestHandler):
    def reply(self, text):
        body = text.encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        names = FILE.read_text() if FILE.exists() else ""
        self.reply(f"{SCHOOL}\n{names}")

    def do_POST(self):
        size = int(self.headers.get("Content-Length", 0))
        name = self.rfile.read(size).decode().strip()
        FILE.parent.mkdir(parents=True, exist_ok=True)
        with FILE.open("a") as file:
            file.write(name + "\n")
        self.reply("ok\n")


print(f"listening on {HOST}:8000", flush=True)
HTTPServer((HOST, 8000), Handler).serve_forever()
```

`Dockerfile`:

```dockerfile
FROM python:3.14-slim
WORKDIR /app
COPY app.py ./
CMD ["python", "app.py"]
```

**If you write JavaScript, use this set.** `app.mjs`:

```js
import { createServer } from 'node:http';
import { appendFile, mkdir, readFile } from 'node:fs/promises';
import { text } from 'node:stream/consumers';

const SCHOOL = process.env.SCHOOL ?? 'A school with no name yet';
const HOST = process.env.HOST ?? '127.0.0.1';
const DIR = process.env.DATA_DIR ?? '/data';
const FILE = DIR + '/signups.txt';

const server = createServer(async (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.method === 'POST') {
    const name = (await text(req)).trim();
    await mkdir(DIR, { recursive: true });
    await appendFile(FILE, name + '\n');
    return res.end('ok\n');
  }
  const names = await readFile(FILE, 'utf8').catch(() => '');
  res.end(`${SCHOOL}\n${names}`);
});

server.listen(8000, HOST, () => console.log(`listening on ${HOST}:8000`));
```

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY app.mjs ./
CMD ["node", "app.mjs"]
```

Build the image in `desk` with `docker build -t desk:1 .`. The code never needs to change. All you'll change this time is the line that starts the container.

### Quick checks

1. (Step 1) With `-p 127.0.0.1:8080:8000`, which number do you open in the browser?
2. (Step 1) The program listens on `0.0.0.0`, and you started it with `-p 127.0.0.1:8080:8000`. Can somebody on the same Wi-Fi get in?
3. (Step 2) You change the file that `--env-file` reads, save it and run `docker restart`. The page is the same as before. Did the file not save?
4. (Step 3) Two containers are connected to the same volume. Somebody signs up in one. Can the other see it?

### Goals

- Connect a port in the container for my own computer only, and know the two places to look when it won't open.
- Change settings with environment variables and not the image, and say why that isn't secret.
- Keep data outside the container in a volume, so it's still there after starting again.

### Leave out

How containers find each other, Compose, backing up volumes and how to store passwords in production.

### References

<https://docs.docker.com/engine/network/port-publishing/>
<https://docs.docker.com/engine/storage/volumes/>
<https://docs.docker.com/engine/storage/bind-mounts/>
<https://docs.docker.com/reference/cli/docker/container/run/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Start it without `-p`, then with `-p 127.0.0.1:8080:8000`. Neither opens. Find the second reason and start it once more | I've met two different ways it won't open, and in the end the browser shows “A school with no name yet”. I can explain each reason in a sentence |
| 2 | Without changing the code, give the school a name of your own. Then find it with `docker inspect` | The first line of the page has changed. I've seen the same words in `inspect`, and can say what to watch out for if a password goes this way |
| 3 | Sign up two names, remove the container and start again, and the list is gone. Connect a volume called `desk-data` and do it all again | The first time it's empty after starting again. The second time both names are there |
| 4 | Run two at once, one school on 8080 and another on 8081, each with its own list. Then clear up from your list | The two pages have different names and different lists, from only one image. Everything on my list is crossed off, and nothing that was there before is missing |

### Tutor notes and answer key (for the AI only)

**Step 1**

The first time: `docker run -d --name desk desk:1`. Before the second, `docker rm -f` with the ID just written down. Do that before each new start, and change the ID on the list too. Let me look into it myself first. There are two clues, the `PORTS` column in `docker ps` and the first line of `docker logs desk`. Without `-p` there's no way in from outside at all. With `-p`, `docker logs` says `listening on 127.0.0.1:8000`, so it only listens to the container itself. The code reads the address from `HOST`, so add `-e HOST=0.0.0.0` when starting it. Hints in order: are the two errors the same? The first is most likely refused, and the second connects and drops, or mentions an empty reply. Where does the log say it's listening? What's the name in the second `os.environ` or `process.env` in the code? `/data` is inside the container for now, so leave it.

Ask before moving on: If it listens on `0.0.0.0`, can the whole world get in?

Listen for: No. That only means that inside the container it answers whoever comes. Whether anyone outside can get in depends on the address in `-p`, and `127.0.0.1` is only this computer.

**Step 2**

Give the request and not the syntax. It's settled at the moment the container is made, so to change it you remove it and start again. `docker inspect desk` has an `Env` part with it written there plainly. Hints in order: which name does the code read? Add another `-e`. A name with a space needs quotes, as in `-e SCHOOL="Riverside School"`. When there are more, put them in `desk.env`, one `NAME=value` on each line and no quotes, and use `--env-file desk.env`. If there's a password in it, add it to `.gitignore`.

Ask before moving on: Could you put the school's name in the Dockerfile with `ENV`?

Listen for: As a default, yes. If it's different for each school, you'd need an image for every one. Never a password, as it stays in the image.

**Step 3**

To sign up, `curl -d Lin http://127.0.0.1:8080/`. To see the list, use the browser or `curl http://127.0.0.1:8080/`. Have me guess whether the list survives `docker rm -f` and a new start. `-v desk-data:/data` has the name on the left and the place in the container on the right, which must be the same as where the program writes. Hints in order: which folder does the code write the list to? The first time you use the name, Docker makes one. If it already existed, it connects the old one without a word, which is why we looked at the start. `docker volume inspect desk-data` shows it's really there. Have me connect it in the wrong place once, at `/box`, and see the list disappear again with no error.

Ask before moving on: Is a volume the same as a backup?

Listen for: No. There's only one of it. Delete it or spoil what's in it and it's all gone. A backup is another copy kept somewhere else, and you've tried restoring from it.

**Step 4**

Give the request and not the syntax. The name, port, school and volume all have to be different. It's the same image, and what you hand over at the start turns it into two schools. The 8000 on the right is the same for both, because each is in its own container. The left has to be different. Hints in order: `--name desk-b`. `-p 127.0.0.1:8081:8000`. `-v desk-b-data:/data`, and you can also try what happens if they share a volume. To clear up, have me read out my list and remove only what's on it. With the original names, that's `docker rm -f` with the two IDs, `docker volume rm desk-data desk-b-data`, whose lists can't be recovered, and `docker image rm desk:1`. A volume with another name from the wrong connection in step 3 should be on the list too. If it isn't on the list, don't touch it however familiar it looks. First find out whose it is.

Ask before moving on: Why not `docker volume prune --all`?

Listen for: It removes every volume that isn't connected to a container, including those of other projects that are stopped, and there's no recycle bin. Write the names one by one.

### Quick check answers (for the AI only)

1. 8080. The one on the left is this computer's.
2. No. `0.0.0.0` is about the inside of the container. The window on the outside only opens for this computer.
3. It saved. The file's only read when the container is made, so remove that one and make a new one.
4. Yes. There are two containers, but only one volume.

### Common mistakes (for the AI only)

- The numbers the wrong way round, `-p 8000:8080`. Outside is on the left and inside is on the right.
- Options after the image name, as in `docker run desk:1 -p …`. They're taken as something for the program. All options go before the image.
- `Conflict. The container name "/desk" is already in use`: find its ID in `docker ps -a`. If it's on your list, it's the one you just made, so remove it and start again. If not, use another name.
- Writing `-p 8080:8000`, which opens it to the whole network. For practice, always keep the `127.0.0.1`.
- `docker stop desk` takes a few seconds. It's the first program in the container and doesn't say what to do when asked to stop. For practice, use `docker rm -f` with the ID. In real work, write how it finishes up.

### Explain it back

A colleague's container is running, the log looks fine and it won't open in the browser. Which two things do you ask? Where should data live if containers can be thrown away?

For the AI only: Has the port been connected, and are the numbers the right way round? Is the program in the container listening on `0.0.0.0` or `127.0.0.1`? Data should live outside the container, in a named volume or a database service. Then I can remove the container, start a new version, and the data is still there.

### Next

Run an app and its database with Compose
