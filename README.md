# ByteQuest — Digital skills for life

ByteQuest Learn is a free, account-free simulator for Years 7–10 in Australian schools. Students practise Windows 11 and Microsoft 365 workflows in a desktop browser using fictional files and school tasks. All Phase 1 content, including the optional challenges, will remain free for students.

The two core pathways cover **17 missions** and **six integrated practice tasks**. Students complete eight Digital Essentials missions followed by nine in Digital Proficiency. Four optional Mastery Challenges unlock after Digital Proficiency.

In the **Phase 2A and 2B development build**, Word and Excel each have nine core skills and six free extensions. Mission 11 asks learners to compare club votes, calculate results and check a chart after correcting a miscount. The printable progress report shows which skills students completed independently and where they needed a fresh attempt. The [six-lesson pilot](docs/pilot-guide.md) includes a choice of classroom assessments to check whether students can apply those skills in Microsoft 365.

Students organise downloads in OneDrive by school year, subject and term. They practise creating a strong passphrase, edit and export a document, and compose a message in an Outlook web simulation. These activities use fictional data and do not connect to a real Microsoft account.

## Start here

- [Classroom pilot guide](docs/pilot-guide.md) — suggested lessons, independent tasks and success measures.
- [Phase 1 specification](docs/phase-1.md) — product decisions and scope.
- [Game documentation](learn/README.md) — gameplay, local saves and tests.
- [Educators](educators/index.html) — teaching sequence and printable class tally.
- [Privacy and safety](privacy/index.html) — local storage, sharing and school review.
- [Partnerships](partnerships/index.html) — potential collaboration.

## Run locally

From the repository root, run the following command.

```sh
python3 -m http.server 8000
```

Visit http://localhost:8000/ for the landing site or http://localhost:8000/learn/ for the game. Run the game-specific development server and tests from `learn/` using the [game documentation](learn/README.md). The public site uses the root `index.html` and `site-assets/`. All classroom simulations and game assets live in `learn/`.

## Publishing and saved progress

GitHub Pages publishes the root of `main`. Review and test development branches before merging. Changes on a development branch do not publish to the [live homepage](https://kkieren999.github.io/ByteQuest/) or [live game](https://kkieren999.github.io/ByteQuest/learn/).

The game builds on Ctrl-Academy commit `d212c70eb5d1fb64330807becaed1b03a9e1117d`. The original repository remains separate. Both hosted projects use the same origin and browser storage key. A change in domain, device or browser profile does not automatically carry progress across. Use a separate browser profile for each learner and test changes with fictional data.

## Responsible use

ByteQuest has no central student database. Individual reports remain under the control of the person who prints or saves them. Use school-approved processes for student records. Check school approvals, accessibility and third-party artwork permissions before wider distribution. This independent project has no official school, departmental or Microsoft endorsement. See the [game asset notes](learn/README.md#assets).
