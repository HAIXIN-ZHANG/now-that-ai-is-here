# Search Is Slow. Whose Clock Should We Look At?

Ms Wang has just printed the corrected roll when Lin sends a message. “I searched for photography and it took ages.” The person on call looks up at the dashboard. There’s a red line right beside the database. He types “Found the cause” and stops before sending it.

Here’s a fictional investigation. Lin searches for photography again on his tablet. The page records four moments. The person on call uses the press of Search as zero and puts the times together in Table 36-1.

| Time since the press | Lin’s search |
| --- | --- |
| 0 seconds | Presses Search |
| 1.8 seconds | Browser starts sending the request |
| 2.2 seconds | Browser has the full response |
| 2.4 seconds | The list is visible and the first course card can be opened |

*Table 36-1. Four times measured from the same press.*

## The longest wait is before the request leaves

The request started 1.8 seconds after the press. The next 0.4 seconds got the whole response back. A further 0.2 seconds went by before Lin could open the first card. In the browser’s **Resource Timing**, `requestStart` and `responseEnd` mark the start of an ordinary network request and the end of its response. The page has to record the button press and when a card can actually be opened. The first 1.8 seconds can include work in the browser, the request waiting to run or the time to establish a connection. These four points don’t tell us how much each took. And once the data has arrived, the screen still has something to do. [W3C Resource Timing](https://www.w3.org/TR/resource-timing/)

Use the request number Q51 to find the work on the service. The trace shows about 180 milliseconds of application processing before the reply goes out. The query takes about 70 milliseconds of that. Write 70 inside 180. Taking both off separately counts the query twice. This response goes out after the application has done its work, so the 180 milliseconds fit inside the browser’s 400 milliseconds from sending the request to receiving the whole reply. The other 220 or so might include transfer, waiting at the gateway or work we didn’t measure. Each side uses its own clock to measure elapsed time. The request number tells us we’re talking about the same job. To subtract two absolute times from different machines, you still need to know how far apart the clocks are. A service can put a duration in `Server-Timing` for the browser. The standard deliberately doesn’t give it a start time you can stick on the browser’s timeline. [W3C Server Timing](https://www.w3.org/TR/server-timing/)

Q51 is a request number someone can use to look things up. When a request crosses several services, **distributed tracing** can join their parts of the work. The standard `traceparent` header carries a trace ID so the next service knows where its part belongs. Recognising the same trace doesn’t put all the machines on the same clock. [W3C Trace Context](https://www.w3.org/TR/trace-context/)

The red line has a job of its own. Check what the metric covers. The slow queries were for weekly reports at a different time. Someone can look at those too. The person on call deletes the reply he was about to send. While Lin’s request was still waiting in the browser, its database query hadn’t even begun.

## Press Search again on the same tablet

A performance recording shows some synchronous work after the press. The new version tidies up all the course cards it has already loaded before sending the search. It meant to tidy the cards already on screen. The few Lin actually wants have to wait inside the door too. That accounts for part of the pause. We still have to look at the rest.

Use the same fictional catalogue and test tablet. Move that work after request dispatch and press Search again. With the rest kept the same, the request goes out sooner and the same card opens. Put the original version back to see whether the wait returns. That gives you some evidence that tidying up the cards held up dispatch. Moving it might leave the card waiting longer after the response. To find out how much time it saved Lin, measure the whole trip from pressing Search to being able to open the card.

One search was quick on the school desktop. See which build it ran and how big the catalogue was. Twenty courses and two thousand courses can sit behind the same button and give the browser very different jobs. Change the computer, clear the cache and take most of the courses away at once and it might feel wonderfully fast. You won’t know which change helped. It’s the same with a minified script. Match the source map to what was deployed. Today’s line numbers can’t tell yesterday where to sit.

Before releasing a fix, go in the usual way and time the route from pressing Search to a usable list. Keep a record of failed searches, too, along with cases where the reader left early or you couldn’t tell whether the results appeared. A count that starts when the list becomes usable has already lost the people who left while waiting for the first card. Count only the searches where somebody went on to open a card and that group gets smaller still. Letting the people who stayed speak for everyone is a good way to fall for **survivorship bias**. Also check the query, school scope and course that eventually opens. Send School B’s courses to School A very quickly and the person on call can still expect another phone call.

Try the same 2.4 seconds arranged differently. The request goes out at 0.2 seconds, the response is complete at 2.2 and the card can be opened at 2.4. The longest gap from before has vanished. There are two full seconds in the middle instead. Get the new request ID and look at the gateway and service trace. Moving the earlier work on the cards doesn’t explain these two seconds.

| Two points from one press | Q51 elapsed time | Where to look first |
| --- | --- | --- |
| Press → request starts | 1.8 seconds | Investigate page work, request queueing and connection setup separately |
| Request starts → response complete | 400 milliseconds | Find the service record by request ID. Its 180 milliseconds already include the 70 for the query |
| Response complete → card can be opened | 200 milliseconds | Look at screen updates after the data arrived |

*Table 36-2. Split one reader’s wait into three. Start with the longest part.*

A little later Ms Wang rings again. This time Lin is looking for a handout. He waited, but never found it. They only have three service traces. First they’ll need to see which belongs to him.

[Back to After the Release, Go and Sit With Ms Wang](./p6-release.md)
