# Three Traces. Which Search Was Slow?

On the phone, Ms Wang fills in the rest. The course cards came up. The handout Lin wanted didn’t appear in search. His tablet still has School A’s Weekend Photography page open. It’s running v8. The person on call writes down Q51 from the last search. He only has three server traces.

We’re still in the fictional investigation from the last chapter. One trace says School A, Q51, and matches Lin’s course search. The second spent two seconds waiting for storage, but it’s School B’s Q83. The third is also at School A. Its job type and caller both say the admin page was making a weekly report. Give all three to AI and it could write an explanation in no time. First ask the person beside the tablet to do something smaller. Circle Q51. Those two seconds in Q83 belong to another request. Three traces can’t tell us whether other School A requests had the same problem.

## Two things happen to the same student

Once we’ve found the right trace we can tell the pause in the browser from the processing that came after it. Q51 helps line up this particular wait. It doesn’t tell us whether a handout is in search. Try a separate request. From School A’s usual entry, have Lin switch to handouts and search for the same thing. The query succeeds, the API returns an empty array and the page says “No handouts found”.

If the service had failed and the page translated it into “None”, we’d go back to the API agreement in Part III and give people a way to retry. This time the service did say it found no match. Check who should be able to find the handout and which catalogue the search service is using.

## Is the handout still there?

Ms Wang finds School A’s current H2 handout from her course management page. Her being able to open it tells us the teacher’s key still works. The person on call tries a test account with the same permissions as Lin. It can open the H2 original from Class Materials. Use the same account for search and the results are still empty. So in this check at School A, the same student can read the original but can’t find it in search. No need to make the teacher upload the book again yet.

Consider two possibilities. If the index is still on H1, getting H2 from the materials page won’t help search. Compare the latest publication sequence with the one the index applied, then check its subscription’s delivery and acknowledgement. If the index has H2 but the query uses the wrong school or filters too much out, an administrator may find a book that a student can’t. There’s no need to convert six images again to check the school scope and course access used in the filter. Suppose somebody in the office opens the filing cabinet with their own key and tells Lin, “There, yours works now.” That’s about what an admin search proves. Try the search box again with a test account that has the same access as Lin.

Check the index version. H2 is already in there. The odd thing is that Lin’s search still says Saturday. He moved to Sunday but the search session is carrying his old class. Class Materials checks the current enrolment on each visit, so H2 still opens there. Give the test account the same stale Saturday filter in search. Refresh only that filter to Sunday and search again. H2 appears. Fix search on that route and check when results should disappear if the student changes schools or withdraws. Take away the permission filter and anybody could find the book for him. That isn’t the repair we want.

## Suppose we don’t have Q51

**Trace sampling** keeps only a share of requests according to its rules. If it favours failures or slow requests, these three traces can’t estimate how often the rest of the school has the same pause. [OpenTelemetry on sampling](https://opentelemetry.io/docs/concepts/sampling/)

Without a complete server trace, we might have the browser’s timing, a single status record at the entry and metrics grouped by version. We can still take a small step. The entry saw a request and has a response status. The browser knows when it sent and received. We still need evidence to divide the time among gateway, queue, application and database. Try the same build, permission shape and catalogue size in a controlled exercise. If needed, increase sampling for this type of issue for a short time and limit what you retain. Many real investigations start without observations for every step of the original incident.

Keep a few plain sentences to separate a reproduction from a recording of the incident. “The student reported this.” “The request evidence we kept shows this timing.” “When we changed this one thing under the same controlled conditions, the problem went away.” “We haven’t shown that another school’s report has the same cause.” Each sentence can stand on the evidence it has. If new evidence points somewhere else, replace the uncertain sentence. You don’t have to find a log that looks a bit like yesterday’s conclusion.

The person on call gives Ms Wang a route Lin can use now. “Open School A’s Sunday Photography class and choose Class Materials. Open the current H2. We checked that route with a student account. We’ve repeated the missing result after switching classes. Search is still being fixed.” Lin opens the handout with his own account and checks what to bring at the weekend. The person on call keeps the slip with Q51 circled. If someone reports a wait, he’ll write down which request it was. If a handout goes missing in search, he’ll also note whose access they used and where they tried to find it. Both reports came from Lin. They still need two separate entries on that slip.

[Back to Search Is Slow. Whose Clock Should We Look At?](./p7-slow-search.md)
