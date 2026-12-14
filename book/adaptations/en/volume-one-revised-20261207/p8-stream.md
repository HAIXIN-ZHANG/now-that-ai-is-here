# Can I Ask Something Else Halfway Through a Sentence?

Lin asks, “Where do we meet if it rains?” The course assistant gets as far as “Normally meet at the north gate”. The cursor is still moving. The rest of the sentence is meant to say “If it rains, use the south gate”. The student beside him uses a screen reader. It only gets as far as the first syllable of “Normally” before another fragment interrupts. By the time they hear “north gate”, the system has already started on the next sentence. The machine thinks it’s speaking fluently. The listener has put together a different weather forecast.

This is a fictional weekend class. With a streamed answer, Lin can read sooner and change the question before the reply finishes. Some sentences, though, are better late and whole. The handout already says where to go in the rain. The page needs a way for both students to check it before either heads out with the one gate they remember hearing.

Go back to the first word. Lin can read as soon as the letters appear. A moving cursor tells him there’s more to come. The student listening to the same reply also needs to know who’s speaking and whether it’s complete. Decide which changes need announcing and which can stay where the reader can find them.

## Which word could they hear?

Give the status somewhere of its own to speak. At the start say “Generating”. At the end distinguish a finished reply, a user stopping it and a dropped connection. One option is to put a short status region on the page with `aria-live="polite"` already in place, then update the text inside it. Assistive technology generally reports a polite update without interrupting what it’s reading. The exact order still needs a listen with the browser and screen reader you support. [MDN on aria-live](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live)

Keep the reply itself somewhere the student can read and come back to. Every arriving fragment doesn’t need to compete for the next announcement. If an area needs several changes before it’s ready, mark it `aria-busy="true"` while it comes together and return to `false` when it’s done. Clear it after an interruption as well. Assistive technology can use it to wait until the changes are ready. An important stop message belongs outside an area still marked busy. If you want to read the answer aloud automatically, wait for a complete sentence or paragraph and give the reader a way to pause or turn it off. [MDN on aria-busy](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-busy)

Try two ways through. Lin asks the question and can find Stop generating with the keyboard. The other student can go back to the words around “Normally meet at the north gate”. Let keyboard focus stay where the user left it while words come in. If the answer finishes and removes the Stop button while it has focus, move focus somewhere useful that still exists, such as the question field. That spares the student a trip to the top of the page. [WAI-ARIA Authoring Practices on keyboard focus](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)

For the check, let the reply hang at north gate. Listen for the start message, then move to Stop generating with the keyboard. While the sentence is unfinished, listen for whether the button’s name gets cut off too. After pressing Stop, can you go back to the fragment yourself? If two browsers announce things differently, record what each did. The code calls the announcement polite. The person listening gets to tell us whether it interrupted.

## A late fragment after Stop

Lin realises he asked about Saturday at School A. He actually needs Sunday at School B. Take both meeting notices as public for this example. He presses Stop, then changes the school and day. Call the first generation S1 and the second S2. Even if the two questions differ by a few words, each answer has its own start and end.

When the reader stops S1, keep the text already shown, mark it “Stopped” and leave the rest unwritten. If the remote service supports cancellation, send the cancellation request as well. What the page does won’t tell you whether the remote work actually stopped. Suppose S1’s last fragment, “Use the south gate”, arrives after S2 begins. Use the generation ID to keep it out of S2. A late completion signal mustn’t change S1’s status back to “Complete” either. The ID tells you which generation a fragment belongs to. The service still decides which school’s material this student can read.

Say S2 is displaying “Go to the School B teaching building” when the old fragment “Use the south gate in wet weather” arrives. It might look perfectly grammatical in the new reply. The fragment still carries S1. Swap the order of those messages on paper, then check the screen with a test connection that lets you control delivery order. S2 should still contain only its own text. S1’s reply still ends where Lin stopped it.

If Lin had already confirmed a change of session, he’s stopping the assistant’s words. The move has its own state. It might be pending or it might already have happened. To check, Lin takes the business operation number from the status entry provided at confirmation. [I Only Asked If There Was a Place on Sunday](./p8-reschedule.md) explains where that receipt comes from. To undo the move, check his current enrolment and what actions are available. S1 alone won’t tell him who got the seat.

Sometimes the connection breaks on its own. If the service can resend by generation ID and fragment number, the page can continue from the last confirmed position and keep only one copy of a repeated fragment. If it can’t, keep the unfinished text in that reply. Asking again starts another one. Two partial sentences may join hands at the punctuation while their conditions and sources come from different books.

Sometimes Lin just sees the cursor stop moving. The server could still be working on the next part. In a design that distinguishes a normal end from a connection failure, wait for this generation’s completion signal before saying the answer is complete. Decide when to give up waiting under the connection’s timeout rules and say “We can’t confirm this is complete”. Leave somewhere to try again. A cursor makes poor company until the class starts.

## Is that sentence finished?

Take three ways a reply can stop, in Table 44-1. Lin doesn’t need the names of the server’s internal states. He needs to know whether he has the whole answer and what he can do next.

| What happened | What the interface says | What the student can do |
| --- | --- | --- |
| This generation sent a normal completion signal | Answer complete | Read the whole answer again, open checked citations or ask another question |
| The student pressed Stop | Stopped. Text received so far is kept | Read the fragment again, change the question or regenerate |
| The connection failed before completion was confirmed | Connection interrupted. The answer may be incomplete | Read what arrived, retry or go to the notice |

*Table 44-1. What the reader sees and can do when an answer completes, is stopped or loses the connection.*

“See page…” doesn’t tell you which page, or which version. Wait until the citation identifies the version and the passage, check the student can read it and then share the link. Even when the reply finishes, ask the student to open the source. S1 stays where it stopped. Later the student reopens the whole notice through the original School A entry and only then hears “Use the south gate if it rains”. They still want to know which page those words came from. A page number can look like a perfectly good ticket. There’s still [a book to find](./p8-handout-answer.md) that can honour it.

[Back to I Only Asked If There Was a Place on Sunday](./p8-reschedule.md)
