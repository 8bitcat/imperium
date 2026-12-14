// IMPERIUM 1.6 RIKETS GLANS (Kontrolltornet «Expandera allt» 12-14, E3 kosmetika): ditt rike får en glödande kant
// på jordgloben. Sex glanser. Fyra tjänas i spelet:
//   guld     DEN GYLLENE GLANSEN – hela reliksamlingen (12 reliker i rymden)
//   kristall XHOLS KRISTALLKANT   – besegra Xholsvärmen (modersskeppet på månen)
//   magma    KARMINS MAGMAKANT    – besegra Karminväldet (Det sovande rådets sal på Mars)
//   svavel   VESPERS SVAVELSKEN   – besegra Vesperhovet (Molntronen på Venus)
// Två finns bara i GLANSPAKETET i iPhone-appen (det öppnar alla sex): neon och plasma.
// Upplåsningarna och valet ligger utanför sparfilerna (localStorage), så de gäller alla partier – som arterna i
// space-ui.js beatenAliens. Appen sätter window.__imperiumGlansGate = { owned() → bool, open(klar) }.
// Globen ritar glansen runt ägarmeshen med samma färg som riket (globe.js realmGlow).

export const GLANS = [
  { id: 'guld', icon: '\u{1F3DB}\u{FE0F}', name: 'DEN GYLLENE GLANSEN', glow: '#ffd23a', edge: '#fff2a0', blur: 9, how: 'SAMLA ALLA 12 RELIKER I RYMDEN' },
  { id: 'kristall', icon: '\u{1F48E}', name: 'XHOLS KRISTALLKANT', glow: '#7af0ff', edge: '#e6fdff', blur: 8, how: 'BESEGRA XHOLSVÄRMEN PÅ MÅNEN', art: 'xhol' },
  { id: 'magma', icon: '\u{1F98E}', name: 'KARMINS MAGMAKANT', glow: '#ff6a3d', edge: '#ffd0a0', blur: 8, how: 'BESEGRA KARMINVÄLDET PÅ MARS', art: 'karmin' },
  { id: 'svavel', icon: '\u{1FABC}', name: 'VESPERS SVAVELSKEN', glow: '#c8ff3a', edge: '#ffffb0', blur: 10, how: 'BESEGRA VESPERHOVET PÅ VENUS', art: 'vesper' },
  { id: 'neon', icon: '\u{1F4A1}', name: 'NEONGRÄNSEN', glow: '#39d7ff', edge: '#ffffff', blur: 12, how: 'GLANSPAKETET', shop: true },
  { id: 'plasma', icon: '\u{1F52E}', name: 'PLASMAKANTEN', glow: '#ff4fd8', edge: '#ffd6f6', blur: 12, how: 'GLANSPAKETET', shop: true },
];
const VAL = 'imperium.glans';          // vald glans (id eller tomt)
const GULD = 'imperium.glans.guld';    // '1' när reliksamlingen har varit komplett i något parti
const ARTER = 'imperium.arter';        // space-ui.js ARTER_KEY

const ls = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* fullt */ } };
const beaten = () => { try { const a = JSON.parse(ls(ARTER) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
const gate = () => { try { return window.__imperiumGlansGate || null; } catch { return null; } };
export const glansPack = () => { try { return !!gate()?.owned?.(); } catch { return false; } };

export function glansOpen(id) {
  const g = GLANS.find((x) => x.id === id);
  if (!g) return false;
  if (glansPack()) return true;
  if (g.shop) return false;
  if (g.id === 'guld') return ls(GULD) === '1';
  return beaten().includes(g.art);
}
export const glansCount = () => GLANS.filter((g) => glansOpen(g.id)).length;
export function markRelicsDone() { lsSet(GULD, '1'); }
export function chosenGlans() {
  const id = ls(VAL);
  return id && glansOpen(id) ? GLANS.find((g) => g.id === id) : null;
}
export function chooseGlans(id) { lsSet(VAL, id && glansOpen(id) ? id : ''); }

// raden under färgvalet (main.js renderColorPick). onPick(id) väljer, onBuy() öppnar köpet.
export function glansHtml() {
  const cur = chosenGlans()?.id || '';
  const n = glansCount();
  let h = `<div class="cptitle">\u{2728} RIKETS GLANS — ${n}/${GLANS.length} UPPLÅSTA</div><div class="glanslist">`;
  h += `<button class="glans${cur ? '' : ' on'}" data-glans="">INGEN</button>`;
  for (const g of GLANS) {
    const open = glansOpen(g.id);
    h += `<button class="glans${cur === g.id ? ' on' : ''}${open ? '' : ' locked'}" data-glans="${g.id}" style="--gl:${g.glow}" title="${open ? g.name : g.how}">${g.icon} ${g.name}${open ? '' : ` <i>\u{1F512} ${g.how}</i>`}</button>`;
  }
  h += '</div>';
  return h;
}
export function bindGlans(box, after) {
  for (const b of box.querySelectorAll('[data-glans]')) {
    b.addEventListener('click', () => {
      const id = b.dataset.glans;
      const g = GLANS.find((x) => x.id === id);
      if (id && !glansOpen(id)) {
        const gt = gate();
        if (g?.shop || gt) { if (gt) gt.open?.(() => after?.()); else after?.('shop'); return; }
        after?.('locked', g);
        return;
      }
      chooseGlans(id);
      after?.();
    });
  }
}
