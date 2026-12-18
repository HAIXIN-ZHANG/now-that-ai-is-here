# “Can I Enrol in This Course?” Should a Model Answer That?

Lin notices a new link next to the course. “Ask the course assistant.” He types, “Can I enrol in Advanced Photography?” With his finger over Send, he decides to paste in his student number too. Give the course office your number first and you can usually save them asking twice.

The assistant considers this. “If you’re passionate about photography, take the next step with confidence.” That would fit very nicely on a poster. The person organising classes would probably still like to see his prerequisites.

The weekend class and its records are fictional. Lin’s question could mean two things. Does the school recognise his prerequisites? And if he’s only ever taken a few photos on his phone, will he be able to keep up? The school has rules for the first question. Lin is signed in, so the application can check his own records. If he’s missing an introductory course, tell him which one. If the service couldn’t read his record, say “We can’t confirm yet”. Otherwise Lin might think a course he took hasn’t counted. The second question is an invitation to read the description. See what happens in the first lesson and which experience will help. How well Lin might keep up still leaves him a decision to make.

Once we separate the questions, that number he pasted in becomes a nuisance. The application needs an identity to check prerequisites. Explaining the course doesn’t require the assistant to know who he is. The number is already in his question. The form doesn’t need a Student Number field for that number to go along for the ride.

## Where does the number belong?

For version two, the course office lays out the two routes behind its trial page. The eligibility check gets the student ID from the signed-in session, determines the school from the current entry and checks whether this person can see their own prerequisites and the course. A student number pasted into chat doesn’t identify the reader. If Lin pastes a classmate’s number, the server still looks up Lin’s own record. If the school, course or permissions don’t match, the request stops here. Teachers may have separate permission to look things up for a student. Lin’s page doesn’t borrow that identity.

With a valid record, the application can give a result under the school’s rules. If it shows he finished the required introductory class, tell him the prerequisites are met. If the authoritative record is available and shows which one is missing, name it. There’s a third possibility a cheery poster might cover up. The course description is there, but the prerequisite service couldn’t get the record today. Lin can still look at the course. The eligibility card says “We can’t confirm yet”, with a way to try again or ask the office. The card hasn’t reserved a seat.

The office asks what the assistant still needs. If Lin only wants to know whether he can use a phone, send the course ID, the option “Find out about using a phone” and the approved course information. His name, contact details, a student number that can be traced back to him and his own prerequisite records are **personally identifiable information** (PII). They stay with the application that checks eligibility. Forward the whole chat message and the number rides along even if the separate Student Number field is empty.

