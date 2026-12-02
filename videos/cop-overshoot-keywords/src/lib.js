/* =========================================================
   共通の道具：色・文字・カード・国旗・アイコン（顔は描かない）
   ========================================================= */
const W = 1920, H = 1080;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const FONT = '"Noto Sans CJK JP", "Noto Sans JP", sans-serif';

/* 色：背景は白、水色が主体。カードは 科学＝青／対策＝緑／交渉＝オレンジ */
const C = {
  bg: '#FFFFFF', tint: '#F2FAFE', pale: '#E3F4FC', pale2: '#C9EAF8', line: '#B3DDF2',
  aqua: '#38B0E3', aquaD: '#1C87C0', aquaDD: '#136A9A', navy: '#173A5E', sub: '#53708A', mute: '#8EA3B6',
  red: '#E04848', redL: '#FBDADA', redD: '#B92F2F',
  sci: '#2563C4', sciL: '#E3ECFA', act: '#1C9660', actL: '#DCF2E7', neg: '#DD7012', negL: '#FCEAD7',
  gold: '#F2B705', goldL: '#FFF2C2', land: '#BFE3C4', gray: '#B4C1CC', grayD: '#6F7F8E', grayL: '#E6ECF1',
  violet: '#6F5CC2', violetL: '#ECE8FA',
};
const CAT = {
  sci: { c: C.sci, l: C.sciL, name: '科学の用語' },
  act: { c: C.act, l: C.actL, name: '対策の用語' },
  neg: { c: C.neg, l: C.negL, name: '交渉の用語' },
};

/* ---------- 計算 ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eout = k => 1 - Math.pow(1 - k, 3);
const P = (t, a, b) => clamp((t - a) / (b - a));
const ap = (t, t0, d = 0.6) => eout(P(t, t0, t0 + d));          // 出てくる
const gone = (t, t1, d = 0.4) => 1 - P(t, t1 - d, t1);            // t1 までに消える
const frac = x => x - Math.floor(x);
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgba(h, a) { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; }
function mix(a, b, k) { const x = hex2rgb(a), y = hex2rgb(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], k))).join(',')})`; }

/* ---------- 描画の基本 ---------- */
function A(a, fn) { if (a <= 0.002) return; ctx.save(); ctx.globalAlpha *= Math.min(1, a); fn(); ctx.restore(); }
function rr(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function poly(pts, close = true) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (close) ctx.closePath(); }
function polyline(pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); }
function stroke(lw, col = C.navy) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function circle(x, y, r, fill, edge, lw = 2) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (edge) { stroke(lw, edge); ctx.stroke(); } }
function dash(x0, y0, x1, y1, col, lw = 4, d = [14, 10]) { ctx.save(); stroke(lw, col); ctx.lineCap = 'butt'; ctx.setLineDash(d); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); }

