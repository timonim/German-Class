# Wortbahn

A static German speaking course from A1 to A2. **[docs/ROADMAP.md](docs/ROADMAP.md) has the decisions, the plan and how to continue.** Open `index.html` to use the course. Your lesson progress is saved in the browser. The hosted version adds optional accounts that sync progress between devices: **[docs/HOSTING.md](docs/HOSTING.md)**.

## What's on the site

- **Search** opens from the top bar, Cmd/Ctrl+K or `/` outside text fields. Search lessons, words, grammar and stories offline. Arrow keys select a result and Enter opens it. German spellings such as `ae` for `ä` work too. See `assets/search.js`.
- **Today** (`#/start`) shows the daily plan, study week and exam countdown. Readiness defaults to A1 until all 24 A1 lessons are complete, then switches to A2. You can view either level. A2 uses the 40 automatically scored reading and listening questions, plus lesson progress, vocabulary and grammar.
- **Find your stop** on Lessons and on Today before six lessons are complete. The eight questions in `assets/placement.js` recommend the earliest missed milestone or stop 42 after a perfect run. Only **Start here** marks earlier stops complete.
- **Daily session** (`#/heute`) mixes up to twelve tasks. Missed tasks repeat at the end. Up to three reviews replace regular tasks based on missed gaps, articles, recall cards and lesson grammar questions. Backups include up to 30 course IDs and their weights under `sprechen-mistakes-v1`. See `assets/today.js`.
- **Lessons** (`#/stunden`): 48 lessons in twelve units, drawn as nine U-Bahn and three S-Bahn lines. Each lesson opens on an overview and shows one step per screen (`#/stunden/6/words`), see `assets/lesson-steps.js`.
- **Speak** (`#/sprechen`): role-play of every lesson dialogue, Echo (listen and repeat) and Antworte! (questions without a script). Learners can use browser speech recognition or check their own answers. In Role-play and Echo, **Record yourself** lets them compare up to 15 seconds of their voice with the model. This optional recording stays in memory for one turn and never goes to a speech service. Code: `assets/speak.js`, questions in `assets/speak-data.js`.
- **Everyday German** (`#/alltag`): the clock, numbers by ear, spelling and signs, plus role-plays sorted by situation. Code: `assets/everyday.js`. Old links under `#/test/uhrzeit` and `#/test/zahlen` lead here.
- **Stories** (`#/geschichten`): "Nächster Halt", twelve episodes that follow the course order. Text in `assets/stories-data.js`. Every key in `gloss` must appear in the episode text exactly as written.
- **Flashcards**, **Practice**, **Grammar**: `assets/practice.js`. The 400 words are the 200 in `assets/course-data.js` plus `assets/vocab-extra.js`. Don't repeat a word across the two.
- **Exam** (`#/test`): A1 mock exams and drills, a German keyboard trainer (`assets/keyboard.js`) and one A2 practice set (`assets/a2.js`, `assets/a2-data.js`).

The start page asks for a first name once (optional, `settings.name`) and uses it in the greeting and in the sign-off phrases of the writing trainer. The two people in the lessons are fictional: Tim and Noa Levi.

Settings holds the name, exam date, appearance, speech speed and backup. The Slow buttons in lessons, stories and Speak share the same setting. Changes apply from the next spoken line. The browser keeps a working copy under keys that start with `sprechen-`. When signed in, that copy syncs with the account. The backup file contains all of them. The course used to be called Sprechen!; those keys and the `sprechen` marker in backups keep the old name on purpose, so nobody loses progress.

Today offers a backup after seven study days. Downloading a backup or choosing **Later** postpones the reminder for 14 days. The export and snooze times are stored in `sprechen-settings-v1` as `lastBackup` and `backupSnoozed`.

## Keyboard shortcuts

| View | Keys |
|---|---|
| Flashcards | Space or Enter reveals the answer. 1–4 choose Again, Hard, Good or Easy. R plays the German audio. |
| Daily session | 1–4 select an available option. Enter continues after an answer. R replays available audio. |
| Lesson | Alt+Left or `[` opens the previous lesson. Alt+Right or `]` opens the next. |

These shortcuts pause in text fields, selectors, editable content and open dialogs. Space and Enter still activate focused buttons.

## Design

The look comes from the Berlin U-Bahn. **[design.html](design.html) is the design system**: it explains the rules and shows every colour, sign, wall, train and control live, using the site's own code. In short:

