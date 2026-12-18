# What Got Left Behind When We Moved the Same Application?

Last night Ms Wang uploaded the six-page Lesson One to the test site. She turned all the way to the last image. “Version two”, in the bottom right corner. The proofs were the right ones. She could put the laptop away.

The next day she opens page six and gets a blank patch. She tries again from page one. None of the six opens. The person helping her looks up the job. There’s one address for each page in the database, all six of them. The application hasn’t forgotten how to count. Let’s see where it put those pictures last night.

This is a fictional exercise in moving the application. On the first night, the site and conversion worker ran in the same container and read and wrote in the same preview directory. The machine kept working after Ms Wang closed her laptop. The next morning, the deployment uses a new container from the same image with the same database. The pictures in last night’s directory haven’t come with it.

Before starting a conversion again, see what happens with the old container. We still have it for the exercise. Use the same teacher’s account and the same version of the handout. Send one read through the old container and then the same read through the new one. The old container opens six pictures. The new one opens none. The book, reader and job are the same. All six addresses are still in the database. What changed was the machine trying to follow them. It helps that last night’s machine is still here to tell its side.

## Bring back yesterday’s worker first

Here’s a check that can make things look better than they are. Restart the conversion process inside the old container. Its directory is still there, so Ms Wang turns to “Version two” as before. All six images are real, and so is the restart. That tells us this process can start again and read from the old disk. Replace the entire container on the next deployment and the same directory name leads to somewhere new.

If both containers mount the same separate disk, you might get a different result. What matters is where the pictures were actually written and whether that storage survives the move. We’re distinguishing **temporary storage** and **persistent storage**. An image takes the runtime and conversion tools with it. Pictures written to a container’s writable layer stay with that container. Mount the same volume to both and they can read from the same place. Table 30-1 uses the same handout for all three checks. [Docker on storage](https://docs.docker.com/engine/storage/)

| What we do in the exercise | Where the preview actually lives | What the teacher can read from the authorised entry |
| --- | --- | --- |
| Restart the process inside the old container and keep its directory | The old container’s writable layer | All six pages. The read still uses the old disk |
| Replace it with a new container from the same image, without mounting the old disk | The six pictures are still in the old container’s writable layer | Six addresses, none of the pictures |
| Move the previews to persistent storage and switch to a new container with an empty workspace | Storage that both deployments can access with the right permissions | All six pages of the same handout, labelled “Version two” on page six |

*Table 30-1. Restarting a process while keeping its directory tests something different from replacing its container.*

When you hand the work over, record which container produced the image, which one read it and where page six is actually stored. Both sides can say “previews” and be talking about two disks. The worker can make those six pictures again. If it puts them back in a temporary directory, the next container can give the teacher the same wait all over again.

## Check one thing before loading the van

If you can open the pictures in the old container, you know conversion happened. If the new environment can’t make even the first page, start somewhere else. Does the process exit as soon as it starts? Do the logs say it can’t find the conversion command, is missing a font or can’t get the original? A lockfile can help pin the versions of code dependencies. The PDF converter and fonts you installed on your machine don’t travel with it simply because it’s well organised.

Build the image for the intended deployment platform, check the converter and fonts as part of it and record the image digest. The next environment takes the verified build. Settings such as ports, storage addresses and credentials still come from that environment. With matching digests, if one deploy runs and the other can’t reach storage, start with configuration and permissions. That’s one fewer layer to suspect. [Docker on pulling an image by digest](https://docs.docker.com/reference/cli/docker/image/pull/#pull-an-image-by-digest-immutable-identifier)

Sometimes the health check is already green. It has done a job. We know the route it checks can answer. If all it reaches is an endpoint with a fixed reply, the light can stay green while the storage is disconnected. Try reading a test original and writing a preview through the deployed worker’s usual network and identity. If you can’t connect, check the address, port and network paths. If you connect and the request is refused, check who the worker is, which school’s originals it can read and where it can write previews. Reading it with a maintainer’s account won’t answer those questions. Keep a record of which action was refused. Leave the key out of the log.

## Let page six answer for itself

The worker can still use its own workspace to put things down while it runs. Keep the originals and previews intended for students in controlled persistent storage. You can make the intermediate scraps again. For the six deliverable images, wait until storage confirms the writes, then record where to read them. If storage hasn’t received them, or if they’ve been written but aren’t registered yet, leave them unready. An address in the application won’t save the teacher a trip tomorrow if there’s no picture behind it.

If the old preview is down to six addresses, you can regenerate it from a saved original. Keep the old job in the database so the course office knows the handout was processed before. Point the course page at the rebuilt preview when it’s ready to deliver. An original gives you a way back. If that didn’t survive either, a busy worker can do no more than ask Ms Wang to upload it again.

For acceptance, ask her to open Lesson One from the course as she normally would. Check it’s the School A copy. Open all six pages and look for “Version two” at the bottom of the sixth. Then use an instance without the old working directory and repeat with her own account. We’re trying to open pictures. Counting six rows in the database won’t get us there. Then try the same entry with a School B account that can’t read this handout. Even if its request reaches the application and it has the address, School A’s pictures must stay out of reach. One check asks whether storage survived the move. The other asks whether the current person can receive what’s in it.

Next time someone says the move went smoothly, take those six pages along and ask one question. Once you replace the old machine, can a student still use their usual entry and permissions to get the right version? Opening the images in the new container tells us how this move went. Recovering from a storage failure is another exercise, with questions about which copies exist and which version can be brought back. Ms Wang wants six proofs she can take away. Don’t make “Saved” sign for every problem she might run into later.

A tiny thumbnail may fit into one short call if the input is saved and a repeat can recognise the same result. If an entire book often gets cut off halfway, moving it to another room still leaves someone with the question of where to pick up. Once Ms Wang can read page six, move the exercise back a little. Suppose last night’s worker left just after finishing page three. Which page should the next worker turn to?

[Back to We’ve Fixed Search. Can We Leave the Teacher’s Inbox Alone?](./p5-replay.md)
