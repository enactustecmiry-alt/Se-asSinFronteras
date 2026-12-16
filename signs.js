/* Catálogo de señas, unidades y utilidades compartidas por la Ruta, el Traductor y el apartado Señas.
   ─────────────────────────────────────────────────────────────────────────────
   CÓMO AGREGAR UN VIDEO (para SAE):
   1) Graba la seña y guárdala como  media/signs/<id>.mp4   (ej. media/signs/hola.mp4)
   2) Recarga la página: detecta el archivo sola. Sin video, se muestra "video pendiente".
   CÓMO AGREGAR UNA PALABRA: añade una línea [id, "Palabra", "formas que se pueden escribir"] en su categoría.
   · Las formas se separan con "|" y se escriben en minúscula (los acentos se ignoran al buscar).
   · Una forma con "=" al inicio exige el acento exacto (ej. "=tú" para no confundirla con "tu").
   · Se admiten frases ("buenos dias"). Ojo: varias formas pueden apuntar a la misma seña.
*/
(() => {
  "use strict";

  const CATS = [
    ["saludos", "Saludos y cortesía", [
      ["hola", "Hola", "hola"],
      ["adios", "Adiós", "adios"],
      ["buenos-dias", "Buenos días", "buenos dias|buen dia"],
      ["buenas-tardes", "Buenas tardes", "buenas tardes"],
      ["buenas-noches", "Buenas noches", "buenas noches"],
      ["gracias", "Gracias", "gracias"],
      ["por-favor", "Por favor", "por favor"],
      ["de-nada", "De nada", "de nada"],
      ["perdon", "Perdón", "perdon|disculpa|disculpe"],
      ["con-permiso", "Con permiso", "con permiso"],
      ["bienvenido", "Bienvenido", "bienvenido|bienvenida|bienvenidos"],
      ["hasta-luego", "Hasta luego", "hasta luego|nos vemos"],
      ["felicidades", "Felicidades", "felicidades|felicitaciones"]
    ]],
    ["personas", "Presentarse", [
      ["yo", "Yo", "yo"],
      ["tu", "Tú", "=tú|usted"],
      ["el", "Él", "=él"],
      ["ella", "Ella", "ella"],
      ["nosotros", "Nosotros", "nosotros|nosotras"],
      ["ustedes", "Ustedes", "ustedes|ellos|ellas"],
      ["mi", "Mi", "mi|mis"],
      ["su", "Su", "su|sus"],
      ["nombre", "Nombre", "nombre"],
      ["me-llamo", "Me llamo", "me llamo"],
      ["como-te-llamas", "¿Cómo te llamas?", "como te llamas|como se llama"],
      ["como-estas", "¿Cómo estás?", "como estas|como esta|como andas"],
      ["bien", "Bien", "bien"],
      ["mal", "Mal", "mal"],
      ["mucho-gusto", "Mucho gusto", "mucho gusto|gusto en conocerte"],
      ["si", "Sí", "=sí"],
      ["no", "No", "no"],
      ["persona", "Persona", "persona|personas|gente"]
    ]],
    ["comunicacion", "Comunicación", [
      ["lengua-de-senas", "Lengua de señas", "lengua de señas|lsm"],
      ["sena", "Seña", "seña|señas"],
      ["sordo", "Sordo", "sordo|sordos"],
      ["sorda", "Sorda", "sorda|sordas"],
      ["oyente", "Oyente", "oyente|oyentes"],
      ["interprete", "Intérprete", "interprete|interpretes"],
      ["hablar", "Hablar", "hablar|hablo|hablas|habla|hablan|platicar"],
      ["entender", "Entender", "entender|entiendo|entiendes|entiende|entienden"],
      ["aprender", "Aprender", "aprender|aprendo|aprendes|aprende|aprenden"],
      ["ensenar", "Enseñar", "enseñar|enseño|enseñas|enseña|enseñan"],
      ["repetir", "Repetir", "repetir|repite|repito|repites"],
      ["otra-vez", "Otra vez", "otra vez"],
      ["despacio", "Despacio", "despacio|lento"],
      ["rapido", "Rápido", "rapido|rápido"],
      ["ayuda", "Ayuda", "ayuda|ayudar|ayudo|ayudas|ayudan|auxilio"],
      ["escribir", "Escribir", "escribir|escribo|escribes|escribe"],
      ["leer", "Leer", "leer|leo|lees|lee"]
    ]],
    ["preguntas", "Preguntas", [
      ["que", "¿Qué?", "=qué"],
      ["quien", "¿Quién?", "=quién|=quiénes"],
      ["donde", "¿Dónde?", "=dónde|donde"],
      ["cuando", "¿Cuándo?", "=cuándo"],
      ["como", "¿Cómo?", "=cómo"],
      ["cuanto", "¿Cuánto?", "=cuánto|=cuántos|=cuánta|=cuántas"],
      ["por-que", "¿Por qué?", "por que|=por qué"]
    ]],
    ["familia", "Familia", [
      ["mama", "Mamá", "mama|mami|=mamá|mamás"],
      ["papa", "Papá", "papa|papi|=papá|papás"],
      ["hermano", "Hermano", "hermano|hermanos"],
      ["hermana", "Hermana", "hermana|hermanas"],
      ["abuelo", "Abuelo", "abuelo|abuelos"],
      ["abuela", "Abuela", "abuela|abuelas"],
      ["hijo", "Hijo", "hijo|hijos"],
      ["hija", "Hija", "hija|hijas"],
      ["tio", "Tío", "tio|tios"],
      ["tia", "Tía", "tia|tias"],
      ["primo", "Primo", "primo|primos"],
      ["prima", "Prima", "prima|primas"],
      ["esposo", "Esposo", "esposo|marido"],
      ["esposa", "Esposa", "esposa|mujer"],
      ["bebe", "Bebé", "=bebé|=bebés"],
      ["nino", "Niño", "niño|niños"],
      ["nina", "Niña", "niña|niñas"],
      ["amigo", "Amigo", "amigo|amigos"],
      ["amiga", "Amiga", "amiga|amigas"],
      ["familia", "Familia", "familia|familias"]
    ]],
    ["numeros", "Números", [
      ["num-0", "Cero", "cero|0"], ["num-1", "Uno", "uno|1"], ["num-2", "Dos", "dos|2"], ["num-3", "Tres", "tres|3"],
      ["num-4", "Cuatro", "cuatro|4"], ["num-5", "Cinco", "cinco|5"], ["num-6", "Seis", "seis|6"], ["num-7", "Siete", "siete|7"],
      ["num-8", "Ocho", "ocho|8"], ["num-9", "Nueve", "nueve|9"], ["num-10", "Diez", "diez|10"],
      ["num-20", "Veinte", "veinte|20"], ["num-100", "Cien", "cien|ciento|100"], ["num-1000", "Mil", "mil|1000"]
    ]],
    ["emociones", "Emociones", [
      ["feliz", "Feliz", "feliz|contento|contenta|alegre"],
      ["triste", "Triste", "triste|tristeza"],
      ["enojado", "Enojado", "enojado|enojada|enojo"],
      ["cansado", "Cansado", "cansado|cansada|cansancio"],
      ["miedo", "Miedo", "miedo|asustado|asustada"],
      ["nervioso", "Nervioso", "nervioso|nerviosa"],
      ["aburrido", "Aburrido", "aburrido|aburrida"],
      ["amor", "Amor", "amor|cariño"],
      ["querer", "Querer", "querer|quiero|quieres|quiere|queremos|quieren"],
      ["gustar", "Me gusta", "me gusta|me gustan|gustar"]
    ]],
    ["comida", "Comida y bebida", [
      ["agua", "Agua", "agua"],
      ["comida", "Comida", "comida"],
      ["comer", "Comer", "comer|come|comes|comemos|comen"],
      ["beber", "Beber", "beber|bebe|bebes|bebemos|beben"],
      ["hambre", "Hambre", "hambre"],
      ["sed", "Sed", "sed"],
      ["desayuno", "Desayuno", "desayuno|desayunar"],
      ["cena", "Cena", "cena|cenar"],
      ["pan", "Pan", "pan"],
      ["leche", "Leche", "leche"],
      ["cafe", "Café", "cafe|café"],
      ["jugo", "Jugo", "jugo"],
      ["fruta", "Fruta", "fruta|frutas"],
      ["manzana", "Manzana", "manzana"],
      ["platano", "Plátano", "platano|plátano"],
      ["carne", "Carne", "carne"],
      ["pollo", "Pollo", "pollo"],
      ["huevo", "Huevo", "huevo|huevos"],
      ["arroz", "Arroz", "arroz"],
      ["frijoles", "Frijoles", "frijol|frijoles"],
      ["tortilla", "Tortilla", "tortilla|tortillas"],
      ["taco", "Taco", "taco|tacos"],
      ["sopa", "Sopa", "sopa"],
      ["queso", "Queso", "queso"],
      ["verdura", "Verdura", "verdura|verduras"]
    ]],
    ["casa", "Casa y escuela", [
      ["casa", "Casa", "casa|hogar"],
      ["escuela", "Escuela", "escuela|colegio"],
      ["clase", "Clase", "clase|clases"],
      ["maestro", "Maestro", "maestro|maestros"],
      ["maestra", "Maestra", "maestra|maestras"],
      ["estudiante", "Estudiante", "estudiante|estudiantes|alumno|alumna"],
      ["estudiar", "Estudiar", "estudiar|estudio|estudias|estudia|estudian"],
      ["tarea", "Tarea", "tarea|tareas"],
      ["libro", "Libro", "libro|libros"],
      ["cuaderno", "Cuaderno", "cuaderno|cuadernos"],
      ["lapiz", "Lápiz", "lapiz|lápiz"],
      ["mesa", "Mesa", "mesa"],
      ["silla", "Silla", "silla"],
      ["puerta", "Puerta", "puerta"],
      ["ventana", "Ventana", "ventana"],
      ["cama", "Cama", "cama"],
      ["bano", "Baño", "baño"],
      ["cocina", "Cocina", "cocina"]
    ]],
    ["salud", "Salud", [
      ["emergencia", "Emergencia", "emergencia|urgencia"],
      ["dolor", "Dolor", "dolor|duele|duelen"],
      ["enfermo", "Enfermo", "enfermo|enferma|enfermedad"],
      ["medicina", "Medicina", "medicina|medicamento|pastilla"],
      ["doctor", "Doctor", "doctor|doctora|medico|médico|médica"],
      ["hospital", "Hospital", "hospital"],
      ["cabeza", "Cabeza", "cabeza"],
      ["estomago", "Estómago", "estomago|estómago|panza"],
      ["mano", "Mano", "mano|manos"],
      ["ojo", "Ojo", "ojo|ojos"],
      ["boca", "Boca", "boca"]
    ]],
    ["tiempo", "Tiempo", [
      ["hoy", "Hoy", "hoy"],
      ["ayer", "Ayer", "ayer"],
      ["ahora", "Ahora", "ahora"],
      ["despues", "Después", "despues|después"],
      ["antes", "Antes", "antes"],
      ["siempre", "Siempre", "siempre"],
      ["nunca", "Nunca", "nunca"],
      ["dia", "Día", "dia|día|dias|días"],
      ["noche", "Noche", "noche|noches"],
      ["tarde", "Tarde", "tarde|tardes"],
      ["semana", "Semana", "semana|semanas"],
      ["mes", "Mes", "mes|meses"],
      ["ano", "Año", "año|años"],
      ["hora", "Hora", "hora|horas"],
      ["lunes", "Lunes", "lunes"], ["martes", "Martes", "martes"], ["miercoles", "Miércoles", "miercoles|miércoles"],
      ["jueves", "Jueves", "jueves"], ["viernes", "Viernes", "viernes"], ["sabado", "Sábado", "sabado|sábado"], ["domingo", "Domingo", "domingo"]
    ]],
    ["lugares", "Ciudad y trabajo", [
      ["trabajo", "Trabajo", "trabajo|trabajar|trabajas|trabaja|trabajan"],
      ["dinero", "Dinero", "dinero"],
      ["comprar", "Comprar", "comprar|compro|compras|compra|compran"],
      ["tienda", "Tienda", "tienda|mercado"],
      ["ciudad", "Ciudad", "ciudad"],
      ["calle", "Calle", "calle"],
      ["carro", "Carro", "carro|coche|auto"],
      ["autobus", "Autobús", "autobus|autobús|camion|camión"],
      ["telefono", "Teléfono", "telefono|teléfono|celular"],
      ["computadora", "Computadora", "computadora|compu"],
      ["aqui", "Aquí", "aqui|aquí"],
      ["alla", "Allá", "alla|allá|alli|allí"],
      ["ir", "Ir", "ir|voy|vas|va|vamos|van"],
      ["venir", "Venir", "venir|vengo|vienes|viene|venimos|vienen"],
      ["tener", "Tener", "tener|tengo|tienes|tiene|tenemos|tienen"],
      ["necesitar", "Necesitar", "necesitar|necesito|necesitas|necesita|necesitamos|necesitan"],
      ["vivir", "Vivir", "vivir|vivo|vives|vive|vivimos|viven"],
      ["esperar", "Esperar", "esperar|espero|esperas|espera|esperan"]
    ]],
    ["descripcion", "Colores y cosas", [
      ["rojo", "Rojo", "rojo|roja"], ["azul", "Azul", "azul"], ["verde", "Verde", "verde"], ["amarillo", "Amarillo", "amarillo|amarilla"],
      ["blanco", "Blanco", "blanco|blanca"], ["negro", "Negro", "negro|negra"], ["naranja", "Naranja", "naranja|anaranjado"], ["morado", "Morado", "morado|morada"],
      ["grande", "Grande", "grande|grandes"], ["pequeno", "Pequeño", "pequeño|pequeña|chico|chica"],
      ["bueno", "Bueno", "bueno|buena"], ["bonito", "Bonito", "bonito|bonita|lindo|linda"],
      ["nuevo", "Nuevo", "nuevo|nueva"], ["importante", "Importante", "importante"],
      ["facil", "Fácil", "facil|fácil"], ["dificil", "Difícil", "dificil|difícil"],
      ["mucho", "Mucho", "mucho|mucha|muchos|muchas"], ["poco", "Poco", "poco|poca|pocos|pocas"],
      ["mas", "Más", "=más"], ["menos", "Menos", "menos"], ["todo", "Todo", "todo|todos|toda|todas"], ["nada", "Nada", "nada"]
    ]]
  ];

  // Abecedario para deletrear nombres propios.
  const LETTERS = "abcdefghijklmnñopqrstuvwxyz".split("");
  const letterId = ch => ch === "ñ" ? "letra-enie" : `letra-${ch}`;

  // Minúsculas sin acentos (conserva la ñ).
  const normalize = value => value.toLowerCase().split("ñ")
    .map(part => part.normalize("NFD").replace(/[\u0300-\u036f]/g, "")).join("ñ");

  const SIGNS = {}, loose = new Map(), exact = new Map();
  let maxWords = 1;
  CATS.forEach(([cat, , items]) => items.forEach(([id, word, forms]) => {
    SIGNS[id] = { id, word, kind: "sign", cat, forms: [] };
    forms.split("|").forEach(form => {
      const isExact = form.startsWith("=");
      const clean = (isExact ? form.slice(1) : form).toLowerCase();
      SIGNS[id].forms.push(normalize(clean));
      (isExact ? exact : loose).set(isExact ? clean : normalize(clean), id);
      maxWords = Math.max(maxWords, clean.split(" ").length);
    });
  }));
  LETTERS.forEach(ch => { SIGNS[letterId(ch)] = { id: letterId(ch), word: ch.toUpperCase(), kind: "letter", cat: "abecedario", forms: [ch] }; });

  const lookup = rawPhrase => {
    const lower = rawPhrase.toLowerCase();
    return exact.get(lower) || loose.get(normalize(lower)) || null;
  };

  // Palabras que normalmente no se señan por separado (SAE confirmará esta lista).
  const OMIT = new Set(["el", "la", "los", "las", "un", "una", "unos", "unas", "y", "e",
    "es", "soy", "eres", "somos", "son", "está", "están", "estoy", "estás", "estamos"]);

  /* ---------- Unidades de la ruta ---------- */
  const L = (id, title, words) => ({ id, title, words });
  const UNITS = [
    { id: "u1", title: "Saludos", sub: "Para empezar a conversar", lessons: [
      L("u1-l1", "Hola y adiós", ["hola", "adios"]),
      L("u1-l2", "Buenos días, tardes y noches", ["buenos-dias", "buenas-tardes", "buenas-noches"]),
      L("u1-l3", "Gracias y por favor", ["gracias", "por-favor", "de-nada", "perdon"]),
      L("u1-l4", "Ser amable", ["bienvenido", "con-permiso", "hasta-luego", "felicidades"])
    ] },
    { id: "u2", title: "Presentarse", sub: "Decir quién eres", lessons: [
      L("u2-l1", "Yo y tú", ["yo", "tu", "nombre"]),
      L("u2-l2", "Me llamo…", ["me-llamo", "como-te-llamas"]),
      L("u2-l3", "¿Cómo estás?", ["como-estas", "bien", "mal"]),
      L("u2-l4", "Mucho gusto", ["mucho-gusto", "si", "no"]),
      L("u2-l5", "Él, ella y nosotros", ["el", "ella", "nosotros", "ustedes"])
    ] },
    { id: "u3", title: "Familia", sub: "Las personas de tu casa", lessons: [
      L("u3-l1", "Mamá y papá", ["mama", "papa"]),
      L("u3-l2", "Hermanos", ["hermano", "hermana"]),
      L("u3-l3", "Abuelos", ["abuelo", "abuela"]),
      L("u3-l4", "Hijos y familia", ["hijo", "hija", "familia"]),
      L("u3-l5", "Tíos y primos", ["tio", "tia", "primo", "prima"]),
      L("u3-l6", "Bebés y niños", ["bebe", "nino", "nina"])
    ] },
    { id: "u4", title: "Números", sub: "Contar del 0 al 10", lessons: [
      L("u4-l1", "Del 0 al 3", ["num-0", "num-1", "num-2", "num-3"]),
      L("u4-l2", "Del 4 al 6", ["num-4", "num-5", "num-6"]),
      L("u4-l3", "Del 7 al 10", ["num-7", "num-8", "num-9", "num-10"]),
      L("u4-l4", "Números grandes", ["num-20", "num-100", "num-1000"])
    ] },
    { id: "u5", title: "Emociones", sub: "Cómo te sientes", lessons: [
      L("u5-l1", "Feliz y triste", ["feliz", "triste"]),
      L("u5-l2", "Enojo y cansancio", ["enojado", "cansado", "aburrido"]),
      L("u5-l3", "Miedo y nervios", ["miedo", "nervioso"]),
      L("u5-l4", "Querer y amar", ["amor", "querer", "gustar"])
    ] },
    { id: "u6", title: "Comida y bebida", sub: "Lo que comes cada día", lessons: [
      L("u6-l1", "Agua y bebidas", ["agua", "leche", "jugo", "cafe"]),
      L("u6-l2", "Comer y beber", ["comer", "beber", "hambre", "sed"]),
      L("u6-l3", "Pan y fruta", ["pan", "fruta", "manzana", "platano"]),
      L("u6-l4", "Platillos", ["tortilla", "taco", "arroz", "frijoles", "sopa"]),
      L("u6-l5", "Carne y más", ["carne", "pollo", "huevo", "queso", "verdura"])
    ] },
    { id: "u7", title: "Casa y escuela", sub: "Tu día a día", lessons: [
      L("u7-l1", "Casa y escuela", ["casa", "escuela", "clase"]),
      L("u7-l2", "Maestros y estudiantes", ["maestro", "maestra", "estudiante", "estudiar"]),
      L("u7-l3", "Útiles", ["libro", "cuaderno", "lapiz", "tarea"]),
      L("u7-l4", "En casa", ["mesa", "silla", "puerta", "ventana"]),
      L("u7-l5", "Cuartos", ["cama", "bano", "cocina"])
    ] },
    { id: "u8", title: "Salud y ayuda", sub: "Pedir ayuda a tiempo", lessons: [
      L("u8-l1", "Pedir ayuda", ["ayuda", "emergencia"]),
      L("u8-l2", "Dolor y enfermedad", ["dolor", "enfermo", "medicina"]),
      L("u8-l3", "Doctor y hospital", ["doctor", "hospital"]),
      L("u8-l4", "El cuerpo", ["cabeza", "estomago", "mano", "ojo", "boca"])
    ] },
    { id: "u9", title: "Tiempo", sub: "Cuándo pasan las cosas", lessons: [
      L("u9-l1", "Hoy, ayer y ahora", ["hoy", "ayer", "ahora"]),
      L("u9-l2", "Antes y después", ["antes", "despues", "siempre", "nunca"]),
      L("u9-l3", "Día, noche y hora", ["dia", "noche", "tarde", "hora"]),
      L("u9-l4", "Lunes a miércoles", ["lunes", "martes", "miercoles"]),
      L("u9-l5", "Jueves a domingo", ["jueves", "viernes", "sabado", "domingo"])
    ] },
    { id: "u10", title: "Preguntar", sub: "Hacer preguntas", lessons: [
      L("u10-l1", "Qué y quién", ["que", "quien"]),
      L("u10-l2", "Dónde y cuándo", ["donde", "cuando"]),
      L("u10-l3", "Cómo y cuánto", ["como", "cuanto", "por-que"])
    ] },
    { id: "u11", title: "Conversaciones", sub: "Frases completas", lessons: [
      { id: "u11-l1", title: "Saludo completo", phrase: "Buenas tardes, ¿cómo estás?" },
      { id: "u11-l2", title: "Presentarte", phrase: "Buenos días, me llamo Ana. Mucho gusto." },
      { id: "u11-l3", title: "Pedir y agradecer", phrase: "Por favor, agua. Gracias." },
      { id: "u11-l4", title: "Hambre", phrase: "Hoy tengo hambre. Quiero comer." },
      { id: "u11-l5", title: "Preguntar un lugar", phrase: "¿Dónde está el baño?" },
      { id: "u11-l6", title: "Mi familia", phrase: "Mi familia: mamá, papá, hermana." }
    ] }
  ];

  /* ---------- Palabras que la gente busca y aún no tenemos ---------- */
  const RKEY = "lsf-requests";
  const readReq = () => { try { return JSON.parse(localStorage.getItem(RKEY) || "{}"); } catch (_) { return {}; } };
  const writeReq = data => { try { localStorage.setItem(RKEY, JSON.stringify(data)); } catch (_) {} };
  const sessionSeen = new Set();
  const requests = {
    // Devuelve true si la palabra es nueva en la lista.
    add(word) {
      const clean = String(word).trim().toLowerCase().replace(/\s+/g, " ");
      if (clean.length < 2 || !/\p{L}/u.test(clean) || lookup(clean)) return false;
      const key = normalize(clean), all = readReq(), prev = all[key];
      const isNew = !prev;
      if (!sessionSeen.has(key)) {           // cuenta una vez por visita
        sessionSeen.add(key);
        all[key] = { word: prev ? prev.word : clean, n: (prev ? prev.n : 0) + 1, first: prev ? prev.first : Date.now(), last: Date.now() };
        writeReq(all);
      }
      return isNew;
    },
    list() { return Object.entries(readReq()).map(([key, v]) => ({ key, ...v })).sort((a, b) => b.n - a.n || b.last - a.last); },
    remove(key) { const all = readReq(); delete all[key]; writeReq(all); },
    clear() { writeReq({}); }
  };

  /* ---------- Video: ruta del archivo y detección ---------- */
  const src = id => `media/signs/${id}.mp4`;
  const probeCache = new Map();
  const probe = id => {
    if (probeCache.has(id)) return probeCache.get(id);
    const promise = new Promise(resolve => {
      const v = document.createElement("video");
      let done = false;
      const finish = ok => { if (done) return; done = true; v.removeAttribute("src"); v.load(); resolve(ok); };
      v.preload = "metadata";
      v.onloadedmetadata = () => finish(true);
      v.onerror = () => finish(false);
      setTimeout(() => finish(false), 4000);
      v.src = src(id);
    });
    probeCache.set(id, promise);
    return promise;
  };

  window.LSFSigns = { requests, SIGNS, CATS: CATS.map(([id, title]) => ({ id, title })), UNITS, OMIT, LETTERS, letterId, lookup, normalize, maxWords: () => maxWords, src, probe };
})();
