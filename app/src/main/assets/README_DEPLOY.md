# Deploy MistakeLab V52

1. Export a full backup under Uploads & backup.
2. Extract the ZIP.
3. Copy the complete contents into your existing GitHub Pages repository folder, including index.html, css, js, assets and .nojekyll. Keep the existing .git folder.
4. Commit and push the files. Wait for GitHub Pages to finish deploying.
5. Open the site and check the V52.0 Scanned PDF Review label. Refresh if the previous version is cached.
6. If you use Supabase, sign in and wait for Synced before switching devices.

Your daily target defaults to 11 hours and can be changed from Study hours. Workload is an estimate of unfinished work. New topics use 150 minutes, each PNP test uses 60 minutes plus 60 minutes of analysis, and daily recall uses 30 minutes. Reviews use their planned durations. Logged study time is separate.

Select a day in the workload calendar for details and individual move suggestions. Moving one review leaves the remaining checkpoints on their existing dates. Changing D1 remains available in Spaced revision.

Retention is a planning indicator, not an examination result. It combines due-checkpoint completion with confidence-adjusted practice when both are available. Correct guessed, random and low-confidence answers count as half credit. Unrated correct answers count as full credit. Topic names must match after case and spacing normalization. Fewer than three practice questions are labelled limited evidence.

Weekly backlog counts are derived from current original dates and saved completion dates. Earlier rescheduling history cannot be reconstructed. Scheduled PNP test dates are reminders and are not automatically linked to completed uploads.

Optional local checks

    python3 verify.py
    node tests/revision.test.cjs
    node tests/execution.test.cjs
    node tests/dashboard.test.cjs
    node tests/dashboard-ui.test.cjs
    node tests/preparation.test.cjs
    node tests/preparation-ui.test.cjs
    node tests/subject-trends.test.cjs
    node tests/subject-chart-ui.test.cjs
    node tests/text-quiz.test.cjs
    node tests/text-quiz-ui.test.cjs
    node tests/question-count.test.cjs
    node tests/first-question-recovery.test.cjs
    node tests/paste-answer-key.test.cjs
    python3 -m http.server 5500


V52 preparation tools

- Open Study workspace → Preparation tools, or use the dashboard card.
- Open Revision activity from a checkpoint to see its recall steps, save notes, and optionally mark it complete. Copy the AI prompt into your preferred chat. No AI service is included in this static site.
- Test diagnosis appears after a test submission and when viewing an existing attempt with question-level rows.
- Corrective actions are tied to existing mistake-book items and can include a reminder date.
- The schedule audit accepts a UTF-8 CSV. Download the blank template and provide code, subject, topic and date (YYYY-MM-DD). Test and test date are optional. The audit compares the current plan without modifying it. Compare wording differences manually. It does not parse PDF schedules directly.
- Monthly review uses existing practice records and logged study hours. Historical backlog is not reconstructed.
- CSAT and current affairs entries are recorded separately from Study Hours. Add time in Study Hours if you want it counted against the daily target. Avoid logging the same time twice there.

In Subject-wise performance, select All subjects to compare subject-coloured lines. Use View chart data to read exact values. Percentages include skipped questions.


V52 text-to-quiz

1. Open Test library → Paste questions & solutions.
2. Set title, test type, paper, optional subject and expected question count.
3. Paste questions and solutions into separate boxes, or paste combined text into either box.
4. Choose Convert text to quiz.
5. Review the editable draft and correct any incomplete or conflicting answers. Verify every question against your source before saving.
6. Use Verify all & save quiz once the review is complete.

The text parser supports numbered English questions and A–D options. It cannot guarantee extraction accuracy and unusual layouts may need correction. The text input is processed in your browser. After saving, the structured quiz is stored in your normal workspace and will sync under the existing cloud settings when signed in.


V52 question count

- Leave Expected question count empty to use the stated count or infer it from numbered questions and answer keys.
- The review screen shows the count and where it came from. Compare it with the original paper. Missing fields or conflicting answers require correction.
- If the count cannot be inferred reliably, enter the count printed in the paper and retry.
- Pasted Markdown headings such as “Question 1” are supported in the text-to-quiz and manual recovery screens.
- PDF extraction requires the existing PDF and OCR libraries and internet access. Complex page layouts, OCR and image-based questions need manual checking.


V52 scanned answer-key review

- The importer tries additional OCR settings for scanned answer-key pages. Use page 2 when the answer key is on the second PDF page.
- Missing or conflicting answers remain incomplete. Check all detected questions and answers against the source before verifying.
- In the review screen, open Paste or correct an answer key. Enter numbered answers such as 1. D, one per line, and choose Apply pasted answers. Conflicting entries are cleared and all prior verification is reset.
- OCR results depend on scan quality, browser and available library versions. A structurally complete draft is not proof of accuracy.
