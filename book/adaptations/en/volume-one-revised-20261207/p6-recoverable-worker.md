# At Page Four, Who Remembers the First Three?

Last chapter, Ms Wang could turn to page six even after the container changed. Wind the exercise back a little. The worker has just drawn the photo on page three, the one taken on an old phone, when it stops replying. The teacher still has the same job number. When the next worker finds the book, should it start at page three or page four?

This is a separate fictional exercise. The original is saved. The course page won’t publish the preview until the whole book has been checked. A worker can throw away its temporary workspace. Picking up where it left off depends on what it left somewhere the next one can find.

## First ask whether it’s worth starting over

Say we only need one cover. The input is an original of a known version and the output has a consistent identity. It fits into one short call, and doing it twice wouldn’t cost much. An on-demand function could do it. For example, if AWS Lambda gets the same event twice, the application can use the school, original version and output settings to recognise the same work and publish the valid result once. Handling the repeat is part of the application’s agreement. [AWS Lambda on duplicate events](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html)

With large images and unusual fonts in a whole book, starting again after the first three pages costs more. You could still start over each time and only tell the teacher when the whole book is ready. For a short booklet that might save a progress table. For this exercise we’ll work in pieces and resume. A long-running worker or a series of short calls can do it, provided there’s somewhere to record which results are safe to reuse. Save a verified step that can be a starting point next time. That’s a **checkpoint**. Ms Wang’s job number stays the same. The person taking over changes, and so does how much of the book they can recognise in the job record.

## Give page four an address someone can check

Let the old worker take the first lease. The first two pages are on record. It writes the third into persistent storage in a location for this attempt alone. Before recording it against the job, the process exits. The next worker may find an image, but the job only vouches for the first two. If the worker can verify that the image is readable and matches the school, version, page and conversion settings, it can record the image as part of its own progress. Without enough evidence, make the third page again and leave unclaimed output for cleanup. There’s one step between writing a file and making that file count.

Now move the failure a little later. Page three has been checked and recorded. Before the worker acknowledges the queue message, it’s redelivered. The next worker can read the first three entries, open the objects to make sure they’re still readable and start at page four. If the ticket merely says “Reached page three” without an address that actually opens, we’re back at those six addresses in the last chapter that led nowhere. A page only counts if you can get the picture back. If the third page has to be redone, pages three to six make four pages of work. If the first three can be verified, only pages four to six remain. Either way the teacher can’t read half a book from her course page before it’s published.

There’s an awkward third moment. The old worker stops answering, its lease expires and the new worker gets to page four. The old one comes back with a full set of pictures it thinks are quite good. A lease expiring gives another worker a chance to take over. A worker that stalled partway through can still wake up and carry on. When the result is saved, make the destination check the current attempt number in the same conditional write that updates the publication record. Say the old worker had number 101 and the new one has moved the job to 102. The old worker comes back with 101. Even if all six pictures open, the write still requires the current number. The number that the service checks as it writes is the **fencing token**. If the old number matches zero rows, stop there. To publish, the worker needs the current number, the original version the school still intends to publish and a fully checked book. An old worker can neither replace the new publication record nor mark the whole job failed. [Google’s Chubby paper §2.4 on receivers checking the lock generation](https://www.usenix.org/legacy/event/osdi06/tech/full_papers/burrows/burrows.pdf#page=5) · [PostgreSQL 18 on conditional UPDATE](https://www.postgresql.org/docs/18/sql-update.html)

Leave the old worker’s pictures where they are for a moment. If neither the valid entries on the job nor the publication record refers to an image, put it on the cleanup list. As long as another worker can still claim it, keep it. Before deleting it, prevent anyone from recording or claiming it, then check both sets of references again. Otherwise you could finish checking that nobody needs page three a second before the new worker signs for it.

Figure 31-1 puts the three stopping points side by side. Follow the job record to see where to pick up.

> **Figure 31-1, text version.** Write the output, record verified progress and then acknowledge the queue. Until page three is recorded, the job only vouches for pages one and two. Record page three if its identity and readability can be verified, or redo it. If all three are recorded and readable at redelivery, resume from page four. When the old worker comes back, the publication write checks the current attempt number on the job record, so the expired number can’t publish. The course page changes once the whole preview has been checked.

## Let Ms Wang check the result

Give her a test handout that’s easy to recognise. School A is on the cover, page four shows an umbrella and the last page carries the version. Record completion of page three and check that the image actually opens. Have the worker exit before acknowledging the message. Hand the job to a worker with no access to the old temporary disk. Ms Wang looks up the original job number and sees that three pages are done. The images on the course page haven’t changed yet. When six pages have been checked and published, she opens page four from the course and sees the umbrella. The last page carries the current version.

When School A has its preview, try the same route as a School B student. The original permissions still apply. Then redeliver the job message. The course page shouldn’t gain a second book that looks just like version two. Count six files in a folder and you can get a perfectly satisfactory six by adding three from School A to three from School B. Check the title, school, version, page number and the route a reader normally takes. Then six might mean what Ms Wang meant by it.

Ms Wang turns another page. Put what the job could actually vouch for at each stop on one sheet.

| When the worker leaves | What to check first | Where to continue the same preview |
| --- | --- | --- |
| Page three is written and hasn’t been recorded | Right school, source version, page and settings, and a readable result | Record page three if it checks out. Otherwise redo it |
| The first three pages are recorded, without a queue acknowledgement yet | Read the three entries from the job and check the files actually open | Continue from page four, with three pages left |
| Worker 101 comes back after the job has moved to 102 | Check the current attempt number on the write itself | The old number can’t change progress or publication. The course page gets one fully checked book |

*Table 31-1. If a job says it reached a page, it has to be able to produce that page.*

Keeping the first three pages takes a record of where the images came from and a way to clean up the ones we didn’t use. This time the worker was looking for page four of the same book. If the teacher sends another version, or we change the tool that draws the words, yesterday and today still have a page four. Does the old picture still count?

[Back to What Got Left Behind When We Moved the Same Application?](./p6-room.md)
