---
name: Images and containers
line: You removed it and started another. So where did yesterday’s work go?
need: Run commands in a terminal
time: 40 min
out: Two containers from one image, and you’ll have seen for yourself what stays, where, and when it goes
checked: 2026-12-30
---
## Explanation

The corner shop sells cup noodles, and every cup leaves the factory the same. Your colleague buys one and so do you. They crack an egg into theirs. No egg turns up in yours.

They finish, throw the cup away, and that’s the end of the egg. Buy another and it’s just as it left the factory.

That’s more or less images and containers.

### The sealed kind, and this one with the lid off

An image is what the factory seals. It’s a program that’s ready to run, packed up with the language, the libraries and the bits of the system it needs. Once it’s sealed it doesn’t change, and everybody gets the same.

A container is one cup made from it. It’s running, or it has run and stopped. You can make lots of containers from one image. Each has its own processes and its own files, and none of them has anything to do with the others.

What you get for this is being able to say “it works on my computer” and mean it. You’ve got Python 3.14 and they’ve got 3.11. You installed some library once and they never did. Seal it all in together, and what they open is the same cup you tried.

### The bit after the name

```bash
docker run --rm node:24-slim node -e "console.log(process.version)"
```

`node:24-slim` is the name of the image. What comes after the colon is the tag, and it says which kind. Version 24, slimmed down. If it isn’t on your computer, Docker fetches it from Docker Hub, which is where public images are kept. After that it stays on your computer and doesn’t need fetching again.

Leave out the tag and it takes that as `latest`. That sounds like “the newest”, but it’s just another tag. It points at this one today and may point at that one tomorrow. In a project, write out the version.

What’s behind a tag can change too. Every so often `24-slim` gets swapped for a fresh one with security holes patched, under the same name. Mostly that’s a good thing. Just don’t assume the same name means the same thing down to the last byte.

After the image comes what to do once it’s inside. The one above does its job and that’s it. `--rm` says to clear the cup away when it’s finished.

### It lives as long as the one inside

There’s always a main process in a container, and it’s the thing you told it to do. While that’s there, so is the container. When it’s finished, or falls over, the container stops too.

So sometimes `docker run -d` seems to go fine, and even gives you a long ID, and then `docker ps` doesn’t show it. Nothing went wrong. It had nothing to do, so it’s gone home. `docker ps` only shows what’s running. `docker ps -a` shows the stopped ones as well. To find out why it stopped, there’s `docker logs`, which is everything it said.

`-d` runs it in the background and gives you your terminal back. `--name` gives it a name. If you don’t, Docker makes one up, an adjective and the surname of a scientist.

### Stopping it isn’t throwing it out

`docker stop` puts it on hold. Whatever was written inside is still there, and `docker start` picks up from where it was.

`docker rm` throws out the cup, egg and all. If you `docker run` again, that’s a new cup from the same image, spotless, without a word from yesterday.

This is where a lot of people lose something for the first time. They run a database in a container, type things in all afternoon, and then remove it and start again to change one setting. Hence the rule. You should be able to throw a container away at any time, so don’t keep anything you want inside it. Where to put it instead has a topic of its own later.

That’s not a weakness. Because you can throw it away any time, you’re not afraid to replace it.

### It isn’t a tiny computer

A container’s much lighter than a virtual machine. A virtual machine brings its own copy of everything, right down to the kernel of the operating system. A container uses the kernel of the machine it’s on and just puts a fence around a process, so that it sees its own files and its own network. That’s why it often starts in under a second.

Most images are for Linux. Macs and Windows don’t have a Linux kernel, so Docker Desktop quietly starts one small Linux virtual machine behind the scenes, and all your containers squeeze into that. If it’s eating your memory and your disk, that’s most likely why.

And the fence isn’t a safe. An image from who knows where is like a program from who knows where. Don’t just run it.

### A few words, side by side

