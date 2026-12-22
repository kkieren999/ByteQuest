# ByteQuest Learn · Years 7–10 digital skills

A free Windows 11 and Microsoft 365 learning simulator for Australian schools. Use a desktop browser with a keyboard and mouse. Run `python3 -m http.server 3000` from this directory and visit http://localhost:3000 for a local preview. The [published game](https://kkieren999.github.io/ByteQuest/learn/) follows the main branch.

Run `python3 build.py` from this directory to generate a standalone copy named `Ctrl-Academy.html`. Regenerate it after any source change. Browser file storage behaves differently from hosted storage.

## Curriculum preview

The sequence contains 17 core missions and four optional Mastery Challenges. The mission numbers on screen reflect the learning order. The underlying IDs for continuing missions stay stable for saved progress.

- **OneDrive and Downloads.** Students create folders, name, move and find files, keep a copy and check sync status. Organise OneDrive by year, then subject, then term. For example, use `OneDrive → 2026 → English → Term 3`. Every subject gets all four terms. Downloads asks students to file new material in the appropriate folder.
- **Microsoft Word.** Nine core skills cover editing, fonts, text emphasis, alignment, headings, lists, images, proofreading and saving with a PDF export. Optional practice covers spacing, tables, headers and footers with page numbers, breaks and margins, a table of contents, and comments and tracked changes.
- **Microsoft Excel (mission 11).** Compare club requests from two classes. The nine core skills cover worksheet navigation, data entry, formatting, formulas, AutoFill, SUM and AVERAGE, sorting and filtering, charts, and checking and saving a corrected result. Six free extensions cover summary statistics, percentages with a fixed reference, conditional formatting, IF, dropdown lists and chart choice.
- **Microsoft PowerPoint (mission 12).** Pitch a lunchtime club in three slides. The nine core skills cover purpose and audience, layouts, slide order, concise writing, accessible design, images with alternative text, inserting an Excel chart, explaining the result, and presenting and saving. Six free extensions cover speaker notes, reading order, object alignment, cropping, labelled diagrams and internal links.
- **Research & references (mission 13).** Check a claim about a school garden in the simulated browser. Refine a search, compare two independent sources, calculate the change and paraphrase it. Credit the sources, check image permissions and acknowledge permitted AI help.
- **Email & sharing (mission 14).** Search a thread in simulated Outlook, choose a response, check the audience and draft a clear message. Give the teacher the final copy and the partner editing access to the working file. Reopen and check the draft before sending. No real email is sent.
- **Cybersecurity (mission 15).** Inspect excursion messages. Keep a genuine notice, check an uncertain one through a known contact and report the scam. Decline an unexpected sign-in request, protect private details and seek help if information was shared.
- **Troubleshooting (mission 16).** Preserve a local draft, inspect the error and check another resource. Test one safe change, retry the original task and explain what help is needed if the owner must grant access.
- **Proficiency challenge (mission 17).** Use the Wellbeing Day votes to make a recommendation in PowerPoint. Deliver the current presentation to the year coordinator in simulated Outlook.
- **Data detective (mission 19, optional).** Compare house scores with a sports announcement. Trace the discrepancy to a score, a formula or an old chart. Explain whether the winner changed.
- **Create a secure password.** Learn how length, unpredictability and unique passphrases protect accounts. Practise with invented examples.
- **Windows & multitasking.** Complete 13 required tasks. Once the mission unlocks, open the ByteQuest menu, choose **Skill practice** and expand **Optional windows and tabs** to try five extra tasks without changing progress.

## Teacher preview and release checks

Build a separate test copy from this directory using the following command.

```sh
python3 build.py --preview ../../ByteQuest-Phase-2F-Teacher-Preview.html
```

Open the generated file in a desktop browser. The preview starts at **13 · Research & references**. Select a mission and a starting task, then choose **Open sample mission**. Missions 13–16 each offer nine core skills and six free extensions. Refresh to clear the sample and try another. The student journey uses a separate preview save. Keep the preview and its shortcuts out of the published site.

