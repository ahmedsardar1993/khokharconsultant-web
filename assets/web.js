// Idioma, menú móvil, mapa y formulario. Lo usan la portada y las páginas legales.
{
  const $$ = (s) => [...document.querySelectorAll(s)];
  let lang = 'es';

  // El español está en el HTML; el inglés, en data-en / data-en-href.
  const texts = $$('[data-en]').map((el) => ({ el, es: el.textContent, en: el.dataset.en }));
  const links = $$('[data-en-href]').map((el) => ({ el, es: el.getAttribute('href'), en: el.dataset.enHref }));

  const setLang = (l) => {
    lang = l;
    document.documentElement.lang = l;
    texts.forEach((x) => { x.el.textContent = x[l]; });
    links.forEach((x) => { x.el.setAttribute('href', x[l]); });
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    try { localStorage.setItem('kc-lang', l); } catch { /* sin almacenamiento */ }
  };
  $$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  try { if (localStorage.getItem('kc-lang') === 'en') setLang('en'); } catch { /* sin almacenamiento */ }

  const burger = document.querySelector('.burger');
  const menu = document.getElementById('menu');
  const toggle = (on) => { menu.classList.toggle('on', on); burger.setAttribute('aria-expanded', String(on)); };
  if (burger) burger.addEventListener('click', () => toggle(!menu.classList.contains('on')));
  if (menu) menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
  document.addEventListener('keydown', (e) => { if (menu && e.key === 'Escape') toggle(false); });

  // El mapa de Google solo se carga si el visitante lo pide
  $$('[data-mapa] button').forEach((b) => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.className = 'map';
    f.title = 'Mapa: Carrer Nou de la Rambla, 109, Barcelona';
    f.src = b.closest('[data-mapa]').dataset.mapa;
    b.closest('[data-mapa]').replaceWith(f);
    f.focus();
  }));

  const form = document.querySelector('.form');
  const status = form && form.querySelector('.status');
  const msg = {
    ok: { es: 'Su mensaje se ha enviado correctamente.', en: 'Your message has been sent successfully.' },
    ko: { es: 'No se ha podido enviar. Inténtelo de nuevo o escríbanos por WhatsApp.', en: 'It could not be sent. Please try again or message us on WhatsApp.' },
  };
  if (form) form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    btn.disabled = true;
    status.textContent = '';
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      status.textContent = msg.ok[lang];
    } catch {
      status.textContent = msg.ko[lang];
    }
    btn.disabled = false;
  });
}
