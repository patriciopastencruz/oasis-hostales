document.getElementById('year').textContent = new Date().getFullYear();

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const header = document.querySelector('.site-header');
navToggle.addEventListener('click', () => {
  const isOpen = header.classList.toggle('nav-open');
  navToggle.setAttribute('aria-expanded', isOpen);
});
document.querySelectorAll('.main-nav a').forEach(link => {
  link.addEventListener('click', () => header.classList.remove('nav-open'));
});

// Lightbox for gallery (grouped: each data-group cycles only through its own photos)
// Uses event delegation on document.body so it keeps working even if triggers are re-rendered.
if (document.querySelector('[data-lightbox]')) {
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.innerHTML = `
    <button class="lightbox-close" aria-label="Cerrar">&times;</button>
    <button class="lightbox-nav lightbox-prev" aria-label="Anterior">&#10094;</button>
    <img src="" alt="">
    <button class="lightbox-nav lightbox-next" aria-label="Siguiente">&#10095;</button>
  `;
  document.body.appendChild(overlay);

  const imgEl = overlay.querySelector('img');
  let activeGroup = [];
  let currentIndex = 0;

  function getAlt(link) {
    return link.dataset.alt || link.querySelector('img')?.alt || '';
  }

  function render() {
    const link = activeGroup[currentIndex];
    imgEl.src = link.dataset.src;
    imgEl.alt = getAlt(link);
  }
  function openLightbox(group, index) {
    activeGroup = group;
    currentIndex = index;
    render();
    overlay.classList.add('active');
  }
  function closeLightbox() {
    overlay.classList.remove('active');
  }
  function showRelative(delta) {
    currentIndex = (currentIndex + delta + activeGroup.length) % activeGroup.length;
    render();
  }

  document.body.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox]');
    if (!trigger) return;
    e.preventDefault();
    const groupName = trigger.dataset.group || 'default';
    const group = Array.from(document.querySelectorAll('[data-lightbox]'))
      .filter(t => (t.dataset.group || 'default') === groupName);
    openLightbox(group, group.indexOf(trigger));
  });

  overlay.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  overlay.querySelector('.lightbox-prev').addEventListener('click', () => showRelative(-1));
  overlay.querySelector('.lightbox-next').addEventListener('click', () => showRelative(1));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showRelative(-1);
    if (e.key === 'ArrowRight') showRelative(1);
  });
}

// Reserva dentro de la misma página: los enlaces al formulario de reservas del ERP
// abren una ventana emergente con el formulario embebido (sin salir del sitio).
// Si el visitante usa Ctrl/Cmd/clic central, o JS falla, el enlace funciona normal.
(() => {
  const RESERVA_PATH = '/reservar/hostal-oasis-campestre';
  const modal = document.createElement('div');
  modal.className = 'reserva-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Reservar');
  modal.innerHTML = `
    <div class="reserva-panel">
      <div class="reserva-bar">
        <span>Reserva tu estadía</span>
        <a class="reserva-external" target="_blank" rel="noopener">Abrir en pestaña nueva ↗</a>
        <button type="button" class="reserva-close" aria-label="Cerrar">&times;</button>
      </div>
      <div class="reserva-loading">Cargando formulario…</div>
      <iframe class="reserva-frame" title="Formulario de reserva" allow="clipboard-write"></iframe>
    </div>`;
  document.body.appendChild(modal);

  const frame = modal.querySelector('.reserva-frame');
  const loading = modal.querySelector('.reserva-loading');
  const external = modal.querySelector('.reserva-external');

  function open(url) {
    loading.hidden = false;
    frame.onload = () => { loading.hidden = true; };
    frame.src = url;
    external.href = url;
    modal.classList.add('active');
    document.body.classList.add('reserva-open');
  }
  function close() {
    modal.classList.remove('active');
    document.body.classList.remove('reserva-open');
    frame.removeAttribute('src');
  }

  document.body.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link || e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    let url;
    try { url = new URL(link.href); } catch { return; }
    if (!url.pathname.startsWith(RESERVA_PATH) || !url.hostname.endsWith('oasis-erp.cl')) return;
    e.preventDefault();
    open(link.href);
  });
  modal.querySelector('.reserva-close').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) close();
  });
})();
