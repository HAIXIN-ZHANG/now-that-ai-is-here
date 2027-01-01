---
name: Run an app and its database with Compose
line: The database is on. The app says nobody’s answering.
need: Write a Dockerfile, and know ports, volumes and environment variables
time: 60 min
out: One file and one command that start the app and the database together, and your disk space back at the end
where: docker-signup
checked: 2026-12-30
---
## Explanation

It’s five minutes until the school play, and the person doing the lights is still up a ladder.

One of the actors is already on. They say their first line to a room that’s completely dark. The audience thinks it’s meant to be like that and claps. When the lights come up they’re past the second line, standing at the edge of the stage, a good three steps from the chair.

It wouldn’t have happened if the stage manager had a list of who’s needed and who waits for whom. And the list has to be clear about one thing. The lighting person being here doesn’t mean the lights work.

### Typing it all, you’re lost by the third line

The app’s one container and the database is another. Each has a name, ports, environment variables and volumes, and they have to be able to find each other. Put all that in commands and one line goes three times round the screen. Tomorrow you won’t be able to type it again yourself.

Compose puts it in a file, `compose.yaml`. Each container in it is called a service, and `docker compose up` starts everything on the list.

```yaml
services:
  show:
    image: postgres:18
    command: psql -c "SELECT 'Curtain up' AS on_stage"
    environment:
      PGHOST: lights
      PGUSER: postgres
      PGPASSWORD: ${STAGE_PASSWORD:?write it in .env first}
    depends_on:
      lights:
        condition: service_healthy

  lights:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: ${STAGE_PASSWORD:?write it in .env first}
    volumes:
      - lights-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres"]
      interval: 3s
      retries: 20

volumes:
  lights-data:
```

There are two on this list. `lights` is a database. `show` goes on, asks it one thing and comes off again. Next to it, make a `.env` with one line, `STAGE_PASSWORD=` and a password you’ve made up. Then run `docker compose up` and you’ll see what they say, with who said it at the front of each line.

### Call them by name

`show` has `PGHOST: lights`. Compose sets up a small network for the services on one list, and a service’s name is its address. Call out `lights` and you get that container.

The mistake everyone makes is writing `localhost`. When you ran it straight on your computer, the database really was at `localhost`. Once you’re in a container, `localhost` is the container itself. There’s an actor in there and no lights.

That also saves you some ports. Two services don’t need `ports` to talk to each other. `ports` is for cutting a window to the outside, and nobody’s coming to buy anything from the database. So don’t cut one.

### Here, and ready

`depends_on` by itself only decides who starts first. A container being started only means there’s a process. The first time a database runs, it has to get its folders in order, and that takes a good few seconds. If the actor goes on now, it’s still dark.

So you need two things together.

- `healthcheck` asks every few seconds whether the lights work yet. Postgres comes with a little tool for that, called `pg_isready`.
- `condition: service_healthy` waits until the answer’s yes, and only then sends `show` on.

There’s a reason for the `-h localhost` after `pg_isready`. While it’s setting up for the first time, it starts a temporary database that only takes callers through a side door inside the container, and doesn’t listen on the network. Without an address, you may be asking that one. It says “ready”, then closes and starts again. For once `localhost` is right, because the question’s being asked inside the database’s own container.

Being ready at the start doesn’t mean it always will be. If the database restarts halfway through, the app has to cope with that, and connect again.

### What stays and what doesn’t

`docker compose down` takes away the containers and the network on this list. Volumes with a name stay, so the data’s there the next time you run `up`.

Add `-v`, as in `docker compose down -v`, and the volumes go too. It’s only two more characters and it doesn’t ask. Stop for a second before you press Enter.

From Postgres 18 on, the place to connect in the official image is `/var/lib/postgresql`. In older versions it’s `/var/lib/postgresql/data`, and most of what you’ll find online still says that. Check the version before you copy it.

The first time it starts, it runs any `.sql` files in `/docker-entrypoint-initdb.d`, which is just the place for creating tables. It only does that when the volume’s empty. If you change the file later, you can run `up` a hundred times and it won’t look.

### Where the password goes

`${STAGE_PASSWORD:?…}` gets it from the `.env` next door. If it isn’t there, it stops and tells you what’s after the question mark. You can commit `compose.yaml`. You can’t commit `.env`, so put it in `.gitignore`. Leave a `.env.example` for other people, with the names and no values.

