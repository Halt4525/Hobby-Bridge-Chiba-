/* =========================================================
   1.5℃目標とオーバーシュートへの対応（16:9・11シーン・音声なし）
   drawFrame(t) で t 秒の1コマを描く。
   画面の数字は依頼文の値だけ（変更・丸め・追加なし。年を添える）。
   時刻はすべて timeline.js（script.json から計算）に合わせる。
   画面の割り当て：上 0〜84 見出し／104〜284 キーワードカード／312〜900 図／下 字幕（2行まで）
   ========================================================= */
const SUB = {}; TL.subs.forEach(s => (SUB[s.id] = s));
const SS = id => SUB[id].s, SE = id => SUB[id].e;
const MID = (id, f) => lerp(SS(id), SE(id), f);
const SC = n => TL.scenes[n - 1];
const CARD_Y = 104;

/* ---------- 宇宙から見た地球（d3-geo の正射図法） ---------- */
const globeProj = d3.geoOrthographic().clipAngle(90).precision(0.3);
const globePath = d3.geoPath(globeProj, ctx);
const GRAT = d3.geoGraticule10();
function drawGlobe(cx, cy, R, lon, lat, warm = 0) {
  ctx.save();
  let g = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.22);
  g.addColorStop(0, rgba(C.aqua, 0.42)); g.addColorStop(1, rgba(C.aqua, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.22, 0, Math.PI * 2); ctx.fill();
  if (warm > 0) { g = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.16); g.addColorStop(0, rgba('#F2894B', 0.38 * warm)); g.addColorStop(1, rgba('#F2894B', 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.16, 0, Math.PI * 2); ctx.fill(); }
  const og = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.42, R * 0.08, cx, cy, R);
  og.addColorStop(0, '#A9E2F8'); og.addColorStop(0.55, '#45B3E4'); og.addColorStop(1, '#1E80BC');
  ctx.fillStyle = og; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  globeProj.scale(R).translate([cx, cy]).rotate([-lon, -lat]);
  ctx.beginPath(); globePath(GRAT); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); globePath(GEO.land); ctx.fillStyle = '#B5E3B9'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.2; ctx.stroke();
  const sh = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.02);
  sh.addColorStop(0, 'rgba(255,255,255,0.28)'); sh.addColorStop(0.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(10,60,100,0.22)');
  ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/* =========================================================
   シーン1　つかみ：宇宙から見た地球と温度計
   ========================================================= */
function sc1(t) {
  // 背景：白地にうすい水色の円（宇宙から見た雰囲気）
  const bgk = ctx.createRadialGradient(560, 560, 200, 560, 560, 760);
  bgk.addColorStop(0, C.pale); bgk.addColorStop(1, 'rgba(227,244,252,0)');
  ctx.fillStyle = bgk; ctx.fillRect(0, 84, W, H - 84);
  const r = rng(3);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = 100 + r() * 800, s = 1 + r() * 2.2; A(0.35 + 0.3 * Math.sin(t * 1.3 + i), () => circle(x, y, s, C.line)); }
  const TX = 1290, Y = v => 780 - v * 340;
  const lv = 1.37 * ease(P(t, SS('1a') + 0.4, SS('1a') + 3.2));
  drawGlobe(560, 565, 290, 150 - t * 2.4, 18, clamp(lv / 1.37) * 0.8 + 0.4 * P(t, SS('1c'), SS('1c') + 1.5));
  // 温度計
  ctx.save();
  rr(TX - 30, 150, 60, 700, 30); ctx.fillStyle = '#FFFFFF'; ctx.fill(); stroke(5, C.navy); ctx.stroke();
  circle(TX, 835, 54, '#FFFFFF', C.navy, 5);
  circle(TX, 835, 40, C.red);
  ctx.fillStyle = C.red; rr(TX - 14, Y(lv), 28, 835 - Y(lv), 12); ctx.fill();
  stroke(3, C.mute); for (let i = 0; i <= 18; i++) { const y = 790 - i * 34; if (y < 175) break; ctx.beginPath(); ctx.moveTo(TX - 30, y); ctx.lineTo(TX - (i % 5 === 0 ? 50 : 42), y); ctx.stroke(); }
  ctx.restore();
  // 1.37℃（2025年）
  A(ap(t, SS('1a') + 2.6, 0.6), () => {
    stroke(4, C.navy); ctx.beginPath(); ctx.moveTo(TX + 32, Y(1.37)); ctx.lineTo(TX + 70, Y(1.37)); ctx.stroke();
    txt('1.37℃', TX + 84, Y(1.37) + 4, { s: 96, w: 900, c: C.navy });
    txt('2025年', TX + 88, Y(1.37) + 84, { s: 36, w: 900, c: C.aquaD });
    txt('人間活動による温暖化', TX + 88, Y(1.37) + 130, { s: 30, w: 700, c: C.sub });
  });
  // 1.5℃の赤い点線
  A(ap(t, SS('1a') + 3.4, 0.6), () => {
    dash(TX - 150, Y(1.5), TX + 40, Y(1.5), C.red, 5, [14, 9]);
    txt('1.5℃', TX - 162, Y(1.5) - 2, { s: 56, w: 900, c: C.red, al: 'right' });
  });
  // 1b：今のペースなら 2030年ごろ
  const kb = ap(t, SS('1b') + 0.2, 0.6);
  A(kb, () => {
    const top = lerp(Y(1.37), Y(1.5), ease(P(t, SS('1b') + 0.4, SS('1b') + 2.2)));
    ctx.save(); ctx.setLineDash([8, 6]); rr(TX - 14, top, 28, Y(1.37) - top + 6, 10); ctx.fillStyle = rgba(C.red, 0.3); ctx.fill(); stroke(3, C.red); ctx.stroke(); ctx.restore();
    txt('2030年ごろ', TX - 162, Y(1.5) + 60, { s: 42, w: 900, c: C.navy, al: 'right' });
    txt('今のペースが続けば', TX - 162, Y(1.5) + 108, { s: 28, w: 700, c: C.sub, al: 'right' });
  });
  // 1c：超えたら？
  A(ap(t, SS('1c') + 0.1, 0.6), () => {
    const top = lerp(Y(1.5), Y(1.68), ease(P(t, SS('1c') + 0.2, SS('1c') + 1.6)));
    ctx.save(); ctx.setLineDash([8, 6]); rr(TX - 14, top, 28, Y(1.5) - top + 6, 10); ctx.fillStyle = rgba(C.red, 0.18); ctx.fill(); stroke(3, C.red); ctx.stroke(); ctx.restore();
    const pk = 1 + 0.06 * Math.sin(t * 4);
    ctx.save(); ctx.translate(TX + 150, 200); ctx.scale(pk, pk); circle(0, 0, 52, '#FFFFFF', C.red, 5); txt('？', 0, 4, { s: 64, w: 900, c: C.red, al: 'center' }); ctx.restore();
  });
  // 1d：タイトル
  const kt = ap(t, SS('1d') - 0.15, 0.8);
  A(kt, () => {
    ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fillRect(0, 84, W, H - 84);
    ctx.save(); ctx.translate(0, (1 - kt) * 24);
    card(290, 300, 1340, 380, { bd: C.aqua, lw: 3, r: 30 });
    pill(960, 370, '模擬国連 COP ｜ 議題', { s: 30, h: 60, bg: C.pale, c: C.aquaD, al: 'center' });
    txt('1.5℃目標と', 960, 480, { s: 92, w: 900, c: C.navy, al: 'center' });
    txt('オーバーシュートへの対応', 960, 594, { s: 92, w: 900, c: C.navy, al: 'center' });
    [C.sci, C.act, C.neg].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(810 + i * 100, 650, 100, 7); });
    ctx.restore();
  });
}

/* =========================================================
   円卓（人物は描かず、国旗の札だけ）
   ========================================================= */
function roundTable(cx, cy, rx, ry, o = {}) {
  const fw = o.fw || 60;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy + 14, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(23,58,94,0.08)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  const g = ctx.createLinearGradient(0, cy - ry, 0, cy + ry); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, C.pale2);
  ctx.fillStyle = g; ctx.fill(); stroke(4, C.aquaD); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.62, ry * 0.58, 0, 0, Math.PI * 2); stroke(2, C.line); ctx.stroke();
  ctx.restore();
  const pos = [];
  ALL13.forEach((code, i) => {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 13;
    const x = cx + Math.cos(a) * (rx + (o.dx ?? 100)), y = cy + Math.sin(a) * (ry + (o.dy ?? 80));
    pos.push([x, y]);
    const k = o.k ? o.k(i) : 1;
    A(k, () => {
      ctx.fillStyle = '#FFFFFF'; rr(x - fw / 2 - 6, y - fw / 3 - 6, fw + 12, fw * 2 / 3 + 12, 8); ctx.fill(); stroke(2, C.line); ctx.stroke();
      flag(code, x - fw / 2, y - fw / 3, fw);
      txt(NAME[code], x, y + fw / 3 + 20, { s: o.ns || 18, w: 700, c: C.navy, al: 'center', stroke: 5 });
    });
  });
  return pos;
}

/* =========================================================
   シーン2　基本のキーワード：COP・パリ協定・1.5℃目標・IPCC と年表
   ========================================================= */
