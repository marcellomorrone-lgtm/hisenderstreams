const fs = require('node:fs');
const path = require('node:path');
const out = process.argv[2] || 'dist';
fs.mkdirSync(out, {recursive:true});
for(const name of fs.readdirSync('.')){
  if(name.startsWith('.') || name==='dist' || name.endsWith('.cjs') || name.endsWith('.md')) continue;
  fs.cpSync(name,path.join(out,name),{recursive:true});
}
process.chdir(out);
fs.mkdirSync('tv-senderstreams',{recursive:true});
fs.copyFileSync('index.html','tv-senderstreams/index.html');
let home=fs.readFileSync('premium-home/index.html','utf8')
 .replace(/(src|href)="(?=[a-zA-Z0-9-]+(?:\/|\.(?:css|js)))/g,'$1="/premium-home/')
 .replace(/srcset="([^"]+)"/g,(_,v)=>'srcset="'+v.replace(/(^|,\s*)assets\//g,'$1/premium-home/assets/')+'"');
home = home.replace('</head>', [
  '<link rel="canonical" href="https://hotelinnovativ.pages.dev/">',
  '<meta property="og:type" content="website">',
  '<meta property="og:site_name" content="Hotelinnovativ">',
  '<meta property="og:title" content="Hotelinnovativ | Digitale Lösungen für Hotels">',
  '<meta property="og:description" content="Vom ersten Gästekontakt bis zum laufenden Betrieb. Entdecken Sie sechs Lösungen für Ihr Hotel.">',
  '<meta property="og:url" content="https://hotelinnovativ.pages.dev/">',
  '<meta property="og:image" content="https://hotelinnovativ.pages.dev/premium-home/assets/scene-lobby.webp">',
  '<meta property="og:image:alt" content="Reisende in einer Hotellobby">',
  '</head>'
].join('\n'));
fs.writeFileSync('index.html',home);
for(const file of fs.readdirSync('.',{recursive:true})){
 if(!file.endsWith('.html') && file!=='tour.js') continue;
 let h=fs.readFileSync(file,'utf8').replaceAll('hisenderstreams.pages.dev','hotelinnovativ.pages.dev')
  .replaceAll('/?design=20260720v6','/tv-senderstreams/')
  .replace(/href="(?:\.\.|https:\/\/hotelinnovativ\.pages\.dev)?\/premium-home\/(?=["?#])/g,'href="/');
 if(/^(tv-senderstreams|en|fr|it)[\\/]index.html$/.test(file)) h=h.replaceAll('https://hotelinnovativ.pages.dev/"','https://hotelinnovativ.pages.dev/tv-senderstreams/"').replaceAll('href="/"','href="/tv-senderstreams/"');
 if(file==='tour.js')h=h.replace("['/premium-home/',","['/',");
 fs.writeFileSync(file,h);
}
fs.appendFileSync('_redirects','\n/premium-home/ / 302\n');
