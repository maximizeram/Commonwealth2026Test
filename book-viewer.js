/* Book viewer for the Museum: flip (two-page book on wide screens, single page on phones) or scroll.
   Reads page images made by tools/make-book-pages.py. Entry format: see museum.js. */
(() => {
  const esc = s => String(s).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const pad = n => String(n).padStart(3, '0');
  let stop = null;                                            // tears down the previous book's listeners

  function render(book, root) {
    if (stop) stop();
    const ctl = new AbortController(); stop = () => ctl.abort();
    const n = book.pages.count, ext = book.pages.ext || 'webp';
    const src = i => `${book.pages.dir}p-${pad(i)}.${ext}`;
    const wide = matchMedia('(min-width: 900px)');
    const leaves = Math.ceil(n / 2);
    const maxK = n % 2 === 0 ? leaves : leaves - 1;           // odd page count: the last page stays on the right
    let mode = 'flip', page = 1, k = 0, ar = 0.7834, busy = false;

    root.innerHTML = `
      <a class="back" href="#museum">‹ Back to the Museum</a>
      <h1 class="b-title">${esc(book.title)}</h1>
      <p class="b-sub">${book.by ? 'By ' + esc(book.by) : ''}${book.caption ? (book.by ? ' · ' : '') + esc(book.caption) : ''}</p>
      <div class="b-bar">
        <button class="btn" data-act="prev" aria-label="Previous page">‹ Prev</button>
        <span class="b-pos" aria-live="polite"></span>
        <button class="btn" data-act="next" aria-label="Next page">Next ›</button>
        <label class="b-goto">Go to page <input type="number" min="1" max="${n}" value="1" inputmode="numeric"></label>
        <span class="b-sp"></span>
        <span class="b-modes" role="group" aria-label="Reading mode"><button class="btn" data-mode="flip">Flip</button><button class="btn" data-mode="scroll">Scroll</button></span>
        ${book.pdf ? `<a class="btn solid" href="${esc(book.pdf)}" download>Download PDF</a>` : ''}
      </div>
      <div class="b-view" tabindex="0" aria-label="Book pages. Use the arrow keys to turn pages."></div>`;
    const view = root.querySelector('.b-view'), pos = root.querySelector('.b-pos'), gotoIn = root.querySelector('.b-goto input');
    const prevB = root.querySelector('[data-act=prev]'), nextB = root.querySelector('[data-act=next]');
    const lb = document.getElementById('lightbox');

    const kOf = p => p <= 1 ? 0 : Math.min(maxK, Math.floor(p / 2));
    function learnRatio(img) { const r = () => { if (img.naturalWidth) { ar = img.naturalWidth / img.naturalHeight; const b = view.querySelector('.book'); if (b) b.style.aspectRatio = String(2 * ar); } }; img.complete ? r() : img.addEventListener('load', r, {once: true}); }
    const load = img => { if (img && !img.src && img.dataset.src) { img.src = img.dataset.src; learnRatio(img); } };

    /* ---------- flip, two-page book ---------- */
    function buildBook() {
      view.className = 'b-view is-book';
      const leafHtml = Array.from({length: leaves}, (_, j) => {
        const f = 2 * j + 1, b = 2 * j + 2;
        return `<div class="leaf" data-j="${j}">
          <div class="face front">${f <= n ? `<img data-src="${src(f)}" alt="Page ${f}" draggable="false">` : ''}</div>
          <div class="face back">${b <= n ? `<img data-src="${src(b)}" alt="Page ${b}" draggable="false">` : ''}</div></div>`;
      }).join('');
      view.innerHTML = `<div class="book" style="aspect-ratio:${2 * ar}">${leafHtml}</div>`;
      k = kOf(page); layout(false);
    }
    function layout(animate) {
      const book = view.querySelector('.book'); if (!book) return;
      book.classList.toggle('closed-front', k === 0);
      book.classList.toggle('closed-back', k === leaves && maxK === leaves);
      view.querySelectorAll('.leaf').forEach((el, j) => {
        const flipped = j < k, was = el.classList.contains('flipped');
        if (animate && flipped !== was) {                       // keep the turning leaf on top while it moves
          el.style.zIndex = leaves + 5;
          setTimeout(() => { el.style.zIndex = flipped ? j : leaves - j; }, 900);
        } else { el.style.zIndex = flipped ? j : leaves - j; }
        el.classList.toggle('flipped', flipped);
        el.style.pointerEvents = 'none';
        if (Math.abs(j - k) <= 2) el.querySelectorAll('img').forEach(load);
      });
      page = k === 0 ? 1 : 2 * k;
      const r = 2 * k + 1;
      pos.textContent = k === 0 ? `Cover · page 1 of ${n}` : (r <= n ? `Pages ${2 * k}–${r} of ${n}` : `Page ${2 * k} of ${n}`);
      gotoIn.value = page; prevB.disabled = k === 0; nextB.disabled = k >= maxK;
    }
    function turn(d) { const nk = Math.max(0, Math.min(maxK, k + d)); if (nk === k || busy) return; busy = true; k = nk; layout(true); setTimeout(() => { busy = false; }, 650); }

    /* ---------- single page (phones / narrow windows) ---------- */
    function buildSingle() {
      view.className = 'b-view is-single';
      view.innerHTML = `<div class="single"><img alt="" draggable="false"></div>`;
      showSingle();
    }
    function showSingle() {
      const img = view.querySelector('.single img'); if (!img) return;
      img.style.opacity = '0'; img.onload = () => { img.style.opacity = '1'; };
      img.src = src(page); img.alt = `Page ${page}`; learnRatio(img);
      [page + 1, page - 1].forEach(p => { if (p >= 1 && p <= n) new Image().src = src(p); });   // preload neighbours
      pos.textContent = `Page ${page} of ${n}`; gotoIn.value = page; prevB.disabled = page <= 1; nextB.disabled = page >= n;
    }

    /* ---------- scroll ---------- */
    function buildScroll() {
      view.className = 'b-view is-scroll';
      view.innerHTML = Array.from({length: n}, (_, i) => `<figure style="aspect-ratio:${ar}"><img src="${src(i + 1)}" alt="Page ${i + 1}" loading="lazy" data-zoom="${src(i + 1)}"><figcaption>Page ${i + 1} of ${n}</figcaption></figure>`).join('');
      pos.textContent = `${n} page${n === 1 ? '' : 's'} · scroll to read`; prevB.disabled = nextB.disabled = true;
    }

    function build() {
      root.classList.toggle('mode-scroll', mode === 'scroll');
      root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      if (mode === 'scroll') buildScroll(); else if (wide.matches) buildBook(); else buildSingle();
    }
    function go(p) {
      p = Math.max(1, Math.min(n, p || 1)); page = p;
      if (mode === 'flip' && wide.matches) { const nk = kOf(p); if (nk !== k) { k = nk; layout(true); } }
      else if (mode === 'flip') showSingle();
      else view.querySelectorAll('figure')[p - 1]?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
    const step = d => { if (mode !== 'flip') return; if (wide.matches) turn(d); else { const p = page + d; if (p >= 1 && p <= n) { page = p; showSingle(); } } };

    root.addEventListener('click', e => {
      const m = e.target.closest('[data-mode]'); if (m) { mode = m.dataset.mode; build(); return; }
      const a = e.target.closest('[data-act]'); if (a) { step(a.dataset.act === 'next' ? 1 : -1); return; }
      const z = e.target.closest('[data-zoom]'); if (z && lb) { lb.querySelector('img').src = z.dataset.zoom; lb.hidden = false; return; }
      if (mode === 'flip' && e.target.closest('.b-view')) {      // click the left / right half of the book
        const r = view.getBoundingClientRect(), x = e.clientX - r.left;
        if (view.classList.contains('is-single')) step(x < r.width / 2 ? -1 : 1);
        else if (k === 0) step(1); else if (k === maxK && maxK === leaves) step(-1); else step(x < r.width / 2 ? -1 : 1);
      }
    }, {signal: ctl.signal});
    gotoIn.addEventListener('change', () => go(parseInt(gotoIn.value, 10)), {signal: ctl.signal});
    document.addEventListener('keydown', e => {
      if (!root.isConnected || !root.closest('.view.on') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowRight') { step(1); } else if (e.key === 'ArrowLeft') { step(-1); }
    }, {signal: ctl.signal});
    let tx = null;
    view.addEventListener('touchstart', e => { tx = e.changedTouches[0].clientX; }, {passive: true, signal: ctl.signal});
    view.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50 && mode === 'flip') step(dx < 0 ? 1 : -1); }, {signal: ctl.signal});
    wide.addEventListener('change', () => { if (mode === 'flip') build(); }, {signal: ctl.signal});
    build();
  }
  window.CWTBook = {render};
})();
