// Rättelser i språken efter apprapporten 17 dec (u7 «Svenska överallt»). Körs om utan skada.
//   1. Telefonord i stället för datorord: «hovra», «klicka», «håll musen över» och «skrolla» blir «tryck» på alla språk,
//      och lappen om armén pekar på knappen RIKET (appens namn på webbens NATION-panel).
//   2. Forskningens nivåbokstav: T1, T2 … (engelskans tier) blir språkets egen bokstav (sv N1 = nivå 1, de S1 = Stufe 1 …).
//      build.mjs lappar in __t('T') i forskningsrutan; här sätts nyckeln T och bokstaven i de översatta nycklarna med T{0}/T2.
//   3. Ord som inte var nycklar förut: MER (build.mjs lappar in __t('MER'): barnen blir MER bortskämda) och POLITIK/SAMHÄLLE
//      (RIKETs grupp och nationsvärdenas grupp; social.js jämför dem, se NISCH i i18n-lib.mjs).
// Svenskan får ändringarna i tools/i18n/ut/sv.json, de andra språken i sina ut/<id>.json.
//   node app/tools/i18n-rattelser.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fel } from './i18n-kolla.mjs';

const UT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'i18n', 'ut');
const nycklar = JSON.parse(fs.readFileSync(path.join(UT, '..', 'nycklar.json'), 'utf8'));

const ARME = '⚔ DIN ARMÉ ÄR VALD — KLICKA PÅ EN FIENTLIG ARMÉ FÖR ATT GENSKJUTA';
const HOVRA = 'HOVRA ÖVER ETT ALTERNATIV FÖR ATT SE FÖRÄNDRINGEN MOT IDAG';
const BJUD = 'BJUD IN FLER GENOM ATT KLICKA PÅ ETT LAND PÅ GLOBEN ({0} ⚖️ PER INBJUDAN).';
const MUSEN = '<small>FORSKNINGEN FLYTTAR STATISTIKEN DIREKT (HÅLL MUSEN ÖVER EN NIVÅ) OCH DÄMPAR MISSNÖJET: {0}</small></div>';
const ATG = '<br><span class="mkind" style="color:var(--amber)">▶ KLICKA FÖR ÅTGÄRDER</span>';
const NATION = 'BYGG DIN ARMÉ I 🏛️ NATION-PANELEN — SEN KAN DU RÄTTFÄRDIGA KRIG';
const HEM = 'VÄLJ DITT HEMLAND — KLICKA PÅ ETT LAND';
const IGEN = 'SÄKERT? KLICKA IGEN';
const TERR = '<div class="spdim spinfo">KLICKA PÅ ETT TERRITORIUM PÅ KLOTET.</div>';
// (mellanrummen runt • är hårda mellanslag från index.html: &nbsp;&nbsp;&#8226;&nbsp;&nbsp;)
const DRA = Object.keys(nycklar).find((k) => k.startsWith('DRA = ROTERA'));
const SEP = DRA?.match(/\s+•\s+/)?.[0];
const MGRID = Object.keys(nycklar).find((k) => k.includes('HÅLL MUSEN ÖVER EN BUDGET FÖR ATT SE VAD DEN GÖR.'));
const MG_SV = 'HÅLL MUSEN ÖVER EN BUDGET FÖR ATT SE VAD DEN GÖR.';

// nivå = sv N, en T (tier), es/fr/pt/nl/nb/da N, de/tr S (Stufe/seviye), it L (livello), pl P (poziom), id T (tingkat), vi C (cấp), ar م
const BOKSTAV = { sv: 'N', en: 'T', es: 'N', de: 'S', fr: 'N', it: 'L', pt: 'N', pl: 'P', nl: 'N', nb: 'N', da: 'N', tr: 'S', id: 'T', vi: 'C', ar: 'م' };

