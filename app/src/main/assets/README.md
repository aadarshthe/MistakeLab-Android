V52 improves scanned answer-key OCR and first-question recovery after booklet cover notices. The review screen accepts a pasted answer key. OCR may still leave answers incomplete or misread, so verify all content against the original.

V51 improves PDF question-count detection using the stated count, numbered questions and answer keys. It also recognises pasted Markdown question headings. Review inferred counts and extracted content against the source.

V50 adds text-to-quiz in Test Library. Paste questions and answers together, or paste questions and solutions separately, then correct and verify the draft before saving. English A–D options and numbered questions are supported.

V49 shows a separate coloured line for each subject in Subject mastery over time. Use the subject dropdown for one line or All subjects to compare them. Chart data is available as text. Each percentage is correct answers divided by questions encountered, including skipped questions.

V48 adds checkpoint-specific revision activities, post-test diagnosis, corrective actions, a CSV schedule audit, monthly comparisons, and CSAT/current-affairs study logs. AI prompts are copied to an external chat. The audit compares the CSV without changing your plan.

V47 adds a next action, editable study-target budget, daily views, clickable workload calendar, confidence-adjusted retention, priority practice, weekly review and long-term checkpoints. The calendar moves a review only when you choose a suggestion. See README_DEPLOY.md for usage and limitations.

V46 replaces the timed-test confidence dropdown with one-tap buttons. Use keys 1–5 for Confident, Medium, Low, Guessed, Random, and 0 for Not rated. Ratings are saved per question.

V45 makes the sidebar MistakeLab logo and name return directly to the Prelims workspace dashboard. The current session remains active.

V44 makes the sidebar logo and MistakeLab name open the landing page. Return to workspace preserves your session. Check sync tests authenticated workspace reads and optionally uploads, downloads and removes a temporary private storage file. It does not test workspace writes or cross-device delivery.

V43 adds a grouped, expandable sidebar and a sticky workspace toolbar with section search and back/forward navigation. On small screens the menu opens a navigation drawer. Existing study features remain available.

# MistakeLab · UPSC CSE 2027

V42 adds a Backlog tracker sidebar and an Open backlog tracker button on the Revision dashboard. Filter overdue, partial and rescheduled checkpoints by subject, complete them, or move individual reviews. Change D1 in Spaced revision to recalculate a topic cycle.

V41 adds a top dashboard study-hours card with an 11-hour default goal, progress, achievement status and a seven-day target streak. Edit the target or log additional study time manually. Start Study sessions count when you save a recall rating. The earlier ten-hour schedule remains the planned workload. Avoid logging the same time twice.

V40 adds a study timer and checklist, backlog suggestions, daily completion ring, recall ratings, tomorrow’s preview, weekly retention graph and quick revision. Hard and Forgot ratings schedule an extra recall for the next day within the plan cutoff. Original dates remain in place.

V39 places Daily planner and Today’s revision workload below Daily reflection and above Subject mastery heatmap on the dashboard.

V38 adds a Daily planner with Today, Yesterday and Remaining topics, plus an Add my topics form. Enter one topic per line, select a first study date and generate D1, D3, D5, D7, D15 and D30 reviews. Optional D2 applies to the whole plan.

Open Daily planner in the sidebar. Today shows first studies and due reviews, Yesterday shows the previous day's first studies, and Remaining topics includes all unfinished first studies. Complete D1 or a review directly from the planner. Dates use India time. The dashboard links to the planner.

## Start the tracker

1. Open **Spaced revision** in the sidebar.
2. Choose the integrated master schedule for the supplied December 22 restart. The earlier V35 plan remains available.
3. Select **Start selected plan**. Nothing is marked complete automatically.
4. Use **Today** to open the current date in India. Your plan day advances automatically.
5. Tick a session when you finish it. Untick it to correct a mistake.
6. Open **Tracker** for all topic dates and subject consolidation. Filter by subject.
7. To set a different start, choose **Add subject or topic**, select a subject, choose the full remaining subject or one topic, then choose **Start today** or a date.

The existing Revision queue tracks mistakes. The new Spaced revision tab tracks your syllabus study plan.

## How the dates work

D1 is the selected study date. Each later label is counted from that date, inclusively.

