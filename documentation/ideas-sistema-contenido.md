# LaTimba — Ideas para el sistema de contenido administrado por WhatsApp

> Documento de ideas e investigación (1 dic 2026). **Todavía no es una especificación**:
> aquí se baja la idea, el contexto del negocio, su estilo visual y de comunicación,
> y la tecnología que se puede usar. La sección SRS queda vacía a propósito.

---

## 1. La idea en una frase

Que la administradora de LaTimba **le escriba por WhatsApp al sistema** ("esta
temporada los martes son en Cabinho, clase 8 y social 9, cover $80") y una IA
**barata** traduzca ese mensaje a cambios estructurados en una base de datos
(MongoDB). El sitio web lee esos datos y los pinta con **componentes ya
estandarizados**, en **secciones fijas listas para actualizarse**. Nadie toca
código ni un panel de administración.

### ¿Por qué hace falta?

- La información de LaTimba es **volátil**: cambian de sede, de día y de horario.
- Pero no cambia al azar: funciona por **temporadas**. Durante una temporada el
  día, la sede y las horas son fijos; luego llega otra temporada con otro esquema.
- Encima de la temporada hay **eventos puntuales** (invitada especial, colaboraciones,
  clases con otro instructor) que viven uno o dos días.
- Hoy toda esa info vive en Instagram y en el grupo de WhatsApp, y la gente
  **pregunta en los comentarios** "¿mañana hay clase? ¿cuánto cuesta?" sin
  respuesta. Un sitio siempre al día resuelve eso.

---

## 2. Lo que aprendimos del negocio

Fuentes: perfil de Instagram `@latimba.qro`, 4 publicaciones, 2 capturas de
pantalla y la invitación al grupo de WhatsApp.

### 2.1 Identidad

| Dato | Valor |
| ---- | ----- |
| Nombre en IG | **Latimba social** (`@latimba.qro`), ~3.6k seguidores |
| Bio | "Comunidad de baile en Querétaro 💃🏻 · Clases + prácticas + cero juicio · Todos los niveles · Mar: Dep Cabinho \| Jue: Simón" |
| Comunidad | Grupo de WhatsApp **"Tribu Latimba 🪇"** (link en bio) |
| Formato | Recepción → **clase (~1 h)** → **social** (baile libre) hasta tarde |
| Ritmos | Salsa, bachata (y más ritmos latinos) |
| Destacadas IG | "¿Qué es…?", "Ustedes ✨" |

### 2.2 Esquema actual (temporada vigente, dic 2026)

| Día | Sede | Detalle |
| --- | ---- | ------- |
| Martes | **Depósito Cabinho Suc. Centro** — Av. Luis Pasteur Sur 32, Centro, Qro. ("nuestra nueva sede", desde ~24 nov) | 7:45 recepción · 8:00 clase · 9:00 social hasta 1:30 AM · cover general $80 · entrada gratis antes de las 8 PM (según el evento) |
| Jueves | **Simón** | Sin detalle aún |

### 2.3 Tipos de contenido que publican

| Tipo | Ejemplo real | Datos que carga |
| ---- | ------------ | --------------- |
| **Clase semanal** | "Martes 1 de diciembre · Clase de salsa + social · con Brenda" | fecha, ritmo, instructor/a, horarios, sede, cover, promo (gratis antes de las 8) |
| **Invitado/a especial** | "01 DIC · Invitada especial · Irina Kuznetcova" (varios flyers del mismo formato con distintos invitados) | fecha, nombre del invitado, foto, costo, horarios, sede |
| **Colaboración** | `@latimba.qro x @unspokenqro` — "Social Dance Night" de bachata, martes 8 dic en Cabinho, "reserva por DM" | marca aliada, fecha, sede, mecanismo de reserva |
| **Anuncio de sede / temporada** | "Este 24 de noviembre nos vemos en Depósito Cabinho, nuestra nueva sede… clase de bachata con Paco" | nueva sede, fecha de inicio, ritmo, instructor |
| **Motivacional / reel** | "Romper la rutina entre semana también se vale 🔥 … Guárdalo y cáele 👇" | sede, sin horarios |

> Conclusión clave para el modelo de datos: **Temporada** (recurrente) +
> **Evento** (puntual que sobreescribe o se suma a la temporada) + catálogos de
> **Sedes**, **Instructores/Invitados** y **Aliados**.

### 2.4 Estilo de comunicación (voz de marca)

- **Tú, cercano, mexicano coloquial**: "cáele", "tirar paso", "¿te vienes o te lo
  vas a perder?", "la pista es tuya", "no te quedes fuera".
- **Inclusiva y sin presión**: "cero juicio", "todos los niveles", "no necesitas
  saber bailar ni ir con pareja", "no importa si empiezas desde cero".
- **Social, no solo academia**: "conocer gente", "romper la rutina", "soltar el cuerpo".
- **Emojis recurrentes**: 🔥 💃 🕺 👇 📍 ✨ 👀 🪇.
- **Formato de datos en lista**: ✅ / ◾ por línea (Clase, Social, Costo, Entrada gratis…).
- **CTA de engagement**: "Comenta BAILE / BACHATA y te mandamos la info", "Guárdalo",
  "Reserva por DM".
- Hashtags: `#latimba #baile #ritmoslatinos #querétaro #social #quehacerenqueretaro`.

Para el sitio: los textos generados por la IA (si los hay) deben respetar esta voz,
pero los **datos duros** (hora, costo, dirección) siempre en formato limpio y
escaneable, como en sus listas ✅.

---

## 3. Design — lo que se lee de sus flyers

Referencia complementaria a `docs-site/docs/design.md` (que documenta el navbar
y el wireframe actual).

### 3.1 Paleta (aproximada de los flyers; validar con archivos fuente)

| Rol | Color aprox. | Uso en flyers |
| --- | ------------ | ------------- |
| Terracota / naranja quemado | `#B4471F` → `#E07A2E` (degradado radial) | Fondo dominante, "foco de luz" detrás de la persona |
| Naranja logo | `#E8843C` (ya en `styles.css` como `--accent`) | Iconos de ubicación, acentos |
| Crema / hueso | `#F6DFB0` | Tipografía display gigante (ESPECIAL, SALSA, 01 DIC) |
| Café oscuro | `#3A1F14` | Fondo del logo, sombras |
| Blanco cálido | `#FFF4E6` | Texto secundario, horarios |

### 3.2 Tipografía

- **Display condensada, mayúsculas, muy pesada** (familia tipo *Bebas Neue /
  League Gothic / Oswald*): títulos enormes que ocupan todo el ancho, a veces con
  la foto de la persona **encima** del texto (efecto profundidad).
- **Condensada fina con tracking amplio** para subtítulos ("CLASE DE", "+ SOCIAL",
  "Si llegas antes de las 8 pm").
- **Script/manuscrita rotada** para el nombre del invitado sobre la foto
  ("Irina Kuznetcova").
- El sitio hoy usa **Poppins** (navbar). Hay que decidir si el contenido dinámico
  adopta la display condensada de los flyers para que se sienta "de la marca".

### 3.3 Formas y layout recurrentes

- **Jerarquía fija del flyer**: encabezado pequeño (fecha/tipo) → palabra gigante
  → bloque fecha "01 / DIC" con línea divisoria → horarios → 📍 sede → píldora
  con el costo ("COVER GENERAL $80" en **pill con borde**).
- **Foto recortada (cutout)** de la persona a un lado, con glow naranja detrás.
- **Tabla de horarios** en dos columnas separadas por una línea vertical
  (`7:45 PM | RECEPCIÓN`).
- **Series**: el mismo template con distintos invitados (grid de flyers en el perfil).

### 3.4 Implicación: componentes estandarizados del sitio

El flyer ya ES un componente. La propuesta es convertir su estructura en
componentes web alimentados por datos:

| Componente | Alimentado por |
| ---------- | -------------- |
| `TarjetaSemana` — "Esta semana en LaTimba" (Mar / Jue) | Temporada vigente + eventos de la semana |
| `FlyerEvento` — invitado/a especial, colaboración | Evento |
| `TablaHorario` — recepción / clase / social | Temporada o evento |
| `PillCosto` — cover, promos | Temporada o evento |
| `TarjetaSede` — dirección + mapa | Sede |
| `BannerAviso` — "Hoy no hay clase", "Cambio de sede" | Aviso con fecha de expiración |

---

## 4. Modelo de datos (idea, no definitivo)

```
Temporada
  nombre, fechaInicio, fechaFin (opcional), activa
  sesiones: [ { dia: "martes", sedeId, ritmos[], horarios{recepcion, clase, social, cierre},
                cover, promo, instructorIds[] } ]

Evento   (puntual; se suma o reemplaza una sesión de la temporada)
  fecha, tipo (invitado | colaboracion | especial | cancelacion),
  titulo, sedeId, horarios, cover, invitadoIds[], aliados[], reserva ("DM", link),
  imagen, reemplazaSesion (bool)

Sede        nombre, direccion, mapsUrl, notas
Persona     nombre, rol (instructor | invitado), foto, instagram
Aviso       texto, desde, hasta
Cambio      (bitácora) quién, cuándo, mensajeOriginal, accionAplicada, antes, después
```

Regla del sitio: **"qué pasa el día X" = sesión de la temporada activa para ese
día de la semana, modificada por los eventos de esa fecha.**

### 4.1 Niveles y tipos de evento (estandarización)

Lo que publica LaTimba tiene tres niveles, de lo más fijo a lo más único. El
**tipo** del evento es el contrato: la admin (vía WhatsApp + IA) solo dice el tipo
y los datos, y el sitio ya sabe dónde y cómo desplegarlo con componentes fijos.

| Nivel | Tipo | Ejemplo real | Hero | Clases (semana) | Eventos · menú móvil · boleto |
| ----- | ---- | ------------ | ---- | --------------- | ----------------------------- |
| 1. Día regular | *(sin evento)* | Martes en Cabinho, jueves en Simón | La noche tal cual | Fila del día | — |
| 2. Día regular enriquecido | `invitados` | 1 dic: clase de salsa con Brenda + 11 invitados (12 flyers con la misma plantilla) | Tira de invitados (6 visibles + "+N más") | Etiqueta "Hoy: con 11 invitados" | — |
| 2. Día regular modificado | `cambio` | Cambio de horario o sede, o "no hay clase" | Datos cambiados + nota; si se cancela, salta a la siguiente noche y lo avisa | Datos cambiados + etiqueta; día tachado si se cancela | — |
| 3. Evento único | `especial` | 8 dic: Social Dance Night, LaTimba x Unspoken | Si es la próxima noche la protagoniza (título grande + reserva); si no, va en el boleto | Etiqueta si cae en un día regular | Flyer · flyer mini · boleto |

Implicaciones para el modelo de datos:

- `invitados` es una **lista** de cuentas de Instagram (una noche puede tener 11),
  no un evento por persona. La IA debería aceptar "hoy hay invitados: @a, @b, @c…".
- Los invitados no tienen flyer propio en el sitio: Instagram usa un flyer por
  persona, el sitio los agrupa en la noche.
- `cambio` y `especial` pueden traer su propia sede, horarios o cover, que
  sobreescriben los de la temporada solo para esa fecha.
- El precio tiene tramos reales ("gratis antes de las 8:00, $80 después"):
  conviene modelarlo así y no como nota libre.
- Prototipo de referencia: `prototype/agenda.js` (datos) y `prototype/proto.js`
  (tabla de tipos → componentes).

---

## 5. Flujo propuesto (cómo "habla" la admin con el sistema)

```
Admin (WhatsApp)                     Sistema
────────────────                     ───────
"El martes 8 es la noche de    ──▶  Webhook recibe mensaje
 bachata con Unspoken, reserva       │ ¿número en lista blanca? (si no, ignora)
 por DM"                             │ LLM con "herramientas" fijas
                                     │   → crear_evento({fecha: 2026-12-08, tipo: colaboracion,
                                     │       aliados: ["unspokenqro"], ritmos: ["bachata"], reserva: "DM"})
                               ◀──  "Voy a crear: Mar 8 dic · Social Dance Night (bachata)
                                      x Unspoken · Depósito Cabinho · reserva por DM.
                                      ¿Confirmo? (sí / no / corrige)"
"sí"                           ──▶  Guarda en MongoDB + bitácora
                               ◀──  "Listo ✅ Ya está en el sitio: latimba…/#eventos"
```

Ideas clave:

1. **La IA no escribe en la base directamente**: elige entre un set cerrado de
   acciones (tool use con esquemas estrictos) y **siempre pide confirmación**
   mostrando el resumen.
2. **Deshacer**: "deshaz lo último" revierte usando la bitácora.
3. **Consultar**: "¿qué dice el sitio para este jueves?" responde leyendo la DB.
4. **Flyer → datos**: la admin reenvía el flyer (imagen) que ya hizo para IG y la
   IA extrae fecha, invitada, horario, costo y sede (visión). Es el atajo más
   natural porque ya producen ese flyer de todos modos.
5. **Lista blanca** de números admin; todo lo demás se ignora.
6. Fechas relativas ("el martes", "mañana") se resuelven con zona horaria
   `America/Mexico_City`.

### Acciones candidatas (herramientas de la IA)

`crear_temporada`, `cerrar_temporada`, `editar_sesion`, `crear_evento`,
`editar_evento`, `cancelar_fecha`, `crear_sede`, `crear_persona`,
`publicar_aviso`, `consultar`, `deshacer`.

---

## 6. Arquitectura propuesta (de bajo costo)

```
WhatsApp (admin) ──▶ WhatsApp Cloud API (Meta) ──webhook──▶ API (Railway)
                                                              │
                                     LLM barato (tool use) ◀──┤
                                                              │
                                     MongoDB Atlas (free) ◀───┤
                                                              │
Sitio estático (nginx en Railway) ──fetch /api/agenda──────────┘
```

| Pieza | Opción recomendada | Notas |
| ----- | ------------------ | ----- |
| Canal | **WhatsApp Cloud API** oficial (Meta) | Requiere número dedicado (no puede ser el WhatsApp personal activo de la admin) y app en Meta for Developers |
| API | Node (Hono/Express) o Python (FastAPI) en **Railway** | El proyecto ya despliega en Railway; un servicio más |
| IA | **Claude Haiku** con *tool use* | Mensajes cortos → costo de centavos al mes. Alternativa: cualquier modelo pequeño con function calling |
| DB | **MongoDB Atlas** free tier | 512 MB sobran para años de temporadas/eventos |
| Imágenes | Bucket (Railway bucket / Cloudflare R2) | Para fotos de invitados y flyers |
| Sitio | El `index.html` actual hace `fetch` a la API y rellena las secciones | Alternativa: la API regenera un `agenda.json` estático en cada cambio (más rápido, sin depender de la API en vivo) |

### Alternativas que conviene evaluar

- **Twilio / 360dialog** como BSP: más fácil de arrancar, pero cobran encima de Meta.
- **Librerías no oficiales (Baileys, whatsapp-web.js)**: gratis, pero violan los
  términos de WhatsApp y el número puede ser **bloqueado**. No recomendado.
- **Telegram Bot API**: gratis y trivial, pero la admin vive en WhatsApp.
- **Sanity / Strapi / Payload CMS** como backend en vez de Mongo "a mano": dan
  panel visual de respaldo si el bot falla.

---

## 7. Costos estimados (2 dic 2026)

**Total: ~US$9–18 al mes (≈ $170–330 MXN)**, casi todo fijo (Railway + número
de WhatsApp). Con Claude Haiku 5.5: **~US$9–14 al mes**. No incluye tiempo de
desarrollo.

Supuestos de uso: ~30 cambios al mes (uno al día); cada cambio ≈ 3 mensajes
del bot (resumen → confirmación → "listo") y ≈ 3 llamadas a la IA de ~6k tokens
de entrada y ~1k de salida. Tipo de cambio supuesto: ~18.5 MXN/USD.

| Pieza | Costo mensual | Detalle |
| ----- | ------------- | ------- |
| WhatsApp Cloud API | **$0** | Las respuestas del bot dentro de las 24 h que abre la admin al escribir son mensajes de **servicio**: 1,000 gratis al mes por número (se usarían ~90). Después: **$0.1565 MXN** c/u (tarifa México, vigente desde 1 oct 2026) |
| Avisos que inicia el bot (opcional) | ~$1–2 MXN | Fuera de la ventana de 24 h deben ser plantilla *utility*: $0.1565 MXN c/u |
| IA — Claude Haiku 5.5 | ~US$0.10 | $0.10 / $0.50 por millón de tokens (entrada / salida, prompts < 100k) |
| IA — Claude Sonnet 5.5 (alternativa) | ~US$2 | $2 / $10 por millón; subir solo si Haiku interpreta mal los mensajes |
| IA — Claude Opus 5.5 (alternativa) | ~US$4 | $4 / $20 por millón |
| Railway (Hobby) | **US$5 fijo** | Incluye US$5 de consumo. El sitio estático usa ~37 MB de RAM (medido); con la API del bot sigue por debajo de US$5 |
| MongoDB Atlas | $0 | Plan gratis: 512 MB, 100 ops/s, 500 conexiones |
| Número dedicado (SIM) | ~US$3–8 | Estimación. La Cloud API no puede usar el WhatsApp personal de la admin |
| Dominio `latimbaqro.org` | ~US$1 | ~US$10–15 al año (estimación) |

Con 120 cambios al mes (escenario alto) la IA sube a ~US$0.40 (Haiku),
~US$8 (Sonnet) o ~US$16 (Opus); WhatsApp sigue en $0 (~360 mensajes < 1,000).

Decisiones y requisitos:

- **No usar el "Meta Business Agent"** (la IA de Meta): cobra US$2 por millón de
  tokens, ≈ 4–5 centavos de dólar por mensaje y sin mensajes gratis. Con Claude
  propio los mensajes son de *servicio* y entran en los 1,000 gratis.
- **Método de pago en Meta Billing Hub obligatorio**, aunque el gasto sea $0:
  sin él, Meta deja de entregar mensajes de servicio al pasar los 1,000 gratis.
- Meta solo cambia precios el 1 de enero, abril, julio u octubre, con aviso
  previo; revisar la tarifa de México en cada cambio.
- Sin verificar: tipo de cambio, precios unitarios de RAM/CPU de Railway (no
  cambian el total mientras el consumo quede en los US$5 incluidos), SIM y dominio.

Fuentes: tarifas de Meta en MXN (hojas oficiales "Cost per message in MXN…
effective October 1, 2026" y "…volume tiers"), [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing),
[Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing),
[Límites MongoDB Atlas free](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/),
[Railway: planes](https://docs.railway.com/pricing/plans).

---

## 8. Documentación para aprender (por pieza)

**WhatsApp**
- WhatsApp Cloud API — Get started: https://developers.facebook.com/docs/whatsapp/cloud-api/get-started
- Webhooks (recibir mensajes): https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks
- Enviar mensajes / mensajes interactivos (botones "Sí / No"): https://developers.facebook.com/docs/whatsapp/cloud-api/messages
- Descargar media (para leer flyers): https://developers.facebook.com/docs/whatsapp/cloud-api/reference/media
- Precios: https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing

**IA**
- Tool use (function calling) con Claude: https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview
- Structured outputs / esquemas estrictos: https://docs.claude.com/en/docs/build-with-claude/structured-outputs
- Visión (leer imágenes de flyers): https://docs.claude.com/en/docs/build-with-claude/vision
- Prompt caching (abarata el system prompt repetido): https://docs.claude.com/en/docs/build-with-claude/prompt-caching

**Datos**
- MongoDB Atlas — empezar: https://www.mongodb.com/docs/atlas/getting-started/
- Modelado de esquemas en MongoDB: https://www.mongodb.com/docs/manual/data-modeling/
- Validación con JSON Schema en colecciones: https://www.mongodb.com/docs/manual/core/schema-validation/

**Infra**
- Railway — servicios y variables: https://docs.railway.com/
- Railway — buckets: https://docs.railway.com/guides/storage-buckets

**Diseño**
- Bebas Neue / Oswald / League Gothic en Google Fonts: https://fonts.google.com/
- Design tokens (para pasar paleta y tipografía del flyer al CSS): https://www.designtokens.org/

---

## 9. Riesgos y preguntas abiertas

- ¿Quién es "la admin" y desde qué número escribiría? (Cloud API pide un número
  que no esté en uso en la app normal de WhatsApp; puede ser un chip nuevo.)
- ¿Verificación de negocio en Meta? Para volúmenes bajos se puede arrancar sin ella,
  pero conviene confirmarlo.
- ¿El sitio debe mostrar **solo** lo vigente o también un archivo de eventos pasados?
- ¿Qué pasa con "Jueves en Simón"? Falta dirección y horarios.
- ¿Las fotos de invitados se suben por WhatsApp también?
- ¿Quieren que la IA **redacte** textos con su voz, o solo actualice datos?
- Riesgo de que la IA interprete mal → mitigado con confirmación + deshacer + bitácora.
- Idea futura: que el mismo bot responda los comentarios "info / costo" de IG
  (Instagram Messaging API) con los datos vigentes.

---

## 10. SRS

### 10.1 Requisitos funcionales

_Pendiente._

### 10.2 Requisitos no funcionales

_Pendiente._
