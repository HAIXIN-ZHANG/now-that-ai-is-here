import type { LocalEnglishPair } from './local-english-intake.ts';
export const localEnglishPairs: readonly LocalEnglishPair[] = [
  {
    "id": "opening",
    "slug": "before-we-start",
    "source": "book/adaptations/en/volume-one-revised-20261207/00-before-we-start.md",
    "sha256": "45c7b73cbc82cecbb75746ae8aacfc898efd3613c026e6eaaf207374480dc39f",
    "chineseSha256": "a90efbcd0b6fba13f0d1d524e0efc75913d7103e3b49bb28fd617900cc80cb7b",
    "figures": {}
  },
  {
    "id": "G01",
    "slug": "a-page-and-a-system",
    "source": "book/adaptations/en/volume-one-revised-20261207/01-a-page-and-a-system.md",
    "sha256": "c4d110ce0e97e4150a1bcb213585610be440dec53d81984ca297e4bfdf45ee98",
    "chineseSha256": "870108e1fdedc369abd78fbe4bf43b7fc2277f2f3beedf5259aca8b5b2b56ff6",
    "figures": {
      "./figures/browser-service-database-en.svg": {
        "url": "/figures/a-page-and-a-system/browser-service-database-en.svg",
        "sha256": "52a122fa4f37abdad14ab7d1440aab5630f421b7035a740c3186e376bbd0c981"
      },
      "./figures/enrolment-response-lost-en.svg": {
        "url": "/figures/a-page-and-a-system/enrolment-response-lost-en.svg",
        "sha256": "aa44e5d2c3d16c44b9869cab918a602b666b7ec9728d0a2050bbfe324276fba6"
      },
      "./figures/enrolment-page-states-en.svg": {
        "url": "/figures/a-page-and-a-system/enrolment-page-states-en.svg",
        "sha256": "9d01496afd6a383f8fe70920ddcc7504b71bdb280ffb3cbf40cb2b5ddcb2ee89"
      }
    }
  },
  {
    "id": "F01",
    "slug": "browser-foundations",
    "source": "book/adaptations/en/volume-one-revised-20261207/02-browser-foundations.md",
    "sha256": "d953baa21d8319c776c3815ec6af30de7aaa2aed51b003c25032a587085e09ae",
    "chineseSha256": "62ceacf5a35671e6bd1c5c9868d1791efb5888115b6dfd48f4dec153ab2f7c83",
    "figures": {
      "./figures/title-to-screen-en.svg": {
        "url": "/figures/browser-foundations/title-to-screen-en.svg",
        "sha256": "62b83af1f01adcdf2a07456e6d615fa9a2973fc2d3ee89a484e4657061d7607b"
      },
      "./figures/resource-execution-screen-en.svg": {
        "url": "/figures/browser-foundations/resource-execution-screen-en.svg",
        "sha256": "951c2bfda174767578fdb07ccbacc6dbacd4c8314377893f28ffb2f5445b3589"
      },
      "./figures/search-feedback-without-a-frame-en.svg": {
        "url": "/figures/browser-foundations/search-feedback-without-a-frame-en.svg",
        "sha256": "384a796383d8039a40827e668195ddfee5a2a5ee5ecbd6c61048529c1d19fce6"
      }
    }
  },
  {
    "id": "p1-course-boundaries",
    "slug": "p1-course-boundaries",
    "source": "book/adaptations/en/volume-one-revised-20261207/p1-course-boundaries.md",
    "sha256": "261c9a9fe86634a3ed7f995db14973c19fc73b76cde242b244b0079512a32505",
    "chineseSha256": "d01bf74674ae8fa5a80d95265e2bd904f7f49281281798247279df02df96a6e7",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p1-course-boundaries/three-architecture-questions-en.svg",
        "sha256": "5ae5e9bccc1660086559c789498a7055e3719dd998d74d34afe7c0e5dd29d54c",
        "line": 25,
        "starts": "For now the worker can run on the same machine as the site.",
        "caption": "Figure 3-1. When the page is made, where the rules live and when the work changes hands are three different questions. Decide how many machines to run after looking at the load.",
        "alt": "The public course description can be generated ahead of time as HTML. My Enrolments looks up the signed-in student’s own record. Courses, enrolments and handouts can have separate modules and ship as one program. For a long handout, the application saves the original and reliably records a preview job. The page gets a job reference and the background worker takes over. The worker can share the site’s machine. How many machines to run depends on actual load."
      }
    ]
  },
  {
    "id": "p2-course-card",
    "slug": "p2-course-card",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-course-card.md",
    "sha256": "b4665271e148278991901915e92303cb3c427a7e5fff482f36c477a8535c872e",
    "chineseSha256": "9b142c0090b67531e19b76d7e7c603f1238f7fefe330a2b1e44ee18d2b492313",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p2-course-card/course-card-width-budget-en.svg",
        "sha256": "ec411dbb755483b02a8619ca1a2007721eed405fc318dae11e331cf17665673c",
        "line": 13,
        "starts": "You could also make this level of the list text-only.",
        "caption": "Figure 4-1. On a 320 CSS px card, removing the sample image and its gap gives 112 px back to the title and course link.",
        "alt": "The card is 320 CSS px wide, excluding borders from the calculation. With 16 px of padding on each side, the content area is 288 px. In the side-by-side layout the picture takes 96 px and the gap takes 16 px, leaving 176 px for the title and course link. Without the sample image and gap, those two elements can use all 288 px. The title can wrap in full with the link after it, and the card can grow with its contents."
      }
    ]
  },
  {
    "id": "p2-one-less-click",
    "slug": "p2-one-less-click",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-one-less-click.md",
    "sha256": "5de522615aedacf249cf23ffc7697daa9092a141925c3ce9e5d659e6f37e1e37",
    "chineseSha256": "c66280d9445936610244dd72558639c4c8fb78e37fe49f76c3e6bbc3b67cd9cf",
    "figures": {
      "./figures/paper-prototypes-en.svg": {
        "url": "/figures/p2-one-less-click/paper-prototypes-en.svg",
        "sha256": "2ad26eb775d084094b4cf2209e85761429c353871e57602262330118a43226c7"
      },
      "./figures/session-flow-en.svg": {
        "url": "/figures/p2-one-less-click/session-flow-en.svg",
        "sha256": "ca2a5e72221c6cddfbf780da5e2c7db4ba98f344388280b93fc4850598434b65"
      }
    }
  },
  {
    "id": "05-enrolment-controls",
    "slug": "05-enrolment-controls",
    "source": "book/adaptations/en/volume-one-revised-20261207/05-enrolment-controls.md",
    "sha256": "4a7ad32e1aa7a2effbd68bba7f45e9bdee0bbf0fa9214db02f3b06644727441e",
    "chineseSha256": "4f897147cec8db2c4f456a266574191ee07e891cfa3b835485909d391e5d8b4f",
    "figures": {}
  },
  {
    "id": "06-colour-token-intent",
    "slug": "06-colour-token-intent",
    "source": "book/adaptations/en/volume-one-revised-20261207/06-colour-token-intent.md",
    "sha256": "6505b8fca925f814ddc752265845d5735345f853e5a19cc528271285d8531577",
    "chineseSha256": "00df389588866a7c028a5bb7a620b40a8deb8b8ab69f7fe66750f3e228e75c68",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/06-colour-token-intent/shared-colour-dependencies-en.svg",
        "sha256": "1714a5f66eb4da7143a898c93bf36f570fbf6961a331dad48547ed2d8cdb5474",
        "line": 51,
        "starts": "Use this in place of the first snippet.",
        "caption": "Figure 7-1. Replacing the shared blue reaches more than the enrolment button. School B’s main actions still get purple through their own token.",
        "alt": "Both schools use the same tokens for their main actions, text links and selected filter borders. School A gets the shared blue for all three. School B overrides its main action colour to purple. Changing the shared blue changes all three uses at School A and the links and selected filter borders at School B. School B’s main actions stay purple. At this stage the main action colour covers enrolment and Save profile. Changing just enrolment calls for a separate token."
      }
    ]
  },
  {
    "id": "p2-component-state",
    "slug": "p2-component-state",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-component-state.md",
    "sha256": "0be57bd494d5a8a9ec53fed111a161ce54d2ddb4a53d53893335a0e326317d92",
    "chineseSha256": "bec87ab8a384e422f831b7811aa81de37127c4b1dd4ba96972596f0e27b36ef1",
    "figures": {}
  },
  {
    "id": "p2-form-wait",
    "slug": "p2-form-wait",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-form-wait.md",
    "sha256": "9fed88a76a9e458cedc0882d36d76685c597c6b6a6e0d70b7a8c621c97539b85",
    "chineseSha256": "d9a830622fadb533eb6cf0cdc6bbf2fda2873e3397d3804271fbabe6e6e5d6d8",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p2-form-wait/form-recovery-actions-en.svg",
        "sha256": "698b4b79045e35f2da91e96d9f8e7ed9a9c1904e64feef128607411d1cc20325",
        "line": 13,
        "starts": "The email address has been fixed and the request has gone out.",
        "caption": "Figure 9-1. A missing email domain takes focus back to the email field. After a submission gets no reply, keep the form and offer a lookup in the same area.",
        "alt": "Lin omits the email domain. His input stays in the field and focus returns to it. He completes the address and submits, then gets no reply. The form retains his email and Saturday session and offers “Check this enrolment” in the same area. Give the keyboard a route to the lookup if focus is still there. If Lin has moved on to the course description, leave his place alone. No answer to the lookup leaves the enrolment unconfirmed."
      }
    ]
  },
  {
    "id": "p2-two-windows",
    "slug": "p2-two-windows",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-two-windows.md",
    "sha256": "2777e7e0180cee07eb0f30a4f93325e9191345a24e5e5a06081204bf5a79a61e",
    "chineseSha256": "28dab667d83895adaf4486e61ff2f69f70a32b3366a748489764a7e4a842af3d",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p2-two-windows/two-windows-facts-and-draft-en.svg",
        "sha256": "c2a196ba1e1ec1a63af22dc5fb2e4c6e98444f7ad7e74805339688dbfaaba424",
        "line": 21,
        "starts": "Run it again. The left window has confirmed Saturday.",
        "caption": "Figure 10-1. The right window reads back the Saturday enrolment and keeps the Sunday draft the student is still considering.",
        "alt": "The same student has a confirmed Saturday enrolment in the left window and an unsubmitted Sunday draft in the right. A notice in the same browser session only says the status may have changed. On returning to the right window, it checks the record for the school, course and current student. Once it has confirmed Saturday, it can show that fact and keep the Sunday draft."
      }
    ]
  },
  {
    "id": "p2-first-screen",
    "slug": "p2-first-screen",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-first-screen.md",
    "sha256": "bfd8157c50366a2b841f6f6d365613a4cabe01cb409f6f4d795c190988c1c517",
    "chineseSha256": "0a1a3df2177748d1e5639cf1be3b88b2ff374c12300505d7774e5aec19956c6f",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p2-first-screen/shared-page-personal-data-en.svg",
        "sha256": "a9ffb81291a990889c06a35c2e0129c3e008f2fd252a869eb5d814bf3901672c",
        "line": 29,
        "starts": "Move the private part out of the shared page and request it after checking the reader’s identity.",
        "caption": "Figure 11-1. One course URL can share the public description. Check identity for enrolment data, whether the server reads it first or the browser requests it later.",
        "alt": "Lin and another student open the same course URL. Lin is enrolled and the other student is just looking. The shared public description can come from HTML made ahead of time. Check identity before reading an enrolment and return only what the current student can read. The server can look up the enrolment before generating HTML, or the browser can request it after the document and script arrive. Check the visible heading, usable details and enrolment result separately."
      }
    ]
  },
  {
    "id": "p3-request",
    "slug": "p3-request",
    "source": "book/adaptations/en/volume-one-revised-20261207/p3-request.md",
    "sha256": "3e6971dda159e7bc5bda3eab2e969920691f9dcd413e567ef8f0655acf34286f",
    "chineseSha256": "cc02f3c0e6e77b1822e454267fc69348ad9e36cdf14b49299e1789beeb661a87",
    "figures": {}
  },
  {
    "id": "04-api-contract",
    "slug": "04-api-contract",
    "source": "book/adaptations/en/volume-one-revised-20261207/04-api-contract.md",
    "sha256": "cc40a55e9986c6c80250e2156965a900dab86a44168b656d68aaf6bf5465ea68",
    "chineseSha256": "1fc1da2e8c073643c532baa4993d2be5df9ce485a51aee5a83a8ef1d104acb25",
    "figures": {}
  },
  {
    "id": "p3-turn-page",
    "slug": "p3-turn-page",
    "source": "book/adaptations/en/volume-one-revised-20261207/p3-turn-page.md",
    "sha256": "ff73aa391fd8beeb15bffed36bf9ef6ec939e67f71a30ab845b59363a7964cb1",
    "chineseSha256": "f3b77f76191c46cebb2a7ec9e9de3cdc92b5f15f997a6e5c4e86e11b1e282e14",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p3-turn-page/cursor-after-insert-en.svg",
        "sha256": "abfcd03d87c46f1329f1328f564d5981a9c9a9889651edb1765dad39492d9d17",
        "line": 9,
        "starts": "Another option is to send a cursor with the first page",
        "caption": "Figure 14-1. After E arrives, skipping two brings B back. Continuing from B gives C and D.",
        "alt": "Page one returns A and B from A, B, C and D. E is published at the front. Offset skips E and A, so page two repeats B and shows C. With the same authorised school, filters and sort order, continuing after B gives C and D. Courses that share a date use the course ID to fix their order. The cursor does not freeze the catalogue. Check access to School B again. Start on page one without the old cursor. If there is another page, follow the new cursor returned for School B."
      }
    ]
  },
  {
    "id": "p3-private-handout",
    "slug": "p3-private-handout",
    "source": "book/adaptations/en/volume-one-revised-20261207/p3-private-handout.md",
    "sha256": "c29bdd5228795151fe860cd343f23e78581201ee061894862730fee42cc47cb5",
    "chineseSha256": "f68184dbd0388988190373445f983795c91b8e967ea1a54bb02c7854426c3cb6",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p3-private-handout/same-title-handouts-en.svg",
        "sha256": "df62cfb4026edc74f423f1e48e323aa5a7c28794c5ed3ad15f79bd9c13c1a7e7",
        "line": 25,
        "starts": "Figure 15-1 puts the two handouts next to the three outcomes for School A’s Ms Wang after the handover.",
        "caption": "Figure 15-1. The handouts belong to different schools. After the handover the course is still on the timetable, a fresh download is refused and the local copy still opens offline.",
        "alt": "Each school has a handout called Lesson One. School A’s first page shows a camera strap and School B’s shows a nine-square grid. Once School A’s substitute teacher hands back the class, she can still see Saturday Photography on the timetable. The course page refuses a fresh download and directs her to the course office. The copy in Files on her tablet still opens offline.",
        "textVersion": {
          "line": 27,
          "text": "Figure 15-1, text version. Each school has a Lesson One. School A’s first page shows a camera strap. School B’s shows a nine-square grid. After the handover, the teacher at School A can still see Saturday Photography on the timetable. The course page refuses a fresh download and tells her to check with the office. Her copy in Files still opens offline.",
          "disclosure": true
        }
      }
    ]
  },
  {
    "id": "p3-callback",
    "slug": "p3-callback",
    "source": "book/adaptations/en/volume-one-revised-20261207/p3-callback.md",
    "sha256": "f63e229c9968ea6536bf4c5260166c5dac0e544a111087f3590a03c0007fd246",
    "chineseSha256": "034911ab1f0195b2b0f18069a77338ebe0145ba8d687ee4ea691c201b7fd7a2a",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p3-callback/vendor-to-reader-en.svg",
        "sha256": "36840e8f3b2a680e527c8ddf775cb8a5387f9a84dd4933761197366bd9af472a",
        "line": 31,
        "starts": "Let Ms Wang look up J7.",
        "caption": "Figure 16-1. The school records E17, then retrieves and checks six pages. It commits the publication record and pending P18 together, then checks the preview through an authorised student’s course page.",
        "alt": "The converter finishes V90 and sends E17. The school verifies the notice against its job records, saves E17 durably and acknowledges receipt. The preview still has to be fetched. School job J7 refers to School A’s handout H2. After checking the six pages are the right version and can be read, the school commits the publication record and pending P18 together. P18 refers back to E17. Finally, an authorised student opens all six pages from the usual course page."
      }
    ]
  },
  {
    "id": "p3-new-file",
    "slug": "p3-new-file",
    "source": "book/adaptations/en/volume-one-revised-20261207/p3-new-file.md",
    "sha256": "d1ca6d7d71b8074f35c35a0a76fc679bf618d43400e8a682f2e856bebebd6ddc",
    "chineseSha256": "42b77e387d8acef258a778e3da4d235c1349cdddac4006fcc899933ffcc36c56",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p3-new-file/upload-and-current-version-en.svg",
        "sha256": "51c5fd4f561aa563e6a61b9768946d51c2cae1cf0c94f92b565754a54e740ced",
        "line": 25,
        "starts": "Say Ms Wang publishes H2 first.",
        "caption": "Figure 17-1. Save H2 separately. At publication, check that H1 is still current and switch the course page to H2 in the same write.",
        "alt": "Students initially read published H1. The revised file uploads to a separate location, H2. If the upload is incomplete or publication fails, the page still points to H1. Once H2 has been saved, checked and approved for publication, the write checks that H1 is still current. On success students read H2. If the current version has changed, the stale draft’s update affects zero rows."
      }
    ]
  },
  {
    "id": "p4-derived",
    "slug": "p4-derived",
    "source": "book/adaptations/en/volume-one-revised-20261207/p4-derived.md",
    "sha256": "3fe506e85732fc029ddd661785dcf6659dd0da14a0cacfb4f75e81a29551ae9a",
    "chineseSha256": "e5eb1810c9bda927d93dcbaa60767799c06f8afb7e7971b2b621c9c2c0eeedd2",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p4-derived/unpublish-before-replay-en.svg",
        "sha256": "2ac804218123bb8049be390616d70900729dcdf27910ae5db294ed11b953243b",
        "line": 39,
        "starts": "Take four slips and try withdrawing version two.",
        "caption": "Figure 18-1. The index keeps withdrawal sequence 3 and compares sequence numbers on write. The replay carries sequence 2 and cannot bring back the withdrawn text or summary.",
        "alt": "Version one is published with sequence 1 and version two with sequence 2. Withdrawal is sequence 3. The index removes the text and summary but keeps a withdrawal marker at 3. Replaying the publication of version two still carries sequence 2. The write checks the sequence and rejects 2 because the index has already seen 3."
      }
    ]
  },
  {
    "id": "p4-enrolment-events",
    "slug": "p4-enrolment-events",
    "source": "book/adaptations/en/volume-one-revised-20261207/p4-enrolment-events.md",
    "sha256": "8aaa01f2e68834026c64ff91eaba26eb3a4d02499cdc609c901a038ec648931c",
    "chineseSha256": "856da77c5567f24887c1d54155cf2fdc87d25e5bf729d0e034272eace112b703",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p4-enrolment-events/three-enrolment-counts-en.svg",
        "sha256": "81b73fe578fde7f2027d5f5ce5ab93dc7d33e229e14e7a39b54dfcc860f1f139",
        "line": 31,
        "starts": "Suppose we have two students before we close.",
        "caption": "Figure 19-1. Friday has three clicks, two enrolments created and one confirmation shown. An overnight cancellation leaves one active enrolment in the morning.",
        "alt": "On Friday Lin presses Confirm enrolment twice for the same session. Another student presses once. Each creates one enrolment, so the report has three clicks and two enrolments created. Only the other student’s phone displays a confirmation, so there is one visible confirmation. They cancel that evening. The morning roll has one active student, and Friday still has two enrolments created."
      }
    ]
  },
  {
    "id": "p4-last-seat",
    "slug": "p4-last-seat",
    "source": "book/adaptations/en/volume-one-revised-20261207/p4-last-seat.md",
    "sha256": "cbbcfe6d079325b069b14dccff8100909b3c39a6aec90d8fc7f1750e65129c79",
    "chineseSha256": "5a04f8e2321ef28c79d3c08ebc50a03be08c6fecea8a422d963953262905d7aa",
    "figures": {}
  },
  {
    "id": "p4-roll-call",
    "slug": "p4-roll-call",
    "source": "book/adaptations/en/volume-one-revised-20261207/p4-roll-call.md",
    "sha256": "dccf357321fc9f6f20ae21d58de8a1f9937ff36ac68839a357060deb1fea2d48",
    "chineseSha256": "254738d8d46597d2f21d93b4f5b63d62d1ce9b22ff34fabbf2de9f86912b832e",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p4-roll-call/session-enrolment-reference-en.svg",
        "sha256": "59378a6f1ca3a6ff8205bdd7171aae34575134219de6aadbeed30b49c3586c3d",
        "line": 42,
        "starts": "Figure 21-1 shows how the records relate.",
        "caption": "Figure 21-1. The school and session IDs link each enrolment to its session.",
        "alt": "The school ID and session ID in an enrolment point to the corresponding pair in the session table’s composite primary key. Each enrolment has one session. A session may have zero or many enrolment records and records its capacity and places remaining.",
        "textVersion": {
          "line": 44,
          "text": "Figure 21-1, text version. The school ID and session ID in an enrolment refer to the corresponding pair in the session table’s composite primary key. A session can have zero or many enrolment records. Its row also records capacity and places remaining."
        }
      },
      {
        "url": "/figures/p4-roll-call/last-seat-timeline-en.svg",
        "sha256": "6824b504648a30cc5f59cbaad1ef4c3b56ac9a1289a90d209e6b4b7af4304155",
        "line": 112,
        "starts": "If A’s INSERT fails, B can go ahead once the database aborts that transaction and releases the lock. Here the database handles that when it processes the error. B doesn’t have to wait for A’s application to send ROLLBACK afterwards. The deduction has been undone, so there’s a place for B to take and an enrolment to write. Either route gives the chair to one person.",
        "caption": "Figure 21-2. After A commits, B checks the new count for a place.",
        "alt": "Both students try to update the same session row, starting with one place left. A deducts a place and has not committed. B tries to update and waits for A’s transaction to end. A inserts an enrolment and commits. B checks the new count, updates zero rows and rolls back.",
        "textVersion": {
          "line": 114,
          "text": "Figure 21-2, text version. Both students try to update the same session row, starting with one place left. A deducts the place and has yet to commit. B tries to update and waits for A’s transaction to end. In this branch A writes the enrolment and commits. B checks the updated count, updates zero rows and rolls back."
        }
      }
    ]
  },
  {
    "id": "p4-who-owns-the-row",
    "slug": "p4-who-owns-the-row",
    "source": "book/adaptations/en/volume-one-revised-20261207/p4-who-owns-the-row.md",
    "sha256": "db3482c74480bf94351896074b87588c7017608639f58ea95ccf36d2d92fe82a",
    "chineseSha256": "2c0254a151714271cec51fde63c81de3d476980aa0974a9e095310a54b580f0e",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p4-who-owns-the-row/title-and-confirmation-snapshot-en.svg",
        "sha256": "f706ab27d1a8bd3824733de48de273aabe1d79d75e6490fba49b8e0ee7c60c8f",
        "line": 13,
        "starts": "A mixture works quite well here.",
        "caption": "Figure 22-1. One authorised edit updates the catalogue. Lin’s confirmation keeps the title he saw when he enrolled.",
        "alt": "School A adds “At the Beach” to “Weekend Photography”. The catalogue uses the stable course ID, the list card tracks the source revision and Lin’s confirmation keeps the old title."
      }
    ]
  },
  {
    "id": "p4-sunday-report",
    "slug": "p4-sunday-report",
    "source": "book/adaptations/en/volume-one-revised-20261207/p4-sunday-report.md",
    "sha256": "6ccfb2c83adf623babf10f65db96fac46ef84ff0fbdd83410f1d482bc6329ff5",
    "chineseSha256": "5d9939d713029117f526212f6959e7e31664eec10a67c45d815dcdb62f87355f",
    "figures": {}
  },
  {
    "id": "p5-opening-time",
    "slug": "p5-opening-time",
    "source": "book/adaptations/en/volume-one-revised-20261207/p5-opening-time.md",
    "sha256": "9151f481ac60ba811856559e8cf324b36c05f6e839d523609c7665e89a120551",
    "chineseSha256": "d5f3eaf19550a3d61342be27ca9772c44cf8742bf55b1108aeee767666c8c8af",
    "figures": {}
  },
  {
    "id": "p5-first-minute",
    "slug": "p5-first-minute",
    "source": "book/adaptations/en/volume-one-revised-20261207/p5-first-minute.md",
    "sha256": "b8b1fa875f10dc9144bae34c2ee0d1b46fe2c46e0ca8c7d4ab470231157c7358",
    "chineseSha256": "dce6149f98a853f4ba179b0e5663a0174cebc89399f8132609f44235e17da9d0",
    "figures": {}
  },
  {
    "id": "p5-receipt",
    "slug": "p5-receipt",
    "source": "book/adaptations/en/volume-one-revised-20261207/p5-receipt.md",
    "sha256": "1980e5306414f63feb11f61092b41bfba7887edcbc036eca3d1dbdbc39d7b994",
    "chineseSha256": "7060ad233fba24ccc43a6237d2888588ed27c2d322c14772be2ef410fd5118ff",
    "figures": {}
  },
  {
    "id": "p5-handout-job",
    "slug": "p5-handout-job",
    "source": "book/adaptations/en/volume-one-revised-20261207/p5-handout-job.md",
    "sha256": "e6da2d930beea45721196abfa5483b41ba32cd527e861460d36e32b508c6b65f",
    "chineseSha256": "2e63a37b353112174ef078c37ac84de310c1739a5b8a1be4e8469db38604dfce",
    "figures": {}
  },
  {
    "id": "p5-two-imports",
    "slug": "p5-two-imports",
    "source": "book/adaptations/en/volume-one-revised-20261207/p5-two-imports.md",
    "sha256": "401d2b7a7c2118309e167498e216f0cd9dd2e5f8044c4dfcad5c4b85be341229",
    "chineseSha256": "65c2321b20359b656f11eddd173aa9188076ec3cec86f8e2b7532ba661033d7e",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p5-two-imports/batch-book-page-en.svg",
        "sha256": "5047a134a9fa9663be155eb0719ec6b79489915665b100185a842e0a7b0bcb7f",
        "line": 13,
        "starts": "Try three kinds of “Do it again”. Jo opens the page again. Look up the original B7. She doesn’t need to send a hundred files again. A work message comes back after a lease expires. The worker looks up the verified pages under the stable item ID and fills the gaps. Then the teacher deliberately uploads a revision. The file may still be named Lesson One. This is a new version that needs a new preview. A filename can’t settle all three cases. Take away those few fields and Jo ends up keeping their history in her head.",
        "caption": "Figure 28-1. With the same original, verify the saved pages and fill only page four. If the original changes, redo just that book.",
        "alt": "B7 has one hundred handouts. Ninety-nine are complete and one needs attention. B7-03 identifies the third book and its source version. The failed step is page four. With the same original, check the records and saved pages and redo page four only. With a replacement, process the new version of just this book. The other ninety-nine keep their results."
      }
    ]
  },
  {
    "id": "p5-replay",
    "slug": "p5-replay",
    "source": "book/adaptations/en/volume-one-revised-20261207/p5-replay.md",
    "sha256": "2de00acd328765852676214dc7e2f78851a0240bf7e0abe7620cf4d31e77055b",
    "chineseSha256": "b060bd1f5269105acb10c3face314121ab09ee24799e59a7d7276f66900109cb",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p5-replay/replay-one-subscription-en.svg",
        "sha256": "f904eeadca53b7c8d058fc16a9b6daf541d78641cb1034a0eb1eac07b859b78f",
        "line": 46,
        "starts": "Now we can answer the person reaching for Reprocess Batch. Ask which thing is missing: the preview, the search result or the notification. If only the index is behind, repair that one column. Search with the same words and an authorised student’s account to find the current version. Check that the teacher’s notification history hasn’t gained another P18. The six images we’ve already read can stay exactly where they are. Unless a new container turns up tomorrow without yesterday’s temporary directory. Then we’ll have six addresses and nothing we can open.",
        "caption": "Figure 29-1. P18 goes to indexing and notifications separately. If only search is missing, repair the index and check that the notification did not go out again.",
        "alt": "The school verifies and publishes H2 and saves pending event P18 in the same commit. The index write fails while the notification subscription processes P18. Repair only indexing, use the current version, repeat the search as an authorised student and check that the P18 notification was not resent."
      }
    ]
  },
  {
    "id": "p6-room",
    "slug": "p6-room",
    "source": "book/adaptations/en/volume-one-revised-20261207/p6-room.md",
    "sha256": "4c5d7f0a5df005711fd69e00f70601b2f3ec3bad16c9af229138cd3267302bc0",
    "chineseSha256": "70114d9fbc9f71637ce36be63f99d4b4a6d0a945c368528e0dd8e7b366851840",
    "figures": {}
  },
  {
    "id": "p6-recoverable-worker",
    "slug": "p6-recoverable-worker",
    "source": "book/adaptations/en/volume-one-revised-20261207/p6-recoverable-worker.md",
    "sha256": "6fa0432e1bee18d664d606dc4866b577e22c70588cc5a1cdc6713f45a4afe2e5",
    "chineseSha256": "1fa1c7758dead5e172e138e13fbd10fa791210d3e5ffde4692ade18a325cbd03",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p6-recoverable-worker/worker-checkpoints-en.svg",
        "sha256": "d666c96cc068e3b73a915ff171105eba9a1e14856586cd0b5f184130d71a5444",
        "line": 23,
        "starts": "Figure 31-1 puts the three stopping points side by side. Follow the job record to see where to pick up.",
        "caption": "Figure 31-1. Check the job record and read the saved pages before resuming. The course page changes after the whole book is verified.",
        "alt": "The worker writes output, records it and then acknowledges the queue. Before page three is registered, the job vouches for only two pages. Verify and adopt a readable matching third page, or redo it. If all three are registered and readable when the message returns, resume from page four. On the publication write check the current attempt number and reject the expired worker. The course page changes after verification of all pages.",
        "textVersion": {
          "line": 25,
          "text": "Figure 31-1, text version. Write the output, record verified progress and then acknowledge the queue. Until page three is recorded, the job only vouches for pages one and two. Record page three if its identity and readability can be verified, or redo it. If all three are recorded and readable at redelivery, resume from page four. When the old worker comes back, the publication write checks the current attempt number on the job record, so the expired number can’t publish. The course page changes once the whole preview has been checked."
        }
      }
    ]
  },
  {
    "id": "p6-converter-change",
    "slug": "p6-converter-change",
    "source": "book/adaptations/en/volume-one-revised-20261207/p6-converter-change.md",
    "sha256": "0437bd2d2bb4631d5177a0dcc7928fbe7e0106dc41e238a9bc38122306f3c372",
    "chineseSha256": "373ecebe58158615451c2b7095182a9875496f8f9a149da49690701752eda253",
    "figures": {}
  },
  {
    "id": "p6-cost",
    "slug": "p6-cost",
    "source": "book/adaptations/en/volume-one-revised-20261207/p6-cost.md",
    "sha256": "67c7ff0400cff7fc4d1e5831dbc4c59910230a465daaa19a8bdc14d4d21436f1",
    "chineseSha256": "a7fea33f9f62ffa7ea6f9f753c1472b2bbcc27a268a4e067d434b56730ef1e8e",
    "figures": {}
  },
  {
    "id": "p6-compatible-change",
    "slug": "p6-compatible-change",
    "source": "book/adaptations/en/volume-one-revised-20261207/p6-compatible-change.md",
    "sha256": "a94622855160f70cf1c69f566e094bf139bf5daa5f1ddb87631ca95cef34cef4",
    "chineseSha256": "e1dcbbfcec2327729fa9b3af5f3bb9dcd52b26dfcad3cc10301538e265ab6a15",
    "figures": {}
  },
  {
    "id": "p6-release",
    "slug": "p6-release",
    "source": "book/adaptations/en/volume-one-revised-20261207/p6-release.md",
    "sha256": "4ae7a4d4bcb14cf9722b1c2534af60c0328be565f2fc4ddb738f6ce117f5d1e4",
    "chineseSha256": "5ff39e4eede5185d3ee3b9cb3c21269c1f35d37ab45d2c7d2731c61afd3befcb",
    "figures": {}
  },
  {
    "id": "p7-slow-search",
    "slug": "p7-slow-search",
    "source": "book/adaptations/en/volume-one-revised-20261207/p7-slow-search.md",
    "sha256": "aea1d90776de62f275e3d08a22f52d6349b4f7619cb357a81d5e7980da8c9b93",
    "chineseSha256": "d7926edd0450cf0f1a82e052fa6c02764e7c2aa636b0ee8855ce3ed27e396a99",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p7-slow-search/nested-request-duration-en.svg",
        "sha256": "99aefc822a26c8b4abe82b93ddb068fbbd4160cf05f24a05867d7bed1f1ed1a6",
        "line": 20,
        "starts": "Use the request number Q51 to find the work on the service. The trace shows about 180 milliseconds of application processing before the reply goes out. The query takes about 70 milliseconds of that. Write 70 inside 180. Taking both off separately counts the query twice. This response goes out after the application has done its work, so the 180 milliseconds fit inside the browser’s 400 milliseconds from sending the request to receiving the whole reply. The other 220 or so might include transfer, waiting at the gateway or work we didn’t measure. Each side uses its own clock to measure elapsed time. The request number tells us we’re talking about the same job. To subtract two absolute times from different machines, you still need to know how far apart the clocks are. A service can put a duration in Server-Timing for the browser. The standard deliberately doesn’t give it a start time you can stick on the browser’s timeline. W3C Server Timing",
        "caption": "Figure 36-1. The 70 ms query is part of the roughly 180 ms of application processing for Q51.",
        "alt": "For the same Q51 the browser measures 400 ms from sending to receiving the full response. The application measures about 180 ms to send its reply, including a query of about 70 ms. The remaining 220 ms may include transfer, gateway wait or other unmeasured work. Separately, the browser takes 1.8 s from the press to sending and 0.2 s from the full response to an actionable card. Boxes show duration containment. The two clocks are not aligned."
      }
    ]
  },
  {
    "id": "p7-small-sample",
    "slug": "p7-small-sample",
    "source": "book/adaptations/en/volume-one-revised-20261207/p7-small-sample.md",
    "sha256": "fcd662876d49d8cf303482b32ede0ca77908587fff7efac47226744c94909106",
    "chineseSha256": "053d8139f0cf1c8c643f09dbfdcd68636a9ec48ad9f87f57bc6626d14c710717",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p7-small-sample/trace-and-handout-search-en.svg",
        "sha256": "b435f8523698201994782088b36b3cb7933e7bdedb25a6e2e940c2e2eaa06300",
        "line": 19,
        "starts": "Check the index version. H2 is already in there. The odd thing is that Lin’s search still says Saturday. He moved to Sunday but the search session is carrying his old class. Class Materials checks the current enrolment on each visit, so H2 still opens there. Give the test account the same stale Saturday filter in search. Refresh only that filter to Sunday and search again. H2 appears. Fix search on that route and check when results should disappear if the student changes schools or withdraws. Take away the permission filter and anybody could find the book for him. That isn’t the repair we want.",
        "caption": "Figure 37-1. Use Q51 to find Lin’s slow request. Then check the original handout and search using the same student permissions.",
        "alt": "School A trace Q51 matches Lin’s search. School B Q83’s two-second storage wait and School A’s weekly report are other requests. Without the Q51 trace the internal timing is still unknown. Using a test student with Lin’s permissions, Class Materials can open H2, but search succeeds with no matches. H2 is already indexed. Search still carries the Saturday class filter. Refreshing only that filter to Sunday finds H2."
      }
    ]
  },
  {
    "id": "p7-queue-incident",
    "slug": "p7-queue-incident",
    "source": "book/adaptations/en/volume-one-revised-20261207/p7-queue-incident.md",
    "sha256": "6dd57435cd2c0a4f24a86cc8965d316404e972028d070c22a2e5d84b4e4b0763",
    "chineseSha256": "56c7a39f6ed7f27859a3467959f7ed241cb0e9d2c5e79edd90d2044a5981c9cb",
    "figures": {}
  },
  {
    "id": "p7-return-traffic",
    "slug": "p7-return-traffic",
    "source": "book/adaptations/en/volume-one-revised-20261207/p7-return-traffic.md",
    "sha256": "837fe3458c86cc28bbed638c6633b337450a5c8a4ae69273702d43842b8074a1",
    "chineseSha256": "a9b60299482ae5b8db0d809d134c932dfa38b0b4e9260b31ffb743049cf7df8a",
    "figures": {}
  },
  {
    "id": "p7-restore",
    "slug": "p7-restore",
    "source": "book/adaptations/en/volume-one-revised-20261207/p7-restore.md",
    "sha256": "665eef6e8d0d764688af06cb9076ecf0e58aa4ab639e6939ecdd364ab134d61f",
    "chineseSha256": "5da28b06e6e83697cc7785652265cd8b3120a392bccadcc8a58191a87e806b1e",
    "figures": {}
  },
  {
    "id": "p7-reopen",
    "slug": "p7-reopen",
    "source": "book/adaptations/en/volume-one-revised-20261207/p7-reopen.md",
    "sha256": "7f9ac4dd3b34c3150214ddb22a11a6c4bb14ebd1c5101dc33352106d2cb053e8",
    "chineseSha256": "1481d8331a78728673dc93950f077fe98bd60db41d4d9c9d8491d6746547d336",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p7-reopen/recovery-two-clocks-en.svg",
        "sha256": "73cf5f53f004c549e4d1e6f9743010ebcc0421112868e9972d5654dc71efb571",
        "line": 41,
        "starts": "Figure 41-1 looks back from the deletion once, then looks forward.",
        "caption": "Figure 41-1. Records can be verified to 10 seconds before the deletion. From interruption to reopening, the class waits 35 minutes.",
        "alt": "10:11:50 verified, ten seconds before deletion at 10:12:00. Operations in that gap still need reconciliation. Interruption 10:12, discovery 10:15, target 10:42, isolated readback 10:46, normal entry reopened 10:47. Actual wait is 35 minutes, five past the target. Timeline spacing is not to scale.",
        "textVersion": {
          "line": 43,
          "text": "Figure 41-1, text version. The verified point is 10:11:50, ten seconds before the 10:12:00 deletion. Operations in those ten seconds still need reconciling. The roll stops at 10:12 and the problem is found at 10:15. The half-hour target is 10:42. The expected roll is found in an isolated copy at 10:46. The normal entry reopens after checks at 10:47. Total wait: 35 minutes, five beyond the target. Timeline spacing is not to scale."
        }
      }
    ]
  },
  {
    "id": "p8-ask",
    "slug": "p8-ask",
    "source": "book/adaptations/en/volume-one-revised-20261207/p8-ask.md",
    "sha256": "c48566bce739ac4eeeb856b8776d949a8e3003490e31af79589c9011cb33245e",
    "chineseSha256": "38c87ec56aa7dab693431b7fa040c48def310622894d100f4e8594e640c58e87",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p8-ask/answer-checks-en.svg",
        "sha256": "1c2ea47be228025d738597c7552e757b40b97eba47fcdd974f0d8b19745f9068",
        "line": 44,
        "starts": "Figure 42-1 puts the three replies beside the check where each stops.",
        "caption": "Figure 42-1. All three replies can be read. Drawing a course card takes more checks.",
        "alt": "For each reply check call completion, parsing, field shape, allowed course ID, student visibility and authorised evidence. The phone rule in reply one passes all six. Reply two stops at check six because the source gives no weekly outdoor shoot. Reply three stops at check four: c-99 isn’t in the catalogue. Visibility and evidence are not attempted for reply three.",
        "textVersion": {
          "line": 46,
          "text": "Figure 42-1, text version. Check whether the call finished, the reply parses, the fields have the right shape, the ID is allowed, the course is visible to the student and the reason has authorised evidence. The first reply passes all six. The second stops at six because the source doesn’t promise weekly outdoor shoots. The third stops at four because c-99 isn’t in the catalogue. Checks five and six aren’t attempted for that reply."
        }
      }
    ]
  },
  {
    "id": "p8-reschedule",
    "slug": "p8-reschedule",
    "source": "book/adaptations/en/volume-one-revised-20261207/p8-reschedule.md",
    "sha256": "1ba79e1baeacdb609581758ca29d9d9aeb2af0428192a2c7085d7e3befd9133f",
    "chineseSha256": "52363c6d6d42d11556f9134372fb8f53477af957156207476c250d3b2d13ff60",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p8-reschedule/reschedule-receipt-en.svg",
        "sha256": "a3d23d7b244efaa7519df3b3c8581215fda98b5528be6a7a8412fc8161495ecf",
        "line": 39,
        "starts": "Figure 43-1 puts the missing reply after the commit.",
        "caption": "Figure 43-1. The move commits first. The phone looks up the receipt under the original number.",
        "alt": "The authorised Sunday availability lookup finds one place and changes neither roll. An operation number identifies the draft before Lin confirms. After authorisation, original enrolment and availability are checked, both rolls and the receipt commit together. The reply is lost afterwards. An authorised lookup using the original number, or a permitted resend of exactly the same confirmation, retrieves the saved outcome. The seats move only once.",
        "textVersion": {
          "line": 41,
          "text": "Figure 43-1, text version. Lin asks about Sunday and the authorised lookup finds one place. The rolls stay put. The phone gets a draft to move his enrolment and an operation number, then waits for his confirmation. The service rechecks permission, original enrolment and availability. One transaction releases Saturday, reserves Sunday and records the receipt. The reply goes missing after commit, so the phone marks it unconfirmed. An authorised lookup or a permitted resend of the same confirmation with the original number returns the same receipt. The seats move once."
        }
      }
    ]
  },
  {
    "id": "p8-stream",
    "slug": "p8-stream",
    "source": "book/adaptations/en/volume-one-revised-20261207/p8-stream.md",
    "sha256": "a13eb10e49e8d24214bebc1d04dd6c4caeb825e3af1a77ee29e1cd49f6c588d9",
    "chineseSha256": "0384f00d781dcac779dc3d4db9e149ecadc24dfdd871baf968900c0af32fb76c",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p8-stream/late-answer-fragments-en.svg",
        "sha256": "8d5a2e1e5e357887c0288ad452ed77666d73ee990b6b162ce19f46b4a223a78d",
        "line": 27,
        "starts": "Say S2 is displaying “Go to the School B teaching building” when the old fragment “Use the south gate in wet weather” arrives. It might look perfectly grammatical in the new reply. The fragment still carries S1. Swap the order of those messages on paper, then check the screen with a test connection that lets you control delivery order. S2 should still contain only its own text. S1’s reply still ends where Lin stopped it.",
        "caption": "Figure 44-1. Stop S1, then start S2. A late S1 fragment stays out of S2 and a late completion leaves S1 stopped.",
        "alt": "Lin stops S1. The page keeps what it showed and marks S1 stopped. S2 displays the instruction to go to the School B teaching building. A rainy-day fragment carrying S1 arrives late. Neither answer gains the fragment; a late completion does not change S1. The page has stopped updating S1. It does not know whether remote work stopped."
      }
    ]
  },
  {
    "id": "p8-handout-answer",
    "slug": "p8-handout-answer",
    "source": "book/adaptations/en/volume-one-revised-20261207/p8-handout-answer.md",
    "sha256": "61d7a8c54d9fd7f39861ab9bb0f3ad5ef172264adf15256e36da4cea996c4bb7",
    "chineseSha256": "e5b1321b37c76cfb507f833331e9ebc7661627da0e9b37b6c54d5c64a662be1a",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p8-handout-answer/retrieval-path-en.svg",
        "sha256": "3db3213f4a29e5bff8bf6a4e6cadcb811621e920fc7f31680fe0f58237d65f4d",
        "line": 23,
        "starts": "Put one gate before the search. The service gets its scope from the signed-in identity and current course-material permissions. Both search methods choose candidates within that scope. A school name typed into the box can help find a course, and gives Lin no new permission. Before sending the selected passages to the model, verify the current version and access again. That can catch a withdrawn entry the index hasn’t removed yet. Figure 45-1 separates that gate from the next two ways an answer can go wrong.",
        "caption": "Figure 45-1. Scope retrieval to the school and current permissions before selecting passages. Recheck access when a reader opens the citation.",
        "alt": "Register school and access at upload. Keep qualifying conditions together in chunks and index with school and version. Restrict candidates to the current authorised school scope, combine keyword and vector results and rerank them. Verify source version and access before sending a passage to the model. An access error admits other-school material, a retrieval error misses the rain clause and a reading error misuses the full clause. Recheck current permission before opening a cited location.",
        "textVersion": {
          "line": 25,
          "text": "Figure 45-1, text version. Record the school and access with the upload. Keep conditions with the text in chunks and index each one with its school and version. For a question, the service verifies the current school and access before looking for candidates. Keyword and vector results are combined and reranked. Check the selected passages against current version and access before giving them to the model. A wrong access scope can mix in material from another school. Retrieval can miss the rain clause, and a model can misread it even in a complete passage. Check current access once more before opening a cited location."
        }
      }
    ]
  },
  {
    "id": "p8-good-answer",
    "slug": "p8-good-answer",
    "source": "book/adaptations/en/volume-one-revised-20261207/p8-good-answer.md",
    "sha256": "d35172b65e65ca6ddb974a06acc5a8a68f94a03feacd4cae4855ee438b36be18",
    "chineseSha256": "7501dbc752944c427f8a2dce73c864de9d71a54686a0e74038d537350bb80723",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p8-good-answer/release-permission-gate-en.svg",
        "sha256": "08264678b7c5c99fea06211968b332857e189c8d023bcc22b1c74d1685ca79cf",
        "line": 38,
        "starts": "Look at the agreement we made before the test. We can fix the invented sandwiches by grounding the answer and handling missing information. If the other school’s private material entered the candidates without permission, reached the model or appeared to the student, the fourth card fails. Even if the text never appeared on screen, hold that version back. Check the service’s scope and the path that returned the material, then rerun the same question. More points on other cards can’t cover this one. Figure 46-1 puts both score sheets at the same gate. A has cleared the permissions check. It still needs the lunch fix and the remaining acceptance checks before a trial.",
        "caption": "Figure 46-1. Both versions get three right. Hold back the version with a permission failure and fix the remaining factual error too.",
        "alt": "Four cards check course ID, the wet-weather meeting point, lunch and handout access. Both versions get three out of four. A invents lunch when the sources say nothing about it, and passes the access check. It still needs a lunch fix and the remaining checks. B’s answer includes private handout material and fails the access check. Out-of-scope material in the retrieval candidates is already a failure, even if the student never sees it. Hold B back, fix access and retest.",
        "textVersion": {
          "line": 40,
          "text": "Figure 46-1, text version. Both versions get three of four. A invents lunch and passes the access check. Fix lunch and complete the other checks. B leaks private material on the permissions card. Hold it back and retest the access checks after repair."
        }
      }
    ]
  },
  {
    "id": "p8-release-decision",
    "slug": "p8-release-decision",
    "source": "book/adaptations/en/volume-one-revised-20261207/p8-release-decision.md",
    "sha256": "847a9fc11de1730d2633ad9730685b94e3261ef2bdd5446d2a54f74a6f85e0d4",
    "chineseSha256": "eda82f4504e23253aee9ea89380adafcfd138cff6e0efe7a90c51bb49f913079",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p8-release-decision/trial-counts-en.svg",
        "sha256": "74b888cae04afb840bfbb2d92a042414b478bf5399e393385a3a06489b818e72",
        "line": 7,
        "starts": "Eight students in the original group ask the teacher. In the new group, sixteen do. Among people who saw any words on the first attempt, the median time from asking to the first visible line was two seconds on the old version and one on the new. Call this time to first visible line. Here it’s compared across 96 people on the old version and 94 on the new. By the time the first answer finished, failed or timed out, four on the old version and six on the new had seen no first line. They might still ask the teacher. The two rows of Figure 47-1 can count some of the same people within a group. Suppose two of those four asked the teacher in the old group and four of the six in the new group did. Adding the rows counts those people twice.",
        "caption": "Figure 47-1. One hundred students per version. A student can both miss the first line and ask the teacher. We don’t know how many went to the wrong gate without asking.",
        "alt": "Old and new groups each have one hundred eligible students. Eight old-version and sixteen new-version students used the entry to ask the teacher that day. Four and six respectively saw no first line on their first attempt. These groups can overlap. The number who went to the wrong gate without following up is unknown.",
        "textVersion": {
          "line": 9,
          "text": "Figure 47-1, text version. Each version has one hundred students in this fictional trial. Eight ask a follow-up from the entry on the old version and sixteen on the new. Four on the old version and six on the new never see a first line on the first attempt. Some students appear in both measures. We don’t know how many went to the wrong gate without asking."
        }
      }
    ]
  },
  {
    "id": "P810",
    "slug": "after-ai-finishes",
    "source": "book/adaptations/en/volume-one-revised-20261207/03-after-ai-finishes.md",
    "sha256": "29f7a70f9c95c54e4ea5b2fbc8b7ecd58b10aafca0b71d7bcf7cdfbb219793d2",
    "chineseSha256": "f2e6b280a3a45fd7e4b0a9da809b0a0ff9498611029be5b7f5ea61c6b52aa6db",
    "figures": {}
  },
  {
    "id": "p8-return-to-reader",
    "slug": "p8-return-to-reader",
    "source": "book/adaptations/en/volume-one-revised-20261207/p8-return-to-reader.md",
    "sha256": "b6f1e290ad9117eb1ec4d6638ddcd8e76bd6f29caf597dd1612c8978c03edc55",
    "chineseSha256": "63ff2caeac963c8e0ee06d661315ee40e57244399668be35555268a2d7a04449",
    "figures": {}
  },
  {
    "id": "closing",
    "slug": "closing",
    "source": "book/adaptations/en/volume-one-revised-20261207/closing.md",
    "sha256": "7c7665d2fe343bfb9f45b0a188132ec04562dcf0d28ead6432496fea61c49189",
    "chineseSha256": "ae25a70a1bb88cf863396d09e683a41c6f510706e6d16750ae005e40c293c062",
    "figures": {}
  }
];
