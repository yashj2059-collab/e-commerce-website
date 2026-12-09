/* CAPVERSE - shared script for every page. Plain JavaScript, no libraries. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [].slice.call(r.querySelectorAll(s));
  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const byId = id => PRODUCTS.find(p => p.id === Number(id));
  const params = new URLSearchParams(location.search);
  let cart = load('capverse_cart', []);   // [{id, color, size, qty}]
  let wish = load('capverse_wish', []);   // [id, id, ...]
  let coupon = load('capverse_coupon', '');

  /* ---------- cap illustration (used when a photo cannot load) ---------- */
  function shade(hex, a) {
    const n = parseInt(hex.slice(1), 16), t = a < 0 ? 0 : 255, p = Math.abs(a);
    const mix = v => Math.round((t - v) * p + v);
    return 'rgb(' + mix(n >> 16) + ',' + mix((n >> 8) & 255) + ',' + mix(n & 255) + ')';
  }
  function capArt(style, hex) {
    const c = hex, d = shade(hex, -.3), l = shade(hex, .2);
    let s = '';
    if (style === 'Bucket') s = '<path d="M170 180 L430 180 L458 340 L142 340Z" fill="' + c + '"/><path d="M170 180 L430 180 L438 240 L162 240Z" fill="' + l + '" opacity=".3"/><path d="M100 340 Q300 305 500 340 L548 398 Q300 445 52 398Z" fill="' + d + '"/>';
    else if (style === 'Snapback') s = '<path d="M120 370 C120 205 200 150 300 150 C400 150 480 205 480 370Z" fill="' + c + '"/><path d="M300 150 L300 370" stroke="' + l + '" stroke-width="3" opacity=".5"/><path d="M80 370 L520 370 L578 412 L22 412Z" fill="' + d + '"/>';
    else if (style === 'Trucker') s = '<path d="M110 370 C110 205 195 150 300 150 C405 150 490 205 490 370Z" fill="' + c + '"/><path d="M110 370 C110 205 195 150 300 150 C335 150 365 158 385 172 L350 370Z" fill="#f1f1ef"/>' + [0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4, 5].map(k => '<circle cx="' + (385 + k * 18 - r * 3) + '" cy="' + (215 + r * 28) + '" r="3" fill="' + l + '" opacity=".6"/>').join('')).join('') + '<path d="M90 372 Q300 335 500 372 Q525 410 380 436 Q230 452 100 396Z" fill="' + d + '"/>';
    else if (style === 'Dad') s = '<path d="M110 370 C110 235 195 190 300 190 C405 190 490 235 490 370Z" fill="' + c + '"/><path d="M95 372 Q300 340 505 372 Q528 412 390 436 Q240 450 105 398Z" fill="' + d + '"/><rect x="440" y="326" width="52" height="16" rx="3" fill="' + l + '" opacity=".6"/>';
    else s = '<path d="M110 370 C110 210 195 150 300 150 C405 150 490 210 490 370Z" fill="' + c + '"/><path d="M300 150 C270 220 270 300 280 370" stroke="' + l + '" stroke-width="3" fill="none" opacity=".45"/><path d="M90 372 Q300 335 500 372 Q525 412 380 438 Q230 452 100 398Z" fill="' + d + '"/>';
    const top = style === 'Bucket' ? '' : '<circle cx="300" cy="' + (style === 'Dad' ? 190 : 150) + '" r="9" fill="' + d + '"/>';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbecc9"/><stop offset="1" stop-color="#e9cf9c"/></linearGradient></defs><rect width="600" height="750" fill="url(#g)"/><ellipse cx="300" cy="470" rx="230" ry="18" fill="#000" opacity=".12"/><g transform="translate(0,60)">' + s + top + '</g></svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  // If any product photo fails to load, swap in the illustration so there is never an empty box.
  document.addEventListener('error', function (e) {
    const t = e.target;
    if (t.tagName === 'IMG' && t.dataset.cap && !t.dataset.fb) {
      t.dataset.fb = 1; t.src = capArt(t.dataset.cap, t.dataset.color || '#111111');
    } else if (t.tagName === 'IMG' && t.dataset.hide) { t.style.display = 'none'; }
  }, true);
  const imgTag = (src, alt, p, hex, cls) => '<img class="' + (cls || '') + '" src="' + src + '" alt="' + alt + '" loading="lazy" data-cap="' + p.category + '" data-color="' + (hex || p.colors[0].hex) + '">';
  const stars = r => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
  const off = p => Math.round((1 - p.price / p.mrp) * 100);

  /* ---------- toast ---------- */
  let tt;
  function toast(msg) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; clearTimeout(tt);
    requestAnimationFrame(() => t.classList.add('show'));
    tt = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------- header + footer ---------- */
  const ico = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.6-9 9-9 9z"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
  };
  function layout() {
    const page = document.body.dataset.page;
    const links = [['index.html', 'Home', 'home'], ['shop.html', 'Shop', 'shop'], ['categories.html', 'Collections', 'categories'], ['about.html', 'About', 'about'], ['contact.html', 'Contact', 'contact']];
    $('#site-header').innerHTML =
      '<div class="promo">Free shipping on orders above ₹1,999 &nbsp;|&nbsp; Use code CAP10 for 10% off</div>' +
      '<header class="header"><div class="wrap"><a class="logo" href="index.html">CAPVERSE</a>' +
      '<nav class="nav" id="nav">' + links.map(l => '<a href="' + l[0] + '"' + (l[2] === page ? ' class="on"' : '') + '>' + l[1] + '</a>').join('') + '</nav>' +
      '<div class="icons"><button class="ibtn" id="sbtn" aria-label="Search">' + ico.search + '</button>' +
      '<a class="ibtn" href="wishlist.html" aria-label="Wishlist">' + ico.heart + '<span class="badge" id="wcount">0</span></a>' +
      '<a class="ibtn" href="cart.html" aria-label="Cart">' + ico.bag + '<span class="badge" id="ccount">0</span></a>' +
      '<button class="ibtn burger" id="burger" aria-label="Menu">' + ico.menu + '</button></div></div>' +
      '<div class="searchbar" id="sbar"><div class="wrap"><form action="shop.html"><input type="search" name="q" placeholder="Search caps, e.g. snapback" aria-label="Search"><button class="btn" type="submit">Search</button></form></div></div></header>';
    $('#site-footer').innerHTML =
      '<footer class="footer"><div class="wrap"><div class="fgrid"><div><a class="logo" href="index.html">CAPVERSE</a><p style="color:#5b4632;margin-top:12px;max-width:34ch;font-size:14px">Caps designed in India for people who care how they finish an outfit.</p></div>' +
      '<div><h4>Shop</h4><ul>' + CATEGORIES.map(c => '<li><a href="shop.html?cat=' + c.name + '">' + c.name + ' caps</a></li>').join('') + '</ul></div>' +
      '<div><h4>Help</h4><ul><li><a href="contact.html">Contact us</a></li><li><a href="cart.html">Your cart</a></li><li><a href="wishlist.html">Wishlist</a></li><li><a href="about.html">Our story</a></li></ul></div>' +
      '<div><h4>Visit</h4><ul><li>14 Linking Road, Bandra West</li><li>Mumbai 400050</li><li>hello@capverse.in</li><li>+91 98765 43210</li></ul></div></div>' +
      '<div class="big" aria-hidden="true">CAPVERSE</div><div class="copy"><span>© 2026 CAPVERSE. All rights reserved.</span><span>Demo store. No real payments are taken.</span></div></div></footer>';
    $('#burger').onclick = () => $('#nav').classList.toggle('open');
    $('#sbtn').onclick = () => { $('#sbar').classList.toggle('open'); $('#sbar input').focus(); };
    badges();
  }
  function badges() {
    const n = cart.reduce((a, i) => a + i.qty, 0);
    $('#ccount').textContent = n; $('#ccount').dataset.n = n;
    $('#wcount').textContent = wish.length; $('#wcount').dataset.n = wish.length;
  }

  /* ---------- cart + wishlist logic ---------- */
  function addToCart(id, color, size, qty) {
    const p = byId(id); color = color || p.colors[0].name; size = size || p.sizes[0]; qty = qty || 1;
    const hit = cart.find(i => i.id === p.id && i.color === color && i.size === size);
    if (hit) hit.qty += qty; else cart.push({ id: p.id, color, size, qty });
    save('capverse_cart', cart); badges(); toast(p.name + ' added to your cart');
  }
  function toggleWish(id) {
    id = Number(id);
    const i = wish.indexOf(id);
    if (i > -1) { wish.splice(i, 1); toast('Removed from wishlist'); } else { wish.push(id); toast('Saved to your wishlist'); }
    save('capverse_wish', wish); badges();
    $$('[data-wish="' + id + '"]').forEach(b => b.classList.toggle('on', wish.indexOf(id) > -1));
    if (document.body.dataset.page === 'wishlist') pageWishlist();
  }
  function totals() {
    const sub = cart.reduce((a, i) => a + byId(i.id).price * i.qty, 0);
    const disc = coupon === 'CAP10' ? Math.round(sub * .1) : 0;
    const ship = sub - disc >= 1999 || sub === 0 ? 0 : 99;
    return { sub, disc, ship, total: sub - disc + ship };
  }
  document.addEventListener('click', function (e) {
    const w = e.target.closest('[data-wish]'), q = e.target.closest('[data-quick]');
    if (w) { e.preventDefault(); toggleWish(w.dataset.wish); }
    if (q) { addToCart(q.dataset.quick); }
  });

  /* ---------- product card ---------- */
  function card(p) {
    const on = wish.indexOf(p.id) > -1 ? ' on' : '';
    return '<article class="card"><a class="card-img" href="product.html?id=' + p.id + '">' +
      (p.tag ? '<span class="tag">' + p.tag + '</span>' : '') +
      imgTag(p.images[0], p.name, p, p.colors[0].hex, 'a') + imgTag(p.images[1], p.name + ' alternate view', p, (p.colors[1] || p.colors[0]).hex, 'b') + '</a>' +
      '<button class="heart' + on + '" data-wish="' + p.id + '" aria-label="Save to wishlist">' + ico.heart + '</button>' +
      '<div class="card-body"><small>' + p.category + ' cap</small><h3><a href="product.html?id=' + p.id + '">' + p.name + '</a></h3>' +
      '<div class="price"><b>' + fmt(p.price) + '</b><s>' + fmt(p.mrp) + '</s><em>' + off(p) + '% off</em></div>' +
      '<div class="rate">' + stars(p.rating) + ' ' + p.rating + ' (' + p.reviews + ')</div>' +
      '<button class="quick" data-quick="' + p.id + '">Add to cart</button></div></article>';
  }
  const fill = (sel, list) => { const el = $(sel); if (el) el.innerHTML = list.map(card).join(''); };

  /* ---------- pages ---------- */
  function pageHome() {
    fill('#new', PRODUCTS.filter(p => p.tag === 'New').slice(0, 4));
    fill('#best', PRODUCTS.filter(p => p.tag === 'Bestseller').slice(0, 4));
    fill('#featured', PRODUCTS.filter(p => [4, 10, 7, 13].indexOf(p.id) > -1));
    collections('#collections');
    const f = $('#newsletter'); if (f) f.onsubmit = e => { e.preventDefault(); f.reset(); toast('You are subscribed. Welcome to CAPVERSE.'); };
  }
  function collections(sel) {
    $(sel).innerHTML = CATEGORIES.map(c => {
      const p = PRODUCTS.find(x => x.category === c.name), n = PRODUCTS.filter(x => x.category === c.name).length;
      return '<a class="tile" href="shop.html?cat=' + c.name + '">' + imgTag(p.images[0], c.name + ' caps', p, p.colors[0].hex) + '<small>' + n + ' styles</small><h3>' + c.name + '</h3></a>';
    }).join('');
  }
  function pageShop() {
    const st = { q: params.get('q') || '', cat: params.get('cat') || 'All', max: 2000, sort: params.get('sort') || 'featured' };
    const q = $('#q'), pr = $('#price'), so = $('#sort');
    q.value = st.q; so.value = st.sort;
    $('#chips').innerHTML = ['All'].concat(CATEGORIES.map(c => c.name)).map(c => '<button class="chip" data-c="' + c + '">' + c + '</button>').join('');
    function render() {
      let list = PRODUCTS.filter(p => (st.cat === 'All' || p.category === st.cat) && p.price <= st.max &&
        (p.name + ' ' + p.category + ' ' + p.colors.map(c => c.name).join(' ')).toLowerCase().indexOf(st.q.trim().toLowerCase()) > -1);
      if (st.sort === 'low') list.sort((a, b) => a.price - b.price);
      if (st.sort === 'high') list.sort((a, b) => b.price - a.price);
      if (st.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
      $$('.chip').forEach(c => c.classList.toggle('on', c.dataset.c === st.cat));
      $('#pv').textContent = fmt(st.max); $('#count').textContent = list.length + ' caps';
      $('#grid').innerHTML = list.length ? list.map(card).join('') :
        '<div class="empty" style="grid-column:1/-1"><h3>No caps match that</h3><p>Try a different search word, or widen the price range.</p><button class="btn" id="clr">Clear filters</button></div>';
      const c = $('#clr'); if (c) c.onclick = () => { st.q = ''; st.cat = 'All'; st.max = 2000; q.value = ''; pr.value = 2000; render(); };
    }
    q.oninput = () => { st.q = q.value; render(); };
    pr.oninput = () => { st.max = Number(pr.value); render(); };
    so.onchange = () => { st.sort = so.value; render(); };
    $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (b) { st.cat = b.dataset.c; render(); } };
    render();
  }
  function pageProduct() {
    const p = byId(params.get('id')) || PRODUCTS[0];
    document.title = p.name + ' | CAPVERSE';
    let color = p.colors[0], size = p.sizes[0], qty = 1, cur = 0;
    const el = $('#pd');
    function gallery() {
      const imgs = [p.images[0], p.images[1], capArt(p.category, color.hex)];
      el.querySelector('.thumbs').innerHTML = imgs.map((s, i) => '<button class="' + (i === cur ? 'on' : '') + '" data-i="' + i + '" aria-label="View image ' + (i + 1) + '">' + imgTag(s, '', p, color.hex) + '</button>').join('');
      el.querySelector('.zoom').innerHTML = imgTag(imgs[cur], p.name, p, color.hex);
    }
    el.innerHTML =
      '<div class="gallery"><div class="thumbs"></div><div class="zoom" title="Move your mouse to zoom"></div></div>' +
      '<div class="info"><small style="color:#8d7556">' + p.category + ' cap</small><h1>' + p.name + '</h1>' +
      '<div class="rate">' + stars(p.rating) + ' ' + p.rating + ' (' + p.reviews + ' reviews)</div>' +
      '<div class="price" style="margin-top:14px"><b>' + fmt(p.price) + '</b><s>' + fmt(p.mrp) + '</s><em>' + off(p) + '% off</em></div>' +
      '<p>' + p.desc + '</p>' +
      '<div class="opt"><h4>Colour: <span id="cn">' + color.name + '</span></h4><div class="swatches">' + p.colors.map((c, i) => '<button class="sw' + (i ? '' : ' on') + '" data-c="' + i + '" style="background:' + c.hex + '" aria-label="' + c.name + '"></button>').join('') + '</div></div>' +
      '<div class="opt"><h4>Size</h4><div class="sizes">' + p.sizes.map((s, i) => '<button class="sz' + (i ? '' : ' on') + '" data-s="' + s + '">' + s + '</button>').join('') + '</div></div>' +
      '<div class="opt"><h4>Quantity</h4><div class="qty"><button id="m" aria-label="Decrease">−</button><span id="n">1</span><button id="pl" aria-label="Increase">+</button></div></div>' +
      '<div class="buy"><button class="btn" id="add">Add to cart</button><button class="btn ghost" id="buy">Buy now</button><button class="btn ghost heartbtn" data-wish="' + p.id + '" style="flex:0 0 auto;min-width:0">' + (wish.indexOf(p.id) > -1 ? 'Saved' : 'Save') + '</button></div>' +
      '<div class="meta"><span>Free shipping above ₹1,999</span><span>7-day easy returns</span><span>Cash on delivery available</span></div></div>';
    gallery();
    const zoom = $('.zoom');
    zoom.onmousemove = e => { const r = zoom.getBoundingClientRect(); zoom.classList.add('z'); zoom.firstChild.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; };
    zoom.onmouseleave = () => zoom.classList.remove('z');
    el.onclick = e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.i) { cur = Number(t.dataset.i); gallery(); }
      if (t.dataset.c) { color = p.colors[t.dataset.c]; cur = 2; $$('.sw').forEach(s => s.classList.toggle('on', s === t)); $('#cn').textContent = color.name; gallery(); }
      if (t.dataset.s) { size = t.dataset.s; $$('.sz').forEach(s => s.classList.toggle('on', s === t)); }
      if (t.id === 'm' && qty > 1) $('#n').textContent = --qty;
      if (t.id === 'pl' && qty < 10) $('#n').textContent = ++qty;
      if (t.id === 'add') addToCart(p.id, color.name, size, qty);
      if (t.id === 'buy') { addToCart(p.id, color.name, size, qty); location.href = 'checkout.html'; }
      if (t.classList.contains('heartbtn')) setTimeout(() => t.textContent = wish.indexOf(p.id) > -1 ? 'Saved' : 'Save', 0);
    };
    fill('#related', PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).concat(PRODUCTS.filter(x => x.category !== p.category)).slice(0, 4));
  }
  function summaryHTML() {
    const t = totals();
    return '<div class="sum"><span>Subtotal</span><span>' + fmt(t.sub) + '</span></div>' +
      (t.disc ? '<div class="sum"><span>Discount (CAP10)</span><span>− ' + fmt(t.disc) + '</span></div>' : '') +
      '<div class="sum"><span>Shipping</span><span>' + (t.ship ? fmt(t.ship) : 'Free') + '</span></div>' +
      '<div class="sum total"><span>Total</span><span>' + fmt(t.total) + '</span></div>';
  }
  function couponBox(rerender) {
    const f = $('#cform'); if (!f) return;
    f.querySelector('input').value = coupon;
    f.onsubmit = e => {
      e.preventDefault();
      const v = f.querySelector('input').value.trim().toUpperCase();
      if (v === 'CAP10') { coupon = v; save('capverse_coupon', coupon); toast('Coupon applied: 10% off'); }
      else { coupon = ''; save('capverse_coupon', ''); toast(v ? 'That code is not valid. Try CAP10.' : 'Coupon removed'); }
      rerender();
    };
  }
  function pageCart() {
    function render() {
      const box = $('#lines');
      if (!cart.length) { $('#cartwrap').innerHTML = '<div class="empty"><h3>Your cart is empty</h3><p>Add a cap you like and it will show up here.</p><a class="btn" href="shop.html">Browse the shop</a></div>'; return; }
      box.innerHTML = cart.map((i, k) => {
        const p = byId(i.id), hex = (p.colors.find(c => c.name === i.color) || p.colors[0]).hex;
        return '<div class="line"><a href="product.html?id=' + p.id + '">' + imgTag(p.images[0], p.name, p, hex) + '</a><div><h3>' + p.name + '</h3><small>' + i.color + ' / ' + i.size + ' / ' + fmt(p.price) + '</small>' +
          '<div class="qty"><button data-d="-1" data-k="' + k + '" aria-label="Decrease">−</button><span>' + i.qty + '</span><button data-d="1" data-k="' + k + '" aria-label="Increase">+</button></div><button class="rm" data-r="' + k + '">Remove</button></div>' +
          '<b class="lt">' + fmt(p.price * i.qty) + '</b></div>';
      }).join('');
      $('#sum').innerHTML = summaryHTML(); couponBox(render);
    }
    $('#cartwrap').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.d) { const it = cart[b.dataset.k]; it.qty = Math.max(1, Math.min(10, it.qty + Number(b.dataset.d))); }
      else if (b.dataset.r) { cart.splice(b.dataset.r, 1); toast('Item removed'); }
      else return;
      save('capverse_cart', cart); badges(); render();
    };
    render();
  }
  function pageWishlist() {
    const list = wish.map(byId).filter(Boolean);
    $('#wgrid').innerHTML = list.length ? list.map(card).join('') :
      '<div class="empty" style="grid-column:1/-1"><h3>Nothing saved yet</h3><p>Tap the heart on any cap to keep it here.</p><a class="btn" href="shop.html">Find a cap</a></div>';
  }
  function pageCheckout() {
    if (!cart.length) { $('#cowrap').innerHTML = '<div class="empty"><h3>Nothing to check out</h3><p>Your cart is empty. Add a cap first.</p><a class="btn" href="shop.html">Browse the shop</a></div>'; return; }
    function render() {
      $('#items').innerHTML = cart.map(i => { const p = byId(i.id); return '<div class="sum"><span>' + p.name + ' (' + i.color + ', ' + i.size + ') × ' + i.qty + '</span><span>' + fmt(p.price * i.qty) + '</span></div>'; }).join('');
      $('#sum').innerHTML = summaryHTML();
    }
    render(); couponBox(render);
    $('#cof').onsubmit = e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target).entries()), t = totals();
      const order = 'CV' + Date.now().toString().slice(-7);
      save('capverse_last_order', { order, name: d.name, total: t.total, items: cart });
      cart = []; coupon = ''; save('capverse_cart', cart); save('capverse_coupon', '');
      const m = document.createElement('div'); m.className = 'modal';
      m.innerHTML = '<div><h2>Order placed</h2><p>Thanks, ' + d.name.split(' ')[0] + '. Your order <b>' + order + '</b> for ' + fmt(t.total) + ' is confirmed. We will email the tracking link to ' + d.email + '.</p><a class="btn" href="index.html">Back to home</a></div>';
      document.body.appendChild(m); badges();
    };
  }
  function pageContact() {
    const f = $('#cf');
    f.onsubmit = e => {
      e.preventDefault();
      const msgs = load('capverse_messages', []); msgs.push(Object.fromEntries(new FormData(f).entries())); save('capverse_messages', msgs);
      f.reset(); toast('Message sent. We reply within one working day.');
    };
  }

  layout();
  const pages = { home: pageHome, shop: pageShop, categories: () => collections('#collections'), product: pageProduct, cart: pageCart, wishlist: pageWishlist, checkout: pageCheckout, contact: pageContact };
  const run = pages[document.body.dataset.page]; if (run) run();
})();
