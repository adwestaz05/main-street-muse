// Submit all sitemap URLs to IndexNow (Bing, Yandex, Seznam, Naver). $0, no account.
// Key file must be live at https://mainandmuse.com/<key>.txt first.
const fs = require('fs');
const path = require('path');
const keyFile = fs.readdirSync(path.join(__dirname, '..', 'public')).find(f => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) { console.error('no IndexNow key file in public/'); process.exit(1); }
const key = keyFile.replace('.txt', '');
async function main() {
  const xml = await (await fetch('https://mainandmuse.com/sitemap.xml')).text();
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'mainandmuse.com', key, keyLocation: `https://mainandmuse.com/${key}.txt`, urlList }),
  });
  console.log(`IndexNow: ${urlList.length} urls -> HTTP ${r.status}`);
  if (![200, 202].includes(r.status)) { console.log(await r.text()); process.exit(1); }
}
main();
