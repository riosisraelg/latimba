/* ════════════════════════════════════════════════
   LATIMBA — Render del prototipo
   Pinta cada [data-slot] a partir de window.LATIMBA_DATA.
   Regla: "qué pasa el día X" = sesión de la temporada para ese día
   de la semana + los eventos de esa fecha.
   Para probar otra fecha: index.html?hoy=2026-12-08
   ════════════════════════════════════════════════ */

const DATA = window.LATIMBA_DATA;

const DIAS  = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const PIN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>';

/* Los textos vienen de la admin vía IA: siempre se escapan */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* — fechas en hora local, sin zonas horarias de por medio — */
const parse = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const iso   = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const hoyParam = new URLSearchParams(location.search).get('hoy');
const HOY = hoyParam ? parse(hoyParam) : parse(iso(new Date()));

function hora(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

function proximaFecha(dia) {
  return addDays(HOY, (dia - HOY.getDay() + 7) % 7);
}

function relativo(fecha) {
  const diff = Math.round((fecha - HOY) / 864e5);
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Mañana';
  return `Este ${DIAS[fecha.getDay()]}`;
}

/* Fechas más lejanas que la próxima noche: cuánto falta, en palabras */
const diasHasta = (fecha) => Math.round((fecha - HOY) / 864e5);

function cuando(fecha) {
  const diff = diasHasta(fecha);
  if (diff < 7) return relativo(fecha);
  if (diff < 14) return `El próximo ${DIAS[fecha.getDay()]}`;
  return `${DIAS[fecha.getDay()]} ${fecha.getDate()} de ${MESES[fecha.getMonth()]}`;
}

function faltan(fecha) {
  const diff = diasHasta(fecha);
  if (diff === 0) return 'hoy';
  if (diff === 1) return 'mañana';
  return `en ${diff} días`;
}

/* Personas: nombre si lo conocemos, si no su @ de Instagram */
const persona = (id) => DATA.personas[id]?.nombre ?? `@${id}`;
const lista = (xs) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`;
const eventosDe = (fecha) => DATA.eventos.filter((e) => e.fecha === iso(fecha));

function slot(name, html) {
  const el = document.querySelector(`[data-slot="${name}"]`);
  if (el) el.innerHTML = html;
}

/* ════════════════════════════════════════════════
   TIPOS DE EVENTO — el contrato con el sistema de WhatsApp.
   La admin solo dice el tipo y los datos; aquí se decide dónde se despliega.

   tipo        nivel            hero                        clases (semana)        eventos · menú · boleto
   ─────────── ──────────────── ─────────────────────────── ────────────────────── ───────────────────────
   (ninguno)   día regular      la noche, tal cual          fila del día           —
   invitados   día regular +    tira de invitados           etiqueta "Con N        —
                                                            invitados"
   cambio      día regular ±    datos cambiados + nota      datos cambiados + nota —
                                (cancelada: salta a la
                                 siguiente noche)
   especial    único            si es la próxima noche,     etiqueta si cae en     flyer · flyer mini ·
                                la protagoniza; si no,      un día regular         boleto en el hero
                                va en el boleto
   ════════════════════════════════════════════════ */

const ESPECIALES = DATA.eventos
  .filter((e) => e.tipo === 'especial' && parse(e.fecha) >= HOY)
  .sort((a, b) => a.fecha.localeCompare(b.fecha));

/* Una noche = sesión de la temporada (si hay) + los eventos de esa fecha, aplicados por tipo */
function noche(fecha, sesion) {
  const evs = eventosDe(fecha);
  const cambio = evs.find((e) => e.tipo === 'cambio');
  const invitados = evs.find((e) => e.tipo === 'invitados');
  const especial = evs.find((e) => e.tipo === 'especial');

  const base = sesion ?? { dia: fecha.getDay(), ritmos: especial?.ritmos ?? [] };
  const n = { ...base, fecha, cambio, invitados, especial };

  /* cambio y especial pueden traer sede, horarios o cover propios */
  for (const ev of [cambio, especial]) {
    if (!ev) continue;
    for (const k of ['sede', 'horarios', 'cover', 'promo']) if (ev[k] !== undefined) n[k] = ev[k];
  }
  n.cancelada = Boolean(cambio?.cancelada);
  return n;
}

/* Los días regulares de esta semana, cada uno con su próxima fecha */
const noches = DATA.temporada.sesiones
  .map((s) => noche(proximaFecha(s.dia), s))
  .sort((a, b) => a.fecha - b.fecha);

/* La próxima noche que sí ocurre: regular o especial fuera de temporada */
function proximaNoche() {
  const candidatas = [...noches];
  for (const e of ESPECIALES) {
    if (!candidatas.some((n) => iso(n.fecha) === e.fecha)) candidatas.push(noche(parse(e.fecha), null));
  }
  /* una regular cancelada cede su lugar a la misma sesión de la semana siguiente */
  for (const n of noches.filter((x) => x.cancelada)) {
    candidatas.push(noche(addDays(n.fecha, 7), DATA.temporada.sesiones.find((s) => s.dia === n.dia)));
  }
  return candidatas.filter((n) => !n.cancelada).sort((a, b) => a.fecha - b.fecha)[0];
}

const aliadosDe = (e) => e.aliados?.length ? `LaTimba x ${lista(e.aliados.map((a) => '@' + a))}` : '';
const reservaDe = (e, clase = 'pill') => e.reserva?.tipo === 'dm'
  ? `<a class="${clase}" href="${esc(e.reserva.url)}" target="_blank" rel="noopener">Reserva por DM</a>`
  : '';

/* ── COMPONENTE · tira de invitados (tipo "invitados") ── */
const VISIBLES = 6;
function tiraInvitados(ev) {
  const chips = ev.invitados.map((id, i) =>
    `<a class="guest${i >= VISIBLES ? ' is-extra' : ''}" href="https://www.instagram.com/${esc(id)}/" target="_blank" rel="noopener">${esc(persona(id))}</a>`).join('');
  const resto = ev.invitados.length - VISIBLES;
  return `
    <div class="guests">
      <p class="guests-count">${ev.invitados.length === 1 ? 'Invitado especial' : `${ev.invitados.length} invitados especiales`}</p>
      <div class="guest-list">
        ${chips}
        ${resto > 0 ? `<button class="guest guest-more" type="button" aria-expanded="false">+${resto} más</button>` : ''}
      </div>
    </div>`;
}

/* ── COMPONENTE · boleto (tipo "especial" que no es la próxima noche) ── */
function boleto(n) {
  const e = ESPECIALES.find((x) => x.fecha !== iso(n.fecha));
  if (!e) {
    const aviso = DATA.avisos.find((a) => parse(a.desde) <= HOY && HOY <= parse(a.hasta));
    return aviso ? `<aside class="stub stub-texto" aria-label="Aviso"><p class="stub-copy">${esc(aviso.texto)}</p></aside>` : '';
  }

  const f = parse(e.fecha);
  const n2 = noche(f, DATA.temporada.sesiones.find((s) => s.dia === f.getDay()));
  const sede = n2.sede ? DATA.sedes[n2.sede].nombre : '';
  /* el boleto dice cuándo, en palabras, para no confundirlo con la fecha de la noche del hero */
  const meta = [`<b>${esc(cuando(f))}</b>`, ...[e.ritmos?.length ? lista(e.ritmos) : '', sede].filter(Boolean).map((x) => `<span>${esc(x)}</span>`)].join(' · ');
  const quien = aliadosDe(e) || e.subtitulo || '';

  return `
    <aside class="stub" aria-label="Evento especial: ${esc(e.titulo)}">
      <p class="stub-date" aria-label="${f.getDate()} de ${MESES[f.getMonth()]}">
        <span class="d">${String(f.getDate()).padStart(2, '0')}</span>
        <span class="m">${MESES[f.getMonth()].toUpperCase()}</span>
        <span class="rel">${faltan(f)}</span>
      </p>
      <div class="stub-body">
        <p class="stub-meta">${meta}</p>
        <h2 class="stub-title">${esc(e.titulo)}</h2>
        ${quien ? `<p class="stub-who">${esc(quien)}</p>` : ''}
        ${reservaDe(e, 'pill stub-cta')}
      </div>
    </aside>`;
}

/* ── HERO ─────────────────────────────────────── */
function renderHero() {
  const n = proximaNoche();
  const sede = DATA.sedes[n.sede];
  const { especial, invitados, cambio } = n;

  const ritmo = invitados?.ritmo ? invitados.ritmo : lista(n.ritmos);
  let titulo = especial ? esc(especial.titulo) : `Clase de ${esc(ritmo.toLowerCase())} + social`;
  if (invitados?.instructores?.length) titulo += ` <span class="con">con</span> ${esc(lista(invitados.instructores.map(persona)))}`;
  const aliados = especial && aliadosDe(especial) ? `<p class="hero-title"><span class="con">LaTimba x</span> ${esc(lista(especial.aliados.map((a) => '@' + a)))}</p>` : '';
  const nota = cambio?.motivo ? `<p class="hero-change"><b>Cambio esta semana:</b> ${esc(cambio.motivo)}</p>` : '';

  /* si la regular de esta semana se canceló, se avisa aunque el hero muestre otra noche */
  const cancelada = noches.find((x) => x.cancelada && x.fecha < n.fecha);
  const notaCancelada = cancelada
    ? `<p class="hero-change"><b>${esc(relativo(cancelada.fecha))} no hay clase.</b> ${esc(cancelada.cambio.motivo ?? '')}</p>`
    : '';

  const h = n.horarios;
  const horario = h
    ? `<dl class="schedule">
         <dt>${hora(h.recepcion)}</dt><dd>Recepción</dd>
         <dt>${hora(h.clase)}</dt><dd>Clase</dd>
         <dt>${hora(h.social)}</dt><dd>Social hasta la ${hora(h.cierre)}</dd>
       </dl>`
    : `<p class="pending">Horario por confirmar</p>`;

  const direccion = !sede
    ? `<span class="venue-name">${PIN}<span>Sede por confirmar</span></span>`
    : sede.direccion
      ? `<a class="venue-name" href="${esc(sede.mapsUrl)}" target="_blank" rel="noopener">${PIN}<span>${esc(sede.nombre)}<small>${esc(sede.direccion)}</small></span></a>`
      : `<span class="venue-name">${PIN}<span>${esc(sede.nombre)}<small>Dirección por confirmar</small></span></span>`;

  const costo = n.cover != null
    ? `<span class="pill">Cover general $${n.cover}</span>${n.promo ? `<span class="promo">${esc(n.promo)}</span>` : ''}`
    : '';
  const reserva = especial ? reservaDe(especial, 'pill pill-solid') : '';

  const stub = boleto(n);
  const act = new Date(DATA.actualizado);

  document.querySelector('[data-slot="hero"]')?.classList.toggle('has-stub', Boolean(stub));
  slot('hero', `
    <p class="kicker">${relativo(n.fecha)} en LaTimba</p>
    <h1 class="hero-day" id="hero-day">${DIAS[n.fecha.getDay()]}</h1>
    <div class="hero-titles">
      ${notaCancelada}
      <p class="hero-title${especial ? ' hero-title--especial' : ''}">${titulo}</p>
      ${aliados}${nota}
      ${invitados?.invitados?.length ? tiraInvitados(invitados) : ''}
    </div>
    ${stub}
    <div class="hero-grid-info">
      <div class="date-block" aria-label="${n.fecha.getDate()} de ${MESES[n.fecha.getMonth()]}">
        ${diasHasta(n.fecha) < 2 ? `<span class="rel">${relativo(n.fecha)}</span>` : ''}
        <span class="d">${String(n.fecha.getDate()).padStart(2, '0')}</span>
        <span class="m">${MESES[n.fecha.getMonth()].toUpperCase()}</span>
      </div>
      ${horario}
      <div class="venue">${direccion}${reserva}${costo}</div>
    </div>
    <p class="updated">Agenda actualizada el ${act.getDate()} de ${MESES[act.getMonth()]}, ${hora(`${act.getHours()}:${act.getMinutes()}`)}</p>
  `);

  /* "+N más" despliega el resto de invitados */
  document.querySelector('.guest-more')?.addEventListener('click', (ev) => {
    ev.currentTarget.closest('.guests').classList.add('is-open');
    ev.currentTarget.remove();
  });
}

/* ── ASÍ ES UNA NOCHE ─────────────────────────── */
function renderNoche() {
  const h = DATA.temporada.sesiones.find((s) => s.horarios)?.horarios;
  if (!h) return;
  slot('noche', `
    <li><time>${hora(h.recepcion)}</time><h3>Llegas</h3><p>Recepción. Si llegas temprano, a veces la entrada es gratis.</p></li>
    <li><time>${hora(h.clase)}</time><h3>Aprendes</h3><p>Una hora de clase para todos los niveles. No necesitas pareja.</p></li>
    <li><time>${hora(h.social)}</time><h3>Bailas</h3><p>Social hasta la ${hora(h.cierre)}: pones en práctica lo que aprendiste y conoces gente.</p></li>
  `);
}

/* ── LA SEMANA (días regulares + lo que les pasa esta semana) ── */
function renderSemana() {
  slot('temporada-lede', `${esc(DATA.temporada.nombre)}: así quedan las noches desde el ${parse(DATA.temporada.desde).getDate()} de ${MESES[parse(DATA.temporada.desde).getMonth()]}.`);

  const filas = [...noches].sort((a, b) => a.dia - b.dia).map((n) => {
    const sede = DATA.sedes[n.sede];
    const h = n.horarios;
    const horario = h ? `Clase ${hora(h.clase)} · Social ${hora(h.social)}` : 'Horario por confirmar';

    /* etiquetas: lo que pasa esta semana sobre el día regular, según el tipo */
    const tags = [
      n.invitados ? `<span class="tag">${esc(cuando(n.fecha))}: con ${n.invitados.invitados.length} invitados</span>` : '',
      n.especial ? `<span class="tag tag-especial">${esc(cuando(n.fecha))}: ${esc(n.especial.titulo)}</span>` : '',
      n.cambio && !n.cancelada && n.cambio.motivo ? `<span class="tag tag-cambio">${esc(cuando(n.fecha))}: ${esc(n.cambio.motivo)}</span>` : '',
      n.cancelada ? `<span class="tag tag-cambio">${esc(cuando(n.fecha))} no hay clase${n.cambio.motivo ? `: ${esc(n.cambio.motivo)}` : ''}</span>` : '',
    ].join('');

    const derecha = n.cover != null
      ? `<span class="pill">$${n.cover}</span>`
      : `<a class="pending" href="${esc(DATA.contacto.whatsapp)}" target="_blank" rel="noopener">Pregunta en la Tribu</a>`;
    return `
      <article class="session${n.cancelada ? ' is-cancelled' : ''}">
        <h3 class="session-day">${DIAS[n.dia]}</h3>
        <div class="session-info">
          <h3>${esc(sede.nombre)}${sede.zona ? ` · ${esc(sede.zona)}` : ''}</h3>
          <p><span class="rhythms">${esc(lista(n.ritmos))}</span> — ${horario}</p>
          <p>${sede.direccion ? esc(sede.direccion) : 'Dirección por confirmar'}</p>
          ${tags ? `<p class="tags">${tags}</p>` : ''}
        </div>
        ${derecha}
      </article>`;
  });
  slot('semana', filas.join(''));
}

/* ── EVENTOS ESPECIALES (flyers) — solo tipo "especial" ── */
function renderEventos() {
  if (!ESPECIALES.length) {
    const vacio = `<p class="empty">Por ahora no hay eventos especiales. Los anunciamos primero en la Tribu Latimba.</p>`;
    slot('eventos', vacio);
    slot('menu-eventos', vacio);
    slot('menu-eventos-nav', '');
    return;
  }

  /* El mismo flyer se pinta en la sección y, condensado, en el menú móvil */
  slot('eventos', ESPECIALES.map((e) => flyer(e)).join(''));
  slot('menu-eventos', ESPECIALES.map((e) => flyer(e, 'mini')).join(''));
  railNav(ESPECIALES.length);
}

/* Carrusel del menú: se ven 2 flyers completos; con más, se pagina de 2 en 2 */
function railNav(total) {
  const rail = document.querySelector('[data-slot="menu-eventos"]');
  if (!rail || total <= 2) return slot('menu-eventos-nav', '');

  slot('menu-eventos-nav', `
    <span class="rail-count" aria-live="polite"></span>
    <button class="rail-btn" data-dir="-1" aria-label="Eventos anteriores">‹</button>
    <button class="rail-btn" data-dir="1" aria-label="Más eventos">›</button>`);

  const count = document.querySelector('.rail-count');
  const [prev, next] = document.querySelectorAll('.rail-btn');

  const sync = () => {
    const card = rail.firstElementChild.getBoundingClientRect().width + 10; // + gap
    const first = Math.round(rail.scrollLeft / card) + 1;
    const last = Math.min(first + 1, total);
    count.textContent = `${first}–${last} de ${total}`;
    prev.disabled = first === 1;
    next.disabled = last === total;
  };

  [prev, next].forEach((b) => b.addEventListener('click', () => {
    rail.scrollBy({ left: Number(b.dataset.dir) * rail.clientWidth, behavior: 'smooth' });
  }));
  rail.addEventListener('scroll', sync, { passive: true });
  sync();
}

/* ── COMPONENTE · flyer de evento especial (normal y mini) ── */
function flyer(e, variante = '') {
  const f = parse(e.fecha);
  const n = noche(f, DATA.temporada.sesiones.find((s) => s.dia === f.getDay()));
  const sede = n.sede ? DATA.sedes[n.sede].nombre : '';
  const quien = aliadosDe(e) || e.subtitulo || '';
  const reserva = reservaDe(e, '');
  return `
    <article class="flyer especial${variante ? ` flyer--${variante}` : ''}">
      <div>
        <p class="flyer-type">Evento especial</p>
        <h3 class="flyer-title">${esc(e.titulo)}</h3>
        ${quien ? `<p class="flyer-who">${esc(quien)}</p>` : ''}
      </div>
      <div class="flyer-foot">
        <p class="flyer-date"><span class="d">${String(f.getDate()).padStart(2, '0')}</span><span class="m">${MESES[f.getMonth()].toUpperCase()}</span></p>
        <p class="flyer-meta">${DIAS[f.getDay()]}${sede ? `<br>${esc(sede)}` : ''}${reserva ? `<br>${reserva}` : ''}</p>
      </div>
    </article>`;
}

/* ── CONTACTO + FOOTER ────────────────────────── */
function renderContacto() {
  const c = DATA.contacto;
  slot('contacto', `
    <div>
      <h3>Únete a la ${esc(c.grupo)}</h3>
      <p>En el grupo de WhatsApp avisamos cambios de sede, horarios y eventos antes que en ningún otro lado.</p>
    </div>
    <div class="join-actions">
      <a class="btn solid" href="${esc(c.whatsapp)}" target="_blank" rel="noopener">Entrar al grupo de WhatsApp</a>
      <a class="btn line" href="${esc(c.instagram)}" target="_blank" rel="noopener">Seguir a @latimba.qro</a>
    </div>
  `);

  const sedes = noches.map((n) => {
    const s = DATA.sedes[n.sede];
    return `<p>${DIAS[n.dia][0].toUpperCase() + DIAS[n.dia].slice(1)}: ${esc(s.nombre)}</p>`;
  }).join('');

  slot('footer', `
    <div><h4>Dónde bailamos</h4>${sedes}</div>
    <div><h4>La página</h4><a href="#clases">Clases</a><a href="#eventos">Eventos</a><a href="#nosotros">Nosotros</a></div>
    <div><h4>Síguenos</h4><a href="${esc(c.instagram)}" target="_blank" rel="noopener">Instagram</a><a href="${esc(c.whatsapp)}" target="_blank" rel="noopener">${esc(c.grupo)}</a></div>
  `);
}

renderHero();
renderNoche();
renderSemana();
renderEventos();
renderContacto();
