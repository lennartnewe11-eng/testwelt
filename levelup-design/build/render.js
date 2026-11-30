// Rendert alle SVGs aus ../svg als PNG (transparent, wo kein Hintergrund) nach ../png
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const IN = path.join(__dirname, '..', 'svg'), OUT = path.join(__dirname, '..', 'png');
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  for (const f of fs.readdirSync(IN).filter(f => f.endsWith('.svg'))) {
    const src = fs.readFileSync(path.join(IN, f), 'utf8');
    const [, w, h] = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
    const scale = w < 1000 ? 2 : 1;
    const p = await b.newPage({ viewport: { width: Math.ceil(w), height: Math.ceil(h) }, deviceScaleFactor: scale });
    await p.setContent(`<html><body style="margin:0;background:transparent">${src}</body></html>`);
    await p.screenshot({ path: path.join(OUT, f.replace('.svg', '.png')), omitBackground: true });
    await p.close();
  }
  await b.close();
  console.log('PNGs:', fs.readdirSync(OUT).length);
})();
