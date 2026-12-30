// Price comparison table for the home page. Prices come from /prices.json,
// which a scheduled job rebuilds every six hours.
const $ = id => document.getElementById(id);
const usd = x => '$' + x.toFixed(2);
let data = { registrars: [] };

function clean(v) {
  return v.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
}
function cell(tr, text, cls) {
  const td = document.createElement('td');
  if (cls) td.className = cls;
  if (text != null) td.textContent = text;
  tr.appendChild(td);
  return td;
}
function draw() {
  let d = clean($('domain').value), note = '';
  if (!d) note = 'Type a domain name above.';
  else if (!d.includes('.')) d += '.com';
  else if (!d.endsWith('.com')) note = 'These are .com prices. Other extensions cost different amounts.';
  $('note').textContent = note;
  const key = $('sort').value;
  const val = x => key === 'first' ? x.first : key === 'renew' ? x.renew : x.first + 2 * x.renew;
  const tb = $('rows');
  tb.textContent = '';
  [...data.registrars].sort((a, b) => val(a) - val(b)).forEach((x, i) => {
    const tr = document.createElement('tr');
    if (i === 0) tr.className = 'best';
    cell(tr, x.name);
    const first = cell(tr, usd(x.first), 'num');
    if (x.code) {
      const b = document.createElement('button');
      b.className = 'code'; b.textContent = x.code; b.title = 'Copy promo code';
      b.addEventListener('click', () => {
        navigator.clipboard.writeText(x.code).then(() => {
          b.textContent = 'Copied'; setTimeout(() => { b.textContent = x.code; }, 1200);
        }).catch(() => {});
      });
      const w = document.createElement('span'); w.className = 'sub'; w.appendChild(b); first.appendChild(w);
    } else if (x.note) {
      const s = document.createElement('span'); s.className = 'sub'; s.textContent = x.note; first.appendChild(s);
    }
    cell(tr, usd(x.renew), 'num');
    cell(tr, usd(x.first + 2 * x.renew), 'num');
    const a = document.createElement('a');
    a.target = '_blank'; a.rel = 'noopener sponsored';
    if (x.affiliate) { a.className = 'go'; a.href = x.affiliate.replace('{domain}', encodeURIComponent(d)); a.textContent = 'Check ' + x.name; }
    else if (x.deep && d) { a.className = 'go'; a.href = x.url + encodeURIComponent(d); a.textContent = 'Check ' + x.name; }
    else { a.className = 'go home'; a.href = x.url; a.textContent = 'Open ' + x.name; }
    cell(tr).appendChild(a);
    tb.appendChild(tr);
  });
}
async function start() {
  try {
    const res = await fetch('prices.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    data = await res.json();
    const n = data.registrars.filter(r => r.live).length;
    $('fine').textContent = 'Standard .com prices, checked ' + String(data.updated).slice(0, 10) + '. ' + n + ' of ' +
      data.registrars.length + ' registrars update automatically; the rest are checked by hand. Confirm the price at checkout. This table does not check whether a name is available.';
  } catch (e) {
    $('note').textContent = 'Prices could not be loaded. Please try again in a moment.';
  }
  $('domain').addEventListener('input', draw);
  $('sort').addEventListener('change', draw);
  draw();
}
start();
