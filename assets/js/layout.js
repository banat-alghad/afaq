/* الترويسة والتذييل: مصدر واحد لجميع الصفحات. */
(function () {
  var NAV = [["programs.html", "برامجنا المهنية"], ["external.html", "المسارات الخارجية"], ["tools.html", "الأدوات المهنية"], ["studio.html", "استوديو الذكاء"], ["videos.html", "المكتبة المرئية"], ["library.html", "المكتبة المهنية"], ["journey.html", "رحلتي"]];
  var here = location.pathname.split("/").pop() || "index.html";
  if (!/\.html$/.test(here)) here = here ? here + ".html" : "index.html";
  function mark(light) {
    var a = light ? "#fff" : "#293C46", b = light ? "#E7D4DC" : "#A56E83", c = light ? "#B9CAD0" : "#58747F";
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="' + b + '" d="M25 37C25 20 32 9 44 7c1 17-5 28-19 30Z"/><path fill="' + c + '" d="M23 37C22 25 16 18 5 17c0 11 6 19 18 20Z"/><path stroke="' + a + '" stroke-width="3" d="M3 41h42"/></svg>';
  }
  function brand(light) { return '<a class="brand" href="index.html" aria-label="آفاق مهنية AFAQ، الصفحة الرئيسية">' + mark(light) + '<span>آفاق مهنية<b>AFAQ</b></span></a>'; }
  function cur(h) { return h === here ? ' aria-current="page"' : ""; }
  window.AfaqLayout = {
    head: function () {
      document.write('<a class="skip" href="#main">تجاوزي إلى المحتوى</a><header class="site-head"><div class="wrap">' + brand() +
        '<nav class="nav" id="nav" aria-label="التنقل الرئيسي"><ul>' + NAV.map(function (n) { return '<li><a href="' + n[0] + '"' + cur(n[0]) + ">" + n[1] + "</a></li>"; }).join("") + "</ul></nav>" +
        '<button class="icon-btn search-btn" type="button" id="openSearch"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="m14 14 4 4"/></svg><span>بحث</span></button>' +
        '<button class="icon-btn menu-btn" type="button" id="menuBtn" aria-expanded="false" aria-controls="nav"><svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16"/></svg><span>القائمة</span></button></div></header>');
    },
    foot: function () {
      document.write('<footer class="site-foot"><div class="wrap"><div class="foot-grid"><div>' + brand(true) +
        '<p style="margin-top:12px;max-width:44ch">منصة التطوير المهني والتمكين الرقمي للمعلمات.<br>ابتدائية شركة مدارس بنات الغد الأهلية، عرعر.<br>العام الدراسي 1448هـ.</p></div>' +
        '<nav aria-label="أقسام المنصة"><ul>' + NAV.slice(0, 4).map(function (n) { return '<li><a href="' + n[0] + '">' + n[1] + "</a></li>"; }).join("") + '</ul></nav>' +
        '<nav aria-label="المصادر والسياسات"><ul><li><a href="videos.html">المكتبة المرئية</a></li><li><a href="library.html">المكتبة ومصادر المحتوى</a></li><li><a href="trust.html">الموثوقية والاستخدام المسؤول</a></li><li><a href="trust.html#privacy">سياسة الخصوصية</a></li></ul></nav></div>' +
        '<div class="foot-end"><p>إعداد وتنفيذ: أميرة العنيزة. مديرة المدرسة: عبير العنزي.</p><p>مبادرة مدرسية. الروابط الخارجية ملك لجهاتها، ولا تعني اعتماد تلك الجهات لهذه المنصة.</p></div></div></footer>');
    }
  };
})();
