// «Uppdatera appen» överst i nyheterna för de gamla apparna (Carl 12-11). Körs när en ny version är ute i App Store:
//   node app/tools/uppdatera-nyhet.mjs 1.4.1        lägger två nyheter först i nyheter.json (sedan commit + push)
// 1.3 och 1.4 läser nyheter.json men inte «sprak», så grundtexten är engelska med en svensk rad. «tillVersion» gör
// att den nya versionen och senare hoppar över nyheten (notiser.js, 1.4.1). 1.0–1.2.1 hämtar inga nyheter alls.
// Från 1.4.1 står dessutom en knapp högst upp i startmenyn («senaste») tills appen är uppdaterad; den öppnar App Store.
//   • nu:            rutan visas i appen nästa gång spelet öppnas
//   • om två dagar:  en notis 18:00 (för den som har notiserna på och öppnat appen före dess) och rutan igen
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ver = process.argv[2];
if (!/^\d+\.\d+(\.\d+)?$/.test(ver || '')) { console.error('ange versionen, t.ex. 1.4.1'); process.exit(1); }
const pad = (x) => String(x).padStart(2, '0');
const tid = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const nu = new Date(), sen = new Date(nu.getTime() + 2 * 864e5); sen.setHours(18, 0, 0, 0);

const SPRAK = {
  sv: ['⬆️ UPPDATERA IMPERIUM', `VERSION ${ver} FINNS I APP STORE: JULFREDEN 20–31 DECEMBER, GAME CENTER OCH RÄTTNINGAR. ÖPPNA APP STORE OCH TRYCK PÅ UPPDATERA.`],
  de: ['⬆️ IMPERIUM AKTUALISIEREN', `VERSION ${ver} IST IM APP STORE: DER WEIHNACHTSFRIEDEN 20.–31. DEZEMBER, GAME CENTER UND KORREKTUREN. ÖFFNE DEN APP STORE UND TIPPE AUF AKTUALISIEREN.`],
  es: ['⬆️ ACTUALIZA IMPERIUM', `LA VERSIÓN ${ver} YA ESTÁ EN LA APP STORE: LA TREGUA DE NAVIDAD DEL 20 AL 31 DE DICIEMBRE, GAME CENTER Y CORRECCIONES. ABRE LA APP STORE Y TOCA ACTUALIZAR.`],
  fr: ['⬆️ METTEZ IMPERIUM À JOUR', `LA VERSION ${ver} EST SUR L'APP STORE : LA TRÊVE DE NOËL DU 20 AU 31 DÉCEMBRE, GAME CENTER ET DES CORRECTIONS. OUVREZ L'APP STORE ET TOUCHEZ METTRE À JOUR.`],
  it: ['⬆️ AGGIORNA IMPERIUM', `LA VERSIONE ${ver} È NELL'APP STORE: LA TREGUA DI NATALE DAL 20 AL 31 DICEMBRE, GAME CENTER E CORREZIONI. APRI L'APP STORE E TOCCA AGGIORNA.`],
  pt: ['⬆️ ATUALIZE O IMPERIUM', `A VERSÃO ${ver} ESTÁ NA APP STORE: A TRÉGUA DE NATAL DE 20 A 31 DE DEZEMBRO, GAME CENTER E CORREÇÕES. ABRA A APP STORE E TOQUE EM ATUALIZAR.`],
  pl: ['⬆️ ZAKTUALIZUJ IMPERIUM', `WERSJA ${ver} JEST W APP STORE: ROZEJM BOŻONARODZENIOWY 20–31 GRUDNIA, GAME CENTER I POPRAWKI. OTWÓRZ APP STORE I STUKNIJ UAKTUALNIJ.`],
  nl: ['⬆️ WERK IMPERIUM BIJ', `VERSIE ${ver} STAAT IN DE APP STORE: HET KERSTBESTAND VAN 20 TOT 31 DECEMBER, GAME CENTER EN VERBETERINGEN. OPEN DE APP STORE EN TIK OP WERK BIJ.`],
  nb: ['⬆️ OPPDATER IMPERIUM', `VERSJON ${ver} ER I APP STORE: JULEFREDEN 20.–31. DESEMBER, GAME CENTER OG RETTELSER. ÅPNE APP STORE OG TRYKK PÅ OPPDATER.`],
  da: ['⬆️ OPDATER IMPERIUM', `VERSION ${ver} ER I APP STORE: JULEFREDEN 20.–31. DECEMBER, GAME CENTER OG RETTELSER. ÅBN APP STORE OG TRYK PÅ OPDATER.`],
  tr: ['⬆️ IMPERIUM\'U GÜNCELLE', `${ver} SÜRÜMÜ APP STORE'DA: 20–31 ARALIK NOEL ATEŞKESİ, GAME CENTER VE DÜZELTMELER. APP STORE'U AÇ VE GÜNCELLE'YE DOKUN.`],
  id: ['⬆️ PERBARUI IMPERIUM', `VERSI ${ver} SUDAH ADA DI APP STORE: GENCATAN SENJATA NATAL 20–31 DESEMBER, GAME CENTER, DAN PERBAIKAN. BUKA APP STORE DAN KETUK PERBARUI.`],
  vi: ['⬆️ CẬP NHẬT IMPERIUM', `PHIÊN BẢN ${ver} ĐÃ CÓ TRÊN APP STORE: HƯU CHIẾN GIÁNG SINH 20–31/12, GAME CENTER VÀ CÁC BẢN SỬA LỖI. MỞ APP STORE VÀ CHẠM CẬP NHẬT.`],
  ar: ['⬆️ حدّث إمبريوم', `الإصدار ${ver} متاح في App Store: هدنة عيد الميلاد من 20 إلى 31 ديسمبر، وGame Center، وإصلاحات. افتح App Store واضغط تحديث.`],
};
const RAD = {
  sv: 'NY VERSION – TRYCK HÄR OCH UPPDATERA', de: 'NEUE VERSION – HIER TIPPEN UND AKTUALISIEREN', es: 'NUEVA VERSIÓN – TOCA AQUÍ PARA ACTUALIZAR',
  fr: 'NOUVELLE VERSION – TOUCHEZ ICI POUR METTRE À JOUR', it: 'NUOVA VERSIONE – TOCCA QUI PER AGGIORNARE', pt: 'NOVA VERSÃO – TOQUE AQUI PARA ATUALIZAR',
  pl: 'NOWA WERSJA – STUKNIJ TUTAJ, ABY UAKTUALNIĆ', nl: 'NIEUWE VERSIE – TIK HIER OM BIJ TE WERKEN', nb: 'NY VERSJON – TRYKK HER FOR Å OPPDATERE',
  da: 'NY VERSION – TRYK HER FOR AT OPDATERE', tr: 'YENİ SÜRÜM – GÜNCELLEMEK İÇİN BURAYA DOKUN', id: 'VERSI BARU – KETUK DI SINI UNTUK MEMPERBARUI',
  vi: 'PHIÊN BẢN MỚI – CHẠM VÀO ĐÂY ĐỂ CẬP NHẬT', ar: 'إصدار جديد – اضغط هنا للتحديث',
};
const senaste = {
  id: 'senaste', senaste: ver, rad: `⬆️ ${ver}: NEW VERSION – TAP HERE TO UPDATE`,
  sprak: Object.fromEntries(Object.entries(RAD).map(([k, r]) => [k, { rad: `⬆️ ${ver}: ${r}` }])),
};
const EN = `VERSION ${ver} IS IN THE APP STORE: THE CHRISTMAS TRUCE, DECEMBER 20–31, GAME CENTER AND FIXES. OPEN THE APP STORE AND TAP UPDATE.`;
const bas = (id, datum) => ({
  id, datum, tillVersion: ver,
  titel: '⬆️ UPDATE IMPERIUM · UPPDATERA',
  text: EN,
  rader: [`SVENSKA: ${SPRAK.sv[1]}`],
  sprak: Object.fromEntries(Object.entries(SPRAK).map(([k, [titel, text]]) => [k, { titel, text, rader: [] }])),
});
const fil = path.join(ROT, 'nyheter.json');
const lista = JSON.parse(fs.readFileSync(fil, 'utf8')).filter((n) => !String(n.id).startsWith('uppdatera-') && n.id !== 'senaste');
lista.unshift(bas(`uppdatera-${ver}-a`, tid(nu)), bas(`uppdatera-${ver}-b`, tid(sen)), senaste);
fs.writeFileSync(fil, JSON.stringify(lista, null, 1) + '\n');
console.log(`✓ nyheter.json: «uppdatera till ${ver}» först – nu (${tid(nu)}) och som notis ${tid(sen)}. Committa och pusha.`);
