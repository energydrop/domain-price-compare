// Version of the site this file belongs to. Raise it together with BUILD in scripts/data.mjs.
const BUILD = 16;
// Price comparison table for the home page. Prices come from /prices.json,
// which a scheduled job rebuilds every six hours.
const $ = id => document.getElementById(id);
const usd = x => '$' + x.toFixed(2);
let data = { registrars: [] };
let loadFailed = false;

// Availability. Looks the name up in that extension's public registry service (RDAP).
// 404 means nobody has registered the name.
const rdapBase = tld => (data.rdap || {})[tld] || (tld === 'com' ? 'https://rdap.verisign.com/com/v1/' : '');
const seen = new Map();            // name -> { state, since }
let avail = { name: '', state: 'idle' };
let timer = 0, ctrl = null;

function valid(label) {
  return /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(label) && !/^..--/.test(label);
}
function showAvail() {
  const p = $('avail');
  const n = avail.name;
  const text = {
    idle: '',
    invalid: '',
    other: '',
    checking: 'Checking whether ' + n + ' is taken\u2026',
    free: n + ' is not registered. It looks available.',
    taken: '',
    error: 'Could not check whether ' + n + ' is taken. The registrar will tell you when you search there.',
  }[avail.state];
  p.textContent = text;
  p.className = 'avail ' + avail.state;
}
function setAvail(name, state, since) {
  avail = { name, state, since };
  showAvail();
  draw();
}
// Public DNS check: a registered name is delegated in its extension's zone, so the
// answer is "exists" (status 0) or "no such name" (status 3).
async function dnsState(name, signal) {
  const ask = async (url, headers) => {
    const r = await fetch(url + '?name=' + encodeURIComponent(name) + '&type=NS', { signal, headers });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    if (j.Status === 3) return 'free';
    if (j.Status === 0) return 'taken';
    throw new Error('DNS status ' + j.Status);
  };
  try { return await ask('https://dns.google/resolve', {}); }
  catch (e) {
    if (signal.aborted) throw e;
    return ask('https://cloudflare-dns.com/dns-query', { Accept: 'application/dns-json' });
  }
}
async function lookup(name) {
  if (seen.has(name)) { const c = seen.get(name); setAvail(name, c.state, c.since); return; }
  if (ctrl) ctrl.abort();
  ctrl = new AbortController();
  const mine = ctrl;
  const kill = setTimeout(() => mine.abort(), 8000);
  const tld = name.slice(name.indexOf('.') + 1);
  try {
    let state, since;
    const base = rdapBase(tld);
    try {
      if (!base) throw new Error('no registry lookup');
      const res = await fetch(base + 'domain/' + encodeURIComponent(name), { signal: mine.signal, headers: { Accept: 'application/rdap+json' } });
      if (res.status === 404) state = 'free';
      else if (res.ok) {
        state = 'taken';
        try {
          const j = await res.json();
          const ev = (j.events || []).find(e => e.eventAction === 'registration');
          const y = ev && new Date(ev.eventDate).getFullYear();
          if (y > 1980) since = String(y);
        } catch (e) {}
      } else throw new Error('HTTP ' + res.status);
    } catch (e) {
      if (mine.signal.aborted) throw e;
      // No registry lookup for this extension (.co, .me), or it failed: ask public DNS
      // whether the name exists in the extension's zone.
      state = await dnsState(name, mine.signal);
    }
    seen.set(name, { state, since });
    if (mine === ctrl) setAvail(name, state, since);
  } catch (e) {
    if (mine === ctrl) setAvail(name, 'error');
  } finally { clearTimeout(kill); }
}
function queueCheck() {
  clearTimeout(timer);
  if (ctrl) { ctrl.abort(); ctrl = null; }
  const p = parse();
  if (!p.name) return setAvail('', 'idle');
  if (!valid(p.label) || (p.tld.includes('.') && !tldList().includes(p.tld))) return setAvail(p.name, 'invalid');
  if (!tldList().includes(p.tld)) return setAvail(p.name, 'other');
  if (seen.has(p.name)) return lookup(p.name);
  setAvail(p.name, 'checking');
  timer = setTimeout(() => lookup(p.name), 500);
}

