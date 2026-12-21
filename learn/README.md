# ByteQuest · Year 7 digital skills

For a single-file version, download [Ctrl-Academy.html](./Ctrl-Academy.html) and open the saved file in your browser. Run `python3 build.py` after changing the sources to regenerate it.

A self-paced Windows 11 learning simulator for a desktop browser with a keyboard and mouse. Open [ByteQuest](https://kkieren999.github.io/Ctrl-Academy/) to start on the dashboard. For development, run `python3 -m http.server 3000` and visit http://localhost:3000.

## ByteQuest

![ByteQuest home with Start learning, the optional skills check and Practice PC](docs/digital-playground.png)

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

## Start a self-paced week

1. On **Quest Hub**, choose **Skill Scan · 5-minute skills check** or **Start learning**. The optional diagnostic includes the first six Essentials skills. It has no timer. **Practise later** keeps the finished steps of the current skill. Students can continue it from Skills. Both starting routes offer the same optional full-screen warm-up. The Windows check gives credit for the File Explorer tasks. Students continue with tabs and multitasking. The other five checks give credit for the whole skill.
2. On **Missions**, complete the numbered cards in order. Future cards show a lock and the skill to complete first. Completed skills stay open for practice. The optional skills check can give credit for later cards, so the next card is the first unfinished one. **Hint** points to the next action. **Show me** demonstrates it on a copy, leaving the student's work in place. At the end, only tasks where the student used help come back for a quick check. Each check gives a different example of the same action, with the required files or data already in place. Using help again moves that task to the end of the remaining checks and alternates between two examples. Reloading or resuming keeps the current target and the student’s work. Closing the page saves the queue in this browser.
3. A first independent pass shows the completed mission, earned rewards and the next available mission on Home. Choose **Start next mission** to go straight in, or select **Missions** to see the new card unlock. The reveal respects sound and motion settings. Each pathway ends with a certificate level, unlocked by independent completion. Enter your name to update the live A4 preview, then download or print it. All three certificates remain available in **ByteQuest menu → Achievements**.
4. Return to **Home** to resume a saved task or quick check. The progress bar opens the current pathway. **Sandbox** is the separate Practice PC.
5. On **Achievements**, review the skills passport, rewards and certificates. Completing a skill with help earns 25 practice XP once. Demonstrating every task independently, including any quick checks, earns 100 XP once. Printed and downloaded certificates include the qualification, earned date, entered name and the skills the student passed. Names stay in the preview only, never in the browser progress record. A student can download another copy later by entering the name again.

| Pathway | What students do | Suggested pace |
| --- | --- | --- |
| Digital Essentials | Connect to Wi-Fi, adjust volume, arrange windows, manage tabs, research in Edge, save notes in Word, select files, organise folders, check OneDrive, locate downloads, submit a report, recover work, protect an account and practise making a secure password | Roughly 40–55 minutes across one to three days |
| Digital Proficiency | Recover, pin and group tabs, compare sources, paste plain text, edit Word documents, use formulas and charts, present findings, reference sources, email and share safely, troubleshoot and complete an integrated challenge | Roughly 85–115 minutes including Essentials, across one week |
| Digital Mastery | Four optional challenges in file organisation, spreadsheet accuracy, safe research and multitasking, plus a link to The Password Game | Extra time for fast finishers |

Essentials has ten skills and Proficiency has nine. Each ends with a practical challenge followed by a certificate level. Digital Proficiency opens after Essentials. Mastery is optional and earns a badge and a personalised certificate. Time estimates need classroom testing. Browser-only progress and certificates are intended for formative practice. For assessed work, observe the student completing an unfamiliar example on their own.

The Windows environment and school software are simulations. The spreadsheet, presentation, email, OneDrive, Wi-Fi and research activities offer the controls needed for those tasks. They do not connect to real apps or accounts. Use the supplied practice data. The school portal is generic.

## Starting on a shared PC

Choose **ByteQuest menu → Computer Basics** for optional two-minute practice with the mouse, files and windows. Finish to earn the **Computer Ready** badge in Achievements. The menu then offers **Replay Computer Basics**. Both dashboard routes use the same 19 core skills. The four optional challenges are separate. Progress belongs to this browser profile, so different students should use separate browser profiles. Reset progress in Settings only when the next student can start fresh.

## What counts as independent work

- Byte gives feedback on an error, such as moving a file when the task asks for a copy. Only a requested **Hint** or **Show me** adds a quick check. A second mistake can highlight the relevant control.
- Completed practice files stay on the simulated computer for later activities. Challenges and quick checks can supply their own examples. The OneDrive status, Wi-Fi connection, email and submission receipt are all simulated.
- Office drafts appear in Documents on Save. Open the current project from Explorer to return to editing. Look for **Clubs.xlsx** during practice, **Challenge Clubs.xlsx** in Proficiency and **Corrected Clubs.xlsx** in Data detective. Selecting a calculated cell shows its result and the formula bar. F2 or double-click edits the formula.
- In Word, students write two lines and make just the heading bold. In Excel, they can use the formula bar, AutoSum, absolute cell references or additions in a different order. They select labels and values before inserting a chart.
- For the Proficiency challenge students save a workbook, insert its chart into a presentation, check both slides, save the deck and attach it to an Outlook draft. The finding must identify the winner and vote count. Entering a club and its vote count in the sentence builder updates the slide immediately. **From Beginning** starts at slide 1. **From Current Slide** starts at the selected slide. Outlook accepts a short request about the work or a message explaining the attachment. **Build message** lets students assemble a greeting, work type and request. The checks cover structure, recipient, subject and the attached file. They can miss valid wording or accept an awkward message. Read the message with the student to assess the quality of their writing.
- Mastery lets students choose the order of their archive folders and sorting, correct a survey error and explain the change in the winning club, and check Glitch’s claim against a source. Productivity power user remains a separate optional challenge.

## Windows and multitasking

- **Digital Essentials → Windows & multitasking** starts with an interactive desktop guide. Students open a library page, move a tab out and back, snap Edge beside Word, adjust the divider, copy a fact, save the document and close both windows. Byte can restore accidentally closed tabs.
- **Digital Proficiency → Efficient workflows** includes switching apps, recovering tabs, returning to a pinned page, grouping tabs by subject and comparing articles to answer a question. Students paste a visibly formatted fact into Word as plain text. Right-click a group label to change its name or colour. The Word lesson keeps an assignment brief alongside the document on laptop-sized displays.
- **Digital Mastery → Productivity power user** includes Task view, virtual desktops, two simulated displays, three- and four-window layouts, two tab groups, clipboard history, a keyboard round and an assignment challenge.
- During a multitasking activity, the simulator keeps the open tabs, window positions and documents between related tasks. It saves a practice clipboard and the current workspace in this browser. New scenarios and quick checks set up their own examples. In Task view, use the pencil to rename a desktop or drag a window preview onto a different desktop.
- **Practice PC** includes the same window and tab controls. Open a new Edge tab to find the simulated library. Drag a tab along its row to move it or down to make a second window. Hover over maximise for Snap Layouts or drag a title bar to an edge or corner. Drag the divider to resize both halves.
- Use **On-screen keys** in a task or **Shortcuts** at the top for combinations reserved by the operating system or browser. Physical shortcuts work when the page receives them. The simulation cannot intercept every shortcut, even in full screen. It supports two Edge windows, up to six virtual desktops and a practice clipboard. The display exercise divides one browser area into two monitors.
- In the multitasking exercises, choose the keys in the simulated keyboard. Modifier keys stay selected until you click them again or finish the shortcut. Hint reveals the combination and adds a quick check. Wrong combinations stay inside the simulator.
- **Reset this task** restores just this exercise. Using **Hint** or **Show me** adds only the assisted task to the end, with a new example. Earlier passes and awards are kept. On an older completed Windows or workflows card, **Try new tasks** goes straight to the new exercises.

## Password practice

In **Missions → Digital Essentials → Create a secure password**, students work on a fictional account in a simulated Edge window. Use made-up examples only. ByteQuest never asks for a current password or changes an account. **Show me** types an invented example on a separate screen. If students use help, their quick check changes the student and adds a practice word. The extra word is only for that exercise. Previously earned qualifications are preserved.

The simulation uses [Kelvin Grove State College’s student IT guidance](https://kelvingrovesc.eq.edu.au/facilities/computers-and-technology/emails-software-and-it-information-for-students) for the 8-character minimum, three out of four character types and the last 13 passwords, plus [the school FAQ](https://kelvingrovesc.eq.edu.au/facilities/computers-and-technology/frequently-asked-questions) for common strings to avoid. Encourage 14 or more characters and all four types. The practice checker looks for three consecutive characters from a fictional name or username, a birth year or a day and month. The activity also flags repeated patterns and common letter and number sequences as practice safeguards. The school’s live system may apply different checks. The history rule is explained only.

Only progress is recorded. The app keeps entries in the two temporary inputs, blocks clipboard transfers and clears them on completion, close, restart or leaving the activity. It never stores or sends password text. The normal progress save does not include those entries.

Double-click **Password Forge** on the **Practice PC** desktop (or select it and press Enter) to open **The Ultimate Year 7 Password Challenge**, an original local puzzle in simulated Edge. The focused, single-column design reveals rule cards as the student types, with four stages and thirty cumulative challenges. The next rule unlocks only when all previous rules pass. Broken rules move above completed rules and show a repair warning; completed rules remain available for review. Original picture puzzles, generated audio, colour formatting, mini-games and a 60-second final challenge work without a third-party iframe. Creative word challenges use local answer banks, with clues for accepted examples. Your invented password is never saved or sent; closing the tab, resetting the lab or returning home clears it. The third-party neal.fun link in Skills remains separate. This puzzle does not affect progress, XP or certificates.

## Saving work in class

- Each browser profile has **one shared practice save**. Return to the same site in the same browser profile on the same device. Use individual school browser profiles on shared devices. Clearing site data, closing a private window or signing out of a temporary school profile can remove progress.
- Diagnostics, module checkpoints, simulated files, Open lab work, XP, rewards and preferences save automatically to `localStorage` under `ctrlAcademyWeek`. The app reuses existing Guest practice saves. No account, class code, external service or teacher approval is required. There is no live teacher dashboard or cross-device sync. Previous encrypted accounts and remote records are separate and are neither imported nor erased.
- **Progress saved** confirms a local save. If browser storage is blocked or full, the app warns you. Use one tab. File storage for a downloaded HTML copy varies by browser and is separate from the hosted site.
- Use the **Settings** gear for sound, read-aloud, hints, demonstration speed, contrast, text size, shortcut display, motion and an optional made-up nickname and avatar. Use practice information only. The certificate name stays on screen and is excluded from the practice save.
- **Settings → Reset progress → Reset progress** clears both qualifications, badges, module progress, the diagnostic, warm-up, Open lab files, rewards, nickname and avatar for this browser profile. Sound and learning preferences remain. **Cancel** or **Esc** leaves progress intact. Restart level and Reset lab are separate controls.
- For previous administrators, the app no longer uses the old GitHub sync service. If you connected a token specifically for that service and have finished with it, you can revoke it in GitHub settings. The old service and private repository are managed separately.

## Full screen and shortcuts

Byte guides students into full screen, out using **Esc** or the inward arrows, then back into full screen. Completing the warm-up earns 50 XP and 10 coins once, including on a model screen when the device blocks full screen. Choose **Practise full screen** in Computer Basics to repeat it.

On later visits the simulator requests full screen when a student first opens a skill or Practice PC. Press **Esc** or use **Exit full screen** in the header to leave it. The app stays windowed for the rest of that page visit unless the student uses the header button again. If school policy blocks full screen, practice continues in the current window.

The virtual desktop uses simulated school files and submissions. The simulator cannot browse your real folders. Chrome and Edge can open a private window for Ctrl+Shift+N before a page gets a key event. Full screen does not guarantee interception. Teach New → Folder in the simulator. Word for Windows uses F12 for Save As and Ctrl+Shift+S for Apply Styles. F12 can open developer tools. Ctrl+T can open a real browser tab. Use the **+** button for a practice tab. For safe keyboard practice, open **Shortcuts**, choose a command for the current window, then click the highlighted keys. New folder, New tab, Save As, Save, Open, Print, Search and Downloads are available in the relevant windows. If another window opens, return to the original tab.

During practice the key display lights up shortcut keys and clicks. It does not record keystrokes or display the ordinary letters typed in a document or filename. Toggle it in **Shortcuts**. Press Escape to leave Search, or use ↓ to select a search result. A New folder command received while searching applies to the current folder. In a skill Byte checks the destination and name. For free desktop practice, open **Practice PC**, right-click the desktop and choose **New folder**.

Right-click inside the practice desktop to try menus in Explorer, Word, Edge, the taskbar and Open or Save As. Shift+F10 also opens a menu. Escape closes the menu first. In Word, select text before choosing an editing command. Context-menu paste uses text copied inside the simulator.

## Practice PC

Practice PC gives each browser profile a separate desktop. Try creating a text document, editing it in the simulated Notepad, checking Properties and recovering it from the Recycle Bin. There is an optional file detective challenge. **Reset lab** affects only this desktop. Avoid entering personal information. **Back to Home** returns to the dashboard.

## File Explorer practice

The technique on the lesson card is a suggestion. Use the toolbar, a context menu, drag and drop, Ctrl-drag to copy, or the keyboard. Click the blank part of the path bar to enter a path such as `Documents\Year 7`, use the search field, or right-click a file for its context menu. The + button opens another simulated tab. Cut or copy before switching tabs, or right-click a destination folder to paste into it.

## Tests

Run `node tests/unlocks.cjs` to check skill order across all three pathways, card reveals, sound, reduced motion and replays. Run `node tests/certificates.cjs` to exercise all three locked and earned certificate levels, live previews, PDF downloads and name privacy; set `STANDALONE=1` to test the offline copy. Isolated lesson tests use `tests/prerequisites.cjs` to start with the required skills complete.

Run `node tests/multitask.cjs` for all three multitasking sections, `node tests/workspace-recovery.cjs` for mistakes, alternative layouts, document repair and shortcut assessment, and `node tests/workspace-checks.cjs` for alternate tasks, demonstrations and resume. Run `node tests/password.cjs` to exercise the temporary inputs, rule feedback, demonstration, quick checks and optional game link. Run `node tests/pathways.cjs` for qualifications, PDF downloads and the three project challenges. Set `SMALL=1` for the 1024 × 640 laptop walkthrough. Use `node tests/classroom.cjs` to test incorrect answers, alternate formulas, file attachments, direct Wi-Fi recovery and coaching. Use `node tests/coaching.cjs` for diagnostic skips, demonstrations and the responsive dashboard. Run `node tests/rechecks.cjs` to verify the practice queue, a repeat PDF export and resuming a hand-in. Use `node tests/examples.cjs` to check changed folder names, file moves and spreadsheet ranges.

Install Playwright using `npm install --no-save playwright`, then `npx playwright install chromium`. Alternatively set `CHROMIUM` to a local Chromium executable. Use `URL` to specify a different server address.

With the development server running, use `node tests/practice.cjs` to check browser saves, reset, settings, blocked storage and stale tabs. Use `node tests/journey.cjs` to check old bookmarks, saved rewards and the persistent Practice PC. Run `node tests/fullscreen.cjs` for the warm-up and managed browser restrictions.

Run `node tests/controls.cjs` and `node tests/alternatives.cjs` for mouse menus, on-screen keys and keyboard controls. Automated browser input checks what the page does when it receives a shortcut. Check reserved keys separately on managed school devices. Run `node tests/windows.cjs` for document identity, window switching, file dialogs, conflict resolution and upload checks. Run `node tests/beginners.cjs` for the interactive tour and hand-in at 1024 × 640.

## Assets

Inter and Lucide licence files are under assets. The Windows wallpaper, app icons and system icons are Microsoft artwork sourced from [win11React public/img](https://github.com/blueedgetechno/win11React/tree/master/public/img) for the classroom simulation. Microsoft retains its rights in its imagery and marks. This independent prototype has no Microsoft affiliation. Review permissions or substitute your own artwork before wider distribution.
