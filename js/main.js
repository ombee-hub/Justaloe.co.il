/* JUST ALOE® — site behaviour */
(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const CATALOG = window.JA_CATALOG || {};
  const SETTINGS = window.JA_SETTINGS || { freeShippingFrom: 1000, shippingCost: 50 };
  // Base URL of the site (works on a server and from file://)
  const BASE = document.currentScript.src.replace(/js\/main\.js.*$/, '');
  const url = (p) => BASE + p.replace(/^\//, '');
  const money = (n) => Number(n).toLocaleString('he-IL') + ' ₪';
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };

  /* ---------- Header ---------- */
  const headerEl = $('[data-header]');
  const onScroll = () => headerEl && headerEl.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Overlay / nav / drawer ---------- */
  const overlay = $('[data-overlay]');
  const nav = $('#nav');
  const drawer = $('[data-drawer]');
  const navOpenBtn = $('[data-nav-open]');

  function openPanel(el) {
    el.classList.add('is-open');
    overlay.classList.add('is-visible');
    document.body.style.overflow = 'hidden';
    if (el === drawer) drawer.setAttribute('aria-hidden', 'false');
    if (el === nav && navOpenBtn) navOpenBtn.setAttribute('aria-expanded', 'true');
  }
  function closePanels() {
    [nav, drawer].forEach((el) => el && el.classList.remove('is-open'));
    overlay.classList.remove('is-visible');
    document.body.style.overflow = '';
    if (drawer) drawer.setAttribute('aria-hidden', 'true');
    if (navOpenBtn) navOpenBtn.setAttribute('aria-expanded', 'false');
  }
  navOpenBtn && navOpenBtn.addEventListener('click', () => openPanel(nav));
  $$('[data-nav-close]').forEach((b) => b.addEventListener('click', closePanels));
  overlay && overlay.addEventListener('click', closePanels);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanels(); });
  $$('[data-cart-open]').forEach((b) => b.addEventListener('click', () => { closePanels(); renderCart(); openPanel(drawer); }));
  $$('[data-cart-close]').forEach((b) => b.addEventListener('click', closePanels));

  /* ---------- Toast ---------- */
  const toastEl = $('[data-toast]');
  let toastTimer;
  function toast(html) {
    toastEl.innerHTML = html;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3200);
    const btn = toastEl.querySelector('button');
    btn && btn.addEventListener('click', () => { toastEl.classList.remove('is-visible'); renderCart(); openPanel(drawer); });
  }

  /* ---------- Cart ---------- */
  const CART_KEY = 'ja_cart';
  let cart = store.get(CART_KEY, {}); // { productId: qty }
  Object.keys(cart).forEach((id) => { if (!CATALOG[id]) delete cart[id]; });

  const cartLines = () => Object.entries(cart).map(([id, qty]) => ({ id, qty, ...CATALOG[id] }));
  const subtotal = () => cartLines().reduce((s, l) => s + l.price * l.qty, 0);
  const shipping = (sub) => (sub === 0 || sub >= SETTINGS.freeShippingFrom ? 0 : SETTINGS.shippingCost);
  const count = () => Object.values(cart).reduce((a, b) => a + b, 0);

  function saveCart() {
    store.set(CART_KEY, cart);
    updateCount();
    renderCart();
    renderCheckout();
  }
  function updateCount(bump) {
    $$('[data-cart-count]').forEach((el) => {
      const n = count();
      el.textContent = n;
      el.classList.toggle('has-items', n > 0);
      if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
  }
  function addToCart(id, qty = 1) {
    if (!CATALOG[id]) return;
    cart[id] = Math.min(99, (cart[id] || 0) + qty);
    saveCart();
    updateCount(true);
    toast(`נוסף לסל: ${CATALOG[id].name} <button type="button">לצפייה בסל</button>`);
  }
  function setQty(id, qty) {
    if (qty <= 0) delete cart[id]; else cart[id] = Math.min(99, qty);
    saveCart();
  }

  function lineItemHTML(l, editable) {
    return `<div class="line-item">
      <a href="${url(l.url)}"><img src="${url(l.image)}" alt=""></a>
      <div><h3><a href="${url(l.url)}">${l.name}</a></h3>
        ${editable ? `<div class="qty"><button type="button" data-line-step="1" data-id="${l.id}" aria-label="הוספה">+</button><input type="number" value="${l.qty}" min="0" data-line-qty data-id="${l.id}" aria-label="כמות"><button type="button" data-line-step="-1" data-id="${l.id}" aria-label="הפחתה">−</button></div>` : `<span class="muted">כמות: ${l.qty}</span>`}
      </div>
      <div class="line-item__side">${money(l.price * l.qty)}${editable ? `<button class="line-item__remove" type="button" data-line-remove data-id="${l.id}">הסרה</button>` : ''}</div>
    </div>`;
  }
  function totalsHTML(pickup) {
    const sub = subtotal();
    const ship = pickup ? 0 : shipping(sub);
    return `<div class="totals">
      <div><span>סכום ביניים</span><span>${money(sub)}</span></div>
      <div><span>משלוח</span><span>${pickup ? 'איסוף עצמי' : ship ? money(ship) : 'חינם'}</span></div>
      <div class="total"><span>סה״כ לתשלום</span><span>${money(sub + ship)}</span></div>
    </div>`;
  }
  function shipMeterHTML() {
    const sub = subtotal();
    const left = SETTINGS.freeShippingFrom - sub;
    const pct = Math.min(100, (sub / SETTINGS.freeShippingFrom) * 100);
    return `<div class="ship-meter">${left > 0 ? `עוד <strong>${money(left)}</strong> למשלוח חינם` : '<strong>מגיע לכם משלוח חינם!</strong>'}<div class="ship-meter__bar"><span style="width:${pct}%"></span></div></div>`;
  }

  function renderCart() {
    const body = $('[data-cart-items]');
    const foot = $('[data-cart-foot]');
    if (!body) return;
    const lines = cartLines();
    if (!lines.length) {
      body.innerHTML = `<div class="drawer__empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><p>הסל שלכם עדיין ריק</p><a class="btn btn--primary btn--sm" href="${url('/shop.html')}">לחנות המוצרים</a></div>`;
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = shipMeterHTML() + lines.map((l) => lineItemHTML(l, true)).join('');
    foot.innerHTML = totalsHTML() + `<a class="btn btn--primary btn--block" href="${url('/checkout.html')}">להשלמת ההזמנה</a>`;
  }

  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      e.preventDefault();
      const qtyInput = add.hasAttribute('data-add-qty') ? $('[data-qty]') : null;
      addToCart(add.dataset.add, qtyInput ? Math.max(1, parseInt(qtyInput.value, 10) || 1) : 1);
      add.classList.add('is-added');
      setTimeout(() => add.classList.remove('is-added'), 1200);
      return;
    }
    const step = e.target.closest('[data-line-step]');
    if (step) { const id = step.dataset.id; setQty(id, (cart[id] || 0) + Number(step.dataset.lineStep)); return; }
    const rm = e.target.closest('[data-line-remove]');
    if (rm) { setQty(rm.dataset.id, 0); return; }
    const qStep = e.target.closest('[data-qty-step]');
    if (qStep) { const inp = $('[data-qty]'); inp.value = Math.min(99, Math.max(1, (parseInt(inp.value, 10) || 1) + Number(qStep.dataset.qtyStep))); }
  });
  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-line-qty]')) setQty(e.target.dataset.id, parseInt(e.target.value, 10) || 0);
  });
  updateCount();

  /* ---------- Product gallery ---------- */
  $$('[data-thumb]').forEach((b) => b.addEventListener('click', () => {
    $('[data-main-image]').src = b.dataset.thumb;
    $$('[data-thumb]').forEach((x) => x.classList.toggle('is-active', x === b));
  }));

  /* ---------- Shop filter & sort ---------- */
  const grid = $('[data-shop-grid]');
  if (grid) {
    const cards = $$('.card', grid);
    const countEl = $('[data-shop-count]');
    const sortEl = $('[data-sort]');
    const original = cards.slice();
    function applyFilter(key, push) {
      let n = 0;
      cards.forEach((c) => { const show = key === 'all' || c.dataset.cats.split(' ').includes(key); c.hidden = !show; if (show) { n++; c.classList.add('is-in'); } });
      $$('[data-filter]').forEach((b) => b.classList.toggle('is-active', b.dataset.filter === key));
      if (countEl) countEl.textContent = `${n} מוצרים`;
      if (push) { const u = new URL(location.href); key === 'all' ? u.searchParams.delete('cat') : u.searchParams.set('cat', key); history.replaceState(null, '', u); }
    }
    $$('[data-filter]').forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter, true)));
    sortEl && sortEl.addEventListener('change', () => {
      const v = sortEl.value;
      const sorted = v === 'default' ? original : cards.slice().sort((a, b) =>
        v === 'price-asc' ? a.dataset.price - b.dataset.price : v === 'price-desc' ? b.dataset.price - a.dataset.price : a.dataset.name.localeCompare(b.dataset.name, 'he'));
      sorted.forEach((c) => grid.appendChild(c));
    });
    const initial = new URLSearchParams(location.search).get('cat');
    applyFilter(initial && $(`[data-filter="${initial}"]`) ? initial : 'all', false);
  }

  /* ---------- YouTube facade ---------- */
  $$('[data-video]').forEach((v) => {
    $('.video__play', v).addEventListener('click', () => {
      v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.video}?autoplay=1&rel=0" title="וידאו" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    });
  });

  /* ---------- Contact form (mailto until a form backend is connected) ---------- */
  $$('[data-form="contact"]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const d = Object.fromEntries(new FormData(form));
      const body = `שם: ${d.name}\nטלפון: ${d.phone || '-'}\nאימייל: ${d.email}\n\n${d.message}`;
      location.href = `mailto:${SETTINGS.email}?subject=${encodeURIComponent('פנייה מהאתר — ' + d.name)}&body=${encodeURIComponent(body)}`;
      form.classList.add('is-sent');
    });
  });

  /* ---------- Checkout ---------- */
  function renderCheckout() {
    const box = $('[data-checkout-summary]');
    if (!box) return;
    const lines = cartLines();
    const form = $('[data-form="checkout"]');
    if (!lines.length) {
      box.innerHTML = `<h2>הסל ריק</h2><p class="muted">עדיין לא הוספתם מוצרים.</p><a class="btn btn--primary btn--block" href="${url('/shop.html')}">לחנות המוצרים</a>`;
      form && form.querySelector('[type=submit]').setAttribute('disabled', '');
      return;
    }
    form && form.querySelector('[type=submit]').removeAttribute('disabled');
    const pickup = !!(form && form.delivery && form.delivery.value === 'pickup');
    box.innerHTML = `<h2>סיכום הזמנה</h2>${pickup ? '' : shipMeterHTML()}${lines.map((l) => lineItemHTML(l, true)).join('')}<div style="margin-top:18px">${totalsHTML(pickup)}</div>`;
  }
  renderCheckout();

  const checkoutForm = $('[data-form="checkout"]');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!checkoutForm.reportValidity() || !count()) return;
      const d = Object.fromEntries(new FormData(checkoutForm));
      const sub = subtotal();
      const ship = d.delivery === 'pickup' ? 0 : shipping(sub);
      const lines = cartLines().map((l) => `• ${l.name} × ${l.qty} — ${money(l.price * l.qty)}`).join('\n');
      const text = `הזמנה חדשה מהאתר 🌿\n\n${lines}\n\nסכום ביניים: ${money(sub)}\nמשלוח: ${d.delivery === 'pickup' ? 'איסוף עצמי מבית האלוורה' : ship ? money(ship) : 'חינם'}\nסה״כ: ${money(sub + ship)}\n\nשם: ${d.name}\nטלפון: ${d.phone}\nאימייל: ${d.email}\n${d.delivery === 'pickup' ? '' : `כתובת: ${d.street}, ${d.city}${d.zip ? ' ' + d.zip : ''}\n`}${d.notes ? `הערות: ${d.notes}` : ''}`;
      window.open(`https://wa.me/${SETTINGS.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      checkoutForm.classList.add('is-sent');
    });
    const toggleAddress = () => {
      const pickup = checkoutForm.delivery && checkoutForm.delivery.value === 'pickup';
      $$('[data-address]', checkoutForm).forEach((el) => { el.hidden = pickup; $$('input', el).forEach((i) => { i.required = !pickup && i.dataset.req === '1'; }); });
      renderCheckout();
    };
    $$('[name=delivery]', checkoutForm).forEach((r) => r.addEventListener('change', toggleAddress));
    toggleAddress();
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }
})();