// Extensions we have prices for: .com plus whatever the price file lists.
const tldList = () => ['com', ...Object.keys(data.tlds || {}), ...Object.keys(data.blocks || {})];
// How many years the registry sells at a time: 1 for most extensions, 2 for .ai.
const blockOf = tld => ((data.blocks || {})[tld] || {}).years || 1;
const pickedTld = () => picked('tld') || 'com';
// Splits what was typed into the full name, its label and its extension.
function parse() {
  const raw = clean($('domain').value);
  if (!raw) return { name: '', label: '', tld: pickedTld(), typedTld: false };
  const dot = raw.indexOf('.');
  if (dot < 0) return { name: raw + '.' + pickedTld(), label: raw, tld: pickedTld(), typedTld: false };
  return { name: raw, label: raw.slice(0, dot), tld: raw.slice(dot + 1), typedTld: true };
}
// Price rows for one extension, each with the registrar's link and rating attached.
function rowsFor(tld) {
  if (tld === 'com') return data.registrars;
  const meta = new Map(data.registrars.map(r => [r.name, r]));
  const block = blockOf(tld);
  const rows = block > 1 ? data.blocks[tld].rows : (data.tlds || {})[tld] || [];
  return rows.filter(r => meta.has(r.name)).map(r => {
    const m = meta.get(r.name);
    return { name: r.name, block, first: r.first, renew: r.renew, note: r.note || '', promo: r.promo, prepaid: r.prepaid, live: r.live,
      url: m.url, deep: m.deep, trustpilot: m.trustpilot, reviews: m.reviews, tp: m.tp, affiliate: m.affiliate };
  });
}
function clean(v) {
  return v.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
}
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function price(tr, amount, on) {
  const td = el('td', 'num' + (on ? ' on' : ''));
  td.appendChild(el('span', 'amt', usd(amount)));
  tr.appendChild(td);
  return td;
}
const picked = name => { const r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; };
const years = () => Number(picked('years')) || 3;
const promos = () => $('f-promo').checked;
const flat = x => Math.abs(x.first - x.renew) < 0.005;
// First-year price shown: the price anyone gets, or the promo price when promos are switched on.
const firstOf = x => (promos() && x.promo) ? x.promo.price : x.first;
// Cheapest way to hold the name for n years: pay as you go (first term, then renewals),
// or the registrar's own up-front price for that many years when it has one.
function cost(x, n) {
  const yearly = firstOf(x) + (n / (x.block || 1) - 1) * x.renew;
  const pre = x.prepaid && x.prepaid[String(n)];
  return (pre && pre < yearly - 0.005) ? { amount: pre, prepaid: true } : { amount: yearly, prepaid: false };
}
const total = (x, n) => cost(x, n).amount;

