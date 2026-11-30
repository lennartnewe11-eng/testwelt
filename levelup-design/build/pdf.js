// Rendert alle SVGs als Vektor-PDF in exakter Motivgröße nach ../export/pdf
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const IN = path.join(__dirname, '..', 'svg'), OUT = path.join(__dirname, '..', 'export', 'pdf');
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const f of fs.readdirSync(IN).filter(f => f.endsWith('.svg'))) {
    const src = fs.readFileSync(path.join(IN, f), 'utf8');
    const [, w, h] = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
    await p.setContent(`<style>@page{size:${w}px ${h}px;margin:0}html,body{margin:0}svg{display:block}</style>${src}`);
    await p.pdf({ path: path.join(OUT, f.replace('.svg', '.pdf')), width: w + 'px', height: h + 'px', printBackground: true, pageRanges: '1' });
  }
  await b.close(); console.log('PDFs:', fs.readdirSync(OUT).length);
})();
