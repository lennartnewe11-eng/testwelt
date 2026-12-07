const { chromium } = require('playwright'); const fs=require('fs');
const [src,dst]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const p=await b.newPage();
 const svg=fs.readFileSync(src,'utf8').replace(/^<\?xml[^>]*>/,'').replace(/width="[^"]*" height="[^"]*"/,'width="297mm" height="210mm"');
 await p.setContent(`<!DOCTYPE html><html><head><style>@page{size:297mm 210mm;margin:0}html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${svg}</body></html>`);
 await p.pdf({path:dst,width:'297mm',height:'210mm',printBackground:false}); await b.close(); })();
