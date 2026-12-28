/* الترويسة والتذييل: مصدر واحد لجميع الصفحات. */
(function () {
  var NAV = [["index.html", "الرئيسية"], ["programs.html", "برامجنا المهنية"], ["external.html", "مسارات التطوير المهني"], ["tools.html", "الأدوات المهنية"], ["studio.html", "استوديو الذكاء الاصطناعي"], ["videos.html", "المكتبة المرئية"], ["library.html", "المكتبة المهنية"]];
  var here = location.pathname.split("/").pop() || "index.html";
  if (!/\.html$/.test(here)) here = here ? here + ".html" : "index.html";
  function brand(sub) { return '<a class="brand" href="index.html" aria-label="آفاق مهنية، الصفحة الرئيسية"><span class="chip"><img src="assets/img/school-logo.webp" width="480" height="296" alt=""></span><span><strong>آفاق مهنية</strong><small>' + sub + "</small></span></a>"; }
  function items(list) { return "<ul>" + list.map(function (n) { return '<li><a href="' + n[0] + '"' + (n[0] === here ? ' aria-current="page"' : "") + ">" + n[1] + "</a></li>"; }).join("") + "</ul>"; }
  window.AfaqLayout = {
    head: function () {
      document.write('<a class="skip" href="#main">تجاوزي إلى المحتوى</a><header class="site-head wrap"><div class="t bar">' + brand("ابتدائية بنات الغد الأهلية") +
        '<nav class="nav" id="nav" aria-label="التنقل الرئيسي">' + items(NAV) + "</nav>" +
        '<button class="icon-btn search-btn" type="button" id="openSearch"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="m14 14 4 4"/></svg><span>بحث</span></button>' +
        '<button class="icon-btn menu-btn" type="button" id="menuBtn" aria-expanded="false" aria-controls="nav"><svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M2 5h16M2 10h16M8 15h10"/></svg><span>القائمة</span></button></div></header>');
    },
    foot: function () {
      document.write('<footer class="site-foot wrap"><div class="t"><div class="foot-brand">' + brand("منصة التطوير المهني والتمكين الرقمي") + '<p>للمعرفة آفاق. وللتطور مساحة.</p></div><nav aria-label="أقسام المنصة">' + items(NAV.slice(1)) + '</nav><nav aria-label="عن المنصة">' + items([["trust.html", "الموثوقية والاستخدام المسؤول"], ["trust.html#privacy", "سياسة الخصوصية"]]) + '</nav><p class="names"><span>ابتدائية شركة مدارس بنات الغد الأهلية</span><span>إعداد وتنفيذ: أميرة العنيزة</span><span>مديرة المدرسة: عبير العنزي</span></p><p class="foot-end">مبادرة مدرسية مفتوحة للتعلم الذاتي. الروابط الخارجية ملك لجهاتها، ولا تعني اعتماد تلك الجهات لهذه المنصة.</p></div></footer>');
    }
  };
})();
