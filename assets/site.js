// Mobile menu, architecture tabs, current-section highlight and copy button. The page works without it.
{
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

  const list = document.querySelector('.tabs'), tabs = $('a', list), panels = $('.arch');
  list.setAttribute('role', 'tablist');
  tabs.forEach((t, i) => {
    t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel'); panels[i].setAttribute('aria-labelledby', t.id);
  });
  const show = i => {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => { p.hidden = k !== i; });
  };
  const pick = i => { show(i); history.replaceState(null, '', tabs[i].hash); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', e => { e.preventDefault(); pick(i); });
    t.addEventListener('keydown', e => {
      const n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1, ' ': i }[e.key];
      if (n === undefined) return;
      e.preventDefault(); const k = (n + tabs.length) % tabs.length; pick(k); tabs[k].focus();
    });
  });
  const fromHash = () => { const i = tabs.findIndex(t => t.hash === location.hash); if (i >= 0) { show(i); list.scrollIntoView(); } return i; };
  show(0); fromHash(); addEventListener('hashchange', fromHash);

  // Selecting a component highlights it in the diagram and in the list. Selecting it again clears it.
  // If its match is out of view, as on a phone, the page scrolls to it.
  const reveal = el => {
    const { top, bottom } = el.getBoundingClientRect(), head = 90;
    if (top < head || bottom - top > innerHeight - head) scrollTo(0, scrollY + top - head);
    else if (bottom > innerHeight) scrollTo(0, scrollY + bottom - innerHeight + 24);
  };
  panels.forEach(panel => {
    const parts = $('[data-c]', panel);
    const select = (id, from) => {
      const clear = parts.some(e => e.dataset.c === id && e.classList.contains('on'));
      parts.forEach(e => {
        const on = !clear && e.dataset.c === id;
        e.classList.toggle('on', on);
        e.querySelector('button')?.setAttribute('aria-pressed', on);
      });
      if (!clear) reveal(parts.find(e => e.dataset.c === id && e !== from));
    };
    parts.forEach(e => (e.querySelector('button') || e).addEventListener('click', () => select(e.dataset.c, e)));
  });

  const links = $('#nav a[href^="#"]');
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-30% 0px -65% 0px' });
  $('main > section[id], footer[id]').forEach(s => seen.observe(s));

  // The copy button uses whatever address the contact section shows.
  const mail = document.querySelector('#contact a[href^="mailto:"]'), copy = document.getElementById('copy'), said = document.getElementById('said');
  if (mail) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(mail.textContent); said.textContent = 'Email address copied.'; }
      catch { said.textContent = 'Copy did not work. Please select the address above.'; }
    });
  }
}