const TLN = [
  { x: 220, up: true, yr: '1996年', title: 'EUが2℃を目標に', icon: (x, y) => flag('eu', x - 32, y - 21, 64) },
  { x: 500, up: false, yr: '2009年', title: '島国が「1.5 to stay alive」', icon: (x, y, t) => iconIsland(x, y + 4, 70, t) },
  { x: 780, up: true, yr: '2015年', title: 'パリ協定', icon: (x, y) => iconDoc(x, y, 58, { check: C.neg }) },
  { x: 1060, up: false, yr: '2018年', title: 'IPCC特別報告書', icon: (x, y) => iconBook(x, y, 58) },
  { x: 1340, up: true, yr: '2021年', title: 'グラスゴー合意', icon: (x, y) => iconDoc(x, y, 58) },
  { x: 1620, up: false, yr: '2025年', title: '国際司法裁判所', icon: (x, y) => iconCourt(x, y + 2, 64) },
];
function sc2(t) {
  const s0 = SC(2).start;
  // 2a：COP（国際会議）
  const kA = ap(t, s0 + 0.2, 0.7) * gone(t, SS('2b') + 0.1, 0.45);
  A(kA, () => {
    roundTable(960, 610, 330, 130, { fw: 62, dx: 105, dy: 82, k: i => ap(t, s0 + 0.5 + i * 0.12, 0.4) });
    txt('COP', 960, 590, { s: 84, w: 900, c: C.neg, al: 'center' });
    txt('気候変動の国際会議', 960, 652, { s: 28, w: 700, c: C.navy, al: 'center' });
  });
  // 2b〜：年表
  const kB = ap(t, SS('2b') - 0.05, 0.5);
  if (kB <= 0) return;
  A(kB, () => {
    const AY = 610;
    const ka = ease(P(t, SS('2b'), SS('2b') + 1.0));
    stroke(8, C.pale2); ctx.beginPath(); ctx.moveTo(120, AY); ctx.lineTo(lerp(120, 1800, ka), AY); ctx.stroke();
    if (ka > 0.98) { ctx.fillStyle = C.pale2; poly([[1800, AY - 16], [1828, AY], [1800, AY + 16]]); ctx.fill(); }
    const lit = [SS('2e') + 0.2, SS('2e') + 0.9, SS('2b') + 0.5, SS('2f') + 0.2, SS('2g') + 0.1, SS('2g') + 1.0];
    const focus = [[SS('2e'), SS('2f')], [SS('2e'), SS('2f')], [SS('2b') + 0.5, SS('2d') + 1.5], [SS('2f'), SS('2g')], [SS('2g'), SS('2g') + 2.2], [SS('2g') + 1.0, SC(2).end]];
    // 進んだところまで水色の線
    const lastLit = Math.max(...TLN.map((n, i) => (t >= lit[i] ? n.x : 0)));
    if (lastLit > 0) { stroke(8, C.aqua); ctx.beginPath(); ctx.moveTo(120, AY); ctx.lineTo(Math.min(lastLit, lerp(120, 1800, ka)), AY); ctx.stroke(); }
    TLN.forEach((n, i) => {
      const kp = ap(t, SS('2b') + 0.3 + i * 0.15, 0.45);
      if (kp <= 0) return;
      const on = P(t, lit[i], lit[i] + 0.5);
      const fo = t >= focus[i][0] && t < focus[i][1] ? 1 : 0;
      const alpha = lerp(0.45, 1, on);
      A(kp * alpha, () => {
        const y0 = AY, r = 50;
        if (fo) { const ph = frac((t - focus[i][0]) * 0.8); A(1 - ph, () => circle(n.x, y0, r + 6 + ph * 34, null, C.aqua, 4)); }
        circle(n.x, y0, r, fo ? C.pale : '#FFFFFF', on > 0.5 ? C.aquaD : C.gray, 5);
        n.icon(n.x, y0, t);
        // ラベル
        const L = [{ t: n.yr, s: 40, w: 900, c: C.navy }, { t: n.title, s: 30, w: 800, c: C.navy }];
        if (i === 1) L.push({ t: '『2℃では生き残れない』', s: 28, w: 900, c: C.red, k: ap(t, SS('2e') + 1.0) });
        if (i === 2) { L.push({ t: '2℃より十分低く', s: 27, w: 700, c: C.aquaD, k: ap(t, SS('2b') + 1.3) }); L.push({ t: '1.5℃に抑える努力', s: 27, w: 900, c: C.aquaD, k: ap(t, SS('2c') + 0.2) }); }
        if (i === 3) L.push({ t: '科学で裏付け', s: 28, w: 900, c: C.sci, k: ap(t, SS('2f') + 1.0) });
        if (i === 5) L.push({ t: '1.5℃は『主たる温度目標』', s: 28, w: 900, c: C.red, k: ap(t, SS('2g') + 1.6) });
        const gap = 46;
        if (n.up) {
          const yLast = AY - r - 40; let y = yLast - (L.length - 1) * gap;
          stroke(3, C.line); ctx.beginPath(); ctx.moveTo(n.x, AY - r - 4); ctx.lineTo(n.x, yLast + 20); ctx.stroke();
          L.forEach(l => { A(l.k ?? 1, () => txt(l.t, n.x, y, { s: l.s, w: l.w, c: l.c, al: 'center', stroke: 6 })); y += gap; });
        } else {
          let y = AY + r + 44;
          stroke(3, C.line); ctx.beginPath(); ctx.moveTo(n.x, AY + r + 4); ctx.lineTo(n.x, y - 22); ctx.stroke();
          L.forEach(l => { A(l.k ?? 1, () => txt(l.t, n.x, y, { s: l.s, w: l.w, c: l.c, al: 'center', stroke: 6 })); y += gap; });
        }
      });
    });
    // 2d：1.5℃は「安全な温度」として決まった数字ではない
    A(ap(t, SS('2d') + 0.2) * gone(t, SS('2f'), 0.4), () => pill(960, 864, '1.5℃は「安全な温度」として決まった数字ではない', { s: 32, h: 66, bg: '#FFFFFF', bd: C.red, c: C.red, al: 'center', icon: (x, y, s) => iconWarn(x, y, s * 0.9) }));
  });
}

/* =========================================================
   シーン3　0.5℃の差とティッピング・ポイント
   ========================================================= */
const T1 = [
  { lab: ['サンゴ礁'], v1: '70〜90%減少', v2: '99%超が失われる', b1: [0.7, 0.9], b2: [0.99, 0.99] },
  { lab: ['5年に1回以上の深刻な熱波に', 'さらされる人'], v1: '世界人口の14%', v2: '37%', b1: [0.14, 0.14], b2: [0.37, 0.37] },
  { lab: ['夏の北極海の海氷が', '消える頻度'], v1: '100年に1回程度', v2: '少なくとも10年に1回' },
  { lab: ['海の漁獲量の減少'], v1: '約150万トン', v2: '約300万トン', b1: [0.5, 0.5], b2: [1, 1] },
  { lab: ['CO2の実質ゼロが', '必要な時期'], v1: '2050年ごろ', v2: '2075年ごろ' },
];
const CORALS = [
  { x: 1255, k: 1, c: '#FF7F7F', s: 120 }, { x: 1330, k: 0, c: '#B57EDC', s: 150 }, { x: 1420, k: 2, c: '#FFB347', s: 130 },
  { x: 1500, k: 1, c: '#5FD3B5', s: 105 }, { x: 1575, k: 0, c: '#FF6FAE', s: 165 }, { x: 1665, k: 2, c: '#F5C842', s: 120 },
  { x: 1735, k: 0, c: '#FF8C69', s: 140 }, { x: 1800, k: 1, c: '#C98BE0', s: 110 }, { x: 1460, k: 0, c: '#FF9AA2', s: 110 },
];
function sc3(t) {
  // ---- 左：比較表（IPCC 1.5℃特別報告書 2018年ほか） ----
  A(ap(t, SC(3).start + 0.2), () => {
    txt('1.5℃と2℃の違い', 80, 346, { s: 40, w: 900 });
    txt('IPCC「1.5℃特別報告書」（2018年）ほか', 80, 392, { s: 24, w: 700, c: C.sub });
    pill(720, 444, '1.5℃', { s: 32, h: 56, bg: '#F29A2E', c: '#FFFFFF', al: 'center' });
    pill(1010, 444, '2℃', { s: 32, h: 56, bg: C.red, c: '#FFFFFF', al: 'center' });
    const y0 = 482, rh = 84;
    const rev = [[SS('3b') + 0.4, MID('3b', 0.5)], [SS('3c') + 0.4, MID('3c', 0.55)], [SS('3d') + 0.3, SS('3d') + 0.8], [SS('3d') + 1.1, SS('3d') + 1.6], [SS('3d') + 1.9, SS('3d') + 2.4]];
    const hl = [[SS('3b'), SE('3b')], [SS('3c'), SE('3c')]];
    T1.forEach((r, i) => {
      const y = y0 + i * rh, cy = y + 39;
      rr(70, y, 1085, rh - 6, 12); ctx.fillStyle = i % 2 ? '#FFFFFF' : C.tint; ctx.fill();
      if (hl[i] && t >= hl[i][0] && t < hl[i][1]) A(ap(t, hl[i][0], 0.4), () => { rr(70, y, 1085, rh - 6, 12); stroke(4, C.aqua); ctx.stroke(); });
      if (r.lab.length === 1) txt(r.lab[0], 96, cy, { s: 28, w: 800 });
      else r.lab.forEach((l, j) => txt(l, 96, cy - 16 + j * 34, { s: 25, w: 800 }));
      [[720, r.v1, r.b1, '#F29A2E', rev[i][0]], [1010, r.v2, r.b2, C.red, rev[i][1]]].forEach(([x, v, b, col, t0]) => {
        const k = ap(t, t0, 0.5); if (k <= 0) return;
        A(k, () => {
          const fs = tw(v, 30, 900) > 270 ? 26 : 30;
          txt(v, x, b ? cy - 14 : cy, { s: fs, w: 900, c: C.navy, al: 'center' });
          if (b) {
            const bx = x - 125, bw = 250, gk = ease(P(t, t0, t0 + 1.0));
            rr(bx, cy + 16, bw, 12, 6); ctx.fillStyle = C.grayL; ctx.fill();
            if (b[1] > b[0]) { rr(bx, cy + 16, bw * b[1] * gk, 12, 6); ctx.fillStyle = rgba(col, 0.4); ctx.fill(); }
            rr(bx, cy + 16, Math.max(6, bw * b[0] * gk), 12, 6); ctx.fillStyle = col; ctx.fill();
          }
        });
      });
    });
  });
  // ---- 右のパネル ----
  const RX = 1190, RY = 312, RW = 670, RH = 588;
  panel(RX, RY, RW, RH);
  ctx.save(); rr(RX, RY, RW, RH, 22); ctx.clip();
  // 3a：0.5℃の差
  A(ap(t, SC(3).start + 0.3) * gone(t, SS('3b') + 0.1, 0.45), () => {
    const Y = v => 790 - v * 200;
    [[1360, 1.5, '#F29A2E', '1.5℃'], [1640, 2.0, C.red, '2℃']].forEach(([x, v, col, lab]) => {
      const k = ease(P(t, SC(3).start + 0.5, SC(3).start + 2.0));
      rr(x - 26, 360, 52, 460, 26); ctx.fillStyle = '#FFFFFF'; ctx.fill(); stroke(4); ctx.stroke();
      circle(x, 830, 44, '#FFFFFF', C.navy, 4); circle(x, 830, 32, col);
      ctx.fillStyle = col; rr(x - 12, Y(v * k), 24, 830 - Y(v * k), 10); ctx.fill();
      txt(lab, x + 46, Y(v), { s: 44, w: 900, c: col });
    });
    const k2 = ap(t, SC(3).start + 2.2, 0.6);
    A(k2, () => {
      dash(1386, Y(1.5), 1560, Y(1.5), C.grayD, 3, [8, 7]); dash(1520, Y(2.0), 1614, Y(2.0), C.grayD, 3, [8, 7]);
      arrow2(1540, Y(1.5) - 4, 1540, Y(2.0) + 4, C.navy, 5, 16);
      txt('わずか', 1500, Y(1.75) - 22, { s: 26, w: 700, c: C.sub, al: 'right' });
      txt('0.5℃', 1500, Y(1.75) + 18, { s: 44, w: 900, c: C.navy, al: 'right' });
    });
  });
  // 3b：サンゴ（鮮やか → 白くなる）
  A(ap(t, SS('3b') - 0.1) * gone(t, SS('3c') + 0.1, 0.45), () => {
    const wg = ctx.createLinearGradient(0, RY, 0, RY + RH); wg.addColorStop(0, '#DFF3FC'); wg.addColorStop(1, '#9FD6F0');
    ctx.fillStyle = wg; ctx.fillRect(RX, RY, RW, RH);
    ctx.fillStyle = '#EFE1BE'; ctx.beginPath(); ctx.moveTo(RX, 840); for (let i = 0; i <= 20; i++) ctx.lineTo(RX + i * RW / 20, 836 + Math.sin(i * 1.7) * 8); ctx.lineTo(RX + RW, RY + RH); ctx.lineTo(RX, RY + RH); ctx.closePath(); ctx.fill();
    const tA = SS('3b') + 1.2, tB = MID('3b', 0.55);
    const stage = t < tA ? 0 : t < tB ? 1 : 2;
    const order = [0, 1, 2, 3, 4, 5, 6, 8, 7];   // 1.5℃では7つが白く、2℃では残りも
    const alive = (i) => { const j = order.indexOf(i); return j < 7 ? 1 - P(t, tA + j * 0.18, tA + j * 0.18 + 0.8) : 1 - P(t, tB + (j - 7) * 0.3, tB + (j - 7) * 0.3 + 0.9); };
    const fa = 1 - P(t, tA, tB + 1.2);
    if (fa > 0) A(fa, () => { fish(1300 + frac(t * 0.05) * 500, 470, 46, '#FF9F43'); fish(1750 - frac(t * 0.04 + 0.3) * 500, 560, 38, '#4FA3E0', -1); fish(1450 + frac(t * 0.06 + 0.6) * 380, 640, 34, '#F7D046'); });
    CORALS.forEach((c, i) => coral(c.x, 840, c.s, mix('#F6F4EE', c.c, alive(i)), c.k));
    const lab = stage === 0 ? null : stage === 1 ? ['1.5℃', '70〜90%減少', '#F29A2E'] : ['2℃', '99%超が失われる', C.red];
    txt('サンゴ礁', RX + 34, RY + 46, { s: 32, w: 900 });
    if (lab) A(ap(t, stage === 1 ? tA : tB, 0.4), () => { pill(RX + 34, RY + 104, lab[0], { s: 32, h: 58, bg: lab[2], c: '#FFFFFF' }); txt(lab[1], RX + 34 + tw(lab[0], 32, 700) + 64, RY + 106, { s: 34, w: 900, c: C.navy, stroke: 6 }); });
  });
  // 3c：熱波にさらされる人（世界人口に占める割合を点で表す）
  A(ap(t, SS('3c') - 0.1) * gone(t, SS('3d') + 0.1, 0.45), () => {
    iconSunSmall(RX + RW - 70, RY + 62, 34, t);
    txt('5年に1回以上の深刻な熱波に', RX + 34, RY + 44, { s: 28, w: 900 });
    txt('さらされる人（世界人口の割合）', RX + 34, RY + 84, { s: 28, w: 900 });
    const tA = SS('3c') + 0.6, tB = MID('3c', 0.55);
    const n = t < tB ? Math.round(14 * ease(P(t, tA, tA + 1.0))) : 14 + Math.round(23 * ease(P(t, tB, tB + 1.2)));
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
      const i = r * 10 + c, x = RX + 75 + c * 58, y = RY + 150 + r * 41;
      const col = i < 14 && n > i ? '#F29A2E' : n > i ? C.red : C.pale2;
      ctx.fillStyle = col; circle(x, y - 9, 7, col); rr(x - 10, y, 20, 14, 6); ctx.fill();
    }
    const k1 = ap(t, tA, 0.4), k2 = ap(t, tB, 0.4);
    A(k1, () => pill(RX + 34, RY + RH - 40, '1.5℃：14%', { s: 28, h: 52, bg: '#F29A2E', c: '#FFFFFF' }));
    A(k2, () => pill(RX + 260, RY + RH - 40, '2℃：37%', { s: 28, h: 52, bg: C.red, c: '#FFFFFF' }));
  });
  // 3d・3e：ティッピング・ポイント
  A(ap(t, SS('3d') - 0.1), () => {
    const ox = RX + 80, oy = RY + RH - 70, gw = 540, gh = 400;
    stroke(4, C.grayD); ctx.beginPath(); ctx.moveTo(ox, oy - gh); ctx.lineTo(ox, oy); ctx.lineTo(ox + gw, oy); ctx.stroke();
    txt('被害', ox - 10, oy - gh - 26, { s: 28, w: 900, c: C.sub });
    txt('気温', ox + gw, oy + 32, { s: 28, w: 900, c: C.sub, al: 'right' });
    const u0 = 0.55, f = u => 110 * u + (u > u0 ? 1450 * Math.pow(u - u0, 2) : 0);
    A(ap(t, SS('3d') + 0.3), () => { dash(ox, oy, ox + gw, oy - 110 - 0, C.gray, 4, [12, 10]); txt('比例して増える？', ox + gw, oy - 30, { s: 24, w: 700, c: C.grayD, al: 'right' }); });
    const k = ease(P(t, SS('3d') + 0.8, SS('3d') + 3.6));
    const pts = []; for (let i = 0; i <= 80 * k; i++) { const u = i / 80; pts.push([ox + u * gw, oy - Math.min(gh - 10, f(u))]); }
    if (pts.length > 1) { stroke(8, C.red); polyline(pts); ctx.stroke(); }
    A(P(t, SS('3d') + 3.0, SS('3d') + 3.6), () => txt('急に悪化', ox + gw - 112, oy - 310, { s: 30, w: 900, c: C.red, al: 'right' }));
    const kt = ap(t, SS('3e') + 0.1, 0.6);
    A(kt, () => {
      const xu = ox + u0 * gw, yu = oy - f(u0);
      dash(xu, oy, xu, oy - gh + 20, C.sci, 4, [8, 8]);
      circle(xu, yu, 14, C.sci, '#FFFFFF', 4);
      pill(xu, oy - gh - 4, '境目＝ティッピング・ポイント', { s: 26, h: 50, bg: C.sci, c: '#FFFFFF', al: 'center' });
    });
  });
  ctx.restore();
  rr(RX, RY, RW, RH, 22); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
}
function iconSunSmall(x, y, r, t = 0) {
  ctx.save(); stroke(r * 0.16, '#E8A100');
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t * 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); ctx.lineTo(x + Math.cos(a) * r * 1.65, y + Math.sin(a) * r * 1.65); ctx.stroke(); }
  circle(x, y, r, C.gold); ctx.restore();
}

