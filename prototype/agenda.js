/* ════════════════════════════════════════════════
   LATIMBA — Datos del prototipo
   Simula la respuesta de GET /api/agenda (ver documentation/ideas-sistema-contenido.md §4).
   En el sistema real, la admin cambia esto escribiendo por WhatsApp.

   Tres niveles, de lo más fijo a lo más único:
   1. temporada.sesiones  → los días regulares (se repiten cada semana)
   2. eventos tipo "invitados" / "cambio" → modifican UN día regular
   3. eventos tipo "especial" → noches únicas, sin regularidad
   El tipo decide dónde y cómo se despliega cada cosa (ver proto.js).
   ════════════════════════════════════════════════ */

window.LATIMBA_DATA = {
  actualizado: "2026-12-01T14:56:00-06:00",

  sedes: {
    cabinho: {
      nombre: "Depósito Cabinho",
      zona: "Suc. Centro",
      direccion: "Av. Luis Pasteur Sur 32, Centro, Querétaro",
      mapsUrl: "https://maps.google.com/?q=Av.+Luis+Pasteur+Sur+32,+Centro,+Quer%C3%A9taro",
    },
    simon: {
      nombre: "Simón",
      zona: "Querétaro",
      direccion: null, // pendiente: la admin aún no la manda
      mapsUrl: null,
    },
  },

  /* Personas con nombre conocido; el resto se muestra por su @ de Instagram */
  personas: {
    brenda: { nombre: "Brenda", rol: "instructor" },
    "hi.im.irina": { nombre: "Irina Kuznetcova", rol: "invitado" },
  },

  /* 1 · DÍAS REGULARES */
  temporada: {
    nombre: "Temporada Centro",
    desde: "2026-11-24",
    sesiones: [
      {
        dia: 2, // martes
        sede: "cabinho",
        ritmos: ["Salsa", "Bachata"],
        horarios: { recepcion: "19:45", clase: "20:00", social: "21:00", cierre: "01:30" },
        cover: 80,
        promo: "Entrada gratis si llegas antes de las 8 pm",
      },
      {
        dia: 4, // jueves
        sede: "simon",
        ritmos: ["Salsa", "Bachata"],
        horarios: null, // por confirmar
        cover: null,
        promo: null,
      },
    ],
  },

  eventos: [
    /* 2 · DÍA REGULAR CON INVITADOS — la noche de siempre, enriquecida.
       Fuente: los 12 flyers "01 DIC | INVITADO/A ESPECIAL" de @latimba.qro */
    {
      fecha: "2026-12-01",
      tipo: "invitados",
      ritmo: "Salsa",
      instructores: ["brenda"],
      invitados: [
        "hi.im.irina", "virileona", "paco_on2", "maauraolvera", "moisesramosuf", "manuisthisguy",
        "ivansalsa_dance", "abnz_010", "line_torresx", "davidemprendemex", "vale.morenoo",
      ],
    },

    /* 3 · EVENTO ESPECIAL — único, no se repite */
    {
      fecha: "2026-12-08",
      tipo: "especial",
      titulo: "Social Dance Night",
      subtitulo: "Una noche para bailar bachata y conocer gente nueva",
      ritmos: ["Bachata"],
      aliados: ["unspokenqro"],
      reserva: { tipo: "dm", url: "https://www.instagram.com/latimba.qro/" },
    },

    /* Ejemplo de "cambio" (descomentar para probar):
    { fecha: "2026-12-03", tipo: "cambio", cancelada: true, motivo: "Simón cierra por evento privado" },
    { fecha: "2026-12-15", tipo: "cambio", horarios: { recepcion: "20:15", clase: "20:30", social: "21:30", cierre: "01:30" }, motivo: "La clase empieza media hora más tarde" },
    */
  ],

  /* Avisos de texto libre (sin evento detrás). Los especiales ya se anuncian solos. */
  avisos: [],

  contacto: {
    whatsapp: "https://chat.whatsapp.com/HYkpcfWipNBLESnJoVdJAE",
    grupo: "Tribu Latimba",
    instagram: "https://www.instagram.com/latimba.qro/",
  },
};
