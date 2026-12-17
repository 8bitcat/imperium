// Översätter index.html:s fasta texter (knappar, rubriker, title/placeholder). Ligger sist i <body>, så den körs när
// sidan är tolkad men före spelets moduler. Allt som spelet skriver senare går genom __t/__tt (i18n.js).
// Lägger också knappen SPRÅK i menyn, under BUTIK.
(function () {
  var t = window.__t;
  function byt(text) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
    if (!m[2]) return text;
    var v = t(m[2]);
    return v === m[2] ? text : m[1] + v + m[3];
  }
  {   // också på svenska: index.html har några engelska källtexter och telefonorden (TRYCK i stället för HOVRA/KLICKA)
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { var p = n.parentNode && n.parentNode.nodeName; return p === 'SCRIPT' || p === 'STYLE' ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; },
    });
    var n, lista = [];
    while ((n = w.nextNode())) lista.push(n);
    lista.forEach(function (x) { var v = byt(x.nodeValue); if (v !== x.nodeValue) x.nodeValue = v; });
    ['title', 'placeholder', 'aria-label', 'data-tip'].forEach(function (a) {
      document.querySelectorAll('[' + a + ']').forEach(function (e) { var v = byt(e.getAttribute(a)); if (v !== e.getAttribute(a)) e.setAttribute(a, v); });
    });
    document.title = byt(document.title);
  }

  // ---- språkvalet ----
  function oppna() {
    var ov = document.getElementById('appsprak');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appsprak';
      ov.className = 'overlay';
      var knappar = Object.keys(window.IM_SPRAK).map(function (id) {
        return '<button class="btn' + (id === window.IM_LANG ? ' amber' : '') + '" data-lang="' + id + '" dir="auto">' + window.IM_SPRAK[id] + '</button>';
      }).join('');
      ov.innerHTML = '<div class="card"><div class="logo" style="font-size:16px">&#127760;</div><div id="aslist">' + knappar +
        '</div><button id="asclose" class="btn amber">' + t('STÄNG') + '</button></div>';
      document.body.appendChild(ov);
      ov.querySelector('#asclose').addEventListener('click', function () { ov.classList.remove('show'); });
      ov.querySelectorAll('[data-lang]').forEach(function (b) {
        b.addEventListener('click', function () { if (b.dataset.lang !== window.IM_LANG) window.IM_BYT_SPRAK(b.dataset.lang); else ov.classList.remove('show'); });
      });
    }
    ov.classList.add('show');
  }
  function koppla() {
    var efter = document.getElementById('btnShop') || document.getElementById('btnJoin');
    if (!efter || !document.getElementById('btnShop')) return setTimeout(koppla, 200);
    var b = document.createElement('button');
    b.className = 'btn';
    b.id = 'btnLang';
    b.innerHTML = '&#127760; ' + (window.IM_LANG === 'sv' ? 'SPRÅK' : t('SPRÅK')) + (window.IM_LANG === 'en' ? '' : ' · LANGUAGE');
    b.addEventListener('click', oppna);
    efter.after(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();
})();
