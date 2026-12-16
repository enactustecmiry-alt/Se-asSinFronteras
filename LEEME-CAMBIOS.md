# Lenguas Sin Fronteras · prototipo (sobre la base de InterTec)

Misma estética, fuentes (Archivo + Inter), estructura y componentes que InterTec. Solo cambió el contenido.

## Mapa de apartados
| InterTec | Lenguas Sin Fronteras |
|---|---|
| Mis Clases (aulas, Gather, chats) | Mi Ruta (unidades, chats de práctica) |
| Mi Perfil | Mi Perfil (ciudad, motivo, nivel, temas, ritmo) |
| Mi Fraternidad | Mi Equipo (5 equipos con ilustración abstracta) |
| Comunidad | Comunidad (conectar, rachas de amistad) |
| Clasificatoria | Retos de equipo |
| Misiones | Misiones de práctica (con casilla de permiso de imagen) |

## Mascota
Alex el halcón se eliminó. En su lugar hay un espacio estático (cuadro punteado con ✦) en la tarjeta de rachas: clase `.streak-mascot-slot` en styles.css.

## Pendiente de confirmar con SAE
- Grupos y códigos de grupo (hoy: "Grupo de ejemplo", formato SAE-0000).
- Palabras de cada unidad (`unitData` en script.js): son una propuesta.
- Los videos de las señas: no hay; la interfaz dice "video pendiente" y "contenido de ejemplo".
- Perfiles de la comunidad y miembros de equipos: personas ficticias, marcadas como demostración.

## Otros cambios
- Sin fotos externas (se quitaron las de animales y las de personas de stock).
- Las rachas ahora se actualizan al conectar con alguien (antes requerían recargar).
- Meta de rachas: 100 días y sello "Constructor/a de puentes" (antes 1,000 y cupón de tienda).

## Temas de color (v2)
Botón redondo con paleta en la esquina inferior derecha. La elección se guarda en el navegador.
- Océano (azul, tema principal) · Bosque (verde y lima, el original) · Azul y Sol (azul con amarillo) · Sol (claro y amarillo).
- Para agregar o editar un tema: bloques `html[data-theme="..."]` al final de styles.css y la lista `THEMES` en script.js.

## v3 · Ruta y Traductor
**Ruta** (estilo Duolingo): 5 unidades (Saludos, Presentarse, Familia, Mi día, Conversaciones). Cada unidad tiene lecciones, un repaso y se desbloquean en orden. Cada lección: ver la seña → "¿Qué seña es?" → XP y racha. Las que se fallan se repiten.
**Traductor**: se escribe una frase o un texto largo; la página lo parte en oraciones y palabras, y reproduce el video de cada seña en secuencia (con pausa, saltar y velocidad 0.5×). Nombres propios (mayúscula en medio de la oración) se deletrean con el abecedario. Palabras sin seña se marcan y se pueden sugerir a SAE.

### Cómo agregar videos (sin tocar código)
1. Graba la seña y guárdala en `media/signs/<id>.mp4` (ej. `hola.mp4`). La lista completa está en `LISTA-DE-SENAS.md`.
2. Recarga: la página detecta el archivo y reemplaza el "video pendiente".
Para agregar palabras nuevas: la lista `CATS` en `signs.js`. Para cambiar unidades y lecciones: `UNITS` en `signs.js`.

### Archivos nuevos
`signs.js` (catálogo y unidades) · `player.js` (reproductor) · `ruta.js` · `traductor.js` · `media/signs/` · `LISTA-DE-SENAS.md`.
Los chats de práctica y las rachas de amistad ahora viven en Comunidad.

### Pendiente de confirmar con SAE
- Qué palabras omitir (artículos y "y" se omiten por ahora) y el orden de las señas en frases: hoy es palabra por palabra.
- Las palabras y frases de cada unidad son una propuesta.

## v4 · Lista ampliada y apartado Señas
- Catálogo: 214 señas en 13 categorías + 27 letras (241 en total). Incluye números, emociones, comida, casa y escuela, salud, tiempo, preguntas y verbos frecuentes.
- La Ruta pasó de 5 a 11 unidades (62 nodos).
- Nuevo apartado **Señas**: buscador, categorías, filtro Todas / Con video / Pendientes, contador de señas con video y detalle de cada una con su video.
- Verbos conjugados (quiero, tienes, vamos…) apuntan a la misma seña del infinitivo, y "es/soy/está/y" y los artículos se omiten en el traductor. Son supuestos que SAE debe confirmar.
- `LISTA-DE-SENAS.md` ahora está organizada por categoría.

## v5 · Más modos, animaciones y diccionario con pendientes
- **8 temas** (botón de paleta, esquina inferior derecha): Océano, Bosque, Azul y Sol, Sol, Atardecer, Lavanda, Menta y Noche (modo oscuro). Interruptor "Menos animaciones" en el mismo panel (también respeta la preferencia del sistema).
- **Animaciones con medida**: botones, tarjetas, nodos y opciones "saltan" al tocarlos (fx.js); las lecciones, tarjetas y nodos entran con rebote; la llama de la racha parpadea; los botones y chips se inclinan al pasar el cursor.
- **Diccionario** (antes "Señas"): dos vistas, "Señas disponibles" y "Aún no agregadas". La búsqueda entiende formas conjugadas ("quiero" → Querer).
- **Lista de pendientes**: si alguien busca una palabra que no existe, o la escribe en el Traductor, se agrega sola (con cuántas veces se pidió). Se puede copiar, quitar o vaciar. En este prototipo se guarda en el navegador de cada persona (clave `lsf-requests`); para juntar las de todos los usuarios hará falta un servidor.