| Mission in teacher preview | What to test |
| --- | --- |
| 9 · Efficient workflows | Compare both notices. Try the draft time first, then paste the revised time as plain text and reopen the saved note. |
| 13 · Research & references | Test the doubling claim against the bed counts. Use help, then check the figures again in the new example. See the [teacher rubric](../docs/pilot-guide.md#review-a-research-answer). |
| 14 · Email & sharing | Leave an unintended recipient on the draft. Check that delivery fails until the audience, file and permissions are correct. |
| 15 · Cybersecurity | Try reporting every message. Check that a genuine notice must be kept, even when urgent. |
| 16 · Troubleshooting | Compare a connection fault with a permission error. Reconnecting should never grant file access. |
| 18 · Archive rescue | Check the date and second observation. Recover the correct report and keep the draft. Try **Sync conflict** and confirm both copies survive. |
| 21 · Productivity power user | Open the two sources in either order. Recover the closed tab. Check that a note with an old time or a missing citation fails. Save and reopen a corrected note. |

The following checks use Node without installing packages. The state checks use simulated DOM controls and cover both linked scripts and the standalone build. Passing these tests does not qualify layout or PDF output.

```sh
python3 build.py
node tests/lab-scenarios.cjs
node tests/marking.cjs
node tests/password-rules.cjs
node tests/phase1-state.cjs ../../ByteQuest-Phase-2F-Teacher-Preview.html
node tests/archive-model.cjs
node tests/workflow-model.cjs
node tests/skill-progress.cjs
node tests/excel-engine.cjs
node tests/excel-tasks.cjs
node tests/ppt-art.cjs
node tests/ppt-source.cjs
node tests/ppt-tasks.cjs
node tests/challenge-data.cjs
node tests/challenge-writing.cjs
node tests/challenge-model.cjs
node tests/password-engine.cjs
```

With Playwright and Chromium installed, run `node tests/phase1-browser.cjs` against the local game on port 3000. Use `STANDALONE=1 node tests/phase1-browser.cjs` to exercise the normal offline build. Run `node tests/ppt-studio.cjs` for PowerPoint and `node tests/pathways.cjs` for the full journey.

Before publishing, test missions 11 and 12 in the same browser profile. Insert the current chart, change the winning club in the completed Excel survey and save the workbook. Confirm the slide keeps its earlier figures until you refresh or reinsert the chart. Update the claim, run the show and save the deck. Check that a returning learner with Excel credit and no saved workbook can use the labelled sample. See the [release checklist](../docs/phase-1.md#release-checks) for the wider classroom checks.

Run `node tests/proficiency.cjs` for missions 13–16, `node tests/archive-rescue.cjs` for mission 18 and `node tests/workflow-desktop.cjs` for missions 9 and 21. Repeat with `STANDALONE=1` to check the offline build.

Run `node tests/challenges.cjs` and `STANDALONE=1 node tests/challenges.cjs` for the connected challenges. In mission 17, change and save the workbook after preparing the slides. Check that the earlier chart fails, then refresh it, revise the recommendation and save. Confirm that the earlier attachment fails until the student sends the current version. In mission 19, check that a slide-only correction fails when the score sheet and workbook disagree. Try a case where the winning house stays the same.

## ByteQuest

ByteQuest uses shared colours, typography, control styles and motion preferences in `design-system.css`. The dashboard and passport are in `academy.js` and `academy.css`. Windows applications keep their own interface styles. The three fonts and their licences live in `assets/`.

The original PNGs live in `assets/mascots/`. Click represents Byte and Bug represents Glitch. `rewards.js` maps older avatar choices to these illustrations without changing saved IDs. `skillMascot` in `pathways.js` uses the same stable skill IDs as saved progress.

Run `node tests/playground.cjs` with the development server running to check the dashboard, mascots, saved settings and balances. Rebuild with `python3 build.py` and run `STANDALONE=1 node tests/playground.cjs` to check the offline copy.

## Rewards shop

![Rewards shop with the Orbit wallpaper, category filters and a sample balance](docs/rewards-shop.png)

Open **ByteQuest menu → ByteShop** on Home or the coin balance during a task. Every new independently demonstrated skill earns 20 coins. A first practice completion adds 5 coins. The shop uses earned coins only. All lessons, help and certificates remain available without spending coins.

- Preview desktop items, study buddies, accessories, profile decorations and celebrations. Select **Buy** to purchase, then choose when to equip the item. Changing or removing equipment keeps it in **My collection**.
- The first item on the wishlist becomes a savings goal on Home. **My collection → Themed sets** shows the four items needed for each bonus profile background. Skill and pathway awards unlock automatically, including for returning learners.
- After buying a desktop item, choose **Apply for me** or **Set it up myself**. In guided setup, right-click the simulated desktop (or use Shift + F10 or the Desktop menu button), then choose **Personalise**. Follow the instructions to change the background, mode, accent colour or pointer. Applying the right item earns 5 coins once per desktop item. The practice desktop also has a **Personalise** command for restoring defaults.
- These changes stay inside the simulation. Settings for sound and reduced motion apply to previews and celebrations. The same browser save stores purchases, the wishlist and setup bonuses.

Run `node tests/rewards.cjs` with the development server running to exercise purchase, setup, lesson continuity and persistence.

## Start a classroom pilot

1. Choose **Start learning** and read the first instruction. Try the task before asking for a hint or demonstration. Help remains available.
2. Complete the numbered missions in order. Future cards show a lock and the skill needed first. Completed skills stay open for practice. When students use **Hint** or **Show me**, a follow-up check asks them to complete the task independently. Earlier earned credits remain visible.
3. Complete five short practice tasks as they appear. Edit a heading, capture a safe screenshot, protect account information, plan a focus session and adjust text size and contrast. When mission 13 unlocks, the ByteQuest menu offers a sixth task in **Skill practice**. Check an AI draft against a source there to complete the practice set.
4. Return to **My progress** to resume your mission or choose a suggested skill to practise. **Sandbox** opens the separate Practice PC. In **Achievements**, review progress and earned certificates. All core skills and optional challenges are free.
5. Open the progress report from the skills view or ByteQuest menu. Expand a mission to review recorded skills and independent retries. **Print or save as PDF** includes recorded details and an optional reflection. The reflection is discarded when the report closes. Keep identifying details out of reflections.

| Learning sequence | What students do | Pilot plan |
| --- | --- | --- |
| Digital Essentials · 8 missions | Manage the laptop, switch windows, organise files in OneDrive, sort downloads, recover work and practise account safety. | Lessons 1–2 |
| Digital Proficiency · 9 missions | Practise efficient workflows, edit documents, investigate club votes, present findings, check sources, communicate safely and solve technical problems. | End of lesson 2 to lesson 6 |
| Mastery Challenges · 4 optional challenges | Organise archives, correct a spreadsheet, check an AI claim and practise advanced multitasking. | After Proficiency |

Allow six 50-minute lessons as a planning estimate. Record the time students need, particularly for OneDrive, Word, Excel and PowerPoint. Reports reflect one browser profile. Use the [pilot guide](../docs/pilot-guide.md) to compare independent work in real Microsoft 365 before and after the pilot.

The Windows environment and school software are simulations. The activities offer the controls needed for practice. They do not connect to real apps or accounts. Use the supplied practice data.

## Explore the free dashboards

**My progress** uses the current browser profile’s saved work. An independent check can include a fresh example passed after help. It does not measure first-attempt accuracy.

In **Community insights**, switch between 7, 30 and 90 days of fictional results. Select a skill to see how many tasks had both checks. Each matched pair covers one task in one browser profile, so one profile can contribute several pairs. The charts use sample data included with the game. Neither dashboard sends student progress to a server.

## Starting on a shared PC

Choose **ByteQuest menu → Computer Basics** for optional two-minute practice with the mouse, files and windows. Finish to earn the **Computer Ready** badge in Achievements. The menu then offers **Replay Computer Basics**. The four optional challenges are separate. Progress belongs to this browser profile, so different students should use separate browser profiles. Reset progress in Settings only when the next student can start fresh.

## What counts as independent work

- Byte gives feedback on an error, such as moving a file when the task asks for a copy. Using **Hint**, **Show steps** or **Show me** can lead to a fresh check. A second mistake can highlight the relevant control.
- Some completed files carry over between activities. Challenges and quick checks can supply their own examples. The OneDrive status, Wi-Fi connection and email are simulated.
- In mission 11, save and reopen **Club votes.xlsx** in the Excel simulation. Check that a change to an input updates its calculated total, mean and chart. Double-click a cell or press F2 to edit it. This exercise supports a limited set of formulas. The workbook and drafts stay in local browser storage, so use only fictional data.
- In mission 12, compare the earlier and current workbook versions. Insert the chart from the current **Club votes.xlsx** and check its labels and counts. The slide stores a snapshot. If the source changes, refresh or reinsert the chart and update the recommendation. Present and save **Club pitch.pptx**. Both practice files stay inside the simulation. Learners with earlier credit and no saved survey can use a labelled sample.
- If the chart cannot be used, reopen the completed survey in Excel. Check that the titled bar or column chart includes all five clubs, labels in A2:A6 and totals in D2:D6. Clear filters and check the counts. This exercise needs a single leader.

### Connected challenges

Allow about 15 minutes for each main case. Both challenges reuse the Excel and PowerPoint editors with their own files, separate from the club survey. Students work from one brief. Nine checks assess the finished work together. After using help, students complete a different dataset independently.

- **17 · Wellbeing Day.** Use the latest class counts and formulas to calculate votes. Save **Wellbeing.xlsx** in `OneDrive → 2026 → Health and PE → Term 3`. Add the saved chart to slide 1 of **Wellbeing.pptx** and support a recommendation with a vote count on slide 2. In Outlook, send the latest deck to the requested person with the agreed access. No email or link leaves the simulation.
- **19 · House sports.** Record the original announcement before examining **House scores.xlsx**. Compare individual scores and formulas with the signed sheet. Check the grand total independently. If only the chart is old, keep the valid scores. Save **Results.pptx** with a current chart and a comparison of the two outcomes. This mission is optional for Digital Proficiency.

Each challenge offers six free variations. The [pilot guide](../docs/pilot-guide.md#connected-challenges) includes classroom prompts, writing examples and the teacher’s role in the optional one-minute pitch. Written checks look for evidence and common wording. Review unusual answers with the student.

## Windows and multitasking

- **Digital Essentials → Windows & multitasking** starts with an interactive desktop guide. Students open a library page, manage tabs, snap Edge beside Word, copy a fact, save the document and close both windows. Moving a tab out and back and adjusting the divider are optional. Byte can restore accidentally closed tabs.
- **9 · Efficient workflows** takes about 10 minutes. Focus and readability count towards the nine core skills. Students search for a PDF, switch apps, locate and restore tabs, compare notices, paste the revised time without formatting, then save and reopen the note. The six extras cover pinning, grouping and restoring tabs, clipboard history, split view resizing and keyboard switching.
- **18 · Archive rescue** is an optional 12-minute case. The simulated archive uses the learner’s OneDrive folder structure or a sample tree. Find the correct field report, protect the draft, restore the missing copy, file both by subject and term, confirm sync and reopen the latest copy. Six extras cover another subject, a missing folder, misleading names, version history, a sync conflict and an interrupted move.
- **21 · Productivity power user** is an optional 12-minute case on one laptop. Plan a class note, recover a closed tab, compare the notices and use **Cite source** or type both source names. Save and reopen the note with the revised time and packing item. Six extras cover virtual desktops, simulated displays, three- and four-window layouts, research tab groups and a keyboard challenge with clipboard history.
- During a multitasking activity, the simulator keeps the open tabs, window positions and documents between related tasks. It saves a practice clipboard and the current workspace in this browser. New scenarios and quick checks set up their own examples. In Task view, use the pencil to rename a desktop or drag a window preview onto a different desktop.
- **Practice PC** includes the same window and tab controls. Open a new Edge tab to find the simulated library. Drag a tab along its row to move it or down to make a second window. Hover over maximise for Snap Layouts or drag a title bar to an edge or corner. Drag the divider to resize both halves.
- Use **On-screen keys** in a task or **Shortcuts** at the top for combinations reserved by the operating system or browser. Physical shortcuts work when the page receives them. The simulation cannot intercept every shortcut, even in full screen. It supports two Edge windows, up to six virtual desktops and a practice clipboard. The display exercise divides one browser area into two monitors.
- In the multitasking exercises, choose the keys in the simulated keyboard. Modifier keys stay selected until you click them again or finish the shortcut. Hint reveals the combination and adds a quick check. Wrong combinations stay inside the simulator.
- In missions 9, 18 and 21, **Hint** or **Show me** adds a fresh example to complete independently. Extras are optional and award no additional XP.

## Password practice

In **Missions → Digital Essentials → Create a secure password**, students work on a fictional account in a simulated Edge window. Use made-up examples only. ByteQuest never asks for a current password or changes an account. **Show me** types an invented example on a separate screen. If students use help, their quick check changes the student and adds a practice word. The extra word is only for that exercise. Previously earned qualifications are preserved.

ByteQuest Academy is fictional. In line with [the Australian Signals Directorate’s guidance](https://www.cyber.gov.au/publication/personal-cyber-security-handbook/use-unique-and-strong-passwords-where-the-use-of-passkeys-is-unavailable), use a different, unpredictable passphrase of at least 15 characters for each account when passwords are used. Follow school rules for real accounts. Practise with made-up words only. The exercise asks students to choose three unrelated words, checks that the words differ and flags recognisable details from a fictional profile, repeated patterns and common sequences. It cannot verify real-world uniqueness.

Only progress is recorded. The app keeps entries in the two temporary inputs, blocks clipboard transfers and clears them on completion, close, restart or leaving the activity. It never stores or sends password text. The normal progress save does not include those entries.

Double-click **Password Forge** on the **Practice PC** desktop (or select it and press Enter) to open **The Ultimate Year 7 Password Challenge**, an original local puzzle in simulated Edge. The focused, single-column design reveals rule cards as the student types, with four stages and thirty cumulative challenges. The next rule unlocks only when all previous rules pass. Broken rules move above completed rules and show a repair warning; completed rules remain available for review. Original picture puzzles, generated audio, colour formatting, mini-games and a 60-second final challenge work without a third-party iframe. Creative word challenges use local answer banks, with clues for accepted examples. Your invented password is never saved or sent; closing the tab, resetting the lab or returning home clears it. The third-party neal.fun link in Skills remains separate. This puzzle does not affect progress, XP or certificates.

## Saving work in class

- Earlier completions, XP and certificates carry over. A report can show **Earlier credit** when an older save has no detailed checks. Replaying a completed mission does not award the same XP again. Unfinished desktop exercises from the previous versions of missions 13–16 restart in the new activities.
- Each browser profile has **one shared practice save**. Return to the same site in the same browser profile on the same device. Use individual school browser profiles on shared devices. Clearing site data, closing a private window or signing out of a temporary school profile can remove progress.
- Module checkpoints, simulated files, Open lab work, XP, rewards and preferences save automatically to `localStorage` under `ctrlAcademyWeek`. The app reuses existing Guest practice saves. Students can start without an account or class code. Check school approvals before classroom use. There is no live teacher dashboard or cross-device sync. Previous encrypted accounts and remote records are separate and are neither imported nor erased.
- **Progress saved** confirms a local save. If browser storage is blocked or full, the app warns you. Use one tab. File storage for a downloaded HTML copy varies by browser and is separate from the hosted site.
- Use the **Settings** gear for sound, read-aloud, hints, demonstration speed, contrast, text size, shortcut display, motion and an optional made-up nickname and avatar. Use practice information only. The certificate name appears on the preview and any printed or downloaded copy. It is excluded from the practice save. The dashboard links to [privacy and safety](../privacy/), [terms of use](../terms/) and [accessibility and help](../accessibility/). Opening these pages from the standalone copy requires internet access.
- **Settings → Reset progress → Reset progress** clears qualifications, badges, module progress, warm-up, Open lab files, rewards, nickname and avatar for this browser profile. Sound and learning preferences remain. **Cancel** or **Esc** leaves progress intact. Restart level and Reset lab are separate controls.
- For previous administrators, the app no longer uses the old GitHub sync service. If you connected a token specifically for that service and have finished with it, you can revoke it in GitHub settings. The old service and private repository are managed separately.

## Full screen and shortcuts

Byte guides students into full screen, out using **Esc** or the inward arrows, then back into full screen. Completing the warm-up earns 50 XP and 10 coins once, including on a model screen when the device blocks full screen. Choose **Practise full screen** in Computer Basics to repeat it.

On later visits the simulator requests full screen when a student first opens a skill or Practice PC. Press **Esc** or use **Exit full screen** in the header to leave it. The app stays windowed for the rest of that page visit unless the student uses the header button again. If school policy blocks full screen, practice continues in the current window.

The virtual desktop uses simulated school files and messages. The simulator cannot browse your real folders. Chrome and Edge can open a private window for Ctrl+Shift+N before a page gets a key event. Full screen does not guarantee interception. Teach New → Folder in the simulator. Word for Windows uses F12 for Save As and Ctrl+Shift+S for Apply Styles. F12 can open developer tools. Ctrl+T can open a real browser tab. Use the **+** button for a practice tab. For safe keyboard practice, open **Shortcuts**, choose a command for the current window, then click the highlighted keys. New folder, New tab, Save As, Save, Open, Print, Search and Downloads are available in the relevant windows. If another window opens, return to the original tab.

During practice the key display lights up shortcut keys and clicks. It does not record keystrokes or display the ordinary letters typed in a document or filename. Toggle it in **Shortcuts**. Press Escape to leave Search, or use ↓ to select a search result. A New folder command received while searching applies to the current folder. In a skill Byte checks the destination and name. For free desktop practice, open **Practice PC**, right-click the desktop and choose **New folder**.

Right-click inside the practice desktop to try menus in Explorer, Word, Edge, the taskbar and Open or Save As. Shift+F10 also opens a menu. Escape closes the menu first. In Word, select text before choosing an editing command. Context-menu paste uses text copied inside the simulator.

## Practice PC

Practice PC gives each browser profile a separate desktop. Try creating a text document, editing it in the simulated Notepad, checking Properties and recovering it from the Recycle Bin. There is an optional file detective challenge. **Reset lab** affects only this desktop. Avoid entering personal information. **Back to Home** returns to the dashboard.

## File Explorer practice

The technique on the lesson card is a suggestion. Use the toolbar, a context menu, drag and drop, Ctrl-drag to copy, or the keyboard. Click the blank part of the path bar to enter a path such as `Documents\Year 7`, use the search field, or right-click a file for its context menu. The + button opens another simulated tab. Cut or copy before switching tabs, or right-click a destination folder to paste into it.

## Tests

With the development server running, use `node tests/excel-studio.cjs` to check the Excel simulation. Run `node tests/preview.cjs ../../ByteQuest-Phase-2F-Teacher-Preview.html` to check the isolated teacher copy.

Run `node tests/unlocks.cjs` to check skill order across all three pathways, card reveals, sound, reduced motion and replays. Run `node tests/certificates.cjs` to exercise all three locked and earned certificate levels, live previews, PDF downloads and name privacy. Set `STANDALONE=1` to test the offline copy. Isolated lesson tests use `tests/prerequisites.cjs` to start with the required skills complete.

Run `node tests/multitask.cjs` for introductory Windows tasks, five practice drills and six specialist extras, `node tests/workspace-recovery.cjs` for mistakes, alternative layouts, document repair and shortcut assessment, and `node tests/workspace-checks.cjs` for alternate tasks, demonstrations and resume. Run `node tests/password.cjs` to exercise the temporary inputs, rule feedback, demonstration, quick checks and optional game link. Run `node tests/pathways.cjs` for qualifications, PDF downloads and the three project challenges. Set `SMALL=1` for the 1024 × 640 laptop walkthrough. Use `node tests/classroom.cjs` to test incorrect answers, alternate formulas, file attachments, direct Wi-Fi recovery and coaching. Use `node tests/coaching.cjs` for demonstrations and the responsive dashboard. Run `node tests/drive-studio.cjs` for OneDrive and Downloads, `node tests/word-studio.cjs` for the nine core and six optional Word skills, and `node tests/outlook-web.cjs` for the simulated Outlook workflow.

Install Playwright using `npm install --no-save playwright`, then `npx playwright install chromium`. Alternatively set `CHROMIUM` to a local Chromium executable. Use `URL` to specify a different server address.

With the development server running, use `node tests/practice.cjs` to check browser saves, reset, settings, blocked storage and stale tabs. Use `node tests/journey.cjs` to check old bookmarks, saved rewards and the persistent Practice PC. Run `node tests/fullscreen.cjs` for the warm-up and managed browser restrictions.

Run `node tests/controls.cjs` and `node tests/alternatives.cjs` for mouse menus, on-screen keys and keyboard controls. Automated browser input checks what the page does when it receives a shortcut. Check reserved keys separately on managed school devices. Run `node tests/windows.cjs` for document identity, window switching, file dialogs, conflict resolution and upload checks. Check the interactive tour separately at 1024 × 640.

## Assets

Inter and Lucide licence files are under assets. The Windows wallpaper, app icons and system icons are Microsoft artwork sourced from [win11React public/img](https://github.com/blueedgetechno/win11React/tree/master/public/img) for the classroom simulation. Microsoft retains its rights in its imagery and marks. This independent prototype has no Microsoft affiliation. Review permissions or substitute your own artwork before wider distribution.