/* ---------- 文字（「CO2」の2は下付きで描く） ---------- */
function segs(s) { const out = []; s.split(/(CO2)/).forEach(p => { if (p === 'CO2') out.push({ t: 'CO', sub: false }, { t: '2', sub: true }); else if (p) out.push({ t: p, sub: false }); }); return out; }
function font(size, w) { return `${w} ${size}px ${FONT}`; }
function tw(s, size, w = 500) {
  ctx.save(); let m = 0;
  for (const g of segs(String(s))) { ctx.font = font(g.sub ? size * 0.62 : size, w); m += ctx.measureText(g.t).width + (g.sub ? size * 0.04 : 0); }
  ctx.restore(); return m;
}
function txt(s, x, y, o = {}) {
  s = String(s);
  const size = o.s || 32, w = o.w || 500;
  ctx.save();
  ctx.globalAlpha *= (o.a ?? 1);
  const total = tw(s, size, w);
  let cx = o.al === 'center' ? x - total / 2 : o.al === 'right' ? x - total : x;
  ctx.textAlign = 'left'; ctx.textBaseline = o.bl || 'middle';
  for (const g of segs(s)) {
    ctx.font = font(g.sub ? size * 0.62 : size, w);
    const gy = g.sub ? y + size * 0.24 : y;
    if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.stroke; ctx.strokeStyle = o.sc || '#FFFFFF'; ctx.strokeText(g.t, cx, gy); }
    ctx.fillStyle = o.c || C.navy; ctx.fillText(g.t, cx, gy);
    cx += ctx.measureText(g.t).width + (g.sub ? size * 0.04 : 0);
  }
  ctx.restore();
  return total;
}
/* 複数行（\n 区切り） */
function lines(s, x, y, o = {}) { const L = String(s).split('\n'); const lh = o.lh || (o.s || 32) * 1.35; L.forEach((l, i) => txt(l, x, y + i * lh, o)); return L.length; }
/* 日本語の折り返し（行頭に句読点を置かない） */
function wrap(s, maxW, size, w = 500) {
  const out = []; let cur = '';
  const NOHEAD = '、。，．）」』〜％%ー・：';
  const chars = Array.from(s);
  for (let i = 0; i < chars.length; i++) {
    let ch = chars[i];
    // 「CO2」「1.5℃」などは分けない
    const rest = chars.slice(i).join('');
    const m = rest.match(/^(CO2|[0-9][0-9.,]*(℃|%|年|億|万|か国|トン)?|[A-Za-z][A-Za-z\-]*)/);
    if (m) { ch = m[0]; i += Array.from(ch).length - 1; }
    if (cur && tw(cur + ch, size, w) > maxW && !NOHEAD.includes(ch[0])) { out.push(cur); cur = ch; }
    else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
/* 数字や単位を1行に並べる（y はベースライン） */
function valueLine(x, y, parts, al = 'left') {
  let total = 0;
  parts.forEach(p => { p.wd = tw(p.t, p.s, p.w || 900); total += p.wd + (p.gap ?? 6); });
  total -= (parts[parts.length - 1].gap ?? 6);
  let cx = al === 'center' ? x - total / 2 : al === 'right' ? x - total : x;
  for (const p of parts) { txt(p.t, cx, y, { s: p.s, w: p.w || 900, c: p.c || C.navy, bl: 'alphabetic' }); cx += p.wd + (p.gap ?? 6); }
  return total;
}

/* ---------- 部品 ---------- */
function card(x, y, w, h, o = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,110,160,0.10)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6;
  rr(x, y, w, h, o.r ?? 20); ctx.fillStyle = o.fill || '#FFFFFF'; ctx.fill();
  ctx.restore();
  rr(x, y, w, h, o.r ?? 20); ctx.strokeStyle = o.bd || C.line; ctx.lineWidth = o.lw || 2; ctx.stroke();
  if (o.accent) { ctx.save(); rr(x, y, w, h, o.r ?? 20); ctx.clip(); ctx.fillStyle = o.accent; ctx.fillRect(x, y, 10, h); ctx.restore(); }
}
function pill(x, y, text, o = {}) {
  const s = o.s || 30, w = o.w || 700, h = o.h || Math.round(s * 1.75);
  const iw = o.icon ? h * 0.9 : 0, pad = o.pad ?? 22;
  const bw = tw(text, s, w) + pad * 2 + iw;
  const x0 = o.al === 'center' ? x - bw / 2 : o.al === 'right' ? x - bw : x;
  rr(x0, y - h / 2, bw, h, h / 2); ctx.fillStyle = o.bg || C.pale; ctx.fill();
  if (o.bd) { ctx.lineWidth = o.blw || 2.5; ctx.strokeStyle = o.bd; ctx.stroke(); }
  if (o.icon) o.icon(x0 + pad + iw * 0.36, y, h * 0.6);
  txt(text, x0 + pad + iw, y + 1, { s, w, c: o.c || C.navy });
  return bw;
}
function badge(text, x, y, col = C.red, al = 'center', s = 30, rot = 0) {
  const w = tw(text, s, 900) + 30, h = s * 1.55;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const x0 = al === 'right' ? -w : al === 'center' ? -w / 2 : 0;
  rr(x0, -h / 2, w, h, 10); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
  txt(text, x0 + w / 2, 1, { s, w: 900, c: col, al: 'center' });
  ctx.restore();
}
function stamp(text, x, y, k, col = C.red, s = 34) {   // 「戻らない」マーク：押されるように出る
  if (k <= 0) return;
  const sc = lerp(1.6, 1, eout(clamp(k))) ;
  A(clamp(k * 2), () => { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); badge(text, 0, 0, col, 'center', s, -0.12); ctx.restore(); });
}
function arrow(x0, y0, x1, y1, col, lw = 6, head = 22) {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(ang) * head * 0.6, y1 - Math.sin(ang) * head * 0.6); ctx.stroke();
  ctx.translate(x1, y1); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-head, head * 0.6); ctx.lineTo(-head, -head * 0.6); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function arrow2(x0, y0, x1, y1, col, lw = 5, head = 18) { arrow((x0 + x1) / 2, (y0 + y1) / 2, x1, y1, col, lw, head); arrow((x0 + x1) / 2, (y0 + y1) / 2, x0, y0, col, lw, head); }
