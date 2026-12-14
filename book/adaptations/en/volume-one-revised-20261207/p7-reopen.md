# We’ve Found the Roll. Can We Open the Door?

At 10:46 the recovery lead says, “We’ve found the Saturday roll in the isolated copy.” Ms Wang is at the door with the tablet she uses to call the class. She doesn’t ask how many rows are in the table. “Can I call the first name?” The lead brings up four checks the team has prepared. The first thing she needs is to know which names belong on the roll.

Stay with the paper exercise from [The Backup Is Green. Can We Get the Roll Back?](./p7-restore.md). The isolated copy has been verified through 10:11:50. While the Saturday roll was unavailable, Woodwork kept taking enrolments and some staff were still processing withdrawals through another route. Put those current records beside the old roll we found. Both have something to tell us.

## Ask four people to claim their rows

Find a known student in the isolated copy. Take Lin’s morning enrolment, with its session and business ID. It was confirmed before ten and should be in the recovered data. When you find him, check it’s the right Lin. Active enrolment, Saturday Photography at School A, with an ID that matches his receipt. There’s a Lin at the other school too. Search by name, take the first of two lines and both teachers might get a student they’ve never seen.

A second student definitely cancelled before the deletion. The history should show it, and the active roll shouldn’t give them a place. A recovery script could put back every name ever seen in the old table. The total might look about right, with a chair for somebody who’s no longer coming. Check the active state, the order of any cancellation and new enrolment, and whether the rules have changed. “Used to be here” doesn’t give a row a ticket for today.

A third student enrolled in Woodwork after the deletion. That class was open all along and the student has a valid receipt. Replace the live database with a copy from 10:11:50 and that entirely legitimate enrolment would disappear. When you can identify the affected scope, extract the necessary records and relationships from the isolated copy, then merge by school, session and business key. Make the repair verifiable and safe to run again. If you really have to switch the whole site, you need another way to replay or check the new work from the gap and deal explicitly with anything you can’t establish. A quick switch doesn’t bring back time for the students.

The fourth student withdrew at 10:27 and no longer has permission to open the handout. Say the office processed it through an entry that still worked and left a log we can check. Restoring enrolment history shouldn’t take that student’s permissions back to yesterday. Use the student’s current identity to check the list, search summaries, previews and download route. The roll alone isn’t enough. If identity and course records come from different systems, say which governs current access and how a conflict is handled. Keep a private handout closed while access is uncertain. Recovery won’t give both schools a turn at reading it.

Keep a short acceptance record for these four people. Give the teacher the business outcomes and keep the detailed IDs where they belong. The active student can be called. The cancellation leaves an empty place. The valid new enrolment in the other class still exists. The student who lost access can’t open private material. Check each of those before comparing totals. Four green ticks should light up four different things.

## And the student in those ten seconds?

There are still ten seconds the available recovery material can’t reliably cover. Before Ms Wang puts the figures away, the person on call needs to say where the evidence stops. Perhaps nobody did anything. Perhaps someone finished enrolling at 10:11:55. Ten seconds measures time, and tells us neither a maximum number of missing records nor that there’s exactly one. Look at authorised business receipts, independent audit records, retained transaction positions or corresponding downstream operation IDs. Find evidence of both the action and what happened. A front-end click only shows that somebody pressed. It gives us no grounds to create an enrolment and call it recovered.

If the student has a receipt you can verify and the office finds the corresponding commit, reconcile it by the original business ID and the current valid state. If a record that should exist is missing, restore it under the agreed process. Record the evidence and who made the change. One student at the counter has been turning over their phone for a while. They only remember having pressed the button. Ms Wang checks the School A Saturday session again. Their name still isn’t there.

“Shall I enrol again?” the student asks.

“Hold off for now. I’ve checked this School A session. I can’t tell whether we recorded it in those ten seconds.” She calls over the person on duty in the course office. He hands the student a slip with a case number. “I’ll look into it. I’ll reply by eleven using the details you left. If you haven’t heard by then, bring this number to the desk and ask for me.” The slip keeps the question with someone. Putting a name on the roll can wait until the office finds the original record or agrees with the student how to handle a place.

The office keeps that case open. The ten-second gap tells the database team how far the evidence reaches. The case slip from the door puts one unresolved question in the hands of someone who can follow it up.

## Walk a little further after opening

While the isolated copy replayed, the office checked receipts, withdrawals and new enrolments in the other class. The four cases and the test accounts are ready. We’ve left all of one minute on paper for this last step. That assumes the merge script and checks for those accounts are ready to go. The merge starts at 10:46. As soon as it finishes, the checks run in parallel through the usual entries. The person on call reads the results before deciding whether to reopen. In a real drill, if a check is still running, so is the clock.

Open School A’s Saturday roll with a test account that has Ms Wang’s permissions, then check through the student entry too. Lin’s enrolment ID should match his receipt. The student who cancelled shouldn’t have a seat again, and the new Woodwork enrolment should still be there. Switch to the School A student who withdrew. Neither the list nor the search snippets should give away the handout’s contents. Try the old link. Preview and download should both be refused. A School B account still can’t open School A’s roll or private handout. Search for the course and open the current handout. If the index is still catching up, direct students to Class Materials for the original and say so in search. An empty index can politely tell everyone their school has no courses at all.

At 10:47 the checks are done and the usual Saturday entry opens. The teacher can call the roll. Students can check their own enrolments. From 10:12 to 10:47 is thirty-five minutes, five past the half-hour target. The recovery point objective (RPO) allowed one minute. The ten seconds are within it, and the work in that gap still has to be checked. The recovery time objective (RTO) gave us half an hour. The people outside waited five minutes more. Start counting from discovery at 10:15 and three of the minutes fall off the record. [NIST on recovery point objective](https://csrc.nist.gov/glossary/term/recovery_point_objective) · [NIST on recovery time objective](https://csrc.nist.gov/glossary/term/recovery_time_objective)

Next time you want a shorter wait, see when the team found the problem, when isolation was ready and when you had a result to check. Skipping the permission check for the withdrawn student might be quicker. So would letting the handout back into their hands.

Figure 41-1 looks back from the deletion once, then looks forward.

> **Figure 41-1, text version.** The verified point is 10:11:50, ten seconds before the 10:12:00 deletion. Operations in those ten seconds still need reconciling. The roll stops at 10:12 and the problem is found at 10:15. The half-hour target is 10:42. The expected roll is found in an isolated copy at 10:46. The normal entry reopens after checks at 10:47. Total wait: 35 minutes, five beyond the target. Timeline spacing is not to scale.

Check again after a while. Delayed imports and receipts might start coming through. An old event mustn’t undo the current version we just verified. Mark a baseline for repaired business records and watch new enrolments, cancellations and replays separately. New uploads from both schools should still take the usual route. It’s easy to save last night’s book and forget you paused all of today’s. Leaving emergency mode means finding an owner for every temporary limit and deciding with them which ones still need to stay.

At handover, leave the recovery version, scope and times, the most recent commit you can establish, which routes someone checked and which case is waiting for an answer from the office. The ten seconds and thirty-five minutes here are from a paper exercise. On the day, put the two times you can verify on either side of Figure 41-1, and put every unresolved case number in someone’s hands. Leave these example figures here.

Ms Wang turns the tablet towards her and calls the first name. The students have the current handout as well. If the course assistant says, “Don’t worry, meet at the north gate even if it rains”, we’ll need a different set of skills. The database can be whole, the page can open and search can work perfectly. The answer can still send someone to the wrong place.

[Back to The Backup Is Green. Can We Get the Roll Back?](./p7-restore.md)
