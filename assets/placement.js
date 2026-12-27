/* A short placement guide. Stop numbers here are the ones on the course map. */
(() => {
  let show;
  document.addEventListener("click", event => {
    if (!event.target.closest("[data-placement]")) return;
    show ??= createPlacement();
    show();
  });

  function createPlacement() {
    const { icon, skin, lineName, unitOf } = UI;
    // Each question points back to the stop where the skill is taught.
    const steps = [
      [1, "Ich ___ Noa. Wie heißt du?", ["heiße", "heißt", "heißen"], 0],
      [6, "Wann ___ du morgens auf?", ["stehe", "stehst", "stehen"], 1],
      [11, "Ich brauche ___ Apfel.", ["ein", "einem", "einen"], 2],
      [17, "Ich kann heute nicht ___.", ["komme", "kommen", "kommt"], 1],
      [21, "Der Zug fährt um halb neun. Wann fährt er?", ["08:30", "09:30", "09:15"], 0],
      [28, "Gestern ___ ich nach Berlin gefahren.", ["habe", "werde", "bin"], 2],
      [30, "Ich bleibe zu Hause, weil ___.", ["bin ich krank", "ich krank bin", "ich bin krank"], 1],
      [41, "Können Sie ___ sagen, wo das Amt ist?", ["mich", "meiner", "mir"], 2]
    ];
    const dialog = document.createElement("dialog");
    dialog.className = "sheet placement";
    dialog.setAttribute("aria-labelledby", "placementTitle");
    dialog.innerHTML = `
      <header><h2 id="placementTitle">Find your stop</h2><button class="icon-btn" type="button" aria-label="Close" data-close>${icon("close")}</button></header>
      <div class="hold">
        <div class="placement-quiz">
          <div class="placement-progress"><span></span><ol class="track" aria-hidden="true">${steps.map(() => "<li></li>").join("")}</ol></div>
          <h3 lang="de" tabindex="-1" autofocus></h3>
          <div class="options">${[0, 1, 2].map(n => `<button class="option" type="button" lang="de" data-answer="${n}"></button>`).join("")}</div>
        </div>
        <div class="placement-result ghost" inert>
          <h3 tabindex="-1"></h3><p lang="de"></p><p class="subtle"></p>
          <button class="button primary" type="button" data-start>Start here</button>
          <button class="button" type="button" data-open>Just open this lesson</button>
        </div>
      </div>`;
    document.body.append(dialog);
    const quiz = dialog.querySelector(".placement-quiz"), result = dialog.querySelector(".placement-result");
    const progress = quiz.querySelector(".placement-progress span"), prompt = quiz.querySelector("h3");
    let step, stop;
    function showQuestion() {
      const [, question, options] = steps[step];
      progress.textContent = `${step + 1} of ${steps.length}`;
      quiz.querySelectorAll("li").forEach((li, n) => li.className = n === step ? "now" : n < step ? "past" : "");
      prompt.textContent = question;
      prompt.setAttribute("aria-label", progress.textContent + ". " + question);
      quiz.querySelectorAll("button").forEach((button, i) => button.textContent = options[i]);
      if (dialog.open) prompt.focus({ preventScroll: true });
    }
    function showResult() {
      const unit = unitOf(stop - 1);
      const heading = result.querySelector("h3");
      heading.innerHTML = `<span class="line-no" style="${skin(unit)}">${lineName(unit)}</span> · Stop ${stop}`;
      result.querySelector("p").textContent = course[stop - 1].title;
      result.querySelector(".subtle").textContent = stop === 1
        ? "Start with the first lesson. Your progress stays as it is."
        : `“Start here” marks lessons 1–${stop - 1} as finished. You can still revisit them anytime.`;
      quiz.classList.add("ghost"); quiz.inert = true;
      result.classList.remove("ghost"); result.inert = false;
      heading.focus({ preventScroll: true });
    }
    function showDialog() {
      step = 0;
      stop = 42; // S2, after all eight milestones.
      result.classList.add("ghost"); result.inert = true;
      quiz.classList.remove("ghost"); quiz.inert = false;
      showQuestion();
      dialog.showModal();
    }
    dialog.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.hasAttribute("data-close")) { dialog.close(); return; }
      if (button.hasAttribute("data-answer")) {
        // Recommend the earliest missed milestone, even if later guesses were right.
        const [lesson, , , correct] = steps[step];
        if (Number(button.dataset.answer) !== correct) stop = Math.min(stop, lesson);
        if (++step < steps.length) showQuestion(); else showResult();
        return;
      }
      if (button.hasAttribute("data-start")) {
        const earlier = Array.from({ length: stop - 1 }, (_, i) => i);
        state.complete = [...new Set([...state.complete, ...earlier])].sort((a, b) => a - b);
        save();
      }
      dialog.close();
      Practice.go("#/stunden/" + stop);
    });
    return showDialog;
  }
})();
