# The New Button Went Live. Yesterday’s Page Is Still Open

The student downstairs filled in her name last night. She closed the laptop, had breakfast and opened it to carry on. The address is the same as before. The developer released a new home page last night and everything looks new. The page in front of her hasn’t been back to the home page at all.

Ms Wang wants to ask one new question at enrolment. Does the student need accessible seating? It’s optional. The new version lets them answer yes, no or leave it blank. Yesterday’s page never asked. Back in our fictional weekend class, let’s see what the new button can do and what still has to work with the old form.

## After breakfast, the form is still from yesterday

The student submits the form. The old page sends the fields it knows, name and session. If the new service accepts them, the enrolment can go ahead. The new space in the database means “Not provided”. That gives Ms Wang a reason to ask the student rather than assuming she’s heard a definite no.

Find another student who did choose “No”. The new form can send that answer and the teacher can see the person actually gave it. Fill yesterday’s missing answers with no as well and the export looks tidy. On the day, the school will have put words in somebody’s mouth. When migrating existing rows, preserve the missing answer. If you convert records in batches, be able to check what each batch did. Running it again mustn’t overwrite an answer that came in later. In PostgreSQL, for example, add a nullable Boolean column with no default. The old rows keep an empty value. An explicit no gets `FALSE` and an explicit yes gets `TRUE`. A null only means we don’t have that answer. If someone edits their phone number in an old form that doesn’t send the seating field, keep any answer that was already saved. [PostgreSQL 18 on adding columns and defaults](https://www.postgresql.org/docs/18/ddl-alter.html#DDL-ALTER-ADDING-A-COLUMN)

“Yes” has another stop ahead. Once the answer is saved, the application can say, “We’ve recorded your request.” The arrangement itself still needs the teacher’s confirmation. A handsome new button hasn’t hired anybody to move chairs.

## Which versions will meet tonight?

First give old pages and requests a way through. Let the database hold the new state before deploying a service that can handle both the old, omitted field and a new choice it has to write and read back. Widen what the versions can share. Once the old forms, services and pending work have retired, remove the compatibility paths. This is **expand and contract**. Even a new column needs a check of production locking and existing read and write shapes. A database that can store the new field doesn’t mean the last export knows how to say it. [Prisma on expand-and-contract migrations](https://www.prisma.io/docs/guides/database/data-migration) · [AWS on backwards compatibility for data and schema changes](https://docs.aws.amazon.com/wellarchitected/latest/devops-guidance/dl.ads.5-ensure-backwards-compatibility-for-data-store-and-schema-changes.html)

You can deploy the code and enable the new option for a few people afterwards. First verify that the new forms will reach a service that can save the field. This **feature flag** decides whether someone sees the option. It can’t teach an old interface what to do with a new answer.

The browsers aren’t the only versions that can meet. There’s the teacher’s export and the work still waiting for a worker. Table 34-1 takes a few combinations we could actually see in the transition. Ask what the reader should get, then find that result in the check.

| What meets what | What should happen | Where to check |
| --- | --- | --- |
| Old form, new service, new export | Enrol as usual and keep the new field as “Not provided” | The organiser opens the session record and new export |
| New form, new service, old export | Say “We’ve recorded your request” after the write is confirmed. Make the scope of the old form of export clear | The student reopens the enrolment and reads back their choice. The teacher knows where the full information is |
| An already-open new form meets a service rollback | Route the submission to a version that can save the new field. If it’s known the field wasn’t written, say it wasn’t recorded | Submit from the already-open form. Check ordinary enrolment and the seating request separately |
| New worker picks up an old export job | Follow the old agreement for session, fields and time of the data. Stop and check if any is uncertain | Look up the download and scope by the original job number |
| Old worker picks up a new export job | Route to a version that supports the new format or stop explicitly | The job retains its school, session and format. It doesn’t silently drop fields |

*Table 34-1. Old forms, services, exports and pending jobs can meet on the same night.*

The export has a choice of time too. Does it take the roll as it stood when the teacher pressed the button or when the worker actually ran the job? Once you choose, put that time on the file. Changing workers mustn’t change the session or column scope on the way. When the teacher comes to get it, check whether she can still read that roll.

## Try both forms once

Use the page left open last night for one enrolment. Use the new form for two more enrolments. Choose “No” on one and request seating on the other. Sign in as the organiser and look at the new export. This check on paper only needs three records. One from the old form has `NULL` in the database and “Not provided” on the export. An explicit no becomes `FALSE` and an explicit yes becomes `TRUE`. Read back all three from their own enrolments. Then use the old form to edit an enrolment that already has “Yes”. If you’re only changing the phone number, the request should still be there. With a normal student account, reopen the saved enrolment and check that the choice comes back. If you can route the test submission to an old service, see what it actually writes. Let the success message stop where the evidence stops.

When the versions fit, record the build, configuration and route each request took. Unit tests can distinguish the three values. A contract test can check how the old and new fields coexist. A temporary database lets you see what was actually written. A student and teacher still have to use the usual entries to see what reaches them. A race for the last seat and a rush at opening time each need their own checks. One new checkbox won’t sit both exams for them.

If there’s a problem, turning off the new option can limit its reach. Someone already opened the new form last night and will press Submit today without asking about the flag. Before removing any bridge code, try that form and an export request that spent the night in the queue. Walk the rollback row in Table 34-1. Does `NULL` still read “Not provided” and `FALSE` still read “No”? If the old service definitely didn’t save the new answer, say the request wasn’t recorded. If all you know is the enrolment succeeded, there’s still a question about the seating. Values and jobs already accepted still need attention. Wait for old clients and work to retire and have a verified recovery path before removing the compatibility code. As for the table Ms Wang downloaded, perhaps it’s missing a column. Perhaps the roll never recorded her student’s words. Once she puts the page and the paper next to each other, we’ll go back and look.

[Back to The Files Are in the Right Place. What’s the School Paying For?](./p6-cost.md)