/* =========================================================
   シーン4　オーバーシュートとは
   ========================================================= */
const OS = { ox: 150, oy: 850, gw: 930, yL: 610 };
const osBase = u => 90 + 140 * (1 - Math.exp(-3 * u));
const osTemp = (u, a = 1, wd = 0.17) => osBase(u) + 195 * a * Math.exp(-Math.pow((u - 0.5) / wd, 2));
const osXY = (u, a, wd) => [OS.ox + u * OS.gw, OS.oy - osTemp(u, a, wd)];
function osCross(a = 1, wd = 0.17) {
  const line = OS.oy - OS.yL; let up = null, dn = null;
  for (let i = 1; i <= 1000; i++) { const u0 = (i - 1) / 1000, u1 = i / 1000; const a0 = osTemp(u0, a, wd) - line, a1 = osTemp(u1, a, wd) - line;
    if (a0 < 0 && a1 >= 0 && up === null) up = u1; if (a0 >= 0 && a1 < 0) dn = u1; }
  let pk = 0, pv = -1; for (let i = 0; i <= 1000; i++) { const v = osTemp(i / 1000, a, wd); if (v > pv) { pv = v; pk = i / 1000; } }
  return { up, dn, pk };
}
const OSX = osCross();
function osCurve(k0, k1, col, lw, o = {}) {
  const pts = []; for (let i = Math.round(k0 * 200); i <= Math.round(k1 * 200); i++) pts.push(osXY(i / 200, o.a ?? 1, o.wd ?? 0.17));
  if (pts.length < 2) return pts;
  if (o.fill) {
    ctx.save(); ctx.beginPath(); ctx.rect(OS.ox, 300, OS.gw, OS.yL - 300); ctx.clip();
    ctx.beginPath(); ctx.moveTo(pts[0][0], OS.yL); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(pts[pts.length - 1][0], OS.yL); ctx.closePath(); ctx.fillStyle = o.fill; ctx.fill(); ctx.restore();
  }
  ctx.save(); stroke(lw, col); if (o.dash) ctx.setLineDash(o.dash); polyline(pts); ctx.stroke(); ctx.restore();
  return pts;
}
function sc4(t) {
  // ---- 左：オーバーシュートの山形グラフ ----
  A(ap(t, SC(4).start + 0.1), () => {
    card(60, 312, 1080, 588);
    txt('オーバーシュートの道筋（イメージ）', 100, 356, { s: 32, w: 900 });
    stroke(4, C.grayD); ctx.beginPath(); ctx.moveTo(OS.ox, 400); ctx.lineTo(OS.ox, OS.oy); ctx.lineTo(OS.ox + OS.gw + 20, OS.oy); ctx.stroke();
    txt('気温', OS.ox + 16, 420, { s: 26, w: 900, c: C.sub });
    txt('年', OS.ox + OS.gw + 20, OS.oy + 30, { s: 26, w: 900, c: C.sub, al: 'right' });
    dash(OS.ox, OS.yL, OS.ox + OS.gw + 10, OS.yL, C.red, 5, [14, 9]);
    txt('1.5℃', OS.ox + OS.gw + 4, OS.yL - 26, { s: 36, w: 900, c: C.red, al: 'right' });
    const kA = ease(P(t, SS('4a') + 0.3, SE('4a') - 0.3)) * 0.56;
    const kB = ease(P(t, SS('4b') + 0.1, SS('4b') + 3.4));
    const k = kA + (1 - 0.56) * kB;
    osCurve(0, k, C.navy, 8, { fill: rgba(C.red, 0.2) });
    if (k > 0.01) { const p = osXY(k); circle(p[0], p[1], 9, C.navy); }
    const pk = osXY(OSX.pk);
    A(ap(t, SE('4a') - 0.4, 0.5), () => txt('ピーク', pk[0], pk[1] - 40, { s: 32, w: 900, c: C.navy, al: 'center' }));
    A(ap(t, SS('4a') + 2.0, 0.5), () => { const p = osXY(OSX.up); circle(p[0], p[1], 10, '#FFFFFF', C.red, 4); txt('1.5℃を超える', p[0] - 18, p[1] - 34, { s: 26, w: 900, c: C.red, al: 'right' }); });
    A(ap(t, SS('4b') + 1.2, 0.5), () => {
      const p = osXY(0.66);
      arrow(p[0] + 30, p[1] - 70, p[0] + 74, p[1] + 10, C.act, 6, 20);
      txt('CO2を取り除いて下げる', p[0] + 44, p[1] - 96, { s: 28, w: 900, c: C.act });
    });
    A(ap(t, SS('4b') + 3.2, 0.5), () => { const p = osXY(0.95); txt('1.5℃以下に戻す', p[0], OS.yL + 54, { s: 28, w: 900, c: C.navy, al: 'right' }); });
    // 規模（高さ）と期間（幅）
    const kAr = ap(t, Math.min(SS('4c') - 0.3, SS('4b') + 3.8), 0.6);
    A(kAr, () => {
      const pulse = (t >= SS('4f') ? 0.5 + 0.5 * Math.sin((t - SS('4f')) * 5) : 0);
      const xu = osXY(OSX.up)[0], xd = osXY(OSX.dn)[0];
      arrow2(pk[0], OS.yL - 6, pk[0], pk[1] + 14, C.navy, 5 + pulse * 2, 18);
      txt('規模（高さ）', pk[0] + 22, (OS.yL + pk[1]) / 2 + 4, { s: 28, w: 900, c: C.navy, stroke: 6 });
      arrow2(xu + 8, OS.yL + 26, xd - 8, OS.yL + 26, C.navy, 5 + pulse * 2, 18);
      txt('期間（幅）', (xu + xd) / 2, OS.yL + 60, { s: 28, w: 900, c: C.navy, al: 'center', stroke: 6 });
    });
    // 4e：最善のシナリオでも 約0.3℃（左上の空いた所に札を置き、規模の矢印と点線で結ぶ）
    A(ap(t, SS('4e') + 0.2, 0.6), () => {
      const bx = 200, by = 452, bw = 300, bh = 96;
      dash(bx + bw, by + bh / 2, pk[0] - 10, (OS.yL + pk[1]) / 2, C.red, 3, [6, 6]);
      rr(bx, by, bw, bh, 14); ctx.fillStyle = '#FFFFFF'; ctx.fill(); stroke(3, C.red); ctx.stroke();
      txt('最善のシナリオでも', bx + 20, by + 28, { s: 22, w: 700, c: C.sub });
      txt('超過 約0.3℃', bx + 20, by + 66, { s: 38, w: 900, c: C.red });
    });
    // 4g：規模と期間を抑えた道筋
    const kg = ease(P(t, SS('4g') + 0.2, SS('4g') + 2.0));
    if (kg > 0) { osCurve(0, kg, C.act, 6, { a: 0.4, wd: 0.12, dash: [14, 10] }); A(P(t, SS('4g') + 1.6, SS('4g') + 2.2), () => { const p = osXY(0.42, 0.4, 0.12); stroke(3, C.act); ctx.beginPath(); ctx.moveTo(p[0], p[1] + 8); ctx.lineTo(p[0], OS.yL + 118); ctx.stroke(); txt('規模と期間を抑える', p[0], OS.yL + 146, { s: 30, w: 900, c: C.act, al: 'center', stroke: 6 }); }); }
  });
  // ---- 右：見通し（UNEP 2025年）→ COP30 ----
  const RX = 1180, RY = 312, RW = 680, RH = 588;
  A(ap(t, SS('4c')) * gone(t, SS('4f') + 0.1, 0.45), () => {
    card(RX, RY, RW, RH);
    txt('今世紀中の気温上昇の見通し', RX + 36, RY + 44, { s: 32, w: 900 });
    txt('国連環境計画「排出ギャップ報告書2025」', RX + 36, RY + 86, { s: 22, w: 700, c: C.sub });
    const x0 = RX + 36, sc = 157, X = v => x0 + v * sc;
    dash(X(1.5), RY + 150, X(1.5), RY + 520, C.red, 4, [10, 8]);
    txt('1.5℃', X(1.5), RY + 130, { s: 30, w: 900, c: C.red, al: 'center' });
    const b1 = ease(P(t, SS('4c') + 0.6, SS('4c') + 1.8)), b2 = ease(P(t, SS('4d') + 0.1, SS('4d') + 1.2));
    txt('NDCをすべて実行しても', x0, RY + 200, { s: 28, w: 900 });
    rr(x0, RY + 230, (X(2.5) - x0) * b1, 60, 10); ctx.fillStyle = rgba(C.red, 0.35); ctx.fill();
    rr(x0, RY + 230, (X(2.3) - x0) * b1, 60, 10); ctx.fillStyle = '#F07A5A'; ctx.fill();
    A(P(t, SS('4c') + 1.4, SS('4c') + 1.9), () => { txt('2.3〜2.5℃', X(2.5) + 12, RY + 262, { s: 36, w: 900 }); txt('今世紀中', x0 + 18, RY + 260, { s: 24, w: 900, c: '#FFFFFF' }); });
    A(ap(t, SS('4d')), () => {
      txt('今の政策のまま', x0, RY + 360, { s: 28, w: 900 });
      rr(x0, RY + 390, (X(2.8) - x0) * b2, 60, 10); ctx.fillStyle = C.red; ctx.fill();
      A(P(t, SS('4d') + 0.9, SS('4d') + 1.3), () => txt('2.8℃', X(2.8) + 12, RY + 422, { s: 36, w: 900 }));
    });
    A(ap(t, SS('4d') + 1.6), () => pill(RX + RW / 2, RY + RH - 50, 'どちらも1.5℃を大きく超える', { s: 28, h: 54, bg: C.redL, c: C.redD, al: 'center' }));
  });
  A(ap(t, SS('4f') + 0.15), () => {
    card(RX, RY, RW, RH, { accent: C.neg });
    pill(RX + 40, RY + 56, '2025年　COP30', { s: 32, h: 64, bg: C.navy, c: '#FFFFFF' });
    iconDoc(RX + RW - 90, RY + 70, 80, { check: C.neg });
    txt('COPの文書として初めて', RX + 44, RY + 160, { s: 36, w: 900 });
    txt('『超過が起こりうる』と認めた', RX + 44, RY + 218, { s: 36, w: 900, c: C.red });
    A(ap(t, SS('4g')), () => {
      stroke(2, C.line); ctx.beginPath(); ctx.moveTo(RX + 40, RY + 280); ctx.lineTo(RX + RW - 40, RY + 280); ctx.stroke();
      txt('その', RX + 44, RY + 336, { s: 30, w: 700, c: C.sub });
      const bx = RX + 120;
      pill(bx, RY + 336, '規模', { s: 32, h: 60, bg: C.pale, c: C.navy }); pill(bx + 140, RY + 336, '期間', { s: 32, h: 60, bg: C.pale, c: C.navy });
      txt('を', bx + 280, RY + 336, { s: 30, w: 700, c: C.sub });
      txt('抑える必要がある', RX + 44, RY + 410, { s: 40, w: 900, c: C.act });
      // 抑える（矢印が内側へ）
      const sq = 0.5 + 0.5 * Math.sin((t - SS('4g')) * 3);
      const cx = RX + RW / 2, cy = RY + 505;
      arrow(cx - 200 + sq * 20, cy, cx - 70, cy, C.act, 7, 22); arrow(cx + 200 - sq * 20, cy, cx + 70, cy, C.act, 7, 22);
      arrow(cx, cy - 64 + sq * 10, cx, cy - 18, C.act, 7, 22);
      circle(cx, cy, 14, C.red);
    });
  });
}

