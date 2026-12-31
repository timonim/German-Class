# Wortbahn: decisions, plan and how to continue

Start here when you come back to the project. It says what was decided and why, what comes next, and how to turn the course into another language. How the code works is in the [README](../README.md); how it looks is in [design.html](../design.html).

Last updated: 31 December 2026. When something is decided or finished, change it here in the same piece of work.

## Where it stands

Wortbahn is a free German course from A1 to A2 that runs in the browser. It needs no account; the hosted version offers one. **That version is built and tested locally but not online yet: [HOSTING.md](HOSTING.md) has the steps.** GitHub Pages still serves the version without accounts. It has a short course in reading German, 48 lessons, a daily session, role-plays, a 12-episode story, 400 words, grammar practice, three A1 mock exams and one A2 practice set.

It began as a course for one learner, under the name "Sprechen!". Since December 2026 it is written for anyone.

Not checked yet:

- the German, by a native speaker, including the sound descriptions in `assets/read.js`
- Safari, a real iPhone and a real Android phone
- speech recognition and local playback of a recorded line with a real microphone

## Decisions

| Date | Decision | Why |
|---|---|---|
| 31 Dec 2026 | **Pre-render course audio with Supertonic 3** into `assets/audio/` (32 kbps Opus-in-MP4, content-hashed + `manifest.js`). Keep Web Speech as fallback for dynamic lines. | Gives consistent natural German across all 10 voices (Tim `M1`, Noa `F1`, varied `F2–F5`/`M2–M5` elsewhere) on every device for ~24 MB total, with zero client-side model download. |
| 31 Dec 2026 | **On-device speech recognition with TinyASR (WASM + OPFS)** in `assets/asr.js` / `assets/asr-worker.js` / `assets/asr/tinyasr.wasm`. | Works across Chrome, Firefox and Safari with zero audio leaving the device; the ~31 MB German+French pack (`fr-de.tzf.gz`) downloads once on first mic use and caches in OPFS. |
| 31 Dec 2026 | **The floors show simplified cards, not screenshots.** One word taken apart, one café exchange, one spoken answer. The wall is plain behind the words and tiled further down, behind the people. The ride goes through a brick tunnel with lamps between stations. | Tim: real screens held too much to understand at a glance, the wall was too bare, and the change of station looked abrupt. |
| 25 Dec 2026 | The German course is called **Wortbahn** (word + railway). | "Sprechen!" is an everyday verb, and other German apps already use it. English speakers know "-bahn" from Autobahn, and there is no umlaut to type. |
| 25 Dec 2026 | The icon is a carriage that is also a speech bubble. | It shows trains and talking in one shape, and it doesn't depend on the name, so other languages can use it too. |
| 25 Dec 2026 | **Every language gets its own name.** Wortbahn stays German. | A German name on a Spanish course would suggest that it teaches German. |
| 25 Dec 2026 | The train is scenery, seen from the platform. No task goes in it, and it is never drawn head-on. | Head-on, it looked as if it would run you over. With a quiz inside, it became far too tall. |
| 25 Dec 2026 | Stations, trains and mosaics are rendered from our own 3D models (`tools/render`). | Flat drawings looked like clip art. Another language can reuse the scripts with its own train, walls and lamps. |
| 25 Dec 2026 | Three corner sizes for the whole site. | Some buttons were round and others sharp. |
| 25 Dec 2026 | Yellow marks the way to the next step. Controls used while answering are dark. | So much yellow distracted from the task. |
| 25 Dec 2026 | Nothing on the page moves when an answer appears. | Jumping content makes people lose their place or tap the wrong thing. |
| 25 Dec 2026 | The people in the lessons are fictional: Tim and Noa Levi. The learner's own name appears only in the greeting and in letter sign-offs. | The lessons used the first learner's real name. A learner's name inside every sentence would break spelling exercises, endings and audio. |
| 26 Dec 2026 | **The railway marks a moment, not every screen.** Full station and train only on Today, at the top of a lesson and after finishing something. | On every screen it became tiring and made simple tasks look heavy. |
| 26 Dec 2026 | Everyday German (clock, numbers, spelling, signs, situations) has its own place at `#/alltag`. Old links still work. | It was hidden inside the exam pages, though it is what people need first in Germany. |
| 26 Dec 2026 | A lesson shows one step per screen. | The long page hid how little there is to do next. |
| 26 Dec 2026 | The course starts in blue: U1 and U7 swapped line colours. | The green first station was the least liked picture and the first one people saw. |
| 26 Dec 2026 | Trains and stations look like glazed ceramic models. **People are never realistic.** Blender gives the geometry, an image model the surface. | Realistic passengers had no style of their own. Ceramic belongs with the tiles and the mosaics. |
| 28 Dec 2026 | **The real site runs on Cloudflare: static files, a small Worker and a D1 database.** No framework. | Trotter and ballsack.dev already run there, static files cost nothing, and nothing depends on the home server. |
| 28 Dec 2026 | Accounts are optional. Sign-in is a code by email, without a password. | The course has to work at once for newcomers. No passwords means none to forget or leak, and a code, unlike a link, also works in the installed app. |
| 28 Dec 2026 | The browser's storage stays the working copy; the account holds a synced copy. | The course keeps working offline and without an account. |
| 30 Dec 2026 | **The welcome page is the first ride.** Three passengers, three answers aloud, then the way into the course. The earlier page with letters, quiz, route and posters is in commit 73756af. | A landing page that describes the course is like every other language site. This one lets people do it. |
| 31 Dec 2026 | **The welcome floors talk through the scene.** A street sign, tiles and ceramic speech bubbles replace the white cards. The clerk sells a ticket and the café takes an order. | Floating cards with a tilted chip looked like any generated app page, and the café chat stood in the ticket hall. |
| 31 Dec 2026 | **Scrolling sends the train, it never drags it.** On the welcome platform, scrolling on closes the doors; the train drives off by itself and the next line pulls in. The last platform works the same way. | Tim found it odd that the train slid back and forth with the scrollbar. A train only leaves and arrives. |
| 30 Dec 2026 | **The welcome page starts above ground.** Scrolling moves the camera down from a Berlin street, through the ground, to the platform. | Tim's idea. Normal scrolling already is that camera move, so nothing takes over the scrollbar. Lights only come up evenly: no flicker and no dark frame on the way into the train. |
| 30 Dec 2026 | **Introduce the course before the ride.** Between the street and the platform the station has three floors: learn to read, 48 lessons, practise. Real screens hang there as posters and link to their page. The ride is the last thing on the way down, as a try-out. | Tim: the page went straight to speaking German and never said what Wortbahn is. |
| 30 Dec 2026 | Make the link picture from the welcome street. | It shows what the visitor sees first. The picture leaves out interactive controls. |
| 30 Dec 2026 | Exercise three browser journeys in both themes and sizes. | A syntax check cannot catch a hidden button, missing progress or a broken handoff to the next screen. Playwright stays outside the project. |
| 30 Dec 2026 | Check the account on each sync. Keep local work if it changes during sign-out. | Two tabs share one cookie and can belong to different study sessions. |
| 30 Dec 2026 | Use the lesson migrations on file imports and roll back incomplete restores. | A new save could hide lessons in an older backup. |
| 30 Dec 2026 | Load the lower trains and route wall as they approach. Start Today’s station while scripts load. | Keep the first screen responsive on a slow connection. A new offline worker also saves the pictures seen during installation. |
| 30 Dec 2026 | The experimental ride answers each line at the open door and replays it at the night platform. | The visitor sees who is talking. Short phones keep the reply button in reach. |
| 29 Dec 2026 | Keep the first language pass conservative. | Correct concrete sound and calendar examples and leave regional choices for native review. No flashcard keys changed. |
| 29 Dec 2026 | Score only recognised turns. Allow a pause between phrases and offer Finish. | A self-check cannot establish pronunciation. Store a completion with zero points for a new self-check, keeping any earlier best. |
| 29 Dec 2026 | Feature placement on Lessons, a suggested exercise on Practice and the saved mock on Exam. | A newcomer needs a starting point. A returning learner needs a way back into the task. |
| 29 Dec 2026 | Give readers a greeting on the first screen. Bring it back after lesson 1 and on Today. | A beginner can speak before learning the alphabet and practise the same exchange again from memory. |
| 29 Dec 2026 | Let lesson and practice controls wrap as text grows. | At double text size the right edge of a phone cut off actions. |
| 29 Dec 2026 | **Reading German comes before lesson 1** (`#/lesen`): seven short parts, from vowels to station signs. Optional, and offered until the first lesson is finished. | Lesson 1 starts with sentences, but a real beginner can't read the letters yet. |
| 29 Dec 2026 | (Replaced on 30 Dec, except the hero and the night platform.) The welcome page is a ride through scenes. Hero: fills the window with the menu on the ceiling; the lights come up as the train pulls in, and scrolling drives it on. One wide bay of the cream-tiled station, the wall smooth and evenly lit so nothing runs through the letters, two short lines (“Speak German from the first stop”), one sentence and both buttons in one centred block between two green pillars, the sharp train in front. Reading: large flat letters, each with the mosaic of a word it is in. Quiz: the side of the train from close by, one door and passenger per question. Route: each line opens its own kind of station with its four mosaics on the wall. Then posters with mosaics, and the S-Bahn at night with the departures. | A sign box over a blue wall was not impressive and the flat colour sections were bland. No 3D lettering: Tim doesn't want it. |
| 25 Dec 2026 | Storage keys and backups keep the old `sprechen` name. | Renaming them would lose people's progress. |

