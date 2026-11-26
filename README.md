# Sprechen!

A static German speaking course for Motia H. Open `index.html` to use the course. Your lesson progress is saved in the browser.

Each lesson opens with a grammar explanation and a visual showing what changes in the German examples. A speaking task applies the lesson topic. After the grammar, **Üben & verstehen** offers a short game built from that lesson's material: listening, choosing the meaning, building sentences from tiles, filling gaps, picking the next dialogue line and a memory game. Every answer is explained, a wrong choice also explains what the chosen option means, and missed rounds come back once at the end. The code is in `assets/lesson-play.js`, and it needs no extra data: it reads the lesson's phrases and dialogue, `lesson-gaps.js` and `unit-quiz-data.js`. The phrase bank, pronunciation tips, model dialogue, and listening cards are available as optional support.

The course and grammar explanations are in `index.html`. The visual examples and speaking tasks are in `assets/lesson-plans.js`, in the same order as the course. Highlight the part of a German example being taught by surrounding it with vertical bars. When you add or move a lesson, keep the plans and grammar topics aligned with it. Lesson order also matters for existing saved progress. The course has 36 lessons: lessons 21–24 (level "A1 · Prüfung") bridge the course to the A1 exam. When they were inserted after lesson 20, older saves were migrated: lesson indexes from 20 on shift by 4 in `index.html`, and lesson-gap and unit-quiz scores move along in `practice.js`. If you insert lessons again, add a similar migration.

Each unit quiz covers four lessons. It starts with four contextual multiple-choice questions, then moves to building sentences with word tiles and typing single words into gaps. Edit `assets/unit-quiz-data.js` alongside the lessons it covers. Previous unit scores stay visible alongside scores for the current quizzes.

Lesson gap practice uses the sentences in `assets/lesson-gaps.js`, in course order. Each item pairs a complete German sentence with a bracketed missing word and an English cue.

The Test page prepares for the Goethe-Zertifikat A1: Start Deutsch 1. Its structure and scoring follow the official test description and Übungssatz 01 (2024 edition):

- **A1 mock exam** (`#/test/pruefung`): two complete original exams. Each has Hören (3 parts, 15 items, played once or twice as in the exam), Lesen (3 parts, 15 items, 25-minute timer), Schreiben (a 5-gap form and a short message, 20-minute timer) and a guided Sprechen simulation. Schreiben Teil 2 and Sprechen are self-scored with the official rubric. Each module's 15 raw points scale to 25, and the result shows points out of 100, a grade and every mistake with its transcript. An unfinished exam is saved, so you can resume it.
- **Train single parts** (`#/test/training`): one Teil at a time with instant feedback, mixing items from both exams.
- **Numbers & spelling** (`#/test/zahlen`): listening drills for numbers, phone numbers, prices, dates, everyday and official times, and the German alphabet.
- **Speaking** and **writing** practice, and an **exam guide** (`#/test/a1`) covering the format, scoring and common mistakes.

Exam content is in `assets/exam-data.js` and the logic in `assets/exam.js`. Write any new material yourself rather than copying it from real exam papers. Keep every set the same size as the real exam: 6/4/5 Hören items, 2 texts with 5 statements plus 5 and 5 Lesen items, and a form with 5 gaps.
