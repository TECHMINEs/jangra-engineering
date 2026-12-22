import { $, $$, T, esc, store, lang, still, sound, toast } from './site.js';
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
let a = 0, v = 0, run = false, grab = null; const tag = $('.tag');
const tick = () => { if (!grab) { v += (-a * 38 - v * 2.200) / 60; a += v / 60; } tag.style.transform = `rotate(${a.toFixed(4)}rad)`; if (grab || Math.abs(a) + Math.abs(v) > .002) requestAnimationFrame(tick); else run = false; }, swing = f => { if (still) return; v += f; if (!run) { run = true; requestAnimationFrame(tick); } };
tag.addEventListener('pointerdown', e => { grab = e.clientX; swing(0); }); addEventListener('pointermove', e => { if (grab != null) { a = Math.max(-.7, Math.min(.7, (grab - e.clientX) / 460)); v = 0; } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { grab = null; });
function draw() {
  const e = read(), w = work(e), row = (k, d) => `<div${d < now ? ' class="past"' : ''}><dt>${esc(T(k))}</dt><dd>${fmt(d)}</dd></div>`; form.rm.disabled = !e.ry;
  $('.tag-in').innerHTML = `<h2>${esc(e.n || T('Fire extinguisher'))}</h2><p>${esc(T(RULE[e.t][3]))}</p><p class="st ${w.late ? 'late' : w.soon ? 'soon' : ''}">${esc(status(w))}</p><dl>${row('Next service', w.service)}${row('Next refill', w.refill)}${row('Next pressure test', w.test)}${row('Retire it', w.end)}</dl><div class="life"><i style="width:${Math.min(100, Math.max(2, w.age * 100))}%"></i></div><p class="life-t"><span>${fmt(w.made)}</span><span>${fmt(w.end)}</span></p>`;
}
form.addEventListener('input', () => { draw(); swing(1.1 * (Math.random() < .5 ? -1 : 1)); });
/* Calendar file */
const two = n => String(n).padStart(2, '0'), dt = d => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`, safe = s => s.replace(/[\\;,]/g, '\\$&');
function ics(es) {
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jangra Engineering Works//Service dates//EN']; es.forEach((e, k) => { const w = work(e), who = e.n || T('Fire extinguisher'); for (const [key, d, r] of [['Look it over', w.look, 'FREQ=DAILY;INTERVAL=90;COUNT=40'], ['Yearly service', w.service, 'FREQ=YEARLY;COUNT=10'], ['Refill', w.refill], ['Pressure test', w.test], ['Retire it', w.end]]) { if (d < now) continue; out.push('BEGIN:VEVENT', `UID:${dt(d)}-${key.replace(/\W/g, '')}-${k}-${e.my}${e.mm}@jangra`, `DTSTAMP:${dt(now)}T000000Z`, `DTSTART;VALUE=DATE:${dt(d)}`, `SUMMARY:${safe(`${T(key)}: ${who}`)}`, ...(r ? ['RRULE:' + r] : []), 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${safe(who)}`, r ? 'TRIGGER:-P1D' : 'TRIGGER:-P14D', 'END:VALARM', 'END:VEVENT'); } }); out.push('END:VCALENDAR');
  const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([out.join('\r\n')], { type: 'text/calendar' })); l.download = 'extinguisher-dates.ics'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); toast(T('Open the file to add the dates'));
}
const mine = () => store.get('mine', []), own = $('.own');
function list() { const m = mine(); $('.mine').hidden = !m.length; own.innerHTML = m.map((e, i) => { const w = work(e), nx = w.late ? null : [['Service', w.service], ['Refill', w.refill], ['Pressure test', w.test], ['Retire it', w.end]].sort((a, b) => a[1] - b[1])[0]; return `<li class="${w.late ? 'late' : w.soon ? 'soon' : ''}"><b>${esc(e.n || T('Fire extinguisher'))}</b><button class="icon-b rm" data-i="${i}" aria-label="${esc(T('Remove'))}"><svg><use href="#i-close"/></svg></button><span>${esc(T(RULE[e.t][3]))}</span><span><strong>${esc(status(w))}</strong>${nx ? `. ${esc(T(nx[0]))}: ${fmt(nx[1])}` : ''}</span></li>`; }).join(''); }
form.addEventListener('submit', e => { e.preventDefault(); store.set('mine', [...mine(), read()].slice(-60)); list(); toast(T('Kept on this device')); sound.click(700, .05, .1); swing(2.200); });
$('.ics').onclick = () => ics([read()]); $('.all-ics').onclick = () => ics(mine()); $('.print').onclick = () => print(); own.onclick = e => { const b = e.target.closest('.rm'); if (b) { store.set('mine', mine().filter((_, i) => i !== +b.dataset.i)); list(); } };
draw(); list(); swing(1.8);
/* The one-minute look */
const boxes = $$('.checks input'), dots = $$('.look-pic i'), tell = $('.look-say');
$$('.checks li').forEach((l, i) => { l.addEventListener('pointerenter', () => dots[i].classList.add('at')); l.addEventListener('pointerleave', () => dots[i].classList.remove('at')); });
boxes.forEach((b, i) => { b.onchange = () => { dots[i].classList.toggle('on', b.checked); sound.click(b.checked ? 900 + i * 120 : 400, .04, .08); const n = boxes.filter(x => x.checked).length; tell.textContent = n === 6 ? T('All six. It is ready. Look again next month.') : n > 2 ? `${6 - n} ${T('to go. If one is wrong, get it serviced.')}` : ''; }; });