Names ruled out for German, because German courses already use them: Linie 1, Bitte einsteigen!, Einstieg Deutsch. Hallohalt and Zugvogel were the runners-up.

## Plan

### 1. Before advertising Wortbahn

- [ ] Search the trademark registers (DPMA, EUIPO, TMview) for Wortbahn. Searched 25 Dec 2026: no hits for Wortbahn or close spellings at DPMA (German, EU and international marks) or EUIPO. TMview blocked the search, so other national registers are still open, and nobody has checked for similar-sounding marks. Get a lawyer's check before spending real money on ads.
- [ ] Register wortbahn.com, wortbahn.app and wortbahn.de. All three looked free on 25 December 2026.
- [ ] Have a native speaker read the lessons, stories and exams.
- [ ] Test on a real iPhone and Android phone, including the microphone.
- [ ] Put the hosted site online ([HOSTING.md](HOSTING.md)). **Progress belongs to the web address**, so learners must save a backup on the old address and restore it on the new one. Tell them before the switch. With an account, later moves need no backup.
- [ ] Finish `impressum.html` and `privacy.html`. Both are drafted in the working folder but not in git yet (listed in `.git/info/exclude`); the yellow marks show what is missing (name, address, contact, date). The hosted site links them in its footers, and its build stops while a yellow mark is left. Have a lawyer read them before publishing. Update the privacy page whenever the site starts storing or sending something new, or moves to another host.
- [x] Say on the site that it has no connection to BVG, Deutsche Bahn or the Goethe-Institut (in every footer). Keep their logos and the BVG seat pattern out.
- [x] Add a link preview image: `assets/share.jpg`, made by `tools/share-image.cjs`. Its full address is in `index.html` and `welcome.html`; the hosted build swaps in the new domain.
- [ ] Decide whether to rename the GitHub repository. That changes the GitHub Pages address, with the same effect on progress as a new domain.

