// The shared Ellenial ☰ (ellenial-settings.js, 8–15 Dec 2026): Settings with language first, then theme.
// Both are saved on this phone only; nothing is sent anywhere. The site's languages are separate pages
// (/ and /sv), so picking one goes there; Auto forgets the choice and lets lang.js follow the phone.
(function () {
  var slot = document.getElementById('menuSlot');
  if (!slot || !window.EllenialSettings) return;
  var d = slot.dataset, KEY = 'ellenial-lang';
  function saved() { try { var v = localStorage.getItem(KEY); return v === 'en' || v === 'sv' ? v : 'auto'; } catch (e) { return 'auto'; } }
  slot.replaceWith(window.EllenialSettings.button({ label: d.label, onclick: function () {
    window.EllenialSettings.open({
      title: d.label, done: d.done, close: d.close, saved: d.saved,
      lang: { label: d.lang, hint: d.hint, get: saved, set: function (v) {
        try { if (v === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch (e) {}
        // English needs ?lang=en so a Swedish phone isn't sent straight back to /sv (see lang.js).
        var href = v === 'sv' ? d.hrefSv : d.hrefEn + (v === 'en' ? (d.hrefEn.indexOf('?') < 0 ? '?' : '&') + 'lang=en' : '');
        location.href = href;
      } },
      theme: { label: d.theme, hint: d.hint, labels: { auto: d.auto, light: d.light, dark: d.dark } }
    });
  } }));
})();
