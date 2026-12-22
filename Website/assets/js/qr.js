// Makes a QR code (ISO 18004, byte mode, medium error correction) without asking any server for one.
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26], BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
const total = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v > 6) r -= 36; } return r >> 3; };
const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

function words(bytes, v) {
  const room = total(v) - ECC[v] * BLOCKS[v], bits = [], put = (n, l) => { for (let i = l - 1; i >= 0; i--) bits.push((n >>> i) & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8)); put(0, Math.min(4, room * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  for (let p = 0xec; bits.length < room * 8; p ^= 0xec ^ 0x11) put(p, 8);
  const data = Array.from({ length: room }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((a, b) => a << 1 | b, 0)), n = ECC[v], gen = Array(n).fill(0); gen[n - 1] = 1;
  for (let i = 0, r = 1; i < n; i++, r = mul(r, 2)) for (let j = 0; j < n; j++) gen[j] = mul(gen[j], r) ^ (gen[j + 1] || 0);
  const nb = BLOCKS[v], all = total(v), short = nb - all % nb, len = Math.floor(all / nb), D = [], E = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = data.slice(k, k += len - n + (i < short ? 0 : 1)), r = Array(n).fill(0); for (const b of d) { const f = b ^ r.shift(); r.push(0); gen.forEach((c, j) => { r[j] ^= mul(c, f); }); } D.push(d); E.push(r); }
  const out = []; for (let i = 0; i <= len - n; i++) for (const d of D) if (i < d.length) out.push(d[i]); for (let i = 0; i < n; i++) for (const e of E) out.push(e[i]); return out;
}

export function qr(text) {
  const bytes = [...new TextEncoder().encode(text)]; let v = 1; while (v < 21 && total(v) - ECC[v] * BLOCKS[v] < bytes.length + (v < 10 ? 2 : 3)) v++; if (v > 20) return null;
  const S = v * 4 + 17, m = Array.from({ length: S }, () => Array(S).fill(0)), f = m.map(r => r.slice()), set = (x, y, d) => { if (x >= 0 && y >= 0 && x < S && y < S) { m[y][x] = +!!d; f[y][x] = 1; } };
  for (let i = 0; i < S; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [S - 4, 3], [3, S - 4]]) for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); }
  if (v > 1) { const n = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, at = [6]; for (let p = S - 7; at.length < n; p -= step) at.splice(1, 0, p); at.forEach((cx, i) => at.forEach((cy, j) => { if (!i && !j || !i && j === n - 1 || i === n - 1 && !j) return; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); })); }
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1f25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = S - 11 + i % 3, c = Math.floor(i / 3), d = b >>> i & 1; set(a, c, d); set(c, a, d); } }
  const format = k => { let r = k; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const b = (k << 10 | r) ^ 0x5412, g = i => b >>> i & 1; for (let i = 0; i < 6; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i)); for (let i = 0; i < 8; i++) set(S - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, S - 15 + i, g(i)); set(8, S - 8, 1); };
  format(0); const w = words(bytes, v); let i = 0;
  for (let r = S - 1; r > 0; r -= 2) { if (r === 6) r = 5; for (let k = 0; k < S; k++) for (let j = 0; j < 2; j++) { const x = r - j, y = (r + 1 & 2) === 0 ? S - 1 - k : k; if (!f[y][x] && i < w.length * 8) { m[y][x] = w[i >> 3] >>> (7 - (i & 7)) & 1; i++; } } }
  // Try every mask and keep the one with the fewest long runs, blocks and imbalances.
  const flip = k => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!f[y][x] && !MASK[k](x, y)) m[y][x] ^= 1; };
  const cost = () => { let c = 0, dark = 0; for (let y = 0; y < S; y++) { let a = 0, b = 0; for (let x = 0; x < S; x++) { dark += m[y][x]; a = x && m[y][x] === m[y][x - 1] ? a + 1 : 1; b = x && m[x][y] === m[x - 1][y] ? b + 1 : 1; for (const n of [a, b]) c += n === 5 ? 3 : n > 5 ? 1 : 0; if (x && y && m[y][x] + m[y - 1][x] + m[y][x - 1] + m[y - 1][x - 1] in { 0: 1, 4: 1 }) c += 3; } } return c + Math.floor(Math.abs(dark * 20 / S / S - 10)) * 10; };
  let best = 0, low = Infinity; for (let k = 0; k < 8; k++) { format(k); flip(k); const c = cost(); if (c < low) { low = c; best = k; } flip(k); } format(best); flip(best); return m;
}

/* As a crisp drawing, with the quiet edge a scanner needs */
export const qrSvg = (text, label = '') => { const m = qr(text); if (!m) return ''; const n = m.length + 8; let d = ''; m.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x]) { let w = 1; while (r[x + w]) w++; d += `M${x + 4} ${y + 4}h${w}v1h-${w}z`; x += w; } }); return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="${label}"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#14120f" d="${d}"/></svg>`; };