### 2. After launch

- [ ] Find out whether people come back and where they stop. `npm run stats` counts accounts and how many studied this week. Where people stop isn't measured; that needs a decision on a privacy-friendly way to do it.
- [ ] Improve the lessons people leave.
- [ ] Decide between B1 for German and a second language. Do one, not both.

### 3. A second language

Start only when the language is chosen and Wortbahn has real users. The next section says how.

## Making another language

### Name

Build it like Wortbahn: a word for *word* plus a word for *line* or *way*. These are ideas, not decisions. Their .com and .app addresses looked free on 25 December 2026; trademarks and existing apps haven't been checked.

| Language | Name idea | Built from | City to borrow from | Common exam |
|---|---|---|---|---|
| French | Motligne | mot + ligne | Paris | DELF |
| Italian | Parolinea | parola + linea | Milan or Rome | CILS or CELI |
| Spanish | Palabravía | palabra + vía | Madrid or Mexico City | DELE |

Before choosing one, ask a native speaker how it sounds, search for apps with that name, then check trademarks and domains.

### What stays and what changes

| Stays the same | Changes with the language |
|---|---|
| Carriage icon and its shape | Icon background colour |
| Station sign, type, layout | Train, line colours, wall pictures |
| Seven-step lesson, daily session, flashcards, games | Lessons, words, dialogues, stories, notes about the country |
| "One stop at a time" | Grammar topics, keyboard letters, voice, exam |

Draw the city's trains and signs yourself and leave out transport companies' logos.

### Fork or shared app?

**Recommended, not decided: one shared app with a folder of content per language.** With a fork per language, every bug fix has to be made in every copy. A fork is only quicker for a throwaway trial.

Progress on separating German from the shared code:

1. Lessons 1 to 36, grammar, pronunciation, revision and the first 200 words are in `assets/course-data.js`. `assets/course-state.js` appends lessons 37 to 48 from `assets/lessons-s-bahn.js` before restoring progress.
2. `assets/lang-de.js` defines the course name, language code, locale, articles, special letters, speakers, unit names and storage prefix. Line colours and U/S numbers still live in `assets/ui.js`.
3. Today and Design use the unit names. The daily session uses the articles, and speech and dialogue use the locale and speaker names. Still to adapt are article handling in practice and lesson games, the exam and keyboard letters, voice selection, number handling and German language tags.
4. Treat the exam as separate for each language. `exam.js`, `a2.js` and their data follow the Goethe exam closely, so a DELF or DELE needs its own.
5. Check that Wortbahn works exactly as before, with old progress. Only then add the second language.

Two rules:

- **Give each language its own storage name.** Two courses on the same web address with `sprechen-` keys would overwrite each other's progress and offline copy (`sw.js`).
- **Write new lessons; don't translate the German ones.** Grammar, order and everyday situations differ. This is most of the work.

Build one unit of four lessons first, show it to a few learners, and continue only if it works.

## How to continue working

- Preview: serve this folder with any static web server, such as `python3 -m http.server`, and open `index.html`. There is no build step.
- After changing files that people may have saved offline, raise the number in `CACHE` in `sw.js`.
- Add new lessons at the end, four at a time (see "Lessons and quizzes" in the README). Then saved progress stays correct.
- Flashcards are stored under their German text. If you change the text of a lesson phrase, move the saved card too, as `practice.js` does for the renamed speaker.
- One line in `ui.js` gives the first learner's greeting to anyone with progress from before names existed. Remove it, with the matching line in `practice.js`, once that learner has opened the new version on every device.
- Pushing to `main` publishes the GitHub Pages site. The hosted site is published with `npm run deploy`. The repository is public, and so is this file.