- Units are lines U1 to U9, then S1 to S3, in the real line colours (`LINES` in `assets/ui.js`). `UI.skin(unit)` sets `--lc` (badges, strips, routes), `--on-lc` (text on it) and `--glaze` (a darker version that is safe behind white text).
- **Stations, trains and mosaics are 3D renders**, made by the scripts in [tools/render](tools/render/README.md) and stored in `assets/scenes/`. Lines U1 to U4 use the 1920s hall, U5 to U9 the 1970s station, S1 to S3 the viaduct. Each lesson has its own tile colour (`GLAZES` in `assets/ui.js`) and its own mosaic, rendered from a drawing in `tools/render/mosaics.js`. A new lesson needs a new one; without it the wall stays plain.
- `assets/calm.css` holds the plain pages: rows, the start panel, options behind one button. The full station and train belong only on Today, at the top of a lesson and after finishing something.
- `UI.wall()` paints the station and hangs the mosaic. `UI.sign()` and `UI.train()` add the hanging sign and the train. The train is scenery: never show it head-on, and never put a task in it.
- Corners come in three sizes: `--r-s` for badges, `--r-control` for everything you press or type in, `--r-panel` for cards and displays. Don't write a radius in pixels.
- Nothing moves when an answer appears. Give late text its space from the start with `.hold` and `.ghost`, and use `UI.moveTile()` and `UI.reserve()` for word tiles. Don't add the BVG logo or its seat pattern.
- Yellow means "this way on": the train, the exit strip, the main button.
- Tokens are at the top of `assets/theme.css`, which loads after the other shared styles. Use them so dark mode keeps working.

- Text sizes come from the `--text-*` scale. Body text is 18px, nothing is smaller than 14px, and lines stop at `--measure`.

Fonts are Fira Sans (400, 500, 600) and Fira Sans Condensed (600, 700), both SIL Open Font License, stored in `assets/fonts/`.

The icon is a carriage that is also a speech bubble (`assets/icon.svg`). The PNGs are made from it: 192 and 512 have the rounded corners, 180 (iPhone) fills the square, and `icon-maskable-512.png` draws it smaller so Android can crop it.

## Welcome page

`welcome.html` is the visitor's first ride (`assets/welcome.js`, `assets/welcome.css`, with the street and the platform in `assets/pages.css`). It starts on a Berlin street and scrolling goes down through the station. Three floors introduce the course (reading, lessons, practice), each with things from the station: an enamel street sign, letter tiles, and speech bubbles for the clay people, which can be heard. These are blank ceramic pictures (`tools/render/props.cjs`, prompts in `tools/render/prompts/props.txt`); the German on them is always live text. Keep floating app cards off these floors. Their lower walls are tiled; `tools/wall-masks.cjs` keeps the tiles behind the people and is run again when a floor picture changes. The train and the ride wait at the bottom. Three passengers speak German, the visitor answers aloud, and the arrival shows the conversation. Below it are the ways into the course and all 48 lessons, read from the course itself. The microphone is optional, and only the greeting uses it. The typed name stays on the page until the visitor follows a course link, and it is never sent to a speech service. Someone who opens the site for the first time, without a section link, is sent here; anyone with saved progress goes straight to Today.

`sw.js` keeps the site usable offline. It asks the network first, so a new version shows up on the next visit. It reads the file list from `index.html`, so a new script or stylesheet needs no change there. Files used only by the standalone pages are listed in `sw.js` itself. Install over HTTPS or localhost. The first visit also caches artwork loaded before the worker took control.

## Browser smoke test

With a static server running from the project root and Chromium installed for Playwright, run the following against its local URL.

```sh
PLAYWRIGHT_PATH=/absolute/path/to/playwright-core node tools/smoke.mjs http://127.0.0.1:8973/
```

This runs the beginner, placement and first-ride journeys on phone and desktop in both themes. It checks reloads, current and legacy backups, failed requests, console errors and horizontal overflow. It uses fresh browser contexts and blocks service workers to expose missing assets. Set `SMOKE_SHOTS` to a directory to save screenshots. No dependency is added to the course.

## Lessons and quizzes

The site uses classic scripts without a build step. `assets/lang-de.js` sets `window.LANG` for the app and the design page. In `index.html`, load `assets/course-data.js` before the lesson supplements. Once the plans, S-Bahn lessons and extras are available, `assets/course-state.js` appends the extra lessons and restores progress before the views run.

