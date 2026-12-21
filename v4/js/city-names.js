// IMPERIUM — stadsnamnen på spelarens språk (apprapporten u10, 21 dec 2026).
// cities.json kommer ur Natural Earth och blandar engelska namn (Moscow, Warsaw, Prague, Rome) med lokala
// (København, Göteborg, Nürnberg) och har några skrivfel (Shenyeng, Pizen, dubbla mellanslag). Den svenska
// webben visade därför MOSCOW och WARSAW, och appen på tyska MOSCOW i stället för MOSKAU.
// cityName(namn, land, språk) ger namnet som spelaren känner igen: först tvätten (BAS), sedan exonymen i
// språket (NAMN). Saknas en rad eller ett språk står datans namn kvar — det är oftast stadens eget namn.
// data.js kör det på alla städer när cities.json laddas, så kartan, stadspanelen, händelserna och striderna
// säger samma sak. Språket: window.IM_LANG (appen), annars svenska (webben).
// Filen översätts inte av i18n-verktygen (app/tools/i18n-lib.mjs FILREGEL): namnen står redan på alla språk.

// språkens ordning i raderna med 15 fält (tomt fält = datans namn)
const LANGS = ['sv', 'en', 'de', 'fr', 'es', 'it', 'pt', 'pl', 'nl', 'nb', 'da', 'tr', 'vi', 'ar', 'id'];

// tvätt för alla språk: dubbla mellanslag, osynliga riktningstecken, skrivfel och nya namn
const BAS = {
  'Shenyeng': 'Shenyang',
  'Pizen': 'Plzeň',
  'Liepaga': 'Liepāja',
  'Nur-Sultan': 'Astana',          // heter Astana igen sedan 2022
  'Ṭarābulus': 'Tripoli',          // Libanons Tripoli, translittererat i datan
  'Mt. Hagen': 'Mount Hagen',
};

