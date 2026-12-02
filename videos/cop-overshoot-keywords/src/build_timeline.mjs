// 字幕とキーワードカードの時刻を決めて timeline.js と ../subtitles.srt を作る: node build_timeline.mjs
//  - シーンの開始・終了は依頼の構成どおり（script.json）
//  - 各シーンの中で、字幕は文字数に比例した長さで切れ目なく表示（読み終わるまで表示）
//  - カードは、その用語が出る字幕と同時に出し、次のカードかシーンの終わりまで表示（4秒以上を確認）
import fs from 'fs';

const S = JSON.parse(fs.readFileSync(new URL('./script.json', import.meta.url), 'utf8'));
const LEAD = 0.45, TAIL = 0.25, FIRST_LEAD = 0.8, OVERHEAD = 4;   // OVERHEAD: 字幕1枚ごとに足す「読み始め」の文字数
const chars = s => s.replace(/[\s\n]/g, '').length;
const r3 = v => Math.round(v * 1000) / 1000;

const subs = [], cards = [], scenes = [], warn = [];
for (const sc of S.scenes) {
  scenes.push({ id: sc.id, title: sc.title, start: sc.start, end: sc.end });
  const t0 = sc.start + (sc.id === 1 ? FIRST_LEAD : LEAD), t1 = sc.end - TAIL;
  const w = sc.subs.map(s => (chars(s.text) + OVERHEAD) * (s.w || 1));
  const tot = w.reduce((a, b) => a + b, 0);
  let t = t0;
  sc.subs.forEach((s, i) => {
    const d = (t1 - t0) * w[i] / tot;
    subs.push({ id: s.id, scene: sc.id, s: r3(t), e: r3(t + d), text: s.text });
    (s.cards || []).forEach(c => cards.push({ id: c, scene: sc.id, tin: r3(t + 0.15) }));
    t += d;
  });
}
// 最後のシーン（まとめ）は、出典の前まで
const last = scenes[scenes.length - 1];
const sourcesStart = last.end;
const dur = sourcesStart + S.sourcesDur;
last.end = dur;

cards.forEach((c, i) => {
  const nx = cards[i + 1];
  const scEnd = scenes.find(s => s.id === c.scene).end;
  c.tout = r3(nx && nx.scene === c.scene ? nx.tin : scEnd - 0.2);
  Object.assign(c, S.cards[c.id]);
  const shown = c.tout - c.tin;
  if (shown < 4.0) warn.push(`カード ${c.id} の表示が ${shown.toFixed(2)} 秒（4秒未満）`);
});
const used = new Set(cards.map(c => c.id));
Object.keys(S.cards).forEach(k => { if (!used.has(k)) warn.push(`カード ${k} がどの字幕にも割り当てられていない`); });

// 読む速さ（1秒あたりの文字数）
let report = '';
for (const sc of S.scenes) {
  const ss = subs.filter(s => s.scene === sc.id);
  const n = ss.reduce((a, s) => a + chars(s.text), 0);
  const span = ss[ss.length - 1].e - ss[0].s;
  const mx = Math.max(...ss.map(s => chars(s.text) / (s.e - s.s)));
  report += `scene ${String(sc.id).padStart(2)} ${sc.start}-${sc.end}s  ${n}字 / ${span.toFixed(1)}秒 = ${(n / span).toFixed(2)}字/秒（最も速い字幕 ${mx.toFixed(2)}字/秒）\n`;
}
const allChars = subs.reduce((a, s) => a + chars(s.text), 0);
report += `合計 ${allChars}字、動画 ${dur}秒（出典 ${sourcesStart}秒から）\n`;
cards.forEach(c => { report += `  card ${c.id.padEnd(11)} ${c.tin.toFixed(1)} - ${c.tout.toFixed(1)} (${(c.tout - c.tin).toFixed(1)}s)\n`; });
console.log(report + (warn.length ? '警告:\n' + warn.join('\n') : '警告なし'));

const tl = { dur, sourcesStart, scenes, subs, cards, cardDefs: S.cards };
fs.writeFileSync(new URL('./timeline.js', import.meta.url), '// 生成: node build_timeline.mjs（script.json から）\nwindow.TL=' + JSON.stringify(tl) + ';\n');
const srtT = s => { let ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000); ms -= h * 3600000; const m = Math.floor(ms / 60000); ms -= m * 60000; const sec = Math.floor(ms / 1000); ms -= sec * 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms).padStart(3, '0')}`; };
fs.writeFileSync(new URL('../subtitles.srt', import.meta.url), subs.map((s, i) => `${i + 1}\n${srtT(s.s)} --> ${srtT(s.e)}\n${s.text}\n`).join('\n'));
if (warn.length) process.exitCode = 1;
