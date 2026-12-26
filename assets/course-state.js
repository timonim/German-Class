// Lessons 37–48 live in lessons-s-bahn.js. They come last, so saved progress keeps its numbers.
MORE_LESSONS.forEach((lesson, k) => {
  course.push(lesson); lessonPlans.push(lesson); grammarTopics.push(lesson.grammar); pronunciationTopics.push(lesson.say); LESSON_EXTRA.push(lesson);
  if (lesson.review) reviewPrompts[36 + k] = lesson.review;
});
// Lessons 21–24 (A1 exam bridge) were inserted after lesson 20, so older saves shift from index 20 by 4.
const stateKey = "sprechen-a1-a2-36";
const shiftProgress = (saved, start, offset) => {
  const shift = index => index >= start ? index + offset : index;
  return saved && { ...saved, lesson: shift(Number(saved.lesson) || 0), complete: (Array.isArray(saved.complete) ? saved.complete : []).map(shift), checks: Object.fromEntries(Object.entries(saved.checks || {}).map(([index, checks]) => [shift(Number(index)), checks])) };
};
let state;
try {
  state = JSON.parse(localStorage.getItem(stateKey));
  if (!state) {
    let saved32 = JSON.parse(localStorage.getItem("sprechen-a1-a2-32"));
    if (!saved32) saved32 = shiftProgress(JSON.parse(localStorage.getItem("sprechen-a1-a2")), 8, 6);
    if (!saved32) saved32 = shiftProgress(JSON.parse(localStorage.getItem("sprechen-a12-a2")), 0, 14);
    state = shiftProgress(saved32, 20, 4);
  }
} catch { state = {}; }
state = state && typeof state === "object" ? state : {};
state = { lesson: 0, complete: [], checks: {}, ...state };
state.complete = Array.isArray(state.complete) ? state.complete : [];
state.checks = state.checks && typeof state.checks === "object" ? state.checks : {};
localStorage.setItem(stateKey, JSON.stringify(state));
let lessonIndex = Math.min(Number(state.lesson) || 0, course.length - 1);

console.assert(course.length === 48 && LESSON_EXTRA.length === 48, "The course should contain 48 classes");
console.assert(course.slice(0, 14).every(lesson => lesson.level === "A1.1") && course[14].level === "A1.2", "A1.1 foundations should come first");
console.assert(course.every(lesson => lesson.phrases.length >= 8 && lesson.dialogue.length >= 6), "Each class needs enough spoken language");
console.assert(lessonPlans.length === course.length, "Each class needs a visual and a speaking activity");
console.assert(grammarTopics.length === course.length && grammarTopics.every(([, rule, examples]) => rule && examples.length >= 3), "Each class needs a grammar note and examples");
console.assert(pronunciationTopics.length === course.length && pronunciationTopics.every(Boolean), "Each class needs a pronunciation focus");
console.assert(Object.keys(reviewPrompts).length === course.length / 4, "Every four-class unit needs a conversation review");
console.assert(basicsGroups.length === 10 && basicsGroups.every(([, , lines]) => lines.length >= 6), "A1–A2 grammar reference should stay complete");
console.assert(usefulWordGroups.flatMap(([, group]) => group).length === 200, "The A1.2 vocabulary list should contain 200 words");

function save() {
  state.lesson = lessonIndex;
  localStorage.setItem(stateKey, JSON.stringify(state));
}
