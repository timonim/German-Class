/* Local course search. Build the index once, on the first open. */
(() => {
  let show;
  function open() {
    if (document.querySelector("dialog[open]:not(.search-sheet)")) return;
    show ??= createSearch();
    show();
  }
  document.addEventListener("click", event => {
    if (event.target.closest("[data-open-search]")) open();
  });
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.altKey) return;
    const shortcut = event.metaKey || event.ctrlKey;
    if (shortcut ? event.key.toLowerCase() === "k" :
        event.key === "/" && !event.target.isContentEditable && !event.target.closest?.("input,textarea,select,.kb-stage")) {
      event.preventDefault();
      open();
    }
  });

  function createSearch() {
    const { esc, icon, lineName, unitOf, skin } = UI;
    const { fold, go } = Practice;
    const dialog = document.createElement("dialog");
    dialog.className = "sheet search-sheet";
    dialog.setAttribute("aria-labelledby", "searchTitle");
    dialog.innerHTML = `
      <header><h2 id="searchTitle">Search</h2><button class="icon-btn" type="button" data-close aria-label="Close">${icon("close")}</button></header>
      <input type="search" autofocus role="combobox" aria-label="Search the course" aria-expanded="true" aria-controls="searchResults" aria-autocomplete="list"
        placeholder="Search in German or English" autocomplete="off" autocapitalize="off" spellcheck="false">
      <div class="search-scroll"><p class="subtle" role="status"></p><div id="searchResults" role="listbox" aria-label="Results"></div></div>`;
    document.body.append(dialog);
    const input = dialog.querySelector("input"), results = dialog.querySelector("#searchResults");
    const scroll = results.parentElement, status = scroll.querySelector("[role=status]");
    const groups = index();
    let options, active = -1;

    function index() {
      const entry = (title, detail, destination, extra = "") => ({
        title, detail, ...destination, terms: [title, detail, extra].map(fold)
      });
      return [
        ["Lessons", course.map((l, i) => entry(l.title, l.topic, { href: `#/stunden/${i + 1}`, unit: unitOf(i) }, `${lineName(unitOf(i))} Stop ${i + 1} Lesson ${i + 1}`))],
        ["Reading", [entry("Learn to read German", "What the letters sound like", { href: "#/lesen" }, "alphabet letters sounds pronunciation umlaut ä ö ü ß ei ie sch ch")]],
        ["Words", Practice.allWords().map(card => entry(card.de, card.en, { card }, card.de.replace(/^(der|die|das) /, "")))],
        ["Grammar", [
          ...PRACTICE_DATA.grammar.map(c => entry(c.title, c.level + " · Chapter", { href: "#/grammatik/" + c.id }, [c.id, ...c.sections.map(s => s.h)].join(" "))),
          ...revisionGrammar.map(([title, , english, example], i) => entry(title, example, { ruleIndex: i }, english))
        ]],
        ["Stories", STORIES.map((s, i) => entry(s.title, s.teaser, { href: "#/geschichten/" + s.id }, "Episode " + (i + 1)))]
      ];
    }
    function row(item, i) {
      const { title, detail, unit, card } = item;
      const badge = unit == null ? "" : `<span class="line-no" style="${skin(unit)}">${lineName(unit)}</span>`;
      const label = card ? esc(title).replace(/^(der|die|das) /, '<span class="art-$1">$1</span> ') : esc(title);
      return `<div class="search-row"><div role="option" aria-selected="false" id="search-${i}" data-result="${i}">
        ${badge}<span><b lang="de">${label}</b><small>${esc(detail)}</small></span></div>
        ${card && TTS.supported ? Practice.speakBtn(title) : ""}</div>`;
    }
    function select(i) {
      const rows = results.querySelectorAll("[role=option]");
      rows[active]?.setAttribute("aria-selected", "false");
      active = i;
      const next = rows[i];
      if (!next) { input.removeAttribute("aria-activedescendant"); return; }
      next.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", next.id);
      if (i === 0) scroll.scrollTop = 0;
      else next.scrollIntoView({ block: "nearest" });
    }
    function search() {
      const query = fold(input.value);
      options = [];
      const rank = item => item.terms.includes(query) ? 0 : item.terms.some(t => t.startsWith(query)) ? 1 : 2;
      results.innerHTML = query ? groups.map(([name, items]) => {
        const matches = items.filter(item => item.terms.some(t => t.includes(query))).sort((a, b) => rank(a) - rank(b));
        if (!matches.length) return "";
        return `<div role="group" aria-label="${name}"><h3>${name}${matches.length > 6 ? " · First 6 of " + matches.length : ""}</h3>
          ${matches.slice(0, 6).map(item => row(item, options.push(item) - 1)).join("")}</div>`;
      }).join("") : "";
      status.textContent = !query ? "Find lessons, words, grammar and stories. Try “U3” or “Kaffee”." : options.length ? "" : "No results. Try a shorter word.";
      scroll.scrollTop = 0;
      select(options.length ? 0 : -1);
    }
    function showDialog() {
      if (dialog.open) { input.select(); return; }
      input.value = "";
      search();
      dialog.showModal();
    }
    function choose(i) {
      if (!options[i]) return;
      const { card, href, ruleIndex } = options[i];
      dialog.close();
      if (card) Practice.openWord(card);
      else if (href) go(href);
      else {
        go("#/grammatik");
        const reference = document.getElementById("revisionDialog");
        reference.showModal();
        const rule = reference.querySelectorAll(".revision-rule")[ruleIndex];
        rule.tabIndex = -1;
        rule.focus();
        rule.scrollIntoView({ block: "center" });
      }
    }
    input.addEventListener("input", search);
    input.addEventListener("keydown", event => {
      if (event.isComposing) return;
      if (event.key === "Escape") { event.preventDefault(); dialog.close(); }
      if (event.key === "Enter") { event.preventDefault(); choose(active); }
      if (options.length && ["ArrowDown", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        select((active + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
      }
    });
    dialog.addEventListener("click", event => {
      const item = event.target.closest("[data-result]");
      if (item) choose(Number(item.dataset.result));
      if (event.target.closest("[data-close]")) dialog.close();
    });
    return showDialog;
  }
})();
