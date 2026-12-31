// Version of the site this file belongs to. Raise it together with BUILD in scripts/data.mjs.
const BUILD = 18;
// Price comparison table for the home page. Prices come from /prices.json,
// which a scheduled job rebuilds several times a day.
const $ = id => document.getElementById(id);
const usd = x => '$' + x.toFixed(2);
let data = { registrars: [] };
let loadFailed = false;

// Availability. Looks the name up in that extension's public registry service (RDAP).
// 404 means nobody has registered the name.
const rdapBase = tld => (data.rdap || {})[tld] || (tld === 'com' ? 'https://rdap.verisign.com/com/v1/' : '');
const seen = new Map();            // name -> { state, since, registrar, expires }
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
    taken: owning() ? n + ' is registered' + (avail.registrar ? ' at ' + shortName(avail.registrar) : '') + (avail.expires ? ', paid up to ' + when(avail.expires, 'UTC') : '') + '.' : '',
    error: 'Could not check whether ' + n + ' is taken. The registrar will tell you when you search there.',
  }[avail.state];
  p.textContent = text;
  p.className = 'avail ' + (avail.state === 'taken' && owning() ? 'free' : avail.state);
}
function setAvail(name, r) {
  avail = { name, ...(typeof r === 'string' ? { state: r } : r) };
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
// Looks one name up. Returns { state, since, registrar, expires }.
async function fetchState(name, signal) {
  const base = rdapBase(name.slice(name.indexOf('.') + 1));
  try {
    if (!base) throw new Error('no registry lookup');
    const res = await fetch(base + 'domain/' + encodeURIComponent(name), { signal, headers: { Accept: 'application/rdap+json' } });
    if (res.status === 404) return { state: 'free' };
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const out = { state: 'taken' };
    try {
      const j = await res.json();
      const when = a => { const e = (j.events || []).find(e => e.eventAction === a); const d = e && new Date(e.eventDate); return d && !isNaN(d) ? d : null; };
      const reg = when('registration'), exp = when('expiration');
      if (reg && reg.getFullYear() > 1980) out.since = String(reg.getFullYear());
      if (exp) out.expires = exp.toISOString();
      const who = (j.entities || []).find(e => (e.roles || []).includes('registrar'));
      const fn = who && who.vcardArray && (who.vcardArray[1] || []).find(v => v[0] === 'fn');
      if (fn && typeof fn[3] === 'string') out.registrar = fn[3].trim();
    } catch (e) {}
    return out;
  } catch (e) {
    if (signal.aborted) throw e;
    // No registry lookup for this extension (.co, .me), or it failed: ask public DNS
    // whether the name exists in the extension's zone.
    return { state: await dnsState(name, signal) };
  }
}
async function lookup(name) {
  if (seen.has(name)) { setAvail(name, seen.get(name)); return; }
  if (ctrl) ctrl.abort();
  ctrl = new AbortController();
  const mine = ctrl;
  const kill = setTimeout(() => mine.abort(), 8000);
  try {
    const r = await fetchState(name, mine.signal);
    seen.set(name, r);
    if (mine === ctrl) setAvail(name, r);
  } catch (e) {
    if (mine === ctrl) setAvail(name, { state: 'error' });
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
    return { name: r.name, block, first: r.first, renew: r.renew, note: r.note || '', promo: r.promo, prepaid: r.prepaid, live: r.live, transfer: r.transfer, move: m.move,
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
// "Buy a new name" or "move a name I own".
const owning = () => picked('mode') === 'own';
// Company names as registries write them, matched to the registrars listed here.
const KNOWN = [[/godaddy/i, 'GoDaddy'], [/namecheap/i, 'Namecheap'], [/spaceship/i, 'Spaceship'], [/dynadot/i, 'Dynadot'], [/porkbun/i, 'Porkbun'],
  [/^name\.com/i, 'Name.com'], [/namesilo/i, 'NameSilo'], [/hostinger/i, 'Hostinger'], [/dreamhost/i, 'DreamHost'], [/ionos|1&1/i, 'IONOS'],
  [/fastdomain|bluehost/i, 'Bluehost'], [/gandi/i, 'Gandi'], [/netim/i, 'Netim'], [/regery/i, 'Regery']];
const listed = raw => { const k = KNOWN.find(([re]) => re.test(raw || '')); return k ? k[1] : ''; };
const shortName = raw => listed(raw) || raw.replace(/,?\s*(inc|llc|ltd|limited|corp|gmbh|co|s\.?a\.?s?)\.?$/i, '').trim();
const isHere = x => owning() && avail.state === 'taken' && listed(avail.registrar) === x.name;
const flat = x => Math.abs(x.first - x.renew) < 0.005;
// First-year price shown: the price anyone gets, or the promo price when promos are switched on.
// For a name already owned: the transfer price, or the renewal price where it is now.
const firstOf = x => owning() ? (isHere(x) ? x.renew : x.transfer) : (promos() && x.promo) ? x.promo.price : x.first;
// Cheapest way to hold the name for n years: pay as you go (first term, then renewals),
// or the registrar's own up-front price for that many years when it has one.
function cost(x, n) {
  const yearly = firstOf(x) + (n / (x.block || 1) - 1) * x.renew;
  const pre = !owning() && x.prepaid && x.prepaid[String(n)];
  return (pre && pre < yearly - 0.005) ? { amount: pre, prepaid: true } : { amount: yearly, prepaid: false };
}
const total = (x, n) => cost(x, n).amount;

function matches(x) {
  if (!owning() && $('f-flat').checked && !flat(x)) return false;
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
  // Moving a name you own already lists the transfer price first, so its own column and sort go.
  const byMove = document.querySelector('input[name="sort"][value="move"]');
  byMove.parentElement.hidden = $('th-move').hidden = owning();
  if (owning() && byMove.checked) document.querySelector('input[name="sort"][value="first"]').checked = true;
  const n = years(), key = picked('sort') || 'total';
  const val = x => key === 'first' ? firstOf(x) : key === 'renew' ? x.renew : key === 'move' ? x.transfer || 1e9 : total(x, n);
  // Prices are shown only when there is something to buy: no name typed yet, a name that
  // is free, or a name we could not check. A taken or invalid name hides the table.
  const mine = avail.name === d;
  const own = owning();
  const stop = own ? 'free' : 'taken';
  const hide = Boolean(d) && mine && (avail.state === stop || avail.state === 'invalid' || avail.state === 'checking' || avail.state === 'other');
  $('results').hidden = hide;
  $('blocked').hidden = !(mine && d && (avail.state === stop || avail.state === 'invalid' || avail.state === 'other'));
  $('own-it').hidden = own || avail.state !== 'taken';
  $('f-promo').parentElement.hidden = $('f-flat').parentElement.hidden = own;
  if (!$('blocked').hidden) {
    const list = tldList().map(t => '.' + t).join(', ');
    $('blocked').classList.toggle('calm', avail.state === 'free');
    $('blocked-title').textContent = avail.state === 'free' ? d + ' is not registered, so there is nothing to move.' : avail.state === 'taken'
      ? d + ' is already registered' + (avail.since ? ' (since ' + avail.since + ').' : '.')
      : avail.state === 'other' ? 'We do not have .' + p.tld + ' prices yet.' : 'That is not a valid domain name.';
    $('blocked-text').textContent = avail.state === 'free' ? 'Switch to "Buy a new name" to see what it costs to register.' : avail.state === 'taken'
      ? 'If someone else owns it, try a different name or another extension. If it is yours, you can see what moving it would save.'
      : avail.state === 'other' ? 'Prices are available for ' + list + '. Pick one of those to compare.'
      : 'Use letters, numbers and hyphens only, with no spaces.';
  }
  $('th-total').textContent = n === 1 ? '1-year total' : n + '-year total';
  $('th-first').textContent = own ? (block > 1 ? 'Move, +' + block + ' years' : 'Move, +1 year') : block > 1 ? 'First ' + block + ' years' : 'First year';
  document.querySelector('input[name="sort"][value="first"]').nextElementSibling.textContent = own ? 'Moving price' : block > 1 ? 'First ' + block + ' years' : 'First year';
  $('th-renew').textContent = block > 1 ? 'Each ' + block + ' years after' : 'Each year after';
  ['first', 'renew', 'move', 'total'].forEach(k => $('th-' + k).classList.toggle('on', k === key));
  const every = rowsFor(known ? p.tld : 'com');
  const all = own ? every.filter(x => x.transfer || isHere(x)) : every;
  const rows = all.filter(matches).sort((a, b) => val(a) - val(b));
  const filtered = rows.length !== all.length;
  const ext = '.' + (known ? p.tld : 'com');
  const kind = own ? ' registrars that state a price for moving a ' + ext + ' name.' : ' registrars with a ' + ext + ' price.';
  $('count').textContent = all.length
    ? (filtered ? 'Showing ' + rows.length + ' of ' + all.length + kind : 'Showing all ' + rows.length + kind)
    : '';
  if (all.length) {
    const live = all.filter(r => r.live).length;
    const fees = all.some(r => r.fee) ? ' ICANN\'s $0.20 yearly fee is included for every registrar, even those that only add it at checkout.' : '';
    $('fine').textContent = own ? 'Moving a name adds ' + (block > 1 ? block + ' years' : 'one year') + ' to the time you have already paid for, so you do not lose any. Totals use the moving price, then renewals. A name cannot be moved within 60 days of being registered or last moved. ' + ext + ' prices in US dollars, last checked ' + when(data.updated) + '.' + fees : 'Standard ' + ext + ' prices in US dollars, last checked ' + when(data.updated) + '. ' + live + ' of ' + all.length +
      ' update automatically and the rest are read by hand from each registrar\'s own site. ' + (block > 1 ? 'The registry sells ' + ext + ' names ' + block + ' years at a time, so every price here is for ' + block + ' years. Totals use the first price for the first ' + block + ' years' : 'Totals use the first-year price for year one') + ' and the renewal price after that, or the registrar\'s own multi-year price when that is lower. Transfer in is what it costs to move a name you already own to that registrar, and it adds ' + (block > 1 ? block + ' years' : 'a year') + '. Promo prices are left out unless you switch them on. Confirm the price at checkout.' + fees +
      (data.ratingsChecked ? ' Trustpilot scores were read on ' + when(data.ratingsChecked + 'T12:00:00Z') + '.' : '');
  }
  $('reset').hidden = !filtered;
  if ($('aff')) $('aff').hidden = !all.some(r => r.affiliate);
  const tb = $('rows');
  tb.textContent = '';
  if (!rows.length && all.length) {
    const tr = el('tr', 'empty'); const td = el('td', '', 'No registrar matches all of these filters. Clear one to see prices again.');
    td.colSpan = 7; tr.appendChild(td); tb.appendChild(tr);
  }
  rows.forEach((x, i) => {
    const tr = el('tr', i === 0 ? 'best' : '');
    tr.appendChild(el('td', 'rank', String(i + 1)));
    const who = el('td', 'who');
    who.appendChild(el('b', '', x.name));
    if (i === 0 && rows.length > 1) who.appendChild(el('span', 'tag', key === 'first' ? (block > 1 ? 'Lowest first ' + block + ' years' : 'Lowest first year') : key === 'renew' ? 'Lowest renewal' : key === 'move' ? 'Lowest transfer' : 'Lowest total'));
    if (isHere(x)) who.appendChild(el('span', 'tag here', 'Where it is now'));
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
    const here = isHere(x);
    if (own) { if (here) first.appendChild(el('span', 'sub', 'renewing, not moving')); }
    else if (x.promo) {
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
    const later = price(tr, x.renew, key === 'renew');
    const jump = x.renew / firstOf(x) - 1;
    if (!own && jump >= 0.25) later.appendChild(el('span', 'sub up', 'up ' + Math.round(jump * 100) + '%'));
    if (!own) {
      if (x.transfer) price(tr, x.transfer, key === 'move');
      else tr.appendChild(el('td', 'num' + (key === 'move' ? ' on' : ''))).appendChild(el('span', 'sub', 'Not listed'));
    }
    const c = cost(x, n);
    const tot = price(tr, c.amount, key === 'total');
    if (c.prepaid) tot.appendChild(el('span', 'sub', 'paid up front'));
    const a = el('a');
    a.target = '_blank'; a.rel = 'noopener sponsored';
    if (own) { const u = here ? x.url.replace(/\?.*$/, '') : x.move || (x.deep ? new URL(x.url).origin : x.url); a.className = 'go' + (here ? ' home' : ''); a.href = u; a.textContent = here ? 'Visit site' : 'Move here'; a.setAttribute('aria-label', a.textContent + ': ' + x.name); }
    else if (x.affiliate) { a.className = 'go'; a.href = x.affiliate.replace('{domain}', encodeURIComponent(d)); a.textContent = 'Check price'; a.setAttribute('aria-label', 'Check price at ' + x.name); }
    else if (x.deep && d) { a.className = 'go'; a.href = x.url + encodeURIComponent(d); a.textContent = 'Check price'; a.setAttribute('aria-label', 'Check price at ' + x.name); }
    else { a.className = 'go' + (x.deep ? '' : ' home'); a.href = x.url; a.textContent = 'Visit site'; a.setAttribute('aria-label', 'Visit ' + x.name); }
    const act = el('td', 'act'); act.appendChild(a); tr.appendChild(act);
    tb.appendChild(tr);
  });
  verdict(rows, n);
  $('share').hidden = !d || hide;
  drawEvery();
}
function verdict(rows, n) {
  const v = $('verdict');
  // For a name already owned the saving is the answer, so it goes above the table.
  if (owning()) $('results').prepend(v); else $('fine').after(v);
  v.textContent = '';
  const block = (rows[0] || {}).block || 1;
  const span0 = n === 1 ? '1 year' : n + ' years';
  if (owning()) {
    const away = rows.filter(x => !isHere(x)).sort((x, y) => total(x, n) - total(y, n))[0];
    const stay = rowsFor(parse().tld).find(isHere);
    if (!away || avail.state !== 'taken') return;
    if (stay) {
      const save = total(stay, n) - total(away, n);
      v.textContent = save > 0.5
        ? 'Staying at ' + stay.name + ' costs ' + usd(total(stay, n)) + ' for the next ' + span0 + '. Moving to ' + away.name + ' costs ' + usd(total(away, n)) + ', which saves you ' + usd(save) + '.'
        : 'You are already in a good place. Staying at ' + stay.name + ' costs ' + usd(total(stay, n)) + ' for the next ' + span0 + ', and moving would not save you anything worth the trouble.';
    } else {
      v.textContent = (avail.registrar ? 'This name is at ' + shortName(avail.registrar) + ', which we do not list. ' : '') + 'Moving to ' + away.name + ' costs ' + usd(total(away, n)) + ' for the next ' + span0 + '. Compare that with your next ' + (n === 1 ? 'renewal bill.' : n + ' renewal bills.');
    }
    return;
  }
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
// The same name in every extension: is it free, and what is the lowest total?
let everyLabel = '';
const everyCtrl = { run: 0 };
function drawEvery() {
  const p = parse(), box = $('every');
  const ok = p.label && valid(p.label) && !owning();
  $('every-wrap').hidden = !ok;
  if (!ok) return;
  if (everyLabel !== p.label) { everyLabel = ''; everyCtrl.run++; box.textContent = ''; $('every-go').hidden = false; $('every-go').textContent = 'Check ' + p.label + ' in all ' + tldList().length + ' extensions'; return; }
  box.textContent = '';
  tldList().forEach(t => {
    const name = p.label + '.' + t, r = seen.get(name), block = blockOf(t);
    const n = Math.ceil(years() / block) * block;
    const best = rowsFor(t).sort((x, y) => total(x, n) - total(y, n))[0];
    const b = el('button', 'ex ' + (r ? r.state : 'wait') + (t === p.tld ? ' on' : ''));
    b.type = 'button';
    b.appendChild(el('b', '', '.' + t));
    b.appendChild(el('span', 'st', !r ? 'Checking' : r.state === 'free' ? 'Free' : r.state === 'taken' ? 'Taken' : 'Could not check'));
    if (r && r.state === 'free' && best) b.appendChild(el('span', 'from', usd(total(best, n)) + ' for ' + (n === 1 ? '1 year' : n + ' years') + ', ' + best.name));
    b.addEventListener('click', () => { $('domain').value = name; queueCheck(); $('domain').scrollIntoView({ block: 'center' }); });
    box.appendChild(b);
  });
}
async function checkEvery() {
  const p = parse(), run = ++everyCtrl.run;
  everyLabel = p.label;
  $('every-go').hidden = true;
  drawEvery();
  const todo = tldList().map(t => p.label + '.' + t).filter(n => !seen.has(n));
  const work = async () => {
    while (todo.length && run === everyCtrl.run) {
      const name = todo.shift(), c = new AbortController(), kill = setTimeout(() => c.abort(), 8000);
      try { seen.set(name, await fetchState(name, c.signal)); }
      catch (e) { if (run === everyCtrl.run) failed.add(name); }
      finally { clearTimeout(kill); }
      if (run === everyCtrl.run) drawEvery();
    }
  };
  const failed = new Set();
  await Promise.all([work(), work(), work()]);
  if (run !== everyCtrl.run) return;
  failed.forEach(n => seen.set(n, { state: 'error' }));
  drawEvery();
  failed.forEach(n => seen.delete(n));
}
// A link that reopens the same comparison. The name sits after the #, which browsers
// do not send to the website.
function shareLink() {
  return location.origin + '/#d=' + encodeURIComponent(parse().name) + '&y=' + years() + (owning() ? '&m=own' : '');
}
function readLink() {
  const h = new URLSearchParams(location.hash.slice(1));
  const d = clean(h.get('d') || '').slice(0, 80);
  if (!d) return;
  $('domain').value = d;
  const y = document.querySelector('input[name="years"][value="' + (Number(h.get('y')) || 3) + '"]');
  const block = blockOf(parse().tld);
  if (h.get('m') === 'own') document.querySelector('input[name="mode"][value="own"]').checked = true;
  if (block > 1) syncTerms(block);
  if (y && !y.parentElement.hidden) y.checked = true;
}
function when(iso, zone) {
  const d = new Date(iso);
  return isNaN(d) ? String(iso).slice(0, 10) : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: zone });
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
  document.querySelectorAll('input[name="mode"]').forEach(i => i.addEventListener('change', showAvail));
  $('own-it').addEventListener('click', () => { document.querySelector('input[name="mode"][value="own"]').checked = true; showAvail(); draw(); });
  $('every-go').addEventListener('click', checkEvery);
  $('share').addEventListener('click', () => {
    navigator.clipboard.writeText(shareLink()).then(() => {
      $('share').textContent = 'Link copied'; setTimeout(() => { $('share').textContent = 'Copy link to this result'; }, 1500);
    }).catch(() => {});
  });
  readLink();
  draw();
  queueCheck();
}
start();