| You say | It hears |
|---|---|
| `docker images` | Which kinds have I got, and how big are they? |
| `docker ps -a` | Which cups have been made, stopped ones too? |
| `docker exec` | Go into a cup that’s running and do one more thing |
| `docker rm` | Throw this cup out |
| `docker image rm` | I don’t want this kind any more. Fetch it again next time |

The next day your colleague buys another one and forgets the egg. They take a mouthful and say it tastes wrong today. That’s how it tastes, says the person in the shop. It was yesterday’s that was wrong.

## Topic · Images and containers

### Before we start

1. Have you ever heard “it works on my computer”? What did the difference turn out to be?
2. Are you on a Mac or Windows? Do you write more Python or more JavaScript?

### Starting code

Run `docker version` first. If you see both a `Client` and a `Server` part, you're ready. If there's only the first, or it says it can't connect, Docker Desktop isn't open. If you've never installed it, get it from [Docker's site](https://docs.docker.com/get-started/get-docker/). On a work computer, ask first whether you may. Larger companies have to pay for Docker Desktop.

On Windows, type these in Git Bash. If a command has a path that starts with a slash, like `/data`, Git Bash takes it on itself to change it to `C:/…`. When that happens, put `MSYS_NO_PATHCONV=1` at the very front of the command.

There are no files this time, only commands. It downloads an official Python image of about 46 MB, which takes up about 200 MB in all once it's unpacked (sizes seen on 2026-12-30). If you mostly write JavaScript, change every `python:3.14-slim` below to `node:24-slim`, about 84 MB and about 350 MB in all, and `python -c "print('hello')"` to `node -e "console.log('hello')"`. The rest is the same.

First see what's there already and write it down. Leave alone anything that was there before.

```bash
docker ps -a
docker images
docker system df
```

Then start a list of the containers you make. `docker run -d` prints a long string of letters and numbers, which is the container's ID. The first twelve are enough. Remove containers by ID and not by name. If no ID appears, read what it said, then compare `docker ps -a` with what you wrote down at the start. If you're not sure whose one is, leave it.

### Quick checks

1. (Step 1) Why is the same `docker run` so much faster the second time?
2. (Step 2) You make a file in one container. Can another container from the same image see it?
3. (Step 3) You start a container with `docker run --rm`, write a list inside it, and then `docker stop` it. Can you `docker start` it again to get the list?
4. (Step 3) A container's main process is `sleep 60`. Two minutes later, is it still in `docker ps`?

### Goals

- Say what an image and a container are, and how many containers you can make from an image.
- Start, look at, go into, stop and remove a container, and know at each point whether the things inside are still there.
- Clear up everything I started and nothing that belongs to anybody else.

### Leave out

Building your own image, ports, how to keep data, Compose, and how the layers in an image are stored.

### References

<https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/>
<https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/>
<https://docs.docker.com/reference/cli/docker/container/run/>
<https://docs.docker.com/engine/manage-resources/pruning/>
<https://hub.docker.com/_/python>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `docker run --rm python:3.14-slim python -c "print('hello')"` twice, then look at `docker images` and `docker ps -a` | Nothing is downloaded the second time. There's one more image and not one more container. I can say what `--rm` did |
| 2 | Start two that stay running from the same image, called `box-a` and `box-b`. Write a list in `box-a`, then look for it in `box-b` | Both are in `docker ps`. `box-b` says there's no such file |
| 3 | Stop `box-a`, start it and look at the list. Remove it, start a new one with the same name and look again. Last, start a `box-c` that does nothing at all | After stopping and starting, the list is there. After removing it, it's gone. `box-c` only shows up in `docker ps -a`, as `Exited (0)` |
| 4 | Clear up. Remove the containers on your list, see how much room is used, then decide whether to keep the image | It matches what I wrote down at the start, with only the image I decided to keep |

### Tutor notes and answer key (for the AI only)

**Step 1**

That one line does three things. It downloads the image if it isn't there, starts a container and runs what comes after it inside. `--rm` removes the container when it's finished, so it isn't in `docker ps -a`. The image stays. Hints in order: what are the extra lines the first time doing? `docker images` shows images and `docker ps -a` shows containers. Run it once more without `--rm` and compare. That leaves one behind, so have me copy its ID from `docker ps -a` and remove it in step 4 with the rest.

Ask before moving on: Which Python is on your computer, and does it matter here?

Listen for: It doesn't. This used the one in the image. It would work with none installed at all.

**Step 2**

Give me the command for the first one and let me do the second: `docker run -d --name box-a python:3.14-slim sleep infinity`. `sleep infinity` means keep sleeping. It's a job that's never finished, so the container doesn't stop. `docker exec` does one more thing in a container that's running. To write the list, `docker exec box-a sh -c "echo Lin > /tmp/list.txt"`. To read it, `docker exec box-a cat /tmp/list.txt`. Hints in order: change the name to `box-b`. Are both running? Look with `docker ps`. If it says `No such file or directory`, which side doesn't have it?

Ask before moving on: Is that list in the image now?

Listen for: No. A sealed image doesn't change. What was written is only in this one container, `box-a`.

**Step 3**

Have me guess all three results first. `docker stop box-a` takes a few seconds, up to ten by default. `sleep` ignores the request to stop, so Docker waits long enough and then forces it. A properly written program should finish up when it's asked. If you stop it, things stay. If you remove it and start again, you get a fresh one from the image. Hints in order: `docker start box-a` carries on with this one and `docker run` makes a new one. If the name `is already in use`, find its ID in `docker ps -a`. If it's on your list, it's yours, so `docker rm` with the ID. If it isn't on your list, it's somebody else's, so use another name. For `box-c`, `docker run -d --name box-c python:3.14-slim` with nothing after it. What it does by default is open Python and wait for someone to type. In the background nobody can, so it finishes. Node does the same.

Ask before moving on: Later you run a database in a container, remove it and start again. What about the data?

Listen for: It would be gone, so data has to live outside the container. The topic on volumes does that.

**Step 4**

Have me read out the IDs on my list and match them with `docker ps -a`. If one's still running, stop it and then remove it, or `docker rm -f` with the ID. Write them one by one and don't start by removing everything. Hints in order: is there one in `docker ps -a` you've forgotten? For the image it's `docker image rm python:3.14-slim`. Later topics use it, so you can keep it. Run `docker system df` once more at the end. `docker container prune` removes every stopped container, and some may belong to other projects. Look at the list first, then decide.

Ask before moving on: If you remove the image, can you still use it next time?

Listen for: Yes, it just downloads again. What's really gone is anything you didn't save out of a container.

### Quick check answers (for the AI only)

1. The image is on the computer already and doesn't need downloading.
2. No. Each has its own files.
3. No. With `--rm` it's cleared away as soon as it stops, and the list goes with it.
4. No. It finished what it had to do, so the container stopped. Without `--rm` you can still see it in `docker ps -a`.

### Common mistakes (for the AI only)

- `Cannot connect to the Docker daemon`: Docker Desktop isn't open.
- Changing a file in a container and thinking the image has changed too.
- Using `docker run` every time and ending up with a string of stopped containers. Add `--rm` if you're done with it once it stops.
- Copying `docker system prune -a --volumes` from the internet and running it. It clears out images that aren't in use, stopped containers and volumes without a name, from other projects too.

### Explain it back

A colleague says, “I went into the container and fixed the config, so it should be fine now.” What do you warn them about? What's the difference between an image and a container?

For the AI only: They changed only this one container. Start a new one and it's gone, and it isn't on any other computer. Change the file the image is built from, or pass the setting in when you start it. An image is the packaged, read-only version. A container is one running copy of it, with its own files that disappear when I remove it.

### Next

Write a Dockerfile
