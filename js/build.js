#!/usr/bin/env node
/**
 * JUST ALOE® — static site builder (no dependencies)
 *
 *   node js/build.js
 *
 * Reads:  *.html at the root     (the pages themselves — edit them directly)
 *         json/*.json      (products, categories, blog posts)
 * Writes: *.html at the project root, products/*.html, blog/*.html,
 *         js/catalog.js, sitemap.xml
 *
 * All links/paths in templates are written root-absolute ("/about.html"),
 * then converted to relative paths so the site works both on a server and
 * when opening the files directly from disk.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..'); // the site root (this file lives in js/)
const SITE_URL = 'https://justaloe.co.il';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(read(p));

const products = json('json/products.json');
const categories = json('json/categories.json');
const posts = json('json/posts.json').sort((a, b) => b.date.localeCompare(a.date));

const BUSINESS = {
  phone: '052-3666018',
  phoneIntl: '+972523666018',
  phoneOrders: '1-700-705-007',
  email: 'info@justaloe.co.il',
  emailShula: 'shula@justaloe.co.il',
  address: 'משק 39, מושב עין יהב, ערבה',
  whatsapp: 'https://wa.me/972523666018',
  facebook: 'https://www.facebook.com/justaloe/',
  instagram: 'https://www.instagram.com/justaloe/',
  waze: 'https://www.waze.com/ul?ll=30.66015020%2C35.24031240&navigate=yes',
  freeShippingFrom: 1000,
  shippingCost: 50,
};

/* ------------------------------------------------------------------ */
/* Icons (inline SVG, stroke-based)                                    */
/* ------------------------------------------------------------------ */
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
const ICON = {
  arrow: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  bag: svg('<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  phone: svg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  pin: svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  leaf: svg('<path d="M12 21c0-6 0-11 6-17-1 7-2 12-6 17z"/><path d="M12 21c0-5-1-9-6-13 0 6 2 10 6 13z"/>'),
  drop: svg('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  flask: svg('<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>'),
  shield: svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>'),
  truck: svg('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
  heart: svg('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8V6.5c0-.8.5-1 1-1h2V2h-3c-3 0-4 2-4 4.3V8H8v3.5h2V22h4V11.5h2.7L17 8h-3z"/></svg>',
  instagram: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>'),
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15l-1.4 5 5.2-1.4A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  waze: svg('<path d="M4 13a8 7 0 1 1 15 3.5c-.8 1.4-2.3 2.5-4 3M4 13c0 2.5 1.6 4.6 4 5.6"/><circle cx="9.5" cy="20" r="1.5"/><circle cx="16" cy="20" r="1.5"/><path d="M9 10.5h.01M14 10.5h.01M9.5 13.5a3.5 3.5 0 0 0 4.5 0"/>'),
};
const STARS = `<div class="quote__stars" aria-label="5 כוכבים">${ICON.star.repeat(5)}</div>`;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => `${Number(n).toLocaleString('he-IL')} ₪`;
const catName = (key) => (categories.find((c) => c.key === key) || {}).name || '';
const primaryCat = (p) => p.categories.find((c) => c !== 'best-sellers' && c !== 'all') || p.categories[0];
// Wraps the brand name for styling; skips names that are already wrapped (safe to run on every build)
const brandify = (html) => html.replace(/(?<!<span class="brand">)(®\s*JUST ALOE|JUST ALOE\s*®)/g, '<span class="brand">JUST ALOE®</span>');
const formatDate = (d) => new Date(d).toLocaleDateString('he-IL', { year: 'numeric', month: 'long', day: 'numeric' });

function productCard(p) {
  const isBest = p.categories.includes('best-sellers');
  return `<article class="card reveal" data-cats="${p.categories.join(' ')}" data-price="${p.price}" data-name="${esc(p.name)}">
  <a class="card__media" href="/products/${p.slug}.html" tabindex="-1" aria-hidden="true">
    <img src="${p.images[0]}" alt="${esc(p.name)}" loading="lazy" width="600" height="600">
    ${isBest ? '<span class="card__tag">רב מכר</span>' : ''}
  </a>
  <div class="card__body">
    <span class="card__cat">${esc(catName(primaryCat(p)))}</span>
    <h3 class="card__title"><a href="/products/${p.slug}.html">${esc(p.name)}</a></h3>
    <div class="card__foot">
      <span class="price">${money(p.price)}</span>
      <button class="add-btn" type="button" data-add="${p.id}" aria-label="הוספת ${esc(p.name)} לסל">${ICON.plus}</button>
    </div>
  </div>
</article>`;
}

function postCard(p) {
  return `<article class="post-card reveal">
  <a class="post-card__media" href="/blog/${p.slug}.html" tabindex="-1" aria-hidden="true">${p.image ? `<img src="${p.image}" alt="" loading="lazy">` : ''}</a>
  <time datetime="${p.date}">${formatDate(p.date)}</time>
  <h3><a href="/blog/${p.slug}.html">${esc(p.title)}</a></h3>
  <p>${esc(p.excerpt)}</p>
</article>`;
}

function categoryTiles() {
  return categories.filter((c) => c.key !== 'all').map((c) => `<a class="cat reveal" href="/shop.html?cat=${c.key}">
  <img src="${c.image}" alt="" loading="lazy">
  <div class="cat__label"><h3>${esc(c.name)}</h3></div>
</a>`).join('\n');
}

const TESTIMONIALS = [
  ['אני משתמשת בקרם פנים איזה 3 שנים. עוד רגע אני בת 69, עם פנים 20 שנה לפחות צעירות יותר! ממליצה מכל הלב!', 'אנג׳ליקה', 'קרם אלוורה מזין'],
  ['תרחיץ פנים מקציף — מוצר מעולה, כמו יתר המוצרים! מומלץ בחום.', 'מיקי', 'תרחיץ פנים'],
  ['יש לי קרם פנים שלכם, של אלוורה... מצויייייין!', 'מיכל', 'קרם פנים'],
  ['הקרם וואו... ייבש את ההרפס לחלוטין, אני בשוק!', 'ציפי', 'ביו-ג׳ל אלוורה'],
];
function testimonials() {
  return `<div class="testimonials">${TESTIMONIALS.map(([q, n, p]) => `<figure class="quote reveal">
  ${STARS}
  <blockquote>“${q}”</blockquote>
  <figcaption><strong>${n}</strong> · ${p}</figcaption>
</figure>`).join('')}</div>`;
}

function ugc() {
  return `<div class="ugc-title"><h3 class="h3">לקוחות מצלמים</h3><a class="link-arrow" href="${BUSINESS.instagram}" target="_blank" rel="noopener">@justaloe באינסטגרם</a></div>
<div class="ugc">${[1, 2, 3, 4, 5, 6, 7].map((i) => `<img src="/images/ugc-${i}.webp" alt="לקוחה עם מוצר JUST ALOE" loading="lazy">`).join('')}</div>`;
}

function contactSection({ sand = false } = {}) {
  return `<section class="section ${sand ? 'section--sand' : 'section--forest'}" id="contact">
  <div class="container contact">
    <div class="reveal">
      <span class="eyebrow">יצירת קשר</span>
      <h2 class="h2">נשמח לשמוע מכם</h2>
      <p class="lead" style="color:inherit;opacity:.85">התקשרו אלינו או השאירו פרטים ונחזור אליכם בהקדם.</p>
      <ul class="contact__list">
        <li><a href="tel:${BUSINESS.phoneIntl}"><span class="ico">${ICON.phone}</span><span><small>טלפון</small>${BUSINESS.phone}</span></a></li>
        <li><a href="mailto:${BUSINESS.email}"><span class="ico">${ICON.mail}</span><span><small>אימייל</small>${BUSINESS.email}</span></a></li>
        <li><a href="${BUSINESS.waze}" target="_blank" rel="noopener"><span class="ico">${ICON.pin}</span><span><small>בית האלוורה</small>${BUSINESS.address}</span></a></li>
      </ul>
    </div>
    <form class="form reveal" data-form="contact" novalidate>
      <div class="field"><label for="c-name">שם מלא</label><input id="c-name" name="name" required autocomplete="name"></div>
      <div class="field"><label for="c-phone">טלפון</label><input id="c-phone" name="phone" type="tel" autocomplete="tel" dir="ltr"></div>
      <div class="field full"><label for="c-email">אימייל</label><input id="c-email" name="email" type="email" required autocomplete="email" dir="ltr"></div>
      <div class="field full"><label for="c-msg">הודעה</label><textarea id="c-msg" name="message" required></textarea></div>
      <div class="full"><button class="btn btn--primary btn--block" type="submit">שליחה</button></div>
      <div class="form__success" role="status">תודה! ההודעה נפתחה לשליחה בתוכנת הדואר שלכם.</div>
    </form>
  </div>
</section>`;
}

function videoBlock(id, poster, caption) {
  return `<div class="video reveal" data-video="${id}">
  <img src="${poster}" alt="" loading="lazy">
  <button class="video__play" type="button" aria-label="הפעלת וידאו: ${esc(caption)}"><span>${ICON.play}</span></button>
  <div class="video__caption">${caption}</div>
</div>`;
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */
const NAV = [
  ['/about.html', 'אודות', 'about'],
  ['/shop.html', 'חנות', 'shop'],
  ['/aloe-magic.html', 'קסם האלוורה', 'magic'],
  ['/visitors-center.html', 'מרכז המבקרים', 'visitors'],
  ['/blog/', 'בלוג', 'blog'],
  ['/faq.html', 'שאלות נפוצות', 'faq'],
  ['/contact.html', 'יצירת קשר', 'contact'],
];

function header(active) {
  return `<a class="skip-link" href="#main">דילוג לתוכן</a>
<header class="header" data-header>
<div class="topbar">משלוח חינם בקנייה מעל <strong>${money(BUSINESS.freeShippingFrom)}</strong><span class="topbar__extra"> · מחירי מפעל, ישירות מהמטע בערבה</span></div>
  <div class="container header__inner">
    <button class="icon-btn menu-toggle" type="button" data-nav-open aria-controls="nav" aria-expanded="false" aria-label="פתיחת תפריט">${ICON.menu}<span class="cart-count" data-cart-count aria-hidden="true">0</span></button>
    <a class="logo" href="/" aria-label="JUST ALOE — דף הבית"><img src="/images/logo.png" alt="JUST ALOE®" width="133" height="96"></a>
    <nav class="nav-desktop" aria-label="ניווט ראשי">
      ${NAV.map(([href, label, key]) => `<a href="${href}"${key === active ? ' aria-current="page"' : ''}>${label}</a>`).join('\n      ')}
    </nav>
    <div class="header__actions">
      <a class="icon-btn" href="tel:${BUSINESS.phoneIntl}" aria-label="התקשרו אלינו">${ICON.phone}</a>
      <button class="icon-btn" type="button" data-cart-open aria-label="סל הקניות">${ICON.bag}<span class="cart-count" data-cart-count>0</span></button>
    </div>
  </div>
</header>
<nav class="nav" id="nav" aria-label="תפריט נייד">
  <a class="nav__logo" href="/" aria-label="JUST ALOE — דף הבית"><img src="/images/logo.png" alt="JUST ALOE®" width="133" height="96"></a>
  <button class="icon-btn nav__close" type="button" data-nav-close aria-label="סגירת תפריט">${ICON.close}</button>
  ${NAV.map(([href, label, key]) => `<a href="${href}"${key === active ? ' aria-current="page"' : ''}>${label}</a>`).join('\n  ')}
  <div class="nav__actions">
    <button class="nav__action" type="button" data-cart-open>${ICON.bag}<span>סל הקניות</span><span class="nav__count" data-cart-count>0</span></button>
    <a class="nav__action" href="tel:${BUSINESS.phoneIntl}">${ICON.phone}<span>${BUSINESS.phone}</span></a>
  </div>
</nav>`;
}

function footer() {
  const shopLinks = categories.filter((c) => !['all', 'best-sellers'].includes(c.key)).map((c) => `<li><a href="/shop.html?cat=${c.key}">${esc(c.name)}</a></li>`).join('');
  return `<footer class="footer">
  <div class="container footer__grid">
    <div>
      <a class="footer__logo" href="/"><img src="/images/logo-white.png" alt="JUST ALOE®" width="133" height="96"></a>
      <p>מוצרי טיפוח מאלוורה טרייה, אורגנית ופעילה — מהמטע המסחרי היחיד במזרח התיכון, בעין יהב שבערבה. מאז 1985.</p>
      <div class="social">
        <a href="${BUSINESS.facebook}" target="_blank" rel="noopener" aria-label="פייסבוק">${ICON.facebook}</a>
        <a href="${BUSINESS.instagram}" target="_blank" rel="noopener" aria-label="אינסטגרם">${ICON.instagram}</a>
        <a href="${BUSINESS.whatsapp}" target="_blank" rel="noopener" aria-label="וואטסאפ">${ICON.whatsapp}</a>
      </div>
    </div>
    <div>
      <h3>חנות</h3>
      <ul>${shopLinks}<li><a href="/shop.html">כל המוצרים</a></li></ul>
    </div>
    <div>
      <h3>מידע</h3>
      <ul>
        <li><a href="/about.html">אודות</a></li>
        <li><a href="/aloe-magic.html">קסם האלוורה</a></li>
        <li><a href="/visitors-center.html">מרכז המבקרים</a></li>
        <li><a href="/blog/">בלוג</a></li>
        <li><a href="/faq.html">שאלות נפוצות</a></li>
        <li><a href="/shipping.html">מדיניות משלוחים</a></li>
        <li><a href="/terms.html">תנאי שימוש</a></li>
        <li><a href="/privacy-policy.html">מדיניות פרטיות</a></li>
        <li><a href="/accessibility-statement.html">הצהרת נגישות</a></li>
      </ul>
    </div>
    <div>
      <h3>בית האלוורה</h3>
      <ul>
        <li>${BUSINESS.address}</li>
        <li><a href="tel:${BUSINESS.phoneIntl}">${BUSINESS.phone}</a></li>
        <li>הזמנות טלפוניות: <a href="tel:1700705007">${BUSINESS.phoneOrders}</a></li>
        <li><a href="mailto:${BUSINESS.email}">${BUSINESS.email}</a></li>
        <li><a href="${BUSINESS.waze}" target="_blank" rel="noopener">ניווט ב-Waze</a></li>
      </ul>
    </div>
  </div>
  <div class="container footer__bottom">
    <span>© ${new Date().getFullYear()} JUST ALOE® · כל הזכויות שמורות</span>
    <img class="pay" src="/images/secure-payment.png" alt="תשלום מאובטח באשראי" loading="lazy">
    <a class="credit" href="https://ombee.co.il/" target="_blank" rel="noopener">עיצוב ובנייה ע"י <img src="/images/ombee-logo.webp" alt="OMBee — Graphic Design and UI/UX" width="104" height="30" loading="lazy"></a>
  </div>
</footer>
<a class="wa-float" href="${BUSINESS.whatsapp}?text=${encodeURIComponent('שלום, אשמח לפרטים על מוצרי JUST ALOE')}" target="_blank" rel="noopener" aria-label="שיחה בוואטסאפ">${ICON.whatsapp}</a>
<div class="overlay" data-overlay></div>
<aside class="drawer" data-drawer aria-label="סל הקניות" aria-hidden="true">
  <div class="drawer__head"><h2>הסל שלי</h2><button class="icon-btn" type="button" data-cart-close aria-label="סגירת הסל">${ICON.close}</button></div>
  <div class="drawer__body" data-cart-items></div>
  <div class="drawer__foot" data-cart-foot></div>
</aside>
<div class="toast" data-toast role="status" aria-live="polite"></div>`;
}

function layout({ title, description, active, body, depth, image, schema }) {
  const pageTitle = title ? `${title} | JUST ALOE®` : 'JUST ALOE® — מוצרי טיפוח מאלוורה טבעית, אורגנית ופעילה';
  const html = `<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description || '')}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(description || '')}">
<meta property="og:image" content="${SITE_URL}${image || '/images/splash.webp'}">
<meta property="og:locale" content="he_IL">
<meta name="theme-color" content="#23402F">
<link rel="icon" href="/images/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/style.css">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ''}
</head>
<body>
${header(active)}
<main id="main">
${body}
</main>
${footer()}
<script src="/js/catalog.js"></script>
<script src="/js/main.js"></script>
<script src="/js/accessibility.js"></script>
</body>
</html>`;
  return relativize(html, depth);
}

/** Convert root-absolute href/src ("/x") to relative paths based on page depth. */
function relativize(html, depth) {
  const prefix = depth ? '../'.repeat(depth) : '';
  return html.replace(/(href|src)="\/(?!\/)([^"]*)"/g, (m, attr, p) => {
    let [pathPart, rest = ''] = p.split(/(?=[?#])/);
    if (pathPart === '' || pathPart.endsWith('/')) pathPart += 'index.html';
    return `${attr}="${prefix}${pathPart}${rest}"`;
  });
}

/* ------------------------------------------------------------------ */
/* Page generation                                                     */
/* ------------------------------------------------------------------ */
const written = [];
function write(rel, html) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  written.push(rel);
}

const blocks = {
  'best-sellers': () => products.filter((p) => p.categories.includes('best-sellers')).map(productCard).join('\n'),
  'all-products': () => products.map(productCard).join('\n'),
  categories: categoryTiles,
  testimonials,
  ugc,
  contact: () => contactSection(),
  'contact-sand': () => contactSection({ sand: true }),
  'latest-posts': () => posts.slice(0, 3).map(postCard).join('\n'),
  'shop-filters': () => [{ key: 'all', name: 'הכל' }, ...categories.filter((c) => c.key !== 'all')].map((c) => `<button class="chip${c.key === 'all' ? ' is-active' : ''}" type="button" data-filter="${c.key}">${esc(c.name)}</button>`).join(''),
  'video-house': () => videoBlock('061SEk1KA38', '/images/aloe-rows.webp', 'הכירו את בית האלוורה'),
  'video-story': () => videoBlock('I7Sqs7XnDLM', '/images/shula.webp', 'הסיפור של שולה והאלוורה'),
  phone: () => BUSINESS.phone,
  'phone-intl': () => BUSINESS.phoneIntl,
  'phone-orders': () => BUSINESS.phoneOrders,
  email: () => BUSINESS.email,
  'email-shula': () => BUSINESS.emailShula,
  waze: () => BUSINESS.waze,
  whatsapp: () => BUSINESS.whatsapp,
  'free-shipping': () => money(BUSINESS.freeShippingFrom),
  'shipping-cost': () => money(BUSINESS.shippingCost),
};
const ICON_TOKENS = Object.fromEntries(Object.entries(ICON).map(([k, v]) => [`icon:${k}`, () => v]));

// Blocks that are refreshed on every build. In the pages they sit between
// <!--block:name--> and <!--/block:name--> — don't edit inside those markers.
const DYNAMIC = new Set(['best-sellers', 'all-products', 'categories', 'testimonials', 'ugc', 'contact', 'contact-sand', 'latest-posts', 'shop-filters', 'video-house', 'video-story']);
const mark = (key) => `<!--block:${key}-->${brandify(blocks[key]())}<!--/block:${key}-->`;

function render(tpl) {
  return tpl.replace(/\{\{\s*([\w:-]+)\s*\}\}/g, (m, key) => {
    if (DYNAMIC.has(key)) return mark(key);
    const fn = blocks[key] || ICON_TOKENS[key];
    if (!fn) throw new Error(`Unknown block {{${key}}}`);
    return fn();
  });
}

// 1. Static pages — edited directly in the root *.html files.
//    Each page keeps its settings in a "<!-- page: {...} -->" line at the top of <main>;
//    the build refreshes the shared header/footer and the marked blocks, and leaves the rest as is.
const PAGE_META_RE = /<!-- page: (\{[^\n]*?\}) -->/;
const pageFiles = new Set(fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && PAGE_META_RE.test(read(f))));
for (const file of pageFiles) {
  const raw = read(file);
  const m = raw.match(PAGE_META_RE);
  const meta = JSON.parse(m[1]);
  let body = raw.slice(m.index + m[0].length, raw.lastIndexOf('</main>')).trim();
  body = body.replace(/<!--block:([\w-]+)-->[\s\S]*?<!--\/block:\1-->/g, (mm, key) => mark(key));
  const pageMeta = { title: meta.title || '', description: meta.description || '', nav: meta.nav || '', image: meta.image || '' };
  body = `<!-- page: ${JSON.stringify(pageMeta)} -->\n${body}`;
  write(file, layout({ title: meta.title, description: meta.description, active: meta.nav, body, depth: 0, image: meta.image,
    schema: file === 'index.html' ? {
      '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'JUST ALOE®', url: SITE_URL, telephone: BUSINESS.phoneIntl, email: BUSINESS.email,
      image: `${SITE_URL}/images/splash.webp`, address: { '@type': 'PostalAddress', streetAddress: 'משק 39', addressLocality: 'עין יהב', addressCountry: 'IL' },
      geo: { '@type': 'GeoCoordinates', latitude: 30.6601502, longitude: 35.2403124 }, sameAs: [BUSINESS.facebook, BUSINESS.instagram],
    } : null }));
}

// 2. Product pages
for (const p of products) {
  const cat = primaryCat(p);
  const related = products.filter((x) => x.id !== p.id && x.categories.includes(cat)).slice(0, 4);
  const fill = related.length < 4 ? products.filter((x) => x.id !== p.id && !related.includes(x) && x.categories.includes('best-sellers')).slice(0, 4 - related.length) : [];
  const body = `<section class="section" style="padding-top:clamp(32px,5vw,56px)">
  <div class="container">
    <div class="product">
      <div class="product__gallery">
        <div class="product__main"><img src="${p.images[0]}" alt="${esc(p.name)}" data-main-image width="800" height="800"></div>
        ${p.images.length > 1 ? `<div class="product__thumbs">${p.images.map((src, i) => `<button type="button" class="${i ? '' : 'is-active'}" data-thumb="${src}" aria-label="תמונה ${i + 1}"><img src="${src}" alt=""></button>`).join('')}</div>` : ''}
      </div>
      <div class="product__info">
        <span class="eyebrow">${esc(catName(cat))}</span>
        <h1>${esc(p.name)}</h1>
        <div class="product__price">${money(p.price)}</div>
        ${p.shortDescription ? `<div class="product__short prose">${brandify(p.shortDescription)}</div>` : ''}
        <div class="product__buy">
          <div class="qty"><button type="button" data-qty-step="1" aria-label="הוספת יחידה">+</button><input type="number" value="1" min="1" max="99" data-qty aria-label="כמות"><button type="button" data-qty-step="-1" aria-label="הפחתת יחידה">−</button></div>
          <button class="btn btn--primary" type="button" data-add="${p.id}" data-add-qty>הוספה לסל ${ICON.bag}</button>
        </div>
        <ul class="perks">
          <li>${ICON.leaf} אלוורה אורגנית טרייה בכבישה קרה, מהמטע שלנו בערבה</li>
          <li>${ICON.truck} משלוח עד הבית תוך 3–5 ימי עסקים · חינם מעל ${money(BUSINESS.freeShippingFrom)}</li>
          <li>${ICON.shield} מיוצר במעבדות מאושרות משרד הבריאות</li>
        </ul>
        <div class="product__desc prose">${brandify(p.description)}</div>
      </div>
    </div>
  </div>
</section>
<section class="section section--sand">
  <div class="container">
    <div class="section-head"><div><span class="eyebrow">עוד מהמטע</span><h2 class="h2">אולי תאהבו גם</h2></div><a class="link-arrow" href="/shop.html">לכל המוצרים</a></div>
    <div class="products-grid products-grid--4">${[...related, ...fill].map(productCard).join('\n')}</div>
  </div>
</section>`;
  write(`products/${p.slug}.html`, layout({
    title: p.name, description: p.summary, active: 'shop', body: brandify(body), depth: 1, image: p.images[0],
    schema: { '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: `${SITE_URL}${p.images[0]}`, description: p.summary, brand: { '@type': 'Brand', name: 'JUST ALOE' },
      offers: { '@type': 'Offer', price: p.price, priceCurrency: 'ILS', availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: `${SITE_URL}/products/${p.slug}.html` } },
  }));
}

// 3. Blog index + posts
write('blog/index.html', layout({
  title: 'בלוג', description: 'מאמרים, טיפים ומדריכים על אלוורה, טיפוח העור ובריאות — מבית JUST ALOE.', active: 'blog', depth: 1,
  body: `<section class="page-hero">
  <div class="container">
  <span class="eyebrow">הבלוג</span><h1>יומן האלוורה</h1><p class="lead">מדריכים, טיפים וידע מצטבר של 40 שנה בגידול אלוורה וטיפוח העור.</p></div>
</section>
<section class="section" style="padding-top:0"><div class="container"><div class="posts-grid">${posts.map(postCard).join('\n')}</div></div></section>`,
}));

for (const p of posts) {
  const others = posts.filter((x) => x.id !== p.id).slice(0, 3);
  const body = `<article>
  <section class="page-hero">
    <div class="container container--narrow">
      <time class="eyebrow" datetime="${p.date}">${formatDate(p.date)}</time>
      <h1>${esc(p.title)}</h1>
    </div>
  </section>
  ${p.image ? `<div class="container container--narrow"><img src="${p.image}" alt="" style="border-radius:var(--radius-lg);width:100%;max-height:520px;object-fit:cover"></div>` : ''}
  <div class="section" style="padding-top:clamp(40px,5vw,64px)"><div class="container container--narrow prose">${brandify(p.content)}
    <div class="callout mt-lg"><span class="eyebrow">JUST ALOE®</span><p>אלוורה טרייה, אורגנית ופעילה — ישר מהמטע בערבה.</p><a class="btn btn--primary" style="margin-top:20px" href="/shop.html">לחנות המוצרים</a></div>
  </div></div>
</article>
<section class="section section--sand"><div class="container">
  <div class="section-head"><div><span class="eyebrow">המשך קריאה</span><h2 class="h2">מאמרים נוספים</h2></div><a class="link-arrow" href="/blog/">לכל המאמרים</a></div>
  <div class="posts-grid">${others.map(postCard).join('\n')}</div>
</div></section>`;
  write(`blog/${p.slug}.html`, layout({ title: p.title, description: p.excerpt, active: 'blog', body, depth: 1, image: p.image }));
}

// 4. Client-side catalog for the cart
const catalog = Object.fromEntries(products.map((p) => [p.id, { name: p.name, price: p.price, image: p.images[0], url: `/products/${p.slug}.html` }]));
write('js/catalog.js', `/* Generated by build.js — do not edit by hand */\nwindow.JA_CATALOG = ${JSON.stringify(catalog)};\nwindow.JA_SETTINGS = ${JSON.stringify({ freeShippingFrom: BUSINESS.freeShippingFrom, shippingCost: BUSINESS.shippingCost, whatsapp: '972523666018', email: BUSINESS.email })};\n`);

// 5. Sitemap
const urls = written.filter((f) => f.endsWith('.html') && !/^(404|checkout)\.html$/.test(f)).map((f) => `${SITE_URL}/${f.replace(/index\.html$/, '')}`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);

console.log(`Built ${written.length} files.`);
