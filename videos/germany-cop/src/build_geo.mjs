// 地図データ（world-atlas = Natural Earth）を投影して geo.js を作る: node build_geo.mjs
import fs from 'fs';
import { geoAzimuthalEqualArea, geoNaturalEarth1, geoPath, geoCentroid, geoBounds } from 'd3-geo';
import { feature, mesh } from 'topojson-client';

const load = f => JSON.parse(fs.readFileSync(new URL(`./node_modules/world-atlas/${f}`, import.meta.url)));
const r1 = v => Math.round(v * 10) / 10;

// ---- ヨーロッパ（ドイツ中心の正積方位図法） ----
const EU27 = ['040', '056', '100', '191', '196', '203', '208', '233', '246', '250', '276', '300', '348', '372', '380',
  '428', '440', '442', '470', '528', '616', '620', '642', '703', '705', '724', '752'];
const proj = geoAzimuthalEqualArea().rotate([-10, -52]);
const frame = { type: 'MultiPoint', coordinates: [] };
for (let lon = -45; lon <= 50; lon += 5) for (let lat = 30; lat <= 72; lat += 3) frame.coordinates.push([lon, lat]);
proj.fitExtent([[0, 0], [2000, 1400]], frame).clipExtent([[-300, -300], [2300, 1700]]);
const path = geoPath(proj).digits(1);

function countries(file, filter) {
  const topo = load(file);
  return feature(topo, topo.objects.countries).features.filter(filter);
}
const eur = countries('countries-50m.json', f => {
  const [[x0, y0], [x1, y1]] = geoBounds(f);
  return x1 > -50 && x0 < 60 && y1 > 25 && y0 < 75;
});
const europe = eur.map(f => ({ id: f.id, name: f.properties.name, eu: EU27.includes(f.id), d: path(f) })).filter(c => c.d);

// 拡大用（ドイツとその周辺、1:10m）
const detailBox = [[0, 45], [21, 57.5]];
const det = countries('countries-10m.json', f => {
  const [[x0, y0], [x1, y1]] = geoBounds(f);
  return x1 > detailBox[0][0] && x0 < detailBox[1][0] && y1 > detailBox[0][1] && y0 < detailBox[1][1] && x1 - x0 < 300;
});
const pDet = geoAzimuthalEqualArea().rotate([-10, -52]).scale(proj.scale()).translate(proj.translate())
  .clipExtent((() => { const a = proj([-2, 58.5]), b = proj([23, 44]); return [[a[0] - 60, a[1] - 60], [b[0] + 60, b[1] + 60]]; })());
const pathDet = geoPath(pDet).digits(2);
const detail = det.map(f => ({ id: f.id, name: f.properties.name, d: pathDet(f) })).filter(c => c.d);

const P = (lon, lat) => proj([lon, lat]).map(r1);
const pts = {
  DE: P(...geoCentroid(eur.find(f => f.id === '276'))),
  BE: P(4.6, 50.6),
  berlin: P(13.4, 52.52),
  ahr: P(7.0, 50.5),
  rhine: [[8.86, 47.66], [8.63, 47.70], [8.21, 47.62], [7.59, 47.56], [7.58, 48.03], [7.80, 48.58], [8.30, 49.03], [8.45, 49.32],
    [8.46, 49.49], [8.37, 49.63], [8.27, 50.00], [7.90, 49.97], [7.71, 50.15], [7.60, 50.36], [7.40, 50.44], [7.23, 50.58],
    [7.10, 50.73], [6.96, 50.94], [6.77, 51.23], [6.73, 51.43], [6.62, 51.66], [6.25, 51.83], [5.86, 51.85], [5.10, 51.88], [4.50, 51.90]].map(p => P(...p)),
  ahrRiver: [[6.65, 50.44], [6.80, 50.45], [6.90, 50.44], [6.99, 50.52], [7.10, 50.54], [7.17, 50.545], [7.27, 50.55]].map(p => P(...p)),
};
// 経緯度の箱 → 投影後の箱（表示範囲を決めるため）
function box(lon0, lat0, lon1, lat1) {
  let xs = [], ys = [];
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) {
    const p = proj([lon0 + (lon1 - lon0) * i / 20, lat0 + (lat1 - lat0) * j / 20]); xs.push(p[0]); ys.push(p[1]);
  }
  return [r1(Math.min(...xs)), r1(Math.min(...ys)), r1(Math.max(...xs)), r1(Math.max(...ys))];
}
const boxes = {
  europe: box(-11, 36, 31, 61),
  atlantic: box(-38, 36, 36, 66),
  germany: box(2.5, 47, 15.5, 55),
  rhine: box(4, 47.3, 11, 52.2),
  eu: box(-12, 35, 32, 66),
};

// ---- 世界（中国と湾岸の産油国を示す） ----
const w = countries('countries-110m.json', () => true);
const wproj = geoNaturalEarth1().rotate([-60, 0]);
const wframe = { type: 'MultiPoint', coordinates: [[-15, 5], [145, 5], [-15, 62], [145, 62]] };
wproj.fitExtent([[0, 0], [1000, 560]], wframe).clipExtent([[-50, -50], [1050, 610]]);
const wpath = geoPath(wproj).digits(1);
const GULF = ['682', '784', '634', '414', '512', '048'];
const world = w.map(f => ({ id: f.id, name: f.properties.name, g: f.id === '276' ? 'de' : f.id === '156' ? 'cn' : GULF.includes(f.id) ? 'gulf' : EU27.includes(f.id) ? 'eu' : '', d: wpath(f) })).filter(c => c.d);
const W = (lon, lat) => wproj([lon, lat]).map(r1);
const wpts = { DE: W(10.4, 51.1), CN: W(104, 35), GULF: W(48, 24.5) };

const out = { europe, detail, pts, boxes, world, wpts };
fs.writeFileSync(new URL('./geo.js', import.meta.url), '// 生成: node build_geo.mjs（Natural Earth / world-atlas）\nwindow.GEO=' + JSON.stringify(out) + ';\n');
console.log('europe', europe.length, 'detail', detail.length, 'world', world.length, 'bytes', fs.statSync(new URL('./geo.js', import.meta.url)).size);
console.log(pts.DE, boxes);
