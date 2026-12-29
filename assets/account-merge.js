/* Wortbahn — joins progress from two devices. Runs only on the hosted site; tested in tests/merge.test.mjs.
   base is what both had after the last sync, so a change on one side wins over no change on the other.
   When both changed the same thing, nothing that was learned is lost: lists are joined and the higher number stays.
   Without a base (first sign-in on a device) there are no deletions, and the account's texts and settings win. */
globalThis.mergeProgress = (() => {
  const plain = v => v !== null && typeof v === "object" && !Array.isArray(v);
  function equal(a, b) {
    if (a === b) return true;
    if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => equal(x, b[i]));
    if (!plain(a) || !plain(b)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && equal(a[k], b[k]));
  }
  const has = (list, x) => list.some(y => equal(x, y));
  // A list of ids or results can be joined. One where the position means something (blanks, ticks, repeats) can't.
  const joinable = list => list.every((x, i) => (typeof x === "number" || typeof x === "string" || plain(x)) && !has(list.slice(0, i), x));

  function merge(base, mine, theirs, path) {
    if (equal(mine, theirs)) return mine;
    if (base !== undefined && equal(base, mine)) return theirs;
    if (base !== undefined && equal(base, theirs)) return mine;
    if (mine === undefined || mine === null) return theirs ?? mine;
    if (theirs === undefined || theirs === null) return mine;
    // A half-finished exam only makes sense as a whole.
    if (path[0] === "sprechen-a1-run-v1") return mine;
    // So does the schedule of a flashcard: keep the one with more reviews.
    if (path[0] === "sprechen-srs-v1" && path[1] === "cards" && path.length === 3) return (theirs.reps - mine.reps || theirs.due - mine.due) > 0 ? theirs : mine;
    if (plain(mine) && plain(theirs)) {
      const old = plain(base) ? base : {}, out = [];
      for (const key of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
        const at = (o) => Object.hasOwn(o, key) ? o[key] : undefined;
        const value = merge(at(old), at(mine), at(theirs), [...path, key]);
        if (value !== undefined) out.push([key, value]);
      }
      return Object.fromEntries(out);
    }
    if (Array.isArray(mine) && Array.isArray(theirs) && joinable(mine) && joinable(theirs)) {
      const removed = (Array.isArray(base) ? base : []).filter(x => !has(mine, x) || !has(theirs, x));
      return [...theirs, ...mine.filter(x => !has(theirs, x))].filter(x => !has(removed, x));
    }
    if (typeof mine === "number" && typeof theirs === "number") return Math.max(mine, theirs);
    if (typeof mine === "boolean" && typeof theirs === "boolean") return mine || theirs;
    return base === undefined ? theirs || mine : mine;
  }

  /* All three are { storage key: JSON text }, like the data in a backup file. */
  return (base, mine, theirs) => {
    const parse = text => { try { return JSON.parse(text); } catch { return undefined; } };
    const open = data => Object.fromEntries(Object.entries(data || {}).map(([k, v]) => [k, parse(v)]));
    const [b, m, t] = [base, mine, theirs].map(open), out = {};
    for (const key of new Set([...Object.keys(t), ...Object.keys(m)])) {
      const value = merge(b[key], m[key], t[key], [key]);
      if (value === undefined) continue;
      out[key] = equal(value, t[key]) ? theirs[key] : equal(value, m[key]) ? mine[key] : JSON.stringify(value);
    }
    return out;
  };
})();
