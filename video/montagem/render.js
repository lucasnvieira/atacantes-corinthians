/* node render.js tempos.json ini fim saida.mp4 : quadros do intervalo [ini,fim) em 30 q/s */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'),
  fs = require('fs'),
  { spawn } = require('child_process');
const [, , tj, a, z, sai] = process.argv;
(async () => {
  const T = JSON.parse(fs.readFileSync(tj));
  const b = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ['--no-sandbox', '--allow-file-access-from-files'],
  });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  let er = 0;
  p.on('pageerror', (e) => {
    if (er++ < 4) console.log('ERRO', e.stack.slice(0, 300));
  });
  p.on('console', (m) => {
    if (er++ < 4) console.log(m.text());
  });
  await p.goto('file://' + __dirname + '/filme.html');
  await p.waitForTimeout(400);
  await p.evaluate(async (T) => {
    await document.fonts.load('500 20px Mono');
    await document.fonts.load('400 20px Jersey');
    for (const w of [400, 600, 700]) await document.fonts.load(w + ' 20px Archivo');
    prepara(T);
  }, T);
  const f = spawn('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-f',
    'image2pipe',
    '-c:v',
    'mjpeg',
    '-framerate',
    '30',
    '-i',
    '-',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '19',
    '-pix_fmt',
    'yuv420p',
    '-g',
    '60',
    '-threads',
    '2',
    sai,
  ]);
  const t0 = Date.now();
  for (let n = +a; n < +z; n++) {
    const d = await p.evaluate(async (t) => {
      await filme(t);
      return c.toDataURL('image/jpeg', 0.92);
    }, n / 30);
    if (!f.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise((r) => f.stdin.once('drain', r));
  }
  f.stdin.end();
  await new Promise((r) => f.on('close', r));
  console.log(a, z, ((Date.now() - t0) / (z - a)).toFixed(0), 'ms/q');
  await b.close();
})();
