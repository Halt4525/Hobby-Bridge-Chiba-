// コマを書き出して動画にする
//   node render.js out.mp4 [--nosubs] [--from 秒] [--to 秒] [--audio build/audio.wav]
// 並列に書き出すときは --from/--to で区間を分け、最後に ffmpeg で連結する（make_video.sh を参照）
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  const out = path.resolve(process.argv[2] || 'out.mp4');
  const subs = !process.argv.includes('--nosubs');
  const FPS = 30;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto('file://' + path.join(__dirname, 'animation.html'));
  await page.evaluate(() => window.ready);
  const dur = await page.evaluate(() => window.DURATION);
  const N = Math.round(dur * FPS);
  const f0 = Math.round(parseFloat(arg('--from', '0')) * FPS), f1 = Math.min(N, Math.round(parseFloat(arg('--to', String(dur))) * FPS));
  const audio = arg('--audio', null);
  const ffArgs = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-'];
  if (audio) ffArgs.push('-i', path.resolve(audio));
  ffArgs.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-r', String(FPS));
  if (audio) ffArgs.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
  ffArgs.push('-movflags', '+faststart', out);
  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    await page.evaluate(([t, s]) => window.drawFrame(t, { subs: s }), [f / FPS, subs]);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - f0) % 600 === 0) console.log(`${path.basename(out)}: frame ${f - f0}/${f1 - f0}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  if (errs.length) console.log('ERRORS:\n' + errs.join('\n'));
  console.log(`done: ${f1 - f0} frames -> ${out} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