/* =========================================================
   シーン5　「安全なオーバーシュート」は存在しない
   ========================================================= */
const IRR = [
  { id: '5b', title: '深い海にたまった熱', sub: '数百年冷えず、海面上昇は続く' },
  { id: '5c', title: '大きく溶けた氷床', sub: '戻るには数千年' },
  { id: '5d', title: '絶滅した生き物', sub: '戻らない' },
  { id: '5e', title: '失われた命や土地', sub: '熱波や洪水で失われたもの' },
];
function drawIrr(i, cx, cy, t) {
  ctx.save();
  if (i === 0) {   // 深い海：深いところに熱（赤）がたまる
    const x = cx - 160, y = cy - 100, w = 320, h = 210;
    ctx.save(); rr(x, y, w, h, 16); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#8FD3F2'); g.addColorStop(1, '#1D5F93'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const hg = ctx.createRadialGradient(cx, y + h, 10, cx, y + h, 190); hg.addColorStop(0, 'rgba(240,90,70,0.85)'); hg.addColorStop(1, 'rgba(240,90,70,0)'); ctx.fillStyle = hg; ctx.fillRect(x, y, w, h);
    waves(x, y + 6, w, 16, t, '#FFFFFF', 0.5);
    ctx.restore();
    txt('熱', cx, y + h - 46, { s: 36, w: 900, c: '#FFFFFF' , al: 'center'});
    arrow(x + w - 40, y + 70, x + w - 40, y + 14, '#FFFFFF', 6, 18);
  } else if (i === 1) {   // 氷床
    ctx.fillStyle = '#8FC7E6'; rr(cx - 170, cy + 60, 340, 50, 10); ctx.fill();
    iconIce(cx - 30, cy - 10, 260);
    const k = frac(t * 0.6);
    [[cx + 90, cy + 20], [cx + 130, cy - 10], [cx - 120, cy + 30]].forEach(([x, y], j) => A(1 - frac(k + j * 0.33), () => { ctx.fillStyle = C.aqua; ctx.beginPath(); ctx.arc(x, y + frac(k + j * 0.33) * 40, 7, 0, Math.PI * 2); ctx.fill(); }));
    ctx.fillStyle = '#EAF7FD'; stroke(3, C.aquaD); poly([[cx + 120, cy + 64], [cx + 150, cy + 40], [cx + 176, cy + 62]]); ctx.fill(); ctx.stroke();
  } else if (i === 2) {   // 絶滅した生き物（色のないサンゴと魚の輪郭）
    ctx.fillStyle = '#EFE1BE'; rr(cx - 170, cy + 80, 340, 30, 10); ctx.fill();
    coral(cx - 90, cy + 84, 150, '#E4E2DA', 0); coral(cx + 20, cy + 84, 120, '#E4E2DA', 1); coral(cx + 110, cy + 84, 120, '#E4E2DA', 2);
    ctx.save(); ctx.setLineDash([8, 7]); stroke(4, C.mute); ctx.beginPath(); ctx.ellipse(cx + 20, cy - 70, 66, 30, 0, 0, Math.PI * 2); ctx.stroke(); poly([[cx - 42, cy - 70], [cx - 88, cy - 98], [cx - 88, cy - 42]]); ctx.stroke(); ctx.restore();
    circle(cx + 58, cy - 76, 5, C.mute);
  } else {   // 家と土地（洪水と熱波）
    iconSunSmall(cx - 130, cy - 70, 30, t);
    iconHouse(cx + 10, cy + 10, 190);
    waves(cx - 170, cy + 40, 340, 70, t, C.aqua, 0.75);
  }
  ctx.restore();
}
function sc5(t) {
  // 上：気温が戻っても
  const gB = gone(t, SS('5g') + 0.1, 0.45);
  A(ap(t, SC(5).start + 0.2) * gB, () => {
    panel(60, 316, 1800, 160);
    const ox = 100, oy = 450, gw = 560;
    dash(ox, 400, ox + gw, 400, C.red, 3, [10, 8]); txt('1.5℃', ox + gw + 10, 400, { s: 24, w: 900, c: C.red });
    const k = ease(P(t, SC(5).start + 0.4, SC(5).start + 3.2));
    const f = u => oy - 20 - 40 * (1 - Math.exp(-3 * u)) - 70 * Math.exp(-Math.pow((u - 0.45) / 0.17, 2));
    const pts = []; for (let i = 0; i <= 60 * k; i++) { const u = i / 60; pts.push([ox + u * gw, f(u)]); }
    if (pts.length > 1) { stroke(6, C.navy); polyline(pts); ctx.stroke(); }
    const s5f = t >= SS('5f');
    A(1 - P(t, SS('5f'), SS('5f') + 0.4), () => txt('気温が1.5℃以下に戻っても…', 760, 398, { s: 44, w: 900 }));
    A(P(t, SS('5f'), SS('5f') + 0.4), () => { txt('元に戻らない性質', 760, 398, { s: 44, w: 900 }); pill(760 + tw('元に戻らない性質', 44, 900) + 30, 398, '＝ 不可逆', { s: 44, h: 76, bg: C.sci, c: '#FFFFFF' }); });
  });
  A(ap(t, SS('5g') + 0.1), () => {
    card(60, 316, 1800, 160, { bd: C.red, lw: 3 });
    pill(110, 396, '国連環境計画（2026年）', { s: 30, h: 62, bg: C.navy, c: '#FFFFFF' });
    txt('害のないオーバーシュートの道筋は存在しない', 560, 398, { s: 46, w: 900, c: C.redD });
  });
  // 下：4つの「戻らない」
  IRR.forEach((it, i) => {
    const x = 60 + i * 455, y = 500, w = 435, h = 396;
    const k = ap(t, SS(it.id) - 0.1, 0.6);
    rise(k, () => {
      card(x, y, w, h);
      drawIrr(i, x + w / 2, y + 150, t);
      txt(it.title, x + w / 2, y + 306, { s: 32, w: 900, al: 'center' });
      txt(it.sub, x + w / 2, y + 352, { s: 25, w: 700, c: C.sub, al: 'center' });
      const pul = t >= SS('5f') ? 1 + 0.06 * Math.sin((t - SS('5f')) * 6) : 1;
      const ks = P(t, SS(it.id) + 1.1, SS(it.id) + 1.5);
      if (ks > 0) { ctx.save(); ctx.translate(x + w - 92, y + 46); ctx.scale(pul, pul); stamp('戻らない', 0, 0, ks, C.red, 30); ctx.restore(); }
      if (t >= SS('5f')) A(ap(t, SS('5f'), 0.4), () => { rr(x, y, w, h, 20); stroke(4, C.red); ctx.stroke(); });
    });
  });
}

