# The Workers Are Back. Do We Open the Doors All the Way?

The team has just fixed the preview write permissions at School B. Someone posts a green tick in the chat and asks if large imports can start again. Ms Wang still has the receipt for J42, waiting for this morning’s B2 booklet. Jo is about to send today’s hundred books. There are two groups at the door. Shout “Everything’s working” to both at once and in a few minutes the person running recovery may need to practise saying “Please wait” again.

In this fictional exercise, the teacher has already handed in her book. Jo has no acceptance number for the new batch yet. Give Ms Wang a result from the receipt she already has. Jo will need to wait for spare capacity. If the service still can’t take her batch, tell her whether it left a job that could go ahead on its own. Put “Temporarily unavailable” on both screens and both people may decide to press again.

## Bring back one old book first

Let the worker whose permission was fixed take J42 again. Same B2 and the worker’s own key. Both pages are written this time. The person on call watches J42 disappear from the list of conversions. On the phone Ms Wang asks, “Why am I still waiting?”

Take your hand off Run Again. Follow the original receipt. Both J42 images are there. The source version, page order and checks agree, but B2 is missing from the course’s publication record. Verify B2 is still the current version authorised for publication and finish publishing it on the original job. Put those two pages back on the School B course. If page two had been missing, fill that gap and check first. If the teacher sent a new version, find out which one should be current. All three situations can look much the same from a row disappearing from the queue.

Ms Wang goes back to the morning’s course link using her own account. Both pages open. The last has the updated meeting point for B2. A student at the same school with access to the class can open it too. Try a same-school test student who isn’t enrolled and they’re still refused. Now the person in charge records J42 as readable. By the time the teacher puts away the receipt, Jo’s batch is still at the door. Try a few other jobs before letting it in.

Let a new job through from the other school to make sure tighter access hasn’t blocked somebody who used to be able to read. The two short books are easier than a long handout. Next choose one that previously needed a retry on page four and see whether it resumes from a verified checkpoint. See that both old and new jobs work, including short books and one longer one. Then the green tick at least covers those cases. If only a special font still causes a permanent failure, isolate that type and tell the teacher. Books that already have a way through can get on with it.

## What to watch with the door half open

Suppose the backlog needs 360 pages of ordinary conversion. A controlled probe suggests the workers can keep completing about sixty pages a minute with the current kinds of file and concurrency. Ordinary uploads already allowed in add about thirty a minute. If those conditions hold, the backlog shrinks by about thirty pages a minute. That’s twelve minutes to catch up. These are pages of roughly comparable difficulty. If pages filled with large photos take much longer, split them into categories. The thickness of the handout can’t make a promise on behalf of the CPU.

Jo would like to admit another twenty-five pages a minute from the bulk import. That leaves a net five a minute for the backlog. The 360 take about 72 minutes. That’s a calculation for the whole backlog. Ms Wang has just read the second page of J42 and has no reason to sit there for another seventy-two minutes. If her book were still unpublished, we’d look up that job to see where it was and what was blocking it. Let in ten pages a minute instead and we expect twenty a minute for old work, about eighteen minutes to catch up. The person in charge tries ten and agrees to check again in ten minutes. This is **staged recovery**. Releases can do something similar. Let a small portion of traffic try the new version and compare it with the old one. Here we’re testing how much work the repaired service can carry. [Google SRE on canarying releases](https://sre.google/workbook/canarying-releases/)

If the completion rate drops to 35 pages a minute while 40 are coming in, the backlog starts growing by five pages every minute. Stop that extra allowance and find the new bottleneck. At handover, compare arrivals, finishes and time spent by the oldest waiting job over the same window. Then take the original receipt and go to the book. Even if the total is falling, the oldest job might be stuck on page four. Its teacher is still waiting.

The team puts a few possible outcomes in Table 39-1. Keep looking at the oldest unfinished job even when the total keeps falling.

| What we see now | What still needs checking | A decision we can take back |
| --- | --- | --- |
| More pages finish than arrive and the oldest wait gets shorter | Can the previously affected school and versions get through? | Increase a little and keep watching the same old jobs |
| The total falls but the oldest job gets older | Is one file type failing repeatedly while the healthy jobs finish? | Hold that type back and investigate the bad page separately |
| Writes are back and students still can’t open the file | The publication record, current permissions or delivery path may still need work | Stay at the small allowance and verify the usual reader entry |
| Dashboards are quiet and a teacher is still waiting for an old job | Was the queue cleared or separated from its acceptance records? | Reconcile against receipts and rebuild missing work if needed |

*Table 39-1. What to check before letting the next batch in.*

For each increase, say who decided, which window they looked at, when they’ll check again and what would make them go back to the previous level. More workers can run into a new bottleneck in connections, storage writes, per-school concurrency or an external converter. If the current level already fills the only writing path, sending more people down the same corridor can only put a more impressive number next to “Processing”. Keep a configuration you can restore quickly. A disappointing probe needn’t close both schools.

## Whose day is back to normal?

Once the doors are open, the incident record needs more than “Fixed at 10:45”. When did the first write succeed again? When could an ordinary reader open the preview from the old job? When could we let all the batch imports back in? And when could we account for every job in the backlog? Those can be four different times. The teacher cares most about the second. Jo may be waiting for the third. When the team looks back, it will still ask how many of those old jobs needed the school’s help because they couldn’t be handled automatically.

Hand temporary decisions back to their owners. Remove emergency permissions or check that they’re still needed. Restore paused notification subscriptions. Put sampling back to its normal rate and expire extra traces as agreed. Leave a record of jobs done by hand so the next replay doesn’t send another letter. Give the next person the established facts and the open questions. The full chat can stay where it is. They need to know where the book with the bad fourth page is now. They don’t necessarily need to hear everyone’s first guess.

The books we accepted stayed under their original job numbers. Once the worker was fixed, it could pick each one up again. Now suppose the thing that’s missing is an enrolment that had already succeeded. More healthy workers would only look rather harder at the same incomplete roll. Next time someone presses Delete by mistake, Ms Wang needs to know whether last night’s green backup tick can bring the names back.

[Back to One Handout Found. Another Is Still Waiting for a Preview](./p7-queue-incident.md)
