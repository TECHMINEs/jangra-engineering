/* Fire drill timer: sound the alarm, tap once for each person out, print the record. Everything stays on this device. */
import { $, $$, T, esc, lang, store, still, toast } from './site.js';
import { pictures } from './picto.js';
const el = $('.dr'), form = $('.dr-f'), clock = $('.dr-c'), crowd = $('.dr-p'), tap = $('.dr-tap'), num = $('.dr-n'), res = $('.dr-res'), MOST = 150;
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, when = t => new Date(t).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const man = '<svg viewBox="-2 -3 28 46"><circle cx="12" cy="4" r="3.6"/><path d="M12 12v13l-6 13M12 25l6 13M12 14l-8 9M12 14l8 9"/></svg>';
pictures($('.dr-w'), ['shut', 'stairs', 'meet', 'heads']);

/* The alarm: two tones, turn about. It only ever starts from a press. */
let ac, amp, osc, beat, loud = true, lock;
const siren = on => { try { if (on && !osc) { ac ||= new AudioContext(); ac.resume(); amp = ac.createGain(); amp.gain.value = 0; amp.connect(ac.destination); osc = ac.createOscillator(); osc.type = 'square'; osc.connect(amp); osc.start(); let hi = false; const flip = () => { hi = !hi; osc.frequency.setTargetAtTime(hi ? 960 : 720, ac.currentTime, .004); }; flip(); beat = setInterval(flip, 420); amp.gain.setTargetAtTime(loud ? .16 : 0, ac.currentTime, .02); } else if (!on && osc) { clearInterval(beat); amp.gain.setTargetAtTime(0, ac.currentTime, .03); const o = osc; osc = null; setTimeout(() => o.stop(), 200); } } catch { } };
const awake = async on => { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { lock?.release(); lock = null; } } catch { } };

let run = store.get('drill', null), raf; if (run && (Date.now() - run.at > 72e5 || !Array.isArray(run.out))) run = null;
const phase = p => { el.dataset.at = p; };
const people = () => { const n = run.of; crowd.innerHTML = Array.from({ length: Math.min(n, MOST) }, (_, i) => `<i class="${i < run.out.length ? 'out' : ''}">${man}</i>`).join(''); crowd.style.setProperty('--c', n > 90 ? .55 : n > 24 ? .72 : 1); };
const count = () => { const k = run.out.length; num.innerHTML = `<b>${k}</b> / ${run.of}`; $$('i', crowd).forEach((x, i) => x.classList.toggle('out', i < k)); $('.dr-undo').disabled = !k; };
const tick = () => { if (!run) return; const s = (Date.now() - run.at) / 1000; clock.innerHTML = `${mmss(s)}<small>.${Math.floor(s * 10 % 10)}</small>`; raf = still ? setTimeout(tick, 250) : requestAnimationFrame(tick); };
const start = () => { phase('run'); people(); count(); awake(true); tick(); };
form.onsubmit = e => { e.preventDefault(); const of = Math.min(999, Math.max(1, Math.floor(+form.n.value) || 1)); store.set('drill-set', { n: of, p: form.p.value.trim() }); run = { at: Date.now(), of, p: form.p.value.trim(), out: [] }; store.set('drill', run); siren(true); start(); el.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); tap.focus({ preventScroll: true }); };
tap.onclick = () => { if (!run || run.out.length >= run.of) return; run.out.push(+((Date.now() - run.at) / 1000).toFixed(1)); store.set('drill', run); navigator.vibrate?.(18); count(); tap.classList.remove('hit'); void tap.offsetWidth; tap.classList.add('hit'); if (run.out.length === run.of) finish(); };
$('.dr-undo').onclick = () => { run.out.pop(); store.set('drill', run); count(); };
$('.dr-mute').onclick = e => { loud = !loud; if (amp && ac) amp.gain.setTargetAtTime(loud ? .16 : 0, ac.currentTime, .02); if (loud && !osc) siren(true); e.currentTarget.textContent = T(loud ? 'Silence the alarm' : 'Sound it again'); };
$('.dr-stop').onclick = () => finish();

