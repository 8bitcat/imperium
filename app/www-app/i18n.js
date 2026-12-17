// Språken i IMPERIUM-appen. Laddas först i <head>, före allt annat (build.mjs).
// build.mjs har bytt spelets texter mot __t("svensk text") och mallarna mot __tt("text med {0}", värde …);
// här slås de upp i språkets ordlista (i18n/<id>.js, byggd ur tools/i18n/ut/<id>.json). Saknas en text visas källtexten (oftast svenska).
// Språkvalet: ?lang= → det sparade valet → telefonens språk → engelska. Provkörningarna (webdriver) får svenska.
(function () {
  var SPRAK = {
    sv: 'Svenska', en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', it: 'Italiano', pt: 'Português',
    pl: 'Polski', nl: 'Nederlands', nb: 'Norsk', da: 'Dansk', tr: 'Türkçe', id: 'Bahasa Indonesia', vi: 'Tiếng Việt',
    ar: 'العربية',
  };
  var NYCKEL = 'imperium.lang';
  function fran(kod) {
    if (!kod) return null;
    var k = String(kod).toLowerCase().replace('_', '-');
    var b = k.split('-')[0];
    if (b === 'nn' || b === 'no') b = 'nb';
    if (b === 'in') b = 'id';
    return SPRAK[b] ? b : null;
  }
  function valj() {
    try {
      var r = new URLSearchParams(location.search).get('lang');
      if (r === 'xx') return 'xx';                   // låtsasspråket i tools/sprak-test.mjs
      var q = fran(r); if (q) return q;
    } catch (e) { /* gammal webbvy */ }
    try { var s = fran(localStorage.getItem(NYCKEL)); if (s) return s; } catch (e) { /* privat läge */ }
    if (navigator.webdriver) return 'sv';
    var l = navigator.languages || [navigator.language];
    for (var i = 0; i < l.length; i++) { var f = fran(l[i]); if (f) return f; }
    return 'en';
  }
  var L = valj();
  var D = {};
  window.IM_LANG = L;
  window.IM_LOCALE = { sv: 'sv-SE', en: 'en-US', es: 'es-ES', de: 'de-DE', fr: 'fr-FR', it: 'it-IT', pt: 'pt-BR', pl: 'pl-PL',
    nl: 'nl-NL', nb: 'nb-NO', da: 'da-DK', tr: 'tr-TR', id: 'id-ID', vi: 'vi-VN', ar: 'ar-u-nu-latn' }[L] || 'sv-SE';
  window.IM_SPRAK = SPRAK;
  // han/hon i händelserna: {han} {hans} {honom} fylls med språkets ord efter ministerns eller influencerns kön
  // (build.mjs låter ministers.js pronVars och social.js fråga här). Översättarna har skrivit meningarna efter de här
  // orden: tyskans {hans} får ändelser ({hans}e = seine/ihre), arabiskans {hans}/{honom} hänger på ordet före, och där
  // ägarens kön inte syns (franska, spanska, italienska) är {hans} tom och står intill språkets eget possessiv.
  var PRON = {
    sv: [['han', 'hans', 'honom'], ['hon', 'hennes', 'henne']],
    en: [['he', 'his', 'him'], ['she', 'her', 'her']],
    de: [['er', 'sein', 'ihn'], ['sie', 'ihr', 'sie']],
    da: [['han', 'hans', 'ham'], ['hun', 'hendes', 'hende']],
    nb: [['han', 'hans', 'ham'], ['hun', 'hennes', 'henne']],
    nl: [['hij', 'zijn', 'hem'], ['zij', 'haar', 'haar']],
    fr: [['il', '', 'lui'], ['elle', '', 'elle']],
    es: [['él', '', 'él'], ['ella', '', 'ella']],
    it: [['lui', '', 'lui'], ['lei', '', 'lei']],
    pt: [['ele', 'dele', 'ele'], ['ela', 'dela', 'ela']],
    pl: [['on', 'jego', 'go'], ['ona', 'jej', 'ją']],
    tr: [['o', 'onun', 'onu'], ['o', 'onun', 'onu']],
    id: [['dia', 'nya', 'dia'], ['dia', 'nya', 'dia']],
    vi: [['anh ấy', 'của anh ấy', 'anh ấy'], ['cô ấy', 'của cô ấy', 'cô ấy']],
    ar: [['هو', 'ه', 'ه'], ['هي', 'ها', 'ها']],
  };
  window.__PRON = function (kon) {
    var p = (PRON[L] || PRON.sv)[kon === 'k' ? 1 : 0];
    return { han: p[0], hans: p[1], honom: p[2] };
  };
  document.documentElement.lang = L;
  if (L === 'ar') document.documentElement.dir = 'rtl';
  window.__I18N = function (d) { D = d || {}; };
  window.__t = function (k) { var v = D[k]; return v == null ? k : v; };
  window.__tt = function (k) {
    var a = arguments, s = D[k];
    if (s == null) s = k;
    return s.replace(/\{(\d+)\}/g, function (m, i) { i = +i + 1; return i < a.length ? String(a[i]) : m; });
  };
  window.IM_BYT_SPRAK = function (id) {
    try { localStorage.setItem(NYCKEL, id); } catch (e) { /* privat läge */ }
    var u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href);
  };
  // ordlistan måste finnas innan spelets moduler körs: ett vanligt skript som skrivs in här körs före dem
  // också svenskan: webbspelets lagar, forskning och nationsvärden är skrivna på engelska och har en svensk ordlista (ut/sv.json)
  document.write('<script src="i18n/' + L + '.js"><\/script>');
})();