function matches(x) {
  if ($('f-flat').checked && !flat(x)) return false;
  if ($('f-rated').checked && !(x.trustpilot >= 4.5)) return false;
  return true;
}
function draw() {
  const p = parse();
  const d = p.name;
  const known = tldList().includes(p.tld);
  syncTld(p);
  if (!loadFailed) $('note').textContent = '';
  const block = blockOf(known ? p.tld : 'com');
  syncTerms(block);
  const n = years(), key = picked('sort') || 'total';
  const val = x => key === 'first' ? firstOf(x) : key === 'renew' ? x.renew : total(x, n);
  // Prices are shown only when there is something to buy: no name typed yet, a name that
  // is free, or a name we could not check. A taken or invalid name hides the table.
  const mine = avail.name === d;
  const hide = Boolean(d) && mine && (avail.state === 'taken' || avail.state === 'invalid' || avail.state === 'checking' || avail.state === 'other');
  $('results').hidden = hide;
  $('blocked').hidden = !(mine && d && (avail.state === 'taken' || avail.state === 'invalid' || avail.state === 'other'));
  if (!$('blocked').hidden) {
    const list = tldList().map(t => '.' + t).join(', ');
    $('blocked-title').textContent = avail.state === 'taken'
      ? d + ' is already registered' + (avail.since ? ' (since ' + avail.since + ').' : '.')
      : avail.state === 'other' ? 'We do not have .' + p.tld + ' prices yet.' : 'That is not a valid domain name.';
    $('blocked-text').textContent = avail.state === 'taken'
      ? 'Someone else owns this name, so there is no price to compare. Try a different name or another extension.'
      : avail.state === 'other' ? 'Prices are available for ' + list + '. Pick one of those to compare.'
      : 'Use letters, numbers and hyphens only, with no spaces.';
  }
  $('th-total').textContent = n === 1 ? '1-year total' : n + '-year total';
  $('th-first').textContent = block > 1 ? 'First ' + block + ' years' : 'First year';
  $('th-renew').textContent = block > 1 ? 'Each ' + block + ' years after' : 'Each year after';
  ['first', 'renew', 'total'].forEach(k => $('th-' + k).classList.toggle('on', k === key));
  const all = rowsFor(known ? p.tld : 'com');
  const rows = all.filter(matches).sort((a, b) => val(a) - val(b));
  const filtered = rows.length !== all.length;
  const ext = '.' + (known ? p.tld : 'com');
  $('count').textContent = all.length
    ? (filtered ? 'Showing ' + rows.length + ' of ' + all.length + ' registrars with a ' + ext + ' price.' : 'Showing all ' + rows.length + ' registrars with a ' + ext + ' price.')
    : '';
  if (all.length) {
    const live = all.filter(r => r.live).length;
    $('fine').textContent = 'Standard ' + ext + ' prices in US dollars, last checked ' + when(data.updated) + '. ' + live + ' of ' + all.length +
      ' update automatically and the rest are read by hand from each registrar\'s own site. ' + (block > 1 ? 'The registry sells ' + ext + ' names ' + block + ' years at a time, so every price here is for ' + block + ' years. Totals use the first price for the first ' + block + ' years' : 'Totals use the first-year price for year one') + ' and the renewal price after that, or the registrar\'s own multi-year price when that is lower. Promo prices are left out unless you switch them on. Confirm the price at checkout.' +
      (data.ratingsChecked ? ' Trustpilot scores were read on ' + when(data.ratingsChecked + 'T12:00:00Z') + '.' : '');
  }
  $('reset').hidden = !filtered;
  if ($('aff')) $('aff').hidden = !all.some(r => r.affiliate);
  const tb = $('rows');
  tb.textContent = '';
  if (!rows.length && all.length) {
    const tr = el('tr', 'empty'); const td = el('td', '', 'No registrar matches all of these filters. Clear one to see prices again.');
    td.colSpan = 6; tr.appendChild(td); tb.appendChild(tr);
  }
  rows.forEach((x, i) => {
    const tr = el('tr', i === 0 ? 'best' : '');
    tr.appendChild(el('td', 'rank', String(i + 1)));
    const who = el('td', 'who');
    who.appendChild(el('b', '', x.name));
    if (i === 0 && rows.length > 1) who.appendChild(el('span', 'tag', key === 'first' ? (block > 1 ? 'Lowest first ' + block + ' years' : 'Lowest first year') : key === 'renew' ? 'Lowest renewal' : 'Lowest total'));
    if (x.trustpilot) {
      const sub = el('span', 'sub');
      const holder = x.tp ? el('a') : sub;
      if (x.tp) { holder.href = x.tp; holder.target = '_blank'; holder.rel = 'noopener nofollow'; sub.appendChild(holder); }
      holder.appendChild(document.createTextNode(x.trustpilot.toFixed(1) + ' on Trustpilot'));
      if (x.reviews) holder.appendChild(el('span', 'rev', ', ' + x.reviews + ' reviews'));
      who.appendChild(sub);
    }
    tr.appendChild(who);
    const usePromo = promos() && x.promo;
    const first = price(tr, firstOf(x), key === 'first');
    if (x.promo) {
      const w = el('span', 'sub', usePromo ? '' : usd(x.promo.price) + ' ');
      if (x.promo.code) {
        w.appendChild(document.createTextNode('with code '));
        const b = el('button', 'code', x.promo.code);
        b.type = 'button'; b.title = 'Copy promo code';
        b.addEventListener('click', () => {
          navigator.clipboard.writeText(x.promo.code).then(() => {
            b.textContent = 'Copied'; setTimeout(() => { b.textContent = x.promo.code; }, 1200);
          }).catch(() => {});
        });
        w.appendChild(b);
        if (x.promo.who) w.appendChild(document.createTextNode(', ' + x.promo.who));
      } else w.appendChild(document.createTextNode('for ' + (x.promo.who || 'some customers')));
      first.appendChild(w);
    } else if (x.note) first.appendChild(el('span', 'sub', x.note));
    price(tr, x.renew, key === 'renew');
    const c = cost(x, n);
    const tot = price(tr, c.amount, key === 'total');
    if (c.prepaid) tot.appendChild(el('span', 'sub', n + ' years paid up front'));
    const a = el('a');
    a.target = '_blank'; a.rel = 'noopener sponsored';
    if (x.affiliate) { a.className = 'go'; a.href = x.affiliate.replace('{domain}', encodeURIComponent(d)); a.textContent = 'Check price'; a.setAttribute('aria-label', 'Check price at ' + x.name); }
    else if (x.deep && d) { a.className = 'go'; a.href = x.url + encodeURIComponent(d); a.textContent = 'Check price'; a.setAttribute('aria-label', 'Check price at ' + x.name); }
    else { a.className = 'go' + (x.deep ? '' : ' home'); a.href = x.url; a.textContent = 'Visit site'; a.setAttribute('aria-label', 'Visit ' + x.name); }
    const act = el('td', 'act'); act.appendChild(a); tr.appendChild(act);
    tb.appendChild(tr);
  });
  verdict(rows, n);
}
function verdict(rows, n) {
  const v = $('verdict');
  v.textContent = '';
  const block = (rows[0] || {}).block || 1;
  if (rows.length < 2 || n === block) return;
  const start = block > 1 ? 'first ' + block + ' years' : 'first year';
  const a = [...rows].sort((x, y) => firstOf(x) - firstOf(y))[0];
  const b = [...rows].sort((x, y) => total(x, n) - total(y, n))[0];
  const span = n + ' years';
  if (a.name === b.name) {
    v.textContent = a.name + ' is the cheapest of these for the ' + start + ' (' + usd(firstOf(a)) + ') and over ' + span + ' (' + usd(total(a, n)) + ').';
  } else {
    v.textContent = a.name + ' has the lowest price for the ' + start + ' at ' + usd(firstOf(a)) + ', but over ' + span + ' it comes to ' +
      usd(total(a, n)) + '. ' + b.name + ' costs ' + usd(total(b, n)) + ' for the same ' + span + ', which is ' + usd(total(a, n) - total(b, n)) + ' less.';
  }
}
function when(iso) {
  const d = new Date(iso);
  return isNaN(d) ? String(iso).slice(0, 10) : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}
