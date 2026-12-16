/* Efectos de clic: los botones y tarjetas "saltan" al tocarlos (con medida, y respetando "menos animaciones"). */
(() => {
  "use strict";
  const reduced = () => document.documentElement.dataset.motion === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SMALL = [
    { transform: "translateY(0) scale(1,1)" },
    { transform: "translateY(0) scale(1.07,.9)", offset: .2 },
    { transform: "translateY(-6px) scale(.97,1.06)", offset: .5 },
    { transform: "translateY(0) scale(1.03,.97)", offset: .8 },
    { transform: "translateY(0) scale(1,1)" }
  ];
  const BIG = [
    { transform: "translateY(0) scale(1,1)" },
    { transform: "translateY(0) scale(1.12,.86)", offset: .18 },
    { transform: "translateY(-18px) scale(.94,1.1)", offset: .5 },
    { transform: "translateY(0) scale(1.08,.92)", offset: .78 },
    { transform: "translateY(0) scale(1,1)" }
  ];
  const TARGETS = ".button, .nav-item, .mobile-tab, .route-node, .sg-card, .sg-cat, .sg-seg, .sg-mode, .tr-btn, .tr-chip, .tr-speed, .theme-toggle, .theme-option, .quiz-option, .chip, .challenge-chip, .lesson-close, .connect-button, .access-choice, .photo-edit-button";
  document.addEventListener("click", event => {
    if (reduced()) return;
    const el = event.target.closest(TARGETS);
    if (!el || el.disabled || el.classList.contains("is-locked")) return;
    const big = el.matches(".route-node, .tr-play, .theme-toggle");
    el.animate(big ? BIG : SMALL, { duration: big ? 520 : 340, easing: "cubic-bezier(.3,.7,.4,1)" });
  }, true);
})();
