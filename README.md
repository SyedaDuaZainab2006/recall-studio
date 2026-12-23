# Recall Studio — Active Recall Workspace

**Quick start:** Open the root `index.html` in a modern browser — no dependencies or installation required. The modular source and tests are included below.

An offline, responsive study system for managing lecture notes, flashcards, exam dates, spaced repetition and practice quizzes. It is a standalone browser application written with HTML, CSS and vanilla JavaScript; no services or package installation are needed.

## Run

- Open the standalone `index.html` file in a modern browser (Chrome, Edge or Firefox).
- For the separated source files in this repository, open `source.html`. You can also serve the folder locally: `python -m http.server 8000`, then visit `http://localhost:8000`.
- The app opens with illustrative computer science study data. Click **Start fresh** when you are ready to enter your own material.
- Each browser/profile and app URL has its own local storage. Export a JSON backup before switching device, browser, URL or clearing browsing data.

## Study workflow

1. Create a collection for a course or topic; optionally enter an exam date.
2. Add cards manually or paste/import plain-text or Markdown notes.
3. Extract cards from structured notes; edit, deselect or confirm candidates before adding them.
4. Review due cards, reveal the answer, then rate your recall. Unscheduled practice does not change review intervals.
5. Generate multiple-choice quizzes (requires at least two distinct answers) or self-graded written recall. Review missed cards after each quiz.
6. Monitor review counts, streak, quiz accuracy, scheduled due dates and collection progress. Export and restore backups in Settings.

### Supported note formats

```text
K-means: A centroid-based clustering algorithm.

Q: What does TTL prevent?
A: Packets circulating indefinitely.

# Dynamic programming
Solves overlapping subproblems and reuses previously computed results.
```

A `Term :: definition` format is also accepted. Use blank lines between concepts. Extraction is deterministic; the system uses only text supplied by the learner and requires a preview before creating cards. This is not a language model and does not extract knowledge from PDF/PPTX files.

## Technical design

- `core.js`: pure scheduling/date logic, card extraction, question generation, quiz results, progress metrics and backup validation; usable independently of browser UI.
- `app.js`: dashboard navigation, search, forms, review sessions and quiz workflows. User input is escaped before HTML rendering. Completed ratings and quizzes persist in browser localStorage.
- `style.css`: responsive application design, cards, charts, modal forms and mobile layout.
- `source.html`: application shell.
- `core.test.cjs`: 15 automated logic tests.
- `app.test.cjs`: simulated integration test using a minimal mock DOM, covering major workflows. It does not test browser layout, accessibility or native file dialogs.

The scheduler follows an SM-2-inspired approach: Again resets the learning interval and increases lapse count; Hard shortens growth and ease; Good extends the interval; Easy extends it further. Ease and intervals are bounded. New cards are initially due today, and Again permits one extra attempt per session. Scheduled sessions update review dates; practice sessions log ratings without changing the schedule. “Strengthened” means the card has achieved a review interval of at least 7 days and at least two consecutive successful reviews, not a guarantee of mastery. The quiz engine shuffles questions and draws distinct distractors from saved answers. Written answers are graded by the learner.

## Run tests

Use Node.js 18+:
```sh
node core.test.cjs
node app.test.cjs
```

## Privacy and limitations

No network calls, accounts, live notifications, automatic cloud backups, cloud sync or AI API are included. Study records are stored locally in the browser (not encrypted by this app), and backup files contain your full study content and history. A completed quiz is saved when all its questions are graded; an unfinished session is kept only while the page is open. Browser local storage can be disabled or cleared. Strongly recommend regular exports. All sample scores and records are illustrative. Full browser rendering/device testing remains to be completed before production deployment.

## Portfolio development ideas

Add a server-side database and authentication, cross-device sync, PDF text extraction, a separately validated language-model integration, and real-browser/accessibility tests. Clearly distinguish these future improvements from the current working version.