// MER som översättarna byggt meningen «👑 {1} {2} BORTSKÄMD» kring (MINDRE finns redan i varje språk)
const ORD = {};
ORD.MER = { en: 'MORE', es: 'MÁS', de: 'MEHR', fr: 'PLUS', it: 'PIÙ', pt: 'MAIS', pl: 'WIĘCEJ', nl: 'MEER', da: 'MERE', tr: 'DAHA', id: 'LEBIH', vi: 'HƠN', ar: 'أكثر' };
ORD.POLITIK = { en: 'POLITICS', es: 'POLÍTICA', de: 'POLITIK', fr: 'POLITIQUE', it: 'POLITICA', pt: 'POLÍTICA', pl: 'POLITYKA', nl: 'POLITIEK', nb: 'POLITIKK', da: 'POLITIK', tr: 'SİYASET', id: 'POLITIK', vi: 'CHÍNH TRỊ', ar: 'السياسة' };
ORD['SAMHÄLLE'] = { en: 'SOCIETY', es: 'SOCIEDAD', de: 'GESELLSCHAFT', fr: 'SOCIÉTÉ', it: 'SOCIETÀ', pt: 'SOCIEDADE', pl: 'SPOŁECZEŃSTWO', nl: 'SAMENLEVING', nb: 'SAMFUNN', da: 'SAMFUND', tr: 'TOPLUM', id: 'MASYARAKAT', vi: 'XÃ HỘI', ar: 'المجتمع' };

