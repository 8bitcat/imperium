// V5.30 SLAGFÄLTEN: provar alla slagfältsmallar för alla biomer + staden med många frön — spelbarhet (checkMap),
// determinism (samma seed ger samma karta, PvP kräver det) och hur ofta varje mall väljs.
//   node tools/check-battlemaps.mjs [antal frön] [--visa]
const N = +(process.argv[2] || 400);
const M = await import('../v4/js/battlemaps.js');
const { genBattleMap, checkMap, MALLAR, URBAN, sideRoom, COLS, ROWS } = M;
const TECKEN = '.TBvF=SkmRiHt';
const rita = (t) => t.map((r) => r.map((v) => TECKEN[v]).join('')).join('\n');
let fel = 0;
const rapport = [];
const prova = (biom, urban, mall) => {
  const ut = { biom: urban ? 'STAD/' + biom : biom, mall, ok: 0, annan: 0, plats: [] };
  for (let s = 1; s <= N; s++) {
    const seed = s * 7919 + 13;
    const a = genBattleMap(biom, seed, urban, mall);
    const b = genBattleMap(biom, seed, urban, mall);
    if (JSON.stringify(a) !== JSON.stringify(b)) { fel++; console.log('INTE DETERMINISTISK', biom, mall, seed); }
    const f = checkMap(a.terr);
    if (f) { fel++; console.log('OSPELBAR', biom, mall, seed, f); console.log(rita(a.terr)); }
    if (a.terr.length !== ROWS || a.terr.some((r) => r.length !== COLS)) { fel++; console.log('FEL STORLEK'); }
    if (a.id === mall) ut.ok++; else ut.annan++;
    ut.plats.push(Math.min(sideRoom(a.terr, 0), sideRoom(a.terr, 1)));
  }
  ut.plats = `${Math.min(...ut.plats)}–${Math.max(...ut.plats)} (snitt ${(ut.plats.reduce((a, b) => a + b, 0) / ut.plats.length).toFixed(1)})`;
  rapport.push(ut);
};
for (const [biom, lista] of Object.entries(MALLAR)) for (const m of lista) prova(biom, false, m.id);
for (const biom of Object.keys(MALLAR)) for (const m of URBAN) prova(biom, true, m.id);
for (const r of rapport) console.log(`${r.biom.padEnd(14)} ${r.mall.padEnd(22)} egen ${String(r.ok).padStart(4)}  reserv ${String(r.annan).padStart(4)}  plats ${r.plats}`);
// fördelningen när fröet väljer mallen
for (const biom of Object.keys(MALLAR)) {
  const n = {};
  for (let s = 1; s <= N; s++) { const a = genBattleMap(biom, s * 104729 + 1, false); n[a.id] = (n[a.id] || 0) + 1; }
  console.log(biom, JSON.stringify(n));
}
const u = {};
for (let s = 1; s <= N; s++) { const a = genBattleMap('GRAS', s * 104729 + 1, true); u[a.id] = (u[a.id] || 0) + 1; }
console.log('STAD', JSON.stringify(u));
// exempel
if (process.argv.includes('--visa')) for (const [biom, lista] of Object.entries(MALLAR)) for (const m of [...lista, ...URBAN]) { const a = genBattleMap(biom, 4242, URBAN.includes(m), m.id); console.log(`\n${biom} ${a.namn}\n${rita(a.terr)}`); }
console.log(fel ? `${fel} FEL` : 'ALLA KARTOR SPELBARA OCH DETERMINISTISKA');
process.exit(fel ? 1 : 0);
