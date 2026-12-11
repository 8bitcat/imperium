// Skickar en nyhet ur nyheter.json som push till alla spelare med pushkod, på deras språk (Carl 12-11: svärmens signal).
//   node server/nyhet.mjs <nyhets-id>            bara räkna (torrkörning)
//   node server/nyhet.mjs <nyhets-id> --skicka   skicka på riktigt
// Nyckeln läses ur C:\Users\palss\.secrets\imperium-admin.txt och skrivs aldrig ut.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const [id, flagga] = process.argv.slice(2);
const n = JSON.parse(fs.readFileSync(path.join(ROT, 'nyheter.json'), 'utf8')).find((x) => x.id === id);
if (!n) { console.error('ingen nyhet med id', id); process.exit(1); }
const texter = { en: [n.titel, n.text] };
for (const [k, v] of Object.entries(n.sprak || {})) texter[k] = [v.titel || n.titel, v.text || n.text];
const admin = fs.readFileSync('C:/Users/palss/.secrets/imperium-admin.txt', 'utf8').trim();
const r = await fetch('https://imperium.8bitcat.io/admin/nyhet', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-admin': admin },
  body: JSON.stringify({ id, texter, torr: flagga !== '--skicka' }),
});
console.log(r.status, JSON.stringify(await r.json()));