### And who sweeps up?

This is how a disk usually fills up on a computer with Docker. It’s never one big thing. It’s just that nobody’s ever swept.

You rebuild an image, and on some computers the old one stays. Its name’s gone to the new one, so it’s now called `<none>`. Newer versions of Docker Desktop clear it away for you. The build cache piles up layer by layer. And whenever you remove a container that had a volume without a name, it may leave a box behind that nobody’s claimed.

```bash
docker system df
```

That gives you four lines, for images, containers, volumes and the cache, with how much each takes up and how much you could get back. Look first, then do something about it.

| To clear out | Use | What you lose |
|---|---|---|
| Old images with no name | `docker image prune` | Nothing you’ll miss. You can build them again |
| The build cache | `docker builder prune` | Every project’s next build is a bit slower. It doesn’t know whose is whose |
| Images nobody’s using, named ones too | `docker image prune -a` | You’ll have to download or build them again |
| Volumes | One name at a time, `docker volume rm` | The data in them, for good |

You can get the first three back. Only the last row deletes something you put there yourself. So don’t deal with that one by typing “clear everything”.

## Topic · Run an app and its database with Compose

### Before we start

1. For the project you're on now, how many commands does somebody new have to type to get it running?
2. Do you write more Python or more JavaScript? Are you on a Mac or Windows? How much disk space have you got left?

### Starting code

