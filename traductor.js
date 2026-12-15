/* Traductor: el usuario escribe una frase o un texto largo y ve, en secuencia,
   el video de cada seña disponible. No es una traducción gramatical: es una referencia visual
   palabra por palabra basada en el catálogo (signs.js). */
(() => {
  "use strict";
  const S = window.LSFSigns;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const EXAMPLES = ["Hola, ¿cómo estás?", "Buenos días, me llamo Ana. Mucho gusto.", "Mamá, papá, gracias."];

  /* ---------- Análisis del texto ---------- */
  function parseSentence(sentence) {
    const words = [];
    const re = /[\p{L}\p{N}]+/gu;
    let m;
    while ((m = re.exec(sentence))) words.push({ raw: m[0], start: m.index, end: m.index + m[0].length });
    const tokens = [];
    let i = 0;
    while (i < words.length) {
      let matched = false;
      for (let n = Math.min(S.maxWords(), words.length - i); n >= 1 && !matched; n--) {
        let joined = true;
        for (let k = i; k < i + n - 1; k++) if (!/^\s+$/.test(sentence.slice(words[k].end, words[k + 1].start))) { joined = false; break; }
        if (!joined) continue;
        const phrase = words.slice(i, i + n).map(w => w.raw).join(" ");
        const id = S.lookup(phrase);
        if (id) { tokens.push({ type: "sign", label: S.SIGNS[id].word, ids: [id] }); i += n; matched = true; }
      }
      if (matched) continue;
      const w = words[i];
      if (S.OMIT.has(w.raw.toLowerCase())) tokens.push({ type: "omit", label: w.raw, ids: [] });
      else if (i > 0 && /^\p{L}+$/u.test(w.raw) && /^\p{Lu}/u.test(w.raw)) {
        // Mayúscula en medio de la oración: se trata como nombre propio y se deletrea.
        const letters = [...S.normalize(w.raw)].filter(ch => S.LETTERS.includes(ch));
        tokens.push({ type: "name", label: letters.join("-").toUpperCase(), ids: letters.map(S.letterId) });
      } else tokens.push({ type: "missing", label: w.raw, ids: [] });
      i++;
    }
    return { text: sentence, tokens };
  }
  const parseText = text => text.split(/(?<=[.!?…])\s+|\n+/).map(s => s.trim()).filter(Boolean).map(parseSentence);

  /* ---------- Vista ---------- */
  let root, player, sentences = [], steps = [], cur = 0, playing = false, speed = 1, rendered = false;

  function init() {
    root = $("#translatorView");
    if (!root || rendered) return;
    rendered = true;
    root.innerHTML = `
      <section class="tr">
        <div class="tr-head"><p class="eyebrow">TRADUCTOR</p><h2>Escribe. Mira. Aprende.</h2></div>
        <div class="tr-card">
          <label class="sr-only" for="trInput">Escribe una frase o pega un texto</label>
          <textarea id="trInput" maxlength="2000" rows="3" placeholder="Escribe una frase o pega un texto largo…"></textarea>
          <div class="tr-actions">
            <div class="tr-examples" aria-label="Ejemplos">${EXAMPLES.map(t => `<button type="button" class="chip" data-example="${esc(t)}">${esc(t)}</button>`).join("")}</div>
            <button type="button" class="button primary tr-go" id="trGo">Ver cómo se dice →</button>
          </div>
        </div>
        <div id="trResult" hidden>
          <div class="tr-player">
            <div class="clip-stage" id="trStage"></div>
            <div class="tr-caption" aria-live="polite"><strong id="trWord"></strong><span id="trSub"></span></div>
            <div class="tr-controls">
              <button type="button" class="tr-btn" id="trPrev" aria-label="Seña anterior">⏮</button>
              <button type="button" class="tr-btn tr-play" id="trPlay" aria-label="Pausar">⏸</button>
              <button type="button" class="tr-btn" id="trNext" aria-label="Seña siguiente">⏭</button>
              <button type="button" class="tr-speed" id="trSpeed" aria-label="Velocidad">1×</button>
              <span class="tr-count" id="trCount"></span>
            </div>
          </div>
          <ol class="tr-sentences" id="trSentences"></ol>
          <div id="trMissing"></div>
          <p class="tr-note" id="trNote"></p>
        </div>
      </section>`;
    player = window.LSFPlayer($("#trStage"));
    $("#trGo").addEventListener("click", run);
    $("#trInput").addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) run(); });
    root.addEventListener("click", e => {
      const ex = e.target.closest("[data-example]");
      if (ex) { $("#trInput").value = ex.dataset.example; run(); return; }
      const chip = e.target.closest("[data-step]");
      if (chip) { playing = true; goTo(Number(chip.dataset.step)); return; }
    });
    $("#trPlay").addEventListener("click", togglePlay);
    $("#trPrev").addEventListener("click", () => { playing = true; goTo(Math.max(0, cur - 1)); });
    $("#trNext").addEventListener("click", () => { playing = true; goTo(Math.min(steps.length - 1, cur + 1)); });
    $("#trSpeed").addEventListener("click", () => {
      speed = speed === 1 ? 0.5 : 1;
      $("#trSpeed").textContent = speed === 1 ? "1×" : "0.5×";
      player.setSpeed(speed);
      if (steps[cur]) goTo(cur);
    });
  }

  function run() {
    const text = $("#trInput").value.trim();
    if (!text) { window.LSF.toast("Escribe una frase para empezar."); $("#trInput").focus(); return; }
    sentences = parseText(text);
    steps = [];
    sentences.forEach((s, si) => s.tokens.forEach((t, ti) => t.ids.forEach((id, k) => {
      if (k === 0) t.firstStep = steps.length;
      steps.push({ id, si, ti, label: t.type === "name" ? S.SIGNS[id].word : t.label, sub: t.type === "name" ? `Deletreo: ${t.label.replace(/-/g, "")}` : "" });
    })));
    renderResult();
    if (steps.length) { playing = true; goTo(0); }
    else { player.destroy(); $("#trWord").textContent = "Todavía no tenemos estas señas"; $("#trSub").textContent = ""; $("#trCount").textContent = ""; }
    $("#trResult").hidden = false;
    $("#trResult").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderResult() {
    $("#trSentences").innerHTML = sentences.map((s, si) => `<li class="tr-sentence" data-si="${si}">
      <span class="tr-num">${si + 1}</span>
      <div class="tr-chips">${s.tokens.map((t, ti) => {
        const cls = `tr-chip is-${t.type}`;
        const label = t.type === "name" ? `${esc(t.label)}<small>deletreo</small>` : esc(t.label);
        if (t.ids.length) return `<button type="button" class="${cls}" data-step="${t.firstStep}" data-si="${si}" data-ti="${ti}" data-ids="${t.ids.join(",")}">${label}</button>`;
        const tip = t.type === "omit" ? "No se señala por separado (por confirmar con SAE)" : "Sin seña todavía";
        return `<span class="${cls}" title="${tip}">${label}</span>`;
      }).join("")}</div></li>`).join("");

    const missing = [...new Set(sentences.flatMap(s => s.tokens.filter(t => t.type === "missing").map(t => t.label.toLowerCase())))];
    $("#trMissing").innerHTML = missing.length
      ? `<div class="tr-missing"><span><strong>Sin seña todavía:</strong> ${missing.map(esc).join(", ")}</span><button type="button" class="button secondary" id="trSuggest">Sugerir a SAE</button></div>` : "";
    const suggest = $("#trSuggest");
    if (suggest) suggest.addEventListener("click", () => {
      try {
        const prev = JSON.parse(localStorage.getItem("lsf-suggestions") || "[]");
        localStorage.setItem("lsf-suggestions", JSON.stringify([...new Set([...prev, ...missing])]));
      } catch (_) {}
      suggest.disabled = true; suggest.textContent = "✓ Sugerido";
      window.LSF.toast("Palabras guardadas como sugerencia para SAE (prototipo).");
    });

    // Marca qué señas ya tienen video grabado por SAE.
    const all = [...new Set(steps.map(s => s.id))];
    Promise.all(all.map(id => S.probe(id).then(ok => [id, ok]))).then(results => {
      const ready = new Map(results);
      document.querySelectorAll("#trSentences .tr-chip[data-ids]").forEach(chip => {
        if (chip.dataset.ids.split(",").every(id => ready.get(id))) chip.classList.add("is-ready");
      });
      const withVideo = steps.filter(s => ready.get(s.id)).length;
      $("#trNote").innerHTML = `Es una referencia visual palabra por palabra: la LSM tiene su propia gramática y SAE revisará el orden y las expresiones.<br>Con video de SAE: <strong>${withVideo} de ${steps.length}</strong> señas. Borde punteado = video pendiente.`;
    });
  }

  function goTo(i) {
    cur = i;
    const step = steps[i];
    if (!step) return;
    player.show(S.SIGNS[step.id], { speed, onEnd: () => { if (cur < steps.length - 1) goTo(cur + 1); else finish(); } });
    if (!playing) player.pause();
    $("#trWord").textContent = step.label;
    $("#trSub").textContent = step.sub;
    $("#trCount").textContent = `${i + 1} / ${steps.length}`;
    setPlayIcon();
    document.querySelectorAll("#trSentences .is-active").forEach(el => el.classList.remove("is-active"));
    const chip = document.querySelector(`#trSentences [data-si="${step.si}"][data-ti="${step.ti}"]`);
    if (chip) { chip.classList.add("is-active"); chip.closest(".tr-sentence").classList.add("is-active"); chip.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  }
  function finish() { playing = false; setPlayIcon(true); }
  function setPlayIcon(ended) {
    const b = $("#trPlay");
    b.textContent = ended ? "↺" : playing ? "⏸" : "▶";
    b.setAttribute("aria-label", ended ? "Repetir todo" : playing ? "Pausar" : "Reproducir");
  }
  function togglePlay() {
    if (!steps.length) return;
    if ($("#trPlay").textContent === "↺") { playing = true; goTo(0); return; }
    playing = !playing;
    if (playing) player.resume(); else player.pause();
    setPlayIcon();
  }

  window.LSFTraductor = { init, parseText };
})();
