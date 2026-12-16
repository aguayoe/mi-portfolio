// Menú móvil accesible, formulario con fallback mailto y botón "subir arriba".
// Migrado del antiguo scripts.js; los textos los aporta el diccionario i18n vía data-*.

document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');
  const overlay = document.getElementById('nav-overlay');

  function openNav() {
    document.body.classList.add('nav-open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'true');
    if (overlay) overlay.hidden = false;
  }

  function closeNav() {
    document.body.classList.remove('nav-open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    if (overlay) overlay.hidden = true;
  }

  if (overlay) overlay.hidden = true;

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      if (document.body.classList.contains('nav-open')) closeNav();
      else openNav();
    });

    if (overlay) overlay.addEventListener('click', closeNav);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeNav();
    });

    nav.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', closeNav);
    });
  }

  // ---------
  // Formulario: fallback mailto
  // ---------
  const form = document.getElementById('contact-form') as HTMLFormElement | null;
  const status = document.getElementById('form-status');

  if (form) {
    const d = form.dataset;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (status) status.textContent = d.msgSending ?? '';

      const name = (form.querySelector('#name') as HTMLInputElement).value.trim();
      const email = (form.querySelector('#email') as HTMLInputElement).value.trim();
      const message = (form.querySelector('#message') as HTMLTextAreaElement).value.trim();

      if (!name || !email || !message) {
        if (status) status.textContent = d.msgRequired ?? '';
        return;
      }

      const subject = encodeURIComponent(`${d.msgSubject ?? ''}${name}`);
      const body = encodeURIComponent(`${d.msgName ?? ''}: ${name}\n${d.msgEmail ?? ''}: ${email}\n\n${d.msgMessage ?? ''}:\n${message}`);

      try {
        window.location.href = `mailto:${d.email ?? ''}?subject=${subject}&body=${body}`;
        if (status) status.textContent = d.msgOpened ?? '';
        form.reset();
      } catch (err) {
        console.error(err);
        if (status) status.textContent = d.msgError ?? '';
      }
    });
  }

  // ---------
  // Botón "subir arriba"
  // ---------
  const scrollTopBtn = document.getElementById('scroll-top');
  function updateScrollTopBtn() {
    if (!scrollTopBtn) return;
    if (window.scrollY > 450) scrollTopBtn.classList.add('is-visible');
    else scrollTopBtn.classList.remove('is-visible');
  }
  updateScrollTopBtn();
  window.addEventListener('scroll', updateScrollTopBtn, { passive: true });
});