function buildTldPicker() {
  const box = $('tlds');
  box.textContent = '';
  tldList().forEach((t, i) => {
    const l = el('label'); const r = el('input'); r.type = 'radio'; r.name = 'tld'; r.value = t; r.checked = i === 0;
    r.addEventListener('change', () => {
      const raw = clean($('domain').value); const dot = raw.indexOf('.');
      if (dot >= 0) $('domain').value = raw.slice(0, dot) + '.' + t;   // swap the typed extension
      queueCheck();
    });
    l.appendChild(r); l.appendChild(el('span', '', '.' + t)); box.appendChild(l);
  });
}
// Shows only the lengths that can be bought: 1, 2, 3, 5 or 10 years, or multiples of the
// block (2, 4, 6 or 10 for .ai). Remembers the last ordinary choice for switching back.
let termBlock = 1, lastPlain = '3';
function syncTerms(block) {
  if (block === termBlock) { if (block === 1) lastPlain = picked('years') || lastPlain; return; }
  const want = block > 1 ? { 1: '2', 2: '2', 3: '4', 5: '6', 10: '10' }[picked('years')] || '4' : lastPlain;
  if (termBlock === 1) lastPlain = picked('years') || lastPlain;
  termBlock = block;
  document.querySelectorAll('input[name="years"]').forEach(r => {
    const n = Number(r.value);
    const show = block > 1 ? n % block === 0 : [1, 2, 3, 5, 10].includes(n);
    r.parentElement.hidden = !show;
    r.checked = r.value === want;
  });
  document.querySelector('input[name="sort"][value="first"]').nextElementSibling.textContent = block > 1 ? 'First ' + block + ' years' : 'First year';
  $('f-flat').nextElementSibling.textContent = block > 1 ? 'Same price every time' : 'Same price every year';
}
// Keeps the extension picker in step with an extension typed in the box.
function syncTld(p) {
  if (!p.typedTld || !tldList().includes(p.tld)) return;
  document.querySelectorAll('input[name="tld"]').forEach(r => { r.checked = r.value === p.tld; });
}
async function start() {
  try {
    const res = await fetch('/prices.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    data = await res.json();
    // The price file names the newest version of the site. If this page is an older copy
    // from the browser's cache, load the new one once.
    if (data.build > BUILD) {
      let done = false;
      try { done = sessionStorage.getItem('dpc-build') === String(data.build); sessionStorage.setItem('dpc-build', String(data.build)); } catch (e) {}
      if (!done) { location.replace(location.pathname + '?b=' + data.build); return; }
    }
    buildTldPicker();
  } catch (e) {
    loadFailed = true;
    $('note').textContent = 'Prices could not be loaded. Reload the page to try again.';
  }
  $('domain').addEventListener('input', queueCheck);
  document.querySelectorAll('.sheet input[type="radio"], .sheet input[type="checkbox"]').forEach(i => i.addEventListener('change', draw));
  $('reset').addEventListener('click', () => {
    document.querySelectorAll('.filters input').forEach(i => { i.checked = false; });
    draw();
  });
  draw();
  queueCheck();
}
start();
