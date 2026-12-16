(() => {
  "use strict";

  const ACCESS_STORAGE_KEY = "lsf-student-access-v1";
  let studentAccess = null;

  const catalog = {
    campus: [
      "Reynosa", "Río Bravo", "Matamoros", "McAllen", "Monterrey",
      "Ciudad de México", "Otra ciudad de Tamaulipas", "Otro estado", "Otro país"
    ],
    careers: [
      "Para hablar con mi familia", "Para hablar con mis amistades", "Por mi trabajo",
      "Por mi escuela", "Para ser aliado/a de la comunidad sorda", "Por curiosidad",
      "Quiero ser intérprete"
    ],
    certificates: [
      "Estoy empezando", "Conozco algunas señas", "Puedo mantener una charla corta"
    ],
    interests: ["Saludos", "Familia", "Comida", "Escuela", "Trabajo", "Salud", "Números", "Emociones"],
    groups: ["Con clases de SAE", "A mi ritmo en casa", "Con amistades", "Con mi familia", "En parejas de práctica", "Todavía no sé"],
    challenges: ["5 minutos al día", "15 minutos al día", "Fines de semana", "Con mi grupo"]
  };

  // Ilustración abstracta para cada equipo (SVG en línea, sin imágenes externas ni mascotas).
  const teamArt = (kind, bg) => {
    const shapes = {
      puente: `<path d="M12 74 A38 38 0 0 1 88 74" fill="none" stroke="#FFFDF5" stroke-width="11" stroke-linecap="round"/><path d="M26 74 A24 24 0 0 1 74 74" fill="none" stroke="#C8E600" stroke-width="9" stroke-linecap="round"/><rect x="6" y="74" width="88" height="12" rx="6" fill="#FFFDF5"/>`,
      amanecer: `<circle cx="50" cy="66" r="26" fill="#FFFDF5"/><g stroke="#FFFDF5" stroke-width="7" stroke-linecap="round"><path d="M50 22v10M18 36l7 7M82 36l-7 7M8 66h10M82 66h10"/></g><rect x="0" y="66" width="100" height="34" fill="${bg}"/><rect x="10" y="68" width="80" height="9" rx="4.5" fill="#FFFDF5"/>`,
      nopal: `<g fill="#FFFDF5"><ellipse cx="50" cy="74" rx="24" ry="19"/><ellipse cx="36" cy="48" rx="13" ry="19" transform="rotate(-14 36 48)"/><ellipse cx="65" cy="42" rx="13" ry="19" transform="rotate(14 65 42)"/><ellipse cx="72" cy="19" rx="8" ry="11" transform="rotate(22 72 19)"/></g><g fill="#C8E600"><circle cx="36" cy="44" r="2.6"/><circle cx="65" cy="38" r="2.6"/><circle cx="50" cy="72" r="2.6"/><circle cx="72" cy="17" r="2.2"/></g>`,
      atardecer: `<circle cx="50" cy="52" r="28" fill="#FFFDF5"/><g fill="${bg}"><rect x="14" y="54" width="72" height="5"/><rect x="14" y="64" width="72" height="5"/><rect x="14" y="74" width="72" height="5"/></g>`,
      horizonte: `<circle cx="72" cy="30" r="12" fill="#FFFDF5"/><path d="M0 62 Q25 42 50 62 T100 62 V100 H0Z" fill="#FFFDF5"/><path d="M0 80 Q25 62 50 80 T100 80 V100 H0Z" fill="#C8E600"/>`
    };
    return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${bg}"/>${shapes[kind]}</svg>`);
  };

  const fraternities = [
    { name: "Puentes", color: "#2E6E9E", members: 142, cities: 6, careers: 4, points: 1840, desc: "Conectan personas de lugares distintos y practican siempre en pareja.", image: teamArt("puente", "#2E6E9E"), imageAlt: "Ilustración abstracta de un puente" },
    { name: "Amaneceres", color: "#B8860B", members: 158, cities: 7, careers: 5, points: 1968, desc: "Constancia diaria: practican un poquito cada mañana y lo celebran juntos.", image: teamArt("amanecer", "#B8860B"), imageAlt: "Ilustración abstracta de un sol saliendo" },
    { name: "Nopales", color: "#1B7A56", members: 121, cities: 5, careers: 3, points: 1764, desc: "Pacientes y resistentes: avanzan despacio, pero lo aprendido se les queda.", image: teamArt("nopal", "#1B7A56"), imageAlt: "Ilustración abstracta de un nopal" },
    { name: "Atardeceres", color: "#C7451F", members: 137, cities: 6, careers: 4, points: 1821, desc: "Se juntan al final del día para repasar y celebrar lo aprendido.", image: teamArt("atardecer", "#C7451F"), imageAlt: "Ilustración abstracta de un sol poniente" },
    { name: "Horizontes", color: "#5A3FA6", members: 129, cities: 5, careers: 4, points: 1799, desc: "Curiosos: siempre quieren aprender una palabra más y descubrir un tema nuevo.", image: teamArt("horizonte", "#5A3FA6"), imageAlt: "Ilustración abstracta de un paisaje" }
  ];

  // Unidades de la ruta. Las palabras son una PROPUESTA por confirmar con SAE;
  // no incluyen descripciones de señas y los videos están pendientes de validación.
  const unitData = [
    { subject: "Unidad 1 · Saludos", summary: "Lo primero para empezar a conversar", words: "Hola · Adiós · Buenos días · Gracias · Por favor", detail: "3 lecciones de ejemplo", status: "live", code: "01", signs: ["Hola", "Adiós", "Buenos días", "Buenas tardes", "Buenas noches", "Gracias", "Por favor"] },
    { subject: "Unidad 2 · Presentarse", summary: "Decir quién eres y preguntar cómo está alguien", words: "Me llamo… · ¿Cómo estás? · Mucho gusto", detail: "En construcción", status: "upcoming", code: "02", signs: ["Me llamo…", "¿Cómo te llamas?", "¿Cómo estás?", "Mucho gusto"] },
    { subject: "Unidad 3 · Familia", summary: "Las personas de tu casa y tu comunidad", words: "Mamá · Papá · Hermano/a · Familia", detail: "Próximamente", status: "upcoming", code: "03", signs: ["Mamá", "Papá", "Hermano/a", "Familia"] }
  ];

  const fraternityChallenges = [
    { id: "daily5", title: "5 minutos hoy", desc: "Repasa durante 5 minutos las palabras de tu unidad y anota cuál se te hizo más difícil.", tag: "Constancia", points: 35 },
    { id: "pair", title: "Practica en pareja", desc: "Encuentra a alguien de otra ciudad y repasen juntos las palabras de una unidad durante 10 minutos.", tag: "Pareja", points: 50 },
    { id: "level-mix", title: "Niveles distintos", desc: "Forma una dupla con alguien de un nivel diferente al tuyo: una persona repasa lo que sabe y la otra pregunta lo que no.", tag: "Aprender juntos", points: 40 },
    { id: "three-people", title: "Una unidad, tres personas", desc: "Consigue que tres integrantes de tu equipo terminen la misma unidad esta semana.", tag: "Equipo", points: 65 }
  ];

  const challengeCompleted = new Set();
  const viralMissions = [
    { id: "espacio-estudio", title: "Foto de tu espacio de estudio", desc: "Muestra dónde practicas: tu libreta, tu escritorio o tu rincón favorito para aprender.", tag: "Foto", points: 40, media: "image" },
    { id: "video-presentacion", title: "Video: preséntate a tu equipo", desc: "Graba un video corto presentándote con lo que ya sabes. No necesita sonido y no tiene que ser perfecto.", tag: "Video", points: 80, media: "video" },
    { id: "ensena-casa", title: "Comparte con alguien de casa", desc: "Enséñale a alguien de tu familia una palabra que aprendiste y toma una foto del momento, con su permiso.", tag: "Familia", points: 50, media: "image" },
    { id: "pareja-video", title: "Video de práctica en pareja", desc: "Graba un video corto practicando con alguien de otra ciudad por videollamada, con permiso de ambas personas.", tag: "En pareja", points: 100, media: "video" },
    { id: "foto-equipo", title: "Tu equipo practicando", desc: "Reúne a tres personas de tu equipo en una captura de videollamada o en una foto grupal mientras repasan.", tag: "En equipo", points: 60, media: "image" },
    { id: "dibujo-unidad", title: "Dibuja lo aprendido", desc: "Haz un dibujo o collage con las palabras de una unidad, a tu estilo, y compártelo con tu equipo.", tag: "Creativo", points: 70, media: "image" }
  ];
    const viralMissionsCompleted = new Set();
  let activeMissionId = null;

  let currentTab = "classes";
  let profile = null;
  let currentStep = 1;
  const STORAGE_KEY = "lsf-prototype-state-v1";
  function loadSavedState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || typeof saved !== "object") return;
      if (saved.profile && typeof saved.profile.name === "string") profile = saved.profile;
      if (typeof saved.profilePhoto === "string") profilePhoto = saved.profilePhoto;
      if (Array.isArray(saved.connectedProfiles)) saved.connectedProfiles.forEach(id => connectedProfiles.add(id));
      if (saved.friendshipStreaks && typeof saved.friendshipStreaks === "object") Object.assign(friendshipStreaks, saved.friendshipStreaks);
      if (saved.directMessages && typeof saved.directMessages === "object") Object.assign(directMessages, saved.directMessages);
      if (Array.isArray(saved.viralMissionsCompleted)) saved.viralMissionsCompleted.forEach(id => viralMissionsCompleted.add(id));
      if (Array.isArray(saved.challengeCompleted)) saved.challengeCompleted.forEach(id => challengeCompleted.add(id));
      if (Array.isArray(saved.classChats) && saved.classChats.length) {
        classChats.splice(0, classChats.length, ...saved.classChats);
        activeChatId = saved.activeChatId || classChats[0].id;
      }
      if (saved.matchRevealed) { matchRevealed = true; matchStarted = false; }
    } catch (error) { console.warn("Lenguas Sin Fronteras: no se pudo recuperar el estado guardado.", error); }
  }
  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        profile, profilePhoto, connectedProfiles: [...connectedProfiles], friendshipStreaks, directMessages,
        viralMissionsCompleted: [...viralMissionsCompleted], challengeCompleted: [...challengeCompleted],
        classChats, activeChatId, matchRevealed
      }));
    } catch (error) { console.warn("Lenguas Sin Fronteras: no se pudo guardar el estado local.", error); }
  }
  let matchRevealed = false;
  let matchStarted = false;
  let profileModalReturnFocus = null;
  let matchTimer = null;
  let toastTimer = null;
  let campusFilter = "Todos";
  let careerFilter = "Todas";

  // Estado social simulado: solo existe mientras la app está abierta.
  let profilePhoto = null;
  let galleryPhotos = [];
  const connectedProfiles = new Set();
  const friendshipStreaks = {};
  const directMessages = {};

  const communityProfiles = [
    { id:"ana", name:"Ana Sofía", initials:"AS", campus:"Reynosa", career:"Por mi escuela", certificate:"Estoy empezando", interests:["Saludos","Emociones","Familia"], color:"#C8E600", bio:"Quiero poder saludar a mis compañeros sin barreras." },
    { id:"mateo", name:"Mateo Ríos", initials:"MR", campus:"Río Bravo", career:"Por mi trabajo", certificate:"Conozco algunas señas", interests:["Trabajo","Números","Saludos"], color:"#2E6E9E", bio:"Practico un ratito cada día y llevo mi libreta a todos lados." },
    { id:"valeria", name:"Valeria Cruz", initials:"VC", campus:"McAllen", career:"Para hablar con mi familia", certificate:"Estoy empezando", interests:["Familia","Comida","Salud"], color:"#1B7A56", bio:"Aprendo para platicar mejor en casa." },
    { id:"diego", name:"Diego Herrera", initials:"DH", campus:"Monterrey", career:"Por curiosidad", certificate:"Puedo mantener una charla corta", interests:["Escuela","Comida","Emociones"], color:"#C7451F", bio:"Me gusta repasar con videos y luego practicar en pareja." }
  ];
  const classChats = [
    {
      id: "saludos",
      name: "Saludos · grupo de práctica",
      relatedTo: "Unidad 1 · Saludos",
      description: "Dudas, repasos y ánimo para aprender las primeras palabras.",
      participants: 18,
      messages: [
        { author: "Ana Sofía", time: "5:42 pm", text: "¿Alguien repasa los saludos conmigo antes de la clase?" },
        { author: "Mateo Ríos", time: "5:46 pm", text: "Yo me apunto. Podemos hacer una videollamada corta." },
        { author: "Tú", time: "5:51 pm", text: "Va, propongo 15 minutos hoy en la tarde." }
      ]
    },
    {
      id: "presentarse",
      name: "Presentarse · Me llamo…",
      relatedTo: "Unidad 2 · Presentarse",
      description: "Un espacio para practicar cómo presentarnos, a nuestro ritmo.",
      participants: 12,
      messages: [
        { author: "Diego Herrera", time: "Ayer", text: "Armé una lista de palabras para repasar esta semana." },
        { author: "Valeria Cruz", time: "Ayer", text: "Gracias. Yo la comparto con mi familia para practicar juntos." }
      ]
    },
    {
      id: "familia",
      name: "Familia · repaso rápido",
      relatedTo: "Unidad 3 · Familia",
      description: "Preguntas rápidas y apoyo antes de empezar la unidad.",
      participants: 9,
      messages: [
        { author: "Valeria Cruz", time: "Lun", text: "¿Quién quiere hacer pareja de práctica para esta unidad?" },
        { author: "Ana Sofía", time: "Lun", text: "Yo. Me encantaría practicar con alguien de otra ciudad." }
      ]
    }
  ];
  let activeChatId = "saludos";
  let chatCreateReturnFocus = null;

  let deadlineTarget = Date.now() + (((3 * 24) + 14) * 60 * 60 * 1000);
  loadSavedState();

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  function boot() {
    // Cada módulo se inicia de forma independiente para que un fallo visual
    // no deje toda la interfaz inutilizable.
    const steps = [
      ["temas", initThemes],
      ["traductor", () => window.LSFTraductor && window.LSFTraductor.init()],
      ["señas", () => window.LSFSenas && window.LSFSenas.init()],
      ["acceso de alumno", initAccessGate],
      ["fecha", renderDate],
      ["navegación", initNavigation],
      ["modales", initModalControls],
      ["evidencias de misiones", initMissionModal],
      ["formulario", initProfileForm],
      ["clases", renderClasses],
      ["chats", renderClassChats],
      ["perfil", renderProfile],
      ["fraternidad", renderFraternity],
      ["comunidad", renderCommunity],
      ["retos", renderFraternityQualifier],
      ["misiones", renderCampusQualifier],
      ["contadores", startCountdowns],
      ["animaciones", observeRevealables]
    ];
    steps.forEach(([name, fn]) => {
      try { fn(); }
      catch (error) {
        console.error(`Lenguas Sin Fronteras · módulo ${name}:`, error);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }


  // ---- Temas de color (se guarda la elección en este navegador) ----
  const THEMES = [
    { id: "oceano", name: "Océano", note: "Azul · principal", colors: ["#0F3D91", "#6EC8FF", "#EEF3FB"] },
    { id: "bosque", name: "Bosque", note: "Verde y lima", colors: ["#00534C", "#C8E600", "#F5F3E9"] },
    { id: "azulsol", name: "Azul y Sol", note: "Azul con amarillo", colors: ["#1B3FA0", "#FFD23F", "#FFF8DD"] },
    { id: "sol", name: "Sol", note: "Claro y amarillo", colors: ["#7A4600", "#FFD23F", "#FFFBEA"] },
    { id: "atardecer", name: "Atardecer", note: "Rosa y naranja", colors: ["#8A1856", "#FFB347", "#FFF1EC"] },
    { id: "lavanda", name: "Lavanda", note: "Morado y lima", colors: ["#4B2AA0", "#C8F04A", "#F4F0FF"] },
    { id: "menta", name: "Menta", note: "Verde agua y coral", colors: ["#064E55", "#FF9E88", "#EAF8F4"] },
    { id: "noche", name: "Noche", note: "Modo oscuro", colors: ["#2749C1", "#6EC8FF", "#0C1322"] }
  ];
  function applyTheme(id) {
    const theme = THEMES.find(t => t.id === id) || THEMES[0];
    document.documentElement.setAttribute("data-theme", theme.id);
    try { localStorage.setItem("lsf-theme", theme.id); } catch (_) {}
    $$("#themeOptions .theme-option").forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.theme === theme.id)));
  }
  function initThemes() {
    const toggle = $("#themeToggle"), panel = $("#themePanel"), box = $("#themeOptions");
    if (!toggle || !panel || !box) return;
    box.innerHTML = THEMES.map(t => `<button type="button" class="theme-option" data-theme="${t.id}" aria-pressed="false"><span class="theme-swatch" aria-hidden="true">${t.colors.map(c => `<i style="background:${c}"></i>`).join("")}</span><span>${t.name}<small>${t.note}</small></span><span class="theme-check" aria-hidden="true">✓</span></button>`).join("");
    let saved = null;
    try { saved = localStorage.getItem("lsf-theme"); } catch (_) {}
    applyTheme(saved);
    // Interruptor para quien prefiera menos animaciones.
    const motion = document.createElement("button");
    motion.type = "button"; motion.className = "theme-motion";
    const paintMotion = () => { const off = document.documentElement.dataset.motion === "reduced"; motion.setAttribute("aria-pressed", String(off)); motion.innerHTML = `<span>Menos animaciones</span><span aria-hidden="true">${off ? "Sí" : "No"}</span>`; };
    motion.addEventListener("click", () => {
      const off = document.documentElement.dataset.motion !== "reduced";
      if (off) document.documentElement.setAttribute("data-motion", "reduced"); else document.documentElement.removeAttribute("data-motion");
      try { localStorage.setItem("lsf-motion", off ? "reduced" : "full"); } catch (_) {}
      paintMotion();
    });
    panel.appendChild(motion); paintMotion();
    const setOpen = open => { panel.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); };
    toggle.addEventListener("click", () => setOpen(panel.hidden));
    box.addEventListener("click", event => {
      const btn = event.target.closest("[data-theme]");
      if (!btn) return;
      applyTheme(btn.dataset.theme);
      toast(`Tema ${THEMES.find(t => t.id === btn.dataset.theme).name} activado.`);
    });
    document.addEventListener("click", event => { if (!panel.hidden && !event.target.closest("#themeSwitcher")) setOpen(false); });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && !panel.hidden) { setOpen(false); toggle.focus(); } });
  }

  function initAccessGate() {
    const gate = $("#accessGate");
    const app = $("#appShell");
    const mobileTabs = $(".mobile-tabs");
    try {
      const saved = JSON.parse(localStorage.getItem(ACCESS_STORAGE_KEY) || "null");
      if (saved && ["flex", "regular"].includes(saved.type)) studentAccess = saved;
    } catch (_) {}
    const radios = $$('input[name="studentType"]');
    radios.forEach(radio => radio.addEventListener("change", updateAccessFields));
    $("#accessForm").addEventListener("submit", event => {
      event.preventDefault();
      const type = $('input[name="studentType"]:checked')?.value || "regular";
      const className = $("#flexClassSelect").value;
      const enrollment = $("#flexEnrollment").value.trim().toUpperCase();
      const error = $("#accessError");
      if (type === "flex" && !className) {
        error.textContent = "Selecciona tu grupo de SAE.";
        error.hidden = false;
        $("#flexClassSelect").focus();
        return;
      }
      if (type === "flex" && !/^SAE-\d{4}$/.test(enrollment)) {
        error.textContent = "Escribe tu código de grupo con el formato SAE- seguido de 4 dígitos. Ejemplo: SAE-0001.";
        error.hidden = false;
        $("#flexEnrollment").focus();
        return;
      }
      studentAccess = { type, className: type === "flex" ? className : "", enrollment: type === "flex" ? enrollment : "" };
      try { localStorage.setItem(ACCESS_STORAGE_KEY, JSON.stringify(studentAccess)); } catch (_) {}
      applyAccess();
      gate.hidden = true;
      app.hidden = false;
      if (mobileTabs) mobileTabs.hidden = false;
      renderClasses();
      renderDate();
      toast(type === "flex" ? `Acceso con SAE configurado: ${className}.` : "Acceso para aprender por tu cuenta configurado.");
    });
    $("#changeAccessBtn")?.addEventListener("click", showAccessGate);
    document.addEventListener("click", event => {
      const communityButton = event.target.closest("[data-go-community]");
      if (communityButton) switchTab("community");
    });
    if (studentAccess) {
      $("#accessFlex").checked = studentAccess.type === "flex";
      $("#accessRegular").checked = studentAccess.type === "regular";
      if (studentAccess.className) $("#flexClassSelect").value = studentAccess.className;
      if (studentAccess.enrollment) $("#flexEnrollment").value = studentAccess.enrollment;
      gate.hidden = true;
      app.hidden = false;
      if (mobileTabs) mobileTabs.hidden = false;
      applyAccess();
    } else {
      app.hidden = true;
      if (mobileTabs) mobileTabs.hidden = true;
      gate.hidden = false;
    }
    updateAccessFields();
  }

  function updateAccessFields() {
    const type = $('input[name="studentType"]:checked')?.value || "regular";
    const flex = type === "flex";
    $("#flexAccessFields").hidden = !flex;
    $("#flexClassSelect").required = flex;
    $("#flexEnrollment").required = flex;
    $("#accessError").hidden = true;
  }

  function showAccessGate() {
    $("#accessGate").hidden = false;
    $("#appShell").hidden = true;
    $(".mobile-tabs").hidden = true;
    if (studentAccess) {
      $("#accessFlex").checked = studentAccess.type === "flex";
      $("#accessRegular").checked = studentAccess.type === "regular";
      $("#flexClassSelect").value = studentAccess.className || "";
      $("#flexEnrollment").value = studentAccess.enrollment || "";
      updateAccessFields();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function applyAccess() {
    const badge = $("#studentBadge");
    if (badge && studentAccess) {
      const accessLabel = studentAccess.type === "flex" ? `Con SAE · ${studentAccess.className}` : "Aprendiendo por mi cuenta";
      badge.title = accessLabel;
      badge.setAttribute("aria-label", accessLabel);
    }
  }

  function renderDate() {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short" }).format(now);
    $("#todayLabel").textContent = formatted.replace(".", "");
  }

  function renderClasses() {
    // La pestaña "Ruta" la dibuja ruta.js (lecciones en video).
    if (window.LSFRuta) window.LSFRuta.render();
  }

  function initMissionModal() {
    const input = $("#missionEvidenceInput");
    const consent = $("#missionConsent");
    const submit = $("#submitMissionEvidence");
    let fileOk = false;
    const refresh = () => { submit.disabled = !(fileOk && consent && consent.checked); };
    if (input) input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      const validType = file && (file.type.startsWith("image/") || file.type === "video/mp4" || file.type === "video/webm");
      const validSize = file && file.size <= 20 * 1024 * 1024;
      $("#missionEvidenceName").textContent = file ? file.name : "Ningún archivo seleccionado";
      fileOk = Boolean(validType && validSize);
      refresh();
      if (file && !validType) toast("Selecciona una imagen o video MP4/WebM.");
      if (file && validType && !validSize) toast("El archivo debe pesar 20 MB o menos.");
    });
    if (consent) consent.addEventListener("change", refresh);
    $$('[data-close-mission]').forEach(button => button.addEventListener('click', closeMissionModal));
    $("#missionModal").addEventListener("click", event => { if (event.target.id === "missionModal") closeMissionModal(); });
    submit.addEventListener("click", submitMissionEvidence);
  }

  function initNavigation() {
    $$('[data-tab]').forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
  }

  function switchTab(tab) {
    const allowed = ["classes", "translator", "signs", "profile", "fraternity", "community", "fraternity-qualifier", "campus-qualifier"];
    if (!allowed.includes(tab)) return;

    currentTab = tab;
    const meta = {
      classes: ["APRENDE PASO A PASO", "Ruta"],
      translator: ["ESCRIBE Y MIRA", "Traductor"],
      signs: ["LO QUE YA TENEMOS", "Diccionario"],
      profile: ["IDENTIDAD", "Mi Perfil"],
      fraternity: ["MATCHING", "Mi Equipo"],
      community: ["COMUNIDAD", "Comunidad"],
      "fraternity-qualifier": ["RETOS EN EQUIPO", "Retos de equipo"],
      "campus-qualifier": ["MISIONES DE PRÁCTICA", "Misiones y puntos"]
    };

    allowed.forEach(name => {
      const panel = $("#panel-" + name);
      if (!panel) return;
      const active = name === tab;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });

    $$('[role="tab"]').forEach(btn => {
      const active = btn.dataset.tab === tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    $("#sectionEyebrow").textContent = meta[tab][0];
    $("#sectionTitle").textContent = meta[tab][1];

    if (tab === "fraternity" && profile && !matchRevealed && !matchStarted) runMatch();
    if (tab === "campus-qualifier") renderCampusQualifier();
    if (tab === "classes") renderClasses();
  }


  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if ($$(".modal-backdrop").every(m => m.hidden)) document.body.classList.remove("modal-open");

    const focusTarget = modal.id === "profileModal" ? profileModalReturnFocus : chatCreateReturnFocus;
    if (focusTarget && document.contains(focusTarget)) focusTarget.focus();
    if (modal.id === "profileModal") profileModalReturnFocus = null;
    if (modal.id === "chatCreateModal") chatCreateReturnFocus = null;
  }

  function initModalControls() {
    document.addEventListener("click", event => {
      const closeButton = event.target.closest("[data-close-modal]");
      if (closeButton) {
        event.preventDefault();
        event.stopPropagation();
        closeModal(closeButton.closest(".modal-backdrop"));
        return;
      }
      if (event.target.classList.contains("modal-backdrop")) closeModal(event.target);
    });

    document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      const open = $$(".modal-backdrop").filter(m => !m.hidden);
      if (open.length) closeModal(open[open.length - 1]);
    });

    // Delegación centralizada: los formularios de chat se vuelven a dibujar
    // dinámicamente, así que sus eventos se controlan desde document.
    document.addEventListener("submit", event => {
      if (event.target.matches("[data-dm-form]")) {
        event.preventDefault();
        event.stopPropagation();
        sendDirectMessage(event.target);
      } else if (event.target.id === "chatComposer") {
        event.preventDefault();
        event.stopPropagation();
        sendChatMessage(event.target);
      } else if (event.target.id === "chatCreateForm") {
        event.preventDefault();
        event.stopPropagation();
        createChat();
      }
    }, true);

    document.addEventListener("click", event => {
      const openChat = event.target.closest("[data-open-chat]");
      if (openChat) {
        event.preventDefault();
        activeChatId = openChat.dataset.openChat;
        renderClassChats();
        persistState();
        return;
      }
      if (event.target.closest("#createChatBtn")) {
        event.preventDefault();
        openCreateChatModal(event.target.closest("#createChatBtn"));
      }
    });
  }

  function renderClassChats() {
    const root = $("#classChats");
    if (!root) return;
    const active = classChats.find(chat => chat.id === activeChatId) || classChats[0];
    if (!active) return;

    const relatedOptions = unitData.map(item => `<option value="${escapeAttr(item.subject)}">${escapeHtml(item.subject)}</option>`).join("");
    const messages = active.messages.map(message => {
      const mine = message.author === "Tú" || (profile && message.author === profile.name);
      return `<div class="chat-message ${mine ? "mine" : ""}">
        <div class="chat-message-meta"><strong>${escapeHtml(message.author)}</strong><span>${escapeHtml(message.time)}</span></div>
        <p>${escapeHtml(message.text)}</p>
      </div>`;
    }).join("");

    root.innerHTML = `
      <section class="class-chat-section">
        <div class="class-chat-head">
          <div>
            <p class="eyebrow">CHAT DE PRÁCTICA</p>
            <h2>Practica con tu grupo antes, durante y después de clase.</h2>
            <p>Los grupos pueden nacer desde una unidad, una clase de SAE o una idea. Crea los tuyos y mantén la conversación dentro de Lenguas Sin Fronteras.</p>
          </div>
          <button class="button primary" type="button" id="createChatBtn">+ Crear chat</button>
        </div>

        ${renderFriendshipStreaks()}
        <div class="class-chat-layout">
          <aside class="chat-list" aria-label="Tus chats">
            ${classChats.map(chat => `<button class="chat-list-item ${chat.id === active.id ? "is-active" : ""}" type="button" data-open-chat="${escapeAttr(chat.id)}">
              <span class="chat-list-icon">${escapeHtml(chat.name.substring(0,2).toUpperCase())}</span>
              <span class="chat-list-copy"><strong>${escapeHtml(chat.name)}</strong><small>${chat.participants} participantes · ${escapeHtml(chat.relatedTo)}</small></span>
            </button>`).join("")}
          </aside>

          <section class="chat-window" aria-label="Conversación activa">
            <header class="chat-window-head">
              <div>
                <p class="eyebrow">GRUPO</p>
                <h3>${escapeHtml(active.name)}</h3>
                <p>${escapeHtml(active.description)}</p>
              </div>
              <span class="chat-online">● ${active.participants} online</span>
            </header>
            <div class="chat-messages" id="chatMessages">${messages}</div>
            <form class="chat-composer" id="chatComposer">
              <label class="sr-only" for="chatMessageInput">Escribe un mensaje</label>
              <input class="text-input" id="chatMessageInput" maxlength="240" placeholder="Escribe un mensaje para el grupo…" autocomplete="off">
              <button class="button primary" type="submit">Enviar ↗</button>
            </form>
          </section>
        </div>
      </section>`;

    // Los clicks y envíos se atienden mediante delegación en initModalControls,
    // para que sigan funcionando después de cada render dinámico.

    const classSelect = $("#chatClassInput");
    if (classSelect && !classSelect.dataset.hydrated) {
      classSelect.innerHTML += relatedOptions;
      classSelect.dataset.hydrated = "true";
    }
  }

  function localDayKey(date = new Date()) {
    const y = date.getFullYear(), m = String(date.getMonth()+1).padStart(2,"0"), d = String(date.getDate()).padStart(2,"0");
    return `${y}-${m}-${d}`;
  }

  function renderFriendshipStreaks() {
    const friends = communityProfiles.filter(person => connectedProfiles.has(person.id));
    const today = localDayKey();
    const hasUnsent = friends.some(person => friendshipStreaks[person.id]?.lastSent !== today);
    const intro = !friends.length
      ? "Conecta con alguien en Comunidad para empezar tu primera racha."
      : hasUnsent ? "Tienes amistades esperando un mensaje hoy. Un hola también cuenta." : "¡Ya saludaste a tus amistades hoy! Mañana seguimos sumando.";
    const avatarInk = color => color === "#C8E600" ? "var(--ink-line)" : "#fff";
    // La mascota aún está en diseño: se deja un espacio estático (sin animación ni personaje).
    return `<section class="friend-streaks">
      <div class="streak-intro"><div class="streak-mascot-slot" role="img" aria-label="Espacio reservado para la mascota, próximamente">✦</div><div><p class="eyebrow">RACHAS DE AMISTAD</p><h3>¡Que no se enfríe la conexión!</h3><p>${intro}</p></div></div>
      <div class="streak-reward"><span>🏆</span><div><strong>Meta: 100 días de amistad</strong><small>Desbloquea el sello “Constructor/a de puentes” en tu perfil.</small></div><span class="reward-mark">100 🔥</span></div>
      ${friends.length ? `<div class="streak-friends">${friends.map(person => {
        const streak = friendshipStreaks[person.id] || {count:0,lastSent:null,messages:[]};
        const active = streak.lastSent === today;
        const msgs = directMessages[person.id] || [];
        return `<article class="streak-friend-card">
          <div class="streak-friend-head"><span class="streak-avatar" aria-hidden="true" style="--person-color:${person.color};--person-ink:${avatarInk(person.color)}">${escapeHtml(person.initials)}</span><div><strong>${escapeHtml(person.name)}</strong><small>${escapeHtml(person.campus)}</small></div><span class="streak-count">🔥 ${streak.count} días</span></div>
          <div class="streak-progress"><span style="width:${Math.min(100,(streak.count/100)*100)}%"></span></div>
          <small class="streak-status">${active ? "Mensaje enviado hoy" : streak.count ? "Envía un mensaje para mantener la racha" : "Inicia una racha con un saludo"}</small>
          <div class="streak-last-messages">${msgs.slice(-2).map(m=>`<p><b>${escapeHtml(m.author)}:</b> ${escapeHtml(m.text)}</p>`).join("")}</div>
          <form class="streak-message-form" data-dm-form="${person.id}"><input name="message" maxlength="180" placeholder="Escribe un mensaje…" aria-label="Mensaje para ${escapeAttr(person.name)}" required><button class="button primary" type="submit">Enviar ↗</button></form>
          ${streak.count >= 100 ? `<div class="streak-coupon"><strong>🎉 ¡Sello desbloqueado!</strong><span>PUENTE100 · Sello demo</span></div>` : `<small class="streak-milestone">${Math.max(0,100-streak.count)} días para tu sello</small>`}
        </article>`;
      }).join("")}</div>` : `<div class="streak-empty">Conecta con alguien en Comunidad para comenzar tu primera racha. Un saludo diario también cuenta.</div>`}
      <p class="streak-disclaimer">Las rachas y el sello son una simulación local del prototipo. En una versión real, los mensajes de ambas personas y la recompensa requerirían sincronización y reglas antifraude.</p>
    </section>`;
  }

  function sendDirectMessage(form) {
    const id = form.dataset.dmForm;
    const input = form.elements.message;
    const message = input?.value.trim();
    if (!message) return;
    const person = communityProfiles.find(p => p.id === id);
    if (!person || !connectedProfiles.has(id)) { toast("Primero necesitas conectar con esta persona."); return; }
    const today = localDayKey();
    const streak = friendshipStreaks[id] || { count:0, lastSent:null };
    if (streak.lastSent !== today) {
      const yesterday = localDayKey(new Date(Date.now()-86400000));
      streak.count = streak.lastSent === yesterday ? streak.count + 1 : 1;
      streak.lastSent = today;
    }
    friendshipStreaks[id] = streak;
    directMessages[id] ||= [];
    directMessages[id].push({author:profile?.name || "Tú", text:message, date:today});
    persistState();
    renderClassChats();
    toast(streak.count >= 100 ? "¡Racha de 100 días! Sello demo desbloqueado." : `Mensaje enviado. Racha con ${person.name}: ${streak.count} días 🔥`);
  }

  function sendChatMessage(form) {
    const input = $("#chatMessageInput", form);
    const message = input?.value.trim();
    if (!message) {
      input?.focus();
      return;
    }
    const current = classChats.find(chat => chat.id === activeChatId);
    if (!current) {
      toast("Selecciona un chat para enviar tu mensaje.");
      return;
    }
    current.messages.push({
      author: profile?.name || "Tú",
      time: new Date().toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" }),
      text: message
    });
    renderClassChats();
    persistState();
    window.setTimeout(() => $("#chatMessageInput")?.focus(), 0);
  }

  function openCreateChatModal(trigger = null) {
    chatCreateReturnFocus = trigger || document.activeElement;
    const modal = $("#chatCreateModal");
    $("#chatCreateForm").reset();
    $("#chatCreateError").textContent = "";
    const classSelect = $("#chatClassInput");
    classSelect.innerHTML = `<option value="General">General · Comunidad</option>` + unitData.map(item => `<option value="${escapeAttr(item.subject)}">${escapeHtml(item.subject)}</option>`).join("");
    modal.hidden = false;
    document.body.classList.add("modal-open");
    window.setTimeout(() => $("#chatNameInput")?.focus(), 30);
  }

  function createChat() {
    const name = $("#chatNameInput").value.trim();
    const relatedTo = $("#chatClassInput").value;
    const description = $("#chatDescriptionInput").value.trim() || "Chat creado para practicar y organizar el repaso.";
    if (!name) {
      $("#chatCreateError").textContent = "Escribe un nombre para el chat.";
      return;
    }
    const id = `chat-${Date.now()}`;
    classChats.unshift({
      id,
      name,
      relatedTo,
      description,
      participants: 1,
      messages: [{ author: profile?.name || "Tú", time: "Ahora", text: "¡Chat creado! Aquí podemos empezar." }]
    });
    activeChatId = id;
    closeModal($("#chatCreateModal"));
    renderClassChats();
    persistState();
    toast(`Chat “${name}” creado.`);
  }

  function renderProfile() {
    const root = $("#profileView");
    if (!profile) {
      root.innerHTML = `
        <div class="panel-empty">
          <div class="empty-inner">
            <div class="empty-art" aria-hidden="true">LS</div>
            <p class="eyebrow">TU ESPACIO EN LA COMUNIDAD</p>
            <h2>Aquí todavía<br>no hay perfil.</h2>
            <p>Crea una ficha rápida para que Lenguas Sin Fronteras conozca tu ciudad, tu motivo y lo que quieres aprender. Después podremos proponerte un equipo de estudio.</p>
            <button class="button primary" type="button" id="createProfileBtn">Crear mi perfil ✦</button>
          </div>
        </div>`;
      $("#createProfileBtn").addEventListener("click", () => openProfileModal($("#createProfileBtn")));
      updateHeaderIdentity();
      return;
    }

    root.innerHTML = `
      <div class="profile-summary">
        <div class="profile-hero">
          <div class="profile-top">
            <div class="avatar avatar-xl">${profilePhoto ? `<img class="avatar-image" src="${escapeAttr(profilePhoto)}" alt="Foto de perfil">` : escapeHtml(profile.initials)}</div>
            <div>
              <p class="eyebrow" style="color:var(--acid)">PERFIL ACTIVO</p>
              <h2 class="profile-name">${escapeHtml(profile.name)}</h2>
              <p class="profile-campus">${profile.campuses.map(escapeHtml).join(" · ")}</p>
            </div>
          </div>
          <div style="margin-top:22px;position:relative;z-index:1"><span class="sticker tilt-right">${escapeHtml(profile.certificate)}</span></div>
        </div>
        <div class="profile-body">
          <div class="profile-section"><h3>Mi motivo</h3><div class="chip-list">${profile.careers.map(x => `<span class="pill">${escapeHtml(x)}</span>`).join("")}</div></div>
          <div class="profile-section"><h3>Temas que quiero aprender</h3><div class="chip-list">${profile.interests.map(x => `<span class="pill">${escapeHtml(x)}</span>`).join("")}</div></div>
          <div class="profile-section"><h3>Cómo prefiero aprender</h3><div class="chip-list">${profile.groups.map(x => `<span class="pill">${escapeHtml(x)}</span>`).join("")}</div></div>
          <div class="profile-section"><h3>Ritmo de práctica</h3><div class="chip-list"><span class="sticker tilt-left">${escapeHtml(profile.challenge)}</span></div></div>
          <div class="profile-actions">
            <button class="button secondary" type="button" id="editProfileBtn">Editar perfil</button>
            <button class="button primary" type="button" id="goMatchBtn">Ver mi equipo ✦</button>
          </div>
        </div>
      </div>`;

    $("#editProfileBtn").addEventListener("click", () => openProfileModal($("#editProfileBtn")));
    $("#goMatchBtn").addEventListener("click", () => {
      switchTab("fraternity");
      if (profile && !matchStarted && !matchRevealed) runMatch();
    });
    updateHeaderIdentity();
  }

  function updateHeaderIdentity() {
    $("#headerStudentName").textContent = profile ? profile.name.split(" ")[0] : "Invitado";
    if(profilePhoto){
      $("#headerAvatar").innerHTML = `<img class="avatar-image" src="${escapeAttr(profilePhoto)}" alt="">`;
      $("#headerAvatar").style.background = "var(--ink)";
      $("#headerAvatar").style.color = "var(--white)";
    } else {
      $("#headerAvatar").textContent = profile ? profile.initials : "LS";
      $("#headerAvatar").style.background = profile ? "var(--acid)" : "var(--ink)";
      $("#headerAvatar").style.color = profile ? "var(--ink)" : "var(--white)";
    }
  }

  function initProfileForm() {
    renderChipGroup("#campusChips", catalog.campus, { single: true });
    renderChipGroup("#careerChips", catalog.careers, { single: true });
    renderChipGroup("#certificateChips", catalog.certificates, { single: true });
    renderChipGroup("#interestChips", catalog.interests, { single: false });
    renderChipGroup("#groupChips", catalog.groups, { single: false });
    renderChallengeGroup();

    $("#prevStep").addEventListener("click", () => currentStep > 1 ? setStep(currentStep - 1) : closeModal($("#profileModal")));
    $("#nextStep").addEventListener("click", () => {
      if (validateStep(currentStep) && currentStep < 3) setStep(currentStep + 1);
    });
    $("#profileForm").addEventListener("submit", event => {
      event.preventDefault();
      if (currentStep === 3 && validateStep(3)) saveProfile();
    });
  }

  function renderChipGroup(selector, items, options = {}) {
    const root = $(selector);
    if (!root) {
      console.warn(`No se encontró el contenedor de opciones: ${selector}`);
      return;
    }
    const single = Boolean(options.single);
    root.innerHTML = items.map(item => `<button class="chip" type="button" ${single ? 'data-single="true"' : 'data-multi="true"'} data-value="${escapeAttr(item)}" aria-pressed="false">${escapeHtml(item)}</button>`).join("");

    $$(".chip", root).forEach(chip => chip.addEventListener("click", () => {
      if (single) {
        $$(".chip", root).forEach(c => { c.classList.remove("is-selected"); c.setAttribute("aria-pressed", "false"); });
        chip.classList.add("is-selected");
        chip.setAttribute("aria-pressed", "true");
      } else {
        const selected = chip.classList.toggle("is-selected");
        chip.setAttribute("aria-pressed", String(selected));
      }
    }));
  }

  function renderChallengeGroup() {
    const root = $("#challengeChips");
    const subcopy = {
      "5 minutos al día": "Pequeño, constante, sin presión.",
      "15 minutos al día": "Un avance sólido cada día.",
      "Fines de semana": "Sesiones más largas cuando hay tiempo.",
      "Con mi grupo": "Aprender acompañado/a."
    };
    root.innerHTML = catalog.challenges.map(item => `<button class="challenge-chip" type="button" data-single="true" data-value="${escapeAttr(item)}" aria-pressed="false">${escapeHtml(item)}<small>${escapeHtml(subcopy[item])}</small></button>`).join("");
    $$(".challenge-chip", root).forEach(chip => chip.addEventListener("click", () => {
      $$(".challenge-chip", root).forEach(c => { c.classList.remove("is-selected"); c.setAttribute("aria-pressed", "false"); });
      chip.classList.add("is-selected");
      chip.setAttribute("aria-pressed", "true");
    }));
  }

  function openProfileModal(trigger = null) {
    const modal = $("#profileModal");
    profileModalReturnFocus = trigger || document.activeElement;
    hydrateProfileForm();
    setStep(1);
    modal.hidden = false;
    document.body.classList.add("modal-open");
    window.setTimeout(() => $("#nameInput").focus(), 50);
  }

  function hydrateProfileForm() {
    $("#nameInput").value = profile?.name || "";
    selectValues("#campusChips", profile?.campuses?.slice(0, 1) || []);
    selectValues("#careerChips", profile?.careers?.slice(0, 1) || []);
    selectValues("#certificateChips", profile?.certificate ? [profile.certificate] : []);
    selectValues("#interestChips", profile?.interests || []);
    selectValues("#groupChips", profile?.groups || []);
    selectValues("#challengeChips", profile?.challenge ? [profile.challenge] : []);
    clearErrors();
  }

  function selectValues(selector, values) {
    $$(selector + " [data-value]").forEach(btn => {
      const selected = values.includes(btn.dataset.value);
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });
  }

  function getSelected(selector) {
    return $$(selector + " .is-selected").map(x => x.dataset.value);
  }

  function validateStep(step) {
    clearErrors();
    if (step === 1) {
      const name = $("#nameInput").value.trim();
      const campuses = getSelected("#campusChips");
      const careers = getSelected("#careerChips");
      if (!name) return showError("step1Error", "Escribe tu nombre para continuar.");
      if (!campuses.length) return showError("step1Error", "Selecciona tu ciudad.");
      if (!careers.length) return showError("step1Error", "Cuéntanos por qué quieres aprender LSM.");
    }
    if (step === 2) {
      if (!getSelected("#certificateChips").length) return showError("step2Error", "Elige tu nivel actual.");
      if (!getSelected("#interestChips").length) return showError("step2Error", "Selecciona al menos un tema.");
      if (!getSelected("#groupChips").length) return showError("step2Error", "Selecciona al menos una forma de aprender.");
    }
    if (step === 3 && !getSelected("#challengeChips").length) return showError("step3Error", "Elige tu ritmo de práctica.");
    return true;
  }

  function showError(id, message) {
    const error = $("#" + id);
    if (error) error.textContent = message;
    return false;
  }

  function clearErrors() { $$(".form-error").forEach(el => el.textContent = ""); }

  function setStep(step) {
    currentStep = Math.min(3, Math.max(1, step));
    $$(".form-step").forEach(section => section.classList.toggle("is-active", Number(section.dataset.step) === currentStep));
    $("#currentStep").textContent = String(currentStep);
    $("#progressBar").style.width = `${currentStep * 33.333}%`;
    $("#prevStep").textContent = currentStep === 1 ? "Cancelar" : "Atrás";
    $("#nextStep").hidden = currentStep === 3;
    $("#saveProfile").hidden = currentStep !== 3;
    $("#saveProfile").disabled = currentStep !== 3;
    clearErrors();
  }

  function saveProfile() {
    const name = $("#nameInput").value.trim();
    const initials = name.split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "LS";
    profile = {
      name,
      initials,
      campuses: [getSelected("#campusChips")[0]],
      careers: [getSelected("#careerChips")[0]],
      certificate: getSelected("#certificateChips")[0],
      interests: getSelected("#interestChips"),
      groups: getSelected("#groupChips"),
      challenge: getSelected("#challengeChips")[0]
    };

    matchRevealed = false;
    matchStarted = false;
    challengeCompleted.clear();

    closeModal($("#profileModal"));
    renderProfile();
    renderFraternity();
    renderCommunity();
    renderFraternityQualifier();
    renderCampusQualifier();
    updateHeaderIdentity();
    persistState();

    switchTab("fraternity");
    runMatch();
    toast("Perfil creado. Calculando tu equipo de estudio...");
  }


  function renderCommunity() {
    const root = $("#communityView");
    if (!root) return;

    if (!profile) {
      root.innerHTML = `
        <div class="dark-section community-empty">
          <div class="match-lock">
            <div class="blocker-icon">◎</div>
            <div>
              <p class="eyebrow" style="color:var(--acid)">COMUNIDAD</p>
              <h2>Primero crea<br>tu perfil.</h2>
              <p>Tu ficha será la base para descubrir personas con quienes practicar, enviar conexiones y compartir momentos de tu aprendizaje.</p>
              <button class="button primary" type="button" id="goProfileCommunity">Crear mi perfil</button>
            </div>
          </div>
        </div>`;
      $("#goProfileCommunity").addEventListener("click", () => { switchTab("profile"); openProfileModal($("#goProfileCommunity")); });
      return;
    }

    root.innerHTML = `
      <div class="community-layout">
        <section class="community-hero dark-block">
          <div>
            <p class="eyebrow" style="color:var(--acid)">COMUNIDAD · LENGUAS SIN FRONTERAS</p>
            <h2>No importa dónde vivas.<br>Encuentra con quién practicar.</h2>
            <p>Descubre personas por temas, motivos, niveles y ciudades. Conecta primero; la práctica sucede después.</p>
            <button class="button primary" type="button" id="scrollPeopleBtn">Conocer personas ↓</button>
          </div>
          <div class="community-hero-art" aria-hidden="true"><span>◎</span><span>✦</span><span>◌</span></div>
        </section>

        <section class="social-profile-card">
          <div class="social-profile-head">
            <div class="social-avatar-wrap">
              <div class="social-avatar" id="mySocialAvatar">${profilePhoto ? `<img src="${escapeAttr(profilePhoto)}" alt="Foto de perfil de ${escapeAttr(profile.name)}">` : escapeHtml(profile.initials)}</div>
              <button class="photo-edit-button" type="button" id="changeProfilePhoto" aria-label="Cambiar foto de perfil">+</button>
            </div>
            <div class="social-profile-copy">
              <p class="eyebrow">MI ESPACIO</p>
              <h3>${escapeHtml(profile.name)}</h3>
              <p>${escapeHtml(profile.campuses[0])} · ${escapeHtml(profile.careers[0])}</p>
            </div>
            <label class="button secondary upload-button">Subir foto de perfil<input id="profilePhotoInput" type="file" accept="image/*" hidden></label>
          </div>
          <div class="social-stats">
            <div><strong>${galleryPhotos.length}</strong><span>fotos</span></div>
            <div><strong>${connectedProfiles.size}</strong><span>conexiones</span></div>
            <div><strong>${profile.interests.length}</strong><span>temas</span></div>
          </div>
        </section>

        <section class="community-section" id="peopleSection">
          <div class="section-intro"><div><p class="eyebrow">DESCUBRIR</p><h2>Personas con quienes podrías practicar</h2></div><span class="sticker tilt-right">PRÁCTICA EN PAREJA</span></div>
          <div class="people-grid">
            ${communityProfiles.map(person => { const connected=connectedProfiles.has(person.id); return `
              <article class="person-card">
                <div class="person-card-top"><div class="person-avatar" style="--person-color:${person.color}">${person.initials}</div><span class="connection-status">${connected ? "✓ Conectado" : "Disponible"}</span></div>
                <h3>${escapeHtml(person.name)}</h3><p class="person-meta">${escapeHtml(person.campus)} · ${escapeHtml(person.career)}</p>
                <span class="mini-sticker">${escapeHtml(person.certificate)}</span>
                <p class="person-bio">${escapeHtml(person.bio)}</p>
                <div class="chip-list">${person.interests.map(x=>`<span class="pill">${escapeHtml(x)}</span>`).join("")}</div>
                <button class="button ${connected ? "secondary" : "primary"} connect-button" type="button" data-connect="${person.id}">${connected ? "✓ Conectado" : "Conectar"}</button>
              </article>`; }).join("")}
          </div>
          <p class="explorer-disclaimer">Perfiles de demostración: son personas ficticias para mostrar cómo funcionaría la comunidad.</p>
        </section>

        <section class="photo-wall-section">
          <div class="section-intro"><div><p class="eyebrow">MI GALERÍA</p><h2>Comparte momentos de tu aprendizaje</h2></div><label class="button primary upload-button">+ Añadir fotos<input id="galleryInput" type="file" accept="image/*" multiple hidden></label></div>
          <div class="photo-wall" id="photoWall">
            ${galleryPhotos.length ? galleryPhotos.map((src,index)=>`<figure class="user-photo"><img src="${escapeAttr(src)}" alt="Foto de mi galería ${index+1}"><button type="button" class="photo-remove" data-remove-photo="${index}" aria-label="Eliminar foto">×</button></figure>`).join("") : `<div class="photo-empty"><span>✦</span><strong>Tu galería está esperando historias.</strong><p>Sube fotos de tus apuntes, tus logros o tus prácticas. Pide permiso a quienes aparezcan.</p></div>`}
          </div>
        </section>
      </div>`;

    $("#profilePhotoInput").addEventListener("change", handleProfilePhoto);
    $("#changeProfilePhoto").addEventListener("click", () => $("#profilePhotoInput").click());
    $("#galleryInput").addEventListener("change", handleGalleryUpload);
    $("#scrollPeopleBtn").addEventListener("click", () => $("#peopleSection")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    $$('[data-connect]').forEach(btn=>btn.addEventListener("click",()=>{
      const id=btn.dataset.connect;
      if(connectedProfiles.has(id)){ connectedProfiles.delete(id); toast("Conexión eliminada."); }
      else { connectedProfiles.add(id); const person=communityProfiles.find(p=>p.id===id); toast(`Conexión enviada a ${person ? person.name : "este perfil"}.`); }
      renderCommunity();
      renderClassChats();
      persistState();
    }));
    $$('[data-remove-photo]').forEach(btn=>btn.addEventListener("click",()=>{ galleryPhotos.splice(Number(btn.dataset.removePhoto),1); renderCommunity(); }));
  }

  function handleProfilePhoto(event) {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) { toast("Selecciona una imagen válida."); return; }
    if (file.size > 5 * 1024 * 1024) { toast("La foto de perfil debe pesar menos de 5 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      profilePhoto = String(reader.result || "");
      renderCommunity();
      renderProfile();
      updateHeaderIdentity();
      persistState();
      toast("Foto de perfil actualizada.");
    };
    reader.onerror = () => toast("No se pudo leer la foto. Intenta con otra imagen.");
    reader.readAsDataURL(file);
  }

  function handleGalleryUpload(event) {
    const files=[...(event.target.files||[])].filter(file=>file.type.startsWith("image/"));
    if(!files.length)return;
    const remaining=Math.max(0,12-galleryPhotos.length);
    files.slice(0,remaining).forEach(file=>{ if(file.size<=8*1024*1024) galleryPhotos.push(URL.createObjectURL(file)); });
    renderCommunity();
    toast(files.length>remaining ? "Galería limitada a 12 fotos en este prototipo." : `${Math.min(files.length,remaining)} foto(s) añadida(s) a tu galería.`);
  }

  function renderFraternity() {
    const root = $("#fraternityView");
    if (!profile) {
      root.innerHTML = `
        <div class="dark-section">
          <div class="match-lock">
            <div class="blocker-icon">✦</div>
            <div>
              <p class="eyebrow" style="color:var(--acid)">EQUIPO EN ESPERA</p>
              <h2>Completa tu perfil<br>para ver tu equipo.</h2>
              <p>Necesitamos unas cuantas pistas: ciudad, motivo, temas y cómo te gusta practicar. Después, el algoritmo simulado hará el resto.</p>
              <button class="button primary" type="button" id="goProfileFromMatch">Completar mi perfil</button>
            </div>
          </div>
        </div>`;
      $("#goProfileFromMatch").addEventListener("click", () => { switchTab("profile"); openProfileModal($("#goProfileFromMatch")); });
      return;
    }

    if (!matchRevealed) {
      root.innerHTML = `
        <div class="matching-shell">
          <div class="matching-stage">
            <div>
              <div class="scanner"><div class="scanner-core">LS</div></div>
              <div class="matching-copy">
                <p class="eyebrow">ALGORITMO LENGUAS SIN FRONTERAS</p>
                <h3>${matchStarted ? "Calculando tu equipo..." : "Preparando tu equipo..."}</h3>
                <p>Conectamos tus pistas con personas, motivos y ciudades compatibles.</p>
              </div>
            </div>
          </div>
        </div>`;
      if (matchStarted) {
        clearTimeout(matchTimer);
        matchTimer = window.setTimeout(revealMatch, 2500);
      }
      return;
    }

    const winner = fraternities[1];
    root.innerHTML = `
      <div class="reveal-wrap">
        <div class="confetti-field" id="confettiField" aria-hidden="true"></div>
        <div class="fraternity-card" style="--fraternity-color:${winner.color}">
          <div class="fraternity-accent"></div>
          <div class="fraternity-main">
            <div class="fraternity-top">
              <div class="fraternity-avatar photo-avatar"><img src="${escapeAttr(winner.image)}" alt="${escapeAttr(winner.imageAlt)}"></div>
              <div class="affinity-sticker"><div class="affinity-number" data-counter="92">0%</div><div class="affinity-caption">de afinidad</div></div>
            </div>
            <p class="eyebrow" style="margin-top:20px">TU EQUIPO</p>
            <h2>${winner.name}</h2>
            <p class="fraternity-desc">${winner.desc}</p>
            <div class="fraternity-stats">
              <div class="stat-card"><span class="stat-number" data-counter="${winner.members}">0</span><span class="stat-label">miembros</span></div>
              <div class="stat-card"><span class="stat-number" data-counter="${winner.cities}">0</span><span class="stat-label">ciudades</span></div>
              <div class="stat-card"><span class="stat-number" data-counter="${winner.careers}">0</span><span class="stat-label">temas</span></div>
            </div>
            <div class="chip-list">
              ${profile.campuses.slice(0,3).map(c => `<span class="pill">${escapeHtml(c)}</span>`).join("")}
              ${profile.careers.slice(0,2).map(c => `<span class="pill">${escapeHtml(c)}</span>`).join("")}
            </div>
            <div class="sticky-countdown"><span>Quedan para confirmar tu equipo</span><span class="sticky-time" id="fraternityDeadline">--d --h --m</span></div>
            <div class="profile-actions"><button class="button gold" type="button" id="joinFraternityBtn">Unirme al equipo</button></div>
            <div class="ranking-section">
              <div class="ranking-head"><div><p class="eyebrow">RETO DE EQUIPOS</p><h3>Marcador general</h3></div><span class="sticker tilt-right">TOP 5</span></div>
              <div class="leaderboard-chart" role="img" aria-label="Gráfica de puntos por equipo. ${[...fraternities].sort((a,b)=>b.points-a.points).map(f=>`${f.name}: ${f.points} puntos`).join("; ")}">
                <div class="leaderboard-chart-head"><span>Comparativa de puntos</span><small>PUNTOS TOTALES</small></div>
                ${[...fraternities].sort((a,b)=>b.points-a.points).map((f,i)=>`<div class="leaderboard-bar-row"><div class="leaderboard-bar-label"><span>${i+1}. ${escapeHtml(f.name)}</span><strong>${f.points.toLocaleString("es-MX")}</strong></div><div class="leaderboard-bar-track"><span style="width:${Math.round(f.points/Math.max(...fraternities.map(team=>team.points))*100)}%;--bar-color:${f.color}"></span></div></div>`).join("")}
              </div>
              <div class="ranking">${[...fraternities].sort((a,b) => b.points-a.points).map((f,i) => `
                <div class="rank-item ${f.name === winner.name ? "is-user" : ""}">
                  <div class="rank-number">${i+1}</div>
                  <div><span class="rank-dot" style="--rank-color:${f.color}"></span><span class="rank-name">${f.name}${f.name === winner.name ? " · TÚ" : ""}</span></div>
                  <div class="rank-points" data-counter="${f.points}">0</div>
                </div>`).join("")}</div>
            </div>
          </div>
        </div>
      </div>`;

    $("#joinFraternityBtn").addEventListener("click", () => {
      toast(`¡Solicitud registrada! Tu lugar en ${winner.name} quedó marcado.`);
      $("#joinFraternityBtn").textContent = "✓ Unido al equipo";
      $("#joinFraternityBtn").disabled = true;
    });
    // Explorador interactivo de todos los equipos (miembros de demostración).
    const explorerMembers = {
      "Puentes": [
        { name: "Ana Sofía", campus: "Reynosa", career: "Por mi escuela", interests: "Saludos · Emociones" },
        { name: "Diego Torres", campus: "Monterrey", career: "Por curiosidad", interests: "Comida · Escuela" },
        { name: "Sofía Méndez", campus: "McAllen", career: "Con amistades", interests: "Familia · Saludos" }
      ],
      "Amaneceres": [
        { name: "Valeria Cruz", campus: "Reynosa", career: "Para hablar con mi familia", interests: "Familia · Comida" },
        { name: "Mateo Flores", campus: "Río Bravo", career: "Por mi trabajo", interests: "Trabajo · Números" },
        { name: "Camila Reyes", campus: "Matamoros", career: "Aliada de la comunidad sorda", interests: "Salud · Saludos" }
      ],
      "Nopales": [
        { name: "Emilia Soto", campus: "Reynosa", career: "Por curiosidad", interests: "Emociones · Escuela" },
        { name: "Santiago León", campus: "Otro estado", career: "Por mi trabajo", interests: "Trabajo · Saludos" },
        { name: "Renata Gil", campus: "Monterrey", career: "Para hablar con mi familia", interests: "Familia · Comida" }
      ],
      "Atardeceres": [
        { name: "Daniela Ríos", campus: "Reynosa", career: "Por mi escuela", interests: "Escuela · Números" },
        { name: "Gael Navarro", campus: "Río Bravo", career: "Con amistades", interests: "Saludos · Emociones" },
        { name: "Regina Luna", campus: "Ciudad de México", career: "Quiero ser intérprete", interests: "Salud · Familia" }
      ],
      "Horizontes": [
        { name: "Andrea Campos", campus: "Matamoros", career: "Por curiosidad", interests: "Comida · Números" },
        { name: "Nicolás Vega", campus: "McAllen", career: "Por mi trabajo", interests: "Trabajo · Escuela" },
        { name: "Mariana Solís", campus: "Reynosa", career: "Para hablar con mi familia", interests: "Familia · Emociones" }
      ]
    };
    const initialsOf = fullName => fullName.split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
    const explorer = document.createElement("section");
    explorer.className = "fraternity-explorer";
    explorer.innerHTML = `
      <div class="explorer-heading"><p class="eyebrow">EXPLORA LA COMUNIDAD</p><h3>Conoce los equipos</h3><p>Abre cada equipo para descubrir su estilo de aprender y algunos perfiles de ejemplo.</p></div>
      <div class="fraternity-explorer-grid">${fraternities.map((f,i)=>`<button type="button" class="explorer-team ${f.name===winner.name?'is-selected':''}" data-explore-fraternity="${escapeAttr(f.name)}" style="--fraternity-color:${f.color}" aria-pressed="${f.name===winner.name}"><img src="${escapeAttr(f.image)}" alt=""/><span><strong>${escapeHtml(f.name)}</strong><small>${f.members} miembros · ${f.cities} ciudades</small></span><b aria-hidden="true">↗</b></button>`).join("")}</div>
      <div class="fraternity-detail" id="fraternityDetail" aria-live="polite"></div>`;
    root.appendChild(explorer);
    function showFraternityDetail(name) {
      const f = fraternities.find(item => item.name === name) || fraternities[0];
      const members = explorerMembers[f.name] || [];
      const trait = { "Puentes": "Conexión", "Amaneceres": "Constancia", "Nopales": "Paciencia", "Atardeceres": "Repaso", "Horizontes": "Curiosidad" }[f.name] || "Equipo";
      const detail = explorer.querySelector("#fraternityDetail");
      detail.style.setProperty("--fraternity-color", f.color);
      detail.innerHTML = `<div class="fraternity-detail-head"><img src="${escapeAttr(f.image)}" alt=""/><div><p class="eyebrow">PERFIL DE EQUIPO</p><h4>${escapeHtml(f.name)}</h4><p>${escapeHtml(f.desc)}</p></div></div>
        <div class="fraternity-detail-stats"><div><strong>${f.members}</strong><span>miembros registrados*</span></div><div><strong>${f.cities}</strong><span>ciudades</span></div><div><strong>${f.careers}</strong><span>temas</span></div><div><strong>${f.points.toLocaleString("es-MX")}</strong><span>puntos actuales</span></div></div>
        <div class="fraternity-traits"><span>✦ ${trait}</span><span>✦ Práctica en equipo</span><span>✦ Aprender sin fronteras</span></div>
        <div class="member-list-heading"><h5>Miembros destacados</h5><span>Perfiles de demostración</span></div>
        <div class="demo-member-grid">${members.map(m=>`<article class="demo-member"><span class="demo-member-avatar demo-member-initials" aria-hidden="true">${escapeHtml(initialsOf(m.name))}</span><div><strong>${escapeHtml(m.name)}</strong><span>${escapeHtml(m.career)}</span><small>${escapeHtml(m.campus)} · ${escapeHtml(m.interests)}</small></div></article>`).join("")}</div>
        <p class="explorer-disclaimer">*Las cifras de equipo pertenecen al prototipo. Los perfiles mostrados son ejemplos ficticios para demostrar la navegación; no representan personas reales.</p>
        <div class="explorer-pagination"><button type="button" class="button secondary" data-frat-step="-1">← Anterior</button><span>${fraternities.findIndex(item=>item.name===f.name)+1} de ${fraternities.length}</span><button type="button" class="button primary" data-frat-step="1">Siguiente →</button></div>`;
      explorer.querySelectorAll("[data-explore-fraternity]").forEach(btn=>{const active=btn.dataset.exploreFraternity===f.name;btn.classList.toggle("is-selected",active);btn.setAttribute("aria-pressed",String(active));});
    }
    explorer.addEventListener("click", event => {
      const teamButton = event.target.closest("[data-explore-fraternity]");
      if (teamButton) { showFraternityDetail(teamButton.dataset.exploreFraternity); return; }
      const stepButton = event.target.closest("[data-frat-step]");
      if (stepButton) { const current = explorer.querySelector(".explorer-team.is-selected")?.dataset.exploreFraternity || winner.name; const index = fraternities.findIndex(f=>f.name===current); const next = (index + Number(stepButton.dataset.fratStep) + fraternities.length) % fraternities.length; showFraternityDetail(fraternities[next].name); }
    });
    showFraternityDetail(winner.name);
    updateDeadline();
    animateCounters();
    createConfetti(winner.color);
  }

  function runMatch() {
    if (!profile || matchRevealed || matchStarted) return;
    matchStarted = true;
    renderFraternity();
  }

  function revealMatch() {
    matchStarted = false;
    matchRevealed = true;
    renderFraternity();
    renderCommunity();
    renderFraternityQualifier();
    renderCampusQualifier();
    persistState();
  }

  function createConfetti(baseColor, fieldEl) {
    const field = fieldEl || $("#confettiField");
    if (!field) return;
    const css = getComputedStyle(document.documentElement);
    const colors = [baseColor || css.getPropertyValue("--flame-text").trim(), css.getPropertyValue("--acid").trim(), css.getPropertyValue("--gold").trim(), css.getPropertyValue("--ink").trim(), css.getPropertyValue("--paper").trim()];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = reduced ? 12 : 38;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "confetti";
      el.style.left = `${Math.random() * 100}%`;
      el.style.background = colors[i % colors.length];
      el.style.animationDelay = `${Math.random() * .55}s`;
      el.style.animationDuration = `${1.2 + Math.random() * 1.3}s`;
      field.appendChild(el);
    }
  }

  function renderFraternityQualifier() {
    const root = $("#fraternityQualifierView");
    if (!profile) {
      root.innerHTML = `
        <div class="dark-section">
          <div class="match-lock">
            <div class="blocker-icon">04</div>
            <div>
              <p class="eyebrow" style="color:var(--acid)">RETOS EN EQUIPO</p>
              <h2>Primero encuentra<br>tu equipo.</h2>
              <p>Completa tu perfil y descubre a qué equipo perteneces. Después podrás sumar puntos con pequeños retos que conectan ciudades, motivos y niveles distintos.</p>
              <button class="button primary" type="button" id="goProfileQualifierBtn">Crear mi perfil</button>
            </div>
          </div>
        </div>`;
      $("#goProfileQualifierBtn").addEventListener("click", () => { switchTab("profile"); openProfileModal($("#goProfileQualifierBtn")); });
      return;
    }

    const winner = fraternities[1];
    const total = fraternityChallenges.length;
    const done = challengeCompleted.size;
    const progress = Math.round((done / total) * 100);
    const viralPoints = viralMissions.filter(m => viralMissionsCompleted.has(m.id)).reduce((sum, m) => sum + m.points, 0);
    const scores = fraternities.map(f => ({ ...f, livePoints: f.points + (f.name === winner.name ? viralPoints + [...challengeCompleted].reduce((sum, id) => sum + (fraternityChallenges.find(c => c.id === id)?.points || 0), 0) : 0) }));

    root.innerHTML = `
      <div class="qualifier-hero">
        <div class="qualifier-hero-main">
          <p class="eyebrow" style="color:var(--acid)">RETOS EN EQUIPO · PRÁCTICA ENTRE PERSONAS</p>
          <h2>Ganar aquí significa<br>practicar acompañado/a.</h2>
          <p>No avanzas solo/a. Cada equipo suma puntos al completar microretos de práctica con personas de distintos lugares, motivos y niveles.</p>
          <div class="chip-list qualifier-identity"><span class="sticker tilt-left">TU EQUIPO · ${escapeHtml(winner.name)}</span><span class="pill">${escapeHtml(profile.campuses[0])}</span><span class="pill">${escapeHtml(profile.certificate)}</span></div>
        </div>
        <div class="qualifier-hero-side">
          <p class="eyebrow">TU PROGRESO</p>
          <div class="qualifier-kpi"><strong>${done}/${total}</strong><span>retos<br>completados</span></div>
          <div class="progress-small" style="margin-top:16px"><span style="width:${progress}%"></span></div>
          <p><strong>${progress}%</strong> del camino para la meta de esta semana.</p>
        </div>
      </div>

      <div class="qualifier-section">
        <div class="qualifier-section-head"><div><p class="eyebrow">MICRORETOS</p><h3>Practica con alguien distinto.</h3></div><span class="sticker tilt-right">+ PUNTOS</span></div>
        <div class="qualifier-grid">
          ${fraternityChallenges.map((challenge, i) => {
            const isDone = challengeCompleted.has(challenge.id);
            return `<article class="reto-card">
              <div class="reto-top"><div class="reto-index">0${i+1}</div><div class="reto-status">${isDone ? "COMPLETADO" : `+${challenge.points} PTS`}</div></div>
              <h4>${escapeHtml(challenge.title)}</h4>
              <p>${escapeHtml(challenge.desc)}</p>
              <div class="challenge-meta"><span class="pill">${escapeHtml(challenge.tag)}</span><span class="pill">En equipo</span></div>
              <div class="reto-footer"><span class="points-label">${isDone ? "Reto sumado a" : "Disponible para"} ${winner.name}</span><button class="button ${isDone ? "subtle" : "primary"}" type="button" data-reto="${challenge.id}" ${isDone ? "disabled" : ""}>${isDone ? "✓ Listo" : "Completar reto"}</button></div>
            </article>`;
          }).join("")}
        </div>
      </div>

      <div class="qualifier-section">
        <div class="qualifier-section-head"><div><p class="eyebrow">MARCADOR</p><h3>Equipos en carrera</h3></div><span class="sticker tilt-right">GENERAL</span></div>
        <div class="qualifier-ranking">
          ${scores.sort((a,b) => b.livePoints-a.livePoints).map((f,i) => `<div class="qualifier-rank-row ${f.name === winner.name ? "is-user" : ""}">
            <div class="rank-number">${i+1}</div>
            <div class="team-rank-copy"><span class="team-mark"><img src="${escapeAttr(f.image)}" alt="" aria-hidden="true"></span><span class="rank-team-name">${f.name}${f.name===winner.name ? " · TÚ" : ""}</span><span class="rank-team-sub">${f.members} miembros · ${f.cities} ciudades · ${f.careers} temas</span></div>
            <div class="rank-score" data-counter="${f.livePoints}">0</div>
          </div>`).join("")}
        </div>
      </div>`;

    $$('[data-reto]').forEach(button => button.addEventListener("click", () => {
      const id = button.dataset.reto;
      challengeCompleted.add(id);
      renderFraternityQualifier();
      persistState();
      toast("¡Reto completado! Tu equipo sumó puntos.");
    }));
    animateCounters();
  }

  function renderCampusQualifier() {
    const root = $("#campusQualifierView");
    if (!profile) {
      root.innerHTML = `
        <div class="dark-section"><div class="match-lock"><div class="blocker-icon">06</div><div>
          <p class="eyebrow" style="color:var(--acid)">MISIONES DE PRÁCTICA</p><h2>Tu equipo te necesita.</h2>
          <p>Completa tu perfil para descubrir tu equipo y participar en misiones de práctica que suman puntos para todos.</p>
          <button class="button primary" type="button" id="goProfileMissionBtn">Crear mi perfil</button>
        </div></div></div>`;
      $("#goProfileMissionBtn").addEventListener("click", () => { switchTab("profile"); openProfileModal($("#goProfileMissionBtn")); });
      return;
    }
    const winner = fraternities[1];
    const done = viralMissionsCompleted.size;
    const pointsEarned = viralMissions.filter(m => viralMissionsCompleted.has(m.id)).reduce((sum, m) => sum + m.points, 0);
    const progress = Math.round(done / viralMissions.length * 100);
    const scores = fraternities.map(f => ({ ...f, livePoints: f.points + (f.name === winner.name ? pointsEarned : 0) })).sort((a,b) => b.livePoints-a.livePoints);
    root.innerHTML = `
      <div class="qualifier-hero">
        <div class="qualifier-hero-main"><p class="eyebrow" style="color:var(--acid)">MISIONES DE PRÁCTICA · PUNTOS POR PARTICIPAR</p>
          <h2>Hazlo por el equipo.<br>Que se note tu constancia.</h2>
          <p>Completa misiones de práctica y compártelas para sumar puntos a tu equipo. Comparte solo contenido con el que te sientas cómodo/a y pide permiso a quienes aparezcan.</p>
          <div class="chip-list qualifier-identity"><span class="sticker tilt-left">TU EQUIPO · ${escapeHtml(winner.name.toUpperCase())}</span><span class="pill">${escapeHtml(profile.campuses[0])}</span><span class="pill">${escapeHtml(profile.certificate)}</span></div>
        </div>
        <div class="qualifier-hero-side"><p class="eyebrow">TU MARCADOR</p><div class="qualifier-kpi"><strong>+${pointsEarned}</strong><span>puntos<br>ganados</span></div>
          <div class="progress-small" style="margin-top:16px"><span style="width:${progress}%"></span></div><p><strong>${done}/${viralMissions.length}</strong> misiones completadas</p>
        </div>
      </div>
      <div class="qualifier-section"><div class="qualifier-section-head"><div><p class="eyebrow">ELIGE UNA MISIÓN</p><h3>Elige una misión y suma puntos</h3></div><span class="sticker tilt-right">+ PUNTOS PARA TU EQUIPO</span></div>
        <div class="qualifier-grid mission-grid">${viralMissions.map((mission,i)=>{
          const isDone=viralMissionsCompleted.has(mission.id);
          return `<article class="reto-card mission-card ${isDone?'mission-complete':''}"><div class="reto-top"><div class="reto-index">${String(i+1).padStart(2,'0')}</div><div class="reto-status">${isDone?'COMPLETADA':`+${mission.points} PTS`}</div></div>
            <div class="mission-illustration ${mission.media==='video'?'is-video':'is-photo'}" aria-hidden="true"><span>${mission.media==='video'?'▶':'✦'}</span><small>${mission.media==='video'?'MISIÓN EN VIDEO':'MISIÓN EN FOTO'}</small></div>
            <h4>${escapeHtml(mission.title)}</h4><p>${escapeHtml(mission.desc)}</p><div class="challenge-meta"><span class="pill">${escapeHtml(mission.tag)}</span><span class="pill">${mission.media==='video'?'Video':'Fotografía'}</span></div>
            <div class="reto-footer"><span class="points-label">${isDone?`+${mission.points} puntos sumados`:`Para ${escapeHtml(winner.name)}`}</span><button class="button ${isDone?'subtle':'primary'}" type="button" data-open-mission="${mission.id}" ${isDone?'disabled':''}>${isDone?'✓ Completada':'Subir evidencia'}</button></div></article>`;
        }).join('')}</div>
      </div>
      <div class="qualifier-section"><div class="qualifier-section-head"><div><p class="eyebrow">MARCADOR GENERAL</p><h3>¿Quién va al frente?</h3></div><span class="sticker tilt-right">EQUIPOS</span></div>
        <div class="qualifier-ranking">${scores.map((f,i)=>`<div class="qualifier-rank-row ${f.name===winner.name?'is-user':''}"><div class="rank-number">${i+1}</div><div class="team-rank-copy"><span class="team-mark"><img src="${escapeAttr(f.image)}" alt="" aria-hidden="true"></span><span class="rank-team-name">${escapeHtml(f.name)}${f.name===winner.name?' · TU EQUIPO':''}</span><span class="rank-team-sub">${f.members} miembros · ${f.cities} ciudades · ${f.careers} temas</span></div><div class="rank-score">${f.livePoints.toLocaleString('es-MX')}</div></div>`).join('')}</div>
      </div>`;
    $$('[data-open-mission]').forEach(button=>button.addEventListener('click',()=>openMissionModal(button.dataset.openMission)));
  }

  function openMissionModal(id) {
    const mission = viralMissions.find(item => item.id === id); if (!mission) return;
    activeMissionId = id; $("#missionModalTitle").textContent = mission.title;
    $("#missionModalDesc").textContent = `${mission.desc} Tu equipo recibirá ${mission.points} puntos al enviar la evidencia (simulación de prototipo).`;
    $("#missionEvidenceInput").value = ""; $("#missionEvidenceName").textContent = "Ningún archivo seleccionado";
    if ($("#missionConsent")) $("#missionConsent").checked = false;
    $("#submitMissionEvidence").disabled = true; $("#missionModal").hidden = false; document.body.classList.add("modal-open");
    $("#missionEvidenceInput").focus();
  }
  function closeMissionModal() { $("#missionModal").hidden=true; document.body.classList.remove("modal-open"); activeMissionId=null; }
  function submitMissionEvidence() {
    if (!activeMissionId) return; const mission = viralMissions.find(item => item.id === activeMissionId); if (!mission) return;
    viralMissionsCompleted.add(mission.id); closeMissionModal(); renderCampusQualifier(); renderFraternityQualifier(); persistState();
    toast(`¡Misión completada! +${mission.points} puntos para ${fraternities[1].name}.`);
  }

  function animateCounters() {
    $$('[data-counter]').forEach(el => {
      const target = Number(el.dataset.counter);
      const duration = 900;
      const start = performance.now();
      const isPercent = el.classList.contains("affinity-number");
      const tick = now => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(target * eased).toLocaleString("es-MX") + (isPercent ? "%" : "");
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function observeRevealables() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      $$(".reveal-on-view").forEach(el => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }), { threshold: .08 });
    $$(".reveal-on-view").forEach(el => observer.observe(el));
  }

  function startCountdowns() {
    // La cuenta regresiva de la ruta marca cuánto falta para que termine el día
    // (cuando se cierra la racha de práctica).
    const endOfDay = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d; };
    window.setInterval(() => {
      updateCountdown(endOfDay(), "#nextClassCountdown");
      updateDeadline();
    }, 1000);
    updateCountdown(endOfDay(), "#nextClassCountdown");
    updateDeadline();
  }

  function updateCountdown(targetDate, selector) {
    const element = $(selector);
    if (!element) return;
    const diff = Math.max(0, targetDate.getTime() - Date.now());
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    element.textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateDeadline() {
    const el = $("#fraternityDeadline");
    if (!el) return;
    const diff = Math.max(0, deadlineTarget - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    el.textContent = `${String(d).padStart(2, "0")}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m`;
  }

  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove("show"), 2800);
  }


  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function escapeAttr(value) { return escapeHtml(value); }

  // Ayudas compartidas con signs.js / ruta.js / traductor.js
  window.LSF = { toast, switchTab, confetti: field => createConfetti(null, field) };
})();
