// Price comparison table for the home page. Prices come from /prices.json,
// which a scheduled job rebuilds every six hours.
const $ = id => document.getElementById(id);
const usd = x => '$' + x.toFixed(2);
let data = { registrars: [] };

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
  $('note').textContent = note;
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
    if (x.trustpilot) who.appendChild(el('span', 'sub', x.trustpilot.toFixed(1) + ' on Trustpilot' + (x.reviews ? ', ' + x.reviews + ' reviews' : '')));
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
    const a = el('a');
    a.target = '_blank'; a.rel = 'noopener sponsored';
    if (x.affiliate) { a.className = 'go'; a.href = x.affiliate.replace('{domain}', encodeURIComponent(d)); a.textContent = 'Check at ' + x.name; }
    else if (x.deep && d) { a.className = 'go'; a.href = x.url + encodeURIComponent(d); a.textContent = 'Check at ' + x.name; }
    else { a.className = 'go home'; a.href = x.url; a.textContent = 'Visit ' + x.name; }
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
      data.registrars.length + ' registrars update automatically and the rest are checked by hand. Totals assume the first-year price for year one and the renewal price for each year after. Confirm the price at checkout. This table does not check whether a name is available.';
  } catch (e) {
    $('note').textContent = 'Prices could not be loaded. Reload the page to try again.';
  }
  $('domain').addEventListener('input', draw);
  document.querySelectorAll('.sheet input[type="radio"], .sheet input[type="checkbox"]').forEach(i => i.addEventListener('change', draw));
  $('reset').addEventListener('click', () => {
    document.querySelectorAll('.filters input').forEach(i => { i.checked = false; });
    draw();
  });
  draw();
}
start();
