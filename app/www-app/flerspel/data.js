// «Fler spel från 8bitcat» (app.js, rutan FLER SPEL): de andra apparna med sina namn i App Store per språk
// (appInfoLocalizations i App Store Connect 2026-12-07) och ikonerna härbredvid (artworkUrl512 från
// itunes.apple.com/lookup, nedskalade till 144 px), så att rutan fungerar utan nät. Imperium själv visas aldrig.
// Mappen hoppas över av språkbytet i build.mjs: namnen är egennamn och översätts inte här.
window.IM_FLERSPEL = [
  { id: '6818844405', namn: { sv: 'Pixelcity', 'en-US': 'Pixelcity: Life Sim', no: 'Pixelcity – livssimulator', '*': 'Pixelcity' } },
  { id: '6839119728', namn: { sv: 'Mobilfabriken', '*': 'Smartphone Empire' } },
  // 1.4.2 (Carl 12-12, grundreglerna: «Fler spel» i varje app): namnen är lika i alla 15 butiker (lookup per land)
  { id: '6843512242', namn: { '*': 'Last Fire: Survive the Night' } },
  { id: '6843474604', namn: { '*': 'Moon Dust Inc' } },
  { id: '6843678986', namn: { '*': '2011 Jupiter Incident Lite' } },   // gratisversionen hellre än fullversionen
  { id: '6844266864', namn: { '*': 'Add & Conquer' } },
  { id: '6845551031', namn: { '*': 'Survive the Sea' } },
  { id: '6845627013', namn: { '*': 'Kurvkungen' } },
  { id: '6840662887', namn: { '*': 'Strength Stretching' } },
  { id: '6841989640', namn: {
    sv: 'Momiji: Lär dig japanska', 'en-US': 'Momiji: Learn Japanese', 'es-ES': 'Momiji: Aprende japonés', 'de-DE': 'Momiji: Japanisch lernen',
    'fr-FR': 'Momiji: apprendre le japonais', it: 'Momiji: Impara il giapponese', 'pt-BR': 'Momiji: Aprenda japonês', pl: 'Momiji: Nauka japońskiego',
    'nl-NL': 'Momiji: Japans leren', no: 'Momiji: Lær deg japansk', da: 'Momiji: Lær japansk', tr: 'Momiji: Japonca Öğren',
    id: 'Momiji: Belajar Bahasa Jepang', vi: 'Momiji: Học tiếng Nhật', '*': 'Momiji: Learn Japanese' } },
  { id: '6821125548', namn: { sv: 'Pixelskolan' }, bara: 'sv' },   // bara på svenska (skolan är svensk)
  { id: '6842198520', namn: { sv: 'Elprisprognos: Elpris idag' }, bara: 'sv' },   // bara i den svenska butiken
];