// [hela texten per nyckel] och för den långa myndighetsrutan: [gammal mening, ny mening]
const T = {
  sv: {
    [ARME]: '⚔ DIN ARMÉ ÄR VALD — TRYCK PÅ EN FIENTLIG ARMÉ FÖR ATT GENSKJUTA',
    [HOVRA]: 'TRYCK PÅ ETT ALTERNATIV FÖR ATT SE FÖRÄNDRINGEN MOT IDAG',
    [BJUD]: 'BJUD IN FLER GENOM ATT TRYCKA PÅ ETT LAND PÅ GLOBEN ({0} ⚖️ PER INBJUDAN).',
    [MUSEN]: '<small>FORSKNINGEN FLYTTAR STATISTIKEN DIREKT (TRYCK PÅ EN NIVÅ) OCH DÄMPAR MISSNÖJET: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ TRYCK FÖR ÅTGÄRDER</span>',
    [NATION]: 'BYGG DIN ARMÉ UNDER 🏛️ RIKET — SEN KAN DU RÄTTFÄRDIGA KRIG',
    [HEM]: 'VÄLJ DITT HEMLAND — TRYCK PÅ ETT LAND',
    [IGEN]: 'SÄKERT? TRYCK IGEN',
    [TERR]: '<div class="spdim spinfo">TRYCK PÅ ETT TERRITORIUM PÅ KLOTET.</div>',
    [DRA]: 'DRA = ROTERA  •  NYP = ZOOM  •  TRYCK PÅ ETT LAND',
    mg: [MG_SV, 'TRYCK PÅ EN BUDGET FÖR ATT SE VAD DEN GÖR.'],
  },
  en: {
    [ARME]: '⚔ YOUR ARMY IS SELECTED — TAP AN ENEMY ARMY TO INTERCEPT',
    [HOVRA]: 'TAP AN OPTION TO SEE THE CHANGE FROM TODAY',
    [BJUD]: 'INVITE MORE BY TAPPING A COUNTRY ON THE GLOBE ({0} ⚖️ PER INVITATION).',
    [MUSEN]: '<small>RESEARCH MOVES THE STATISTICS DIRECTLY (TAP A LEVEL) AND EASES THE DISCONTENT: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ TAP FOR ACTIONS</span>',
    [NATION]: 'BUILD YOUR ARMY UNDER 🏛️ REALM — THEN YOU CAN JUSTIFY WAR',
    [HEM]: 'PICK YOUR HOMELAND — TAP A COUNTRY',
    [IGEN]: 'SURE? TAP AGAIN',
    [TERR]: '<div class="spdim spinfo">TAP A TERRITORY ON THE GLOBE.</div>',
    [DRA]: 'DRAG = ROTATE  •  PINCH = ZOOM  •  TAP A COUNTRY',
    mg: ['HOVER OVER A BUDGET TO SEE WHAT IT DOES.', 'TAP A BUDGET TO SEE WHAT IT DOES.'],
  },
  es: {
    [ARME]: '⚔ TU EJÉRCITO ESTÁ ELEGIDO — TOCA UN EJÉRCITO ENEMIGO PARA CONTRAATACAR',
    [HOVRA]: 'TOCA UNA OPCIÓN PARA VER EL CAMBIO FRENTE A HOY',
    [BJUD]: 'INVITA A MÁS TOCANDO UN PAÍS EN EL GLOBO ({0} ⚖️ POR INVITACIÓN).',
    [MUSEN]: '<small>LA INVESTIGACIÓN MUEVE LAS ESTADÍSTICAS DE INMEDIATO (TOCA UN NIVEL) Y ATENÚA EL DESCONTENTO: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ TOCA PARA VER ACCIONES</span>',
    [NATION]: 'CONSTRUYE TU EJÉRCITO EN 🏛️ PAÍS — LUEGO PODRÁS JUSTIFICAR LA GUERRA',
    [HEM]: 'ELIGE TU PATRIA — TOCA UN PAÍS',
    [IGEN]: '¿SEGURO? TOCA OTRA VEZ',
    [TERR]: '<div class="spdim spinfo">TOCA UN TERRITORIO DEL GLOBO.</div>',
    [DRA]: 'ARRASTRA = GIRAR  •  PELLIZCA = ZOOM  •  TOCA UN PAÍS',
    mg: ['PASA EL RATÓN SOBRE UN PRESUPUESTO PARA VER LO QUE HACE.', 'TOCA UN PRESUPUESTO PARA VER LO QUE HACE.'],
  },
  de: {
    [HOVRA]: 'TIPPE AUF EINE OPTION, UM DIE ÄNDERUNG ZU HEUTE ZU SEHEN',
    [MUSEN]: '<small>DIE FORSCHUNG VERSCHIEBT DIE STATISTIK SOFORT (TIPPE AUF EINE STUFE) UND DÄMPFT DEN UNMUT: {0}</small></div>',
    [NATION]: 'BAUE DEINE ARMEE UNTER 🏛️ REICH — DANACH KANNST DU KRIEG RECHTFERTIGEN',
    [HEM]: 'WÄHLE DEINE HEIMAT — TIPPE AUF EIN LAND',
    [IGEN]: 'SICHER? NOCHMAL TIPPEN',
    [TERR]: '<div class="spdim spinfo">TIPPE AUF EIN GEBIET AUF DEM GLOBUS.</div>',
    [DRA]: 'ZIEHEN = DREHEN  •  KNEIFEN = ZOOM  •  AUF EIN LAND TIPPEN',
    mg: ['HALTE DEN FINGER AUF EIN BUDGET, UM ZU SEHEN, WAS ES BEWIRKT.', 'TIPPE AUF EIN BUDGET, UM ZU SEHEN, WAS ES BEWIRKT.'],
  },
  fr: {
    [ARME]: '⚔ VOTRE ARMÉE EST SÉLECTIONNÉE — TOUCHEZ UNE ARMÉE ENNEMIE POUR L\'INTERCEPTER',
    [HOVRA]: 'TOUCHEZ UNE OPTION POUR VOIR LA DIFFÉRENCE AVEC AUJOURD\'HUI',
    [BJUD]: 'INVITEZ-EN D\'AUTRES EN TOUCHANT UN PAYS DU GLOBE ({0} ⚖️ PAR INVITATION).',
    [MUSEN]: '<small>LA RECHERCHE FAIT BOUGER LES STATISTIQUES TOUT DE SUITE (TOUCHEZ UN NIVEAU) ET ATTÉNUE LE MÉCONTENTEMENT : {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ TOUCHEZ POUR LES ACTIONS</span>',
    [NATION]: 'BÂTISSEZ VOTRE ARMÉE DANS 🏛️ EMPIRE — VOUS POURREZ ENSUITE JUSTIFIER UNE GUERRE',
    [HEM]: 'CHOISISSEZ VOTRE PATRIE — TOUCHEZ UN PAYS',
    [IGEN]: 'SÛR ? TOUCHEZ ENCORE',
    [TERR]: '<div class="spdim spinfo">TOUCHEZ UN TERRITOIRE DU GLOBE.</div>',
    [DRA]: 'GLISSER = TOURNER  •  PINCER = ZOOM  •  TOUCHEZ UN PAYS',
    mg: ['PASSEZ LA SOURIS SUR UN BUDGET POUR VOIR CE QU\'IL FAIT.', 'TOUCHEZ UN BUDGET POUR VOIR CE QU\'IL FAIT.'],
  },
  it: {
    [ARME]: '⚔ IL TUO ESERCITO È SELEZIONATO — TOCCA UN ESERCITO NEMICO PER INTERCETTARLO',
    [HOVRA]: 'TOCCA UN\'OPZIONE PER VEDERE IL CAMBIAMENTO RISPETTO A OGGI',
    [BJUD]: 'INVITA ALTRI TOCCANDO UN PAESE SUL GLOBO ({0} ⚖️ PER INVITO).',
    [MUSEN]: '<small>LA RICERCA SPOSTA SUBITO LE STATISTICHE (TOCCA UN LIVELLO) E ATTENUA IL MALCONTENTO: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ TOCCA PER LE AZIONI</span>',
    [NATION]: 'COSTRUISCI IL TUO ESERCITO IN 🏛️ REGNO — POI POTRAI GIUSTIFICARE LA GUERRA',
    [DRA]: 'TRASCINA = RUOTA  •  PIZZICA = ZOOM  •  TOCCA UN PAESE',
    mg: ['TIENI IL MOUSE SOPRA UN BUDGET PER VEDERE COSA FA.', 'TOCCA UN BUDGET PER VEDERE COSA FA.'],
  },
  pt: {
    [ARME]: '⚔ SEU EXÉRCITO ESTÁ SELECIONADO — TOQUE EM UM EXÉRCITO INIMIGO PARA INTERCEPTAR',
    [HOVRA]: 'TOQUE EM UMA OPÇÃO PARA VER A MUDANÇA EM RELAÇÃO A HOJE',
    [BJUD]: 'CONVIDE MAIS TOCANDO EM UM PAÍS NO GLOBO ({0} ⚖️ POR CONVITE).',
    [MUSEN]: '<small>A PESQUISA MOVE AS ESTATÍSTICAS NA HORA (TOQUE EM UM NÍVEL) E AMENIZA O DESCONTENTAMENTO: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ TOQUE PARA AÇÕES</span>',
    [NATION]: 'CONSTRUA SEU EXÉRCITO EM 🏛️ REINO — DEPOIS VOCÊ PODE JUSTIFICAR GUERRA',
    [HEM]: 'ESCOLHA SUA PÁTRIA — TOQUE EM UM PAÍS',
    [IGEN]: 'TEM CERTEZA? TOQUE DE NOVO',
    [DRA]: 'ARRASTAR = GIRAR  •  PINÇAR = ZOOM  •  TOQUE EM UM PAÍS',
    mg: ['PASSE O MOUSE SOBRE UM ORÇAMENTO PARA VER O QUE ELE FAZ.', 'TOQUE EM UM ORÇAMENTO PARA VER O QUE ELE FAZ.'],
  },
  pl: {
    [ARME]: '⚔ TWOJA ARMIA JEST WYBRANA — DOTKNIJ WROGIEJ ARMII, BY JĄ PRZECHWYCIĆ',
    [HOVRA]: 'DOTKNIJ OPCJI, BY ZOBACZYĆ ZMIANĘ WZGLĘDEM DZIŚ',
    [BJUD]: 'ZAPROŚ WIĘCEJ, DOTYKAJĄC KRAJU NA GLOBUSIE ({0} ⚖️ ZA ZAPROSZENIE).',
    [MUSEN]: '<small>BADANIA PRZESUWAJĄ STATYSTYKI OD RAZU (DOTKNIJ POZIOMU) I ŁAGODZĄ NIEZADOWOLENIE: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ DOTKNIJ PO DZIAŁANIA</span>',
    [NATION]: 'ZBUDUJ ARMIĘ W 🏛️ PAŃSTWO — POTEM MOŻESZ UZASADNIĆ WOJNĘ',
    [HEM]: 'WYBIERZ OJCZYZNĘ — DOTKNIJ KRAJU',
    [IGEN]: 'NA PEWNO? DOTKNIJ JESZCZE RAZ',
    [TERR]: '<div class="spdim spinfo">DOTKNIJ TERYTORIUM NA GLOBUSIE.</div>',
    [DRA]: 'PRZECIĄGNIJ = OBRÓT  •  SZCZYPNIĘCIE = ZOOM  •  DOTKNIJ KRAJU',
    mg: ['NAJEDŹ MYSZĄ NA BUDŻET, BY ZOBACZYĆ, CO ROBI.', 'DOTKNIJ BUDŻETU, BY ZOBACZYĆ, CO ROBI.'],
  },
  nl: {
    [HOVRA]: 'TIK OP EEN OPTIE OM DE VERANDERING T.O.V. NU TE ZIEN',
    [MUSEN]: '<small>HET ONDERZOEK VERSCHUIFT DE STATISTIEKEN DIRECT (TIK OP EEN NIVEAU) EN DEMPT DE ONVREDE: {0}</small></div>',
    [NATION]: 'BOUW JE LEGER ONDER 🏛️ RIJK — DAARNA KUN JE OORLOG RECHTVAARDIGEN',
    [HEM]: 'KIES JE THUISLAND — TIK OP EEN LAND',
    [IGEN]: 'ZEKER? TIK NOG EENS',
    [TERR]: '<div class="spdim spinfo">TIK OP EEN GEBIED OP DE GLOBE.</div>',
    [DRA]: 'SLEEP = DRAAIEN  •  KNIJP = ZOOM  •  TIK OP EEN LAND',
    mg: ['HOUD DE MUIS OVER EEN BUDGET OM TE ZIEN WAT HET DOET.', 'TIK OP EEN BUDGET OM TE ZIEN WAT HET DOET.'],
  },
  nb: {
    [ARME]: '⚔ HÆREN DIN ER VALGT — TRYKK PÅ EN FIENTLIG HÆR FOR Å SKJÆRE DEN AV',
    [HOVRA]: 'TRYKK PÅ ET ALTERNATIV FOR Å SE ENDRINGEN MOT I DAG',
    [BJUD]: 'INVITER FLERE VED Å TRYKKE PÅ ET LAND PÅ GLOBUSEN ({0} ⚖️ PER INVITASJON).',
    [MUSEN]: '<small>FORSKNINGEN FLYTTER STATISTIKKEN UMIDDELBART (TRYKK PÅ ET NIVÅ) OG DEMPER MISNØYEN: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ TRYKK FOR TILTAK</span>',
    [NATION]: 'BYGG HÆREN DIN UNDER 🏛️ RIKET — DERETTER KAN DU RETTFERDIGGJØRE KRIG',
    [HEM]: 'VELG HJEMLANDET DITT — TRYKK PÅ ET LAND',
    [IGEN]: 'SIKKER? TRYKK IGJEN',
    [TERR]: '<div class="spdim spinfo">TRYKK PÅ ET TERRITORIUM PÅ GLOBUSEN.</div>',
    [DRA]: 'DRA = ROTER  •  KNIP = ZOOM  •  TRYKK PÅ ET LAND',
    mg: ['HOLD MUSA OVER ET BUDSJETT FOR Å SE HVA DET GJØR.', 'TRYKK PÅ ET BUDSJETT FOR Å SE HVA DET GJØR.'],
  },
  da: {
    [ARME]: '⚔ DIN HÆR ER VALGT — TRYK PÅ EN FJENDTLIG HÆR FOR AT OPSNAPPE DEN',
    [HOVRA]: 'TRYK PÅ ET VALG FOR AT SE ÆNDRINGEN I FORHOLD TIL I DAG',
    [BJUD]: 'INVITÉR FLERE VED AT TRYKKE PÅ ET LAND PÅ GLOBEN ({0} ⚖️ PR. INVITATION).',
    [MUSEN]: '<small>FORSKNINGEN FLYTTER STATISTIKKEN STRAKS (TRYK PÅ ET NIVEAU) OG DÆMPER MISNØJET: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ TRYK FOR HANDLINGER</span>',
    [NATION]: 'BYG DIN HÆR UNDER 🏛️ RIGET — DEREFTER KAN DU RETFÆRDIGGØRE KRIG',
    [HEM]: 'VÆLG DIT HJEMLAND — TRYK PÅ ET LAND',
    [IGEN]: 'SIKKER? TRYK IGEN',
    [TERR]: '<div class="spdim spinfo">TRYK PÅ ET TERRITORIUM PÅ GLOBUSSEN.</div>',
    [DRA]: 'TRÆK = DREJ  •  KNIB = ZOOM  •  TRYK PÅ ET LAND',
    mg: ['HOLD MUSEN OVER ET BUDGET FOR AT SE, HVAD DET GØR.', 'TRYK PÅ ET BUDGET FOR AT SE, HVAD DET GØR.'],
  },
  tr: {
    [ARME]: '⚔ ORDUN SEÇİLDİ — ÖNÜNÜ KESMEK İÇİN DÜŞMAN ORDUSUNA DOKUN',
    [HOVRA]: 'BUGÜNE GÖRE DEĞİŞİMİ GÖRMEK İÇİN BİR SEÇENEĞE DOKUN',
    [BJUD]: 'KÜRE ÜZERİNDE BİR ÜLKEYE DOKUNARAK DAHA FAZLASINI DAVET ET (DAVET BAŞINA {0} ⚖️).',
    [MUSEN]: '<small>ARAŞTIRMA İSTATİSTİĞİ DOĞRUDAN KAYDIRIR (BİR SEVİYEYE DOKUN) VE HOŞNUTSUZLUĞU YATIŞTIRIR: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ EYLEMLER İÇİN DOKUN</span>',
    [NATION]: 'ORDUNU 🏛️ DEVLET BÖLÜMÜNDE KUR — SONRA SAVAŞ GEREKÇESİ HAZIRLAYABİLİRSİN',
    [TERR]: '<div class="spdim spinfo">KÜRE ÜZERİNDE BİR BÖLGEYE DOKUN.</div>',
    [DRA]: 'SÜRÜKLE = DÖNDÜR  •  SIKIŞTIR = YAKINLAŞ  •  BİR ÜLKEYE DOKUN',
    mg: ['NE YAPTIĞINI GÖRMEK İÇİN FAREYİ BİR BÜTÇENİN ÜZERİNDE TUT.', 'NE YAPTIĞINI GÖRMEK İÇİN BİR BÜTÇEYE DOKUN.'],
  },
  id: {
    [ARME]: '⚔ PASUKAN ANDA TERPILIH — KETUK PASUKAN MUSUH UNTUK MENGHADANG',
    [HOVRA]: 'KETUK PILIHAN UNTUK MELIHAT PERUBAHANNYA',
    [BJUD]: 'UNDANG LEBIH BANYAK DENGAN MENGETUK NEGARA DI GLOBE ({0} ⚖️ PER UNDANGAN).',
    [MUSEN]: '<small>RISET LANGSUNG MENGGESER STATISTIK (KETUK SUATU LEVEL) DAN MEREDAM KETIDAKPUASAN: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ KETUK UNTUK TINDAKAN</span>',
    [NATION]: 'BANGUN PASUKAN ANDA DI 🏛️ NEGARA — LALU ANDA BISA BENARKAN PERANG',
    [DRA]: 'SERET = PUTAR  •  CUBIT = ZOOM  •  KETUK SEBUAH NEGARA',
    mg: ['TAHAN KURSOR DI ATAS ANGGARAN UNTUK MELIHAT EFEKNYA.', 'KETUK ANGGARAN UNTUK MELIHAT EFEKNYA.'],
  },
  vi: {
    [ARME]: '⚔ QUÂN ĐỘI CỦA BẠN ĐÃ ĐƯỢC CHỌN — CHẠM VÀO MỘT QUÂN ĐỊCH ĐỂ CHẶN ĐÁNH',
    [HOVRA]: 'CHẠM VÀO MỘT LỰA CHỌN ĐỂ XEM THAY ĐỔI SO VỚI HÔM NAY',
    [BJUD]: 'MỜI THÊM BẰNG CÁCH CHẠM VÀO MỘT NƯỚC TRÊN QUẢ ĐỊA CẦU ({0} ⚖️ MỖI LỜI MỜI).',
    [MUSEN]: '<small>NGHIÊN CỨU DỊCH CHUYỂN THỐNG KÊ NGAY (CHẠM VÀO MỘT CẤP) VÀ LÀM DỊU BẤT MÃN: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ CHẠM ĐỂ XEM HÀNH ĐỘNG</span>',
    [NATION]: 'XÂY QUÂN ĐỘI TRONG 🏛️ ĐẾ CHẾ — SAU ĐÓ BẠN CÓ THỂ TÌM CỚ GÂY CHIẾN',
    [HEM]: 'CHỌN QUÊ HƯƠNG — CHẠM VÀO MỘT NƯỚC',
    [IGEN]: 'CHẮC CHƯA? CHẠM LẦN NỮA',
    [TERR]: '<div class="spdim spinfo">CHẠM VÀO MỘT LÃNH THỔ TRÊN QUẢ ĐỊA CẦU.</div>',
    [DRA]: 'KÉO = XOAY  •  CHỤM = THU PHÓNG  •  CHẠM VÀO MỘT NƯỚC',
    mg: ['DI CHUỘT LÊN MỘT NGÂN SÁCH ĐỂ XEM NÓ LÀM GÌ.', 'CHẠM VÀO MỘT NGÂN SÁCH ĐỂ XEM NÓ LÀM GÌ.'],
  },
  ar: {
    [ARME]: '⚔ جيشك محدد — اضغط على جيش معادٍ لاعتراضه',
    [HOVRA]: 'اضغط على خيار لترى التغيير مقارنة باليوم',
    [BJUD]: 'ادعُ المزيد بالضغط على بلد في الكرة الأرضية ({0} ⚖️ للدعوة الواحدة).',
    [MUSEN]: '<small>البحث ينقل الإحصاءات مباشرة (اضغط على مستوى) ويخفف السخط: {0}</small></div>',
    [ATG]: '<br><span class="mkind" style="color:var(--amber)">▶ اضغط للإجراءات</span>',
    [NATION]: 'ابنِ جيشك في 🏛️ الدولة — بعدها يمكنك تبرير الحرب',
    [DRA]: 'اسحب = تدوير  •  اقرص = تكبير  •  اضغط على دولة',
    mg: ['مرّر المؤشر فوق ميزانية لترى ما تفعله.', 'اضغط على ميزانية لترى ما تفعله.'],
  },
};

