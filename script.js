(function () {
  const $ = (s, r = document) => r.querySelector(s);

  /* Mobile menu */
  const nav = $('.nav');
  const mb = document.createElement('button');
  mb.className = 'menu-btn'; mb.setAttribute('aria-label', 'Menu'); mb.textContent = '☰';
  mb.onclick = () => { nav.classList.toggle('open'); mb.textContent = nav.classList.contains('open') ? '✕' : '☰'; };
  nav.appendChild(mb);
  const closeMenu = () => { nav.classList.remove('open'); mb.textContent = '☰'; };
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) closeMenu(); });
  window.matchMedia('(min-width: 701px)').addEventListener('change', closeMenu);

  /* Gallery: filter, search, modal */
  const grid = $('.grid');
  if (grid) {
    const cards = [...grid.querySelectorAll('.card')];
    const artistOf = c => ((c.querySelector('.details p') || {}).textContent || '').replace('Artist:', '').trim();
    const artists = [...new Set(cards.map(artistOf))].sort();
    let active = 'All';

    const tools = document.createElement('div');
    tools.className = 'tools';
    tools.innerHTML = ['All', ...artists].map(a => `<button class="chip${a === 'All' ? ' on' : ''}">${a}</button>`).join('');
    const searchRow = document.createElement('div');
    searchRow.className = 'search-row';
    searchRow.innerHTML = '<input type="search" placeholder="Search paintings" aria-label="Search paintings">';
    const bar = document.createElement('div');
    bar.className = 'filter-bar';
    bar.append(tools, searchRow);
    grid.before(bar);
    const empty = document.createElement('p');
    empty.className = 'empty'; empty.hidden = true;
    empty.textContent = 'No paintings match. Try another artist or clear the search.';
    grid.after(empty);
    const search = $('input', searchRow);

    function apply() {
      const q = search.value.trim().toLowerCase();
      let n = 0;
      cards.forEach(c => {
        const show = (active === 'All' || artistOf(c) === active) && c.textContent.toLowerCase().includes(q);
        c.hidden = !show; if (show) n++;
      });
      empty.hidden = n > 0;
    }
    tools.addEventListener('click', e => {
      if (!e.target.classList.contains('chip')) return;
      tools.querySelectorAll('.chip').forEach(b => b.classList.remove('on'));
      e.target.classList.add('on'); active = e.target.textContent; apply();
    });
    search.addEventListener('input', apply);

    let idx = 0, modal = null;
    const visible = () => cards.filter(c => !c.hidden);
    function render() {
      const c = visible()[idx];
      const img = c.querySelector('img');
      const d = c.querySelector('.details').cloneNode(true);
      const price = (c.querySelector('.info span, .price') || {}).textContent || '';
      d.querySelectorAll('p').forEach(p => { if (p.textContent.startsWith('Price')) p.remove(); });
      modal.innerHTML = `<button class="x" aria-label="Close">✕</button><div class="modal-box">
        <img src="${img.src.replace(/w=\d+/, 'w=1400')}" alt="${img.alt}">
        <div class="modal-text">${d.innerHTML}<span class="price">${price}</span>
        <p>On view at the gallery. Online sales are not available.</p>
        <div class="modal-nav"><button class="btn prev">← Previous</button><button class="btn next">Next →</button></div></div></div>`;
      $('.x', modal).focus();
    }
    function open(c) {
      idx = visible().indexOf(c);
      modal = document.createElement('div');
      modal.className = 'modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal); document.body.style.overflow = 'hidden'; render();
      history.pushState({ painting: true }, '');
      let x0 = null, y0 = 0;
      modal.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
      modal.addEventListener('touchend', e => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
        x0 = null;
      }, { passive: true });
      modal.addEventListener('click', e => {
        if (e.target === modal || e.target.classList.contains('x')) close();
        else if (e.target.classList.contains('prev')) step(-1);
        else if (e.target.classList.contains('next')) step(1);
      });
    }
    function step(d) { const n = visible().length; idx = (idx + d + n) % n; render(); }
    function remove() { modal && modal.remove(); modal = null; document.body.style.overflow = ''; }
    function close() { if (!modal) return; remove(); if (history.state && history.state.painting) history.back(); }
    window.addEventListener('popstate', remove);
    grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) open(c); });
    grid.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('card')) open(e.target); });
    document.addEventListener('keydown', e => {
      if (!modal) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    const h = $('.hint'); if (h) h.textContent = 'Select any painting to see its details';
  }

  /* Contact form */
  const form = $('form.form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    form.reset();
    let ok = $('.ok', form);
    if (!ok) { ok = document.createElement('p'); ok.className = 'ok'; form.appendChild(ok); }
    ok.textContent = 'Thank you. Your message has been received and we will reply within two days.';
  });
})();