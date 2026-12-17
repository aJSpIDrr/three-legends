// Store section on each game page.
// 1. Shows the saved copy (assets/store.json, refreshed every few hours by a GitHub job) straight away.
// 2. Then asks the game itself for its current store list and redraws if anything changed,
//    so new items, groups and prices appear as soon as a game update goes live.
(() => {
  const box = document.querySelector('[data-store]');
  if (!box) return;
  const game = box.dataset.store;

  const GAMES = {
    dustborn: {
      live: 'https://dustborn-server.onrender.com/api/shop/catalog',
      buy: 'https://dustborn.threelegendsgaming.com/#/bazaar',
      where: 'In the game: Bazaar → Get scrip.',
      gets: {
        starter: '✦ 500 scrip · +20 crew · 10 refills each of health, energy and ammo',
        supply: '1,000,000,000 caps for every level you have · full refill',
        squad: '+20 Paid Crew (kept on Prestige)',
        arsenal: '10× best Rare gun · 10× best Rare ride · 10× best Rare armor (kept on Prestige)',
        citadel: 'portrait · banner · border · title · ✦ 8,000 scrip · 10T caps',
        diamond_title: 'Diamond title animation, yours for good',
        lv_blood: 'Crimson Throne living border · Sunscorch King portrait',
        lv_abyss: 'Toxic Maw living border · Swamp Tyrant portrait',
        lv_diamond: 'Frostfang Crown living border · Ice Widow portrait',
        lv_rose: 'Thornheart living border · Neon Reaper portrait',
      },
      // Deals the game sends without a picture: a portrait in its border, or a live title preview.
      art: (id) => /^lv_/.test(id) ? `<span class="srow-img lvart" data-lv="${id}"><img src="assets/dustborn/pt_${id}.webp" alt="" loading="lazy"><img src="assets/dustborn/border_${id}.webp" alt="" loading="lazy"><canvas class="lvb" data-t="${['lv_blood', 'lv_abyss', 'lv_diamond', 'lv_rose'].indexOf(id)}" width="160" height="160"></canvas></span>`
        : id === 'diamond_title' ? '<span class="srow-img tfx-diamond" aria-hidden="true">Title</span>' : '',
      bonus: 'Your first purchase is doubled, scrip packs and supply deals alike.',
      img: (id) => `assets/dustborn/${id}.webp`,
      groups: {
        packs: { title: 'Scrip packs', item: (p) => ({
          what: p.scrip ? `✦ ${Number(p.scrip).toLocaleString('en-US')} scrip` : '',
          text: p.about || '', tag: p.tag || null }) },
        deals: { title: 'Supply deals', item: (p) => ({
          what: 'Supply deal',
          text: p.about || '', tag: p.tag || (p.oncePerCrew ? 'One per crew' : null) }) },
      },
    },
    'dark-alliance': {
      live: 'https://dark-alliance-njj8.onrender.com/api/store/catalog',
      buy: 'https://darkalliance.threelegendsgaming.com/',
      where: 'In the game: Shop → Store.',
      bonus: 'Your first purchase gives double soul shards.',
      img: (id) => `https://darkalliance.threelegendsgaming.com/art/${id}.webp`,
      groups: {
        products: { title: null, item: (p) => ({
          what: p.kind === 'shards' ? `${p.shards} soul shards` : p.kind === 'gold' ? 'Gold that grows with your level'
            : p.kind === 'starter' ? 'Starter bundle' : p.kind === 'perk' ? 'Permanent perk' : '',
          text: p.text || '', tag: p.tag || (p.once ? 'One per lord' : null) }) },
      },
    },
  };
  const G = GAMES[game];
  if (!G) return;

  const SIGN = { ZAR: 'R', USD: '$', EUR: '€', GBP: '£', NGN: '₦', GHS: 'GH₵', KES: 'KSh ' };
  const money = (n, cur) => {
    if (!(n > 0)) return '';
    const s = Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return SIGN[cur] ? SIGN[cur] + s : `${s} ${cur}`;
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const nice = (key) => key.replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase());

  /** Every list of items in the game's answer, known groups first, then any new group the game adds later. */
  function groupsOf(c) {
    const keys = Object.keys(G.groups).concat(Object.keys(c).filter((k) => !(k in G.groups)));
    const out = [];
    for (const k of keys) {
      const list = Array.isArray(c[k]) ? c[k].filter((x) => x && typeof x === 'object' && x.name && x.price > 0) : [];
      if (!list.length) continue;
      const g = G.groups[k] || { title: nice(k), item: (p) => ({ what: '', text: p.about || p.text || p.blurb || '', tag: p.tag || null }) };
      out.push({ title: g.title, key: k, items: list.map((p) => ({ row: k === 'deals', gets: (G.gets || {})[p.id] || '', id: p.id, name: p.name, price: p.price, img: (p.img || p.art) ? G.img(p.img || p.art) : null, ...g.item(p) })) });
    }
    // Living borders get their own row of cards, next to each other (Dustborn).
    const d = out.find((g) => g.key === 'deals'), lv = d ? d.items.filter((x) => /^lv_/.test(x.id)) : [];
    if (lv.length) { d.items = d.items.filter((x) => !/^lv_/.test(x.id)); out.splice(out.indexOf(d) + 1, 0, { title: 'Living borders', key: 'living', items: lv }); }
    return out;
  }

  // The most expensive bundle is shown the way the game shows it: framed portrait over the banner.
  const FLAGSHIP = game === 'dustborn' ? { id: 'citadel', art: 'assets/dustborn/deal_blood_citadel.webp', emblem: 'assets/dustborn/citadel_emblem.webp', tag: null } : null;
  const flagship = (x) => !!FLAGSHIP && x.id === FLAGSHIP.id;

  let shown = '';
  function draw(c, live) {
    const groups = groupsOf(c);
    if (!groups.length) return;
    const key = JSON.stringify([c.currency, c.enabled, groups]);
    if (key === shown) { mark(live); return; }
    shown = key;
    const open = c.enabled !== false;
    const titled = groups.length > 1;
    box.querySelector('.store-grid').innerHTML = groups.map((g) =>
      (titled && g.title ? `<h3 class="sgroup">${esc(g.title)}</h3>` : '') +
      (g.key === 'living' ? `<p class="lvnote">They move: tap one to see its burst. Each comes with its matching portrait. One of each per crew.</p><div class="lvshop">${g.items.map((x) => `
      <article class="lvcard">
        <b class="lvname">${esc(x.name.replace(/ Living Border$/, ''))}</b>
        ${G.art ? G.art(x.id).replace('srow-img lvart', 'lvart big') : ''}
        ${x.gets ? `<small class="srow-got">${esc(x.gets.split(' · ')[1] || '')}</small>` : ''}
        ${open ? `<a class="btn ppbtn" href="${G.buy}" target="_blank" rel="noopener">PayPal ${esc(money(x.price, c.currency))}</a>` : `<span class="ssoon">Coming soon · ${esc(money(x.price, c.currency))}</span>`}
      </article>`).join('')}</div>` : '') +
      (g.key === 'living' ? [] : g.items).map((x) => {
        const buy = open ? `<a class="btn ppbtn" href="${G.buy}" target="_blank" rel="noopener">PayPal ${esc(money(x.price, c.currency))}</a>` : `<span class="ssoon">Coming soon · ${esc(money(x.price, c.currency))}</span>`;
        if (flagship(x)) return `
      <article class="sitem row flagship">
        <div class="sitem-art"><img src="${esc(FLAGSHIP.art)}" alt="${esc(x.name)}: the Golden-Helmet Warlord portrait in its frame, the Sunforged Skull and the Blood Citadel banner" loading="lazy"></div>
        <div class="srow-body"><div class="srow-main">
          <b class="srow-name">${esc(x.name)}${x.tag ? ` <span class="pill">${esc(x.tag)}</span>` : ''}</b>
          ${x.text ? `<small class="srow-text">${esc(x.text)}</small>` : ''}
          ${x.gets ? `<small class="srow-got">You get: ${esc(x.gets)}</small>` : ''}</div>
          <div class="srow-buy">${buy}</div></div>
      </article>`;
        if (x.row) return `
      <article class="sitem row">
        ${!x.img && G.art && G.art(x.id) ? G.art(x.id) : x.img ? `<img class="srow-img" src="${esc(x.img)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '<span class="srow-img"></span>'}
        <div class="srow-main">
          <b class="srow-name">${esc(x.name)}${x.tag ? ` <span class="pill">${esc(x.tag)}</span>` : ''}</b>
          ${x.text ? `<small class="srow-text">${esc(x.text)}</small>` : ''}
          ${x.gets ? `<small class="srow-got">You get: ${esc(x.gets)}</small>` : ''}</div>
        <div class="srow-buy">${buy}</div>
      </article>`;
        return `
      <article class="sitem">
        <div class="sitem-art">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}${x.tag ? `<span class="stag">${esc(x.tag)}</span>` : ''}</div>
        <div class="sitem-body">
          <h3>${esc(x.name)}</h3>
          ${x.what ? `<p class="swhat">${esc(x.what)}</p>` : ''}
          ${x.text ? `<p class="stext">${esc(x.text)}</p>` : ''}
          <div class="sbuy">${open ? `<a class="btn ppbtn" href="${G.buy}" target="_blank" rel="noopener">PayPal ${esc(money(x.price, c.currency))}</a>` : `<span class="ssoon">Coming soon · ${esc(money(x.price, c.currency))}</span>`}</div>
        </div>
      </article>`; }).join('')).join('');
    box.querySelector('.store-note').textContent =
      game === 'dustborn' && c.paypal ? 'Pay securely with PayPal. Scrip arrives a few seconds after paying.' : `${c.firstPurchaseDouble ? G.bonus + ' ' : ''}Prices in ${c.currency}. ${G.where} You sign in to the game to buy, and payment is handled securely by ${c.paypal ? 'PayPal' : 'Paystack'}.`;
    mark(live);
  }
  function mark(live) {
    const s = box.querySelector('.store-status');
    if (!s) return;
    s.textContent = live ? 'Live prices from the game' : 'Checking the game for the latest prices…';
    s.classList.toggle('on', !!live);
  }

  fetch('assets/store.json', { cache: 'no-cache' })
    .then((r) => r.json()).then((d) => { const c = d.games && d.games[game]; if (c && !shown) draw(c, false); })
    .catch(() => {});

  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => ctl && ctl.abort(), 90000);   // a sleeping free server can take a minute to wake
  fetch(G.live, { signal: ctl && ctl.signal, headers: { Accept: 'application/json' }, cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((c) => { if (c && groupsOf(c).length) draw(c, true); else mark(false); })
    .catch(() => { const s = box.querySelector('.store-status'); if (s) s.textContent = ''; })
    .finally(() => clearTimeout(timer));
})();
