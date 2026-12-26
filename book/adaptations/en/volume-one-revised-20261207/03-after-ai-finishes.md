# Once AI Has Written the Code, What’s Left for Us?

A friend wants to print the list before the doors open for his talk. Show him the sign-up page, type in a name and press the button. “Registered”, in a cheerful green. If he pressed Print right now, how many names would come out?

Suppose the site began with one form and a temporary endpoint that replied with success when a name reached it. AI has now added code to save registrations and look up the list. Your friend is in no rush to see the code. He wants to sign in to his event, open the list today and find the new names still there tomorrow. Someone registering also wants to know something. When I get to the door, will my name really be there?

Let’s follow one name through this fictional draft. The service must check eligibility and save the registration before the page can celebrate. The organiser should only see their own session. A person registering can come back to read their own record. Leave email, payment and the last place for another day.

## Follow one name all the way through

When you type into the form, the name is still only on the current page. Submit it and the browser sends the name, email and event ID to the backend, the program on the server that handles the request. It checks the input and whether this action is allowed, then passes the registration to the part that saves it. In our example the server only returns information confirming the registration after it’s been saved. The page uses that reply to tell the person what happened. [MDN on the anatomy of a dynamic request](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview#anatomy_of_a_dynamic_request)

The organiser asks for the list in another request. The service checks which event he can see, reads its registrations and delivers them to the page. On screen, submitting and opening the list are separated by a few buttons. In the system they have to meet at the same business record. Knowing the event’s number doesn’t let a browser ask the database for all the names.

“Saved” is the promise we’ve asked storage to keep. To see whether it does, look a little further. A function named `save` or a number in a reply can’t establish that on its own. HTTP `200 OK` indicates a successful request. What its content means also depends on the request method. To find out how far the registration has actually got, check what the API promises and what the code does. [RFC 9110 §15.3.1 on 200 OK](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.1)

We can draw the route now and still feel a little lost when the backend files open. Which function does the name enter? Which part writes it and which brings the answer back? That’s a good place to ask AI to help you look.

## Ask AI to show us the route first

Give three files in the teaching draft names. `SignupForm.tsx` submits the form. `registrations.ts` handles registration and authorised list access. `registrationStore.ts` reads and writes the records. Start with the form and follow one submission in.

Instead of asking AI to “Explain the backend”, give it the form’s submit function, the matching request handler and the storage module. Add the outcomes you agreed on. The registration has to be saved. The organiser has to be able to find it. The page has to wait for the saved record before confirming. Now we have a question it can work on. “Follow this submission. Show where the request comes in, where the record is written and which result needs to come back before the page shows success. Point to the code. Mark any part that isn’t present.”

In this example AI gets it right. The form sends its request to the registration endpoint. After checking it, the handler calls `insertRegistration`, which writes the record. The caller gets the result and builds the response. The list goes through `listRegistrations`, which reads the records for this event after the request has been authorised. A few names left around the editor now have an order we can follow.

Open the storage function, then go back to the code that calls it. Code 48-1 uses pseudocode for the bits that decide when to show confirmation.

```text
registrations.ts (after input and permission checks pass)
  saved result = wait for insertRegistration(registration details)
  if the write is unconfirmed: do not return a registration confirmation
  otherwise: return a registration confirmation

SignupForm.tsx
  after a registration confirmation arrives: show “Registered”
```

*Code 48-1. The page confirms registration after the service confirms it saved the record.*

Find “return a registration confirmation”, then open `registrationStore.ts`. When does `insertRegistration` report a confirmed write? If it returns a number before writing, the handler’s wait can get it no further than that number. So far we can see whether the handler waits for a result, checks it and then decides what to say. To find out whether storage kept its promise, look at the actual write and failure paths. If the implementation is in another module you haven’t got, mark which code you still need.

Sometimes AI follows the code correctly and the explanation still feels awkward. Say you know what a page does while it waits for a response, but haven’t seen how the service waits for storage. Ask for the connection between the two. This layer hands work to the next, waits for the result it’s promised and decides how to answer its caller. Then look back at the function. Did it promise “We have the work” or “The record was saved”? The comparison helps you follow the handover. Only the storage code can make good on its promise.

It’s a useful kind of help. You don’t need to know the entire backend to find the first thing worth opening. Even when AI is right, it’s worth reading the functions yourself. You can match the explanation to the code, find the part you’re still unsure about and ask it to take another angle. You have a way into an unfamiliar part of the application and get to decide how far to go with it.

## Two green lights. Where’s the name?

Change one condition in the teaching draft. The event starts taking registrations. The service accepts each application durably, gives it an operation number you can check, then has a worker check eligibility and write the list. The API can reply with HTTP `202 Accepted`. The service has accepted the request. The receipt gives us a way to check how it turns out. [RFC 9110 §15.3.3 on 202 Accepted](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3)

Your friend gives AI one line. “If the submission goes through, tell the student they’re registered and add a test.” He means he can call their name at the door on Saturday. The person making the page might hear that the form got through. Those two things usually happen together. They get along fine until one is late.

Picture a tidy change built from that request. The page sees “Accepted. Operation A17” and shows “Registered”. The same AI writes a test that makes a mock API give “Accepted. Operation A17”, presses Confirm and looks for “Registered”. It finds it and the test passes. The test faithfully checks what the interface does with that response. Both the page and the test understood “goes through” the same way. Put the two green lights side by side and there’s one wire behind them.

Your friend hasn’t seen the test instructions. He wants a list by the classroom door. Have him open the event’s session roll as the organiser. Have Lin close the green success page altogether, sign in again and open My Enrolments. In the fictional example, pause the worker after acceptance and before the write. Through the usual lookup, A17 is still pending. Lin can’t find an active registration, and his name isn’t on the organiser’s roll for this session. That doesn’t settle whether he’ll get in. It establishes that the earlier “Registered” arrived before any business record that could back it up. The green screenshot in the test has no objection. It never visited the classroom.

Rewrite the request until your friend can check it himself. “When A17 comes back, tell Lin the application was received and show him where to check it. Say he’s registered only once this session has an active registration that he can find after closing the page and the organiser can find on this session’s roll.” Leave the old page in place and change only the test. Give it the same A17 receipt. Check that the page says “Application received” and that it doesn’t say “Registered”. Run it. The existing page still says “Registered” and the check should fail. Change the page, then run the same check and expect it to pass.

Now release the paused work. Complete the write under the same A17. Say the active registration is R58. Lin opens a new page and finds R58 for the session. Your friend refreshes the organiser’s list and finds Lin’s name. Use an account from another school with no access and check that the roll is still closed to them. Learning to look up R58 doesn’t entitle anyone to the book at the door. This is an **end-to-end check**, following the real routes both people can use. One checks the registration. One checks the roll. They reach the same session and active registration, without using the old message as proof.

If your project only has a mock that returns a fixed answer, leave that check for an environment with durable test data and actual read paths. Another green icon won’t give you that environment.

Try two more result slips. On the first, the lookup fails. The student only knows “We can’t check right now”. If both lookups succeed but disagree, check the account, the session and the timestamp on each record. Don’t put in another registration just to settle the discrepancy. On the second, the application was definitely refused and the current roll confirms the person has no other active registration. Now the page can say they aren’t registered for this session. [Lin’s earlier check of his session-change receipt](./p8-reschedule.md) separated an operation outcome from the current roll. Here we’re checking whether the interface and the test still agree on the same misunderstanding. Your friend and Lin use their own entries. The line on the page finally has somewhere to go for evidence.

## What do you want to understand for yourself this time?

Once you’ve traced the calls, another temptation turns up. If we already have the backend open, why not learn all of it? How does the database write to disk? How does it manage connections or optimise queries? What’s that setting you’ve never seen? You started out looking for one registration. Now there’s a row of tabs and the first question has gone missing.

Keep two aims in view. Delivering the feature means finding evidence that it behaves as agreed. For what you learn this time, pick something smaller. What does storage give back? How does the registration handler use it? What allows the page to say “Recorded”?

Put it in your own words before opening the AI explanation, then use the functions to fill the gaps. The sentence you can’t finish is your next question. It might be about what a return value means or why one branch doesn’t finish by reporting success. That’s an easier place to carry on from than “I should learn more backend”.

AI can still help lay out the roll and draft test data. Check those changes where they have an effect. Following one save for yourself leaves plenty of other code to check. For this piece of work, you can decide which part you want to understand well enough to explain and which details you’ll ask a tool to handle.

Next time you may be more curious about how the list is read. For now, put the save function, its caller and the boundary you haven’t gone past into your notes. The unfamiliar part will still be there. At least you’ll know where you left off.

## Back to that confirmation

Your friend needs the session roll he can find through his usual route. Close the page, come back and still find it with his own account. [What happens when you close the page?](./01-a-page-and-a-system.md#what-happens-when-you-close-the-page) already followed the missing reply with Lin. This time he and your friend each have a result they can check.

AI can go on writing code, organising explanations or helping you make sense of the next unfamiliar part. You can stop and put the path you just read in your own notes. What you need to verify for the feature and what you want to understand next each have somewhere to go.

Next time your friend asks where to find the list, try the route we just walked. Look up A17 to see where the operation got to. Close the page and come back to match R58 with the session roll. For another feature, ask who can go where to check what this message says. Then “Done” isn’t the only thing left in the editor. Now you know which file to open and why. On our own reading site, I sometimes had to go back a little further, to what I’d asked AI to do in the first place.

[Back to The Answer Came Faster. Why Did More Students Ask the Teacher?](./p8-release-decision.md)
