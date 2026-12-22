// IMPERIUM V5.11 — LAGARNAS MAKT (Henrys önskemål): tre nya val i varje lag,
// fyra helt nya lagar, och starka statistikeffekter för VARJE alternativ.
// Innehållet ligger i laws511/part1–6.js (en del per lagområde) och läses av:
//   EXTRAS_511 → laws-extra.js (nya val, samma format som LAW_EXTRAS)
//   NEW_511    → laws-more.js  (nya lagar, samma format som NEW_LAWS)
//   FX_511     → statistics.js (läggs sist, så de ersätter äldre värden per mått)
import * as p1 from './laws511/part1.js';
import * as p2 from './laws511/part2.js';
import * as p3 from './laws511/part3.js';
import * as p4 from './laws511/part4.js';
import * as p5 from './laws511/part5.js';
import * as p6 from './laws511/part6.js';
import * as p7 from './laws511/part7.js';   // V5.13: fem nya lagar (skuldbroms, banker, vapenexport, patent, semester)
import * as p8 from './laws511/part8.js';   // V5.14: brott och rätt
import * as p9 from './laws511/part9.js';   // V5.14: ekonomi
import * as p10 from './laws511/part10.js'; // V5.14: natur och råvaror
import * as p11 from './laws511/part11.js'; // V5.14: samhälle
// V5.17 YTTERLIGHETER: ett ✨ utopiskt och ett 💀 brutalt val i varje lag (del 12–16)
// och åtta nya lagar (del 17). Valen bär `utopia`+`sting` eller `brutal`+`shame`.
import * as p12 from './laws511/part12.js';
import * as p13 from './laws511/part13.js';
import * as p14 from './laws511/part14.js';
import * as p15 from './laws511/part15.js';
import * as p16 from './laws511/part16.js';
import * as p17 from './laws511/part17.js';
// V5.18 LAG OCH ORDNING: 40 nya lagar av alla sorter (del 18–22)
import * as p18 from './laws511/part18.js';
import * as p19 from './laws511/part19.js';
import * as p20 from './laws511/part20.js';
import * as p21 from './laws511/part21.js';
import * as p22 from './laws511/part22.js';
// V5.19 BUFFAR OCH DEBUFFAR: Henrys sex nya ytterlighetsval (del 23)
import * as p23 from './laws511/part23.js';
// V5.24: tolv nya 💀 brutala val (del 24)
import * as p24 from './laws511/part24.js';
// V5.31: tre nya lagar — algoritmlagen, ministerreglerna och tiggerilagen (del 25)
import * as p25 from './laws511/part25.js';
// 12-12: fyra minoritetslagar — urfolken, de religiösa minoriteterna, representationen och segregationen (del 26)
import * as p26 from './laws511/part26.js';
// 12-21: två minoritetslagar till — hatbrotten och nomaderna/de resande (del 27)
import * as p27 from './laws511/part27.js';
// 5.42 YTTERLIGHETSLAGARNA (Carl 12-22): 18 lagar med tio val vardera (💀4 … 💀1, två i mitten, ✨1 … ✨4),
// `extreme: true` — de visas i en egen flik i LAGAR (del 28–33)
import * as p28 from './laws511/part28.js';
import * as p29 from './laws511/part29.js';
import * as p30 from './laws511/part30.js';
import * as p31 from './laws511/part31.js';
import * as p32 from './laws511/part32.js';
import * as p33 from './laws511/part33.js';

export const EXTRAS_511 = {};
export const FX_511 = {};
export const NEW_511 = {};
for (const p of [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14, p15, p16, p17, p18, p19, p20, p21, p22, p23, p24, p25, p26, p27, p28, p29, p30, p31, p32, p33]) {
  // samma lag kan få val från flera delar — listorna läggs efter varandra
  for (const [cat, list] of Object.entries(p.EXTRAS || {})) (EXTRAS_511[cat] ||= []).push(...list);
  Object.assign(NEW_511, p.NEW || {});
  for (const [cat, opts] of Object.entries(p.FX || {})) Object.assign((FX_511[cat] ||= {}), opts);
}