/* =========================================================
   シーン6　CO2除去は削減の代わりにならない
   ========================================================= */
function sc6(t) {
  const gA = gone(t, SS('6c') + 0.1, 0.45);
  // 6a：CDR（大気 → 地中）
  rise(ap(t, SS('6a') - 0.1) * gA, () => {
    card(60, 312, 880, 588, { accent: C.act });
    pill(100, 360, 'CDR（CO2除去）', { s: 32, h: 60, bg: C.act, c: '#FFFFFF' });
    iconCheck(880, 360, 60, C.act);
    txt('除去', 840, 360, { s: 30, w: 900, c: C.act, al: 'right' });
    const sky = ctx.createLinearGradient(0, 400, 0, 720); sky.addColorStop(0, '#E9F7FD'); sky.addColorStop(1, '#FFFFFF'); ctx.fillStyle = sky; ctx.fillRect(84, 400, 836, 320);
    ground(84, 730, 836, 150, '地中');
    // 大気中のCO2が装置と森へ
    const r = rng(9);
    for (let i = 0; i < 9; i++) {
      const sx = 120 + r() * 760, sy = 420 + r() * 80, ph = frac(t * 0.35 + r());
      const tx = i % 2 ? 300 : 690, ty = i % 2 ? 560 : 600;
      molCO2(lerp(sx, tx, ph), lerp(sy, ty, ph), 18, Math.sin(ph * Math.PI));
    }
    iconDAC(300, 600, 190, t);
    [600, 660, 720, 780].forEach((x, j) => tree(x, 715, 120 + (j % 2) * 30));
    txt('空気から集める装置', 300, 496, { s: 22, w: 900, c: C.navy, al: 'center' });
    txt('森（植林）', 690, 455, { s: 22, w: 900, c: C.act, al: 'center' });
    stroke(14, C.grayD); ctx.beginPath(); ctx.moveTo(300, 690); ctx.lineTo(300, 800); ctx.stroke();
    arrow(300, 730, 300, 840, C.act, 8, 24);
    pill(470, 800, '大気 → 地中', { s: 34, h: 66, bg: '#FFFFFF', bd: C.act, c: C.act });
  });
  // 6b：CCS（煙突 → 地中）
  rise(ap(t, SS('6b') - 0.1) * gA, () => {
    card(980, 312, 880, 588, { accent: C.act });
    pill(1020, 360, 'CCS', { s: 32, h: 60, bg: C.act, c: '#FFFFFF' });
    ctx.fillStyle = '#F7FAFC'; ctx.fillRect(1004, 400, 836, 320);
    ground(1004, 730, 836, 150, '地中');
    iconFactory(1250, 640, 220, false);
    // 排ガス（煙突から出るCO2）を回収
    const ch = [1250 + 0.4 * 220, 640 - 0.5 * 220];
    ctx.fillStyle = C.pale2; rr(ch[0] - 34, ch[1] - 50, 68, 44, 8); ctx.fill(); stroke(3); ctx.stroke();
    txt('回収', ch[0], ch[1] - 28, { s: 20, w: 900, al: 'center' });
    for (let i = 0; i < 4; i++) { const ph = frac(t * 0.5 + i / 4); molCO2(ch[0] - 10 + Math.sin(ph * 6 + i) * 6, ch[1] + 40 - ph * 50, 14, Math.sin(ph * Math.PI) * 0.9); }
    stroke(14, C.grayD); ctx.beginPath(); ctx.moveTo(ch[0] + 34, ch[1] - 28); ctx.lineTo(ch[0] + 120, ch[1] - 28); ctx.lineTo(ch[0] + 120, 800); ctx.stroke();
    arrow(ch[0] + 120, 740, ch[0] + 120, 840, C.act, 8, 24);
    txt('工場の排ガス', ch[0] - 50, ch[1] - 26, { s: 24, w: 900, c: C.navy, al: 'right' });
    pill(1590, 470, '煙突 → 地中', { s: 34, h: 66, bg: '#FFFFFF', bd: C.act, c: C.act, al: 'center' });
    A(ap(t, MID('6b', 0.5)), () => {
      iconCross(1520, 590, 56, C.red);
      txt('大気から取らない', 1560, 574, { s: 28, w: 900, c: C.redD });
      txt('＝ 除去ではない', 1560, 614, { s: 28, w: 900, c: C.redD });
    });
  });
  // 6c・6d：除去の規模（State of CDR 2024）
  const gC = gone(t, SS('6f') + 0.1, 0.45);
  A(ap(t, SS('6c') + 0.05) * gC, () => {
    card(60, 312, 1800, 345);
    txt('CO2除去の規模', 100, 356, { s: 34, w: 900 });
    txt('State of CDR 2024（オックスフォード大学ほか）', 1820, 358, { s: 22, w: 700, c: C.sub, al: 'right' });
    const x0 = 560, sc = 1000 / 90;
    const rows = [
      { y: 430, lab: '今の除去', note: '（ほとんどが植林）', v: [20, 20], val: '年約20億トン', col: '#3FA66B', t0: SS('6c') + 0.4 },
      { y: 510, lab: '新しい技術による除去', v: [0.013, 0.013], val: '年130万トン', col: C.aquaD, t0: SS('6d') + 0.2 },
      { y: 590, lab: '2050年に必要とされる除去', v: [70, 90], val: '年70〜90億トン', col: C.navy, t0: MID('6d', 0.62) },
    ];
    rows.forEach(r => {
      const k = ap(t, r.t0, 0.5); if (k <= 0) return;
      A(k, () => {
        txt(r.lab, x0 - 44, r.y - (r.note ? 12 : 0), { s: 28, w: 900, al: 'right' });
        if (r.note) txt(r.note, x0 - 44, r.y + 22, { s: 22, w: 700, c: C.sub, al: 'right' });
        const g = ease(P(t, r.t0, r.t0 + 1.0));
        rr(x0, r.y - 24, Math.max(3, r.v[1] * sc * g), 48, 8); ctx.fillStyle = rgba(r.col, 0.35); ctx.fill();
        rr(x0, r.y - 24, Math.max(3, r.v[0] * sc * g), 48, 8); ctx.fillStyle = r.col; ctx.fill();
        const ex = x0 + Math.max(3, r.v[1] * sc * g);
        if (r.v[1] < 1) {
          circle(x0 + 2, r.y, 26, null, C.red, 4);
          txt(r.val, x0 + 50, r.y - 2, { s: 32, w: 900 });
          txt('細すぎて見えないほど', x0 + 60 + tw(r.val, 32, 900), r.y, { s: 24, w: 900, c: C.red });
        } else txt(r.val, ex + 16, r.y, { s: 32, w: 900 });
      });
    });
  });
  // 6e：0.1℃下げるには
  A(ap(t, SS('6e') + 0.05) * gC, () => {
    card(60, 676, 1800, 224, { accent: C.sci });
    iconThermo(150, 790, 130, 0.45, C.red);
    arrow(215, 740, 215, 820, C.sci, 7, 20);
    txt('0.1℃下げるには', 250, 760, { s: 40, w: 900 });
    txt('永久に取り除く必要', 250, 820, { s: 30, w: 900, c: C.sub });
    txt('＝', 720, 788, { s: 60, w: 900, c: C.sub, al: 'center' });
    txt('世界の年間排出', 800, 718, { s: 26, w: 900, c: C.sub });
    for (let i = 0; i < 5; i++) {
      const k = ap(t, SS('6e') + 0.6 + i * 0.25, 0.4);
      A(k, () => { rr(800 + i * 170, 744, 150, 92, 12); ctx.fillStyle = mix(C.pale2, C.navy, 0.15 + i * 0.05); ctx.fill(); molCO2(800 + i * 170 + 75, 790, 20); });
    }
    A(ap(t, SS('6e') + 2.0), () => { txt('約5年分', 1660, 790, { s: 46, w: 900, c: C.red }); });
  });
  // 6f：モラルハザード
  A(ap(t, SS('6f') + 0.1), () => {
    card(60, 312, 1800, 588, { accent: C.neg });
    // 吹き出し
    ctx.save(); ctx.fillStyle = '#FFFFFF'; stroke(4, C.navy);
    rr(140, 400, 620, 190, 90); ctx.fill(); ctx.stroke();
    poly([[300, 585], [262, 650], [360, 588]]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(296, 582, 60, 8);
    ctx.restore();
    txt('『後で取ればいい』', 450, 495, { s: 54, w: 900, al: 'center' });
    arrow(800, 495, 1010, 495, C.neg, 10, 32);
    iconCalendar(1110, 495, 130, C.red);
    arrow(1190, 470, 1250, 470, C.red, 6, 18);
    txt('今の削減が', 1290, 455, { s: 52, w: 900, c: C.redD });
    txt('遅れる', 1290, 525, { s: 52, w: 900, c: C.redD });
    A(ap(t, SS('6f') + 1.6), () => {
      rr(260, 700, 1400, 120, 60); ctx.fillStyle = C.navy; ctx.fill();
      txt('CO2除去は、削減の代わりにならない', 960, 762, { s: 50, w: 900, c: '#FFFFFF', al: 'center' });
    });
  });
}

/* =========================================================
   シーン7　誰に責任があるのか
   ========================================================= */
function pie(cx, cy, r, slices, k) {
  let a0 = -Math.PI / 2;
  const tot = Math.PI * 2 * k;
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + tot); ctx.closePath(); ctx.clip();
  circle(cx, cy, r, '#DCE5EC');
  slices.forEach(s => { const a1 = a0 + Math.PI * 2 * s.v; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.closePath(); ctx.fillStyle = s.c; ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke(); a0 = a1; });
  ctx.restore();
  circle(cx, cy, r * 0.42, '#FFFFFF');
}
function sc7(t) {
  const CUS = '#3D6FB6', CCN = '#E2574C';
  // 7b：累積排出（1850年以降）
  rise(ap(t, SS('7b') - 0.1), () => {
    txt('累積排出', 330, 350, { s: 36, w: 900, al: 'center' });
    txt('1850年以降のCO2（Carbon Brief）', 330, 392, { s: 22, w: 700, c: C.sub, al: 'center' });
    pie(330, 580, 150, [{ v: 0.20, c: CUS }, { v: 0.11, c: CCN }], ease(P(t, SS('7b') + 0.2, SS('7b') + 1.4)));
    A(ap(t, SS('7b') + 0.8), () => { flag('us', 160, 750, 54); txt('アメリカ 約20%', 228, 768, { s: 30, w: 900, c: CUS }); });
    A(ap(t, SS('7b') + 1.3), () => { flag('cn', 160, 798, 54); txt('中国 約11%', 228, 816, { s: 30, w: 900, c: CCN }); });
    txt('その他', 330, 580, { s: 22, w: 700, c: C.sub, al: 'center' });
  });
  // 7c：年間排出（2025年）
  rise(ap(t, SS('7c') - 0.1), () => {
    txt('年間排出（2025年）', 860, 350, { s: 36, w: 900, al: 'center' });
    txt('温室効果ガス全体（EDGAR 2026年報告書）', 860, 392, { s: 22, w: 700, c: C.sub, al: 'center' });
    pie(860, 580, 150, [{ v: 0.295, c: CCN }, { v: 0.111, c: CUS }], ease(P(t, SS('7c') + 0.2, SS('7c') + 1.4)));
    A(ap(t, SS('7c') + 0.8), () => { flag('cn', 690, 750, 54); txt('中国 29.5%', 758, 768, { s: 30, w: 900, c: CCN }); badge('1位', 1010, 768, CCN, 'center', 24); });
    A(ap(t, SS('7c') + 1.3), () => { flag('us', 690, 798, 54); txt('アメリカ 11.1%', 758, 816, { s: 30, w: 900, c: CUS }); });
    txt('その他', 860, 580, { s: 22, w: 700, c: C.sub, al: 'center' });
  });
  // 一人あたり（2025年・13か国の中・概算）
  A(ap(t, SS('7c') + 2.6), () => {
    let x = 80; const y = 872;
    x += txt('一人あたり（2025年・13か国の中）', x, y, { s: 22, w: 700, c: C.sub }) + 16;
    flag('sa', x, y - 14, 42); x += 50; x += txt('サウジアラビア 24.9トン', x, y, { s: 23, w: 900 }) + 18;
    flag('au', x, y - 14, 42); x += 50; x += txt('オーストラリア 21.7トン', x, y, { s: 23, w: 900 }) + 46;
    badge('概算', x, y, C.red, 'center', 22);
  });
  // 右のパネル
  const RX = 1220, RY = 312, RW = 640, RH = 588;
  // 7a：累積排出と気温上昇
  A(ap(t, SS('7a') + 0.1) * gone(t, SS('7d') + 0.1, 0.45), () => {
    card(RX, RY, RW, RH, { accent: C.sci });
    txt('累積排出と気温上昇', RX + 44, RY + 48, { s: 32, w: 900 });
    const ox = RX + 90, oy = RY + 470, gw = 500, gh = 340;
    stroke(4, C.grayD); ctx.beginPath(); ctx.moveTo(ox, oy - gh); ctx.lineTo(ox, oy); ctx.lineTo(ox + gw, oy); ctx.stroke();
    txt('気温上昇', ox + 10, oy - gh - 4, { s: 24, w: 900, c: C.sub });
    txt('累積排出', ox + gw, oy + 34, { s: 24, w: 900, c: C.sub, al: 'right' });
    txt('（これまでに出したCO2の合計）', ox + gw, oy + 70, { s: 20, w: 700, c: C.sub, al: 'right' });
    const k = ease(P(t, SS('7a') + 0.5, SS('7a') + 2.5));
    stroke(8, C.sci); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + (gw - 40) * k, oy - (gh - 50) * k); ctx.stroke();
    A(P(t, SS('7a') + 2.2, SS('7a') + 2.7), () => pill(ox + 170, oy - 230, 'ほぼ比例', { s: 30, h: 56, bg: C.sci, c: '#FFFFFF', al: 'center' }));
  });
  // 7d：炭素予算（残りが少ないゲージ）
  A(ap(t, SS('7d') + 0.1) * gone(t, SS('7e') + 0.1, 0.45), () => {
    card(RX, RY, RW, RH, { accent: C.sci });
    txt('炭素予算', RX + 44, RY + 52, { s: 40, w: 900 });
    txt('1.5℃までに出せるCO2の残り', RX + 44, RY + 102, { s: 26, w: 700, c: C.sub });
    const gx = RX + 50, gy = RY + 220, gw = 520, gh = 96, k = ease(P(t, SS('7d') + 0.4, SS('7d') + 1.8));
    rr(gx, gy, gw, gh, 20); ctx.fillStyle = '#FFFFFF'; ctx.fill(); stroke(5); ctx.stroke();
    ctx.fillStyle = C.navy; rr(gx + gw + 4, gy + 28, 18, 40, 6); ctx.fill();
    const used = 0.94;
    ctx.save(); rr(gx + 8, gy + 8, gw - 16, gh - 16, 14); ctx.clip();
    ctx.fillStyle = '#9DB0C1'; ctx.fillRect(gx + 8, gy + 8, (gw - 16) * used * k, gh - 16);
    const rem = 0.5 + 0.5 * Math.sin(t * 5);
    ctx.fillStyle = mix('#F29A2E', '#FFD08A', rem * 0.5); ctx.fillRect(gx + 8 + (gw - 16) * used * k, gy + 8, (gw - 16) * (1 - used) * k, gh - 16);
    ctx.restore();
    A(P(t, SS('7d') + 1.2, SS('7d') + 1.6), () => txt('これまでに出した分', gx + 30, gy + gh / 2, { s: 26, w: 900, c: '#FFFFFF' }));
    A(ap(t, SS('7d') + 1.8), () => {
      const ax = gx + 8 + (gw - 16) * 0.97;
      arrow(ax, gy + gh + 90, ax, gy + gh + 10, '#E07E12', 6, 20);
      txt('残り', ax - 20, gy + gh + 70, { s: 30, w: 900, c: '#C46A0C', al: 'right' });
      txt('約1300億トン', RX + RW - 50, gy + gh + 150, { s: 56, w: 900, c: C.navy, al: 'right' });
      txt('2026年初めから', RX + RW - 50, gy + gh + 206, { s: 28, w: 900, c: C.sub, al: 'right' });
    });
  });
  // 7e・7f：共通だが差異ある責任
  A(ap(t, SS('7e') + 0.1), () => {
    card(RX, RY, RW, RH, { accent: C.neg });
    txt('責任は全員にある', RX + RW / 2, RY + 52, { s: 34, w: 900, al: 'center' });
    const cols = [{ x: RX + 180, lab: '途上国など', sub: '' }, { x: RX + 460, lab: '先進国', sub: '昔から多く出してきた' }];
    const base = RY + 470;
    cols.forEach((c, i) => {
      arrow(RX + RW / 2, RY + 82, c.x, base - (i ? 230 : 110), C.grayD, 4, 16);
      rr(c.x - 100, base - 100, 200, 100, 12); ctx.fillStyle = C.aqua; ctx.fill();
      txt('責任', c.x, base - 50, { s: 30, w: 900, c: '#FFFFFF', al: 'center' });
      txt(c.lab, c.x, base + 40, { s: 32, w: 900, al: 'center' });
      if (c.sub) txt(c.sub, c.x, base + 80, { s: 22, w: 900, c: C.sub, al: 'center' });
    });
    const kh = ease(P(t, MID('7e', 0.45), MID('7e', 0.45) + 1.0));
    const hh = 120 * kh;
    rr(cols[1].x - 100, base - 104 - hh, 200, hh, 12); ctx.fillStyle = C.neg; ctx.fill();
    A(P(t, MID('7e', 0.45) + 0.6, MID('7e', 0.45) + 1.0), () => { txt('より重い', cols[1].x, base - 104 - hh / 2, { s: 30, w: 900, c: '#FFFFFF', al: 'center' }); iconWeight(cols[1].x + 128, base - 160, 52, C.navy); });
  });
}

