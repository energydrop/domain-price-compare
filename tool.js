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
    invalid: 'That is not a valid domain name. Use letters, numbers and hyphens only.',
    other: '',
    checking: 'Checking whether ' + n + ' is taken\u2026',
    free: n + ' is not registered. It looks available.',
    taken: n + ' is already registered' + (avail.since ? ' (since ' + avail.since + ')' : '') + '. Try a different name.',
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
// The first year is charged at the first-year price and every later year at the renewal price.
const total = (x, n) => x.first + (n - 1) * x.renew;
const needsOffer = x => Boolean(x.code || x.offer);
const flat = x => Math.abs(x.first - x.renew) < 0.005;

function matches(x) {
  if ($('f-plain').checked && needsOffer(x)) return false;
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
  const val = x => key === 'first' ? x.first : key === 'renew' ? x.renew : total(x, n);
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
    if (x.trustpilot) {
      const label = x.trustpilot.toFixed(1) + ' on Trustpilot' + (x.reviews ? ', ' + x.reviews + ' reviews' : '');
      const sub = el('span', 'sub');
      if (x.tp) { const l = el('a', '', label); l.href = x.tp; l.target = '_blank'; l.rel = 'noopener nofollow'; sub.appendChild(l); }
      else sub.textContent = label;
      who.appendChild(sub);
    }
    tr.appendChild(who);
    const first = price(tr, x.first, key === 'first');
    if (x.code) {
      const w = el('span', 'sub', 'with code ');
      const b = el('button', 'code', x.code);
      b.type = 'button'; b.title = 'Copy promo code';
      b.addEventListener('click', () => {
        navigator.clipboard.writeText(x.code).then(() => {
          b.textContent = 'Copied'; setTimeout(() => { b.textContent = x.code; }, 1200);
        }).catch(() => {});
      });
      w.appendChild(b); first.appendChild(w);
    } else if (x.note) first.appendChild(el('span', 'sub', x.note));
    price(tr, x.renew, key === 'renew');
    price(tr, total(x, n), key === 'total');
    const blocked = avail.name === d && (avail.state === 'taken' || avail.state === 'invalid');
    const a = el(blocked ? 'span' : 'a');
    a.target = '_blank'; a.rel = 'noopener sponsored';
    if (blocked) { a.className = 'go off'; a.textContent = avail.state === 'taken' ? 'Name is taken' : 'Not valid'; }
    else if (x.affiliate) { a.className = 'go'; a.href = x.affiliate.replace('{domain}', encodeURIComponent(d)); a.textContent = 'Check at ' + x.name; }
    else if (x.deep && d) { a.className = 'go'; a.href = x.url + encodeURIComponent(d); a.textContent = 'Check at ' + x.name; }
    else { a.className = 'go' + (x.deep ? '' : ' home'); a.href = x.url; a.textContent = 'Visit ' + x.name; }
    const act = el('td', 'act'); act.appendChild(a); tr.appendChild(act);
    tb.appendChild(tr);
  });
  verdict(rows, n);
}
function verdict(rows, n) {
  const v = $('verdict');
  v.textContent = '';
  if (rows.length < 2 || n === 1) return;
  const a = [...rows].sort((x, y) => x.first - y.first)[0];
  const b = [...rows].sort((x, y) => total(x, n) - total(y, n))[0];
  const span = n + ' years';
  if (a.name === b.name) {
    v.textContent = a.name + ' is the cheapest of these for the first year (' + usd(a.first) + ') and over ' + span + ' (' + usd(total(a, n)) + ').';
  } else {
    v.textContent = a.name + ' has the lowest first-year price at ' + usd(a.first) + ', but over ' + span + ' it comes to ' +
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
      data.registrars.length + ' registrars update automatically and the rest are checked by hand. Totals assume the first-year price for year one and the renewal price for each year after. Confirm the price at checkout.' +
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
