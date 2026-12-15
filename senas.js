/* Apartado "Señas": lista de todas las señas del catálogo, con buscador, categorías y estado del video. */
(() => {
  "use strict";
  const S = window.LSFSigns;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);

  const catTitle = { abecedario: "Abecedario", ...Object.fromEntries(S.CATS.map(c => [c.id, c.title])) };
  const cats = [...S.CATS, { id: "abecedario", title: "Abecedario" }];
  const all = Object.values(S.SIGNS);
  const ready = new Map();                    // id -> true/false (cuando ya se probó)
  let root, state = { q: "", cat: "all", status: "all" }, rendered = false, player, modal, probing = false;

  function init() {
    root = $("#signsView");
    if (!root || rendered) return;
    rendered = true;
    root.innerHTML = `
      <section class="sg">
        <div class="tr-head"><p class="eyebrow">SEÑAS</p><h2>Todas las señas.</h2></div>
        <p class="sg-count" id="sgCount" aria-live="polite"></p>
        <div class="sg-tools">
          <label class="sr-only" for="sgSearch">Buscar una seña</label>
          <input id="sgSearch" class="sg-search" type="search" placeholder="Buscar una seña…" autocomplete="off">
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
      </section>`;
    $("#sgSearch").addEventListener("input", e => { state.q = S.normalize(e.target.value.trim()); draw(); });
    root.addEventListener("click", e => {
      const cat = e.target.closest("[data-cat]");
      if (cat) { state.cat = cat.dataset.cat; root.querySelectorAll(".sg-cat").forEach(b => b.classList.toggle("is-on", b === cat)); draw(); return; }
      const st = e.target.closest("[data-status]");
      if (st) { state.status = st.dataset.status; root.querySelectorAll(".sg-seg").forEach(b => b.classList.toggle("is-on", b === st)); draw(); return; }
      const card = e.target.closest("[data-sign]");
      if (card) openSign(card.dataset.sign, card);
    });
    draw();
    probeAll();
  }

  // Revisa (de 8 en 8) qué señas ya tienen video grabado.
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
    Promise.all(Array.from({ length: 8 }, worker)).then(() => { probing = false; draw(); });
  }

  function matches(sign) {
    if (state.cat !== "all" && sign.cat !== state.cat) return false;
    if (state.q && !S.normalize(sign.word).includes(state.q) && !S.normalize(sign.id).includes(state.q)) return false;
    if (state.status === "video" && ready.get(sign.id) !== true) return false;
    if (state.status === "pend" && ready.get(sign.id) === true) return false;
    return true;
  }

  function draw() {
    const list = all.filter(matches);
    const total = all.length, withVideo = [...ready.values()].filter(Boolean).length;
    $("#sgCount").innerHTML = `<strong>${total}</strong> señas en la lista · <strong>${withVideo}</strong> con video de SAE`;
    const grid = $("#sgGrid");
    if (!list.length) { grid.innerHTML = `<p class="sg-empty">No encontramos esa seña. Pruébala en el Traductor o sugiérela a SAE.</p>`; return; }
    // Agrupa por categoría cuando se ven todas.
    const groups = state.cat === "all" && !state.q ? cats : [{ id: null, title: null }];
    grid.innerHTML = groups.map(g => {
      const items = g.id ? list.filter(s => s.cat === g.id) : list;
      if (!items.length) return "";
      return `${g.title ? `<h3 class="sg-group">${esc(g.title)} <span>${items.length}</span></h3>` : ""}
        <div class="sg-cards">${items.map(s => {
          const ok = ready.get(s.id) === true;
          return `<button type="button" class="sg-card${ok ? " is-ready" : ""}" data-sign="${s.id}"><strong>${esc(s.word)}</strong><span class="sg-state">${ready.has(s.id) ? (ok ? "Con video" : "Pendiente") : "…"}</span></button>`;
        }).join("")}</div>`;
    }).join("");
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

  window.LSFSenas = { init };
})();
