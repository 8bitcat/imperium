// «Fler spel från 8bitcat» (app.js, rutan FLER SPEL): de andra apparna med sina namn i App Store per språk
// (appInfoLocalizations i App Store Connect 2026-12-07) och ikonerna härbredvid (artworkUrl512 från
// itunes.apple.com/lookup, nedskalade till 144 px), så att rutan fungerar utan nät. Imperium själv visas aldrig.
// Mappen hoppas över av språkbytet i build.mjs: namnen är egennamn och översätts inte här.
window.IM_FLERSPEL = [
  { id: '6818844405', namn: { sv: 'Pixelcity', 'en-US': 'Pixelcity: Life Sim', no: 'Pixelcity – livssimulator', '*': 'Pixelcity' } },
  { id: '6839119728', namn: { sv: 'Mobilfabriken', '*': 'Smartphone Empire' } },
  { id: '6841989640', namn: {
    sv: 'Momiji: Lär dig japanska', 'en-US': 'Momiji: Learn Japanese', 'es-ES': 'Momiji: Aprende japonés', 'de-DE': 'Momiji: Japanisch lernen',
    'fr-FR': 'Momiji: apprendre le japonais', it: 'Momiji: Impara il giapponese', 'pt-BR': 'Momiji: Aprenda japonês', pl: 'Momiji: Nauka japońskiego',
    'nl-NL': 'Momiji: Japans leren', no: 'Momiji: Lær deg japansk', da: 'Momiji: Lær japansk', tr: 'Momiji: Japonca Öğren',
    id: 'Momiji: Belajar Bahasa Jepang', vi: 'Momiji: Học tiếng Nhật', '*': 'Momiji: Learn Japanese' } },
  { id: '6821125548', namn: { sv: 'Pixelskolan' }, bara: 'sv' },   // bara på svenska (skolan är svensk)
];