for (const [id, byt] of Object.entries(T)) {
  const p = path.join(UT, id + '.json');
  const ut = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
  let n = 0;
  for (let [k, v] of Object.entries(byt)) {
    if (k === 'mg') {
      if (!MGRID) throw new Error('hittade inte myndighetsrutans text');
      const gammal = id === 'sv' ? (ut[MGRID] ?? MGRID) : ut[MGRID];
      if (gammal == null) { console.log(`${id}: myndighetsrutan saknar översättning`); continue; }
      if (gammal.includes(v[1])) continue;
      if (!gammal.includes(v[0])) { console.log(`${id}: hittade inte «${v[0]}» i myndighetsrutan`); continue; }
      ut[MGRID] = gammal.replace(v[0], v[1]); n++;
      continue;
    }
    if (!nycklar[k]) throw new Error(`okänd nyckel: ${k}`);
    if (k === DRA) v = v.replaceAll('  •  ', SEP);
    const f = fel(k, v);
    if (f) throw new Error(`${id}: ${f} | ${k}`);
    if (ut[k] !== v) { ut[k] = v; n++; }
  }
  n += nivabokstav(id, ut);
  for (const [k, per] of Object.entries(ORD)) if (per[id] && per[id] !== k && ut[k] !== per[id]) { ut[k] = per[id]; n++; }
  n += engelskRest(id, ut);
  fs.writeFileSync(p, JSON.stringify(ut, null, 0));
  console.log(`${id}: ${n} ändrade`);
}