/* =========================================================
   シーン8　対策の3段階
   ========================================================= */
const STEPS = [
  { id: '8a', name: '緩和', desc: '排出を減らす', icon: (x, y, t) => { iconFactory(x - 10, y, 100); arrow(x + 70, y - 40, x + 70, y + 30, C.act, 7, 20); } },
  { id: '8b', name: '適応', desc: '被害に備える', icon: (x, y, t) => { iconUmbrella(x - 10, y, 110); rain(x - 70, y - 90, 140, 40, t); } },
  { id: '8c', name: 'ロス＆ダメージ', desc: '備えきれない被害を補う', icon: (x, y, t) => { iconHouse(x - 40, y - 8, 90); iconHandCoin(x + 50, y + 10, 100); } },
];
function rain(x, y, w, h, t) {
  ctx.save(); stroke(3, rgba(C.aquaD, 0.8)); const r = rng(5);
  for (let i = 0; i < 10; i++) { const rx = x + r() * w, k = frac(t * 1.5 + r()); ctx.globalAlpha = Math.sin(k * Math.PI); ctx.beginPath(); ctx.moveTo(rx, y + k * h); ctx.lineTo(rx - 4, y + k * h + 16); ctx.stroke(); }
  ctx.restore();
}
function sc8(t) {
  STEPS.forEach((s, i) => {
    const x = 90 + i * 360, w = 350, top = 760 - i * 130;
    const k = ap(t, SS(s.id) + 0.1, 0.6);
    rise(k, () => {
      rr(x, top, w, 900 - top, 14); ctx.fillStyle = C.actL; ctx.fill(); stroke(3, C.act); ctx.stroke();
      ctx.fillStyle = C.act; rr(x, top, w, 12, 6); ctx.fill();
      txt(s.name, x + 30, top + 52, { s: s.name.length > 4 ? 36 : 46, w: 900, c: C.act });
      txt(s.desc, x + 30, top + 98, { s: 25, w: 900, c: C.navy });
      s.icon(x + w / 2, top - 74, t);
      circle(x + w - 30, top + 34, 18, rgba(C.act, 0.18)); txt(String(i + 1), x + w - 30, top + 35, { s: 24, w: 900, c: C.act, al: 'center' });
    });
    if (i > 0) A(ap(t, SS(s.id)), () => curveArrow(x - 60, 760 - (i - 1) * 130 - 150, x - 20, 760 - i * 130 - 200, x + 30, 760 - i * 130 - 140, C.act, 5, 18, 1));
  });
  // 8d：超過が起きると、適応とロス＆ダメージの重みが増す
  const kd = ap(t, SS('8d') + 0.2, 0.6);
  A(kd, () => {
    [1, 2].forEach(i => {
      const x = 90 + i * 360, top = 760 - i * 130;
      const drop = eout(P(t, SS('8d') + 0.4 + (i - 1) * 0.3, SS('8d') + 1.0 + (i - 1) * 0.3));
      iconWeight(x + 300, lerp(top - 220, top - 28, drop), 64, C.red);
      if (drop > 0.95) A(0.6 + 0.4 * Math.sin(t * 5), () => { rr(x, top, 350, 900 - top, 14); stroke(5, C.red); ctx.stroke(); });
    });
  });
  // 右：超過のミニグラフ → メタン
  const RX = 1220, RY = 312, RW = 640, RH = 588;
  A(kd * gone(t, SS('8e') + 0.1, 0.45), () => {
    card(RX, RY, RW, RH, { accent: C.red });
    txt('超過が起きると', RX + 44, RY + 50, { s: 34, w: 900 });
    const ox = RX + 60, oy = RY + 470, gw = 520;
    dash(ox, RY + 300, ox + gw, RY + 300, C.red, 4, [12, 8]); txt('1.5℃', ox + gw, RY + 274, { s: 26, w: 900, c: C.red, al: 'right' });
    const f = u => oy - 60 - 180 * (1 - Math.exp(-3 * u)) - 110 * Math.exp(-Math.pow((u - 0.5) / 0.18, 2));
    const pts = []; for (let i = 0; i <= 80; i++) pts.push([ox + i / 80 * gw, f(i / 80)]);
    ctx.save(); ctx.beginPath(); ctx.rect(ox, RY, gw, 300); ctx.clip(); ctx.beginPath(); ctx.moveTo(ox, RY + 300); pts.forEach(p => ctx.lineTo(...p)); ctx.lineTo(ox + gw, RY + 300); ctx.closePath(); ctx.fillStyle = rgba(C.red, 0.22); ctx.fill(); ctx.restore();
    stroke(7, C.navy); polyline(pts); ctx.stroke();
    pill(RX + RW / 2, RY + RH - 56, '適応・ロス＆ダメージの重みが増す', { s: 28, h: 56, bg: C.redL, c: C.redD, al: 'center' });
  });
  A(ap(t, SS('8e') + 0.15), () => {
    card(RX, RY, RW, RH, { accent: C.sci });
    txt('メタン', RX + 44, RY + 54, { s: 46, w: 900, c: C.sci });
    txt('寿命が約12年と短い', RX + 44, RY + 108, { s: 30, w: 900 });
    molCH4(RX + RW - 130, RY + 90, 52);
    [[RX + 120, '田んぼ', (x, y) => iconPaddy(x, y, 120)], [RX + 320, '牛', (x, y) => iconCow(x, y, 130)], [RX + 520, 'ガス田', (x, y) => iconGasField(x, y, 120, t)]].forEach(([x, lab, fn], j) =>
      A(ap(t, SS('8e') + 0.5 + j * 0.3), () => { circle(x, RY + 270, 82, C.tint, C.line, 2); fn(x, RY + 270); txt(lab, x, RY + 385, { s: 28, w: 900, al: 'center' }); }));
    A(ap(t, MID('8e', 0.3)), () => {
      const ox = RX + 50, oy = RY + 530, gw = 270;
      const f = (u, a) => oy - 20 - 30 * u - 60 * a * Math.exp(-Math.pow((u - 0.5) / 0.2, 2));
      const ka = ease(P(t, MID('8e', 0.35), MID('8e', 0.35) + 1.4));
      const p1 = [], p2 = []; for (let i = 0; i <= 40; i++) { p1.push([ox + i / 40 * gw, f(i / 40, 1)]); p2.push([ox + i / 40 * gw, f(i / 40, lerp(1, 0.45, ka))]); }
      ctx.save(); ctx.setLineDash([8, 6]); stroke(4, C.gray); polyline(p1); ctx.stroke(); ctx.restore();
      stroke(6, C.sci); polyline(p2); ctx.stroke();
      arrow(ox + gw / 2, oy - 110, ox + gw / 2, oy - 66, C.sci, 5, 16);
      txt('ピークを', RX + 350, oy - 60, { s: 30, w: 900, c: C.sci });
      txt('早く下げる切り札', RX + 350, oy - 18, { s: 30, w: 900, c: C.sci });
    });
  });
}

