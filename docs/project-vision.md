# Project vision

Updated 27 December 2026. This page covers who the project is for, what it tries to do, and what kind of place the site is. The [roadmap](roadmap.md) holds the order of work; decisions and their reasons are in the [decision records](decisions/README.md). The earlier, longer vision is [archived](archive/project-vision-2026-11-27.md).

## In one sentence

**Understand it, put it to use, then spend the time you save on something you want to do.**

中文：看懂它，用起来，然后把省下来的时间，拿去做自己想做的事。

The author set this line on 27 December 2026 ([PDR-005](decisions/pdr-005-project-purpose.md#one-line-and-one-front-door--27-december-2026)). The parts line up with it like this:

| The line | The part | Where it stands |
| --- | --- | --- |
| Understand it · 看懂它 | The three books | Published in the editions each book lists |
| Put it to use · 用起来 | 动手做, for people starting out | Published in Chinese. Topics without a prompt are marked 还没写. |
| Something you want to do · 做自己想做的事 | 随便写, the author's fiction and other writing | Open in Chinese since 31 December 2026, with three short books and a serial novel. |

## From three books to a place to learn

The project began as one book, then became three and a website to read them on. On 24 December 2026 the author widened it: the project is now also there to help people get started quickly, and to be looked after over time rather than finished once ([PDR-005](decisions/pdr-005-project-purpose.md#widened-direction--24-december-2026)). The author reports that the first readers are mostly new graduates, job seekers and junior engineers. They need the basics, and reading alone does not give them a first piece of work to show.

The books stay the core. The practice section, 动手做, stands beside them as the place to put them to use.

## The premise

AI now does the work, and it runs. The person who asked for it often cannot say what it actually did. That gap is where this project lives. An engineer in this era needs the fundamentals behind what AI built: not to distrust AI, but to judge it, check it and fix it when it breaks.

The author writes from his own reading, projects and recent working life. The tone is light, literary and a little humorous, closer to a story than to documentation, and the books keep his uncertainty where he is unsure ([PDR-007](decisions/pdr-007-titles-and-positioning.md)).

## Three works and a place to practise

| Part | For | What a reader gets |
| --- | --- | --- |
| **《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*** | People who can build with AI but cannot yet explain why it works or breaks: engineers strong in one layer, career changers, newer developers | One course-enrolment story, followed through the page, API, data, background work, release, incidents and AI inside the product, explained precisely enough to check |
| **《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*** | Engineers, tech leads and hiring managers weighing how to work with AI | A short, honest account of this project: vibe coding, role-playing agents, then two AIs checking each other, with the rework left in |
| **《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*** | Everyday readers; no coding needed | Conversational pieces on how AI changes work, home and free time, each with a small practice to take away |
| **动手做** (practice section, Chinese for now) | People starting out: new graduates, job seekers and junior engineers | Small jobs done with the reader's own AI, in an order that ends with something they can open and show |

**One example runs through both halves.** Volume I follows a course enrolment to explain the system behind it. In the practice section the reader builds a course sign-up, one version at a time. Someone stuck on a step can read why it works. Someone who has read why can go and make it.

| The question | Where it is answered |
| --- | --- |
| How do I start? | 动手做 |
| What did AI build, and why does it break? | Volume I |
| How do I work with AI on something larger? | The guide |
| What is the saved time for? | Volume II |

Nobody has to follow this order. Each part stands on its own. Together they also form the author's public portfolio, maintained over the long term ([PDR-005](decisions/pdr-005-project-purpose.md)).

## What Volume I covers

Eight parts follow one system:

1. the page and the system behind it;
2. what the learner sees, from product questions to frontend and design systems;
3. APIs and the people on both sides of them;
4. records, queries and copies;
5. waiting, traffic and retries;
6. getting the program to the learner;
7. finding evidence when something breaks;
8. AI inside the product and beside the workbench.

The [outline](../book/planning/outline.md) holds the content of each part, and the [structure and revision plan](../book/planning/volume-one-revision-plan.md) holds the current revision order.

Two AI threads stay distinct. **AI in the product** covers deciding whether AI fits, grounding, permissions, evaluation and release decisions. **AI at the workbench** covers verifying what a coding assistant produced. Neither turns the book into a tool manual.

Outside the main line: model training, GPU and inference operations, and large data-platform administration. Specialist patterns such as CQRS, sagas, Kubernetes and multi-region design appear only as optional comparisons.

## What practice covers

- **Basics first.** The aim is to reach a first working piece, then the level of a junior engineer, and later mid-level topics. It does not promise a job or a level.
- **Prompts, not lectures.** The reader's own AI does the explaining. The site supplies the order, the steps, what counts as done and a way back when stuck.
- **One job at a time,** meant to fit in under an hour. The estimates have not been tested with real learners.
- **Something to show.** A project comes before a list of technologies.
- **Say what is missing.** Topics without a prompt are marked 还没写.

The [roadmap](roadmap.md#practice-section) holds the decisions, test results and next steps.

## The site

The website is the home of the books and the practice section, not a file listing.

- **Calm reading:** comfortable long-form text on phones, tablets and desktops, with serif body text, one accent colour, a choice of paper tones, and light and dark modes.
- **Navigation:** clear contents and a book selector; search that stays in the reader's language; share links to a section; figures that open and close without losing the reader's place; return to where you left off on the same device.
- **Honest about what exists:** which chapters are available in which language, and which works are still in development.
- **No accounts, uploads, grading, hosted AI chat or comments.** Readers copy prompts and questions into their own AI tool. Progress stays on their device.

The [PRD](product/volume-one-public-edition.md) holds the next edition's requirements and acceptance scenarios.

## Languages

- **Manuscripts** are Chinese-first; English follows as an adaptation of stable Chinese text.
- **Reader-facing copy** follows the edition in the URL.
- **Project documents** are English-first. The author's summary is in Chinese: the [stage summary](stage-summary.zh-CN.md).

## Principles

- Explain mechanisms precisely enough to check. Separate documented behaviour, experiments, the author's experience, teaching assumptions and recommendations.
- Look after what is published. Fewer topics that still work are better than many that have gone out of date.
- Do not invent readers, traffic, clients, outcomes or income. Professional visibility may follow; it is not promised.
- AI assists with research, drafting and revision. The author decides, checks and is responsible. This is stated openly in the preface.
- Licences: code under [MIT](../LICENSE) and original prose and diagrams under [CC BY-SA 4.0](../LICENSE-CONTENT.md), except the shelf books, which name their own terms. Third-party rights are checked case by case.
- Formal publishing, paid editions and commercial trials are considered only after the revised edition has readers, as a separate decision.
