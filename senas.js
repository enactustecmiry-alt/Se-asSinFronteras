/* Diccionario: todas las señas del catálogo (buscador, categorías, estado del video)
   y la lista de palabras que la gente buscó y todavía no tenemos. */
(() => {
  "use strict";
  const S = window.LSFSigns;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);

  const catTitle = { abecedario: "Abecedario", ...Object.fromEntries(S.CATS.map(c => [c.id, c.title])) };
  const cats = [...S.CATS, { id: "abecedario", title: "Abecedario" }];
  const all = Object.values(S.SIGNS);
  const ready = new Map();                    // id -> true/false (cuando ya se probó)
  let root, state = { q: "", raw: "", cat: "all", status: "all", mode: "have" }, rendered = false, player, modal, probing = false, missTimer = null;

  function init() {
    root = $("#signsView");
    if (!root || rendered) return;
    rendered = true;
    root.innerHTML = `
      <section class="sg">
        <div class="tr-head"><p class="eyebrow">DICCIONARIO</p><h2>Lo que ya tenemos.</h2></div>
        <div class="sg-modes" role="group" aria-label="Vista">
          <button type="button" class="sg-mode is-on" data-mode="have">Señas disponibles <b id="sgTotal"></b></button>
          <button type="button" class="sg-mode" data-mode="pend">Aún no agregadas <b id="sgPendCount"></b></button>
        </div>
        <div id="sgHave">
          <p class="sg-count" id="sgCount" aria-live="polite"></p>
          <div class="sg-tools">
            <label class="sr-only" for="sgSearch">Buscar una seña</label>
            <input id="sgSearch" class="sg-search" type="search" placeholder="Busca una palabra…" autocomplete="off">
            <div class="sg-status" role="group" aria-label="Filtrar por video">
              <button type="button" class="sg-seg is-on" data-status="all">Todas</button>
              <button type="button" class="sg-seg" data-status="video">Con video</button>
              <button type="button" class="sg-seg" data-status="pend">Pendientes</button>
            </div>
          </div>
          <div class="sg-cats" role="group" aria-label="Categorías">
            <button type="button" class="sg-cat is-on" data-cat="all">Todas</button>
            ${cats.map(c => `<button type="button" class="sg-cat" data-cat="${c.id}">${esc(c.title)}</button>`).join("")}
          </div>
          <div class="sg-grid" id="sgGrid"></div>
        </div>
        <div id="sgPend" hidden></div>
      </section>`;
    $("#sgSearch").addEventListener("input", e => {
      state.raw = e.target.value.trim(); state.q = S.normalize(state.raw);
      draw(false); watchMissing();
    });
    root.addEventListener("click", e => {
      const mode = e.target.closest("[data-mode]");
      if (mode) { setMode(mode.dataset.mode); return; }
      const cat = e.target.closest("[data-cat]");
      if (cat) { state.cat = cat.dataset.cat; root.querySelectorAll(".sg-cat").forEach(b => b.classList.toggle("is-on", b === cat)); draw(true); return; }
      const st = e.target.closest("[data-status]");
      if (st) { state.status = st.dataset.status; root.querySelectorAll(".sg-seg").forEach(b => b.classList.toggle("is-on", b === st)); draw(true); return; }
      const card = e.target.closest("[data-sign]");
      if (card) { openSign(card.dataset.sign, card); return; }
      if (e.target.closest("[data-see-pend]")) { setMode("pend"); return; }
    });
    draw(true); counts();
    probeAll();
  }

  function setMode(mode) {
    state.mode = mode;
    root.querySelectorAll(".sg-mode").forEach(b => b.classList.toggle("is-on", b.dataset.mode === mode));
    $("#sgHave").hidden = mode !== "have";
    $("#sgPend").hidden = mode !== "pend";
    if (mode === "pend") drawPending(); else draw(true);
  }

  const counts = () => {
    $("#sgTotal").textContent = all.length;
    $("#sgPendCount").textContent = S.requests.list().length;
  };

  /* ---------- Lista de señas ---------- */
  function probeAll() {
    if (probing) return; probing = true;
    const queue = all.map(s => s.id);
    const worker = async () => {
      while (queue.length) {
        const id = queue.shift();
        const ok = await S.probe(id);
        ready.set(id, ok);
        const card = document.querySelector(`#sgGrid [data-sign="${id}"]`);
        if (card) { card.classList.toggle("is-ready", ok); card.querySelector(".sg-state").textContent = ok ? "Con video" : "Pendiente"; }
      }
    };
    Promise.all(Array.from({ length: 8 }, worker)).then(() => { probing = false; countLine(); if (state.status !== "all") draw(false); });
  }

  const textMatch = sign => !state.q || S.normalize(sign.word).includes(state.q) || sign.id.includes(state.q) || sign.forms.some(f => f.includes(state.q));
  function matches(sign) {
    if (state.cat !== "all" && sign.cat !== state.cat) return false;
    if (!textMatch(sign)) return false;
    if (state.status === "video" && ready.get(sign.id) !== true) return false;
    if (state.status === "pend" && ready.get(sign.id) === true) return false;
    return true;
  }
  function countLine() {
    const withVideo = [...ready.values()].filter(Boolean).length;
    $("#sgCount").innerHTML = `<strong>${all.length}</strong> señas en el diccionario · <strong>${withVideo}</strong> con video de SAE`;
  }

  function draw(animate) {
    countLine();
    const list = all.filter(matches);
    const grid = $("#sgGrid");
    grid.classList.toggle("sg-animate", !!animate);
    if (!list.length) {
      const typed = state.raw.length >= 2 && state.cat === "all" && state.status === "all" && !all.some(textMatch);
      grid.innerHTML = typed
        ? `<div class="sg-miss"><strong>Todavía no tenemos «${esc(state.raw)}»</strong><span id="sgMissNote">Lo estamos agregando a la lista de pendientes…</span><br><button type="button" class="button secondary" data-see-pend>Ver aún no agregadas</button></div>`
        : `<p class="sg-empty">No hay señas con esos filtros.</p>`;
      return;
    }
    let n = 0;
    const groups = state.cat === "all" && !state.q ? cats : [{ id: null, title: null }];
    grid.innerHTML = groups.map(g => {
      const items = g.id ? list.filter(s => s.cat === g.id) : list;
      if (!items.length) return "";
      return `${g.title ? `<h3 class="sg-group">${esc(g.title)} <span>${items.length}</span></h3>` : ""}
        <div class="sg-cards">${items.map(s => {
          const ok = ready.get(s.id) === true;
          return `<button type="button" class="sg-card${ok ? " is-ready" : ""}" style="--i:${n++}" data-sign="${s.id}"><strong>${esc(s.word)}</strong><span class="sg-state">${ready.has(s.id) ? (ok ? "Con video" : "Pendiente") : "…"}</span></button>`;
        }).join("")}</div>`;
    }).join("");
  }

  // Si la persona deja de escribir y la palabra no existe, se agrega sola a la lista de pendientes.
  function watchMissing() {
    clearTimeout(missTimer);
    if (state.raw.length < 3 || state.cat !== "all" || state.status !== "all" || all.some(textMatch)) return;
    missTimer = setTimeout(() => {
      const isNew = S.requests.add(state.raw);
      counts();
      const note = $("#sgMissNote");
      if (note) note.textContent = isNew ? "✓ La agregamos a la lista de pendientes." : "✓ Ya estaba en la lista de pendientes.";
      if (isNew) window.LSF.toast(`«${state.raw}» aún no está. La agregamos a la lista de pendientes.`);
    }, 900);
  }

  /* ---------- Lista de pendientes ---------- */
  function drawPending() {
    const list = S.requests.list();
    counts();
    const box = $("#sgPend");
    box.innerHTML = `<p class="pend-intro">Estas son palabras que se buscaron o se escribieron en el Traductor y todavía no tenemos. Sirven para decidir qué señas grabar después. <small>(En este prototipo la lista se guarda solo en este navegador.)</small></p>
      ${list.length ? `<div class="pend-actions"><button type="button" class="button primary" id="pendCopy">Copiar lista</button><button type="button" class="button secondary" id="pendClear">Vaciar lista</button></div>
      <ul class="pend-list">${list.map((r, i) => `<li class="pend-item" style="animation-delay:${Math.min(i, 12) * 30}ms"><strong>${esc(r.word)}</strong><small>${r.n === 1 ? "pedida 1 vez" : `pedida ${r.n} veces`}</small><button type="button" class="pend-x" data-rm="${esc(r.key)}" aria-label="Quitar ${esc(r.word)}">×</button></li>`).join("")}</ul>`
      : `<p class="sg-empty">Aún no hay palabras pendientes. Si buscas una seña que no tengamos, aparecerá aquí.</p>`}`;
    box.querySelectorAll("[data-rm]").forEach(b => b.addEventListener("click", () => { S.requests.remove(b.dataset.rm); drawPending(); }));
    const copy = $("#pendCopy", box);
    if (copy) copy.addEventListener("click", async () => {
      const text = list.map(r => `${r.word} (${r.n})`).join("\n");
      try { await navigator.clipboard.writeText(text); window.LSF.toast("Lista copiada."); }
      catch (_) { window.LSF.toast("No se pudo copiar. Selecciona el texto manualmente."); }
    });
    const clear = $("#pendClear", box);
    if (clear) clear.addEventListener("click", () => { S.requests.clear(); drawPending(); window.LSF.toast("Lista vaciada."); });
  }

  /* ---------- Detalle de una seña ---------- */
  function openSign(id, trigger) {
    const sign = S.SIGNS[id]; if (!sign) return;
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "lesson-backdrop"; modal.hidden = true;
      modal.innerHTML = `<div class="lesson-card sign-modal" role="dialog" aria-modal="true" aria-labelledby="sgTitle">
        <header class="lesson-head"><button type="button" class="lesson-close" id="sgClose" aria-label="Cerrar">×</button><p class="eyebrow" id="sgCat"></p></header>
        <div class="lesson-body"><div class="clip-stage" id="sgStage"></div><h3 class="lesson-word" id="sgTitle"></h3>
        <div class="lesson-actions"><button type="button" class="button secondary" id="sgReplay">↺ Repetir</button><button type="button" class="button secondary" id="sgSlow" aria-pressed="false">0.5×</button></div></div></div>`;
      document.body.appendChild(modal);
      player = window.LSFPlayer($("#sgStage", modal));
      const close = () => { player.destroy(); modal.hidden = true; document.body.classList.remove("modal-open"); if (modal._from && document.contains(modal._from)) modal._from.focus(); };
      $("#sgClose", modal).addEventListener("click", close);
      modal.addEventListener("click", e => { if (e.target === modal) close(); });
      document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) close(); });
      $("#sgReplay", modal).addEventListener("click", () => player.replay());
      $("#sgSlow", modal).addEventListener("click", e => { const slow = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", String(slow)); player.setSpeed(slow ? 0.5 : 1); });
    }
    modal._from = trigger;
    $("#sgCat", modal).textContent = (catTitle[sign.cat] || "").toUpperCase();
    $("#sgTitle", modal).textContent = sign.word;
    $("#sgSlow", modal).setAttribute("aria-pressed", "false"); player.setSpeed(1);
    modal.hidden = false; document.body.classList.add("modal-open");
    player.show(sign, { loop: true });
    $("#sgClose", modal).focus();
  }

  const showPending = () => { init(); setMode("pend"); };
  window.LSFSenas = { init, showPending };
})();