Run `docker version` first. If you see both a `Client` and a `Server` part, you're ready. If there's only the first, or it says it can't connect, Docker Desktop isn't open. If you've never installed it, get it from [Docker's site](https://docs.docker.com/get-started/get-docker/). On a work computer, ask first whether you may. Larger companies have to pay for Docker Desktop.

On Windows, type these in Git Bash. If a command has a path that starts with a slash, like `/data`, Git Bash takes it on itself to change it to `C:/…`. When that happens, put `MSYS_NO_PATHCONV=1` at the very front of the command.

The files for the Docker list all go in `docker-signup`, with a small folder for each topic. If you don't have it, go to where you keep your practice, not inside another project, and run this.

```bash
mkdir docker-signup &&
cd docker-signup
```

If the terminal says `File exists`, there's already a `docker-signup` here and nothing in it was touched. Look with `ls docker-signup`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change it in both places above.

Run `docker system df` first and write down what it says, so you can compare at the end.

This set is called `signup-together`, on the first line of `compose.yaml`, and the containers, network and volumes are all named after it. If there's another set with that name somewhere on your computer, the two get mixed up, and clearing up one takes the other with it. See whether there is.

```bash
docker compose ls -a --filter name=signup-together
docker volume ls --filter name=signup-together
```

Only go on if there are no errors and both are empty. If there's something there, stop and change `signup-together` to another name in everything below. Don't carry on with what's there, and don't remove it.

Then start a list of the volumes made this time, and at the end clear up only what's on it. On its first line, write down what `docker info --format '{{.ID}}'` prints. That's the number of the Docker you're connected to now. One computer can have two of them running, so check it again before you clear up, and only go on if it's the same. This downloads the Postgres image, about 170 MB compressed, along with the Python or Node.js image and a few packages.

Make a folder in there called `together` with six files. `compose.yaml` has a few things missing on purpose:

```yaml
name: signup-together

services:
  api:
    build: .
    ports:
      - "127.0.0.1:8000:8000"
    environment:
      PGHOST: localhost
      PGUSER: postgres
      PGDATABASE: signup
      PGPASSWORD: ${POSTGRES_PASSWORD:?write it in .env first}

  db:
    image: postgres:18
    environment:
      POSTGRES_DB: signup
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?write it in .env first}
    volumes:
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql:ro
```

First write a line with `.env` in `.gitignore`, then make `.env`. Make up a new password with only letters and numbers, and don't send it to the AI:

```text
POSTGRES_PASSWORD=
```

A variable left over in your terminal overrides what's in the file and doesn't mention it. `POSTGRES_PASSWORD` would override `.env`. If you took the Docker way in “Install Postgres and connect”, or in the topic on storing vectors in Postgres, you may well have one. `COMPOSE_PROJECT_NAME` would give this set another name. Check with this, which prints only names and no values:

```bash
env | cut -d= -f1 | grep -E '^(POSTGRES_PASSWORD|COMPOSE_)'
```

If nothing's printed, good. If something is, `unset` each one by name and check again. Do this in every new terminal too.

`init.sql`, which the database runs the first time it starts:

```sql
CREATE TABLE courses (
  id integer PRIMARY KEY,
  name text NOT NULL,
  remaining integer NOT NULL CHECK (remaining >= 0)
);

INSERT INTO courses VALUES (1, 'English', 3), (2, 'Maths', 0), (3, 'Coding', 1);
```

`main.py`, which connects to the database once as soon as it starts, and stops if it can't:

```python
import psycopg
from fastapi import FastAPI, HTTPException
from psycopg.rows import dict_row

# With no arguments, the address and password come from the PG... environment variables.
with psycopg.connect() as conn:
    print("database is ready", flush=True)

app = FastAPI(title="Course signup")


@app.get("/courses")
def list_courses():
    with psycopg.connect(row_factory=dict_row) as conn:
        return conn.execute("SELECT id, name, remaining FROM courses ORDER BY id").fetchall()


@app.post("/courses/{course_id}/signups", status_code=201)
def sign_up(course_id: int):
    with psycopg.connect(row_factory=dict_row) as conn:
        course = conn.execute(
            "UPDATE courses SET remaining = remaining - 1 "
            "WHERE id = %s AND remaining >= 1 RETURNING id, name, remaining",
            (course_id,),
        ).fetchone()
    if course is None:
        raise HTTPException(status_code=409, detail="Full, or no such course")
    return course
```

`requirements.txt`:

```text
fastapi[standard]==0.170.3
psycopg[binary]==3.3.11
```

`Dockerfile`:

```dockerfile
FROM python:3.14-slim
WORKDIR /app
RUN useradd --create-home app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY main.py ./
USER app
CMD ["fastapi", "run", "main.py", "--port", "8000"]
```

**If you write JavaScript**, use these in place of the last three files, and run `npm install` once first to make `package-lock.json`. `package.json`:

```json
{
  "name": "signup-compose",
  "private": true,
  "type": "module",
  "dependencies": { "express": "5.3.0", "pg": "8.23.1" }
}
```

`server.js`:

```js
import express from 'express';
import pg from 'pg';

// With no arguments, the address and password come from the PG... environment variables.
const pool = new pg.Pool();
await pool.query('SELECT 1');
console.log('database is ready');

const app = express();

app.get('/courses', async (req, res) => {
  const { rows } = await pool.query('SELECT id, name, remaining FROM courses ORDER BY id');
  res.json(rows);
});

app.post('/courses/:id/signups', async (req, res) => {
  const { rows } = await pool.query(
    'UPDATE courses SET remaining = remaining - 1 WHERE id = $1 AND remaining >= 1 RETURNING id, name, remaining',
    [req.params.id],
  );
  if (!rows.length) return res.status(409).json({ detail: 'Full, or no such course' });
  res.status(201).json(rows[0]);
});

app.listen(8000, '0.0.0.0');
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
USER node
CMD ["node", "server.js"]
```

Add a `.dockerignore` with three lines, `.env`, `.venv` and `node_modules`. In both languages the library reads the database's address, user and password from environment variables that start with `PG`, and there isn't a word of it in the code.

### Quick checks

1. (Step 1) The app runs straight on your computer and the database is in Compose. The app calls `db`. Will it find it?
2. (Step 2) The database has a `healthcheck`, and the app only says `depends_on: [db]`. Does it wait for the check to pass?
3. (Step 3) You've changed `init.sql` and want it to run again, but you want to keep the data. Will `down -v` do?
4. (Step 4) The disk's full, and the biggest volume is one you don't recognise. Do you delete it first?

### Goals

- Write a `compose.yaml` that starts the app and the database with one command.
- Have the app find the database by name, and wait until it really works before starting.
- Keep the data, and keep the password out of the code.
- See how much disk Docker is using, and clear what should go without touching data.

### Leave out

Running several copies of the app, using it on a production server, pushing images to a registry, reloading when the code changes and backing up the database.

### References

<https://docs.docker.com/reference/compose-file/services/>
<https://docs.docker.com/compose/how-tos/startup-order/>
<https://docs.docker.com/compose/how-tos/networking/>
<https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/>
<https://hub.docker.com/_/postgres>
<https://docs.docker.com/engine/manage-resources/pruning/>
<https://docs.docker.com/reference/cli/docker/system/df/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `docker compose up --build` and see why the app stopped. Correct the address it uses for the database | I can point to who said `refused` in the log and where it was looking, and say why it should be `db` |
| 2 | Take it down and start over. Add a health check so the app waits until the database works | Starting from nothing, the app doesn't fall over and the log says `database is ready`. I see three courses in the browser |
| 3 | Sign up for Coding once, leaving 0. Run `down`, then `up`, and look at the number. Then add a volume with a name and do it again | Before adding it, it went back to 1. After, it's still 0. I can say why changing `init.sql` does nothing |
| 4 | Clear up from your list, this set's containers, volumes and image, and the volumes without names left over from step 3 | `docker compose ps -a` is empty. A small table with four rows shows before and after. Every volume on my list is gone and nothing off it was touched |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me read `compose.yaml` first and say how many services there are and what each one opens. In every container `localhost` is itself. Compose puts the services on one list in one network, and a service's name is its address, so it's `PGHOST: db`. Hints in order: each line of the log starts with who said it. See who stopped with `docker compose ps -a`. Which address and port did it try? Stop with Ctrl + C, change it and run `docker compose up --build` again. It may well fall over once more here, which leads nicely into step 2. If it says `required variable POSTGRES_PASSWORD is missing`, there's no `.env`, or it's in the wrong folder.

Ask before moving on: Why doesn't the database have `ports`?

Listen for: Only the app needs to find it, and the network inside will do. Without it there's no way in from outside, and it doesn't fight over 5432 with another Postgres on the computer.

**Step 2**

Before taking it down to start over, look at these three lists. If I don't recognise something, or any of them gives an error, stop.

```bash
docker compose ls -a --filter name=signup-together
docker compose -f compose.yaml -p signup-together ps -a
docker volume ls --filter label=com.docker.compose.project=signup-together
```

In the first, the path is my own folder. The second has only `api` and `db`. The third is empty, or has only this set's. Volumes that were never given a name don't show up here, and step 3 deals with those. If I recognise all three, run `docker compose -f compose.yaml -p signup-together down -v`. `-v` deletes this set's data, and there's nothing to keep yet. Started doesn't mean ready. `healthcheck` asks every so often, and `condition: service_healthy` waits for a yes before starting the app. One way to write it, under `db` and under `api`:

```yaml
# db
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres -d signup"]
      interval: 3s
      retries: 20
# api
    depends_on:
      db:
        condition: service_healthy
```

Hints in order: indent with spaces and line it up with `environment`. Run `docker compose config` when it's written and it'll say what's wrong. It shows the password on the screen, so don't take a screenshot. Does `docker compose ps` say `healthy`? `-h localhost` can't be left out. While it sets up the first time, it starts a temporary database that doesn't listen on the network, and without an address you'd be asking that one.

Ask before moving on: It waited at the start. If the database restarts halfway through, what happens to the app?

Listen for: Whatever it was doing at that moment fails. This Python version makes a new connection for each request, so the next is fine. The Node.js pool will make a new one, but the error it reports has to be caught, or the whole program exits.

**Step 3**

To sign up, `curl -X POST http://127.0.0.1:8000/courses/3/signups`. A second one gets a 409. Have me guess how many are left in Coding after `docker compose -f compose.yaml -p signup-together down` and `up`. In this step, before every `down`, see which volume this set is using and write it on the list. After it's down you can't tell whose it was.

```bash
docker inspect -f '{{range .Mounts}}{{.Type}} {{.Name}}{{println}}{{end}}' $(docker compose -f compose.yaml -p signup-together ps -aq db)
```

It's the part after `volume`. One that was never given a name is a long string of letters and numbers. Without a name for the volume, it's a new one each time, and `init.sql` runs from the start. Add two things. Under `db`, a line in `volumes` with `- db-data:/var/lib/postgresql`. At the very bottom, right against the left edge, `volumes:`, and indented under it `db-data:`. Hints in order: there are two `volumes`, one inside `db` and one outside everything. The first time after adding it, it still starts from nothing, so sign up once more, take it down and start it again. `docker volume ls` has a new one, `signup-together_db-data`. Then have me change English to 30 in `init.sql`, run `up` and see that nothing happens. There's already something in the volume, so it doesn't run.

Ask before moving on: So how do you change tables in a real project?

Listen for: With migration scripts, one change at a time, which keep the data. `init.sql` only looks after the first time.

**Step 4**

Have me run `docker info --format '{{.ID}}'` first. If it isn't the same as the first line of my list, stop, because that's another Docker. Then run `docker system df` and write down the four lines. Look at the three lists from step 2 again. If there's something I don't recognise or an error, stop. If I recognise them all, take down my own set with `docker compose -f compose.yaml -p signup-together down -v --rmi local`. The containers, the network, the volumes with names and the image I built all go. In step 3, the times without a name left volumes behind that nobody has claimed, named with a long string of letters and numbers. `down` doesn't clear those up. Hints in order: which ones are on your list? `docker volume rm` one at a time, with the name from the list. If it says there's no such volume, `down -v` already took it, so cross it off. A volume in `docker volume ls` that wasn't there at the start isn't necessarily from this. Another project may be making some right now. If it isn't on the list, don't delete it. For the cache, only look and don't clear it. The whole computer shares it, `docker builder prune` can't tell which parts are from this, and other projects would have to build again too. If the disk is really short of room, ask me first. If I won't be using the Postgres image again, `docker image rm postgres:18`. If I took the Docker way in “Install Postgres and connect”, keep it, because `signup-pg` still uses it. Don't run `docker system prune -a --volumes` for me. If I want to, explain first that stopped containers, images not in use and volumes without names will all go, other projects' too. On a Mac the disk space may take a while to come back, as the virtual machine's file shrinks slowly.

Ask before moving on: Of the four lines, which are you most careful with?

Listen for: Volumes. Images and the cache can be made again. What's in a volume exists only once.

### Quick check answers (for the AI only)

1. No. That name only means something on Compose's own little network, and the app isn't on it.
2. No. It goes on as soon as the database's container has started. It needs `condition: service_healthy` as well.
3. No, the data would go too. Make the change in the database itself.
4. Not yet. Find out whose it is. Start with the images and the cache, because those you can get back.

### Common mistakes (for the AI only)

- Changing `main.py` and still seeing the old one after `up`. Add `--build`.
- The app is gone after `docker compose restart`. It doesn't go by “wait until the database works”. Both restart together and the app may be on stage first again. Run `docker compose up -d` once more.
- If it says `password authentication failed`, don't rush to delete the volume. First check for a `POSTGRES_PASSWORD` left in the terminal, which overrides `.env`. How to check is in the starting code. If there isn't one, think about whether `.env` was changed. The password is settled the first time it starts and lives in the volume. In practice, if you've looked at the three lists from step 2 and there's nothing to keep, `down -v` and start over. In production, change it in the database.
- Copying the place from Postgres 17 and earlier, `/var/lib/postgresql/data`, for 18. Go by the official image's instructions.
- Writing `ports` as `"8000:8000"`, which opens it to the whole network.
- `.env` was committed. The order matters. First treat the old password as leaked and change it in the database, keeping the new one in a password manager and not in a file. Second, `git rm --cached .env`, which only stops tracking it and leaves the file. Third, put `.env` in `.gitignore` and check with `git check-ignore .env`. It's only blocked if that prints `.env`. Fourth, look at `git status` before committing, where `.env` should only appear once, as `deleted`. Fifth, only after the commit, put the new password in `.env`. The old one is still in the history, which is why you can't skip the first.

### Explain it back

It's somebody's first day. How do you get them running the project within half an hour, and what should be in the repository? Why isn't `depends_on` alone enough for a database?

For the AI only: A `compose.yaml`, a `.env.example` with no values, and `docker compose up --build` in the instructions. They write the password in their own `.env`, and the database creates its tables the first time it starts. `depends_on` only controls the start order. The database needs a few more seconds before it accepts connections, so I add a health check and wait for that.

### Next

Nginx at the front desk. Both containers are open, so who do people from outside meet first?
