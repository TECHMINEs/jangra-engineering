import { $, $$, T, esc, store, lang, sound, toast, root } from './site.js';
import { qrSvg } from './qr.js';
import { hang } from './hang.js';
// Years between refills, years between pressure tests, and years of life. From IS 2190.
const RULE = { ps: [5, 5, 10, 'ABC or dry powder, with a gauge'], pc: [3, 5, 10, 'Dry powder, with a gas cartridge'], w: [3, 3, 10, 'Water'], f: [3, 3, 10, 'Foam'], co2: [5, 5, 15, 'CO₂'] };
const form = $('.due-f'), now = new Date(), Y = now.getFullYear(), day = 864e5, fmt = d => d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'short', year: 'numeric' });
const months = Array.from({ length: 12 }, (_, i) => new Date(2024, i, 1).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long' })), opt = (v, t, s) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`;
for (const k of ['mm', 'rm']) form[k].innerHTML = months.map((m, i) => opt(i, m, i === (k === 'mm' ? 2 : now.getMonth()))).join('');
form.my.innerHTML = Array.from({ length: 21 }, (_, i) => opt(Y - i, Y - i, i === 3)).join(''); form.ry.innerHTML = opt('', T('Never')) + Array.from({ length: 21 }, (_, i) => opt(Y - i, Y - i)).join('');
const add = (d, y) => new Date(d.getFullYear() + y, d.getMonth(), 1);
export function work(e) {
  const [r, p, l] = RULE[e.t], made = new Date(e.my, e.mm, 1), last = e.ry ? new Date(Math.max(made, new Date(e.ry, e.rm, 1))) : made; let s = add(last, 1), t = add(made, p); while (s < now - 45 * day) s = add(s, 1); while (t < last) t = add(t, p); const refill = add(last, r), end = add(made, l);
  const look = new Date(Math.min(s, +now + 90 * day)), late = refill < now || end < now || t < now, soon = !late && Math.min(refill, end, t) - now < 120 * day; return { made, last, look, service: s, refill, test: t, end, late, soon, age: (now - made) / (end - made) };
}
const read = () => ({ t: form.t.value, mm: +form.mm.value, my: +form.my.value, rm: +form.rm.value, ry: +form.ry.value || 0, n: form.n.value.trim() });
const status = w => w.end < now ? T('Too old. Replace it') : w.refill < now ? T('Refill it now') : w.test < now ? T('Pressure test overdue') : w.soon ? T('Due soon. Book it') : T('Good for now');
/* The tag */
const tag = $('.tag'), flip = to => { const back = to ?? !tag.classList.contains('back'); tag.classList.toggle('back', back); $('.turn').textContent = T(back ? 'Turn it back' : 'Turn it over'); sound.click(520, .05, .08); };
const cord = hang({ host: $('.tag-w'), tag, cord: $('.cord path'), flip });
/* Everything a tag needs travels in its own web address, so scanning it works on any phone and nothing is stored anywhere. */
const link = e => `${location.origin}${location.pathname}#x=${e.t}.${e.my}-${e.mm + 1}.${e.ry ? `${e.ry}-${e.rm + 1}` : 0}.${encodeURIComponent(e.n)}`;
function scanned() {
  const from = new URLSearchParams(location.search).get('t'); if (RULE[from]) form.t.value = from;
  const x = /^#x=(\w+)\.(\d{4})-(\d{1,2})\.(?:(\d{4})-(\d{1,2})|0)\.(.*)$/.exec(location.hash); if (!x || !RULE[x[1]]) return; const y = (sel, v) => { if (![...sel.options].some(o => o.value === v)) sel.insertAdjacentHTML('beforeend', opt(+v, +v)); sel.value = v; };
  form.t.value = x[1]; y(form.my, x[2]); form.mm.value = Math.min(11, x[3] - 1); if (x[4]) { y(form.ry, x[4]); form.rm.value = Math.min(11, x[5] - 1); } else form.ry.value = ''; try { form.n.value = decodeURIComponent(x[6]).slice(0, 40); } catch { form.n.value = ''; }
  $('.due').classList.add('scanned'); $('.from-tag').hidden = false; scrollTo(0, 0); draw();
}
const letters = Array.from({ length: 12 }, (_, i) => new Date(2024, i, 1).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'narrow' }));
function draw() {
  const e = read(), w = work(e), row = (k, d) => `<div${d < now ? ' class="past"' : ''}><dt>${esc(T(k))}</dt><dd>${fmt(d)}</dd></div>`; form.rm.disabled = !e.ry;
  // What comes first is what the tag shouts: the next thing to do, with its month punched out, as on a paper one.
  const next = w.end < now ? ['Retire it', w.end] : w.refill < now ? ['Next refill', w.refill] : w.test < now ? ['Next pressure test', w.test] : [['Next service', w.service], ['Next refill', w.refill], ['Next pressure test', w.test], ['Retire it', w.end]].sort((a, b) => a[1] - b[1])[0];
  const head = `<header><span class="eyelet"></span><img src="${root}assets/images/brand/jangra-oval-black.svg" alt="Jangra" width="104" height="42" draggable="false"><b>${esc(T('Service tag'))}</b></header>`;
  $('.tag-f').innerHTML = `${head}<div class="tag-n"><h2>${esc(e.n || T('Fire extinguisher'))}</h2><p>${esc(T(RULE[e.t][3]))}</p></div><p class="st ${w.late ? 'late' : w.soon ? 'soon' : ''}">${esc(status(w))}</p>
    <div class="tag-x"><span>${esc(T(next[0]))}</span><b>${next[1].toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long', year: 'numeric' })}</b><ol class="punch" aria-hidden="true">${letters.map((m, i) => `<li${i === next[1].getMonth() ? ' class="on"' : ''}>${m}</li>`).join('')}</ol></div>
    <dl>${[['Next service', w.service], ['Next refill', w.refill], ['Next pressure test', w.test], ['Retire it', w.end]].filter(r => r[0] !== next[0]).map(r => row(...r)).join('')}</dl><div class="life"><i style="width:${Math.min(100, Math.max(2, w.age * 100))}%"></i></div><p class="life-t"><span>${fmt(w.made)}</span><span>${fmt(w.end)}</span></p>`;
  $('.tag-k').innerHTML = `${head}${qrSvg(link(e), esc(T('Code for this tag')))}<p>${esc(T('Scan to see when it is due'))}</p><h2>${esc(e.n || T('Fire extinguisher'))}</h2>`;
}
form.addEventListener('input', () => { draw(); tag.classList.remove('back'); $('.turn').textContent = T('Turn it over'); cord.nudge(3); });
/* Calendar file */
const two = n => String(n).padStart(2, '0'), dt = d => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`, safe = s => s.replace(/[\\;,]/g, '\\$&');
function ics(es) {
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jangra Engineering Works//Service dates//EN']; es.forEach((e, k) => { const w = work(e), who = e.n || T('Fire extinguisher'); for (const [key, d, r] of [['Look it over', w.look, 'FREQ=DAILY;INTERVAL=90;COUNT=40'], ['Yearly service', w.service, 'FREQ=YEARLY;COUNT=10'], ['Refill', w.refill], ['Pressure test', w.test], ['Retire it', w.end]]) { if (d < now) continue; out.push('BEGIN:VEVENT', `UID:${dt(d)}-${key.replace(/\W/g, '')}-${k}-${e.my}${e.mm}@jangra`, `DTSTAMP:${dt(now)}T000000Z`, `DTSTART;VALUE=DATE:${dt(d)}`, `SUMMARY:${safe(`${T(key)}: ${who}`)}`, ...(r ? ['RRULE:' + r] : []), 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${safe(who)}`, r ? 'TRIGGER:-P1D' : 'TRIGGER:-P14D', 'END:VALARM', 'END:VEVENT'); } }); out.push('END:VCALENDAR');
  const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([out.join('\r\n')], { type: 'text/calendar' })); l.download = 'extinguisher-dates.ics'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); toast(T('Open the file to add the dates'));
}
const mine = () => store.get('mine', []), own = $('.own');
function list() { const m = mine(); $('.mine').hidden = !m.length; own.innerHTML = m.map((e, i) => { const w = work(e), nx = w.late ? null : [['Service', w.service], ['Refill', w.refill], ['Pressure test', w.test], ['Retire it', w.end]].sort((a, b) => a[1] - b[1])[0]; return `<li class="${w.late ? 'late' : w.soon ? 'soon' : ''}"><b>${esc(e.n || T('Fire extinguisher'))}</b><button class="icon-b rm" data-i="${i}" aria-label="${esc(T('Remove'))}"><svg><use href="#i-close"/></svg></button><span>${esc(T(RULE[e.t][3]))}</span><span><strong>${esc(status(w))}</strong>${nx ? `. ${esc(T(nx[0]))}: ${fmt(nx[1])}` : ''}</span></li>`; }).join(''); }
form.addEventListener('submit', e => { e.preventDefault(); store.set('mine', [...mine(), read()].slice(-60)); list(); toast(T('Kept on this device')); sound.click(700, .05, .1); cord.nudge(7); });
$('.ics').onclick = () => ics([read()]); $('.all-ics').onclick = () => ics(mine()); $('.turn').onclick = () => { flip(); cord.nudge(3); };
/* The list, written out for the enquiry page. It stays on this device until the visitor sends it. */
$('.ask-own').onclick = () => store.set('ask', mine().map(e => { const w = work(e), t = T(RULE[e.t][3]); return `• ${e.n ? e.n + ', ' : ''}${t} (${fmt(w.made)}): ${status(w)}`; }).join('\n'));
/* A sheet of tags to cut out */
const sheet = es => { $('.tag-sheet')?.remove(); const d = document.createElement('div'); d.className = 'tag-sheet'; d.innerHTML = es.map(e => { const w = work(e), row = (k, x) => `<div><dt>${esc(T(k))}</dt><dd>${fmt(x)}</dd></div>`; return `<article><i></i><h3>${esc(e.n || T('Fire extinguisher'))}</h3><p>${esc(T(RULE[e.t][3]))}</p><dl>${row('Next service', w.service)}${row('Next refill', w.refill)}${row('Next pressure test', w.test)}${row('Retire it', w.end)}</dl>${qrSvg(link(e))}<small>${esc(T('Scan to see when it is due'))}</small><b translate="no">JANGRA FIRE</b></article>`; }).join(''); document.body.append(d); document.documentElement.classList.add('tags-only'); print(); };
addEventListener('afterprint', () => document.documentElement.classList.remove('tags-only')); $('.print').onclick = () => sheet(mine()); $('.print1').onclick = () => sheet([read()]); own.onclick = e => { const b = e.target.closest('.rm'); if (b) { store.set('mine', mine().filter((_, i) => i !== +b.dataset.i)); list(); } };
draw(); list(); scanned(); addEventListener('hashchange', scanned);
/* The one-minute look */
const boxes = $$('.checks input'), dots = $$('.look-pic i'), tell = $('.look-say');
$$('.checks li').forEach((l, i) => { l.addEventListener('pointerenter', () => dots[i].classList.add('at')); l.addEventListener('pointerleave', () => dots[i].classList.remove('at')); });
boxes.forEach((b, i) => { b.onchange = () => { dots[i].classList.toggle('on', b.checked); sound.click(b.checked ? 900 + i * 120 : 400, .04, .08); const n = boxes.filter(x => x.checked).length; tell.textContent = n === 6 ? T('All six. It is ready. Look again next month.') : n > 2 ? `${6 - n} ${T('to go. If one is wrong, get it serviced.')}` : ''; }; });
