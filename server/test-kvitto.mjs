// Provar kvittokontrollen (src/kvitto.js) med en egen kedja från openssl: rot P-384 → mellanled P-384 → löv P-256,
// samma form som Apples. Riktiga kvitton kan inte tillverkas – rotens fingeravtryck byts bara här.
//   node server/test-kvitto.mjs
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { kontrollera } from './src/kvitto.js';
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'kvitto-'));
const o = (c) => execSync(`openssl ${c}`, { cwd: d, stdio: 'pipe' });
o('ecparam -name secp384r1 -genkey -noout -out rot.key');
o('req -new -x509 -key rot.key -sha384 -days 30 -subj "/CN=Prov Rot" -out rot.pem');
o('ecparam -name secp384r1 -genkey -noout -out mellan.key');
o('req -new -key mellan.key -subj "/CN=Prov Mellan" -out mellan.csr');
fs.writeFileSync(path.join(d, 'ca.ext'), 'basicConstraints=critical,CA:TRUE\n');
o('x509 -req -in mellan.csr -CA rot.pem -CAkey rot.key -CAcreateserial -sha384 -days 30 -extfile ca.ext -out mellan.pem');
o('ecparam -name prime256v1 -genkey -noout -out lov.key');
o('req -new -key lov.key -subj "/CN=Prov Lov" -out lov.csr');
o('x509 -req -in lov.csr -CA mellan.pem -CAkey mellan.key -CAcreateserial -sha384 -days 30 -out lov.pem');
const der = (f) => o(`x509 -in ${f} -outform der`).toString('base64');
const x5c = ['lov.pem', 'mellan.pem', 'rot.pem'].map(der);
const rot = crypto.createHash('sha256').update(Buffer.from(x5c[2], 'base64')).digest('hex');
const b64u = (x) => Buffer.from(x).toString('base64url');
const kop = { bundleId: 'io.eightbitcat.imperium', productId: 'io.eightbitcat.imperium.server', transactionId: '2000000123', originalTransactionId: '2000000100', environment: 'Sandbox' };
const signera = (payload) => {
  const h = b64u(JSON.stringify({ alg: 'ES256', x5c })), p = b64u(JSON.stringify(payload));
  const s = crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key: fs.readFileSync(path.join(d, 'lov.key')), dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return `${h}.${p}.${s}`;
};
let fel = 0;
const ok = (v, t) => { console.log(`${v ? '  ok ' : '  FEL'} ${t}`); if (!v) fel++; };
const jws = signera(kop);
const r = await kontrollera(jws, { rot, markOid: false });
ok(r.ok && r.kop.productId === kop.productId && r.kop.originalTransactionId === '2000000100', `ett rätt kvitto godtas (${JSON.stringify(r).slice(0, 120)})`);
ok(!(await kontrollera(jws, { markOid: false })).ok, 'annan rot (Apples) → nekas');
ok(!(await kontrollera(jws, { rot })).ok, 'utan Apples märken → nekas');
const [h, , s] = jws.split('.');
ok(!(await kontrollera(`${h}.${b64u(JSON.stringify({ ...kop, productId: 'x' }))}.${s}`, { rot, markOid: false })).ok, 'ändrat köp → signaturen stämmer inte');
const falsk = JSON.parse(Buffer.from(h, 'base64url')); falsk.x5c = [x5c[1], x5c[1], x5c[2]];
ok(!(await kontrollera(`${b64u(JSON.stringify(falsk))}.${jws.split('.')[1]}.${s}`, { rot, markOid: false })).ok, 'fel löv → nekas');
ok(!(await kontrollera('abc', { rot })).ok && !(await kontrollera('', {})).ok, 'skräp → nekas');
fs.rmSync(d, { recursive: true, force: true });
console.log(fel ? `${fel} FEL` : 'ALLT GRÖNT');
process.exit(fel ? 1 : 0);