Someone offers to cross out the name first. The office picks up a trial sheet that says “The person who moved from Saturday to Sunday and borrowed the spare tripod”. There’s no name. If only one person in the class did both, a teacher with the change log and equipment register knows who it is. Give the person a code and keep a separate table that maps it to a name and you’ve changed how it’s written. Details that might identify someone in combination are **quasi-identifiers**. Recognising a person after their name has been removed is **re-identification**. Automatic redaction can catch familiar formats. It may not know which detail about someone’s weekend gives them away. [NIST SP 800-188 on de-identification and re-identification risk](https://csrc.nist.gov/pubs/sp/800/188/final)

The tripod probably didn’t think it was part of anybody’s personal information.

So the trial first gives Lin two choices. “Check my prerequisites” goes to the application. “See what to bring to lesson one” goes to the assistant within that narrow question. If you keep a free-text box, screening what someone typed is one layer. If you can’t tell which part of the question can be separated from personal details, offer those two entries and leave the original on the page without passing it to the model. Check whether autosave or monitoring already got a copy before the student pressed Send. Looking only at the model request could miss someone taking notes at the other end of the room.

Jo puts the two sets of information next to each other. Next time you see a question like Lin’s, decide which desk it belongs on first.

| What he wants to ask | Where it goes | What the page can say |
| --- | --- | --- |
| Have I done the required prerequisites? | The application checks the signed-in student’s own authorised records | Met, missing a named course, or still unconfirmed |
| Can I bring my phone to lesson one? | The assistant gets the approved description and the selected question | What the description says and where to read it |

*Table 42-1. Choose the route before deciding which information has to go with the question.*

## What to check before drawing a course card

Take a separate recommendation exercise. Lin can see several photography courses and asks which one lets him use a phone. Have the assistant return a course ID, a reason and its source. Before drawing a card, read the reply. Did the call finish normally? A timeout, a refusal and an answer the program can process need their own paths. If text comes back, see whether it parses and whether the fields have the expected shape. Asking the model to use agreed fields is **structured output**. Checking those fields against rules is **schema validation**. Here the ID and reason must both be non-empty strings and the sources must be a list of passage IDs. That lets the application recognise the format of the letter.

Put three replies side by side. One recommends Advanced Photography. Its ID exists and it links to the part of the course description that allows phones. The second uses the same ID and adds that there’s an outdoor shoot every week. The third has a lovely explanation for course `c-99`, which isn’t anywhere in our teaching catalogue. All three can be tidy JSON. If the page only checks the format, the third reply gets a lovely course card too.

Next, check the ID against the catalogue. List the course IDs the assistant can recommend in this turn. That’s an **allow-list**. A fixed list can be represented by `enum` in JSON Schema. Ours changes by course and school, so the application compares the ID with the catalogue available for this request. [JSON Schema on allowed values with enum](https://json-schema.org/understanding-json-schema/reference/enum)

If `c-99` isn’t in the catalogue, leave the card out. Even for a real ID, check this student’s school and access. A course can exist without Lin having permission to open it. Then look at the reason. A **citation** takes someone back to a passage. **Grounding** means that passage actually supports the claim. Check that the passage belongs to the material permitted for this request, then read what it says. The second reply links to a passage saying a phone is fine. It says nothing about a weekly outdoor shoot. A correct citation can get you to a passage that can’t vouch for the claim. Keep the supported phone requirement or show the description and let Lin read it. If there’s a gap, leave it visible.

Figure 42-1 puts the three replies beside the check where each stops.

> **Figure 42-1, text version.** Check whether the call finished, the reply parses, the fields have the right shape, the ID is allowed, the course is visible to the student and the reason has authorised evidence. The first reply passes all six. The second stops at six because the source doesn’t promise weekly outdoor shoots. The third stops at four because `c-99` isn’t in the catalogue. Checks five and six aren’t attempted for that reply.

Now take away the reply from the prerequisite service. The description is still there and the first recommendation still has its source. Lin can find out about the phone. The eligibility card still says “We can’t confirm yet”. There’s no basis for a yes or a no. He decides to keep Saturday morning free. This time he knows what he’s found out and what he still needs to ask the office.

## After you remove the sentence

Before the trial page changes, someone at the office asks, “Can we just delete the question with the student number from here?” The person investigating opens their records and starts by checking whether question and answer text was saved. To trace a report back to its path, start with the request ID, which entry it took, the version of the course material and where it stopped. “Couldn’t read prerequisites” is somewhere to start without copying Lin’s question. If the request ID can be joined back to a person, limit who can see the mapping. The school and maintainers should agree on who can access diagnostics and when they expire. If there’s a reason to keep a sample for investigation, give it an explicit purpose, access scope and expiry.

That only counts the scraps of paper the application has. OpenAI’s public API data documentation, for example, discusses training, abuse-monitoring logs and application state retained for the work a feature does. Even if training is excluded, check separately what the feature and settings you chose actually keep. [OpenAI API data controls](https://developers.openai.com/api/docs/guides/your-data)

Before connecting a model provider, ask the service owner what happens under the chosen features, settings and contract. Are inputs or outputs kept? For how long and who can access them? Are they used in training? Can they be deleted on request, and when do copies you can’t remove expire? Until those questions have answers, eligibility can use its existing lookup and students can open the course description as usual. Missing out on a line about taking the next step with confidence won’t close the catalogue to Lin.

For a deletion request, follow where the input actually went. The chat message can be removed from the application’s history so it no longer appears. If logs only have request metadata, check which record or association needs to go and which are still within their retention agreement. Clear any cached response that contains it. If the content became a source for search, withdraw that entry and verify a rebuild won’t pick the old copy up again. Some places may never have received the text. Check the path before ticking that box.

Other copies are harder to check by closing chat. If an evaluation sample came from the conversation, check the sample and the versions made from it. Backups expire and are replaced on their own schedule. An old restore may bring the record back, and it has to be dealt with before reopening. Use the verified mechanism to check copies with the provider. An empty page here doesn’t tell you what happened there. Tell Lin which copies have been addressed and which are waiting for expiry or confirmation. He deleted a sentence. The maintainers may be holding several slips.

For which materials to use when replaying a failure, see [Whose Page Twelve Did the Assistant Open?](./p8-handout-answer.md). For comparing answers using fictional or appropriately handled samples, see [Both Versions Got Three Right. Which One Can We Give to Students?](./p8-good-answer.md). We need examples in both places. Lin’s original question doesn’t need to spend the weekend in another table.

Try it next time with a fictional student number. Follow Figure 42-1 back to the authorised words in the source and check whether the number left the eligibility route. If an input left copies along the way, follow each one when someone asks for deletion. Mark which have been addressed and which still need time or confirmation.

Lin puts the eligibility card away. “What about Sunday?” The assistant can use which course they’re already discussing. If he wants it to remember that he prefers Sundays next time, keep that preference separately and give him a way to change it. For Sunday’s available places and the session he’s actually enrolled in, check the business records. A “You’re enrolled” in yesterday’s conversation can’t sign the roll for the school.

Lin gets out his phone calendar. If the assistant has a key that can change the roll, we’d better listen carefully to what he says next.

[Back to We’ve Found the Roll. Can We Open the Door?](./p7-reopen.md)
