const { chromium } = require('playwright');
const path = require('path');
const F = path.resolve('fonts/g');
const B = n => require('fs').readFileSync(F+'/GlacialIndifference-'+n+'.otf').toString('base64');
const out = '/home/user/testwelt/schriftzug';
const page = (bg) => `<!DOCTYPE html><html><head><style>
@font-face{font-family:GB;src:url(data:font/otf;base64,${B('Bold')})}
@font-face{font-family:GR;src:url(data:font/otf;base64,${B('Regular')})}
@page{size:297mm 210mm;margin:0}
html,body{margin:0;width:297mm;height:210mm;background:${bg};-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{display:flex;flex-direction:column;align-items:center;justify-content:center;color:#111}
.h{font-family:GB;letter-spacing:.22em;line-height:1;white-space:nowrap}
.s2{letter-spacing:.2em}
.s{font-family:GR;letter-spacing:.2em;line-height:1.25;text-align:center;white-space:nowrap}
span.x{display:inline-block}
</style></head><body>
<div><span class="x h" id="h">FUCK IT!</span></div>
<div class="s" id="s"><span class="x s2">let's go to</span><br><span class="x s2">Reykjavik</span></div>
</body></html>`;
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [name,bg] of [['weiss','#ffffff'],['gelb','#F5C400'],['transparent','transparent']]) {
    await p.setContent(page(bg)); await p.evaluate(()=>document.fonts.ready);
    await p.evaluate(()=>{
      const mm = 96/25.4, target = 277*mm;              // 10 mm Rand links/rechts
      const h = document.getElementById('h'), s = document.getElementById('s');
      const fit = (el, w) => { let f=100; el.style.fontSize=f+'px';
        const ls = parseFloat(getComputedStyle(el).letterSpacing);
        el.style.marginRight = (-ls)+'px';               // Nachlauf-Sperrung entfernen
        const real = el.getBoundingClientRect().width - ls; // tatsächliche Glyphenbreite
        f = f * w / real; el.style.fontSize=f+'px';
        el.style.marginRight = (-parseFloat(getComputedStyle(el).letterSpacing))+'px'; return f; };
      const fh = fit(h, target);
      s.style.fontSize = (fh*0.53)+'px';
      s.querySelectorAll('.s2').forEach(e=>e.style.marginRight=(-parseFloat(getComputedStyle(e).letterSpacing))+'px');
      s.style.marginTop = (fh*0.28)+'px';
    });
    await p.pdf({ path: `${out}/fuck-it-reykjavik_A4-quer_${name}.pdf`, width:'297mm', height:'210mm', printBackground:true });
    await p.setViewportSize({width:1123,height:794});
    await p.screenshot({ path: `${out}/vorschau_${name}.png` });
  }
  await b.close();
})();