function curveArrow(x0, y0, cx, cy, x1, y1, col, lw = 6, head = 22, k = 1) {
  const pt = u => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1];
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const p = pt(i / 40 * k); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
  if (k > 0.95) { const a = pt(k), b = pt(k - 0.03); const ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
    ctx.translate(...a); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(head * 0.3, 0); ctx.lineTo(-head * 0.8, head * 0.6); ctx.lineTo(-head * 0.8, -head * 0.6); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
/* 出てくるパネル（少し下から） */
function rise(k, fn, dy = 30) { if (k <= 0.002) return; A(clamp(k * 1.6), () => { ctx.save(); ctx.translate(0, (1 - eout(clamp(k))) * dy); fn(); ctx.restore(); }); }
function panel(x, y, w, h, o = {}) { rr(x, y, w, h, o.r ?? 22); ctx.fillStyle = o.fill || C.tint; ctx.fill(); if (o.bd !== false) { ctx.strokeStyle = o.bd || C.line; ctx.lineWidth = 2; ctx.stroke(); } }

/* =========================================================
   キーワードカード：上段に用語（大きな文字）、下段に1行の意味
   ========================================================= */
/* 用語を「本体（大）」と「（かっこ）（中）」に分ける */
function termParts(term) {
  const out = [];
  term.split(/(（[^）]*）|／)/).forEach(p => { if (!p) return; out.push({ t: p, small: p.startsWith('（') }); });
  return out;
}
function termWidth(term, s) { return termParts(term).reduce((a, p) => a + tw(p.t, p.small ? s * 0.62 : s, 900), 0); }
function drawTerm(term, x, y, s, col, al = 'left') {
  const tot = termWidth(term, s);
  let cx = al === 'center' ? x - tot / 2 : x;
  for (const p of termParts(term)) { const ss = p.small ? s * 0.62 : s; txt(p.t, cx, y + (p.small ? s * 0.08 : 0), { s: ss, w: 900, c: col }); cx += tw(p.t, ss, 900); }
}
const CARD_TS = 62, CARD_MS = 35, CARD_H1 = 100, CARD_H2 = 80;
function cardSize(c) {
  const chipW = tw(CAT[c.cat].name, 22, 700) + 34;
  const w = Math.max(termWidth(c.term, CARD_TS) + chipW + 60, tw(c.mean, CARD_MS, 700)) + 104;
  return { w: clamp(w, 780, 1860), h: CARD_H1 + CARD_H2, chipW };
}
function keyCard(c, cx, y, k = 1) {
  const { w, h, chipW } = cardSize(c), x = cx - w / 2, col = CAT[c.cat].c;
  ctx.save();
  ctx.shadowColor = 'rgba(20,90,140,0.16)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
  rr(x, y, w, h, 22); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.restore();
  ctx.save(); rr(x, y, w, h, 22); ctx.clip();
  ctx.fillStyle = col; ctx.fillRect(x, y, w, CARD_H1);
  ctx.fillStyle = rgba(col, 0.10); ctx.fillRect(x, y + CARD_H1, w, CARD_H2);
  ctx.restore();
  rr(x, y, w, h, 22); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
  // キーワードの印（左上の小さな鍵型の丸）と分類
  drawTerm(c.term, x + 52, y + CARD_H1 / 2 + 2, CARD_TS, '#FFFFFF');
  rr(x + w - chipW - 30, y + CARD_H1 / 2 - 20, chipW, 40, 20); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  txt(CAT[c.cat].name, x + w - chipW / 2 - 30, y + CARD_H1 / 2 + 1, { s: 22, w: 700, c: '#FFFFFF', al: 'center' });
  txt(c.mean, x + 52, y + CARD_H1 + CARD_H2 / 2 + 1, { s: CARD_MS, w: 700, c: C.navy });
}
/* 一覧用の小さなカード（用語と意味） */
function miniCard(c, x, y, w, h) {
  const col = CAT[c.cat].c;
  const th = h > 150 ? 58 : 52;
  ctx.save(); ctx.shadowColor = 'rgba(20,90,140,0.12)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  rr(x, y, w, h, 14); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  ctx.save(); rr(x, y, w, h, 14); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x, y, w, th); ctx.fillStyle = rgba(col, 0.08); ctx.fillRect(x, y + th, w, h - th); ctx.restore();
  rr(x, y, w, h, 14); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  let ts = 30;
  if (c.id === 'phase') { txt('phase-out／phase-down', x + 14, y + th / 2 + 1, { s: 23, w: 900, c: '#FFFFFF' }); }
  else { while (termWidth(c.term, ts) > w - 30 && ts > 18) ts -= 1; drawTerm(c.term, x + 16, y + th / 2 + 1, ts, '#FFFFFF'); }
  const ms = 18.5, L = wrap(c.mean, w - 30, ms, 700);
  L.slice(0, 3).forEach((l, i) => txt(l, x + 15, y + th + 20 + i * 24.5, { s: ms, w: 700, c: C.navy }));
}

/* =========================================================
   国旗（簡略化した図。国は国旗・名前で表す）
   ========================================================= */
const NAME = { tv: 'ツバル', de: 'ドイツ', ke: 'ケニア', br: 'ブラジル', sa: 'サウジアラビア', ng: 'ナイジェリア', in: 'インド',
  cn: '中国', id: 'インドネシア', pk: 'パキスタン', jp: '日本', au: 'オーストラリア', us: 'アメリカ' };
const ALL13 = ['tv', 'de', 'ke', 'br', 'sa', 'ng', 'in', 'cn', 'id', 'pk', 'jp', 'au', 'us'];
function star(x, y, r, col, n = 5, inner = 0.42, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rad = i % 2 ? r * inner : r; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function unionJack(x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = '#1B3F8B'; ctx.fillRect(x, y, w, h);
  const d = Math.min(w, h);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = d * 0.2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
  ctx.strokeStyle = '#C8102E'; ctx.lineWidth = d * 0.07;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x + w / 2 - d * 0.17, y, d * 0.34, h); ctx.fillRect(x, y + h / 2 - d * 0.17, w, d * 0.34);
  ctx.fillStyle = '#C8102E'; ctx.fillRect(x + w / 2 - d * 0.1, y, d * 0.2, h); ctx.fillRect(x, y + h / 2 - d * 0.1, w, d * 0.2);
  ctx.restore();
}
function flag(code, x, y, w) {
  const h = w * 2 / 3;
  ctx.save(); rr(x, y, w, h, w * 0.06); ctx.clip();
  const band = (cols, vertical = false) => cols.forEach((c, i) => { ctx.fillStyle = c; if (vertical) ctx.fillRect(x + w * i / cols.length, y, w / cols.length + 0.5, h); else ctx.fillRect(x, y + h * i / cols.length, w, h / cols.length + 0.5); });
  switch (code) {
    case 'jp': ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y, w, h); circle(x + w / 2, y + h / 2, h * 0.3, '#BC002D'); break;
    case 'de': band(['#000000', '#DD0000', '#FFCE00']); break;
    case 'id': band(['#E70011', '#FFFFFF']); break;
    case 'ng': band(['#008751', '#FFFFFF', '#008751'], true); break;
    case 'in': band(['#FF9933', '#FFFFFF', '#138808']); circle(x + w / 2, y + h / 2, h * 0.12, null, '#000080', Math.max(1, h * 0.03)); circle(x + w / 2, y + h / 2, h * 0.03, '#000080'); break;
    case 'cn': ctx.fillStyle = '#EE1C25'; ctx.fillRect(x, y, w, h); star(x + w * 0.17, y + h * 0.27, h * 0.16, '#FFFF00');
      [[0.33, 0.1], [0.4, 0.2], [0.4, 0.35], [0.33, 0.45]].forEach(([a, b]) => star(x + w * a, y + h * b, h * 0.055, '#FFFF00')); break;
    case 'us': for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 ? '#FFFFFF' : '#B22234'; ctx.fillRect(x, y + h * i / 13, w, h / 13 + 0.5); }
      ctx.fillStyle = '#3C3B6E'; ctx.fillRect(x, y, w * 0.42, h * 7 / 13);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) circle(x + w * 0.42 * (c + 0.5) / 5, y + h * 7 / 13 * (r + 0.5) / 4, Math.max(0.6, h * 0.022), '#FFFFFF'); break;
    case 'pk': ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y, w * 0.25, h); ctx.fillStyle = '#01411C'; ctx.fillRect(x + w * 0.25, y, w * 0.75, h);
      circle(x + w * 0.62, y + h * 0.5, h * 0.27, '#FFFFFF'); circle(x + w * 0.67, y + h * 0.44, h * 0.23, '#01411C'); star(x + w * 0.73, y + h * 0.36, h * 0.09, '#FFFFFF'); break;
    case 'br': ctx.fillStyle = '#009C3B'; ctx.fillRect(x, y, w, h);
      poly([[x + w * 0.5, y + h * 0.1], [x + w * 0.92, y + h * 0.5], [x + w * 0.5, y + h * 0.9], [x + w * 0.08, y + h * 0.5]]); ctx.fillStyle = '#FFDF00'; ctx.fill();
      circle(x + w * 0.5, y + h * 0.5, h * 0.22, '#002776');
      ctx.save(); ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.22, 0, Math.PI * 2); ctx.clip(); stroke(Math.max(1, h * 0.05), '#FFFFFF'); ctx.beginPath(); ctx.arc(x + w * 0.42, y + h * 0.95, h * 0.5, -Math.PI * 0.75, -Math.PI * 0.2); ctx.stroke(); ctx.restore(); break;
    case 'sa': ctx.fillStyle = '#006C35'; ctx.fillRect(x, y, w, h);   // 文字は描かず、剣だけで簡略化
      stroke(Math.max(1, h * 0.05), '#FFFFFF'); ctx.beginPath(); ctx.moveTo(x + w * 0.22, y + h * 0.7); ctx.lineTo(x + w * 0.78, y + h * 0.7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + w * 0.7, y + h * 0.62); ctx.lineTo(x + w * 0.7, y + h * 0.78); ctx.stroke(); break;
    case 'ke': band(['#000000', '#FFFFFF', '#BB0000', '#FFFFFF', '#006600'].map((c, i) => c));
      ctx.fillStyle = '#000000'; ctx.fillRect(x, y, w, h * 0.3); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y + h * 0.3, w, h * 0.05);
      ctx.fillStyle = '#BB0000'; ctx.fillRect(x, y + h * 0.35, w, h * 0.3); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y + h * 0.65, w, h * 0.05);
      ctx.fillStyle = '#006600'; ctx.fillRect(x, y + h * 0.7, w, h * 0.3);
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w * 0.09, h * 0.36, 0, 0, Math.PI * 2); ctx.fillStyle = '#BB0000'; ctx.fill(); stroke(Math.max(1, h * 0.02), '#000000'); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w * 0.035, h * 0.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#000000'; ctx.fill(); break;
    case 'au': ctx.fillStyle = '#012169'; ctx.fillRect(x, y, w, h); unionJack(x, y, w / 2, h / 2);
      star(x + w * 0.25, y + h * 0.75, h * 0.13, '#FFFFFF', 7, 0.45);
      [[0.75, 0.2], [0.62, 0.48], [0.88, 0.42], [0.75, 0.82]].forEach(([a, b]) => star(x + w * a, y + h * b, h * 0.065, '#FFFFFF', 7, 0.45)); break;
    case 'tv': ctx.fillStyle = '#4FB0E6'; ctx.fillRect(x, y, w, h); unionJack(x, y, w / 2, h / 2);
      [[0.58, 0.62], [0.66, 0.45], [0.72, 0.78], [0.8, 0.3], [0.84, 0.6], [0.9, 0.85], [0.62, 0.85], [0.92, 0.18], [0.74, 0.12]].forEach(([a, b]) => star(x + w * a, y + h * b, h * 0.055, '#FFD100')); break;
    case 'eu': ctx.fillStyle = '#1F4FA8'; ctx.fillRect(x, y, w, h);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; star(x + w / 2 + Math.cos(a) * h * 0.32, y + h / 2 + Math.sin(a) * h * 0.32, h * 0.055, '#FFCC00'); } break;
  }
  ctx.restore();
  rr(x, y, w, h, w * 0.06); ctx.strokeStyle = 'rgba(23,58,94,0.28)'; ctx.lineWidth = 1.5; ctx.stroke();
}
/* 国旗＋国名 */
function flagLabel(code, cx, y, w, o = {}) {
  flag(code, cx - w / 2, y, w);
  txt(NAME[code], cx, y + w * 2 / 3 + (o.gap ?? 18), { s: o.s || 20, w: 700, c: o.c || C.navy, al: 'center' });
}