// 'Datans namn' (eller 'namn@land' när samma namn finns i flera länder) → 15 fält i LANGS-ordning eller { språk: namn }
const NAMN = {
  // ---- Europa ----
  'Moscow': 'Moskva|Moscow|Moskau|Moscou|Moscú|Mosca|Moscou|Moskwa|Moskou|Moskva|Moskva|Moskova|Mát-xcơva|موسكو|Moskwa',
  'St. Petersburg': 'Sankt Petersburg|St. Petersburg|Sankt Petersburg|Saint-Pétersbourg|San Petersburgo|San Pietroburgo|São Petersburgo|Petersburg|Sint-Petersburg|St. Petersburg|Sankt Petersborg|St. Petersburg|Sankt-Peterburg|سانت بطرسبرغ|Sankt-Peterburg',
  'Warsaw': 'Warszawa|Warsaw|Warschau|Varsovie|Varsovia|Varsavia|Varsóvia|Warszawa|Warschau|Warszawa|Warszawa|Varşova|Vác-sa-va|وارسو|Warsawa',
  'Prague': 'Prag|Prague|Prag|Prague|Praga|Praga|Praga|Praga|Praag|Praha|Prag|Prag|Praha|براغ|Praha',
  'Rome': 'Rom|Rome|Rom|Rome|Roma|Roma|Roma|Rzym|Rome|Roma|Rom|Roma|Roma|روما|Roma',
  'Vienna': 'Wien|Vienna|Wien|Vienne|Viena|Vienna|Viena|Wiedeń|Wenen|Wien|Wien|Viyana|Viên|فيينا|Wina',
  'Athens': 'Aten|Athens|Athen|Athènes|Atenas|Atene|Atenas|Ateny|Athene|Athen|Athen|Atina|Athens|أثينا|Athena',
  'Lisbon': 'Lissabon|Lisbon|Lissabon|Lisbonne|Lisboa|Lisbona|Lisboa|Lizbona|Lissabon|Lisboa|Lissabon|Lizbon|Lisboa|لشبونة|Lisboa',
  'Brussels': 'Bryssel|Brussels|Brüssel|Bruxelles|Bruselas|Bruxelles|Bruxelas|Bruksela|Brussel|Brussel|Bruxelles|Brüksel|Bruxelles|بروكسل|Brussel',
  'Bucharest': 'Bukarest|Bucharest|Bukarest|Bucarest|Bucarest|Bucarest|Bucareste|Bukareszt|Boekarest|București|Bukarest|Bükreş|Bucharest|بوخارست|Bukares',
  'Belgrade': 'Belgrad|Belgrade|Belgrad|Belgrade|Belgrado|Belgrado|Belgrado|Belgrad|Belgrado|Beograd|Beograd|Belgrad|Beograd|بلغراد|Beograd',
  'København': 'Köpenhamn|Copenhagen|Kopenhagen|Copenhague|Copenhague|Copenaghen|Copenhaga|Kopenhaga|Kopenhagen|København|København|Kopenhag|Copenhagen|كوبنهاغن|Kopenhagen',
  'Århus': 'Århus|Aarhus|Aarhus|Aarhus|Aarhus|Aarhus|Aarhus|Aarhus|Aarhus|Århus|Aarhus|Aarhus|Aarhus|آرهوس|Aarhus',
  'Göteborg': 'Göteborg|Gothenburg|Göteborg|Göteborg|Gotemburgo|Göteborg|Gotemburgo|Göteborg|Göteborg|Göteborg|Göteborg|Göteborg|Göteborg|غوتنبرغ|Göteborg',
  'Helsinki': { sv: 'Helsingfors', ar: 'هلسنكي' },
  'Turku': { sv: 'Åbo' },
  'Tampere': { sv: 'Tammerfors' },
  'Stockholm': { es: 'Estocolmo', it: 'Stoccolma', pt: 'Estocolmo', pl: 'Sztokholm', ar: 'ستوكهولم' },
  'Oslo': { ar: 'أوسلو' },
  'Reykjavík': { ar: 'ريكيافيك' },
  'Kyiv': { de: 'Kyjiw', es: 'Kiev', it: 'Kiev', pt: 'Kiev', pl: 'Kijów', tr: 'Kiev', ar: 'كييف' },
  'Lviv': { de: 'Lwiw', pl: 'Lwów', ar: 'لفيف' },
  'Kharkiv': { de: 'Charkiw', pl: 'Charków', es: 'Járkov', ar: 'خاركيف' },
  'Munich': 'München|Munich|München|Munich|Múnich|Monaco di Baviera|Munique|Monachium|München|München|München|Münih|München|ميونخ|München',
  'Cologne': 'Köln|Cologne|Köln|Cologne|Colonia|Colonia|Colônia|Kolonia|Keulen|Köln|Köln|Köln|Köln|كولونيا|Köln',
  'Nürnberg': 'Nürnberg|Nuremberg|Nürnberg|Nuremberg|Núremberg|Norimberga|Nuremberga|Norymberga|Neurenberg|Nürnberg|Nürnberg|Nürnberg|Nürnberg|نورنبيرغ|Nürnberg',
  'Hamburg': { fr: 'Hambourg', es: 'Hamburgo', it: 'Amburgo', pt: 'Hamburgo', ar: 'هامبورغ' },
  'Frankfurt': { fr: 'Francfort', es: 'Fráncfort', it: 'Francoforte', ar: 'فرانكفورت' },
  'Berlin': { es: 'Berlín', it: 'Berlino', pt: 'Berlim', ar: 'برلين' },
  'Stuttgart': { ar: 'شتوتغارت' },
  'Düsseldorf': { ar: 'دوسلدورف' },
  'London': { fr: 'Londres', es: 'Londres', it: 'Londra', pt: 'Londres', pl: 'Londyn', nl: 'Londen', tr: 'Londra', vi: 'Luân Đôn', ar: 'لندن' },
  'Paris': { it: 'Parigi', pl: 'Paryż', ar: 'باريس' },
  'Marseille': { es: 'Marsella', it: 'Marsiglia', pt: 'Marselha', pl: 'Marsylia', tr: 'Marsilya', ar: 'مرسيليا' },
  'Lyon': { it: 'Lione', ar: 'ليون' },
  'Strasbourg': { de: 'Straßburg', es: 'Estrasburgo', it: 'Strasburgo', pt: 'Estrasburgo', pl: 'Strasburg', ar: 'ستراسبورغ' },
  'Madrid': { ar: 'مدريد' },
  'Barcelona': { fr: 'Barcelone', tr: 'Barselona', ar: 'برشلونة' },
  'Seville': 'Sevilla|Seville|Sevilla|Séville|Sevilla|Siviglia|Sevilha|Sewilla|Sevilla|Sevilla|Sevilla|Sevilla|Sevilla|إشبيلية|Sevilla',
  'Valencia@724': { fr: 'Valence', ar: 'فالنسيا' },
  'Zaragoza': { de: 'Saragossa', fr: 'Saragosse', it: 'Saragozza', pt: 'Saragoça', pl: 'Saragossa', ar: 'سرقسطة' },
  'Porto': { es: 'Oporto', ar: 'بورتو' },
  'Milan': 'Milano|Milan|Mailand|Milan|Milán|Milano|Milão|Mediolan|Milaan|Milano|Milano|Milano|Milano|ميلانو|Milan',
  'Naples': 'Neapel|Naples|Neapel|Naples|Nápoles|Napoli|Nápoles|Neapol|Napels|Napoli|Napoli|Napoli|Napoli|نابولي|Napoli',
  'Turin': 'Turin|Turin|Turin|Turin|Turín|Torino|Turim|Turyn|Turijn|Torino|Torino|Torino|Torino|تورينو|Turin',
  'Florence': 'Florens|Florence|Florenz|Florence|Florencia|Firenze|Florença|Florencja|Florence|Firenze|Firenze|Floransa|Firenze|فلورنسا|Firenze',
  'Genoa': 'Genua|Genoa|Genua|Gênes|Génova|Genova|Génova|Genua|Genua|Genova|Genova|Cenova|Genova|جنوة|Genova',
  'Bologna': { fr: 'Bologne', es: 'Bolonia', pt: 'Bolonha', pl: 'Bolonia', ar: 'بولونيا' },
  'Geneva': 'Genève|Geneva|Genf|Genève|Ginebra|Ginevra|Genebra|Genewa|Genève|Genève|Genève|Cenevre|Genève|جنيف|Jenewa',
  'Zürich': 'Zürich|Zurich|Zürich|Zurich|Zúrich|Zurigo|Zurique|Zurych|Zürich|Zürich|Zürich|Zürih|Zürich|زيورخ|Zurich',
  'Bern': { fr: 'Berne', es: 'Berna', it: 'Berna', pt: 'Berna', pl: 'Berno', ar: 'برن' },
  'Basel': { fr: 'Bâle', es: 'Basilea', it: 'Basilea', pt: 'Basileia', pl: 'Bazylea', ar: 'بازل' },
  'Antwerpen': 'Antwerpen|Antwerp|Antwerpen|Anvers|Amberes|Anversa|Antuérpia|Antwerpia|Antwerpen|Antwerpen|Antwerpen|Anvers|Antwerpen|أنتويرب|Antwerpen',
  'Gent': { en: 'Ghent', fr: 'Gand', es: 'Gante', it: 'Gand', pt: 'Gante', pl: 'Gandawa' },
  'Liège': { de: 'Lüttich', nl: 'Luik', pl: 'Liège' },
  'Luxembourg': { sv: 'Luxemburg', de: 'Luxemburg', es: 'Luxemburgo', it: 'Lussemburgo', pt: 'Luxemburgo', pl: 'Luksemburg', nl: 'Luxemburg', tr: 'Lüksemburg', ar: 'لوكسمبورغ' },
  'Amsterdam': { es: 'Ámsterdam', ar: 'أمستردام' },
  'Dublin': { es: 'Dublín', it: 'Dublino', ar: 'دبلن' },
  'Budapest': { pt: 'Budapeste', tr: 'Budapeşte', ar: 'بودابست' },
  'Kraków': 'Kraków|Kraków|Krakau|Cracovie|Cracovia|Cracovia|Cracóvia|Kraków|Krakau|Kraków|Krakow|Krakov|Kraków|كراكوف|Krakow',
  'Gdańsk': { es: 'Gdansk', it: 'Danzica', ar: 'غدانسك', id: 'Gdansk' },
  'Sofia': { es: 'Sofía', pt: 'Sófia', tr: 'Sofya', ar: 'صوفيا' },
  'Thessaloniki': { fr: 'Thessalonique', es: 'Salónica', it: 'Salonicco', pt: 'Salónica', pl: 'Saloniki', tr: 'Selanik', ar: 'سالونيك' },
  'Tirana': { ar: 'تيرانا' },
  'Skopje': { es: 'Skopie', tr: 'Üsküp', ar: 'سكوبيه' },
  'Sarajevo': { pl: 'Sarajewo', tr: 'Saraybosna', ar: 'سراييفو' },
  'Zagreb': { it: 'Zagabria', ar: 'زغرب' },
  'Ljubljana': { es: 'Liubliana', it: 'Lubiana', pt: 'Liubliana', pl: 'Lublana', ar: 'ليوبليانا' },
  'Bratislava': { ar: 'براتيسلافا' },
  'Vilnius': { pl: 'Wilno', ar: 'فيلنيوس' },
  'Riga': { pl: 'Ryga', ar: 'ريغا' },
  'Tallinn': { ar: 'تالين' },
  'Minsk': { ar: 'مينسك' },
  'Chișinău': { pl: 'Kiszyniów', tr: 'Kişinev', ar: 'كيشيناو' },
  'Nicosia': { de: 'Nikosia', fr: 'Nicosie', pl: 'Nikozja', tr: 'Lefkoşa', ar: 'نيقوسيا' },
  'Valletta': { it: 'La Valletta', ar: 'فاليتا' },
  'Istanbul': { es: 'Estambul', pt: 'Istambul', pl: 'Stambuł', tr: 'İstanbul', ar: 'إسطنبول' },
  'Ankara': { ar: 'أنقرة' },
  'İzmir': { ar: 'إزمير' },
  'Tbilisi': { fr: 'Tbilissi', de: 'Tiflis', tr: 'Tiflis', ar: 'تبليسي' },
  'Yerevan': { sv: 'Jerevan', de: 'Eriwan', fr: 'Erevan', es: 'Ereván', it: 'Erevan', pt: 'Erevan', pl: 'Erywań', nl: 'Jerevan', nb: 'Jerevan', da: 'Jerevan', tr: 'Erivan', ar: 'يريفان' },
  'Baku': { tr: 'Bakü', ar: 'باكو' },
  // ---- Mellanöstern och Nordafrika ----
  'Jerusalem': { fr: 'Jérusalem', es: 'Jerusalén', it: 'Gerusalemme', pt: 'Jerusalém', pl: 'Jerozolima', tr: 'Kudüs', ar: 'القدس', id: 'Yerusalem' },
  'Makkah': 'Mecka|Mecca|Mekka|La Mecque|La Meca|La Mecca|Meca|Mekka|Mekka|Mekka|Mekka|Mekke|Mecca|مكة|Mekkah',
  'Medina': { fr: 'Médine', pl: 'Medyna', tr: 'Medine', ar: 'المدينة المنورة', id: 'Madinah' },
  'Jeddah': { de: 'Dschidda', fr: 'Djeddah', es: 'Yeda', it: 'Gedda', pt: 'Jidá', pl: 'Dżudda', tr: 'Cidde', ar: 'جدة' },
  'Riyadh': { de: 'Riad', fr: 'Riyad', es: 'Riad', it: 'Riad', pt: 'Riade', pl: 'Rijad', tr: 'Riyad', ar: 'الرياض' },
  'Dammam': { ar: 'الدمام' },
  'Beirut': { fr: 'Beyrouth', pt: 'Beirute', pl: 'Bejrut', tr: 'Beyrut', ar: 'بيروت' },
  'Tripoli': { es: 'Trípoli', pt: 'Trípoli', pl: 'Trypolis', tr: 'Trablus', ar: 'طرابلس' },
  'Amman': { ar: 'عمّان' },
  'Damascus': 'Damaskus|Damascus|Damaskus|Damas|Damasco|Damasco|Damasco|Damaszek|Damascus|Damaskus|Damaskus|Şam|Damascus|دمشق|Damaskus',
  'Aleppo': { fr: 'Alep', es: 'Alepo', pt: 'Alepo', tr: 'Halep', ar: 'حلب' },
  'Baghdad': 'Bagdad|Baghdad|Bagdad|Bagdad|Bagdad|Baghdad|Bagdá|Bagdad|Bagdad|Bagdad|Bagdad|Bağdat|Baghdad|بغداد|Bagdad',
  'Tehran': 'Teheran|Tehran|Teheran|Téhéran|Teherán|Teheran|Teerã|Teheran|Teheran|Teheran|Teheran|Tahran|Tehran|طهران|Teheran',
  'Kuwait City': 'Kuwait|Kuwait City|Kuwait-Stadt|Koweït|Ciudad de Kuwait|Kuwait|Cidade do Kuwait|Kuwejt|Koeweit-Stad|Kuwait by|Kuwait City|Kuveyt|Thành phố Kuwait|مدينة الكويت|Kota Kuwait',
  'Doha': { ar: 'الدوحة' },
  'Dubai': { pl: 'Dubaj', ar: 'دبي' },
  'Abu Dhabi': { fr: 'Abou Dabi', es: 'Abu Dabi', ar: 'أبوظبي' },
  'Manama': { ar: 'المنامة' },
  'Muscat': { sv: 'Muskat', de: 'Maskat', fr: 'Mascate', es: 'Mascate', it: 'Mascate', pt: 'Mascate', pl: 'Maskat', tr: 'Maskat', ar: 'مسقط' },
  'Sanaa': { es: 'Saná', tr: 'Sana', ar: 'صنعاء' },
  'Cairo': 'Kairo|Cairo|Kairo|Le Caire|El Cairo|Il Cairo|Cairo|Kair|Caïro|Kairo|Kairo|Kahire|Cairo|القاهرة|Kairo',
  'Alexandria': { fr: 'Alexandrie', es: 'Alejandría', it: 'Alessandria', pl: 'Aleksandria', nl: 'Alexandrië', tr: 'İskenderiye', ar: 'الإسكندرية', id: 'Iskandariyah' },
  'Giza': { fr: 'Gizeh', es: 'Guiza', ar: 'الجيزة' },
  'Khartoum': { de: 'Khartum', es: 'Jartum', it: 'Khartum', pt: 'Cartum', pl: 'Chartum', tr: 'Hartum', ar: 'الخرطوم' },
  'Algiers': 'Alger|Algiers|Algier|Alger|Argel|Algeri|Argel|Algier|Algiers|Alger|Algier|Cezayir|Algiers|الجزائر|Aljir',
  'Tunis': { tr: 'Tunus', ar: 'تونس' },
  'Casablanca': { tr: 'Kazablanka', ar: 'الدار البيضاء' },
  'Rabat': { ar: 'الرباط' },
  'Marrakesh': { sv: 'Marrakech', de: 'Marrakesch', fr: 'Marrakech', es: 'Marrakech', it: 'Marrakech', pt: 'Marraquexe', pl: 'Marrakesz', tr: 'Marakeş', ar: 'مراكش' },
  'Fez': { sv: 'Fès', de: 'Fès', fr: 'Fès', tr: 'Fas', ar: 'فاس' },
  'Kabul': { fr: 'Kaboul', tr: 'Kabil', ar: 'كابل' },
  // ---- Asien ----
  'Beijing': 'Peking|Beijing|Peking|Pékin|Pekín|Pechino|Pequim|Pekin|Peking|Beijing|Beijing|Pekin|Bắc Kinh|بكين|Beijing',
  'Shanghai': { es: 'Shanghái', pt: 'Xangai', pl: 'Szanghaj', tr: 'Şanghay', vi: 'Thượng Hải', ar: 'شانغهاي' },
  'Guangzhou': { pt: 'Cantão', vi: 'Quảng Châu', ar: 'قوانغتشو' },
  'Hong Kong': { sv: 'Hongkong', de: 'Hongkong', pl: 'Hongkong', nl: 'Hongkong', nb: 'Hongkong', da: 'Hongkong', vi: 'Hồng Kông', ar: 'هونغ كونغ' },
  'Taipei': { es: 'Taipéi', pt: 'Taipé', vi: 'Đài Bắc', ar: 'تايبيه' },
  'Tokyo': { de: 'Tokio', es: 'Tokio', pt: 'Tóquio', pl: 'Tokio', nl: 'Tokio', ar: 'طوكيو' },
  'Seoul': { fr: 'Séoul', es: 'Seúl', pt: 'Seul', pl: 'Seul', tr: 'Seul', ar: 'سول' },
  'Pyongyang': { es: 'Pionyang', pl: 'Pjongjang', vi: 'Bình Nhưỡng', ar: 'بيونغ يانغ' },
  'Hanoi': { fr: 'Hanoï', vi: 'Hà Nội', ar: 'هانوي' },
  'Ho Chi Minh City': 'Ho Chi Minh-staden|Ho Chi Minh City|Ho-Chi-Minh-Stadt|Hô Chi Minh-Ville|Ciudad Ho Chi Minh|Città di Ho Chi Minh|Cidade de Ho Chi Minh|Ho Chi Minh|Ho Chi Minhstad|Ho Chi Minh-byen|Ho Chi Minh-byen|Ho Şi Min Kenti|Thành phố Hồ Chí Minh|مدينة هو تشي منه|Kota Ho Chi Minh',
  'Haiphong': { vi: 'Hải Phòng' },
  'Bangkok': { pt: 'Banguecoque', ar: 'بانكوك' },
  'Singapore': 'Singapore|Singapore|Singapur|Singapour|Singapur|Singapore|Singapura|Singapur|Singapore|Singapore|Singapore|Singapur|Singapore|سنغافورة|Singapura',
  'Jakarta': { es: 'Yakarta', pt: 'Jacarta', pl: 'Dżakarta', tr: 'Cakarta', ar: 'جاكرتا' },
  'Manila': { ar: 'مانيلا' },
  'Delhi': { ar: 'دلهي' },
  'New Delhi': { es: 'Nueva Delhi', it: 'Nuova Delhi', pt: 'Nova Deli', pl: 'Nowe Delhi', tr: 'Yeni Delhi', ar: 'نيودلهي' },
  'Mumbai': { ar: 'مومباي' },
  'Kolkata': { ar: 'كولكاتا' },
  'Karachi': { tr: 'Karaçi', ar: 'كراتشي' },
  'Islamabad': { ar: 'إسلام آباد' },
  'Tashkent': { sv: 'Tasjkent', de: 'Taschkent', fr: 'Tachkent', es: 'Taskent', pl: 'Taszkent', nl: 'Tasjkent', nb: 'Tasjkent', da: 'Tasjkent', tr: 'Taşkent', ar: 'طشقند' },
  // ---- Afrika söder om Sahara ----
  'Addis Ababa': { sv: 'Addis Abeba', de: 'Addis Abeba', fr: 'Addis-Abeba', es: 'Adís Abeba', it: 'Addis Abeba', pt: 'Adis Abeba', pl: 'Addis Abeba', nl: 'Addis Abeba', nb: 'Addis Abeba', da: 'Addis Abeba', ar: 'أديس أبابا' },
  'Cape Town': { sv: 'Kapstaden', de: 'Kapstadt', fr: 'Le Cap', es: 'Ciudad del Cabo', it: 'Città del Capo', pt: 'Cidade do Cabo', pl: 'Kapsztad', nl: 'Kaapstad', ar: 'كيب تاون' },
  'Mogadishu': { de: 'Mogadischu', fr: 'Mogadiscio', es: 'Mogadiscio', it: 'Mogadiscio', pt: 'Mogadíscio', pl: 'Mogadiszu', tr: 'Mogadişu', ar: 'مقديشو' },
  'Djibouti': { de: 'Dschibuti', es: 'Yibuti', pt: 'Djibuti', pl: 'Dżibuti', tr: 'Cibuti', ar: 'جيبوتي' },
  'Nairobi': { ar: 'نيروبي' },
  'Lagos': { ar: 'لاغوس' },
  'Kinshasa': { ar: 'كينشاسا' },
  'Johannesburg': { ar: 'جوهانسبرغ' },
  // ---- Amerika och Oceanien ----
  'New York': { es: 'Nueva York', pt: 'Nova Iorque', pl: 'Nowy Jork', ar: 'نيويورك' },
  'Washington, D.C.': 'Washington|Washington, D.C.|Washington|Washington|Washington D. C.|Washington|Washington, D.C.|Waszyngton|Washington D.C.|Washington D.C.|Washington D.C.|Washington|Washington, D.C.|واشنطن|Washington, D.C.',
  'Mexico City': 'Mexico City|Mexico City|Mexiko-Stadt|Mexico|Ciudad de México|Città del Messico|Cidade do México|Meksyk|Mexico-Stad|Mexico by|Mexico City|Meksiko|Thành phố México|مكسيكو سيتي|Kota Meksiko',
  'Havana': { sv: 'Havanna', de: 'Havanna', fr: 'La Havane', es: 'La Habana', it: "L'Avana", pl: 'Hawana', nb: 'Havanna', ar: 'هافانا' },
  'Panama City': { es: 'Ciudad de Panamá', de: 'Panama-Stadt', fr: 'Panama', it: 'Panama', pt: 'Cidade do Panamá', pl: 'Panama', ar: 'مدينة بنما' },
  'Guatemala City': { es: 'Ciudad de Guatemala', de: 'Guatemala-Stadt', fr: 'Guatemala', pt: 'Cidade da Guatemala', ar: 'مدينة غواتيمالا' },
  'Montréal': { en: 'Montreal', ar: 'مونتريال' },
  'Québec': { en: 'Quebec City', ar: 'مدينة كيبك' },
  'Bogota': 'Bogotá|Bogotá|Bogotá|Bogota|Bogotá|Bogotà|Bogotá|Bogota|Bogota|Bogotá|Bogotá|Bogota|Bogotá|بوغوتا|Bogotá',
  'Buenos Aires': { ar: 'بوينس آيرس' },
  'Lima': { ar: 'ليما' },
  'São Paulo': { ar: 'ساو باولو' },
  'Rio de Janeiro': { ar: 'ريو دي جانيرو' },
};

// uppslaget byggs en gång: namn (eller namn@land) → { språk: namn }
let TAB = null;
function tab() {
  if (TAB) return TAB;
  TAB = {};
  for (const [k, v] of Object.entries(NAMN)) {
    if (typeof v === 'string') {
      const f = v.split('|');
      const o = {};
      LANGS.forEach((l, i) => { if (f[i]) o[l] = f[i]; });
      TAB[k] = o;
    } else TAB[k] = v;
  }
  return TAB;
}

export function cleanCityName(n) {
  const s = String(n || '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim();
  return BAS[s] || s;
}

export function cityName(n, cid, lang) {
  const s = cleanCityName(n);
  const t = tab();
  const rad = t[`${s}@${cid}`] || t[s];
  return (rad && rad[lang]) || s;
}

// alla städer i cities.json på ett språk; originalet ligger kvar i n0
export function localizeCities(cities, lang) {
  const L = lang || 'sv';
  for (const [cid, list] of Object.entries(cities || {})) {
    for (const c of list || []) {
      if (c.n0 === undefined) c.n0 = c.n;
      c.n = cityName(c.n0, cid, L);
    }
  }
  return cities;
}
