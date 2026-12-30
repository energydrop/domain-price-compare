// Price comparison table for the home page. Prices come from /prices.json,
// which a scheduled job rebuilds every six hours.
const $ = id => document.getElementById(id);
const usd = x => '$' + x.toFixed(2);
let data = { registrars: [] };
let loadFailed = false;

// Availability. Looks a .com name up in the registry's public RDAP service
// (run by Verisign). 404 means nobody has registered the name.
const RDAP = 'https://rdap.verisign.com/com/v1/domain/';
const seen = new Map();            // name -> { state, since }
let avail = { name: '', state: 'idle' };
let timer = 0, ctrl = null;

function valid(name) {
  const label = name.slice(0, -4);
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
async function lookup(name) {
  if (seen.has(name)) { const c = seen.get(name); setAvail(name, c.state, c.since); return; }
  if (ctrl) ctrl.abort();
  ctrl = new AbortController();
  const mine = ctrl;
  const kill = setTimeout(() => mine.abort(), 8000);
  try {
    const res = await fetch(RDAP + encodeURIComponent(name), { signal: mine.signal, headers: { Accept: 'application/rdap+json' } });
    let state, since;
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
    seen.set(name, { state, since });
    if (mine === ctrl) setAvail(name, state, since);
  } catch (e) {
    if (mine === ctrl) setAvail(name, 'error');
  } finally { clearTimeout(kill); }
}
function queueCheck() {
  clearTimeout(timer);
  if (ctrl) { ctrl.abort(); ctrl = null; }
  let d = clean($('domain').value);
  if (!d) return setAvail('', 'idle');
  if (!d.includes('.')) d += '.com';
  if (!d.endsWith('.com')) return setAvail(d, 'other');
  if (!valid(d)) return setAvail(d, 'invalid');
  if (seen.has(d)) return lookup(d);
  setAvail(d, 'checking');
  timer = setTimeout(() => lookup(d), 500);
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
// Cheapest way to hold the name for n years: pay yearly (first year, then renewals),
// or the registrar's own up-front price for that many years when it has one.
function cost(x, n) {
  const yearly = firstOf(x) + (n - 1) * x.renew;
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
  let d = clean($('domain').value), note = '';
  if (d && !d.includes('.')) d += '.com';
  else if (d && !d.endsWith('.com')) note = 'These are .com prices. Other extensions cost different amounts.';
  if (!loadFailed) $('note').textContent = note;
  const n = years(), key = picked('sort') || 'total';
  const val = x => key === 'first' ? firstOf(x) : key === 'renew' ? x.renew : total(x, n);
  // Prices are shown only when there is something to buy: no name typed yet, a name that
  // is free, or a name we could not check. A taken or invalid name hides the table.
  const mine = avail.name === d;
  const hide = Boolean(d) && mine && (avail.state === 'taken' || avail.state === 'invalid' || avail.state === 'checking');
  $('results').hidden = hide;
  $('blocked').hidden = !(mine && d && (avail.state === 'taken' || avail.state === 'invalid'));
  if (!$('blocked').hidden) {
    $('blocked-title').textContent = avail.state === 'taken'
      ? d + ' is already registered' + (avail.since ? ' (since ' + avail.since + ').' : '.')
      : 'That is not a valid domain name.';
    $('blocked-text').textContent = avail.state === 'taken'
      ? 'Someone else owns this name, so there is no price to compare. Type a different name to see what each registrar charges.'
      : 'Use letters, numbers and hyphens only, with no spaces.';
  }
  $('th-total').textContent = n === 1 ? '1-year total' : n + '-year total';
  ['first', 'renew', 'total'].forEach(k => $('th-' + k).classList.toggle('on', k === key));
  const rows = data.registrars.filter(matches).sort((a, b) => val(a) - val(b));
  const filtered = rows.length !== data.registrars.length;
  $('count').textContent = data.registrars.length
    ? (filtered ? 'Showing ' + rows.length + ' of ' + data.registrars.length + ' registrars.' : 'Showing all ' + rows.length + ' registrars.')
    : '';
  $('reset').hidden = !filtered;
  const tb = $('rows');
  tb.textContent = '';
  if (!rows.length && data.registrars.length) {
    const tr = el('tr', 'empty'); const td = el('td', '', 'No registrar matches all of these filters. Clear one to see prices again.');
    td.colSpan = 6; tr.appendChild(td); tb.appendChild(tr);
  }
  rows.forEach((x, i) => {
    const tr = el('tr', i === 0 ? 'best' : '');
    tr.appendChild(el('td', 'rank', String(i + 1)));
    const who = el('td', 'who');
    who.appendChild(el('b', '', x.name));
    if (i === 0 && rows.length > 1) who.appendChild(el('span', 'tag', key === 'first' ? 'Lowest first year' : key === 'renew' ? 'Lowest renewal' : 'Lowest total'));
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
  if (rows.length < 2 || n === 1) return;
  const a = [...rows].sort((x, y) => firstOf(x) - firstOf(y))[0];
  const b = [...rows].sort((x, y) => total(x, n) - total(y, n))[0];
  const span = n + ' years';
  if (a.name === b.name) {
    v.textContent = a.name + ' is the cheapest of these for the first year (' + usd(firstOf(a)) + ') and over ' + span + ' (' + usd(total(a, n)) + ').';
  } else {
    v.textContent = a.name + ' has the lowest first-year price at ' + usd(firstOf(a)) + ', but over ' + span + ' it comes to ' +
      usd(total(a, n)) + '. ' + b.name + ' costs ' + usd(total(b, n)) + ' for the same ' + span + ', which is ' + usd(total(a, n) - total(b, n)) + ' less.';
  }
}
function when(iso) {
  const d = new Date(iso);
  return isNaN(d) ? String(iso).slice(0, 10) : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}
async function start() {
  try {
    const res = await fetch('/prices.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    data = await res.json();
    const live = data.registrars.filter(r => r.live).length;
    $('fine').textContent = 'Standard .com prices in US dollars, last checked ' + when(data.updated) + '. ' + live + ' of ' +
      data.registrars.length + ' registrars update automatically and the rest are checked by hand. Totals use the first-year price for year one and the renewal price after that, or the registrar\'s own multi-year price when that is lower. Promo prices are left out unless you switch them on. Confirm the price at checkout.' +
      (data.ratingsChecked ? ' Trustpilot scores were read from each registrar\'s Trustpilot page on ' + when(data.ratingsChecked + 'T12:00:00Z') + '.' : '');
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