A lesson is a route of seven steps, with a tick for each one done: **warm-up** (three phrases from earlier lessons, said from memory), **words** (eight, plus the lesson's phrases), **scene** (listen first, then three questions with wrong answers taken from the same dialogue; the line with the answer appears afterwards; the text is hidden until asked for), **grammar** (rule, visual, and two "which one is right?" questions, each with one right sentence and two common mistakes), **game**, **speaking** and **writing** (a task with a model text; the learner's text is saved in the browser). A short note about life in Germany follows. The page is in `index.html`, the steps in `assets/lesson-steps.js`.

The texts for these steps are in `assets/lesson-extra.js`, one entry per lesson in course order; the comment at the top explains each field. Scene questions are in English up to lesson 14 and in German after that.

Lessons 37 to 48 (lines S1 to S3) are in `assets/lessons-s-bahn.js`, with everything about a lesson in one place. **Add new lessons there**, four at a time, at the end: then saved progress needs no migration. Also add a mosaic (`tools/render/mosaics.js`, then render it), a line colour (`LINES` in `assets/ui.js`), a unit name in `assets/lang-de.js`, and the stops in `welcome.js`.

The game in `assets/lesson-play.js` needs no data of its own: it uses the lesson's phrases, words, dialogue, gaps and quiz items for listening, meaning, sentence tiles, gaps, articles, dictation, the next dialogue line and a memory game. Every answer is explained, and missed rounds come back once.

Lessons 1 to 36, their grammar and pronunciation notes, the revision material and the sentence builder examples are in `assets/course-data.js`. Put asterisks around German words inside an English explanation (`Place *gern* after the verb`), so they stand out and are marked as German. The visual examples and speaking tasks are in `assets/lesson-plans.js`, in the same order as the course. Highlight the part of a German example being taught by surrounding it with vertical bars. When you add or move a lesson, keep the plans and grammar topics aligned with it. Lesson order also matters for existing saved progress. The course has 48 lessons: lessons 21–24 (level "A1 · Prüfung") bridge the course to the A1 exam. When they were inserted after lesson 20, older saves were migrated: lesson indexes from 20 on shift by 4 in `assets/course-state.js`, and lesson-gap and unit-quiz scores move along in `practice.js`. If you insert lessons again, add a similar migration.

Each unit quiz covers four lessons. It starts with four contextual multiple-choice questions, then moves to building sentences with word tiles (one or two are left over) and typing single words into gaps. Edit `assets/unit-quiz-data.js` alongside the lessons it covers. Previous unit scores stay visible alongside scores for the current quizzes.

Lesson gap practice uses the sentences in `assets/lesson-gaps.js`, in course order. Each item pairs a complete German sentence with a bracketed missing word and an English cue.

The Exam page prepares for the Goethe-Zertifikat A1: Start Deutsch 1. Its structure and scoring follow the official test description and Übungssatz 01 (2024 edition):

- **A1 mock exam** (`#/test/pruefung`): three complete original exams. Each has Hören (3 parts, 15 items, played once or twice as in the exam), Lesen (3 parts, 15 items, 25-minute timer), Schreiben (a 5-gap form and a short message, 20-minute timer) and a guided Sprechen simulation. Schreiben Teil 2 and Sprechen are self-scored with the official rubric. Each module's 15 raw points scale to 25, and the result shows points out of 100, a grade and every mistake with its transcript. An unfinished exam is saved, so you can resume it.
- **Exam mix** (`#/test/mix/a1`, `#/test/mix/a2`): nine A1 or eight A2 tasks from all four parts, one per screen, explained at once and without a clock. Its own tasks are in `assets/exam-mix-a1.js` and `assets/exam-mix-a2.js`; tasks from the mock exams only follow when those run out. The text shown longest ago comes first, and task types and their order change from mix to mix. Code: `assets/exam-mix.js`.
- **Mini exam** (`#/test/mini`): the same idea on one page with a 15-minute clock, made for class.
- **Train single parts** (`#/test/training`): one Teil at a time with instant feedback, mixing items from all three exams.
- **Speaking** and **writing** practice, and an **exam guide** (`#/test/a1`) covering the format, scoring and common mistakes.

Exam content is in `assets/exam-data.js` and the logic in `assets/exam.js`. Write any new material yourself rather than copying it from real exam papers. Keep every set the same size as the real exam: 6/4/5 Hören items, 2 texts with 5 statements plus 5 and 5 Lesen items, and a form with 5 gaps.
