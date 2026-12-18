# We’ve Fixed Search. Can We Leave the Teacher’s Inbox Alone?

Both schools get a “Preview ready” notice. Ms Wang opens hers and can read the handout. Students search for it by title and find nothing. The person who looks after search reaches for Reprocess Batch. The person who looks after notifications would rather move his hand away. A worker has already spent the night making the images and the teacher has already got her email. Which bit do we actually want to do again?

Put the handout back on three desks. The conversion worker gets a command: “Make a preview of School A’s H2.” The job leaves an output with a version and a completion state. The converter’s E17 only says the conversion has finished. The school checks the six pages. In the same commit that publishes School A’s H2, it saves P18 to send later, with a reference to E17. The index and notifications subscribe to P18: “School A’s H2 is ready to read.” One updates search. The other contacts teachers who can receive the notice, according to their notification preferences. The shared fields can be few. A school ID, file version and event ID are usually a better fit than the full handout and every student’s email address. Anyone who actually needs the contents still uses an authorised route.

## Give each service its own inbox

Follow the same P18 through the two subscriptions in Table 29-1.

| What happened | Index subscription | Notification subscription |
| --- | --- | --- |
| P18 arrives. H2 is ready to read | Pending | Pending |
| Notification is delivered and the outcome recorded | Still pending | P18 processed |
| Indexer temporarily can’t write to the target | P18 deferred or quarantined | Carries on with later events |
| Indexer recovers and makes up the missed P18 | H2 is searchable | No need to send P18 again |

*Table 29-1. One publication event at different stages in two subscriptions.*

Delivery to a subscription doesn’t fill in “Done” for it. Search went down for a while on the first afternoon. What it can catch up the next day depends on what the system kept. In a broker with separate subscriptions, you can handle copies that haven’t been acknowledged, deferred messages and quarantined messages under their respective rules. A copy that’s cleared after acknowledgement may be gone. Sending events again from a record is called **replay**. To rebuild from some point in the past, keep an event log or change records that cover that period. You can also rebuild from the current authoritative material. How long you keep those records is the **retention period**. Azure Event Hubs, for example, lets you read from an earlier position within the retention period. The Service Bus topic in [The Laptop’s Shut. Who’s Still Making the Preview?](./p5-handout-job.md) has two subscriptions. That doesn’t make it a permanent archive. [Microsoft on Event Hubs retention and reading positions](https://learn.microsoft.com/en-us/azure/event-hubs/event-hubs-features)

This is where two reasonable approaches part company. If only School A’s H2 is missing and the original record is clear, send a repair job just to the index service. Have it find the version to index now in the authoritative publication records. If you’re changing the whole index and need to tokenise all current handouts at both schools again, a new index may be easier. Take a snapshot up to a known point in the source and then catch up the changes made during the rebuild. This marker for how far you’ve gone is a **watermark**. On paper, use one ordered log. The snapshot goes up to entry 100 and includes School A’s H2. Entry 101 withdraws an old handout at School B. Entry 102 updates another book. The new index might see 102 first. Until 101 is accounted for, you can’t say it’s caught up through 102. Compare results and permissions before switching queries across. You might move an index alias to the new index. [Microsoft on Azure AI Search index aliases](https://learn.microsoft.com/en-us/azure/search/search-how-to-alias)

If a School B handout with the same title turns up at School A, pause the cutover. To go back after the switch, check that the old index has caught up with publications and withdrawals in the meantime and that it filters by current access. While it catches up, send students to the current authorised original from the course page.

Check a switch with three actual queries. Keep the same identity, search and expectation in Table 29-2 and go through them again if you switch back.

| How to search | What you should see before switching |
| --- | --- |
| Search for an exact course code at this school | The course with that code. No course with the same code from the other school |
| Search as a student at this school for “Where do we meet if it rains?” | The current notice that this student has permission to read |
| Repeat with an account whose student has withdrawn and lost access to the handout | No private passages from the former class |

*Table 29-2. Use real account roles to check three searches before switching the index or switching back.*

Both indexes might have exactly a hundred documents. Ninety-nine could be right and the last one could be the other school’s Lesson One. The total can catch a lot of missing documents. It won’t answer those three questions for you.

## Pull the plug at an awkward moment

Test notifications on their own now. The sender hands off to an email service. The email service receives the job and the connection breaks on the way back. The sender hasn’t recorded “Sent”. We’d like to send it only once, but the outside service hasn’t joined our database transaction. If it supports an **idempotency key** and lets you look up the delivery result, follow that agreement and retry or check with the same ID. If it doesn’t, weigh a missed notice against a repeated one, record why you chose and give someone a way to follow up. The queue may have a guarantee of its own. What the reader means by **exactly-once** is the teacher receiving one email. A unique internal event ID alone can’t promise that.

The index is easier to make repeatable. Use the school, material and publication version to locate the write. Once this version has been processed, the same event on a second delivery won’t create another course. A late old event can be marked as checked without reversing a newer publication. If you keep the processing result and the deduplication record in separate places, agree how to recover after an interruption. Save a slip marked “Saw P18” and leave indexing for later. After a restart it can be perfectly true that you saw the event and perfectly true that the students still can’t find the book.

Once two services have the same information, their failures have different consequences. If the notice is late, Ms Wang can still look up the preview by job number. If search is stale, a student can still get the current authorised handout from the course page. Make those routes clear and a delay doesn’t have to look like a disappearance. If search is the only way in, or one missed email makes the file impossible to find, treat that delivery as a much more important part of the repair.

Now we can answer the person reaching for Reprocess Batch. Ask which thing is missing: the preview, the search result or the notification. If only the index is behind, repair that one column. Search with the same words and an authorised student’s account to find the current version. Check that the teacher’s notification history hasn’t gained another P18. The six images we’ve already read can stay exactly where they are. Unless a new container turns up tomorrow without yesterday’s temporary directory. Then we’ll have six addresses and nothing we can open.

[Back to Ninety-nine of a Hundred Handouts Made It. Which One Does She Send Again?](./p5-two-imports.md)
