# One Handout Found. Another Is Still Waiting for a Preview

At ten o’clock, Ms Wang at School B opens her class link. Both pages of the original are there. The preview still says “Processing”. School A has just found a way for a student who switched classes to open his handout. This time the teacher at School B gives us a different slip. Handout B2, two pages, accepted at 9:42, job J42. She moves her cursor back to Upload and waits to hear whether she should send it again.

Stay with our fictional morning. Ask her to keep the receipt. Use it to confirm that School B’s handout was accepted. For what’s happening now, look up the original job. She’s been waiting eighteen minutes. Telling her “The worker is still alive” sounds like reassurance for the worker.

## The little circle has been turning for eighteen minutes

The worker still answers its health check. Jobs keep getting picked up. Count claims as output and delivering a message twice can look like twice the work. The person on call finds two attempts under J42 and records them in Table 38-1. Something between claim and publication still hasn’t been done.

| Time | What J42 recorded |
| --- | --- |
| 9:42 | School B’s B2 accepted and registered as one job |
| 9:43–9:44 | First claim. Write to the publication location refused |
| 9:46–9:47 | Redelivered and claimed again. Same step refused |
| 10:00 | Teacher can open the original. Course page still has no two-page preview |

*Table 38-1. J42’s two attempts share one acceptance receipt.*

It took a minute from acceptance to the first claim. The teacher waited eighteen. Those minutes include both attempts and the gaps around them. A queue can hide a message for a while when a worker claims it. That period is a **visibility timeout**. If it expires before the worker acknowledges the message, the message may appear again. The queue can also move repeated failures to a **dead-letter queue** (DLQ) under its policy. Someone still has to look after the teacher’s original job. The two times tell us it was claimed twice. They don’t give us the timeout setting. [Amazon SQS on visibility timeout and dead-letter handling](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)

Two “write refused” entries send the person on call to the worker’s key. Take one short test file both schools have allowed and have the worker use its real runtime identity for each school. It can read the original and produce output for its own attempt. At School B’s publication location it’s refused. A person using their admin account might get straight through. Next time Ms Wang uploads a book, it’s the worker’s credentials that will count.

School A also has a batch of long books waiting. They’ve been coming in since eight and there are many more pages after nine. Look separately at the jobs that haven’t been claimed and show no permission error. A sixty-page book and a two-page booklet each count as one job. They keep a worker for different lengths of time. To check capacity, count pages completed and arriving per minute for comparable files. Look at how long the oldest waiting message has been there as well. If six hundred pages arrive in ten minutes and four hundred finish, a paper example with no withdrawals and no duplicates adds two hundred to the backlog. That’s a reason to take fewer big books for now. The queue’s **age of oldest message** metric can show a trend. For the teacher’s eighteen minutes, use J42’s business receipt. In an Amazon SQS standard queue, messages claimed repeatedly can drop out of the oldest-message metric. When moved to the dead-letter queue, their age there starts at the move. [Amazon SQS on oldest-message age](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-available-cloudwatch-metrics.html)

More workers with the same permissions might clear some of School A’s backlog. They’ll still be refused at School B’s publication location. Hold off accepting new large imports and keep each accepted job under its original number. For a new upload we can’t take, tell the teacher whether a job number was issued.

## Leave an alert the next person can act on

The teacher wants to know whether ordinary short handouts that meet the submission rules can be opened from their usual course page within ten minutes of acceptance. Decide which accepted jobs count before looking at the figures. Give each one the full ten minutes to be observed. A repeated delivery still counts as the same job. The preview has to be readable from the course page. Even if the job says Done, check what the reader gets. Put newer jobs in a pending group until they’ve had time. Big batches can have their own agreed conditions.

Take ten ordinary short handouts accepted before nine. At ten o’clock, eight had become readable within ten minutes of their own acceptance. One became readable at minute eleven. One was still failing. Eight out of ten made it on time. If the question is how many can be opened now, the answer is nine. The late one arrived in time for the second count. Its own ten-minute deadline had already passed. J42 was accepted at 9:42 and isn’t in that group of ten. Eighty per cent is the **service level indicator** (SLI) for this example, against the measure we stated. A **service level objective** (SLO) sets the share of jobs the school wants to make that deadline over an agreed period. This morning’s ten tell the person on call to look at the preview path. To check permissions, go back to the job and the comparison using the worker’s real identity. [Google SRE on implementing SLOs](https://sre.google/workbook/implementing-slos/)

The person on call leaves an alert. “Ordinary short handout previews, both schools. Ten jobs accepted before nine, checked at ten. Eight readable on time, one late, one still failing. Separately, School B’s J42 had two refused publication writes. Use its original ID to look in the restricted job record. Preview on-call to check the worker’s permission to publish at School B. Check J42 and the course page again at 10:20. Keep large imports paused.” There’s a route to check, a person to do it and a time to come back. For a particular book, keep the number in a job record people are authorised to see. Put every job ID into a metric label and you can get a time series for every combination of label values. That’s the label **cardinality** problem. Keep a few groups you can compare for trends and use a job ID when looking up individual work.

He replies to the teacher at School B as well. “The original still opens. Keep this morning’s receipt. We’ll carry on from the same job.” She closes the upload window.

He keeps this page for the next shift. Next time the same spinner comes up, a receipt can help you find how far the work got.

| What the job says | What to look for first | What to do next |
| --- | --- | --- |
| Accepted, still unclaimed | Arrival and completion rates for comparable pages and the oldest unclaimed wait | If there’s a backlog, limit new bulk imports and keep accepted jobs |
| Claimed, repeatedly failing at the same step | Attempt records for this job, worker identity and attempted write location | Check the reason for the refusal and isolate repeatedly failing work |
| Pages ready, course page can’t open them | Current version, publication record and the usual course entry | Once you’ve confirmed that the version can be published, finish publication under the original job and verify access with an authorised account |

*Table 38-2. The same spinner gives the next shift three places to start looking.*

At 10:20 the maintainer fixes the worker’s write permissions for School B. Someone asks if they can reopen large imports. The people on call first get out the job they kept. J42 still owes Ms Wang the same two pages she sent in the morning.

[Back to Three Traces. Which Search Was Slow?](./p7-small-sample.md)