/* =========================================================
   シーン9　交渉のキーワード：コンセンサス・phase-out／phase-down
   ========================================================= */
function sc9(t) {
  // 左：円卓（国旗の札だけ）
  A(ap(t, SC(9).start + 0.1), () => {
    roundTable(500, 600, 290, 140, { fw: 58, dx: 110, dy: 92, ns: 17 });
    // 9a：全員の札にチェック（だれも反対しない）
    const pos = ALL13.map((c, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 13; return [500 + Math.cos(a) * 400, 600 + Math.sin(a) * 232]; });
    const gC = gone(t, SS('9b') + 0.1, 0.4);
    pos.forEach(([x, y], i) => A(ap(t, SS('9a') + 1.0 + i * 0.14, 0.3) * gC, () => iconCheck(x + 38, y - 30, 30, C.act)));
    // 円卓の中央
    A(gC, () => { txt('コンセンサス', 500, 582, { s: 40, w: 900, c: C.neg, al: 'center' }); txt('多数決ではない', 500, 630, { s: 24, w: 900, c: C.sub, al: 'center' }); });
    A(ap(t, SS('9b') + 0.1) * gone(t, SS('9c') + 0.1, 0.4), () => {
      for (let i = 0; i < 13; i++) {
        const x = 500 - 6 * 34 + i * 34, y = 570;
        const k = ap(t, SS('9b') + 0.2 + i * 0.05, 0.25);
        A(k, () => (i === 8 ? iconCross(x, y, 30, C.red) : iconCheck(x, y, 30, C.act)));
      }
      A(ap(t, SS('9b') + 1.4), () => txt('1か国でも反対 → 決まらない', 500, 628, { s: 26, w: 900, c: C.redD, al: 'center' }));
    });
    A(ap(t, SS('9c') + 0.2), () => { txt('言葉1つが', 500, 582, { s: 36, w: 900, al: 'center' }); txt('争点になる', 500, 628, { s: 36, w: 900, c: C.neg, al: 'center' }); });
  });
  // 右：言葉1つが争点（9b の後半）
  const RX = 1000, RW = 860;
  A(ap(t, MID('9b', 0.5)) * gone(t, SS('9c') + 0.1, 0.45), () => {
    card(RX, 312, RW, 588);
    iconDoc(RX + 300, 600, 380);
    rr(RX + 180, 555, 230, 34, 8); ctx.fillStyle = rgba(C.gold, 0.55); ctx.fill();
    iconMagnifier(RX + 330, 572, 200, C.neg);
    pill(RX + 640, 520, '言葉1つ', { s: 40, h: 76, bg: C.neg, c: '#FFFFFF', al: 'center' });
    txt('が争点', RX + 640, 610, { s: 40, w: 900, al: 'center' });
  });
  // 9c〜9f：3つの出来事
  const rowY = [318, 500, 682], RH = 168;
  // 2021年 グラスゴー：phase-out → phase-down
  rise(ap(t, SS('9c') + 0.05), () => {
    const y = rowY[0];
    card(RX, y, RW, RH, { accent: C.neg });
    pill(RX + 34, y + 38, '2021年　グラスゴー', { s: 26, h: 50, bg: C.navy, c: '#FFFFFF' });
    txt('石炭の', RX + 40, y + 112, { s: 36, w: 900 });
    const wx = RX + 160;
    txt('phase-', wx, y + 112, { s: 54, w: 900, c: C.navy });
    const ox = wx + tw('phase-', 54, 900);
    const kStrike = ease(P(t, SS('9d') + 0.2, SS('9d') + 0.8)), kDown = P(t, SS('9d') + 0.9, SS('9d') + 1.8);
    const outW = tw('out', 54, 900);
    A(1 - 0.55 * kStrike, () => txt('out', ox, y + 112, { s: 54, w: 900, c: kStrike > 0 ? C.redD : C.navy }));
    if (kStrike > 0) { stroke(6, C.red); ctx.beginPath(); ctx.moveTo(ox - 4, y + 114); ctx.lineTo(ox - 4 + (outW + 8) * kStrike, y + 114); ctx.stroke(); }
    if (kDown > 0) { const s = 'down'.slice(0, Math.ceil(4 * kDown)); txt(s, ox + outW + 18, y + 112, { s: 54, w: 900, c: C.neg }); }
    A(1 - P(t, SS('9d') + 1.4, SS('9d') + 1.8), () => txt('段階的廃止', RX + RW - 34, y + 40, { s: 26, w: 900, c: C.sub, al: 'right' }));
    A(P(t, SS('9d') + 1.4, SS('9d') + 1.8), () => badge('段階的削減に弱められた', RX + RW - 34, y + 40, C.neg, 'right', 26));
  });
  // 2023年 COP28：化石燃料からの移行を初めて明記
  rise(ap(t, SS('9e') + 0.05), () => {
    const y = rowY[1];
    card(RX, y, RW, RH, { accent: C.neg });
    pill(RX + 34, y + 38, '2023年　COP28', { s: 26, h: 50, bg: C.navy, c: '#FFFFFF' });
    txt('化石燃料からの移行', RX + 40, y + 112, { s: 40, w: 900 });
    A(ap(t, SS('9e') + 1.0), () => { iconCheck(RX + 520, y + 112, 52, C.act); txt('初めて明記', RX + 556, y + 112, { s: 34, w: 900, c: C.act }); });
  });
  // 2025年 COP30：ロードマップが最終文書から消えた
  rise(ap(t, SS('9f') + 0.05), () => {
    const y = rowY[2];
    card(RX, y, RW, RH, { accent: C.neg });
    pill(RX + 34, y + 38, '2025年　COP30', { s: 26, h: 50, bg: C.navy, c: '#FFFFFF' });
    const ke = P(t, SS('9f') + 1.2, SS('9f') + 2.4);
    A(1 - 0.65 * ke, () => txt('移行の道筋を示すロードマップ', RX + 40, y + 112, { s: 34, w: 900 }));
    if (ke > 0) { ctx.save(); ctx.setLineDash([10, 8]); rr(RX + 30, y + 86, tw('移行の道筋を示すロードマップ', 34, 900) + 20, 54, 10); stroke(3, C.red); ctx.stroke(); ctx.restore(); }
    A(ap(t, SS('9f') + 2.0), () => badge('最終文書から消えた', RX + RW - 40, y + 50, C.red, 'right', 26));
  });
}

/* =========================================================
   シーン10　13か国の3つの対立軸（表4）
   ========================================================= */
