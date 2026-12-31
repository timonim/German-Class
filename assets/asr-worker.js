/* Wortbahn — Web Worker running TinyASR (WebAssembly, Apache 2.0) + Silero VAD completely on device.
   Downloads the German model pack (~31 MB) once from Hugging Face and caches it in OPFS. */
"use strict";

const HF_BASE = "https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models/";
const MODEL_FILE = "fr-de.tzf.gz";
const VAD_FILE = "silero_vad.onnx.gz";
const BEAM = 1;

let x = null, MEM = null, M = 0, S = 0, ready = false;
const mem = () => new Uint8Array(MEM.buffer);
function str(p) {
  if (!p) return null;
  const m = mem(); let e = p;
  while (m[e]) e++;
  return new TextDecoder().decode(m.slice(p, e));
}
function put(b) { const p = x.tinyasr_alloc(b.length); mem().set(b, p); return [p, b.length]; }
function cstr(s) { return put(new TextEncoder().encode(s + "\0")); }
function free([p, n]) { x.tinyasr_dealloc(p, n); }
function withPcm(a, f) {
  const p = x.tinyasr_alloc(a.length * 4);
  new Float32Array(MEM.buffer, p, a.length).set(a);
  try { return f(p); } finally { x.tinyasr_dealloc(p, a.length * 4); }
}

async function gunzip(buf) {
  const ds = new DecompressionStream("gzip");
  const res = new Response(new Blob([buf]).stream().pipeThrough(ds));
  return new Uint8Array(await res.arrayBuffer());
}

async function readCached(name) {
  try {
    const dir = await navigator.storage.getDirectory();
    const fh = await dir.getFileHandle(name);
    const file = await fh.getFile();
    if (file.size > 1024) return await file.arrayBuffer();
  } catch { /* not in OPFS */ }
  try {
    const cache = await caches.open("wortbahn-asr-v1");
    const hit = await cache.match(HF_BASE + name);
    if (hit) return await hit.arrayBuffer();
  } catch { /* not in CacheStorage */ }
  return null;
}

async function fetchAndCache(name, fallbackBytes, onProgress) {
  const cached = await readCached(name);
  if (cached) return cached;
  const r = await fetch(HF_BASE + name);
  if (!r.ok) throw new Error(`Download failed (${r.status}) for ${name}`);
  const total = Number(r.headers.get("content-length")) || fallbackBytes;
  const reader = r.body.getReader();
  let got = 0;

  // Prefer streaming directly into OPFS to keep mobile memory flat.
  try {
    const dir = await navigator.storage.getDirectory();
    const fh = await dir.getFileHandle(name + ".tmp", { create: true });
    const writable = await fh.createWritable();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      await writable.write(value);
      got += value.length;
      onProgress?.(got, total);
    }
    await writable.close();
    const file = await fh.getFile();
    const buf = await file.arrayBuffer();
    const finalFh = await dir.getFileHandle(name, { create: true });
    const finalW = await finalFh.createWritable();
    await finalW.write(buf);
    await finalW.close();
    try { await dir.removeEntry(name + ".tmp"); } catch { /* ignore */ }
    return buf;
  } catch {
    const parts = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value);
      got += value.length;
      onProgress?.(got, total);
    }
    const blob = new Blob(parts);
    const buf = await blob.arrayBuffer();
    try {
      const cache = await caches.open("wortbahn-asr-v1");
      await cache.put(HF_BASE + name, new Response(buf.slice(0)));
    } catch { /* ignore */ }
    return buf;
  }
}

async function ensureReady(wasmUrl) {
  if (ready) return;
  postMessage({ type: "status", text: "Loading speech engine…" });
  const [wasmBuf, vadGz] = await Promise.all([
    fetch(wasmUrl).then(r => { if (!r.ok) throw new Error("WASM load failed"); return r.arrayBuffer(); }),
    fetchAndCache(VAD_FILE, 2000000)
  ]);
  const modelGz = await fetchAndCache(MODEL_FILE, 32300000, (loaded, total) => {
    postMessage({ type: "progress", loaded, total });
  });
  postMessage({ type: "status", text: "Preparing German model…" });
  const [vad, model] = await Promise.all([gunzip(vadGz), gunzip(modelGz)]);
  const mod = new WebAssembly.Module(wasmBuf);
  x = new WebAssembly.Instance(mod, { env: { now: () => performance.now() / 1000 } }).exports;
  MEM = x.memory;
  const a = put(model), v = put(vad), err = x.tinyasr_alloc(256);
  M = x.tinyasr_load(a[0], a[1], v[0], v[1], err, 256);
  free(a); free(v);
  const e = str(err); x.tinyasr_dealloc(err, 256);
  if (!M) throw new Error(e || "Could not load German speech model");
  ready = true;
  postMessage({ type: "ready" });
}

function createSession(lang) {
  const l = cstr(lang || "de"), err = x.tinyasr_alloc(512);
  mem()[err] = 0;
  const p = x.tinyasr_session_new(M, l[0], x.tinyasr_clock(), BEAM, 0, err, 512);
  const e = str(err);
  free(l); x.tinyasr_dealloc(err, 512);
  if (!p) throw new Error(e || "Could not start recognition session");
  return p;
}

function finishSession() {
  if (!S) return [];
  const raw = str(x.tinyasr_session_finish(S));
  x.tinyasr_session_free(S);
  S = 0;
  return raw ? JSON.parse(raw) : [];
}

onmessage = async ev => {
  const m = ev.data;
  try {
    if (m.type === "init") {
      await ensureReady(m.wasmUrl);
    } else if (m.type === "start") {
      await ensureReady(m.wasmUrl);
      if (S) { x.tinyasr_session_free(S); S = 0; }
      S = createSession(m.lang || "de");
      postMessage({ type: "started" });
    } else if (m.type === "audio") {
      if (!S) return;
      const raw = str(withPcm(m.pcm, p => x.tinyasr_session_push(S, p, m.pcm.length)));
      if (raw) {
        const events = JSON.parse(raw);
        if (events.length) postMessage({ type: "events", ev: events });
      }
    } else if (m.type === "stop") {
      const events = finishSession();
      postMessage({ type: "stopped", ev: events });
    }
  } catch (err) {
    postMessage({ type: "error", text: String(err?.message || err) });
  }
};
