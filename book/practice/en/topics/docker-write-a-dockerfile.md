---
name: Write a Dockerfile
line: You changed one letter, and it installed the whole lot again.
need: Start, look at and remove a container, and have written a small API
time: 50 min
out: An image of your own that takes seconds to rebuild after a change, with no password in it
where: docker-signup
checked: 2026-12-30
---
## Explanation

Sal has to go away for a few days, so a nephew is minding the pizza shop. There’s a sheet of paper taped to the wall.

One, put the tables out. Two, make the dough. Three, leave it to rise for an hour. Four, roll it out. Five, into the oven.

The nephew does what it says and it all goes well. On the second day Sal rings. Roll it a bit thinner. So the nephew does four and five again, with the dough from that morning.

On the third day Sal says to put a bit more salt in the dough. Now it’s back to step two, and there’s no getting out of that hour either.

A Dockerfile is the sheet on the wall. Docker goes down it line by line and makes an image.

### One line, one job

This is a small API that reads out a line of poetry, written with Node.js and Express.

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
USER node
CMD ["node", "server.js"]
```

- `FROM` is where to start. Somebody has already put in the system and Node.js, and you build on that.
- `WORKDIR` says to work in this folder from now on, and makes it if it isn’t there.
- `COPY` copies from your computer into the image.
- `RUN` runs a command while the image is being made, and the result stays in the image.
- `USER` changes who you are from here on.
- `CMD` is what runs when you start a container, and not before.

The two that get mixed up are `RUN` and `CMD`. `RUN` is making the dough. It happens once and gets sealed in. `CMD` is opening the doors, and it happens every time a container starts. Put starting the server in a `RUN` and the image will never be finished. It’ll be standing there waiting for the server to knock off.

You make the image with `docker build -t poem:1 .`. `-t` gives it a name. The dot at the end isn’t a full stop. It says “you can take things from this folder”. Leave it out and you’ll be told an argument’s missing.

### If it hasn’t changed, it isn’t done again

Docker keeps a copy after every line. Next time it checks from the top. If this line hasn’t changed, and neither have the files it copies, it takes last time’s and writes `CACHED`. **As soon as one line has changed, everything below it is done again.**

So copying files in two goes, up there, looks long-winded and is deliberate. Installing packages is the slowest part and hardly ever changes, so it goes near the top, and only the two lists get copied for it. The code changes every day, so it goes last. Now when you change a letter, everything above is `CACHED` and it’s done in seconds.

Plenty of people write a single `COPY . .` at the top and install after that. It works. It’s just that every letter you change is more salt in the dough.

### Don’t hand over the whole folder

There’s something else wrong with `COPY . .`. It really does copy everything. `node_modules` was installed for your computer and may not work in Linux. `.git` has every version there’s ever been. `.env` has passwords in it.

Make a `.dockerignore` with a name on each line, and those never get handed to Docker.

```text
node_modules
.git
.env
.venv
```

Once a password’s in an image, it’s hard to say it never happened. Adding `RUN rm .env` further down only puts another layer on top. The one underneath is still there, and whoever has the image can dig it out. If the program needs a password, give it one when you start the container.

`ENV` and `ARG` are no better. `docker history` shows them.

### Change who you are before you open

Without a `USER`, the program in the container mostly runs as root, which can change anything in there. Most days it doesn’t matter. But if somebody ever finds a hole in your program, they walk straight in with the most power there is. As an ordinary user it’s a much smaller problem.

The official Node.js image comes with a user called `node`. The Python one doesn’t have one, so you add it, which takes one line. `USER` goes after you’ve installed things, since you still need root for that.

### Why CMD is written in little pieces

With the square brackets, `["node", "server.js"]` starts the program directly. Write `CMD node server.js` and there’s a shell in between. `docker stop` says “please finish up”, the message goes to the shell, and the program never hears it. A few seconds later it’s shut down by force, and whatever it was halfway through stays halfway through.

The brackets only get the message there. The program still has to say what it does when it hears. On 30 December 2026 we stopped `node:24-slim` and `python:3.14-slim` a few times each, and the two languages did the same thing.

| How `CMD` is written | Does the program say how to finish up? | After `docker stop` |
|---|---|---|
| With brackets | Yes | 0.1 seconds, and it tidied up first |
| With brackets | No | Waited for the time limit, then shut down by force |
| Without brackets | Yes or no, it’s the same | Waited for the time limit, then shut down by force |

The time limit is ten seconds by default, though the computer we tried it on only waited three. That “please finish up” is called `SIGTERM`. In Node.js you listen for it with `process.on('SIGTERM', …)`. Uvicorn, which FastAPI runs on, does it for you already.

Without brackets you may get something else from another image. The shell in `alpine` steps aside for the program. Write the brackets and you don’t have to guess.

### Once you’ve built it

| You see | Look at |
|---|---|
| It installs everything every time | Is the code copied before the packages are installed? |
| `not found`, some file isn’t there | Is it in this folder, and is `.dockerignore` keeping it out? |
| The image is well over a gigabyte | Did you use one without `slim`, or copy in `.git` and `node_modules`? |
| You changed the code and it’s still the old one | There’s a new image but the old container’s still running. Start a new one |

## Topic · Write a Dockerfile

### Before we start

1. Do you write more Python or more JavaScript? There's a small app in each, so choose one.
2. Have you done “Images and containers”? Are you on a Mac or Windows?

### Starting code

Run `docker version` first. If you see both a `Client` and a `Server` part, you're ready. If there's only the first, or it says it can't connect, Docker Desktop isn't open. If you've never installed it, get it from [Docker's site](https://docs.docker.com/get-started/get-docker/). On a work computer, ask first whether you may. Larger companies have to pay for Docker Desktop.

On Windows, type these in Git Bash. If a command has a path that starts with a slash, like `/data`, Git Bash takes it on itself to change it to `C:/…`. When that happens, put `MSYS_NO_PATHCONV=1` at the very front of the command.

The files for the Docker list all go in `docker-signup`, with a small folder for each topic. If you don't have it, go to where you keep your practice, not inside another project, and run this.

```bash
mkdir docker-signup &&
cd docker-signup
```

If the terminal says `File exists`, there's already a `docker-signup` here and nothing in it was touched. Look with `ls docker-signup`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change it in both places above.

This time the image is called `courses-api` and the container `api`. Run `docker images courses-api` and `docker ps -a --filter name=api` first to see whether anybody has used those names. If so, choose others, use them from here on and leave the old ones alone.

Then start a list of the containers you make. `docker run -d` prints a long string of letters and numbers, which is the container's ID. The first twelve are enough. Stop containers by ID and not by name. If no ID appears, read what it said, then compare `docker ps -a` with what was there at the start. If you're not sure whose one is, leave it.

Make a folder in there called `image`, open it in VS Code and add four files.

`main.py`:

```python
from fastapi import FastAPI

