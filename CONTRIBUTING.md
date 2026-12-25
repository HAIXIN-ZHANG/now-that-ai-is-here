# Contributing

Help improve the books by **Jar & Prince Explore the World / 缸子太子与世界**, their reading website and its practice pages through a correction, a suggestion or a focused pull request. Find the books and reading links on the [Now That AI Is Here bookshelf](README.md).

You don’t owe the project a star or a recommendation. “I tried the example and still couldn’t work out why it failed” is useful feedback.

## Report a problem or suggest an improvement

Open a [GitHub issue](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/issues) for a typo, incorrect explanation, broken link, accessibility concern or feature suggestion. Where possible, include the page URL and section, what you expected, what happened, and a reliable source if the report concerns a technical claim. A short report is welcome; do not include private information or credentials.

For a security vulnerability, follow [SECURITY.md](SECURITY.md) rather than posting exploit details publicly.

## Propose changes

For a substantial change or a new chapter, start with an issue to discuss scope and evidence. Small, self-contained changes may be proposed through a pull request. Proposed changes are reviewed and accepted as described in [collaboration](docs/collaboration.md).

Write explanations, examples and diagrams in your own words and design. Do not copy third-party text, images, diagrams or code without permission under applicable terms. Identify external sources and disclose any third-party material and its license. Do not submit private, employer-confidential or personal information.

## Choose the language for your change

Write chapters, captions, figure descriptions and navigation in the language of the edition. For a translated chapter, preserve what the original claims, including its uncertainty, and adapt the examples and humour where a literal translation would lose the point. Keep code identifiers, API names and product names in their original form.

Use English for shared contributor and developer instructions, release procedures, filenames and design-layer names. Add a short English note to a Chinese design specimen when someone inspecting the source needs to understand the interaction. A Chinese editorial outline, author reading note or localized reader guide can stay in Chinese. Link to the document that owns each decision so there is only one set of instructions to maintain.

## Run the website locally

Use **Node.js 24** and **npm 11**, as specified by [.nvmrc](.nvmrc) and [package.json](package.json). Run commands from the repository root. The examples below use a POSIX shell, such as macOS or Linux:

```sh
npm ci
NEXT_PUBLIC_BASE_PATH='' npm run dev
```

Open the address printed by Next.js, normally `http://localhost:3000/`. The English and Chinese entries are `/` and `/zh/`. Each edition’s contents show which chapters you can read in that language. There is no database or application backend to configure. Installation and development commands generate the required PandaCSS files automatically.

See the [developer guide's setup](site/DEVELOPMENT.md#environment-and-commands) for implementation details and [source-to-page contract](site/DEVELOPMENT.md#source-to-page-reader) for reviewed manuscript intake. A draft file does not automatically become a website chapter. Keep changes focused; do not update manuscript hashes or the chapter allowlist to bypass review.

## Validate a website change

Run the quality checks, then build and verify the root-path export:

```sh
npm run check
NEXT_PUBLIC_BASE_PATH='' npm run build
NEXT_PUBLIC_BASE_PATH='' npm run verify:export
```

`check` runs lint, strict application/tooling TypeScript checks and Node tests. To check rendered behavior, install the project's Chromium browser if needed, then test the export just built:

```sh
npm run test:e2e:install
NEXT_PUBLIC_BASE_PATH='' npm run test:e2e
```

Also verify the GitHub Pages project path before proposing a website change:

```sh
npm run build:pages
NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here npm run verify:export
NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here npm run test:e2e
```

Browser tests use the local static export in `site/out/`, start their own server at `127.0.0.1:4179` and do not build automatically. Keep the base path identical for each build, verifier and browser run; each build replaces the previous export. The [browser verification guide](site/DEVELOPMENT.md#maintained-browser-verification) covers Linux browser prerequisites and failure traces. Generated output, local notes and browser artifacts do not belong in commits.

In a pull request, describe the problem, the change and the checks actually performed, including anything untested. The [CI workflow](.github/workflows/ci.yml) runs quality checks and both export/browser configurations. For a documentation-only correction, check the affected wording, links and command references; distinguish source inspection from commands you actually ran.

## Release and recovery

A pull request, review, merge and public deployment are separate steps. Merging does not automatically publish the website. Maintainers use the manual [Pages release workflow](.github/workflows/pages.yml); the [release and recovery runbook](docs/release.md) explains exact-revision checks, dispatch, public verification and recovery from an observed known-good release. Follow that runbook for release operations rather than treating a local build as publication.

## Licensing status

Project source code and original programming samples are offered under the [MIT License](LICENSE). Original book prose and teaching diagrams are offered under CC BY-SA 4.0 to the extent the rights holders can grant those rights. Check the [content licence](LICENSE-CONTENT.md) for scope, attribution and exceptions. Before contributing, make sure you have the rights to submit the material under the applicable licence. Identify any third-party material and discuss exceptions with a maintainer. Submitting a contribution does not transfer ownership of your work or override third-party rights.

For example, when reusing an abridged excerpt from the book’s English prose, the credit could read as follows.

> Excerpt from [“What Is This Page Connected To?”](https://haixin-zhang.github.io/now-that-ai-is-here/read/a-page-and-a-system/) in *AI Wrote It. It Runs. Then What?* by Jar & Prince Explore the World and named contributors, [project source](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Abridged for length.

Use the credits and notices supplied with the piece you reuse. Describe any changes you actually made.
