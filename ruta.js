/* Ruta de aprendizaje (estilo Duolingo): unidades → lecciones → ejercicios.
   Cada lección muestra el video de la seña (media/signs/<id>.mp4), pide reconocerla y suma XP. */
(() => {
  "use strict";
  const S = window.LSFSigns;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const KEY = "lsf-progress-v1";
  const X = [50, 74, 50, 26];       // posición horizontal (%) de los nodos en zig-zag
  const STEP_Y = 120, TOP = 64;

  /* ---------- Progreso guardado ---------- */
  let st = { done: [], xp: 0, streak: 0, last: null };
  try { const saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved && Array.isArray(saved.done)) st = { ...st, ...saved }; } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (_) {} };
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const liveStreak = () => {
    if (!st.last) return 0;
    return (st.last === dayKey() || st.last === dayKey(new Date(Date.now() - 864e5))) ? st.streak : 0;
  };

  /* ---------- Lecciones (con nodo de repaso al final de cada unidad) ---------- */
  const phraseWords = phrase => [...new Set(window.LSFTraductor.parseText(phrase).flatMap(s => s.tokens.filter(t => t.type === "sign").flatMap(t => t.ids)))];
  const prepared = S.UNITS.map(u => {
    const lessons = u.lessons.map(l => ({ ...l, words: l.phrase ? phraseWords(l.phrase) : l.words }));
    const all = [...new Set(lessons.flatMap(l => l.words))];
    lessons.push({ id: `${u.id}-r`, title: "Repaso", review: true, words: all });
    return { ...u, lessons };
  });
  const flat = () => prepared.flatMap(u => u.lessons.map(l => ({ ...l, unit: u })));
  const currentId = () => (flat().find(l => !st.done.includes(l.id)) || {}).id;

  /* ---------- Iconos propios ---------- */
  const ICON = {
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.6l-5.4 3 1.1-6.1L3.2 9.2l6.1-.8z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0V4z" fill="currentColor"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3.5M8.5 20.5h7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- Vista de la ruta ---------- */
  let routeEl, firstRender = true;
  function render() {
    routeEl = routeEl || $("#routeView");
    if (!routeEl) return;
    const cur = currentId();
    const lessons = flat();
    const streak = liveStreak();
    const entering = firstRender;
    routeEl.innerHTML = `
      <div class="route-top">
        <div><p class="eyebrow">TU RUTA</p><h2>Una seña a la vez.</h2></div>
        <div class="route-stats"><span class="route-stat" title="Días seguidos practicando"><span class="flame">🔥</span> <b>${streak}</b> ${streak === 1 ? "día" : "días"}</span><span class="route-stat" title="Puntos de experiencia">✦ <b>${st.xp}</b> XP</span></div>
      </div>
      ${prepared.map((u, ui) => {
        const n = u.lessons.length, height = TOP + (n - 1) * STEP_Y + 90;
        const pts = u.lessons.map((_, k) => ({ x: X[k % X.length], y: TOP + k * STEP_Y }));
        const paths = pts.slice(1).map((p, k) => {
          const a = pts[k], mid = (a.y + p.y) / 2;
          const doneSeg = st.done.includes(u.lessons[k].id);
          return `<path class="seg${doneSeg ? " is-done" : ""}" d="M${a.x} ${a.y} C${a.x} ${mid} ${p.x} ${mid} ${p.x} ${p.y}"/>`;
        }).join("");
        const doneCount = u.lessons.filter(l => st.done.includes(l.id)).length;
        return `<section class="route-unit" aria-label="Unidad ${ui + 1}: ${esc(u.title)}">
          <div class="unit-banner"><div><span class="unit-num">UNIDAD ${ui + 1}</span><h3>${esc(u.title)}</h3><p>${esc(u.sub)}</p></div><span class="unit-count">${doneCount}/${n}</span></div>
          <div class="route-track" style="height:${height}px">
            <svg class="route-svg" viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>
            ${u.lessons.map((l, k) => {
              const done = st.done.includes(l.id), isCur = l.id === cur;
              const state = done ? "done" : isCur ? "current" : "locked";
              const icon = state === "locked" ? ICON.lock : state === "done" ? ICON.check : l.review ? ICON.trophy : ICON.star;
              const label = `${l.review ? "Repaso" : `Lección ${k + 1}`}: ${l.title}. ${state === "done" ? "Completada" : state === "current" ? "Disponible" : "Bloqueada"}`;
              return `<div class="route-node-wrap" style="left:${pts[k].x}%;top:${pts[k].y}px;--i:${ui === 0 ? k : 0}">
                ${isCur ? '<span class="node-bubble">¡EMPIEZA!</span>' : ""}
                <button type="button" class="route-node is-${state}${l.review ? " is-review" : ""}" data-lesson="${l.id}" aria-label="${esc(label)}">${icon}</button>
                <span class="node-label">${esc(l.title)}</span></div>`;
            }).join("")}
          </div></section>`;
      }).join("")}
      <p class="route-foot">Los videos los graban y validan instructores de SAE. Mientras tanto verás un “video pendiente”.</p>`;
    routeEl.classList.toggle("is-entering", entering);
    if (entering) setTimeout(() => routeEl.classList.remove("is-entering"), 1600);
    routeEl.querySelectorAll("[data-lesson]").forEach(btn => btn.addEventListener("click", () => {
      const l = lessons.find(x => x.id === btn.dataset.lesson);
      if (btn.classList.contains("is-locked")) {
        btn.classList.remove("shake"); void btn.offsetWidth; btn.classList.add("shake");
        window.LSF.toast("Completa la lección anterior para abrir esta.");
        return;
      }
      openLesson(l, btn);
    }));
    if (firstRender) {
      firstRender = false;
      const node = routeEl.querySelector(".is-current");
      if (node) setTimeout(() => node.scrollIntoView({ block: "center", behavior: "smooth" }), 250);
    }
  }

  /* ---------- Lección ---------- */
  let modal, body, bar, player, lesson, queue, total, doneSteps, mistakes, returnFocus, seqToken = 0;
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function ensureModal() {
    if (modal) return;
    modal = document.createElement("div");
    modal.className = "lesson-backdrop"; modal.hidden = true;
    modal.innerHTML = `<div class="lesson-card" role="dialog" aria-modal="true" aria-label="Lección">
      <header class="lesson-head"><button type="button" class="lesson-close" id="lessonClose" aria-label="Salir de la lección">×</button>
      <div class="lesson-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="lessonBar"></span></div></header>
      <div class="lesson-body" id="lessonBody"></div></div>`;
    document.body.appendChild(modal);
    body = $("#lessonBody", modal); bar = $("#lessonBar", modal);
    $("#lessonClose", modal).addEventListener("click", closeLesson);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeLesson(); });
  }
  function closeLesson(silent) {
    if (!modal || modal.hidden) return;
    seqToken++;
    if (player) { player.destroy(); player = null; }
    modal.hidden = true; document.body.classList.remove("modal-open");
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
    if (silent !== true && queue && queue.length) window.LSF.toast("Lección pausada. Tu progreso de la ruta se guarda al terminarla.");
    queue = null;
  }

  function openLesson(l, trigger) {
    ensureModal();
    returnFocus = trigger; lesson = l; mistakes = 0; doneSteps = 0;
    const words = l.words.length ? l.words : [];
    queue = [];
    if (l.phrase) queue.push({ type: "phrase" });
    if (!l.review && !l.phrase) words.forEach(id => queue.push({ type: "learn", id }));
    shuffle(words).forEach(id => queue.push({ type: "quiz", id }));
    total = queue.length;
    modal.hidden = false; document.body.classList.add("modal-open");
    next(true);
  }

  function setProgress() {
    const pct = Math.min(100, Math.round((doneSteps / total) * 100));
    bar.style.width = pct + "%";
    bar.parentElement.setAttribute("aria-valuenow", String(pct));
  }

  function next(first) {
    if (!first) doneSteps++;
    seqToken++;
    if (player) { player.destroy(); player = null; }
    setProgress();
    const step = queue.shift();
    if (!step) return finishLesson();
    if (step.type === "learn") return renderLearn(step);
    if (step.type === "phrase") return renderPhrase();
    return renderQuiz(step);
  }

  function stageHtml() { return '<div class="clip-stage" id="lsStage"></div>'; }

  function renderLearn(step) {
    const sign = S.SIGNS[step.id];
    body.innerHTML = `<p class="eyebrow">NUEVA SEÑA</p>${stageHtml()}
      <h3 class="lesson-word">${esc(sign.word)}</h3>
      <div class="lesson-actions"><button type="button" class="button secondary" id="lsReplay">↺ Repetir</button><button type="button" class="button secondary" id="lsSlow" aria-pressed="false">0.5×</button><button type="button" class="button primary" id="lsNext">Continuar →</button></div>`;
    player = window.LSFPlayer($("#lsStage", body));
    player.show(sign, { loop: true });
    $("#lsReplay").addEventListener("click", () => player.replay());
    $("#lsSlow").addEventListener("click", e => { const slow = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", String(slow)); player.setSpeed(slow ? 0.5 : 1); });
    $("#lsNext").addEventListener("click", () => next()); $("#lsNext").focus();
  }

  function renderPhrase() {
    const ids = [];
    window.LSFTraductor.parseText(lesson.phrase).forEach(s => s.tokens.forEach(t => ids.push(...t.ids.map(id => ({ id, label: t.type === "name" ? S.SIGNS[id].word : t.label })))));
    body.innerHTML = `<p class="eyebrow">MIRA LA FRASE</p>${stageHtml()}
      <h3 class="lesson-word lesson-phrase">${esc(lesson.phrase)}</h3><p class="lesson-cap" id="lsCap" aria-live="polite"></p>
      <div class="lesson-actions"><button type="button" class="button secondary" id="lsReplay">↺ Repetir</button><button type="button" class="button primary" id="lsNext">Continuar →</button></div>`;
    player = window.LSFPlayer($("#lsStage", body));
    const play = i => {
      const my = ++seqToken, item = ids[i % ids.length];
      $("#lsCap").textContent = item.label;
      player.show(S.SIGNS[item.id], { onEnd: () => { if (my === seqToken) { if (i + 1 < ids.length) play(i + 1); else $("#lsCap").textContent = "¡Eso es todo!"; } } });
    };
    if (ids.length) play(0);
    $("#lsReplay").addEventListener("click", () => ids.length && play(0));
    $("#lsNext").addEventListener("click", () => next()); $("#lsNext").focus();
  }

  function renderQuiz(step) {
    const sign = S.SIGNS[step.id];
    const pool = [...new Set(lesson.unit.lessons.flatMap(l => l.words))].filter(id => id !== step.id);
    const fallback = Object.keys(S.SIGNS).filter(id => S.SIGNS[id].kind === "sign" && id !== step.id && !pool.includes(id));
    const options = shuffle([step.id, ...shuffle(pool).concat(shuffle(fallback)).slice(0, 3)]);
    body.innerHTML = `<p class="eyebrow">¿QUÉ SEÑA ES?</p>${stageHtml()}
      <div class="quiz-options" role="group" aria-label="Opciones">${options.map((id, i) => `<button type="button" class="quiz-option" style="--i:${i}" data-id="${id}">${esc(S.SIGNS[id].word)}</button>`).join("")}</div>
      <div class="lesson-feedback" id="lsFeedback" role="status" aria-live="polite" hidden></div>`;
    player = window.LSFPlayer($("#lsStage", body));
    player.show(sign, { loop: true });
    body.querySelectorAll(".quiz-option").forEach(btn => btn.addEventListener("click", () => {
      const ok = btn.dataset.id === step.id;
      body.querySelectorAll(".quiz-option").forEach(b => { b.disabled = true; if (b.dataset.id === step.id) b.classList.add("is-correct"); });
      if (!ok) { btn.classList.add("is-wrong"); mistakes++; queue.push({ type: "quiz", id: step.id }); total++; }
      const fb = $("#lsFeedback");
      fb.hidden = false; fb.className = `lesson-feedback ${ok ? "is-ok" : "is-bad"}`;
      fb.innerHTML = `<div><strong>${ok ? "¡Muy bien!" : "Casi. Era"}</strong>${ok ? "" : ` <span>«${esc(sign.word)}»</span>. Te la volveremos a mostrar.`}</div><button type="button" class="button primary" id="lsNext">Continuar →</button>`;
      if (navigator.vibrate) navigator.vibrate(ok ? 15 : [20, 40, 20]);
      $("#lsNext").addEventListener("click", () => next()); $("#lsNext").focus();
    }));
  }

  function finishLesson() {
    const first = !st.done.includes(lesson.id);
    const gained = first ? (lesson.review ? 15 : 10) + (mistakes === 0 ? 5 : 0) : 0;
    if (first) {
      st.done.push(lesson.id); st.xp += gained;
      const today = dayKey();
      if (st.last !== today) { st.streak = st.last === dayKey(new Date(Date.now() - 864e5)) ? st.streak + 1 : 1; st.last = today; }
      save();
    }
    bar.style.width = "100%";
    const unitDone = lesson.review && first;
    body.innerHTML = `<div class="confetti-field" id="lsConfetti" aria-hidden="true"></div>
      <div class="lesson-done"><div class="done-badge" aria-hidden="true">${ICON.star}</div>
      <p class="eyebrow">${unitDone ? "UNIDAD COMPLETADA" : "LECCIÓN COMPLETADA"}</p>
      <h3 class="lesson-word">${mistakes === 0 ? "¡Perfecto!" : "¡Bien hecho!"}</h3>
      <p class="lesson-cap">${first ? `+${gained} XP` : "Repasaste esta lección"} · ${mistakes === 0 ? "sin errores" : `${mistakes} ${mistakes === 1 ? "error" : "errores"}`}</p>
      <button type="button" class="button primary" id="lsBack">Volver a la ruta</button></div>`;
    window.LSF.confetti($("#lsConfetti"));
    $("#lsBack").addEventListener("click", () => { closeLesson(true); firstRender = false; render(); const n = routeEl.querySelector(".is-current"); if (n) n.scrollIntoView({ block: "center", behavior: "smooth" }); });
    $("#lsBack").focus();
    queue = null;
  }

  window.LSFRuta = { render };
})();