const AXES = [
  { y: 330, title: '① 化石燃料', L: '「名指しで移行を進める」', R: '「燃料でなく排出を減らす」', id: '10b',
    flags: [['tv', 525], ['de', 620], ['ke', 715], ['br', 1040, 'swing'], ['in', 1390, 'care'], ['sa', 1640], ['ng', 1785]] },
  { y: 540, title: '② お金と責任', L: '「歴史的に排出してきた先進国が払う」', R: '「中国や産油国も払う」', id: '10c',
    flags: [['in', 525], ['id', 900, 'swing'], ['cn', 1010, 'swing'], ['pk', 1120, 'swing'], ['de', 1450], ['jp', 1560], ['au', 1675], ['us', 1790]] },
  { y: 750, title: '③ オーバーシュートの扱い', L: '「超過の規模と期間を最小に」', R: '「CO2除去で後から戻す論理を使いたい」', id: '10d',
    flags: [['tv', 525], ['sids', 640], ['oil', 1760]] },
];
function sc10(t) {
  const s0 = SC(10).start;
  // 上の帯：見出し
  A(ap(t, s0 + 0.2) * gone(t, SS('10e') + 0.1, 0.4), () => { txt('13か国', 960 - 170, 200, { s: 64, w: 900, c: C.navy, al: 'center' }); txt('の3つの対立軸', 960 + 120, 206, { s: 46, w: 900, c: C.navy, al: 'center' }); });
  A(ap(t, SS('10e') + 0.1), () => pill(960, 196, 'どの軸から議論が始まるかで、組む相手が変わる', { s: 38, h: 80, bg: C.aquaD, c: '#FFFFFF', al: 'center' }));
  A(ap(t, SS('10b')), () => txt('「 」はそれぞれの主張', 1850, 262, { s: 22, w: 700, c: C.sub, al: 'right' }));
  // 10a：13か国の国旗
  A(ap(t, s0 + 0.3) * gone(t, SS('10b') + 0.1, 0.45), () => {
    ALL13.forEach((c, i) => A(ap(t, s0 + 0.4 + i * 0.1, 0.4), () => flagLabel(c, 120 + i * 140, 500, 104, { s: 21, gap: 20 })));
  });
  // 3つの軸
  AXES.forEach((ax, ai) => {
    const k = ap(t, SS(ax.id) + 0.05, 0.6);
    rise(k, () => {
      const y = ax.y;
      rr(60, y - 80, 1800, 186, 18); ctx.fillStyle = C.tint; ctx.fill();
      pill(80, y - 46, ax.title, { s: 25, h: 50, bg: C.navy, c: '#FFFFFF', pad: 18 });
      const x0 = 470, x1 = 1850;
      arrow2(x0, y, x1, y, C.aquaD, 5, 18);
      circle((x0 + x1) / 2, y, 6, C.aquaD);
      txt(ax.L, x0 + 6, y - 40, { s: 26, w: 900, c: C.aquaDD });
      txt(ax.R, x1 - 6, y - 40, { s: 26, w: 900, c: C.violet, al: 'right' });
      ax.flags.forEach(([code, x, tag], j) => {
        A(ap(t, SS(ax.id) + 0.5 + j * 0.12, 0.4), () => {
          const fw = 66, fy = y + 14;
          if (tag === 'swing') {
            const pulse = 0.5 + 0.5 * Math.sin((t - SS(ax.id)) * 4.2);
            const strong = t >= SS('10e') ? 1 : 0.55;
            ctx.save(); ctx.globalAlpha *= strong * (0.35 + 0.65 * pulse); rr(x - fw / 2 - 9, fy - 9, fw + 18, fw * 2 / 3 + 18, 10); ctx.fillStyle = rgba(C.aqua, 0.35); ctx.fill(); stroke(4, C.aqua); ctx.stroke(); ctx.restore();
          }
          if (code === 'sids') { iconIsland(x, fy + 20, 70, t); txt('小島嶼国', x, fy + fw * 2 / 3 + 16, { s: 19, w: 700, al: 'center' }); }
          else if (code === 'oil') { iconOil(x, fy + 22, 64); txt('産油国', x, fy + fw * 2 / 3 + 16, { s: 19, w: 700, al: 'center' }); }
          else flagLabel(code, x, fy, fw, { s: 19, gap: 16 });
          if (tag === 'care') pill(x, y - 40, '石炭を守りたい・慎重', { s: 19, h: 34, bg: '#FFFFFF', bd: C.violet, c: C.violet, al: 'center', pad: 12 });
        });
      });
      // 揺れる国
      const sw = ax.flags.filter(f => f[2] === 'swing');
      if (sw.length) A(ap(t, SS(ax.id) + 1.4, 0.5), () => {
        const cx = sw.reduce((a, f) => a + f[1], 0) / sw.length;
        pill(cx, y - 40, '揺れる国', { s: 22, h: 38, bg: C.aqua, c: '#FFFFFF', al: 'center', pad: 14 });
      });
    });
  });
}

/* =========================================================
   シーン11　まとめ：キーワードカード20枚が色ごとにまとまる → 出典
   ========================================================= */
const GRID = (() => {
  const order = TL.cards.map(c => c.id);
  const groups = { sci: [], act: [], neg: [] };
  order.forEach(id => groups[TL.cardDefs[id].cat].push(id));
  const out = {}; let x = 90;
  const top = 166;
  const place = (ids, cols, w, h, gapY) => { ids.forEach((id, i) => { const c = i % cols, r = Math.floor(i / cols); out[id] = { x: x + c * (w + 14), y: top + r * (h + gapY), w, h }; }); };
  const hx = {};
  hx.sci = x + (316 * 2 + 14) / 2; place(groups.sci, 2, 316, 168, 22); x += 316 * 2 + 14 + 34;
  hx.act = x + 190; place(groups.act, 1, 380, 132, 19); x += 380 + 34;
  hx.neg = x + (316 * 2 + 14) / 2; place(groups.neg, 2, 316, 168, 22);
  return { pos: out, hx, order };
})();
const SOURCES = [
  '国連環境計画（UNEP）「排出ギャップ報告書2025」、オーバーシュート報告書（2026年）',
  'IPCC「1.5℃特別報告書」（2018年）',
  '世界資源研究所（WRI）',
  'リーズ大学 IGCC（2025年、2026年）',
  'Carbon Brief（2021年、2026年）',
  'EDGAR 2026年報告書',
  'State of CDR 2024、オックスフォード大学',
  'SEI／UNEP「世界メタン評価」',
  '国際司法裁判所 勧告的意見（2025年7月）、ENB/IISD',
  'グローバル・クラスルーム日本協会「第17回全日本高校模擬国連大会 議題概説書（COP28）」',
];
function sc11(t) {
  const s0 = SC(11).start, gS = gone(t, TL.sourcesStart + 0.1, 0.5);
  const tG = SS('11b');   // ここから色ごとにまとまる
  A(gS, () => {
    ['sci', 'act', 'neg'].forEach((cat, i) => A(ap(t, tG + 1.0 + i * 0.2), () => pill(GRID.hx[cat], 130, CAT[cat].name, { s: 26, h: 46, bg: CAT[cat].c, c: '#FFFFFF', al: 'center' })));
    GRID.order.forEach((id, i) => {
      const p = GRID.pos[id], c = { ...TL.cardDefs[id], id };
      // 1) 出てきた順に並ぶ（色はまだ混ざっている）
      const col = i % 5, row = Math.floor(i / 5);
      const m = { x: 99 + col * 348, y: 166 + row * 180, w: 330, h: 160 };
      const kin = ap(t, s0 + 0.3 + i * 0.18, 0.4);
      if (kin <= 0) return;
      // 2) 色ごとにまとまる
      const k = ease(P(t, tG + i * 0.03, tG + 1.3 + i * 0.03));
      const x = lerp(m.x, p.x, k), y = lerp(m.y, p.y, k), w = lerp(m.w, p.w, k), h = lerp(m.h, p.h, k);
      A(kin, () => { ctx.save(); ctx.translate(0, (1 - kin) * 24); miniCard(c, x, y, w, h); ctx.restore(); });
    });
  });
  // 出典
  A(ap(t, TL.sourcesStart + 0.2, 0.7), () => {
    txt('出典', 120, 160, { s: 54, w: 900 });
    [C.sci, C.act, C.neg].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(122 + i * 60, 200, 60, 6); });
    SOURCES.forEach((s, i) => { const y = 262 + i * 56; circle(132, y, 7, C.aqua); txt(s, 154, y + 1, { s: 28, w: 700 }); });
    stroke(2, C.line); ctx.beginPath(); ctx.moveTo(120, 842); ctx.lineTo(1800, 842); ctx.stroke();
    txt('地図：Natural Earth（world-atlas）　国旗・図・アイコン：簡略化したオリジナルの図（実在の人物の顔は描いていません）', 120, 880, { s: 23, w: 500, c: C.sub });
    txt('数字の詳しい出典とURLは、動画と一緒に配布する資料（sources.md）を参照してください。', 120, 920, { s: 23, w: 500, c: C.sub });
  });
}

/* =========================================================
   見出し・キーワードカード・字幕
   ========================================================= */
function curSceneIdx(t) { for (let i = TL.scenes.length - 1; i >= 0; i--) if (t >= TL.scenes[i].start) return i; return 0; }
const HEAD = '1.5℃目標とオーバーシュートへの対応';
function header(t) {
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, 84);
  iconThermo(50, 40, 56, 0.7, C.red);
  txt(HEAD, 92, 42, { s: 30, w: 900 });
  const i = curSceneIdx(t), sc = TL.scenes[i];
  const isSrc = t >= TL.sourcesStart;
  A(ap(t, isSrc ? TL.sourcesStart : sc.start, 0.5), () => pill(92 + tw(HEAD, 30, 900) + 26, 42, isSrc ? '出典' : sc.title, { s: 25, h: 46, bg: C.pale, c: C.aquaD, pad: 20 }));
  txt('模擬国連 COP｜キーワード解説', 1864, 30, { s: 22, w: 700, c: C.sub, al: 'right' });
  for (let j = 0; j < 11; j++) { const x = 1864 - (10 - j) * 24, y = 62; circle(x, y, j === i ? 8 : 6, j === i ? C.aqua : j < i ? C.pale2 : C.grayL); }
  ctx.fillStyle = C.line; ctx.fillRect(0, 83, W, 2);
  [C.sci, C.act, C.neg].forEach((c, k) => { ctx.fillStyle = c; ctx.fillRect(k * 110, 82, 110, 5); });
}
function cards(t) {
  for (const c of TL.cards) {
    if (t < c.tin || t > c.tout) continue;
    const kin = eout(P(t, c.tin, c.tin + 0.3)), kout = P(t, c.tout - 0.25, c.tout);
    A(kin * (1 - kout), () => { ctx.save(); ctx.translate(0, (1 - kin) * -22 - kout * 14); keyCard(c, 960, CARD_Y); ctx.restore(); });
  }
}
function subtitles(t) {
  let cur = null; for (const s of TL.subs) if (t >= s.s && t < s.e) cur = s;
  if (!cur) return;
  const L = cur.text.split('\n'), s = 42, lh = 58;
  const w = Math.max(...L.map(l => tw(l, s, 700)));
  const bw = Math.max(560, w + 110), bh = L.length * lh + 30, x0 = 960 - bw / 2, y0 = 1058 - bh;
  const k = ap(t, cur.s, 0.18);
  A(k, () => {
    ctx.save(); ctx.shadowColor = 'rgba(20,90,140,0.14)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 4;
    rr(x0, y0, bw, bh, 22); ctx.fillStyle = 'rgba(255,255,255,0.97)'; ctx.fill(); ctx.restore();
    rr(x0, y0, bw, bh, 22); ctx.strokeStyle = C.aqua; ctx.lineWidth = 2.5; ctx.stroke();
    L.forEach((l, i) => txt(l, 960, y0 + 15 + lh * (i + 0.5) + 1, { s, w: 700, c: C.navy, al: 'center' }));
  });
}

const SCENES = [sc1, sc2, sc3, sc4, sc5, sc6, sc7, sc8, sc9, sc10, sc11];
function drawFrame(t, opt = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(1, '#F1F9FE');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  TL.scenes.forEach((sc, i) => {
    if (t < sc.start - 0.01 || t > sc.end) return;
    const fin = i === 0 ? P(t, 0, 0.6) : P(t, sc.start, sc.start + 0.45);
    const fout = i === TL.scenes.length - 1 ? 1 : 1 - P(t, sc.end - 0.4, sc.end);
    A(Math.min(fin, fout), () => SCENES[i](t));
  });
  cards(t);
  header(t);
  if (opt.subs !== false) subtitles(t);
  const endFade = P(t, TL.dur - 0.8, TL.dur);
  if (endFade > 0) { ctx.fillStyle = rgba('#FFFFFF', endFade); ctx.fillRect(0, 0, W, H); }
}
window.drawFrame = drawFrame;
window.DURATION = TL.dur;
window.ready = Promise.all(['500', '700', '800', '900'].map(w => document.fonts.load(`${w} 40px "Noto Sans CJK JP"`))).then(() => { drawFrame(0); return true; });
