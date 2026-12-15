/* Reproductor de clips de seña.
   Muestra el video de media/signs/<id>.mp4; si el archivo no existe, muestra un
   "video pendiente" animado (sin manos ni señas inventadas) y avanza solo. */
(() => {
  "use strict";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));

  window.LSFPlayer = function createPlayer(stage) {
    let token = 0, timer = null, video = null, speed = 1, playing = false, current = null, opts = {};

    const clear = () => {
      clearTimeout(timer); timer = null;
      if (video) { video.onended = video.onerror = null; video.pause(); video.removeAttribute("src"); video.load(); video = null; }
    };

    function placeholder(sign, my) {
      stage.innerHTML = `<div class="clip-ph" role="img" aria-label="Video pendiente de SAE para ${esc(sign.word)}">
        <span class="clip-ph-ring"></span><span class="clip-ph-ring r2"></span>
        <strong>${esc(opts.hideWord ? "?" : sign.word)}</strong>
        <small>Video pendiente de SAE</small></div>`;
      if (playing && !opts.loop) schedule(my);
    }
    function schedule(my) {
      clearTimeout(timer);
      timer = setTimeout(() => { if (my === token && opts.onEnd) opts.onEnd(); }, 1600 / speed);
    }

    function show(sign, options = {}) {
      clear();
      const my = ++token;
      current = sign; opts = options; playing = options.autoplay !== false;
      if (options.speed) speed = options.speed;
      stage.innerHTML = "";
      stage.classList.remove("is-real");
      video = document.createElement("video");
      video.muted = true; video.playsInline = true; video.loop = !!options.loop; video.preload = "auto";
      video.setAttribute("aria-label", `Seña de ${sign.word}`);
      video.onerror = () => { if (my === token) { clear(); placeholder(sign, my); } };
      video.onended = () => { if (my === token && !options.loop && opts.onEnd) opts.onEnd(); };
      video.oncanplay = () => { if (my === token) { video.playbackRate = speed; stage.classList.add("is-real"); } };
      video.src = window.LSFSigns.src(sign.id);
      stage.appendChild(video);
      if (playing) video.play().catch(() => {});
    }
    const pause = () => { playing = false; clearTimeout(timer); if (video) video.pause(); };
    const resume = () => {
      playing = true;
      if (video) { video.play().catch(() => {}); }
      else if (current && !opts.loop) schedule(token);
    };
    const replay = () => { if (current) show(current, { ...opts, autoplay: true }); };
    const setSpeed = value => { speed = value; if (video) video.playbackRate = value; };
    return { show, pause, resume, replay, setSpeed, isPlaying: () => playing, destroy: () => { token++; clear(); stage.innerHTML = ""; } };
  };
})();