// ---- 4. engelska statsnamn som blivit kvar i översättningarna (t.ex. «80 RESEARCH OUTPUT») ----
// Byts mot språkets eget namn på samma värde (nyckeln «Research output»).
function engelskRest(id, ut) {
  if (id === 'en' || !ut['Research output']) return 0;
  const namn = ut['Research output'].toLocaleUpperCase(id);
  let n = 0;
  for (const [k, v] of Object.entries(ut)) {
    if (typeof v !== 'string' || !v.includes('RESEARCH OUTPUT') || k === 'Research output') continue;
    ut[k] = v.replaceAll('RESEARCH OUTPUT', namn); n++;
  }
  return n;
}

// ---- 2. forskningens nivåbokstav ----
function nivabokstav(id, ut) {
  const B = BOKSTAV[id];
  let n = 0;
  if (B !== 'T' && ut.T !== B) { ut.T = B; n++; }
  for (const k of Object.keys(nycklar)) {
    if (!/(^|[^A-Za-zÅÄÖ])T(\{\d\}|\d)/.test(k) || nycklar[k].every((f) => f.startsWith('js/events/'))) continue;
    const kalla = id === 'sv' ? (ut[k] ?? k) : ut[k];
    if (kalla == null) continue;
    const ny = kalla.replace(/(^|[^A-Za-zÅÄÖ])T(\{\d\}|\d)/g, (m, a, b) => a + B + b);
    if (ny !== kalla && ny !== ut[k]) { ut[k] = ny; n++; }
  }
  return n;
}
