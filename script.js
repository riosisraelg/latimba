/* ════════════════════════════════════════════════
   LATIMBA — Dynamic island navbar
   ════════════════════════════════════════════════ */

const island    = document.getElementById('island');
const toggleBtn = document.getElementById('menuToggle');
const backdrop  = document.getElementById('backdrop');
const logoLink  = document.getElementById('logoLink');
const wordmark  = document.getElementById('wordmarkLink');
const menuLinks = document.querySelectorAll('.menu-link');

function openMenu() {
  island.classList.add('is-open');
  document.body.classList.add('menu-open');
  toggleBtn.setAttribute('aria-expanded', 'true');
  toggleBtn.setAttribute('aria-label', 'Cerrar menú');
}

function closeMenu() {
  island.classList.remove('is-open');
  document.body.classList.remove('menu-open');
  toggleBtn.setAttribute('aria-expanded', 'false');
  toggleBtn.setAttribute('aria-label', 'Abrir menú');
}

function toggleMenu() {
  island.classList.contains('is-open') ? closeMenu() : openMenu();
}

toggleBtn.addEventListener('click', toggleMenu);
backdrop.addEventListener('click', closeMenu);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && island.classList.contains('is-open')) closeMenu();
});

/* Los links del menú cierran la isla y hacen scroll a la sección */
menuLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    closeMenu();
    setTimeout(() => {
      target && target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 350);
  });
});

/* Logo y wordmark: cerrar menú y volver arriba */
[logoLink, wordmark].forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    closeMenu();
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 350);
  });
});

/* Scroll lock + cierre por gesto:
   Con el menú abierto la página queda bloqueada (body.menu-open → overflow hidden),
   pero CUALQUIER gesto de scroll — rueda o swipe táctil, en cualquier dirección
   (con scroll natural de Mac incluido) — cierra el menú y devuelve el control
   para navegar. El propio gesto continúa scrolleando la página. */
function gestureClose(e) {
  if (!island.classList.contains('is-open')) return;
  // Zonas con scroll propio dentro del menú ([data-menu-scroll]) se deslizan sin
  // cerrarlo, pero solo si de verdad tienen contenido que desplazar
  for (let el = e.target; el && el !== island; el = el.parentElement) {
    if (el.hasAttribute && el.hasAttribute('data-menu-scroll')
      && (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth)) return;
  }
  closeMenu();
  // No hacemos preventDefault: tras liberar el lock, el desplazamiento sigue natural.
}

document.addEventListener('wheel', gestureClose, { passive: true });
document.addEventListener('touchmove', gestureClose, { passive: true });

/* Dispositivos sin hover (touch): el navbar permanece siempre revelado */
const hoverMQ = window.matchMedia('(hover: none)');
const syncHoverMode = () => island.classList.toggle('no-hover', hoverMQ.matches);
syncHoverMode();
hoverMQ.addEventListener('change', syncHoverMode);

/* Zona interactiva: toda la franja superior de la pantalla revela el navbar.
   Así funciona aunque el mouse no pase exactamente sobre la píldora. */
const HOVER_ZONE_HEIGHT = 150; // px desde el borde superior

document.addEventListener('mousemove', (e) => {
  island.classList.toggle('is-hover', e.clientY <= HOVER_ZONE_HEIGHT);
});
