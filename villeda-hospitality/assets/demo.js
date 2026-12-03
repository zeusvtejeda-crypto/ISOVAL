/* VILLEDA Hospitality & Tourism — utilidades compartidas de las demos.
   WhatsApp: pon el número del cliente (con 52, sin espacios) en <body data-wa="52322...">.
   Vacío = WhatsApp abre y deja elegir el contacto (útil para enseñar la demo). */
(function () {
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const q = new URLSearchParams(location.search);
  let lang = q.get('lang') || store.get('vh-lang') || 'es';
  if (lang !== 'en') lang = 'es';
  const listeners = [];

  const VD = window.VD = {
    store,
    get lang() { return lang; },
    t(o) { return o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.es); },
    onLang(fn) { listeners.push(fn); },
    setLang(l) {
      lang = l === 'en' ? 'en' : 'es';
      document.documentElement.dataset.lang = lang;
      document.documentElement.lang = lang;
      store.set('vh-lang', lang);
      document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
      document.querySelectorAll('[data-ph-es]').forEach(el => { el.placeholder = el.dataset['ph' + (lang === 'en' ? 'En' : 'Es')]; });
      listeners.forEach(fn => fn(lang));
    },
    mxn(n) { return '$' + Math.round(n).toLocaleString('es-MX') + ' MXN'; },
    usd(n) { return 'US$' + Math.round(n).toLocaleString('en-US'); },
    wa(text) {
      const num = (document.body.dataset.wa || '').replace(/\D/g, '');
      window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    },
    toast(msg) {
      let el = document.querySelector('.toast');
      if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
      el.textContent = msg; el.classList.add('show');
      clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2600);
    },
    fmtDate(d) {
      return new Date(d + 'T12:00:00').toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
    },
    openModal(id) { const m = document.getElementById(id); m.classList.add('open'); document.body.style.overflow = 'hidden'; },
    closeModal(m) { m.classList.remove('open'); document.body.style.overflow = ''; },
    icon: {
      wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3Z"/></svg>'
    }
  };

  document.documentElement.dataset.lang = lang;
  document.documentElement.lang = lang;

  document.addEventListener('DOMContentLoaded', () => {
    // Selector de idioma
    document.querySelectorAll('[data-lang-switch]').forEach(box => {
      box.className = 'lang';
      box.innerHTML = '<button type="button" data-l="es"><span>ES</span></button><button type="button" data-l="en"><span>EN</span></button>';
      box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) VD.setLang(b.dataset.l); });
    });
    // Nav sólida al hacer scroll
    const nav = document.querySelector('.nav');
    if (nav && !nav.classList.contains('always')) {
      const f = () => nav.classList.toggle('solid', scrollY > 40);
      f(); addEventListener('scroll', f, { passive: true });
    }
    // Aparición al hacer scroll
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
    VD.reveal = root => (root || document).querySelectorAll('.rv:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in'));
    VD.reveal();
    // Cerrar modales
    document.addEventListener('click', e => {
      const m = e.target.classList.contains('modal') ? e.target : e.target.closest('.modal .x') && e.target.closest('.modal');
      if (m) VD.closeModal(m);
    });
    addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal.open').forEach(VD.closeModal); });
    // Sello de demo + botón WhatsApp
    if (!document.body.hasAttribute('data-no-badge')) {
      const a = document.createElement('a');
      a.className = 'demo-badge'; a.href = './';
      a.innerHTML = '<span lang="es">Demo creada por</span><span lang="en">Demo built by</span> <b>VILLEDA</b>';
      document.body.appendChild(a);
    }
    document.querySelectorAll('[data-wa-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', VD.icon.wa));
    VD.setLang(lang);
  });
})();