| Checkpoint | Example with D1 on 21 December 2026 | Activity | Suggested time |
| --- | --- | --- | --- |
| D1 | 21 Dec | Study and test | Share of daily budget |
| D2, optional | 22 Dec | Quick recall | 5 minutes |
| D3 | 23 Dec | Closed-book recall | 15 minutes |
| D5 | 25 Dec | Facts and concepts | 10 minutes |
| D7 | 27 Dec | Incorrect MCQs and PYQs | 15 minutes |
| D15 | 4 Jan 2027 | Notes and weak areas | 20 minutes |
| D30 | 19 Jan 2027 | Retention test | 20 minutes |

Your source sheet uses D1, D3, D5, D7, D15 and D30. D2 is an optional addition.

D45, D60 and D90 are subject consolidation sessions, scheduled 15, 30 and 60 days after that subject's last planned D30. Their budgets are 75, 75 and 105 minutes. These dates reflect the plan and do not assert that earlier study is finished. Dates on or after the configured Prelims target of 23 May 2027 are omitted. This is the user's planning target.

## Ten hours and two subjects

Each active day has a 600-minute budget. Short reviews are allocated first, with 30 minutes for current affairs and daily recall when capacity allows. The two main blocks share the remaining time. Short reviews can cover other previously studied subjects.

On the first day, the default plan gives Economy and Polity 4 hours 45 minutes each, followed by 30 minutes of current affairs and recall. As reviews accumulate, the two main blocks shorten. Displayed hours are planned allocations, not a running timer or measured study hours. Allow breaks and meals outside this study budget.

When the timetable has fewer than two new topics, a practice block fills the gap. Use **Change** to choose a different subject. Sundays include practice and analysis. The five grand tests are scheduled on 4, 11, 18 and 25 April and 2 May. Their blocks cover GS I, CSAT and analysis. The reserve week runs from 1–7 March.

If moved reviews exceed ten hours, the day displays an overload warning so you can adjust the plan.

## If you forget or fall behind

- Start with a two-minute explanation from memory before opening notes.
- Use **Retry tomorrow** for a due or overdue review. Only that checkpoint moves, and its original date remains visible.
- Use **Change D1** if the initial study never happened. This recalculates the topic dates and clears that topic's completion history.
- Use the **Catch up** list each morning. Missed topic checkpoints remain visible until completed or moved.
- Keep a weekly buffer. If recall takes longer than planned, reduce new material before increasing the total hours.
- Practise CSAT consistently. On days with two GS subjects, change a spare block on another day to CSAT.
- Give wrong answers and lucky guesses priority in Smart practice and the Mistake book.

The dashboard shows today's completion and overdue work. This release does not send background notifications while the website is closed.

## Reset and delete

- **Reset** on a topic clears its checks and retries while retaining its dates.
- **Delete** on a topic removes that topic and adjusts subject consolidation dates.
- **Settings → Reset progress** clears tracker checks and retries.
- **Settings → Delete plan** removes this tracker plan. It preserves the existing test library and analytics.
- The original whole-workspace reset also removes the new plan.

Confirmation prompts guard these actions. Export a backup before making a large change.

## UPSC study prompts

The Study prompts panel provides fourteen local templates, adapted from the supplied medical prompts.

Feynman explanation, Anki CSV, Socratic questioning, Prelims MCQs, Mains answer marking, study guide, chat-to-notes, pre-reading map, diagram decoder, flowchart, report summary, slides, policy briefing deck and daily case challenge are included.

Enter a topic and optional notes, select the method and choose **Copy prompt**. Paste it into your preferred AI chat. Attach any relevant image or source document there. This release generates prompts locally and requires no new AI API key. It does not generate or grade AI answers inside MistakeLab. Prompt drafts stay in the current tab and are excluded from backups and cloud sync.

Try answering first, verify facts against official sources and standard books, and avoid putting private information into prompts. Generated MCQs should be treated as practice questions unless independently verified as actual PYQs.

## Schedule sources and choices

The supplied documents were compared before implementation.

| Source | Used for |
| --- | --- |
| Spaced_Revision_.pdf | 108 topic study dates, D1–D30 cycle, weekly tests and reserve week |
| Subject-Wise spaced.pdf | Review activities, durations and D45/D60/D90 consolidation |
| PNP-2027-Batch-1-Detailed-Schedule (1).pdf | Batch test numbers and fixed test dates displayed for reference |