app = FastAPI(title="Course signup")

courses = [
    {"id": 1, "name": "English", "left": 3},
    {"id": 2, "name": "Maths", "left": 0},
    {"id": 3, "name": "Coding", "left": 1},
]


@app.get("/courses")
def list_courses():
    return courses
```

`requirements.txt`, with the version fixed so you get the same one every time:

```text
fastapi[standard]==0.170.3
```

`.env`. The password is made up, and it's there to see whether it leaks:

```text
DB_PASSWORD=fake-only-for-practice
```

`Dockerfile`, with no extension. It works, and three things about it are bad on purpose:

```dockerfile
FROM python:3.14-slim
WORKDIR /app
COPY . .
RUN pip install --no-cache-dir -r requirements.txt
CMD ["fastapi", "run", "main.py", "--port", "8000"]
```

You don't need Python or FastAPI on your own computer, as they're installed in the image. Building it downloads the Python image and FastAPI.

**If you write JavaScript, use this set.** `server.js` takes the place of `main.py`, and `package.json` the place of `requirements.txt`. Run `npm install` in the folder once first, which makes `package-lock.json` and `node_modules`.

```json
{
  "name": "courses-api",
  "private": true,
  "type": "module",
  "dependencies": { "express": "5.3.0" }
}
```

```js
import express from 'express';

const app = express();
const courses = [
  { id: 1, name: 'English', left: 3 },
  { id: 2, name: 'Maths', left: 0 },
  { id: 3, name: 'Coding', left: 1 },
];

app.get('/courses', (req, res) => res.json(courses));
app.listen(8000, '0.0.0.0');
```

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
CMD ["node", "server.js"]
```

### Quick checks

1. (Step 1) Which one runs while the image is being made, `RUN` or `CMD`?
2. (Step 2) You only changed one line of code. Why were the packages installed again?
3. (Step 3) Building the image means downloading a private package, and that takes a key. Can you `COPY` the key in and delete it after the install?
4. (Step 4) Why not let the program run as root?

### Goals

- Write a Dockerfile, build an image, start it and reach it.
- Put the lines in an order that doesn't reinstall packages when the code changes.
- Keep passwords and files you don't need out with `.dockerignore`, and run as an ordinary user.

### Leave out

Building in several stages, building for two kinds of chip at once, pushing images to a registry, where data goes, and running with a database.

### References

<https://docs.docker.com/reference/dockerfile/>
<https://docs.docker.com/build/building/best-practices/>
<https://docs.docker.com/build/cache/>
<https://docs.docker.com/build/concepts/context/#dockerignore-files>
<https://fastapi.tiangolo.com/deployment/docker/>
<https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Build `courses-api:1` as it is, start it and open `http://127.0.0.1:8000/courses` in the browser | I see three courses. Of the five lines, I can point to the one that only runs when a container starts |
| 2 | Change Maths to have 2 `left`, build `:2` and see which lines were done again. Change the order in the Dockerfile, then change one letter and build once more | Before, the install line ran again. After, it says `CACHED`. I've written down how many seconds each took |
| 3 | Find `.env` in the image and read the fake password. Write a `.dockerignore`, rebuild and look again | First I can read it, then it says there's no such file. I can say whether it's still in the old `:1` and `:2` |
| 4 | See who the program runs as and change it to an ordinary user. Start again from the new image and open the page once more. Then clear up | It goes from `root` to another name, the three courses are still there and the old images are gone |

