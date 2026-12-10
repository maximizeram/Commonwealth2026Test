(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cash = n => `$${Number(n).toFixed(2)}`;
  const items = window.PRODUCTS || [];
  const stock = items.filter(p => p.status === 'stock');
  const presale = items.filter(p => p.status === 'presale');

  /* ---------- product cards ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const flagsOf = p => [p.tag === 'New' ? '<span class="flag new">New</span>' : '', p.pcs <= 500 ? '<span class="flag rare">Rare</span>' : ''].join('');
  const card = p => {
    const art = p.photo
      ? `<img class="photo" src="assets/products/${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">`
      : `<span class="soon">Photo coming soon</span>`;
    const label = p.status === 'presale' ? 'Pre-order' : 'Add to Cart';
    return `<li class="card" data-id="${esc(p.id)}">
      <div class="top"><span>${p.pcs.toLocaleString()} pcs</span><span class="flags">${flagsOf(p)}</span></div>
      <a class="art" href="#product/${esc(p.id)}" aria-label="View ${esc(p.name)}"><img class="burst" src="assets/ab-burst.svg" alt="" aria-hidden="true">${art}</a>
      <h3>${esc(p.name)}</h3><div class="price">${cash(p.price)}</div>
      <button class="btn" data-add="${esc(p.id)}">${label}</button></li>`;
  };

  /* ---------- product page with image gallery ---------- */
  function descOf(p) {
    if (p.desc) return p.desc;
    return `${p.size ? p.size + '" ' : ''}${p.short || p.name} from the Angry Birds Classic collection. Limited run of ${p.pcs.toLocaleString()} pieces.` + (p.status === 'presale' ? ' Available on presale.' : '');
  }
  function renderProduct(p) {
    const gallery = (p.gallery && p.gallery.length) ? p.gallery : (p.photo ? [{f: p.photo, l: ''}] : []);
    let gi = 0;
    const specs = [p.size ? ['Size', p.size + '"'] : null, ['Run size', p.pcs.toLocaleString() + ' pieces'], ['Collection', p.group === 'Hats' ? 'Hat packs' : p.group]].filter(Boolean);
    $('#detail').innerHTML = `<a class="back" href="${p.status === 'presale' ? '#presale' : '#angry-birds'}">‹ Back to ${p.status === 'presale' ? 'Presale' : 'the collection'}</a>
      <div class="detail">
        <div class="d-media">
          <div class="stage"><img class="burst" src="assets/ab-burst.svg" alt="" aria-hidden="true">
            ${gallery.length ? '<img class="d-main" alt="">' : '<span class="soon">Photo coming soon</span>'}
            ${gallery.length > 1 ? '<button class="g-nav prev" aria-label="Previous image">‹</button><button class="g-nav next" aria-label="Next image">›</button>' : ''}</div>
          ${gallery.length > 1 ? `<div class="thumbs">${gallery.map((g, i) => `<button data-gi="${i}" aria-label="${esc(g.l || 'Image ' + (i + 1))}"><img src="assets/products/${esc(g.f)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
          <p class="d-cap" aria-live="polite"></p>
        </div>
        <div class="d-info">
          <h1 class="d-title">${esc(p.name)}</h1>
          <div class="d-meta"><span>${p.pcs.toLocaleString()} pcs</span>${flagsOf(p)}</div>
          <div class="price">${cash(p.price)}</div>
          <p class="d-desc">${esc(descOf(p))}</p>
          <dl class="d-specs">${specs.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
          <button class="btn solid" data-add="${esc(p.id)}">${p.status === 'presale' ? 'Pre-order' : 'Add to Cart'}</button>
        </div>
      </div>`;
    const main = $('#detail .d-main'), cap = $('#detail .d-cap');
    const show = i => {
      if (!gallery.length) return;
      gi = (i + gallery.length) % gallery.length;
      main.src = 'assets/products/' + gallery[gi].f; main.alt = p.name + (gallery[gi].l ? ' – ' + gallery[gi].l : '');
      cap.textContent = gallery[gi].l ? `${gallery[gi].l} (${gi + 1} of ${gallery.length})` : '';
      $$('#detail .thumbs button').forEach((b, k) => b.setAttribute('aria-current', String(k === gi)));
    };
    show(0);
    $('#detail').onclick = e => {
      const t = e.target.closest('[data-gi]'); if (t) return show(Number(t.dataset.gi));
      if (e.target.closest('.g-nav.prev')) return show(gi - 1);
      if (e.target.closest('.g-nav.next')) return show(gi + 1);
    };
    $('#detail').onkeydown = e => { if (e.key === 'ArrowLeft') show(gi - 1); if (e.key === 'ArrowRight') show(gi + 1); };
  }
  // clicking a card (outside its buttons) opens the product page
  document.addEventListener('click', e => {
    if (e.target.closest('button, a, input, select')) return;
    const c = e.target.closest('.card[data-id]'); if (c) location.hash = '#product/' + c.dataset.id;
  });

  let group = 'all', term = '';
  function renderGrid() {
    const list = stock.filter(p => (group === 'all' || p.group === group) && p.name.toLowerCase().includes(term));
    $('#grid').innerHTML = list.length ? list.map(card).join('') : '<li>No matches.</li>';
    $('#count').textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
  }
  $('#collection').addEventListener('change', e => { group = e.target.value; renderGrid(); });
  $('#search-form').addEventListener('submit', e => {
    e.preventDefault(); term = $('#q').value.trim().toLowerCase(); renderGrid();
    if (location.hash !== '#angry-birds') location.hash = '#angry-birds'; else route();
  });
  $('#presale-grid').innerHTML = presale.map(card).join('');
  renderGrid();

  /* ---------- routing (hash) ---------- */
  const titles = {home:1, 'angry-birds':1, presale:1, about:1, shipping:1, contact:1, museum:1, account:1, cart:1};
  function route() {
    let v = (location.hash || '#home').slice(1), view, product = null;
    let book = null;
    if (v.startsWith('book/')) {
      book = (window.MUSEUM || []).find(m => m.type === 'book' && m.id === decodeURIComponent(v.slice(5)));
      v = book ? 'museum' : 'museum'; view = book ? 'book' : 'museum';
    } else if (v.startsWith('product/')) {
      product = items.find(x => x.id === decodeURIComponent(v.slice(8)));
      v = product ? (product.status === 'presale' ? 'presale' : 'angry-birds') : 'home';
      view = product ? 'product' : 'home';
    } else {
      if (!titles[v]) v = 'home';
      view = v === 'angry-birds' ? 'home' : v;     // both show the full collection
    }
    if (product) renderProduct(product);
    if (book && window.CWTBook) window.CWTBook.render(book, $('#bookview'));
    $$('.view').forEach(s => s.classList.toggle('on', s.dataset.view === view));
    $$('#menu a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + v));
    $('#menu').classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', 'false');
    if (v === 'cart') renderCart();
    if (v === 'home') { term = ''; $('#q').value = ''; renderGrid(); }
    if (book) $('#bookview').scrollIntoView({behavior: 'instant', block: 'start'}); else scrollTo({top: 0});   // book pages open right at the reader
  }
  addEventListener('hashchange', route);
  $('#menu-btn').addEventListener('click', e => {
    const open = $('#menu').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(open));
  });

  /* ---------- demo cart (localStorage; replaced by Shopify later) ---------- */
  let bag = {};
  try { bag = JSON.parse(localStorage.getItem('cwt-bag') || '{}'); } catch (e) {}
  const save = () => { try { localStorage.setItem('cwt-bag', JSON.stringify(bag)); } catch (e) {} };
  const entries = () => Object.entries(bag).filter(([id, q]) => q > 0 && items.some(p => p.id === id));
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }
  function renderCart() {
    $('#cart-count').textContent = entries().reduce((n, [, q]) => n + q, 0);
    const body = $('#cart-body'); if (!body || !$('[data-view=cart]').classList.contains('on')) return;
    const rows = entries();
    if (!rows.length) { body.innerHTML = '<p>Your cart is empty.</p><a class="btn solid" href="#angry-birds" style="display:inline-block;text-decoration:none">Continue shopping</a>'; return; }
    let sub = 0;
    body.innerHTML = `<table class="cart-table"><thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Total</th><th></th></tr></thead><tbody>${rows.map(([id, q]) => {
      const p = items.find(x => x.id === id); sub += p.price * q;
      return `<tr><td>${p.name}</td><td>${cash(p.price)}</td><td><button data-q="${id}" data-d="-1">−</button> ${q} <button data-q="${id}" data-d="1">+</button></td><td>${cash(p.price * q)}</td><td><button data-rm="${id}">Remove</button></td></tr>`;
    }).join('')}</tbody><tfoot><tr><th colspan="3">Subtotal (placeholder prices)</th><th>${cash(sub)}</th><th></th></tr></tfoot></table>
    <p><button class="btn solid" disabled title="Connects with Shopify">Checkout (coming with Shopify)</button></p>`;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]');
    if (a) { bag[a.dataset.add] = (bag[a.dataset.add] || 0) + 1; save(); renderCart(); toast('Added to cart'); return; }
    const q = e.target.closest('[data-q]');
    if (q) { bag[q.dataset.q] = (bag[q.dataset.q] || 0) + Number(q.dataset.d); if (bag[q.dataset.q] <= 0) delete bag[q.dataset.q]; save(); renderCart(); return; }
    const r = e.target.closest('[data-rm]');
    if (r) { delete bag[r.dataset.rm]; save(); renderCart(); }
  });
  renderCart();

  /* ---------- museum (reads museum.js) ---------- */
  const lb = $('#lightbox');
  $('#museum').innerHTML = (window.MUSEUM || []).map(m => {
    if (m.type === 'book') {
      const href = `#book/${esc(m.id)}`;
      return `<figure class="m-item book"><a href="${href}" aria-label="Read ${esc(m.title)}"><img class="thumb" src="${esc(m.pages.dir)}thumb.${esc(m.pages.ext || 'webp')}" alt="${esc(m.title)} cover" loading="lazy"></a>
        <figcaption><span class="m-tag">Book</span><b>${esc(m.title)}</b>${m.by ? 'By ' + esc(m.by) + '<br>' : ''}${esc(m.caption || '')}<a class="btn solid" href="${href}">Read the book ›</a></figcaption></figure>`;
    }
    const src = `assets/museum/${m.file}`;
    const media = m.type === 'pdf'
      ? `<a class="pdf" href="${src}" target="_blank" rel="noopener">PDF ↗</a>`
      : `<img class="thumb" src="${src}" alt="${esc(m.title)}" data-zoom="${src}" loading="lazy">`;
    return `<figure class="m-item">${media}<figcaption><b>${esc(m.title)}</b>${esc(m.caption || '')}</figcaption></figure>`;
  }).join('');
  $('#museum').addEventListener('click', e => { const z = e.target.closest('[data-zoom]'); if (z) { $('img', lb).src = z.dataset.zoom; lb.hidden = false; } });
  lb.addEventListener('click', () => { lb.hidden = true; });

  route();   // first route runs last, after cart and museum code is defined
})();
