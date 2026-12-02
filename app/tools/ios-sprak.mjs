// Appens 15 språk i iOS-projektet (körs av ios-plist.mjs, kan köras hur många gånger som helst):
//   ios/App/App/<id>.lproj/InfoPlist.strings  appens namn + texten i Apples spårningsfråga (ATT) på språket
//   project.pbxproj                            variantgruppen InfoPlist.strings, resursen och knownRegions
// Utan detta visar App Store bara ett språk, och iOS-dialogerna blir fel språk. Samma upplägg som Pixelcity.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IOS = path.join(APP, 'ios', 'App');
const PBX = path.join(IOS, 'App.xcodeproj', 'project.pbxproj');

export const SPARNING = {
  sv: 'Används bara för att visa annonser som passar dig bättre. Spelet fungerar lika bra om du säger nej.',
  en: 'Used only to show ads that suit you better. The game works just as well if you say no.',
  es: 'Solo se usa para mostrarte anuncios más acordes a ti. El juego funciona igual de bien si dices que no.',
  de: 'Wird nur genutzt, um dir passendere Werbung zu zeigen. Das Spiel funktioniert genauso gut, wenn du ablehnst.',
  fr: 'Utilisé uniquement pour vous montrer des publicités plus pertinentes. Le jeu fonctionne tout aussi bien si vous refusez.',
  it: 'Usato solo per mostrarti annunci più adatti a te. Il gioco funziona altrettanto bene se dici di no.',
  pt: 'Usado apenas para mostrar anúncios mais adequados a você. O jogo funciona igualmente bem se você recusar.',
  pl: 'Używane tylko do wyświetlania reklam lepiej dopasowanych do ciebie. Gra działa tak samo dobrze, jeśli odmówisz.',
  nl: 'Alleen gebruikt om advertenties te tonen die beter bij je passen. Het spel werkt net zo goed als je nee zegt.',
  nb: 'Brukes bare til å vise annonser som passer deg bedre. Spillet fungerer like bra om du sier nei.',
  da: 'Bruges kun til at vise annoncer, der passer bedre til dig. Spillet virker lige så godt, hvis du siger nej.',
  tr: 'Yalnızca sana daha uygun reklamlar göstermek için kullanılır. Hayır desen de oyun aynı şekilde çalışır.',
  id: 'Hanya digunakan untuk menampilkan iklan yang lebih sesuai untuk Anda. Game tetap berjalan sama baiknya jika Anda menolak.',
  vi: 'Chỉ dùng để hiển thị quảng cáo phù hợp hơn với bạn. Trò chơi vẫn hoạt động tốt như vậy nếu bạn từ chối.',
  ar: 'يُستخدم فقط لعرض إعلانات تناسبك أكثر. تعمل اللعبة بالقدر نفسه إذا رفضت.',
};
export const SPRAK = Object.keys(SPARNING);
const hex = (n) => n.toString(16).toUpperCase().padStart(2, '0');
const id = (n) => `7A1B0C${hex(n)}2FE9A00000A1B2C3`;
const GRUPP = id(0x90), BYGG = id(0x91);

export function sprakIos() {
  for (const s of SPRAK) {
    const d = path.join(IOS, 'App', `${s}.lproj`);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'InfoPlist.strings'),
      `/* Imperium – ${s} */\n"CFBundleDisplayName" = "Imperium";\n"NSUserTrackingUsageDescription" = "${SPARNING[s].replace(/"/g, '\\"')}";\n`);
  }
  let t = fs.readFileSync(PBX, 'utf8');
  const fore = t;
  const ref = (s, i) => `${id(i + 1)} /* ${s} */`;
  // filreferenserna
  for (const [i, s] of SPRAK.entries()) {
    if (t.includes(`${id(i + 1)} /* ${s} */ = {`)) continue;
    t = t.replace('/* End PBXFileReference section */',
      `\t\t${ref(s, i)} = {isa = PBXFileReference; lastKnownFileType = text.plist.strings; name = ${s}; path = ${s}.lproj/InfoPlist.strings; sourceTree = "<group>"; };\n/* End PBXFileReference section */`);
  }
  // variantgruppen (skrivs om helt, så att listan alltid är alla språk)
  const grupp = `\t\t${GRUPP} /* InfoPlist.strings */ = {\n\t\t\tisa = PBXVariantGroup;\n\t\t\tchildren = (\n${SPRAK.map((s, i) => `\t\t\t\t${ref(s, i)},\n`).join('')}\t\t\t);\n\t\t\tname = InfoPlist.strings;\n\t\t\tsourceTree = "<group>";\n\t\t};\n`;
  const gre = new RegExp(`\\t\\t${GRUPP} /\\* InfoPlist\\.strings \\*/ = \\{[\\s\\S]*?\\n\\t\\t\\};\\n`);
  t = gre.test(t) ? t.replace(gre, grupp) : t.replace('/* End PBXVariantGroup section */', grupp + '/* End PBXVariantGroup section */');
  // resursen i bygget
  if (!t.includes(`${BYGG} /* InfoPlist.strings in Resources */ = {`)) {
    t = t.replace('/* End PBXBuildFile section */', `\t\t${BYGG} /* InfoPlist.strings in Resources */ = {isa = PBXBuildFile; fileRef = ${GRUPP} /* InfoPlist.strings */; };\n/* End PBXBuildFile section */`);
    t = t.replace(/(isa = PBXResourcesBuildPhase;\n\t\t\tbuildActionMask = \d+;\n\t\t\tfiles = \(\n)/, `$1\t\t\t\t${BYGG} /* InfoPlist.strings in Resources */,\n`);
  }
  // i appens grupp, bredvid Info.plist
  if (!t.includes(`\t\t\t\t${GRUPP} /* InfoPlist.strings */,`)) {
    t = t.replace(/(\n\t\t\t\t504EC3131FED79650016851F \/\* Info\.plist \*\/,\n)/, `$1\t\t\t\t${GRUPP} /* InfoPlist.strings */,\n`);
  }
  // knownRegions
  t = t.replace(/knownRegions = \(\n[\s\S]*?\n\t\t\t\);/, `knownRegions = (\n\t\t\t\ten,\n\t\t\t\tBase,\n${SPRAK.filter((s) => s !== 'en').map((s) => `\t\t\t\t${s},\n`).join('')}\t\t\t);`);
  for (const krav of [`${BYGG} /* InfoPlist.strings in Resources */,`, `${GRUPP} /* InfoPlist.strings */,`, `${id(SPRAK.length)} /* ${SPRAK.at(-1)} */ = {`]) {
    if (!t.includes(krav)) throw new Error(`project.pbxproj: fick inte in «${krav}» – kontrollera ios-sprak.mjs mot projektfilen`);
  }
  if (t !== fore) fs.writeFileSync(PBX, t);
  return SPRAK;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log('iOS-språk:', sprakIos().join(' '));
}