### Tutor notes and answer key (for the AI only)

**Step 1**

One line does one job, from the top down. Have me say in a sentence what each does. `docker build -t courses-api:1 .`, with a dot at the end. Start it with `docker run --rm -d --name api -p 127.0.0.1:8000:8000 courses-api:1`. `-p` connects 8000 in the container to 8000 on this computer. Just write it as it is, since the next topic explains it. Hints in order: without the dot it says an argument is missing. If it won't open, start with `docker logs api`. If something else is using 8000, change the 8000 after the address and before the colon to 8001. Stop it with `docker stop` and the ID. Because of `--rm` it's gone once it stops.

Ask before moving on: What if the `CMD` line were `RUN fastapi run …`?

Listen for: The server would start while the image is being made and never finish, so neither would the image.

**Step 2**

Have me guess which of the five lines will be done again after changing `main.py`. When one line changes, everything below it is done again. The files `COPY . .` copies have changed, so the install goes with it. The list of packages hardly changes, so copy it by itself and install first, and copy the code last. Hints in order: which file does the install need? `COPY requirements.txt .`, `RUN pip install …`, then `COPY main.py .`. For JavaScript, copy `package.json package-lock.json` first. The first build after changing the order does it all again, so you only see it on the second.

Ask before moving on: So when would the packages be installed again?

Listen for: When `requirements.txt` changes, or a line above it, such as another version of Python. That's when they should be.

**Step 3**

If step 2 left you copying only `main.py`, it's still in `:1`, so look there: `docker run --rm courses-api:1 cat .env`. As the files pile up, somebody will most likely go back to `COPY . .`, so `.dockerignore` is a second lock. For this step have me change the last copy back to `COPY . .`, rely on `.dockerignore` to keep it out and build `:3`. Hints in order: the name starts with a dot, and it goes next to the Dockerfile. Put in `.env`, `.git`, `.venv`, `node_modules` and `__pycache__`. Look in `:3` with the same command.

Ask before moving on: A real password got copied in and the image went out to other people. What now?

Listen for: Treat it as leaked and change the password straight away. Removing the image doesn't help, as they already have a copy.

**Step 4**

Start by looking: `docker run --rm courses-api:3 whoami`. Installing needs root and running doesn't. The Python image has no user ready, so add one with `RUN useradd --create-home app` and then `USER app`, above `CMD`. The Node.js image has one called `node`, so just `USER node`. Hints in order: build `:4` and try `whoami` again. Start it and open `/courses` once. If the `useradd` line goes before `COPY . .`, it won't be done again every time.

Ask before moving on: The program needs to write a file in `/app`. What happens?

Listen for: It says permission denied, because the files there belong to root. If it needs to write, give it somewhere it can. The next topic does that. To clear up, stop the containers on my list by ID, then `docker image rm courses-api:1 courses-api:2 courses-api:3`, all made this time. Keeping `:4` is up to me. Rebuilding leaves a cache behind, and the `Build Cache` line in `docker system df` shows how much. The whole computer shares it. `docker builder prune` can't tell which parts are from this, and other projects would be slower to build next time. Unless the disk is short of room, leave it.

### Quick check answers (for the AI only)

1. `RUN`. `CMD` runs when a container starts.
2. The code is copied before the install. That line changed, so everything below was done again.
3. No, it's still in the layer that copied it. Use `RUN --mount=type=secret`, and only that one step can see it.
4. If somebody finds a hole in it, they have the most power there is in the container. As an ordinary user they can touch much less.

### Common mistakes (for the AI only)

- Changing the code, restarting the old container and seeing the old version. Build a new image and start a new container.
- Calling it `dockerignore`, or putting it in the wrong folder. It does nothing and gives no error.
- The app only listens on `127.0.0.1`, so it's fine inside the container and can't be opened from outside. `fastapi run` listens on every address by default. In a server you write yourself, use `0.0.0.0`.
- Changing to `alpine` to save a few dozen MB. Some Python packages then have to be compiled on the spot, which is slower. Start with `slim`.

### Explain it back

A colleague says building the image takes six minutes. You open their Dockerfile. Where do you look first? Why copy the dependency file before the source code?

For the AI only: See whether the code is copied before the packages are installed. Then see whether there's a `.dockerignore`, or `node_modules` and `.git` are being handed over too. Docker reuses a step if nothing it depends on has changed. Dependencies rarely change, so installing them first means a code change doesn't reinstall everything.

### Next

Ports, volumes and environment variables
