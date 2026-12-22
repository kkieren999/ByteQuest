# ByteQuest — Digital skills for life

ByteQuest Learn is a free, account-free simulator for Years 7–10 in Australian schools. Students practise Windows 11 and Microsoft 365 workflows in a desktop browser using fictional files and school tasks. All Phase 1 content, including the optional challenges, will remain free for students.

The two core Learn stages cover **17 missions**. Students complete eight Digital Essentials missions followed by nine in Digital Proficiency. Five short practice tasks appear along the way. A sixth, checking an AI draft against a source, becomes available in **Skill practice** at mission 13. Four optional Mastery Challenges unlock after Digital Proficiency.

Missions 9–16 each include **nine core skills and six free extensions**. Students correct a club survey in Excel (mission 11), then use their saved chart in a three-slide PowerPoint pitch (mission 12). They check the workbook version and support their recommendation with a vote count.

In missions 13–16, students check a claim about a school garden against two sources, share a presentation with different recipients, decide which messages to keep, verify or report, and investigate why a class file will not open. Allow about 12 minutes each for Research & references and Email & sharing, then 10 minutes each for Cybersecurity and Troubleshooting.

In the **Proficiency challenge** (17), students use fresh class votes to recommend a Wellbeing Day activity. They save a workbook, present the evidence and send the current slides to the year coordinator in simulated Outlook. In **Data detective** (19), an optional Mastery Challenge, students investigate a disputed sports result and explain whether the winning house changed. Each challenge offers six optional variations. Allow about 15 minutes for each main case.

Allow about 10 minutes for **Efficient workflows** (9), where students recover an excursion notice and save the revised time. Two optional Mastery Challenges build on this work. In **Archive rescue** (18), students restore a field report and keep the earlier draft. In **Productivity power user** (21), they recover from an interruption and write a note using two sources on one screen. Allow about 12 minutes for each main case.

The printable progress report shows which skills students completed independently and where they needed a fresh attempt. The [six-lesson pilot](docs/pilot-guide.md) includes a choice of classroom assessments to check whether students can apply those skills in Microsoft 365.

Students organise downloads in OneDrive by school year, subject and term. They practise creating a strong passphrase, edit and export a document, and compose a message in an Outlook web simulation. These activities use fictional data and do not connect to a real Microsoft account.

## ByteQuest Schools

[ByteQuest Schools](https://kkieren999.github.io/ByteQuest/schools/) is the school-funded pathway. The public page includes a sample coach comparison, curriculum references for the Year 7, 8 and 10 pilot units and a [two-page overview](schools/ByteQuest-Schools-Overview.pdf). The full pilot module, student workbook and teacher handbook are distributed separately. Keep them and all private access links out of the public repository.

## Start here

- [My progress](https://kkieren999.github.io/ByteQuest/learn/) shows achievements and practice suggestions from the current browser profile.
- [Community insights](https://kkieren999.github.io/ByteQuest/learn/#community) uses fictional task results to demonstrate before-and-after comparisons. Both dashboards are free and keep student progress on the device.
- [Classroom pilot guide](docs/pilot-guide.md) — suggested lessons, independent tasks and success measures.
- [Phase 1 specification](docs/phase-1.md) — product decisions and scope.
- [Game documentation](learn/README.md) — gameplay, local saves and tests.
- [Educators](educators/index.html) — teaching sequence and printable class tally.
- [Privacy and safety](privacy/index.html) — local storage, sharing and school review.
- [Terms of use](terms/index.html) — safe use, school access, content and consumer rights.
- [Accessibility and help](accessibility/index.html) — adjustments, incident reporting and contact options.
- [Partnerships](partnerships/index.html) — potential collaboration.

## Run locally

From the repository root, run the following command.

```sh
python3 -m http.server 8000
```

Visit http://localhost:8000/ for the landing site or http://localhost:8000/learn/ for the game. Run the game-specific development server and tests from `learn/` using the [game documentation](learn/README.md). The public site uses the root `index.html`, `schools/`, the information pages and `site-assets/`. All classroom simulations and game assets live in `learn/`.

## Publishing and saved progress

GitHub Pages publishes the root of `main`. Run the [release checks](learn/README.md#teacher-preview-and-release-checks) on the development branch before merging. After deployment, verify the [live homepage](https://kkieren999.github.io/ByteQuest/), [Schools page](https://kkieren999.github.io/ByteQuest/schools/) and [live game](https://kkieren999.github.io/ByteQuest/learn/). Keep the separate teacher preview out of the published files.

The game builds on Ctrl-Academy commit `d212c70eb5d1fb64330807becaed1b03a9e1117d`. The original repository remains separate. Both hosted projects use the same origin and browser storage key. A change in domain, device or browser profile does not automatically carry progress across. Use a separate browser profile for each learner and test changes with fictional data.

## Responsible use

ByteQuest has no central student database. Individual reports remain under the control of the person who prints or saves them. Use school-approved processes for student records. Check school approvals, accessibility and third-party artwork permissions before wider distribution. This independent project has no official school, departmental or Microsoft endorsement. See the [game asset notes](learn/README.md#assets).

## Keeping the site information current

The privacy, terms and accessibility pages carry the review date. The operator details and direct private contact are pending. Replace both placeholders in the terms and help pages when confirmed. Keep those details consistent in the separate Schools pilot and its offline package. Never use public issues for personal or sensitive reports.

Review the notices when storage, reporting, sign-in, hosting, payments, third-party integrations or school access change. Check the Learn dashboard links online and in the standalone file. Run `python3 docs/check_site_info.py` from the repository root to check the public links and policy content.
