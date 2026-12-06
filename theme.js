/* ===== theme.js — بيقرأ site.json ويطبّق المظهر والنصوص على أي صفحة =====
   لو حصل أي خطأ، الصفحة بتفضل زي ما هي بالظبط (كل حاجة جوه try/catch). */
(function () {
  var B = (document.body && document.body.dataset.base) || '';
  var inHead = !document.body;

  function loadSync(url) {
    try {
      var x = new XMLHttpRequest();
      x.open('GET', url, false);
      x.send(null);
      if (x.status === 200) return JSON.parse(x.responseText);
    } catch (e) {}
    return null;
  }
  function loadAsync(url) {
    return fetch(url).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  function pageKey() {
    var p = (document.body && document.body.dataset.page) || '';
    var seg = location.pathname.split('/').filter(Boolean);
    var i;
    for (i = 0; i < seg.length; i++) if (seg[i] === 'param') return 'param';
    if (p && p !== 'home') return p;
    if (p === 'home') return 'home';
    var keys = ['designs', 'files', 'services', 'machines', 'how', 'tools', 'contact', 'request', 'app'];
    for (i = 0; i < seg.length; i++) if (keys.indexOf(seg[i]) >= 0) return seg[i];
    return 'home';
  }

  function meta(attr, name, val) {
    if (!val) return;
    var el = document.querySelector('meta[' + attr + '="' + name + '"]');
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.appendChild(el); }
    el.setAttribute('content', val);
  }

  function apply(s) {
    var key = pageKey();
    var is3d = !!document.getElementById('ring');
    try {
      var t = s.theme || {}, root = document.documentElement.style;
      if (t.primary) root.setProperty('--gold', t.primary);
      if (t.bg) root.setProperty('--bg', t.bg);
      if (t.text) root.setProperty('--tx', t.text);
      if (t.muted) root.setProperty('--mut', t.muted);
      if (t.card && !is3d) root.setProperty('--card', t.card);
      if (t.radius) root.setProperty('--r', t.radius);
      if (t.font) document.body.style.fontFamily = t.font;

      var b = s.brand || {};
      document.querySelectorAll('header img.lg-d').forEach(function (i) {
        if (b.logoDark) i.src = B + b.logoDark;
        if (b.name) i.alt = b.name;
      });
      document.querySelectorAll('header img.lg-l').forEach(function (i) {
        if (b.logoLight) i.src = B + b.logoLight;
        if (b.name) i.alt = b.name;
      });
      document.querySelectorAll('.mark').forEach(function (m) { if (b.mark) m.textContent = b.mark; });

      var nav = document.querySelector('header nav');
      if (nav && s.nav && s.nav.length) {
        nav.innerHTML = s.nav.filter(function (n) { return n && n.label && n.on !== false; }).map(function (n) {
          var on = (n.key && n.key === key) ? ' class="on"' : '';
          return '<a href="' + B + (n.href || '') + '"' + on + '>' + n.label + '</a>';
        }).join('');
      }

      var cta = document.getElementById('hcta');
      if (cta && s.cta) {
        if (s.cta.label) cta.textContent = s.cta.label;
        if (s.cta.href) cta.href = B + s.cta.href;
      }
      var ft = document.querySelector('footer p');
      if (ft && s.footer && s.footer.text) ft.textContent = s.footer.text;

      var isCat = !!(document.body.dataset.cat);
      if (isCat && s.catPages) {
        var path = location.pathname, ks = Object.keys(s.catPages), hit = null, i2;
        for (i2 = 0; i2 < ks.length; i2++) { if (path.indexOf('/' + ks[i2] + '/') >= 0) { hit = s.catPages[ks[i2]]; break; } }
        if (hit) {
          if (hit.title) document.title = hit.title;
          meta('name', 'description', hit.desc);
          var ch1 = document.querySelector('.pagehead h1'); if (ch1 && hit.h1) ch1.textContent = hit.h1;
          var cp = document.querySelector('.pagehead p'); if (cp && hit.intro) cp.textContent = hit.intro;
          var ccr = document.querySelector('.pagehead .crumb span'); if (ccr && hit.crumb) ccr.textContent = hit.crumb;
        }
      }
      var pg = isCat ? null : (s.pages || {})[key];   /* صفحات الأقسام ليها عناوينها الخاصة */
      if (pg) {
        if (pg.title) document.title = pg.title;
        meta('name', 'description', pg.desc);
        meta('property', 'og:title', pg.title);
        meta('property', 'og:description', pg.desc);
        var h1 = document.querySelector('.pagehead h1'); if (h1 && pg.h1) h1.textContent = pg.h1;
        var ip = document.querySelector('.pagehead p'); if (ip && pg.intro) ip.textContent = pg.intro;
        var cr = document.querySelector('.pagehead .crumb span'); if (cr && pg.crumb) cr.textContent = pg.crumb;
      }

      var seo = s.seo || {};
      if (seo.ogImage) meta('property', 'og:image', new URL(B + seo.ogImage, location.href).href);
      if (seo.themeColor) meta('name', 'theme-color', seo.themeColor);
      if (seo.desc) meta('property', 'og:description', (pg && pg.desc) || seo.desc);

      var h = s.home3d || {};
      if (is3d) {
        if (h.glow) {
          var g = String(h.glow).replace('#', '');
          if (g.length === 6) {
            var r2 = parseInt(g.substr(0, 2), 16), g2 = parseInt(g.substr(2, 2), 16), b2 = parseInt(g.substr(4, 2), 16);
            root.setProperty('--glow', 'rgba(' + r2 + ',' + g2 + ',' + b2 + ',0.14)');
          }
        }
        var bt = document.getElementById('barTag'); if (bt && h.tagline) bt.textContent = h.tagline;
        var bl = document.getElementById('barLink');
        if (bl) { if (h.barLink) bl.textContent = h.barLink; if (h.barLinkHref) bl.href = h.barLinkHref; }
        var hp = document.getElementById('hintP'); if (hp && h.hint) hp.innerHTML = h.hint;
        var lg = document.getElementById('barLogo'); if (lg && b.logoDark) lg.src = b.logoDark;
        if (h.cardW) root.setProperty('--card', h.cardW + 'px');
        if (h.cardH) root.setProperty('--cardh', h.cardH + 'px');
        var stage = document.getElementById('stage');
        if (stage && h.perspective) stage.style.perspective = h.perspective + 'px';
      }
    } catch (e) { /* الصفحة تفضل زي ما هي */ }
  }

  function start(s) {
    if (!s) return;
    window.SITE = s;
    if (s.home3d && s.home3d.speed) window.S3D_SPEED = Number(s.home3d.speed) || 0.075;
    if (s.home3d && s.home3d.tilt) window.S3D_TILT = Number(s.home3d.tilt) || 5;
    if (document.body) apply(s);
    else document.addEventListener('DOMContentLoaded', function () { apply(s); });
  }

  var url = B + 'site.json?x=' + Date.now();
  if (inHead) start(loadSync(url));           /* صفحة 3D: لازم قبل السكريبت بتاعها */
  else loadAsync(url).then(start);
})();