/* How the building emptied, as steps against time */
const curve = (d, ink = 'currentColor') => { const W = 600, H = 200, end = Math.max(d.t, 1), x = s => 6 + s / end * (W - 12), y = k => H - 6 - k / d.of * (H - 16); let p = `M${x(0)} ${y(0)}`; d.out.forEach((s, i) => { p += `H${x(s).toFixed(1)}V${y(i + 1).toFixed(1)}`; }); p += `H${x(end)}`; return `<svg class="dr-g" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T('People out, over time'))}"><path d="${p}V${H - 6}H6z" fill="${ink}" opacity=".18"/><path d="${p}" fill="none" stroke="${ink}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M0 ${H - 3}H${W}" stroke="${ink}" stroke-width="5"/></svg>`; };
const facts = d => [['People expected', d.of], ['People out', d.out.length], ['First one out', d.out.length ? mmss(d.out[0]) : '–'], ['Half of them out', d.out.length >= Math.ceil(d.of / 2) ? mmss(d.out[Math.ceil(d.of / 2) - 1]) : '–'], ['Last one out', d.out.length ? mmss(d.out.at(-1)) : '–']];
let last = null;
function finish() {
  if (!run) return; const all = run.out.length === run.of; last = { ...run, t: all ? run.out.at(-1) : +((Date.now() - run.at) / 1000).toFixed(1) }; run = null; cancelAnimationFrame(raf); clearTimeout(raf); store.set('drill', null); siren(false); awake(false); const past = store.get('drills', []), prev = past.filter(d => d.p === last.p && d.out.length === d.of).at(-1); store.set('drills', [...past, last].slice(-24));
  const miss = last.of - last.out.length, gap = prev && !miss ? Math.round(prev.t - last.t) : 0;
  res.innerHTML = `<p class="dr-big">${mmss(last.t)}</p><h2>${esc(miss ? `${miss} ${T('not counted')}` : T('Everyone is out'))}</h2><p class="lead">${esc(miss ? T('In a real fire, tell the fire brigade who is missing and where they were last seen. Nobody goes back in.') : gap > 0 ? `${gap} ${T('seconds quicker than last time.')}` : gap < 0 ? `${-gap} ${T('seconds slower than last time.')}` : T('Write it down, and try to beat it next time.'))}</p>${curve(last)}<dl>${facts(last).map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="btns"><button class="btn yellow-b dr-print" type="button">Print the record</button><button class="btn line-b dr-again" type="button">Run it again</button></div>`;
  $('.dr-print', res).textContent = T('Print the record'); $('.dr-again', res).textContent = T('Run it again'); $('.dr-print', res).onclick = () => paper(last); $('.dr-again', res).onclick = () => { phase('set'); form.n.focus({ preventScroll: true }); }; phase('done'); $('.dr-print', res).focus({ preventScroll: true }); log();
}
function paper(d) {
  $('.dr-a4').innerHTML = `<h1>${esc(T('Fire drill record'))}</h1><p class="q">${esc(d.p || '')}</p><table><tr><th>${esc(T('Date'))}</th><td>${when(d.at)}, ${new Date(d.at).toLocaleTimeString(lang === 'hi' ? 'hi-IN' : 'en-IN', { hour: 'numeric', minute: '2-digit' })}</td></tr><tr><th>${esc(T('Time taken'))}</th><td>${mmss(d.t)}</td></tr>${facts(d).map(([k, v]) => `<tr><th>${esc(T(k))}</th><td>${v}</td></tr>`).join('')}</table><h2>${esc(T('People out, over time'))}</h2>${curve(d, '#d6200f')}<div class="ln"><h2>${esc(T('What went wrong, and who will put it right'))}</h2><i></i><i></i><i></i><i></i></div><div class="sg"><span>${esc(T('Run by'))}</span><span>${esc(T('Seen by'))}</span></div>`; print();
}
function log() {
  const l = store.get('drills', []), max = Math.max(...l.map(d => d.t), 1); $('.dr-log').hidden = !l.length;
  $('.dr-l').innerHTML = l.map((d, i) => `<li><span><b>${when(d.at)}</b>${esc(d.p || T('Fire drill'))}</span><i style="--w:${d.t / max}" class="${d.out.length < d.of ? 'short' : ''}"><b>${mmss(d.t)}</b></i><span>${d.out.length} / ${d.of}</span><button type="button" data-p="${i}">${esc(T('Print'))}</button><button type="button" data-x="${i}" aria-label="${esc(T('Remove this drill'))}">×</button></li>`).reverse().join('');
}
$('.dr-l').onclick = e => { const b = e.target.closest('button'); if (!b) return; const l = store.get('drills', []); if (b.dataset.p) paper(l[b.dataset.p]); else { l.splice(+b.dataset.x, 1); store.set('drills', l); log(); toast(T('Removed')); } };
const set = store.get('drill-set', null); if (set) { form.n.value = set.n; form.p.value = set.p; }
form.onclick = e => { const b = e.target.closest('[data-q]'); if (b) form.n.value = Math.min(999, Math.max(1, (+form.n.value || 0) + +b.dataset.q)); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && run) awake(true); }); addEventListener('pagehide', () => siren(false));
log(); if (run) start(); else phase('set');