The documents differ. For example, revision-sheet E13 starts on 21 December, while batch Test 31 is on 22 December. The revision sheet puts Modern History before Environment, while the batch schedule reverses them. Economy E17 covers agriculture in the revision sheet, whereas batch Test 35 covers industry. The app retains the revision-sheet topic labels and shows the associated batch position as a reference. Check the original PDFs for full test syllabi. Changing a study start does not change the batch test date.

The default catch-up block schedules the 30 earlier topics from 21 December without assuming past completion. It starts with Polity P1–P18 and then Economy E1–E12, using free non-Sunday slots. This catch-up arrangement is a suggested personal plan.

The video references were reviewed through their transcripts. They describe daily practice, scenario-based decisions and review of incorrect answers. Those ideas informed the daily challenge and links to existing Smart practice.

- [Bedside Doc walkthrough](https://www.youtube.com/watch?v=MBSamlgr3nI)
- [App demonstration, including the linked 15:52 section](https://www.youtube.com/watch?v=uYxzVxmV0qc&t=952s)

## Save and sync

The plan is stored inside the existing workspace as `plan35`. Guest data uses the same browser IndexedDB as the original app. Signed-in workspaces use the existing Supabase payload and sync controls. No schema migration is required for this added field. The original full backup includes the plan, and restoring that backup includes it too.

Guest and signed-in workspaces are separate. Local data also belongs to the site origin. Keep the same published GitHub Pages address when updating. Wait for **Synced** before switching devices.

## Local use and deployment

See README_DEPLOY.md for the update steps. The ZIP includes separate HTML, CSS, JavaScript and image files. No build process is required. Python is optional for a local server and verification, and Node.js is optional for the automated checks.

```bash
python3 -m http.server 5500
```

Open http://localhost:5500/ in your browser.

```bash
python3 verify.py
node tests/revision.test.cjs
```

PDF extraction and Supabase continue to use the original external libraries and internet connection. The new tracker adds no browser dependencies.

## Verification

Date calculations, all default daily budgets, exam cutoff, retries, deletion, serialization and syntax checks passed. Simulated DOM interaction checks covered setup, ticks, filters, all fourteen prompts, custom topics, date changes, reset and delete. The full app was loaded in a simulated DOM with IndexedDB, and the existing tabs and stored checkmarks were checked.

Visual rendering in a real browser and live Supabase synchronization were not verified in this environment. No deployment to GitHub was performed.

Made by **ADARSH TRIPATHI** with love.

## V36 revision dashboard

Open **Revision dashboard** from the sidebar. Existing V35 users can choose **Use master schedule**. The confirmation explains which changed dates lose their checks. Unchanged checkpoints and test results are retained.

The supplied master text schedules 108 topics. Polity starts on 22 December, with one new topic daily through P18. Economy E1–E12 restarts in pairs on 22–27 December. E13 retains 21 December. Some days contain four new topics across two subjects. The original batch test dates remain visible.

The daily view shows priority, completion status, upcoming workload and backlog. Workload heatmap estimates use 150 minutes per new topic, 60 minutes per scheduled PNP test, 30 minutes of daily recall and the scheduled review durations. Green means up to 7 hours, amber up to 10 hours, and red above 10 hours. These estimates can exceed the planned ten-hour allocation.

Use Performance to record attempts, correct answers, guesses, random answers, correct guesses, PYQs and weak areas. Existing timed test results also contribute to topic accuracy. Avoid entering the same test twice. Mastery thresholds are Strong ≥85%, Good ≥70%, Needs revision ≥50%, and Weak below 50%. Fewer than three answers are marked provisional. Accuracy includes correct guesses, which are displayed separately.

Use Mistake types to classify conceptual, factual and analytical mistakes and schedule D7/D15 reminders. Sunday review includes weekly completion, accuracy, test analysis and carry-forward topics. Final 30 days covers 23 April through 22 May.

The existing browser storage, backup and Supabase workspace payload include these records. Live Supabase sync and real-browser appearance require verification on your deployment. No new SQL migration is needed for the additional workspace fields.

Run `python3 verify.py`, `node tests/revision.test.cjs` and `node tests/execution.test.cjs` for local checks.
