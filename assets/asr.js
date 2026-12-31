/* Wortbahn — on-device German speech recognition powered by TinyASR (WebAssembly).
   Lazy-loads the ~31 MB German model into OPFS on first mic tap; zero audio ever leaves the browser. */
window.LocalASR = (() => {
  const supported = Boolean(
    typeof WebAssembly === "object" &&
    typeof Worker === "function" &&
    typeof DecompressionStream === "function" &&
    navigator.mediaDevices?.getUserMedia &&
    (window.AudioContext || window.webkitAudioContext)
  );

  let worker = null, isReady = false, active = null;
  const wasmUrl = () => new URL("assets/asr/tinyasr.wasm", document.baseURI || location.href).href;

  function ensureWorker() {
    if (worker) return worker;
    worker = new Worker("assets/asr-worker.js");
    worker.onmessage = ev => active?.onMessage?.(ev.data);
    worker.onerror = ev => active?.onWorkerError?.(ev.message || "Speech worker error");
    try { navigator.storage?.persist?.(); } catch { /* optional */ }
    return worker;
  }

  function joinWords(ws) {
    return (ws || []).map((w, i) => {
      if (w.text === "\n" || w.text === "\n\n") return " ";
      return (i && !w.join ? " " : "") + w.text;
    }).join("").replace(/\s+/g, " ").trim();
  }

  // Resample Float32 PCM from srcRate to 16000 Hz mono (linear interpolation — clean and fast for speech).
  function downsample(input, srcRate) {
    if (srcRate === 16000) return input;
    const ratio = srcRate / 16000;
    const outLen = Math.floor(input.length / ratio);
    const out = new Float32Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = input[idx] || 0;
      const s1 = input[idx + 1] ?? s0;
      out[i] = s0 + (s1 - s0) * frac;
    }
    return out;
  }

  const workletCode = `
    class PcmTap extends AudioWorkletProcessor {
      constructor() { super(); this.buf = []; this.len = 0; }
      process(inputs) {
        const ch = inputs[0]?.[0];
        if (ch && ch.length) {
          this.buf.push(new Float32Array(ch));
          this.len += ch.length;
          if (this.len >= 2048) {
            const out = new Float32Array(this.len);
            let off = 0;
            for (const c of this.buf) { out.set(c, off); off += c.length; }
            this.buf = []; this.len = 0;
            this.port.postMessage(out, [out.buffer]);
          }
        }
        return true;
      }
    }
    registerProcessor("pcm-tap", PcmTap);
  `;

  function listen({ lang, onResult, onPartial, onStatus, onError, onEnd } = {}) {
    stop();
    if (!supported) { onError?.("On-device speech recognition isn’t supported in this browser.", "unsupported"); return; }
    window.TTS?.stop();
    window.TTS?.recordSession();

    const w = ensureWorker();
    let stream = null, ctx = null, node = null, source = null, workletUrl = null;
    let quiet = null, limit = null, finished = false, finishing = false;
    let committed = [], openW = [], tail = [], heardAny = false;

    const currentText = () => {
      const parts = [joinWords(committed), joinWords(openW), joinWords(tail)].filter(Boolean);
      return parts.join(" ").replace(/\s+/g, " ").trim();
    };

    function applyEvents(evList) {
      for (const e of evList || []) {
        if (e.type === "commit") { committed.push(...(e.words || [])); openW = []; tail = []; }
        else if (e.type === "replace") { committed = [...(e.words || [])]; openW = []; tail = []; }
        else if (e.type === "partial") { openW = e.open || []; tail = e.tail || []; }
      }
      const txt = currentText();
      if (txt) {
        heardAny = true;
        onPartial?.(txt);
        clearTimeout(quiet);
        quiet = setTimeout(() => end(false), 1800);
      }
    }

    function teardownAudio() {
      clearTimeout(quiet); clearTimeout(limit);
      try { node?.disconnect(); } catch { /* ignore */ }
      try { source?.disconnect(); } catch { /* ignore */ }
      try { stream?.getTracks().forEach(t => t.stop()); } catch { /* ignore */ }
      try { ctx?.close(); } catch { /* ignore */ }
      if (workletUrl) { URL.revokeObjectURL(workletUrl); workletUrl = null; }
      stream = ctx = node = source = null;
      window.TTS?.playbackSession();
    }

    function finalize(cancel, errMsg, errCode) {
      if (finished) return;
      finished = true;
      if (active === session) active = null;
      teardownAudio();
      if (cancel) return;
      const txt = currentText();
      if (errMsg && !txt) onError?.(errMsg, errCode || "error");
      else if (txt) onResult?.([txt]);
      else onError?.("No clear words came through. Try again or use the self-check.", "no-speech");
      onEnd?.();
    }

    function end(cancel = false) {
      if (finished || finishing) return;
      finishing = true;
      teardownAudio();
      if (cancel) {
        try { w.postMessage({ type: "stop" }); } catch { /* ignore */ }
        finalize(true);
        return;
      }
      if (!isReady) { finalize(false, "Speech model didn’t finish loading.", "not-ready"); return; }
      w.postMessage({ type: "stop" });
      limit = setTimeout(() => finalize(false), 2500);
    }

    const session = {
      end,
      onWorkerError: msg => finalize(false, msg, "worker-error"),
      onMessage: m => {
        if (finished) return;
        if (m.type === "status") onStatus?.(m.text);
        else if (m.type === "progress") {
          const mb = (m.loaded / 1e6).toFixed(1), tot = (m.total / 1e6).toFixed(0);
          onStatus?.(`Downloading German speech model (${mb} / ${tot} MB)…`);
        } else if (m.type === "ready") {
          isReady = true;
        } else if (m.type === "started") {
          isReady = true;
          onStatus?.("Listening…");
          limit = setTimeout(() => end(false), 20000);
        } else if (m.type === "events") {
          applyEvents(m.ev);
        } else if (m.type === "stopped") {
          applyEvents(m.ev);
          finalize(false);
        } else if (m.type === "error") {
          finalize(false, m.text, "asr-error");
        }
      }
    };
    active = session;

    (async () => {
      try {
        // Request mic inside the user gesture so Safari/Chrome allow it.
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        });
        if (finished || active !== session) { teardownAudio(); return; }

        w.postMessage({ type: "start", wasmUrl: wasmUrl(), lang: (lang || window.LANG?.code || "de").split("-")[0] });

        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
        if (ctx.state === "suspended") await ctx.resume();
        source = ctx.createMediaStreamSource(stream);
        const sr = ctx.sampleRate;

        const pushChunk = raw => {
          if (finished || finishing || !isReady) return;
          const pcm = downsample(raw, sr);
          w.postMessage({ type: "audio", pcm }, [pcm.buffer]);
        };

        if (ctx.audioWorklet) {
          workletUrl = URL.createObjectURL(new Blob([workletCode], { type: "text/javascript" }));
          await ctx.audioWorklet.addModule(workletUrl);
          if (finished || active !== session) { teardownAudio(); return; }
          node = new AudioWorkletNode(ctx, "pcm-tap");
          node.port.onmessage = e => pushChunk(e.data);
          source.connect(node);
        } else {
          node = ctx.createScriptProcessor(4096, 1, 1);
          node.onaudioprocess = e => pushChunk(new Float32Array(e.inputBuffer.getChannelData(0)));
          source.connect(node);
          node.connect(ctx.destination);
        }
      } catch (err) {
        const name = err?.name || "";
        const msg = name === "NotAllowedError" || name === "PermissionDeniedError"
          ? "Microphone blocked. You can still check your own answer."
          : name === "NotFoundError"
            ? "No microphone found."
            : "Could not start the microphone. Try again or use the self-check.";
        finalize(false, msg, name === "NotAllowedError" ? "not-allowed" : "audio-capture");
      }
    })();
  }

  function stop() { active?.end(true); }
  function submit() { active?.end(false); }

  return { supported, listen, stop, submit, isReady: () => isReady };
})();
