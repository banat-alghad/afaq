/* سلوك الصفحات: البحث والتصفية والعرض. لا يرسل أي بيانات خارج المتصفح. */
(function () {
  "use strict";
  var D = window.AFAQ, L = window.AfaqLogic;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function isExt(h) { return /^https?:/.test(h); }
  function link(h, t, cls) { return '<a href="' + esc(h) + '"' + (cls ? ' class="' + cls + '"' : "") + (isExt(h) ? ' target="_blank" rel="noopener"' : "") + ">" + esc(t) + (isExt(h) ? '<span class="sr"> (يفتح في نافذة جديدة)</span>' : "") + "</a>"; }
  function dateAr(iso) { var m = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"], p = iso.split("-"); return +p[2] + " " + m[p[1] - 1] + " " + p[0]; }
  var toastTimer;
  function toast(msg) {
    var t = $("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.hidden = false; t.textContent = msg; clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function legacyCopy(text) {
    var a = document.createElement("textarea"); a.value = text; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; } a.remove(); return ok;
  }
  function copy(text) {
    var done = function (ok) { toast(ok ? "نُسخ النص" : "تعذر النسخ. حددي النص وانسخيه يدويًا."); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    else done(legacyCopy(text));
  }
  function printEl(el) {
    var marked = [document.body]; document.body.classList.add("printing", "print-path"); el.classList.add("print-leaf");
    for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) { p.classList.add("print-path"); marked.push(p); }
    var clean = function () { marked.forEach(function (m) { m.classList.remove("print-path"); }); document.body.classList.remove("printing"); el.classList.remove("print-leaf"); window.removeEventListener("afterprint", clean); };
    window.addEventListener("afterprint", clean); window.print();
  }
  function countText(n, one, two, few, many) { return n === 0 ? "لا نتائج" : n === 1 ? one : n === 2 ? two : n <= 10 ? n + " " + few : n + " " + many; }
  /* أيقونات خطية على شبكة 24×24 */
  var ICONS = {
    objective: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r=".9"/><path d="M12 3.5v2M20.5 12h-2"/>',
    planner: '<rect x="4" y="5" width="16" height="15.5" rx="2.8"/><path d="M4 9.5h16M8.5 3.2v3.4M15.5 3.2v3.4"/><path d="M12 12.2v2.9l2 1.3"/>',
    differentiation: '<path d="M12 20.5v-7"/><path d="M12 13.5c0-3-6.5-2.200-6.500-6.500M12 13.500c0-3 6.500-2.200 6.500-6.500M12 13.500V4"/><path d="M3.500 9l2-2.300 2 2.300M10 6l2-2.300L14 6M16.500 9l2-2.300 2 2.300"/>',
    analyzer: '<path d="M4 20h16"/><path d="M6.500 16v-3.500M11 16V9.500M15.500 16v-5"/><path d="M5 9.500l5-4.500 3.500 3 5.500-5"/><path d="M15.500 3H19v3.500"/>',
    rubric: '<rect x="4" y="4.500" width="16" height="15" rx="2.800"/><path d="M4 9.500h16M4 14.500h16M10 4.500v15"/><path d="M13.300 12.100l1.100 1.100 2-2.200"/>',
    exit: '<path d="M4 8a2.500 2.500 0 0 1 2.500-2.500h11A2.500 2.500 0 0 1 20 8v1.800a2.300 2.300 0 0 0 0 4.400V16a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 16v-1.800a2.300 2.300 0 0 0 0-4.400z"/><path d="M8.500 12.200l2.200 2.200 4.600-4.800"/>',
    remedial: '<path d="M3.500 20h4.200v-4.200h4.200v-4.200h4.200V7.400h4.400"/><path d="M4 11.500L10.500 5M7 4.500h4v4"/>',
    priorities: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/><path d="M6 7.500l1.200 1.200L9.200 6.500"/>',
    programs: '<rect x="3.500" y="4.500" width="17" height="11.500" rx="2.500"/><path d="M12 16v3M8.500 20.500l3.500-1.500 3.500 1.500"/><path d="M10.500 8l4 2.250-4 2.250z"/>',
    external: '<path d="M6 19.500a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM18 8.900a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400z"/><path d="M8.200 17.300h7.300a3 3 0 0 0 0-6H8.500a3 3 0 0 1 0-6h7.300"/>',
    tools: '<rect x="3.500" y="8" width="17" height="11.500" rx="2.500"/><path d="M8.500 8V6.500a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V8M3.500 13h17M12 11.700v2.600"/>',
    studio: '<path d="M12 3.500l1.900 5 5 1.900-5 1.900-1.900 5-1.900-5-5-1.900 5-1.900z"/><path d="M18.500 15.500l.7 1.800 1.800.7-1.800.7-.7 1.800-.7-1.800-1.800-.7 1.800-.7z"/>',
    videos: '<rect x="3.500" y="5" width="17" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
    library: '<path d="M5 4.500h3.500v15H5zM8.500 4.500H12v15H8.500z"/><path d="M13.600 5.400l3.400-.9 3.800 14.300-3.400.9z"/><path d="M5 8h7M5 16h7"/>',
    arrow: '<path d="M16 16L8 8M15 8H8v7"/>'
  };
  function icon(id, sw) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.6) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[id] + "</svg>"; }
  function art(id) { return '<span class="ic" aria-hidden="true">' + icon(id) + "</span>"; }
  /* مصغّرات توضيحية: كل واحدة ترسم شكل المخرج الذي تعطيه الأداة */
  function tx(x, y, t, c, a, z) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || "middle") + '" class="' + (c || "") + '"' + (z ? ' font-size="' + z + '"' : "") + ">" + t + "</text>"; }
  function bx(x, y, w, h, c, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r == null ? 6 : r) + '" class="' + c + '"/>'; }
  var MINI = {
    objective: bx(30, 24, 260, 142, "p", 10) + tx(268, 62, "أن", "t1 b", "start", 19) + bx(178, 41, 62, 30, "a") + tx(209, 62, "تقارن", "tw b", "", 17) + bx(52, 41, 116, 30, "c") + tx(110, 62, "حالات المادة", "t1 b", "", 17) + bx(112, 98, 156, 30, "d") + tx(190, 119, "بمثالين صحيحين", "tw b", "", 17) + tx(209, 87, "فعل", "t2") + tx(110, 87, "محتوى", "t2") + tx(190, 147, "معيار", "t2"),
    planner: [[250, 40, "d", 5], [192, 56, "c", 10], [104, 86, "a", 15], [46, 56, "c", 10], [14, 30, "d", 5]].map(function (b, i) { var x = [262, 199, 107, 44, 14][i], w = [26, 60, 89, 60, 27][i], y = [104, 78, 40, 78, 104][i]; return bx(x, y, w, 146 - y, b[2], 5) + tx(x + w / 2, 166, b[3], "t1 b", "", 15); }).join("") + '<path class="l" d="M10 146H294"/>',
    differentiation: '<path class="l2" d="M286 95C230 95 236 38 178 38M286 95H178M286 95C230 95 236 152 178 152"/><circle cx="288" cy="95" r="13" class="a"/>' + bx(44, 18, 134, 40, "c", 20) + bx(24, 75, 154, 40, "a", 20) + bx(60, 132, 118, 40, "d", 20) + tx(111, 44, "دعم", "t1 b", "", 17) + tx(101, 101, "أساسي", "tw b", "", 17) + tx(119, 158, "إثراء", "tw b", "", 17),
    analyzer: [[26, 34], [76, 62], [126, 92], [176, 118], [226, 80]].map(function (b, i) { return bx(b[0] + 14, 152 - b[1], 38, b[1], i < 2 ? "c" : "a", 5); }).join("") + '<path class="l" d="M24 152H296"/><path class="l3" d="M134 24V152"/>' + tx(126, 34, "حد الإتقان", "t1", "start", 15),
    rubric: [0, 1, 2].map(function (r) { return [0, 1, 2, 3].map(function (c) { return bx(28 + c * 50, 24 + r * 49, 44, 43, (r === 0 && c === 2) || (r === 1 && c === 3) || (r === 2 && c === 1) ? "a" : "p", 5); }).join("") + bx(236, 38 + r * 49, 56, 8, "d", 4) + bx(254, 53 + r * 49, 38, 6, "c", 3); }).join("") + '<path class="lw" d="M142 45l6 6 11-12M192 94l6 6 11-12M92 143l6 6 11-12"/>',
    exit: '<path class="p" d="M42 34h236a8 8 0 0 1 8 8v36a17 17 0 0 0 0 34v36a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8v-36a17 17 0 0 0 0-34V42a8 8 0 0 1 8-8z"/>' + tx(262, 70, "ماذا فهمتِ اليوم؟", "t1 b", "start", 18) + '<path class="l2" d="M62 96H258M62 118H258M130 140H258"/><circle cx="76" cy="62" r="13" class="a"/>',
    remedial: [0, 1, 2, 3].map(function (i) { return bx(230 - i * 68, 122 - i * 30, 62, 34 + i * 30, ["c", "c", "a", "d"][i], 5) + tx(261 - i * 68, 146, i + 1, i < 2 ? "t1 b" : "tw b", "", 17); }).join("") + '<circle cx="57" cy="18" r="11" class="a"/><path class="l" d="M14 156H306"/>' + tx(300, 178, "الأسبوع", "t2", "start"),
    priorities: bx(164, 18, 128, 74, "a", 8) + bx(28, 18, 128, 74, "c", 8) + bx(164, 100, 128, 74, "p", 8) + bx(28, 100, 128, 74, "p", 8) + tx(228, 61, "الآن", "tw b", "", 20) + tx(92, 61, "جدولي", "t1 b", "", 20) + tx(228, 143, "فوّضي", "t1", "", 19) + tx(92, 143, "أجّلي", "t1", "", 19)
  };
  function mini(id) { return '<svg class="mini" viewBox="0 0 320 190" aria-hidden="true">' + MINI[id] + "</svg>"; }
  function card(id, href, title, text) { return '<li class="piece pc-' + id + '"><div class="plate">' + mini(id) + '</div><h3><a href="' + href + '">' + esc(title) + "</a></h3><p>" + esc(text) + "</p></li>"; }
  function hoursText(h) { return h === 2 ? "ساعتان" : h + (h <= 10 ? " ساعات" : " ساعة"); }
  /* بطاقة برنامج في منصته */
  function course(x) {
    var pr = D.providers[x.group];
    return '<article class="course" id="' + x.id + '"><div class="c-art">' + AfaqArt.scene(x.id) + '</div><div class="c-main"><p class="cat">' + esc(x.skill) + "، " + hoursText(x.hours) + "</p><h4>" + esc(x.title) + "</h4><p>" + esc(x.brief) + "</p>" + (x.note ? '<p class="note">' + esc(x.note) + "</p>" : "") + link(x.url, x.direct ? "افتحي البرنامج في " + pr.platform : "افتحي " + pr.platform, "btn sm") + "</div></article>";
  }
  function tracks(list, h) {
    return Object.keys(D.providers).map(function (g) {
      var items = list.filter(function (x) { return x.group === g; }), pr = D.providers[g]; if (!items.length) return "";
      return '<section class="provider"><div class="plat">' + (pr.logo ? '<img src="' + pr.logo + '" alt="شعار ' + esc(pr.name) + '">' : "") + "<" + h + ">" + esc(pr.platform) + "</" + h + '><p class="org">' + esc(pr.name) + "</p><p>" + esc(pr.note) + "</p>" + link(pr.url, "زيارة المنصة", "go") + '</div><div class="cards n' + Math.min(items.length, 3) + '">' + items.map(course).join("") + "</div></section>";
    }).join("");
  }
  /* دليل الاستخدام */
  function guide(id) {
    var g = D.guides[id]; if (!g) return "";
    return '<section class="guide no-print" aria-labelledby="gd-' + id + '"><div class="g-top"><h2 id="gd-' + id + '">دليل الاستخدام: ' + esc(g.title) + "</h2><p>" + esc(g.use) + '</p></div><ol class="g-steps">' + g.steps.map(function (s, i) { return '<li><i aria-hidden="true">' + (i + 1) + "</i><h3>" + esc(s[0]) + "</h3><p>" + esc(s[1]) + "</p></li>"; }).join("") + '</ol><div class="g-more"><div><h3>متى يفيدك؟</h3><ul>' + g.when.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul></div><div><h3>بماذا تخرجين؟</h3><p>" + esc(g.get) + "</p></div><div><h3>نصيحة</h3><p>" + esc(g.tip) + "</p></div></div></section>";
  }
  function subjectOptions(sel, grade, blank) {
    var keep = sel.value, all = D.subjectsFor(grade), opt = function (s) { return "<option>" + esc(s.title) + "</option>"; }, up = all.filter(function (s) { return s.upper; });
    sel.innerHTML = (blank ? '<option value="">اختاري المادة</option>' : "") + all.filter(function (s) { return !s.upper; }).map(opt).join("") + (up.length ? '<optgroup label="للصفوف العليا">' + up.map(opt).join("") + "</optgroup>" : "");
    if (all.some(function (s) { return s.title === keep; })) sel.value = keep;
  }
  /* مسار التنقل في رؤوس الصفحات الداخلية */
  $$(".page-head > .wrap").forEach(function (w) { var h = $("h1", w); w.insertAdjacentHTML("afterbegin", '<nav class="crumb" aria-label="موقعك في المنصة"><a href="index.html">الرئيسية</a><span aria-current="page">' + esc(h.textContent) + "</span></nav>"); });
  /* زر واضح في أعلى الصفحة ينقل إلى دليلها في الأسفل */
  var toGuide = '<button type="button" class="to-guide"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3v13M4.500 10.500 10 16l5.500-5.500"/></svg><span><b>دليل الاستخدام</b> في أسفل الصفحة: الخطوات ومتى يفيدك</span></button>';
  if ($("[data-guide]")) $$(".page-head > .wrap").forEach(function (w) { w.insertAdjacentHTML("beforeend", toGuide); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".to-guide")) return; var h = $$(".guide h2").filter(function (x) { return x.offsetParent; })[0]; if (!h) return; h.tabIndex = -1; h.focus({ preventScroll: true }); h.closest(".guide").scrollIntoView(); });
  window.AfaqUI = { toGuide: toGuide, tracks: tracks, guide: guide, subjectOptions: subjectOptions, hoursText: hoursText, countText: countText, options: options, art: art, mini: mini, card: card, $: $, $$: $$, esc: esc, link: link, toast: toast, copy: copy, print: printEl };

  $$("[data-scene]").forEach(function (e) { e.innerHTML = AfaqArt.scene(e.dataset.scene); });
  $$("[data-guide]").forEach(function (e) { e.innerHTML = guide(e.dataset.guide); });

  /* القائمة */
  var mb = $("#menuBtn"), nav = $("#nav");
  function closeMenu() { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); }
  mb.addEventListener("click", function () { var o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { closeMenu(); mb.focus(); } });
  document.addEventListener("click", function (e) { if (nav.classList.contains("open") && !e.target.closest(".site-head")) closeMenu(); });

  /* البحث الموحد */
  var PAGES = [["مصمم الأوامر", "توليد أمر تعليمي جاهز للنسخ", "studio.html#builder"], ["ميثاق الاستخدام المسؤول للذكاء الاصطناعي", "خصوصية مراجعة حقوق دقة", "studio.html#charter"], ["سياسة الخصوصية", "لا حسابات ولا تتبع ولا إرسال بيانات", "trust.html#privacy"]];
  var index = [].concat(
    D.toolList.map(function (t) { return { k: "أداة", t: t.title, b: t.brief, x: t.skill, h: "tools.html#" + t.id }; }),
    D.programs.map(function (p) { return { k: "برنامج مدرسي", t: p.title, b: p.goal, x: p.skill + " " + (p.sub || "") + p.brief, h: "programs.html#" + p.id }; }),
    D.external.map(function (p) { return { k: "برنامج خارجي", t: p.title, b: D.providers[p.group].name, x: p.skill + p.brief + D.providers[p.group].platform, h: "external.html#" + p.id }; }),
    D.library.map(function (p) { return { k: "مرجع", t: p.title, b: p.brief, x: p.org + p.skill + p.type + p.use, h: "library.html#" + p.id }; }),
    D.videos.map(function (p) { return { k: "فيديو", t: p.title, b: p.org, x: p.track + p.skill + p.brief, h: "videos.html#" + p.id }; }),
    D.prompts.map(function (p, i) { return { k: "أمر جاهز", t: p.title, b: p.output, x: p.kind + p.context, h: "studio.html#prompt-" + (i + 1) }; }),
    D.aiTools.map(function (p) { return { k: "أداة رقمية", t: p.name, b: p.use, x: p.access, h: "studio.html#platforms" }; }),
    D.subjects.map(function (s) { return { k: "مادة في الاستوديو", t: s.title, b: "أمثلة أوامر جاهزة وضابط خاص بالمادة", x: s.ideas.map(function (d) { return d[2]; }).join(" "), h: "studio.html#subjects" }; }),
    PAGES.map(function (p) { return { k: "صفحة", t: p[0], b: p[1], x: "", h: p[2] }; }));
  var dlg = document.createElement("dialog"); dlg.className = "search"; dlg.setAttribute("aria-label", "البحث في المنصة");
  dlg.innerHTML = '<div class="search-top"><div class="field"><label for="q">ابحثي في المنصة</label><input type="search" id="q" autocomplete="off" placeholder="مثال: الفروق الفردية"></div><button class="btn quiet" type="button" id="closeSearch">إغلاق</button></div><div class="search-res"><p class="count" id="qCount" role="status"></p><ul id="qRes"></ul></div>';
  document.body.appendChild(dlg);
  function runSearch() {
    var q = $("#q").value.trim(), res = q ? index.filter(function (i) { return L.matches([i.t, i.b, i.x, i.k].join(" "), q); }) : [];
    if (q) { var inTitle = function (i) { return L.matches(i.t, q) ? 0 : 1; }; res = res.map(function (r, n) { return [inTitle(r), n, r]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (r) { return r[2]; }); }
    $("#qCount").textContent = !q ? "اكتبي كلمة للبحث في الأدوات والبرامج والمراجع والفيديوهات والأوامر." : res.length ? countText(res.length, "نتيجة واحدة", "نتيجتان", "نتائج", "نتيجة") : "لا نتائج لعبارة «" + q + "». جربي كلمة أقصر مثل: تقويم.";
    $("#qRes").innerHTML = res.map(function (r) { return '<li><a href="' + esc(r.h) + '"><strong>' + esc(r.t) + '</strong><span class="small muted">' + esc(r.k) + ": " + esc(r.b) + "</span></a></li>"; }).join("");
  }
  $("#openSearch").addEventListener("click", function () { dlg.showModal(); runSearch(); $("#q").focus(); $("#q").select(); });
  $("#closeSearch").addEventListener("click", function () { dlg.close(); });
  $("#q").addEventListener("input", runSearch);
  dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("#qRes a")) dlg.close(); });

  function jumpToHash() { var id = decodeURIComponent(location.hash.slice(1)), el = id && document.getElementById(id); if (el) { if (el.tagName === "DETAILS") el.open = true; el.scrollIntoView(); } }
  function options(sel, items) { sel.innerHTML += items.filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (x) { return "<option>" + esc(x) + "</option>"; }).join(""); }
  function segmented(box, fn) { box.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; $$("button", box).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); fn(b.dataset.v); }); }

  var pages = {
    programs: function () {
      var nD = D.programs.filter(function (p) { return p.status === "done"; }).length;
      $("#pSummary").textContent = countText(nD, "برنامج واحد منفذ", "برنامجان منفذان", "برامج منفذة", "برنامجًا منفذًا") + " عن بعد عبر Zoom، و" + countText(D.programs.length - nD, "برنامج واحد قادم", "برنامجان قادمان", "برامج قادمة", "برنامجًا قادمًا") + ".";
      function draw(f) {
        $("#path").innerHTML = D.programs.map(function (p, i) {
          if (f !== "all" && p.status !== f) return "";
          var tool = p.tool === "studio" ? { h: "studio.html", t: "استوديو الذكاء الاصطناعي" } : p.tool ? { h: "tools.html#" + p.tool, t: D.toolList.filter(function (t) { return t.id === p.tool; })[0].title } : null;
          var first = f === "all" && p.status === "soon" && (i === 0 || D.programs[i - 1].status === "done");
          return '<li id="' + p.id + '" class="' + p.status + (first ? " first-soon" : "") + '">' + '<div class="win"><span aria-hidden="true"><i></i><i></i><i></i></span>' + AfaqArt.scene(p.id) + '</div><div class="what"><p class="state">' + (p.status === "done" ? "تم التنفيذ عن بعد عبر Zoom" : "قريبًا") + "</p><h3>" + esc(p.title) + "</h3>" + (p.sub ? '<p class="sub">' + esc(p.sub) + "</p>" : "") + "<p>" + esc(p.brief) + '</p></div><dl><dt>الهدف</dt><dd>' + esc(p.goal) + "</dd>" + (p.resource ? "<dt>مورد مساند</dt><dd>" + link(p.resource.url, p.resource.title) + '<span class="hint">' + esc(p.resource.org) + "</span></dd>" : "") + (tool ? "<dt>أداة للتطبيق</dt><dd>" + link(tool.h, tool.t) + "</dd>" : "") + "</dl></li>";
        }).join("");
      }
      draw("all"); segmented($("#pFilter"), draw);
    },
    external: function () {
      var tabs = $$("#needTabs button"), panel = $("#needPanel");
      function show(i, focus) {
        var n = D.needs[i];
        tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
        if (focus) tabs[i].focus();
        panel.setAttribute("aria-labelledby", tabs[i].id);
        panel.innerHTML = "<h3>" + esc(n.ask) + '</h3><ol><li><small>جرّبي</small>' + link(n.tool.href, n.tool.title) + "</li><li><small>اقرئي أو شاهدي</small>" + link(n.ref.href, n.ref.title) + "</li><li><small>تعلّمي</small>" + link(n.learn.href, n.learn.title) + "</li></ol>";
      }
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { show(i); });
        t.addEventListener("keydown", function (e) { var d = { ArrowDown: 1, ArrowLeft: 1, ArrowUp: -1, ArrowRight: -1 }[e.key]; var j = d ? (i + d + 6) % 6 : e.key === "Home" ? 0 : e.key === "End" ? 5 : -1; if (j >= 0) { e.preventDefault(); show(j, true); } });
      });
      show(0);
      options($("#xSkill"), D.external.map(function (x) { return x.skill; }));
      function draw() {
        var q = $("#xq").value, sk = $("#xSkill").value;
        var list = D.external.filter(function (x) { return (!sk || x.skill === sk) && L.matches([x.title, x.brief, x.skill, D.providers[x.group].name, D.providers[x.group].platform].join(" "), q); });
        $("#xCount").textContent = list.length ? countText(list.length, "برنامج واحد", "برنامجان", "برامج", "برنامجًا") + "، " + hoursText(list.reduce(function (a, x) { return a + x.hours; }, 0)) + " تدريبية متاحة." : "لا برامج بهذه التصفية. امسحي كلمة البحث أو اختاري كل المجالات.";
        $("#xList").innerHTML = tracks(list, "h3");
      }
      $("#xq").addEventListener("input", draw); $("#xSkill").addEventListener("change", draw); draw();
    },
    library: function () {
      options($("#lSkill"), D.library.map(function (x) { return x.skill; })); options($("#lOrg"), D.library.map(function (x) { return x.org; }));
      var order = D.library.map(function (x) { return x.skill; }).filter(function (x, i, a) { return a.indexOf(x) === i; }), current = null;
      var books = order.reduce(function (a, k) { return a.concat(D.library.filter(function (x) { return x.skill === k; })); }, []);
      function open(id, scroll) {
        var x = D.library.filter(function (b) { return b.id === id; })[0]; if (!x) return; current = id;
        $("#openBook").className = "ref";
        $("#openBook").innerHTML = '<div class="pg"><p class="cat">' + esc(x.skill) + "، " + esc(x.type) + "</p><h3>" + esc(x.title) + '</h3><p class="org">' + esc(x.org) + (x.year ? "، " + esc(x.year) : "") + '</p></div><div class="pg"><p>' + esc(x.brief) + '</p><p class="use"><b>يفيدك في:</b> ' + esc(x.use) + "</p>" + link(x.url, "فتح المرجع", "btn") + '<p class="hint">آخر مراجعة للرابط: ' + dateAr(x.checked) + "</p></div>";
        $$("#lList button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.id === id); });
        if (scroll) { var r = $("#openBook").getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight) $("#openBook").scrollIntoView(); }
      }
      function draw() {
        var q = $("#lq").value, s = $("#lSkill").value, o = $("#lOrg").value;
        var list = books.filter(function (x) { return (!s || x.skill === s) && (!o || x.org === o) && L.matches([x.title, x.brief, x.org, x.skill, x.type].join(" "), q); });
        $("#lCount").textContent = list.length ? countText(list.length, "مرجع واحد", "مرجعان", "مراجع", "مرجعًا") + ". اختاري مرجعًا لعرض تفاصيله." : "لا مراجع بهذه التصفية. وسّعي الاختيار أو امسحي كلمة البحث.";
        $("#lList").innerHTML = list.map(function (x, i) { return '<li id="' + x.id + '"><button type="button" data-id="' + x.id + '" aria-pressed="false"><span>' + esc(x.title) + "</span><small>" + esc(x.skill) + "، " + esc(x.org) + "</small></button></li>"; }).join("");
        $("#openBook").hidden = !list.length; if (list.length) open(list.some(function (x) { return x.id === current; }) ? current : list[0].id);
      }
      $("#lList").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) open(b.dataset.id, true); });
      ["lq", "lSkill", "lOrg"].forEach(function (i) { $("#" + i).addEventListener("input", draw); }); draw();
      function fromHash() { var id = location.hash.slice(1); if (/^l\d+$/.test(id)) { $("#lq").value = $("#lSkill").value = $("#lOrg").value = ""; draw(); open(id); $("#openBook").scrollIntoView(); return true; } }
      window.addEventListener("hashchange", fromHash); fromHash();
    },
    videos: function () {
      var track = "", box = $("#vTrack");
      box.innerHTML = '<button type="button" data-v="" aria-pressed="true">الكل</button>' + D.videoTracks.map(function (t) { return '<button type="button" data-v="' + t + '" aria-pressed="false">' + t + "</button>"; }).join("");
      function face(v) { return '<button class="play" type="button" data-id="' + v.id + '" aria-label="تشغيل: ' + esc(v.title) + '"><img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="cue"><svg viewBox="0 0 12 14" aria-hidden="true"><path d="M0 0l12 7-12 7z"/></svg><span class="ltr">' + v.time + "</span></span></button>"; }
      function watch(root) { $$("img", root).forEach(function (i) { i.addEventListener("error", function () { i.remove(); }); i.addEventListener("load", function () { if (i.naturalWidth < 200) i.remove(); else i.parentNode.classList.add("has-img"); }); }); }
      function draw() {
        var q = $("#vq").value, list = D.videos.filter(function (v) { return (!track || v.track === track) && L.matches([v.title, v.org, v.track, v.skill, v.brief].join(" "), q); });
        $("#vCount").textContent = list.length ? countText(list.length, "فيديو واحد", "فيديوهان", "فيديوهات", "فيديو") : "لا فيديوهات بهذه التصفية. اختاري «الكل» أو امسحي كلمة البحث.";
        $("#vList").innerHTML = D.videoTracks.map(function (t) {
          var it = list.filter(function (v) { return v.track === t; }); if (!it.length) return "";
          return '<section class="hall"><h2>' + esc(t) + '</h2><ul style="--n:' + Math.max(1, it.length - 1) + '">' + it.map(function (v, i) { return '<li class="video' + (i ? "" : " lead-v") + '" id="' + v.id + '"><div class="frame">' + face(v) + '</div><div class="vtext"><h3>' + esc(v.title) + '</h3><p class="brief">' + esc(v.brief) + '</p><p class="org">' + esc(v.org) + (v.lang ? "، " + esc(v.lang) : "") + "</p>" + link("https://www.youtube.com/watch?v=" + v.id, "مشاهدة في يوتيوب") + "</div></li>"; }).join("") + "</ul></section>";
        }).join(""); watch($("#vList"));
      }
      segmented(box, function (v) { track = v; draw(); }); $("#vq").addEventListener("input", draw);
      $("#vList").addEventListener("click", function (e) {
        var b = e.target.closest(".play"); if (!b) return;
        $$("#vList iframe").forEach(function (f) { var li = f.closest(".video"), v = D.videos.filter(function (x) { return x.id === li.id; })[0], fr = f.parentNode; fr.innerHTML = face(v); watch(fr); });
        var li = b.closest(".video"); $$(".lead-v", li.parentNode).forEach(function (x) { x.classList.remove("lead-v"); }); li.classList.add("lead-v");
        var f = document.createElement("iframe");
        f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.id + "?autoplay=1&rel=0"; f.title = b.getAttribute("aria-label").replace("تشغيل: ", ""); f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
        b.replaceWith(f); f.focus({ preventScroll: true }); var r = li.getBoundingClientRect(); if (r.top < 80 || r.top > innerHeight * .6) li.scrollIntoView();
      });
      $("#vChannels").innerHTML = D.channels.map(function (c) { return "<li>" + link(c.url, c.title) + "</li>"; }).join(""); draw();
    },
    studio: function () {
["account", "support"].forEach(function (g) { $("#ai-" + g).innerHTML = D.aiTools.filter(function (t) { return t.group === g; }).map(function (t) { return "<li><h4 class=\"ltr\">" + link(t.url, t.name) + "</h4><p>" + esc(t.use) + '</p><p class="hint">' + esc(t.access) + "</p></li>"; }).join(""); });
      var f = $("#bForm"), out = $("#bOut");
      $("#bTask").innerHTML = D.prompts.map(function (p, i) { return '<option value="' + i + '">' + esc(p.title) + "</option>"; }).join("");
      var bs = $("#bSubject"), bg = $("#bGrade");
      function setSubject(title, grade) { if (grade != null) bg.selectedIndex = grade; subjectOptions(bs, bg.selectedIndex, true); bs.value = title; if (bs.selectedIndex < 0) bs.selectedIndex = 0; }
      function pick(id, silent) {
        var s = D.subjects.filter(function (x) { return x.id === id; })[0]; $$("#subj button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.id === id); });
        $("#ideas").innerHTML = '<div class="i-note"><h3>' + esc(s.title) + "</h3><p><b>ضابط المادة:</b> " + esc(s.note) + '</p><p class="hint">الأمثلة للتوضيح. اختاري ما يوافق كتابك المدرسي.</p></div><ul>' + s.ideas.map(function (d, i) { return '<li><p class="cat">' + esc(d[0]) + "، الصف " + GRN[d[1] - 1] + "</p><h4>" + esc(d[2]) + "</h4><p>" + esc(d[3]) + '</p><button class="btn quiet sm" type="button" data-idea="' + i + '">اكتبي لي هذا الأمر</button></li>'; }).join("") + "</ul>";
        if (!silent) setSubject(s.title, s.upper && bg.selectedIndex < 3 ? 3 : null);
      }
      var GRN = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس"];
      $("#subj").innerHTML = [["لكل الصفوف", false], ["للصفوف العليا: الرابع والخامس والسادس", true]].map(function (g) { return '<div class="' + (g[1] ? "up" : "") + '"><h3>' + g[0] + '</h3><ul>' + D.subjects.filter(function (s) { return !!s.upper === g[1]; }).map(function (s) { return '<li><button type="button" data-id="' + s.id + '">' + AfaqArt.subject(s.id) + "<span>" + esc(s.title) + "</span></button></li>"; }).join("") + "</ul></div>"; }).join("");
      $("#subj").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) pick(b.dataset.id); });
      $("#ideas").addEventListener("click", function (e) {
        var b = e.target.closest("[data-idea]"); if (!b) return; var s = D.subjects.filter(function (x) { return x.id === $("#subj [aria-pressed=true]").dataset.id; })[0], d = s.ideas[b.dataset.idea];
        f.reset(); $("#bTask").value = D.prompts.map(function (p) { return p.title; }).indexOf(d[0]); setSubject(s.title, d[1] - 1); $("#bTopic").value = d[2]; $("#bOutcome").value = d[3]; f.requestSubmit(); $("#builder").scrollIntoView();
      });
      setSubject("", null); pick(D.subjects[0].id, true);
      bg.addEventListener("change", function () { subjectOptions(bs, bg.selectedIndex, true); });
      function vals() { return { subject: $("#bSubject").value.trim(), grade: $("#bGrade").value, topic: $("#bTopic").value.trim(), outcome: $("#bOutcome").value.trim(), needs: $("#bNeeds").value.trim(), level: $("#bLevel").value, format: $("#bFormat").value }; }
      function setErr(id, msg) { var i = $("#" + id), e = $("#" + id + "Err"); i.setAttribute("aria-invalid", !!msg); e.textContent = msg || ""; return !!msg; }
      f.addEventListener("submit", function (e) {
        e.preventDefault(); var v = vals(), p = D.prompts[$("#bTask").value], needsReq = p.inputs.indexOf("[المتطلبات]") >= 0;
        var bad = [setErr("bSubject", v.subject ? "" : "اختاري المادة."), setErr("bTopic", v.topic ? "" : "اكتبي موضوع الدرس."), setErr("bOutcome", v.outcome || p.inputs.indexOf("[الناتج]") < 0 ? "" : "اكتبي ناتج التعلم الذي تريدين تحقيقه."), setErr("bNeeds", v.needs || !needsReq ? "" : "هذه المهمة تحتاج تفاصيل: " + p.inputs.match(/([^.]*?):?\s*\[المتطلبات\]/)[1].trim() + ".")];
        if (bad.indexOf(true) >= 0) { $("[aria-invalid=true]", f).focus(); return; }
        out.value = D.composePrompt(p, v); $("#bCopy").disabled = false; toast("الأمر جاهز للمراجعة والنسخ"); if (innerWidth < 980) $("#bResult").scrollIntoView();
      });
      f.addEventListener("reset", function () { setTimeout(function () { if (!bs.value) subjectOptions(bs, bg.selectedIndex, true); }); out.value = ""; $("#bCopy").disabled = true; ["bSubject", "bTopic", "bOutcome", "bNeeds"].forEach(function (i) { setErr(i, ""); }); });
      $("#bSample").addEventListener("click", function () { f.reset(); $("#bTask").value = 2; $("#bLevel").selectedIndex = 1; setSubject("العلوم", 3); $("#bTopic").value = "حالات المادة"; $("#bOutcome").value = "تقارن الطالبة بين حالات المادة الثلاث من حيث الشكل والحجم"; $("#bNeeds").value = "استخدام خامات متوفرة في الصف، والعمل في مجموعات ثلاثية"; f.requestSubmit(); });
      $("#bCopy").addEventListener("click", function () { copy(out.value); });
      options($("#kKind"), D.prompts.map(function (p) { return p.kind; }));
      var qs = new URLSearchParams(location.search);
      if (D.prompts[qs.get("t")]) $("#bTask").value = qs.get("t"); if (qs.get("s")) { setSubject(qs.get("s"), /^[0-5]$/.test(qs.get("g") || "") ? +qs.get("g") : null); D.subjects.forEach(function (s) { if (s.title === bs.value) pick(s.id, true); }); }
      var FT = [["الدور", "role"], ["السياق", "context"], ["المدخلات", "inputs"], ["القيود", "limits"], ["المخرج", "output"], ["معايير المراجعة", "review"]];
      function draw() {
        var k = $("#kKind").value, kq = $("#kq").value, n = 0;
        $("#pList").innerHTML = D.prompts.map(function (p, i) { if ((k && p.kind !== k) || !L.matches([p.title, p.kind, p.context, p.output].join(" "), kq)) return ""; n++; return '<details class="prompt kd' + ["تخطيط", "تدريس", "تقويم", "دعم", "تصميم", "مهني"].indexOf(p.kind) + '" id="prompt-' + (i + 1) + '"><summary>' + esc(p.title) + "<small>" + esc(p.kind) + '</small></summary><div class="body"><dl>' + FT.map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + esc(p[x[1]]) + "</dd>"; }).join("") + '</dl><div class="btn-row"><button class="btn sm" type="button" data-copy="' + i + '">نسخ الأمر</button><button class="btn quiet sm" type="button" data-fill="' + i + '">تعبئته في المصمم</button></div></div></details>'; }).join("");
        $("#kCount").textContent = !n ? "لا أوامر بهذه التصفية. امسحي كلمة البحث أو اختاري كل الأغراض." : countText(n, "أمر واحد", "أمران", "أوامر", "أمرًا");
      }
      $("#kKind").addEventListener("change", draw); $("#kq").addEventListener("input", draw);
      $("#pList").addEventListener("click", function (e) { var c = e.target.closest("[data-copy]"), g = e.target.closest("[data-fill]"); if (c) copy(D.composePrompt(D.prompts[c.dataset.copy])); if (g) { $("#bTask").value = g.dataset.fill; $("#builder").scrollIntoView(); $("#bSubject").focus({ preventScroll: true }); } });
      draw();
    }
  };
  var pg = pages[document.body.dataset.page]; if (pg) pg();
  window.addEventListener("hashchange", function () { if (document.body.dataset.page !== "tools") jumpToHash(); });
  if (document.body.dataset.page !== "tools") { jumpToHash(); if (document.fonts && location.hash) document.fonts.ready.then(jumpToHash); }
})();