/* =========================================================
   アイコン（人は顔のない形だけ）
   ========================================================= */
function person(x, y, s, fill = C.pale2, edge = C.navy) {
  ctx.fillStyle = fill; stroke(s * 0.07, edge);
  ctx.beginPath(); ctx.arc(x, y - s * 0.3, s * 0.17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s * 0.3, y + s * 0.42); ctx.lineTo(x - s * 0.3, y + s * 0.12);
  ctx.quadraticCurveTo(x - s * 0.3, y - s * 0.08, x, y - s * 0.08); ctx.quadraticCurveTo(x + s * 0.3, y - s * 0.08, x + s * 0.3, y + s * 0.12);
  ctx.lineTo(x + s * 0.3, y + s * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
}
function iconThermo(x, y, s, level = 0.6, col = C.red) {
  ctx.save();
  const tw_ = s * 0.24, top = y - s * 0.46, bot = y + s * 0.22;
  rr(x - tw_ / 2, top, tw_, bot - top + tw_ / 2, tw_ / 2); ctx.fillStyle = '#FFFFFF'; ctx.fill(); stroke(s * 0.06); ctx.stroke();
  circle(x, y + s * 0.3, s * 0.18, '#FFFFFF', C.navy, s * 0.06);
  circle(x, y + s * 0.3, s * 0.11, col);
  const lv = lerp(bot, top + tw_ * 0.4, level); ctx.fillStyle = col; rr(x - tw_ * 0.22, lv, tw_ * 0.44, y + s * 0.3 - lv, tw_ * 0.2); ctx.fill();
  ctx.restore();
}
function iconFactory(x, y, s, smoke = true) {
  ctx.save(); ctx.fillStyle = C.pale2; stroke(s * 0.05);
  const b = y + s * 0.42, l = x - s * 0.5, r = x + s * 0.5;
  poly([[l, b], [l, y - s * 0.02], [l + s * 0.25, y - s * 0.2], [l + s * 0.25, y - s * 0.02], [l + s * 0.5, y - s * 0.2], [l + s * 0.5, y - s * 0.02], [r - s * 0.2, y - s * 0.02], [r - s * 0.2, y - s * 0.5], [r, y - s * 0.5], [r, b]]);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 3; i++) { rr(l + s * 0.1 + i * s * 0.22, y + s * 0.12, s * 0.12, s * 0.14, 2); ctx.fill(); ctx.stroke(); }
  if (smoke) { ctx.fillStyle = '#A9B6C2'; [[0.92, -0.62, 0.08], [1.0, -0.74, 0.1], [1.12, -0.84, 0.12]].forEach(([dx, dy, r]) => circle(x + (dx - 0.5) * s, y + dy * s, r * s, '#A9B6C2')); }
  ctx.restore();
}
function iconDoc(x, y, s, o = {}) {
  ctx.save(); ctx.fillStyle = '#FFFFFF'; stroke(s * 0.05, o.edge || C.navy);
  poly([[x - s * 0.34, y - s * 0.44], [x + s * 0.18, y - s * 0.44], [x + s * 0.34, y - s * 0.28], [x + s * 0.34, y + s * 0.44], [x - s * 0.34, y + s * 0.44]]); ctx.fill(); ctx.stroke();
  stroke(s * 0.045, o.lineCol || C.mute);
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - s * 0.22, y - s * 0.2 + i * s * 0.15); ctx.lineTo(x + s * (i === 3 ? 0.05 : 0.22), y - s * 0.2 + i * s * 0.15); ctx.stroke(); }
  if (o.check) iconCheck(x + s * 0.28, y + s * 0.32, s * 0.36, o.check);
  ctx.restore();
}
function iconBook(x, y, s) {
  ctx.save(); stroke(s * 0.05);
  ctx.fillStyle = '#FFFFFF'; rr(x - s * 0.4, y - s * 0.4, s * 0.8, s * 0.8, s * 0.06); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.sci; rr(x - s * 0.4, y - s * 0.4, s * 0.8, s * 0.26, s * 0.06); ctx.fill();
  txt('IPCC', x, y - s * 0.27, { s: s * 0.18, w: 900, c: '#FFFFFF', al: 'center' });
  stroke(s * 0.04, C.mute); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - s * 0.28, y + s * 0.0 + i * s * 0.12); ctx.lineTo(x + s * 0.28, y + s * 0.0 + i * s * 0.12); ctx.stroke(); }
  ctx.restore();
}
function iconCourt(x, y, s) {
  ctx.save(); ctx.fillStyle = '#FFFFFF'; stroke(s * 0.055);
  poly([[x - s * 0.5, y - s * 0.18], [x, y - s * 0.46], [x + s * 0.5, y - s * 0.18]]); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 4; i++) { const xx = x - s * 0.33 + i * s * 0.22; rr(xx - s * 0.05, y - s * 0.12, s * 0.1, s * 0.42, 2); ctx.fill(); ctx.stroke(); }
  rr(x - s * 0.52, y + s * 0.32, s * 1.04, s * 0.12, 2); ctx.fillStyle = C.pale2; ctx.fill(); ctx.stroke();
  ctx.restore();
}
function iconIsland(x, y, s, t = 0) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y + s * 0.12, s * 0.38, s * 0.16, 0, Math.PI, 0); ctx.fillStyle = '#F1DDA6'; ctx.fill();
  stroke(s * 0.05, '#7A5B2E'); ctx.beginPath(); ctx.moveTo(x - s * 0.02, y + s * 0.0); ctx.quadraticCurveTo(x + s * 0.02, y - s * 0.25, x + s * 0.1, y - s * 0.4); ctx.stroke();
  ctx.fillStyle = C.act; [[-0.6, 0.35], [-0.1, 0.4], [0.5, 0.3], [1.1, 0.35]].forEach(([a, l]) => { ctx.beginPath(); ctx.ellipse(x + s * 0.1 + Math.cos(a - 2.4) * s * 0.14, y - s * 0.4 + Math.sin(a - 2.4) * s * 0.06, s * l * 0.5, s * 0.06, a - 2.4, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = rgba(C.aqua, 0.85); ctx.beginPath(); ctx.moveTo(x - s * 0.52, y + s * 0.12);
  for (let i = 0; i <= 20; i++) { const xx = x - s * 0.52 + i * s * 0.052; ctx.lineTo(xx, y + s * 0.1 + Math.sin(i * 1.2 + t * 2) * s * 0.025); }
  ctx.lineTo(x + s * 0.52, y + s * 0.4); ctx.lineTo(x - s * 0.52, y + s * 0.4); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function iconCheck(x, y, s, col = C.act) {
  ctx.save(); circle(x, y, s * 0.46, col);
  stroke(s * 0.12, '#FFFFFF'); ctx.beginPath(); ctx.moveTo(x - s * 0.22, y + s * 0.02); ctx.lineTo(x - s * 0.06, y + s * 0.18); ctx.lineTo(x + s * 0.24, y - s * 0.16); ctx.stroke();
  ctx.restore();
}
function iconCross(x, y, s, col = C.red) {
  ctx.save(); circle(x, y, s * 0.46, col);
  stroke(s * 0.12, '#FFFFFF'); ctx.beginPath(); ctx.moveTo(x - s * 0.18, y - s * 0.18); ctx.lineTo(x + s * 0.18, y + s * 0.18); ctx.moveTo(x + s * 0.18, y - s * 0.18); ctx.lineTo(x - s * 0.18, y + s * 0.18); ctx.stroke();
  ctx.restore();
}
function iconWarn(x, y, s, col = C.red) {
  ctx.save(); ctx.fillStyle = col; stroke(s * 0.1, col);
  poly([[x, y - s * 0.42], [x + s * 0.48, y + s * 0.38], [x - s * 0.48, y + s * 0.38]]); ctx.fill(); ctx.stroke();
  txt('!', x, y + s * 0.08, { s: s * 0.6, w: 900, c: '#FFFFFF', al: 'center' });
  ctx.restore();
}
function molCO2(x, y, s, a = 1) {   // CO2 分子
  A(a, () => {
    circle(x - s * 0.62, y, s * 0.36, '#F07B7B', '#FFFFFF', s * 0.06); circle(x + s * 0.62, y, s * 0.36, '#F07B7B', '#FFFFFF', s * 0.06);
    circle(x, y, s * 0.44, '#6B7884', '#FFFFFF', s * 0.06);
    txt('C', x, y + 1, { s: s * 0.5, w: 900, c: '#FFFFFF', al: 'center' });
  });
}
function molCH4(x, y, s) {   // メタン分子
  stroke(s * 0.08, C.grayD);
  const hs = [[-0.75, -0.55], [0.75, -0.55], [-0.75, 0.6], [0.75, 0.6]];
  hs.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + a * s, y + b * s); ctx.stroke(); });
  hs.forEach(([a, b]) => { circle(x + a * s, y + b * s, s * 0.26, '#FFFFFF', C.grayD, s * 0.06); txt('H', x + a * s, y + b * s + 1, { s: s * 0.3, w: 900, c: C.grayD, al: 'center' }); });
  circle(x, y, s * 0.42, '#5E6C78'); txt('C', x, y + 1, { s: s * 0.45, w: 900, c: '#FFFFFF', al: 'center' });
}
function tree(x, y, s, col = '#3FA66B') {
  ctx.fillStyle = '#8A6A45'; ctx.fillRect(x - s * 0.06, y - s * 0.3, s * 0.12, s * 0.3);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - s * 1.0); ctx.lineTo(x + s * 0.32, y - s * 0.28); ctx.lineTo(x - s * 0.32, y - s * 0.28); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix(col, '#FFFFFF', 0.15); ctx.beginPath(); ctx.moveTo(x, y - s * 1.0); ctx.lineTo(x + s * 0.32, y - s * 0.28); ctx.lineTo(x, y - s * 0.28); ctx.closePath(); ctx.fill();
}
function iconDAC(x, y, s, t = 0) {   // 空気から CO2 を集める装置
  ctx.save(); ctx.fillStyle = '#FFFFFF'; stroke(s * 0.04);
  rr(x - s * 0.5, y - s * 0.4, s, s * 0.8, s * 0.06); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const fx = x - s * 0.3 + i * s * 0.3, fy = y - s * 0.1;
    circle(fx, fy, s * 0.12, C.pale, C.navy, s * 0.03);
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(t * 5 + i); stroke(s * 0.035, C.aquaD);
    for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.1, 0); ctx.stroke(); }
    ctx.restore();
  }
  ctx.fillStyle = C.pale2; rr(x - s * 0.42, y + s * 0.12, s * 0.84, s * 0.18, s * 0.03); ctx.fill();
  ctx.restore();
}
function ground(x, y, w, h, label) {   // 地中の地層
  ctx.save(); rr(x, y, w, h, 14); ctx.clip();
  const cols = ['#D9C7A6', '#C9B38C', '#B59C74', '#A08765'];
  cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x, y + h * i / 4, w, h / 4 + 1); });
  ctx.restore();
  if (label) txt(label, x + w - 16, y + h - 26, { s: 26, w: 900, c: '#5E4A2E', al: 'right' });
}
function iconHouse(x, y, s, fill = '#FFFFFF') {
  ctx.save(); ctx.fillStyle = fill; stroke(s * 0.06);
  poly([[x - s * 0.4, y + s * 0.42], [x - s * 0.4, y - s * 0.05], [x, y - s * 0.4], [x + s * 0.4, y - s * 0.05], [x + s * 0.4, y + s * 0.42]]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.pale2; stroke(s * 0.05); rr(x - s * 0.1, y + s * 0.14, s * 0.2, s * 0.28, 3); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function waves(x, y, w, h, t, col = C.aqua, a = 0.8) {
  ctx.save(); ctx.fillStyle = rgba(col, a); ctx.beginPath(); ctx.moveTo(x, y);
  for (let i = 0; i <= 40; i++) { const xx = x + i * w / 40; ctx.lineTo(xx, y + Math.sin(i * 0.9 + t * 2.2) * 5); }
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill(); ctx.restore();
}
function coral(x, y, s, col, kind = 0) {
  ctx.save(); ctx.fillStyle = col; stroke(s * 0.05, mix(col, '#000000', 0.12));
  if (kind === 0) {   // 枝サンゴ
    const br = (x0, y0, ang, len, d) => { const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len; ctx.lineWidth = s * 0.11 * (1 - d * 0.22); ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); if (d < 3) { br(x1, y1, ang - 0.45, len * 0.72, d + 1); br(x1, y1, ang + 0.45, len * 0.72, d + 1); } else circle(x1, y1, s * 0.05, col); };
    br(x, y, -Math.PI / 2, s * 0.34, 0);
  } else if (kind === 1) {   // 丸いサンゴ（こんもりした形に点もよう）
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.36, s * 0.3, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mix(col, '#000000', 0.14);
    [[-0.2, -0.08], [0, -0.16], [0.18, -0.07], [-0.08, -0.04], [0.1, -0.2], [-0.24, -0.18], [0.25, -0.16]].forEach(([a, b]) => circle(x + a * s, y + b * s, s * 0.025, mix(col, '#FFFFFF', 0.45)));
  } else {   // 扇形
    ctx.beginPath(); ctx.moveTo(x, y); for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.15 + i * 0.7 / 12); ctx.lineTo(x + Math.cos(a) * s * 0.48, y + Math.sin(a) * s * 0.48 * (0.85 + 0.15 * Math.sin(i * 2))); } ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function fish(x, y, s, col = C.neg, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  poly([[-s * 0.34, 0], [-s * 0.6, -s * 0.18], [-s * 0.6, s * 0.18]]); ctx.fill();
  circle(s * 0.24, -s * 0.04, s * 0.04, '#FFFFFF');
  ctx.restore();
}
function iconUmbrella(x, y, s, col = C.act) {
  ctx.save(); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * 0.05); ctx.quadraticCurveTo(x - s * 0.48, y - s * 0.5, x, y - s * 0.52); ctx.quadraticCurveTo(x + s * 0.48, y - s * 0.5, x + s * 0.5, y - s * 0.05);
  for (let i = 3; i >= 0; i--) { const a = x - s * 0.5 + (i + 0.5) * s * 0.25; ctx.quadraticCurveTo(a + s * 0.125, y - s * 0.16, a - s * 0.125 + (i === 0 ? 0 : 0), y - s * 0.05); }
  ctx.closePath(); ctx.fill();
  stroke(s * 0.06, C.navy); ctx.beginPath(); ctx.moveTo(x, y - s * 0.1); ctx.lineTo(x, y + s * 0.38); ctx.arc(x - s * 0.1, y + s * 0.38, s * 0.1, 0, Math.PI); ctx.stroke();
  ctx.restore();
}
function iconHandCoin(x, y, s) {   // 被害を補う（支える手とお金）
  ctx.save(); ctx.fillStyle = '#FFFFFF'; stroke(s * 0.05);
  ctx.beginPath(); ctx.moveTo(x - s * 0.5, y + s * 0.2); ctx.quadraticCurveTo(x - s * 0.2, y + s * 0.05, x + s * 0.1, y + s * 0.12); ctx.lineTo(x + s * 0.42, y + s * 0.02);
  ctx.quadraticCurveTo(x + s * 0.52, y + s * 0.05, x + s * 0.45, y + s * 0.15); ctx.lineTo(x + s * 0.1, y + s * 0.38); ctx.lineTo(x - s * 0.5, y + s * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  circle(x - s * 0.02, y - s * 0.2, s * 0.2, C.gold, '#C99400', s * 0.04);
  ctx.restore();
}
function iconWeight(x, y, s, col = C.navy) {
  ctx.save(); stroke(s * 0.08, col); ctx.beginPath(); ctx.arc(x, y - s * 0.28, s * 0.14, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = col; poly([[x - s * 0.3, y - s * 0.18], [x + s * 0.3, y - s * 0.18], [x + s * 0.4, y + s * 0.3], [x - s * 0.4, y + s * 0.3]]); ctx.fill();
  ctx.restore();
}
function iconCow(x, y, s) {
  ctx.save(); ctx.fillStyle = '#FFFFFF'; stroke(s * 0.045);
  rr(x - s * 0.42, y - s * 0.2, s * 0.7, s * 0.36, s * 0.14); ctx.fill(); ctx.stroke();
  rr(x + s * 0.2, y - s * 0.32, s * 0.28, s * 0.24, s * 0.1); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.navy; [[-0.25, -0.08, 0.09], [0.0, 0.02, 0.07]].forEach(([a, b, r]) => circle(x + a * s, y + b * s, r * s, C.navy));
  stroke(s * 0.06); [-0.34, -0.2, 0.06, 0.18].forEach(a => { ctx.beginPath(); ctx.moveTo(x + a * s, y + s * 0.16); ctx.lineTo(x + a * s, y + s * 0.4); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(x + s * 0.24, y - s * 0.32); ctx.lineTo(x + s * 0.2, y - s * 0.42); ctx.moveTo(x + s * 0.44, y - s * 0.32); ctx.lineTo(x + s * 0.48, y - s * 0.42); ctx.stroke();
  ctx.restore();
}
function iconPaddy(x, y, s) {
  ctx.save(); ctx.fillStyle = rgba(C.aqua, 0.55); rr(x - s * 0.5, y + s * 0.05, s, s * 0.3, s * 0.06); ctx.fill();
  stroke(s * 0.04, C.act);
  for (let i = 0; i < 5; i++) { const xx = x - s * 0.4 + i * s * 0.2; ctx.beginPath(); ctx.moveTo(xx, y + s * 0.2); ctx.lineTo(xx - s * 0.07, y - s * 0.22); ctx.moveTo(xx, y + s * 0.2); ctx.lineTo(xx, y - s * 0.3); ctx.moveTo(xx, y + s * 0.2); ctx.lineTo(xx + s * 0.07, y - s * 0.22); ctx.stroke(); }
  ctx.restore();
}
function iconGasField(x, y, s, t = 0) {
  ctx.save(); stroke(s * 0.045);
  ctx.beginPath(); ctx.moveTo(x - s * 0.28, y + s * 0.42); ctx.lineTo(x - s * 0.06, y - s * 0.4); ctx.lineTo(x + s * 0.06, y - s * 0.4); ctx.lineTo(x + s * 0.28, y + s * 0.42);
  ctx.moveTo(x - s * 0.2, y + s * 0.12); ctx.lineTo(x + s * 0.2, y + s * 0.12); ctx.moveTo(x - s * 0.13, y - s * 0.12); ctx.lineTo(x + s * 0.13, y - s * 0.12);
  ctx.moveTo(x - s * 0.2, y + s * 0.12); ctx.lineTo(x + s * 0.13, y - s * 0.12); ctx.moveTo(x + s * 0.2, y + s * 0.12); ctx.lineTo(x - s * 0.13, y - s * 0.12); ctx.stroke();
  // 炎
  const fl = 1 + 0.08 * Math.sin(t * 9);
  ctx.fillStyle = '#F29A2E'; ctx.beginPath(); ctx.moveTo(x + s * 0.34, y - s * 0.05); ctx.quadraticCurveTo(x + s * 0.22, y - s * 0.3 * fl, x + s * 0.38, y - s * 0.48 * fl); ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.25 * fl, x + s * 0.34, y - s * 0.05); ctx.fill();
  stroke(s * 0.045); ctx.beginPath(); ctx.moveTo(x + s * 0.06, y + s * 0.3); ctx.lineTo(x + s * 0.34, y + s * 0.3); ctx.lineTo(x + s * 0.34, y - s * 0.02); ctx.stroke();
  ctx.restore();
}
function iconOil(x, y, s) {   // 産油国（油の滴とやぐら）
  iconGasField(x - s * 0.1, y, s * 0.9, 0);
  ctx.save(); ctx.fillStyle = '#2B2F36'; ctx.beginPath(); ctx.moveTo(x + s * 0.4, y - s * 0.05); ctx.quadraticCurveTo(x + s * 0.58, y + s * 0.2, x + s * 0.4, y + s * 0.32); ctx.quadraticCurveTo(x + s * 0.22, y + s * 0.2, x + s * 0.4, y - s * 0.05); ctx.fill(); ctx.restore();
}
function iconCalendar(x, y, s, col = C.red) {
  ctx.save(); ctx.fillStyle = '#FFFFFF'; stroke(s * 0.05);
  rr(x - s * 0.42, y - s * 0.36, s * 0.84, s * 0.78, s * 0.08); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; rr(x - s * 0.42, y - s * 0.36, s * 0.84, s * 0.2, s * 0.08); ctx.fill();
  ctx.fillStyle = C.pale2; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) rr(x - s * 0.32 + c * s * 0.17, y - s * 0.06 + r * s * 0.15, s * 0.11, s * 0.1, 2), ctx.fill();
  ctx.restore();
}
function iconMagnifier(x, y, s, col = C.navy) {
  ctx.save(); circle(x, y, s * 0.3, 'rgba(255,255,255,0.55)', col, s * 0.07);
  stroke(s * 0.1, col); ctx.beginPath(); ctx.moveTo(x + s * 0.22, y + s * 0.22); ctx.lineTo(x + s * 0.46, y + s * 0.46); ctx.stroke(); ctx.restore();
}
function iconTable(x, y, s) {   // 会議の円卓（人は描かない）
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, s * 0.5, s * 0.3, 0, 0, Math.PI * 2); ctx.fillStyle = C.pale2; ctx.fill(); stroke(s * 0.05); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.fillStyle = '#FFFFFF'; rr(x + Math.cos(a) * s * 0.5 - s * 0.07, y + Math.sin(a) * s * 0.3 - s * 0.05, s * 0.14, s * 0.1, 2); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function iconIce(x, y, s, melt = 0) {
  ctx.save(); ctx.fillStyle = '#EAF7FD'; stroke(s * 0.04, C.aquaD);
  poly([[x - s * 0.5, y + s * 0.25], [x - s * 0.38, y - s * 0.2], [x - s * 0.1, y - s * 0.32], [x + s * 0.22, y - s * 0.26], [x + s * 0.42, y - s * 0.1], [x + s * 0.5, y + s * 0.25]]); ctx.fill(); ctx.stroke();
  ctx.restore();
}
