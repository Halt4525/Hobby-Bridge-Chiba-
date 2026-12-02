// 地球の陸地データ（world-atlas = Natural Earth 1:110m）を geo.js に書き出す: node build_geo.mjs
// 経度・緯度のまま保存し、画面では d3-geo の正射図法（宇宙から見た地球）で毎コマ描く
import fs from 'fs';
import { feature } from 'topojson-client';

const load = f => JSON.parse(fs.readFileSync(new URL(`./node_modules/world-atlas/${f}`, import.meta.url)));
const r2 = v => Math.round(v * 100) / 100;
const topo = load('land-110m.json');
const land = feature(topo, topo.objects.land);
const round = c => Array.isArray(c[0]) ? c.map(round) : [r2(c[0]), r2(c[1])];
land.features.forEach(f => { f.geometry.coordinates = round(f.geometry.coordinates); delete f.properties; });
const out = { land };
fs.writeFileSync(new URL('./geo.js', import.meta.url), '// 生成: node build_geo.mjs（Natural Earth / world-atlas 1:110m）\nwindow.GEO=' + JSON.stringify(out) + ';\n');
console.log('features', land.features.length, 'bytes', fs.statSync(new URL('./geo.js', import.meta.url)).size);
