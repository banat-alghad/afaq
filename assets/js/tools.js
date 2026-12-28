/* الأدوات المهنية الثماني. كل أداة: حقول، ومثال افتراضي، وتحقق، ومخرج قابل للتعديل. لا تخزين دائم. */
(function () {
  "use strict";
  var U = window.AfaqUI, L = window.AfaqLogic, D = window.AFAQ, $ = U.$, $$ = U.$$, esc = U.esc;
  var root = $("#toolRoot"), GRADES = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس"].map(function (g) { return g + " الابتدائي"; });

  function field(f) {
    var id = "f-" + f.id, d = (f.hint ? id + "-h " : "") + id + "-e", at = ' id="' + id + '" name="' + f.id + '" aria-describedby="' + d + '"';
    var c = f.options ? "<select" + at + ">" + f.options.map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + "</select>"
      : f.area ? "<textarea" + at + (f.rows ? ' rows="' + f.rows + '"' : "") + "></textarea>"
      : '<input type="text"' + at + (f.num ? ' inputmode="decimal"' : "") + (f.list ? ' list="' + f.list + '"' : "") + (f.value ? ' value="' + esc(f.value) + '"' : "") + ">";
    return '<div class="field"><label for="' + id + '">' + esc(f.label) + (f.optional ? ' <span class="muted" style="font-weight:400">(اختياري)</span>' : "") + "</label>" + (f.hint ? '<span class="hint" id="' + id + '-h">' + esc(f.hint) + "</span>" : "") + c + '<span class="err" id="' + id + '-e"></span></div>';
  }
  function pair(a, b) { return '<div class="grid2">' + field(a) + field(b) + "</div>"; }
  function val(id) { return $("#f-" + id).value.trim(); }
  function put(o) { Object.keys(o).forEach(function (k) { $("#f-" + k).value = o[k]; }); }
  function clearErr() { $$(".err", root).forEach(function (e) { e.textContent = ""; }); $$("[aria-invalid]", root).forEach(function (e) { e.removeAttribute("aria-invalid"); }); }
  function fail(errs) {
    clearErr();
    errs.forEach(function (e) { var i = $("#f-" + e.field), m = $("#f-" + e.field + "-e"); if (i) i.setAttribute("aria-invalid", "true"); if (m) m.textContent = (m.textContent ? m.textContent + " " : "") + e.msg; });
    var f = $("#f-" + errs[0].field); if (f) f.focus(); return null;
  }
  function need(list) { var e = list.filter(function (x) { return !val(x[0]); }).map(function (x) { return { field: x[0], msg: x[1] }; }); return e.length ? (fail(e), false) : true; }
  function posInt(id, max, msg) { var n = L.toNumber(val(id)); if (!(n > 0) || n % 1 || n > max) { fail([{ field: id, msg: msg }]); return 0; } return n; }
  var SUBJECTS = '<datalist id="subjects">' + D.subjects.map(function (x) { return '<option value="' + x.title + '">'; }).join("") + "</datalist>";
  function clean(s) { return String(s).replace(/[.\s]+$/, ""); }
  function lines(s) { return s.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  /* جدول البيانات أعلى المخرج: المادة والصف، ثم ما تضيفه الأداة */
  /* صف نموذج: خانة ملونة على اليمين ومحتواها بجانبها، كما في نماذج المدرسة */
  function form(rows) { return '<table class="info"><tbody>' + rows.map(function (x) { return "<tr><th>" + x[0] + "</th><td>" + x[1] + "</td></tr>"; }).join("") + "</tbody></table>"; }
  function band(n, title) { return "<tr><th class=\"band\" colspan=\"" + n + "\">" + title + "</th></tr>"; }
  function list(a) { return "<ul>" + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }
  function info(rows) {
    var a = val("subject"), b = val("grade"), one = function (k, v) { return "<tr><th>" + k + '</th><td colspan="3">' + v + "</td></tr>"; };
    var top = a && b ? "<tr><th>المادة</th><td>" + esc(a) + "</td><th>الصف</th><td>" + esc(b) + "</td></tr>" : a ? one("المادة", esc(a)) : b ? one("الصف", esc(b)) : "";
    return '<table class="info"><tbody>' + top + (rows || []).map(function (x) { return one(x[0], esc(x[1])); }).join("") + "</tbody></table>";
  }
  /* الاسمان أسفل كل مخرج: المعلمة يمينًا والمديرة يسارًا. يبقيان عند الانتقال بين الأدوات، ويزولان بإغلاق الصفحة */
  var NAMES = { teacher: "", principal: "" }, WHO = [["teacher", "المعلمة"], ["principal", "مديرة المدرسة"]];
  function signForm() { return '<fieldset class="signers"><legend>الاسمان أسفل الصفحة</legend>' + pair({ id: "teacher", label: "اسم المعلمة", optional: true }, { id: "principal", label: "اسم مديرة المدرسة", optional: true }) + "</fieldset>"; }
  function sign() { return '<div class="sign">' + WHO.map(function (w) { return '<div class="sign-by"><p>' + w[1] + '</p><p class="sign-nm" data-nm="' + w[0] + '">' + esc(NAMES[w[0]]) + "</p></div>"; }).join("") + "</div>"; }
  var BLANK = '<div class="fill"></div>', SUBJ = { id: "subject", label: "المادة", list: "subjects" }, GR = { id: "grade", label: "الصف", options: GRADES };

  /* محرر الصفوف المشترك */
  function rowsEditor(box, tpl, onChange, min) {
    box.addEventListener("input", onChange); box.addEventListener("change", onChange);
    box.addEventListener("click", function (e) { var b = e.target.closest(".x"); if (!b) return; if (box.children.length <= min) { U.toast("لا يمكن حذف هذا الصف. الحد الأدنى " + min + "."); return; } var it = b.closest(".row-item"), n = it.nextElementSibling || it.previousElementSibling; it.remove(); onChange(); if (n) $("input", n).focus(); });
    return { add: function (d) { box.insertAdjacentHTML("beforeend", '<div class="row-item">' + tpl(d || {}) + "</div>"); onChange(); }, fill: function (a) { box.innerHTML = ""; a.forEach(this.add, this); onChange(); }, items: function () { return $$(".row-item", box); } };
  }
  function inp(cls, label, v, num) { return "<label>" + label + '<input type="text" class="' + cls + '" value="' + esc(v == null ? "" : v) + '"' + (num ? ' inputmode="numeric"' : "") + "></label>"; }
  var DEL = '<button type="button" class="x" aria-label="حذف الصف">×</button>';

  var T = {};

  T.objective = {
    form: function () { return field({ id: "stage", label: "المرحلة", options: ["الابتدائية: الصفوف الأولية (1–3)", "الابتدائية: الصفوف العليا (4–6)"] }) + pair(SUBJ, GR) + field({ id: "skill", label: "المهارة", optional: true, hint: "مثل: المقارنة بين الكسور." }) + pair({ id: "level", label: "مستوى التفكير", options: Object.keys(L.VERBS) }, { id: "verb", label: "الفعل السلوكي", list: "verbs", hint: "اختاري من البنك أو اكتبي فعلًا." }) + '<datalist id="verbs"></datalist><div class="seg" id="verbBank" role="group" aria-label="بنك الأفعال" style="margin-bottom:18px"></div>' + field({ id: "topic", label: "المحتوى", hint: "ما يأتي بعد الفعل، مثل: الكسور المتكافئة." }) + field({ id: "condition", label: "شرط الأداء", optional: true, hint: "مثل: باستخدام شرائح الكسور." }) + field({ id: "criterion", label: "معيار النجاح", optional: true, hint: "مثل: بنسبة صواب لا تقل عن 80%." }); },
    init: function () {
      function bank() { var v = L.VERBS[$("#f-level").value]; $("#verbs").innerHTML = v.map(function (x) { return '<option value="' + x + '">'; }).join(""); $("#verbBank").innerHTML = v.map(function (x) { return '<button type="button">' + x + "</button>"; }).join(""); }
      $("#f-level").addEventListener("change", bank); $("#verbBank").addEventListener("click", function (e) { if (e.target.tagName === "BUTTON") { $("#f-verb").value = e.target.textContent; } }); 
      function grades() { var up = $("#f-stage").selectedIndex; $("#f-grade").innerHTML = GRADES.slice(up * 3, up * 3 + 3).map(function (g) { return "<option>" + g + "</option>"; }).join(""); }
      $("#f-stage").addEventListener("change", grades); grades(); bank(); this.bank = bank; this.grades = grades;
    },
    sample: function () { $("#f-stage").selectedIndex = 1; this.grades(); put({ subject: "الرياضيات", grade: GRADES[3], skill: "المقارنة بين الكسور", level: "التحليل", verb: "تقارن بين", topic: "كسرين لهما مقامات مختلفة", condition: "باستخدام شرائح الكسور", criterion: "في 4 مسائل من 5 على الأقل" }); this.bank(); },
    after: function () { this.grades(); this.bank(); },
    run: function () {
      var r = L.buildObjective({ verb: val("verb"), level: val("level"), topic: val("topic"), condition: val("condition"), criterion: val("criterion") }); if (!r.ok) return fail(r.errors);
      var more = L.VERBS[val("level")].filter(function (v) { return v !== val("verb"); }).slice(0, 3).map(function (v) { return L.buildObjective({ verb: v, level: val("level"), topic: val("topic"), condition: val("condition"), criterion: val("criterion") }).text; });
      return { warn: r.warnings, good: "الهدف مكتمل: سلوك ومحتوى وشرط ومعيار.", html: "<h4>الهدف التعليمي</h4>" + info() + '<table class="info"><tbody><tr><th>الهدف</th><td class="big-obj">' + esc(r.text) + "</td></tr><tr><th>مستوى التفكير</th><td>" + esc(val("level")) + "</td></tr><tr><th>السلوك الملاحظ</th><td>" + esc(val("verb")) + "</td></tr><tr><th>شرط الأداء</th><td>" + esc(val("condition") || "غير محدد") + "</td></tr><tr><th>معيار النجاح</th><td>" + esc(val("criterion") || "غير محدد") + "</td></tr>" + (val("skill") ? "<tr><th>المهارة</th><td>" + esc(val("skill")) + "</td></tr>" : "") + "</tbody></table>" + form([["صيغ أخرى في مستوى " + esc(val("level")), list(more.map(esc)) + "<p class=\"muted\">اختاري الصيغة التي يناسب فعلها المحتوى، واحذفي الباقي.</p>"]]) + "" };
    }
  };

  var STAGES = [["التهيئة", "سؤال أو موقف يستدعي الخبرة السابقة", 5], ["التقديم", "شرح المفهوم مع مثال محلول", 12], ["التطبيق", "ممارسة موجهة ثم مهمة فردية", 15], ["التقويم", "أسئلة تحقق وتغذية راجعة", 8], ["الإغلاق", "تلخيص الطالبات وبطاقة خروج", 5]];
  T.planner = {
    wide: true,
    form: function () { return pair(SUBJ, GR) + pair({ id: "topic", label: "موضوع الدرس" }, { id: "duration", label: "مدة الحصة بالدقائق", num: true, value: "45" }) + field({ id: "goal", label: "هدف الحصة", area: true }) + '<fieldset><legend>المراحل والأنشطة</legend><div id="rows"></div><div class="sumline"><span id="sum" role="status"></span></div><div class="btn-row"><button type="button" class="btn quiet sm" id="addRow">إضافة مرحلة</button><button type="button" class="btn quiet sm" id="fit">موازنة الزمن مع المدة</button></div><span class="err" id="f-rows-e"></span></fieldset>'; },
    data: function () { return this.r.items().map(function (x) { return { s: $(".st", x).value.trim(), a: $(".ac", x).value.trim(), m: L.toNumber($(".mi", x).value) }; }); },
    init: function () {
      var me = this;
      function upd() { if (!me.r) return; var dur = L.toNumber($("#f-duration").value), p = L.planStatus(dur, me.data().map(function (d) { return d.m; })); $("#sum").innerHTML = !(dur > 0) ? "حددي مدة الحصة." : "المجموع " + p.sum + " من " + dur + " دقيقة. " + (p.ok ? "الزمن مضبوط." : p.diff > 0 ? '<span class="err" style="display:inline">تجاوز بمقدار ' + p.diff + " دقيقة.</span>" : '<span class="err" style="display:inline">يتبقى ' + -p.diff + " دقيقة دون توزيع.</span>"); }
      this.r = rowsEditor($("#rows"), function (d) { return '<div class="row-grid plan">' + inp("st", "المرحلة", d.s) + inp("ac", "النشاط", d.a) + inp("mi", "الدقائق", d.m, true) + DEL + "</div>"; }, upd, 1);
      this.reset(); $("#f-duration").addEventListener("input", upd);
      $("#addRow").addEventListener("click", function () { me.r.add({ m: 5 }); $("input", me.r.items().pop()).focus(); });
      $("#fit").addEventListener("click", function () { var d = posInt("duration", 300, "اكتبي مدة صحيحة بين 1 و300 دقيقة."); if (!d) return; if (d < me.r.items().length) { fail([{ field: "duration", msg: "المدة أقل من عدد المراحل." }]); return; } var m = L.distribute(d, me.data().map(function (x) { return x.m; })); me.r.items().forEach(function (x, i) { $(".mi", x).value = m[i]; }); clearErr(); upd(); });
    },
    reset: function () { this.r.fill(STAGES.map(function (s) { return { s: s[0], a: s[1], m: s[2] }; })); },
    sample: function () { put({ subject: "العلوم", grade: GRADES[2], topic: "دورة الماء", duration: "45", goal: "أن ترتب الطالبة مراحل دورة الماء، باستخدام بطاقات مصورة، دون خطأ." }); this.reset(); },
    run: function () {
      var d = posInt("duration", 300, "اكتبي مدة صحيحة بين 1 و300 دقيقة."); if (!d || !need([["topic", "اكتبي موضوع الدرس."], ["goal", "اكتبي هدف الحصة."]])) return null;
      var rows = this.data(), bad = rows.some(function (r) { return !r.s || !(r.m > 0) || r.m % 1; }), p = L.planStatus(d, rows.map(function (r) { return r.m; }));
      if (bad || !p.ok) { clearErr(); $("#f-rows-e").textContent = bad ? "كل مرحلة تحتاج اسمًا وعددًا صحيحًا من الدقائق أكبر من صفر." : "مجموع الدقائق " + p.sum + " ولا يساوي مدة الحصة " + d + ". عدّلي الأزمنة أو اضغطي «موازنة الزمن مع المدة»."; $("#fit").focus(); return null; }
      var t = 0;
      return { good: "المجموع يساوي مدة الحصة: " + d + " دقيقة.", html: "<h4>خطة الحصة: " + esc(val("topic")) + "</h4>" + info([["الهدف", val("goal")]]) + "<table><thead>" + band(4, "سير الحصة") + "<tr><th style=\"width:18%\">المرحلة</th><th>النشاط</th><th style=\"width:13%\">الدقائق</th><th style=\"width:16%\">من – إلى</th></tr></thead><tbody>" + rows.map(function (r) { var a = t; t += r.m; return "<tr><th>" + esc(r.s) + "</th><td>" + esc(r.a) + "</td><td class=\"n\">" + r.m + "</td><td class=\"n\">" + a + " – " + t + "</td></tr>"; }).join("") + "</tbody><tfoot><tr><th colspan=\"2\">المجموع</th><th class=\"n\">" + d + "</th><th></th></tr></tfoot></table>" + form([["ملاحظات بعد التنفيذ", "<div class=\"room\"></div>"]]) };
    }
  };

  var SUP = {
    "مثال محلول وخطوات مجزأة": ["تعمل الطالبة على الهدف نفسه بخطوات مجزأة، ومثال محلول أمامها تعود إليه.", "نمذجة قصيرة، ثم تقليل المساعدة تدريجيًا."],
    "منظم بصري وكلمات مساعدة": ["تنجز الطالبة الهدف نفسه مستعينة بمنظم بصري وقائمة كلمات مساعدة.", "ملء جزء من المنظم معها، ثم تركها تكمله."],
    "محسوسات وتجريب": ["تصل الطالبة إلى الهدف نفسه باستخدام أدوات محسوسة، ثم تعبر عنه كتابة أو رسمًا.", "سؤالها عما تراه قبل الانتقال إلى الرمز أو الكتابة."],
    "عمل ثنائي مع زميلة": ["تنفذ الطالبة المهمة مع زميلة بأدوار متبادلة: واحدة تشرح والأخرى تنفذ.", "الاستماع إلى شرح كل منهما، والتأكد من تبادل الأدوار."]
  }, ENR = {
    "موقف جديد مع تبرير": ["تطبق الطالبة المهارة نفسها في موقف جديد، وتشرح سبب اختيارها.", "سؤال مفتوح يعمق التفكير."],
    "ابتكار مسألة أو نص": ["تؤلف الطالبة مسألة أو نصًا يستخدم المهارة نفسها، وتعد له إجابة.", "سؤالها: ما الذي يجعل مثالك صعبًا أو سهلًا؟"],
    "مقارنة طريقتين": ["تحل الطالبة بطريقتين مختلفتين، وتبين متى تكون كل منهما أفضل.", "طلب دليل على حكمها."],
    "تعليم زميلة": ["تعد الطالبة شرحًا قصيرًا بمثال من عندها وتقدمه لزميلة.", "التأكد من صحة الشرح قبل تقديمه."]
  };
  T.differentiation = {
    form: function () { return pair(SUBJ, GR) + field({ id: "goal", label: "المهارة المستهدفة والهدف المشترك", area: true, hint: "هدف واحد لجميع الطالبات." }) + field({ id: "criterion", label: "معيار النجاح المشترك" }) + field({ id: "res", label: "الموارد المتاحة", hint: "افصلي بينها بفاصلة." }) + pair({ id: "supType", label: "شكل الدعم", options: Object.keys(SUP) }, { id: "enrType", label: "شكل الإثراء", options: Object.keys(ENR) }) + field({ id: "support", label: "مهمة الدعم", area: true, optional: true, hint: "إذا تركت مهمة فارغة وضعت الأداة مقترحًا قابلًا للتعديل." }) + field({ id: "core", label: "المهمة الأساسية", area: true, optional: true }) + field({ id: "enrich", label: "مهمة الإثراء", area: true, optional: true }); },
    sample: function () { put({ subject: "اللغة العربية", grade: GRADES[3], goal: "أن تستخرج الطالبة الفكرة الرئيسة من نص قصير", criterion: "تكتب الفكرة في جملة واحدة وتدعمها بدليلين من النص", res: "نص من الكتاب، بطاقات جمل، أقلام ملونة", support: "ترتب بطاقات الجمل إلى فكرة رئيسة وتفاصيل، ثم تكتب الفكرة مستعينة ببداية جملة.", core: "تقرأ النص وتكتب الفكرة الرئيسة ودليلين عليها.", enrich: "تقارن بين نصين في الموضوع نفسه وتبرر أيهما أوضح فكرة." }); },
    run: function () {
      if (!need([["goal", "اكتبي الهدف المشترك."], ["criterion", "اكتبي معيار النجاح."], ["res", "اكتبي موردًا واحدًا على الأقل."]])) return null;
      var c = clean(val("criterion")), res = esc(val("res")), g = clean(val("goal")), sp = SUP[val("supType")], en = ENR[val("enrType")];
      var S = [["دعم", val("support") || sp[0], "تحقق المعيار المشترك مع استخدام الدعم المتاح: " + c + ".", sp[1]],
        ["أساسي", val("core") || "تؤدي الطالبة المهمة المباشرة المرتبطة بالهدف مع زميلة، ثم بمفردها.", "تحقق المعيار المشترك باستقلال: " + c + ".", "سؤال تحقق في منتصف المهمة."],
        ["إثراء", val("enrich") || en[0], "تحقق المعيار المشترك وتبرر إجابتها في موقف جديد: " + c + ".", en[1]]];
      return { good: "المهام الثلاث تقود إلى هدف واحد.", html: "<h4>خطة التدريس المتمايز</h4>" + info([["الهدف المشترك", g + "."], ["الموارد", val("res")]]) + "<table class=\"cols\"><thead>" + band(4, "المهام الثلاث") + "<tr><th style=\"width:16%\">العنصر</th>" + S.map(function (s) { return "<th>مهمة " + s[0] + "</th>"; }).join("") + "</tr></thead><tbody>" + ["المهمة", "معيار النجاح", "دور المعلمة"].map(function (k, i) { return "<tr><th>" + k + "</th>" + S.map(function (s) { return "<td>" + esc(s[i + 1]) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>" + form([["مرونة المجموعات", "تختار الطالبة نقطة البداية أو توجهها المعلمة بحسب أداء اليوم، وتنتقل بين المهام خلال الحصة. المهام ليست تصنيفًا ثابتًا."]]) + "" };
    }
  };

  T.analyzer = {
    form: function () { return '<p class="notice" style="margin-bottom:18px">أدخلي الدرجات دون أسماء أو أرقام طالبات. لا تُحفظ الدرجات ولا تُرسل.</p>' + field({ id: "title", label: "عنوان الاختبار", optional: true }) + field({ id: "scores", label: "الدرجات", area: true, rows: 4, hint: "افصلي بينها بفاصلة أو مسافة أو سطر جديد. تُقبل الأرقام العربية والإنجليزية." }) + pair({ id: "total", label: "الدرجة الكلية", num: true }, { id: "threshold", label: "حد الإتقان %", num: true }); },
    sample: function () { put({ title: "اختبار قصير", scores: "18،15،20،12،16،19،14،20،17،11", total: "20", threshold: "80" }); },
    run: function () {
      var r = L.analyzeScores(val("scores"), val("total"), val("threshold")); if (!r.ok) return fail(r.errors);
      var mx = Math.max.apply(null, r.bins.map(function (b) { return b.count; })), W = 600, H = 230, bw = W / 6;
      var chart = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="توزيع الدرجات: ' + r.bins.map(function (b) { return b.label + "%: " + b.count; }).join("، ") + '" style="direction:ltr"><line x1="0" x2="' + W + '" y1="185" y2="185" stroke="#33272D" stroke-width="2"/>' + r.bins.map(function (b, i) { var h = b.count / mx * 145, x = i * bw + 14; return (b.count ? '<rect x="' + x + '" y="' + (184 - h) + '" width="' + (bw - 28) + '" height="' + h + '" fill="#C293B1"/>' : "") + '<text x="' + (x + bw / 2 - 14) + '" y="' + (176 - h) + '" text-anchor="middle" font-size="17" font-weight="600" fill="#33272D">' + b.count + '</text><text x="' + (x + bw / 2 - 14) + '" y="210" text-anchor="middle" font-size="15" fill="#62555B">' + (i ? b.label : "&lt; 50") + "</text>"; }).join("") + "</svg>";
      var low = r.bins[0].count, gap = round1((r.max - r.min) / r.total * 100), rec = [];
      function round1(n) { return L.round(n, 0); }
      rec.push(r.masteryRate >= 80 ? "بلغت معظم الطالبات حد الإتقان. انتقلي إلى المحتوى التالي، وقدمي دعمًا قصيرًا لمن هن دونه." : r.masteryRate >= 50 ? "بلغ نحو نصف الطالبات أو أكثر حد الإتقان. خصصي جزءًا من الحصة القادمة لمجموعات مرنة: دعم وإثراء." : "أقل من نصف الطالبات بلغن حد الإتقان. راجعي أسئلة الاختبار أولًا، ثم أعيدي تدريس الأجزاء التي كثر الخطأ فيها بطريقة مختلفة.");
      if (gap >= 50) rec.push("الفارق بين أعلى درجة وأدنى درجة كبير (" + gap + "% من الدرجة الكلية). قد تفيد مهام متدرجة نحو هدف واحد.");
      if (low) rec.push("درجات دون 50%: " + low + ". ابدئي بحوار قصير مع كل طالبة لفهم السبب قبل وضع خطة.");
      if (r.count < 10) rec.push("عدد الدرجات قليل، فتغيّر درجة واحدة يؤثر كثيرًا في النسب. اقرئي النتيجة بحذر.");
      var mb = '<svg class="chart" viewBox="0 0 600 74" role="img" aria-label="بلغن حد الإتقان ' + r.mastered + "، ودونه " + (r.count - r.mastered) + '" style="direction:ltr"><rect width="600" height="34" fill="#F0DCEA"/><rect x="' + (600 - 6 * r.masteryRate) + '" width="' + 6 * r.masteryRate + '" height="34" fill="#C293B1"/><text x="598" y="62" text-anchor="end" font-size="16" fill="#33272D">بلغن الحد: ' + r.mastered + '</text><text x="2" y="62" font-size="16" fill="#33272D">دون الحد: ' + (r.count - r.mastered) + "</text></svg>";
      this.last = r;
      return { good: "حُللت " + r.count + (r.count > 10 ? " درجة." : " درجات."), extra: '<button type="button" class="btn quiet sm" id="csv">تنزيل CSV</button>', html: "<h4>" + esc(val("title") || "تحليل نواتج التعلم") + '</h4><table class="marks"><thead>' + band(4, "نتائج الاختبار") + "<tr>" + ["المتوسط النسبي", "نسبة الإتقان", "بلغن حد الإتقان", "دون الحد المحدد"].map(function (k) { return "<th style=\"width:25%\">" + k + "</th>"; }).join("") + "</tr></thead><tbody><tr><td>" + r.meanPercent + "%</td><td>" + r.masteryRate + "%</td><td>" + r.mastered + " من " + r.count + "</td><td>" + (r.count - r.mastered) + "</td></tr></tbody></table>" + '<table class="info"><tbody><tr><th>الدرجة الكلية</th><td>' + r.total + "</td><th>حد الإتقان</th><td>" + r.threshold + "%</td></tr><tr><th>أعلى درجة</th><td>" + r.max + "</td><th>أدنى درجة</th><td>" + r.min + "</td></tr></tbody></table>" + form([["الإتقان", mb], ["توزيع الدرجات بالنسبة المئوية", chart + "<p class=\"muted c\">الرقم فوق كل عمود هو عدد الطالبات في الفئة.</p>"]]) + form([["توصيات عامة", list(rec)], ["قبل اتخاذ القرار", "تصف هذه الأرقام الدرجات الكلية ولا تحدد المهارات المتعثرة. راجعي إجابات كل سؤال أو مهارة لمعرفة ما يحتاج إعادة تدريس."]]) + "" };
    },
    bind: function () { var me = this; $("#csv").addEventListener("click", function () { var a = document.createElement("a"), u = URL.createObjectURL(new Blob([L.scoresCsv(me.last)], { type: "text/csv;charset=utf-8" })); a.href = u; a.download = "afaq-scores.csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); U.toast("نُزّل ملف CSV"); }); }
  };

  var LEVELS = { "أربعة مستويات": [["متميز", 0], ["متقن", 1], ["نامٍ", 2], ["مبتدئ", 3]], "ثلاثة مستويات": [["متقن", 1], ["نامٍ", 2], ["مبتدئ", 3]] };
  var DESC = {
    "دقة المحتوى": ["تعرض جميع المعلومات صحيحة وتدعمها بمثال من عندها", "تعرض جميع المعلومات الأساسية صحيحة", "تعرض معلومات صحيحة مع خطأ أو نقص واحد أو اثنين", "تعرض معلومة صحيحة واحدة بمساعدة المعلمة"],
    "التنظيم": ["ترتب العمل في تسلسل واضح وتربط بين أجزائه بعبارات انتقال", "ترتب العمل في بداية ووسط ونهاية", "ترتب بعض الأجزاء ويحتاج بعضها إلى إعادة ترتيب", "تضع الأجزاء دون تسلسل وترتبها بمساعدة"],
    "العرض والتواصل": ["تعرض بصوت مسموع وتجيب عن أسئلة زميلاتها بأمثلة", "تعرض بصوت مسموع وتجيب عن الأسئلة المباشرة", "تقرأ معظم العرض وتجيب عند إعادة السؤال", "تعرض جزءًا قصيرًا بتشجيع ومساعدة"],
    "حل المشكلة": ["تختار طريقة مناسبة وتنفذها وتبررها وتتحقق من الناتج", "تختار طريقة مناسبة وتنفذها حتى الناتج الصحيح", "تبدأ بطريقة مناسبة وتتوقف أو تخطئ في خطوة", "تنفذ الخطوة الأولى بعد تلميح"],
    "التعاون": ["تنجز دورها وتساعد زميلة وتبني على أفكار المجموعة", "تنجز دورها في الوقت المحدد وتستمع لزميلاتها", "تنجز جزءًا من دورها بعد تذكير", "تشارك في المجموعة عند توجيهها مباشرة"],
    "معيار خاص": ["تؤدي المعيار باستقلال في جميع أجزاء المهمة وتشرح كيف حققته", "تؤدي المعيار باستقلال في معظم أجزاء المهمة", "تؤدي المعيار في بعض الأجزاء بعد تلميح", "تؤدي المعيار في جزء واحد بمساعدة مباشرة"]
  };
  T.rubric = {
    wide: true,
    form: function () { return pair(SUBJ, GR) + field({ id: "task", label: "المهمة", hint: "مثل: عرض شفهي عن حيوان من البيئة المحلية." }) + pair({ id: "levels", label: "مستويات الأداء", options: Object.keys(LEVELS) }, { id: "points", label: "الدرجة الكلية للمهمة", num: true, value: "20" }) + '<fieldset><legend>المعايير والأوزان</legend><div id="rows"></div><div class="sumline"><span id="sum" role="status"></span></div><div class="btn-row"><button type="button" class="btn quiet sm" id="addRow">إضافة معيار</button><button type="button" class="btn quiet sm" id="fit">موازنة الأوزان إلى 100%</button></div><span class="err" id="f-rows-e"></span></fieldset>'; },
    data: function () { return this.r.items().map(function (x) { return { n: $(".nm", x).value.trim(), k: $(".kd", x).value, w: L.toNumber($(".wt", x).value) }; }); },
    init: function () {
      var me = this;
      function upd() { if (!me.r) return; var s = L.weightStatus(me.data().map(function (d) { return d.w; })); $("#sum").innerHTML = "مجموع الأوزان " + s.sum + "%. " + (s.ok ? "مكتمل." : '<span class="err" style="display:inline">يجب أن يساوي 100%، وكل وزن أكبر من صفر.</span>'); }
      this.r = rowsEditor($("#rows"), function (d) { return '<div class="row-grid rub">' + inp("nm", "المعيار", d.n) + '<label>نوع الوصف<select class="kd">' + Object.keys(DESC).map(function (k) { return "<option" + (k === (d.k || "معيار خاص") ? " selected" : "") + ">" + k + "</option>"; }).join("") + "</select></label>" + inp("wt", "الوزن %", d.w, true) + DEL + "</div>"; }, upd, 2);
      this.reset();
      $("#addRow").addEventListener("click", function () { if (me.r.items().length >= 6) { U.toast("ستة معايير تكفي لسلم واضح."); return; } me.r.add({ w: 10 }); $("input", me.r.items().pop()).focus(); });
      $("#fit").addEventListener("click", function () { var w = L.distribute(100, me.data().map(function (x) { return x.w; })); me.r.items().forEach(function (x, i) { $(".wt", x).value = w[i]; }); clearErr(); upd(); });
    },
    reset: function () { this.r.fill([["دقة المحتوى", 40], ["التنظيم", 30], ["العرض والتواصل", 30]].map(function (x) { return { n: x[0], k: x[0], w: x[1] }; })); },
    sample: function () { put({ subject: "العلوم", grade: GRADES[4], task: "عرض شفهي عن تكيف حيوان مع بيئته" }); this.reset(); },
    run: function () {
      if (!need([["task", "اكتبي المهمة التي ستقوّمينها."]])) return null; var P = L.toNumber(val("points")); if (!(P > 0 && P <= 100)) return fail([{ field: "points", msg: "اكتبي درجة أكبر من 0 ولا تتجاوز 100." }]); var LV = LEVELS[val("levels")], N = LV.length, d = this.data(), s = L.weightStatus(d.map(function (x) { return x.w; }));
      if (!s.ok || d.some(function (x) { return !x.n; })) { clearErr(); $("#f-rows-e").textContent = !s.ok ? "مجموع الأوزان " + s.sum + "%. عدّليها أو اضغطي «موازنة الأوزان إلى 100%»." : "اكتبي اسم كل معيار."; $("#fit").focus(); return null; }
      return { good: "مجموع الأوزان 100%.", html: "<h4>سلم تقدير: " + esc(val("task")) + "</h4>" + info() + "<table class=\"lv3\" style=\"min-width:720px\"><thead>" + band(N + 2, "معايير التقدير") + "<tr><th style=\"width:14%\">المعيار</th><th style=\"width:13%\">الوزن</th>" + LV.map(function (l, i) { return "<th>" + l[0] + " (" + (N - i) + ")</th>"; }).join("") + "</tr></thead><tbody>" + d.map(function (x) { return "<tr><th>" + esc(x.n) + "</th><td class=\"n\"><strong>" + x.w + "%</strong><br>" + L.round(P * x.w / 100, 2) + " من " + P + "</td>" + LV.map(function (l) { return "<td>" + DESC[x.k][l[1]] + ".</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>" + form([["حساب الدرجة", "لكل معيار: (المستوى ÷ " + N + ") × درجة المعيار، ثم اجمعي النواتج لتحصلي على درجة من " + P + "."]]) };
    }
  };

  var EXIT = {
    "فهم وتطبيق وتأمل": function (t) { return [["فهم", "اشرحي فكرة «" + t + "» لزميلة غابت اليوم."], ["تطبيق", "اكتبي مثالًا جديدًا على «" + t + "» لم نذكره في الدرس."], ["تأمل", "ما أوضح فكرة لديك اليوم؟ وما السؤال الذي بقي معك؟"]]; },
    "3 – 2 – 1": function (t) { return [["ثلاثة أشياء تعلمتها", "عن «" + t + "»."], ["شيئان أريد معرفة المزيد عنهما", ""], ["سؤال واحد ما زال لدي", ""]]; },
    "أوضح نقطة وأصعب نقطة": function (t) { return [["أوضح نقطة", "ما الفكرة التي فهمتها جيدًا في «" + t + "»؟"], ["أصعب نقطة", "ما الجزء الذي تحتاجين إلى شرحه مرة أخرى؟"]]; },
    "صواب أو خطأ مع التعليل": function (t) { return [["العبارة", "اكتبي هنا عبارة عن «" + t + "»."], ["الحكم", "صواب ○   خطأ ○"], ["السبب", "كيف عرفتِ؟"]]; },
    "تقدير ذاتي مع دليل": function (t) { return [["أين أنا الآن؟", "أستطيع وحدي ○   أحتاج تلميحًا ○   أحتاج مساعدة ○"], ["الدليل", "حلي مثالًا قصيرًا على «" + t + "» يبين مستواك."]]; }
  };
  T.exit = {
    form: function () { return pair(SUBJ, GR) + field({ id: "topic", label: "موضوع الدرس" }) + field({ id: "goal", label: "هدف الدرس" }) + field({ id: "kind", label: "نوع التقويم الختامي", options: Object.keys(EXIT) }) + field({ id: "understand", label: "السؤال الأول", optional: true, hint: "اتركي الأسئلة فارغة لاستخدام أسئلة القالب." }) + field({ id: "apply", label: "السؤال الثاني", optional: true }) + field({ id: "reflect", label: "السؤال الثالث", optional: true }) + field({ id: "copies", label: "عدد البطاقات في الصفحة", options: ["1", "2", "4"] }); },
    sample: function () { put({ subject: "الرياضيات", grade: GRADES[2], topic: "محيط المستطيل", goal: "أن تحسب الطالبة محيط مستطيل معطى الطول والعرض", understand: "اشرحي بأسلوبك: ماذا يعني محيط الشكل؟", apply: "مستطيل طوله 6 سم وعرضه 4 سم. ما محيطه؟", reflect: "ما الخطوة التي ما زلت تحتاجين إلى التدرب عليها؟", copies: "2" }); },
    run: function () {
      if (!need([["topic", "اكتبي موضوع الدرس."], ["goal", "اكتبي هدف الدرس."]])) return null; var t = clean(val("topic"));
      var own = [val("understand"), val("apply"), val("reflect")], q = EXIT[val("kind")](t).map(function (x, i) { return [x[0], own[i] || x[1]]; }).concat(own.slice(EXIT[val("kind")](t).length).filter(Boolean).map(function (x) { return ["سؤال إضافي", x]; }));
      var card = '<section class="ticket"><table><thead><tr><th colspan="2">بطاقة خروج: ' + esc(t) + "</th></tr></thead><tbody>" + q.map(function (x) { return "<tr>" + (x[1] ? "<th>" + x[0] + "</th><td>" + esc(x[1]) : "<td colspan=\"2\">" + x[0]) + "<div class=\"room\"></div></td></tr>"; }).join("") + "</tbody></table></section>", n = +val("copies");
      return { good: "القالب: " + val("kind") + ".", html: "<h4>بطاقات الخروج</h4>" + info([["الهدف", val("goal")]]) + '<div class="tickets" style="' + (n === 1 ? "grid-template-columns:1fr" : "") + '">' + Array(n + 1).join(card) + "</div>" };
    }
  };

  T.remedial = {
    form: function () { return '<p class="notice" style="margin-bottom:18px">صفي الفجوة لا الطالبة، ولا تكتبي أسماء أو معلومات صحية.</p>' + pair(SUBJ, GR) + field({ id: "skill", label: "المهارة المستهدفة" }) + field({ id: "now", label: "مستوى الأداء الحالي", options: ["تؤدي المهارة بمساعدة كاملة", "تؤدي جزءًا منها بعد تلميح", "تؤديها مع أخطاء متكررة", "تؤديها ببطء أو دون ثبات"] }) + field({ id: "gap", label: "الفجوة الملحوظة", area: true, hint: "ما الذي لاحظته في أداء المهارة؟" }) + field({ id: "action", label: "الإجراءات", area: true, hint: "إجراء في كل سطر." }) + pair({ id: "weeks", label: "المدة بالأسابيع", num: true }, { id: "sessions", label: "جلسات في الأسبوع", num: true }) + field({ id: "criterion", label: "معيار المتابعة", hint: "مثل: تجيب بصورة صحيحة عن 4 من 5." }); },
    sample: function () { put({ subject: "اللغة العربية", grade: GRADES[1], skill: "التمييز بين التاء المفتوحة والتاء المربوطة", gap: "خلط بين الشكلين في نهاية الكلمة عند الإملاء.", action: "نمذجة نطق الكلمة عند الوقف والوصل\nتصنيف بطاقات كلمات في مجموعتين\nإملاء قصير مع تصحيح فوري", weeks: "3", sessions: "2", criterion: "تكتب 8 كلمات من 10 بصورة صحيحة" }); },
    run: function () {
      if (!need([["skill", "اكتبي المهارة."], ["gap", "صفي الفجوة الملحوظة."], ["action", "اكتبي إجراء واحدًا على الأقل."], ["criterion", "اكتبي معيار المتابعة."]])) return null;
      var w = posInt("weeks", 12, "اكتبي عددًا صحيحًا من 1 إلى 12."); if (!w) return null; var s = posInt("sessions", 5, "اكتبي عددًا صحيحًا من 1 إلى 5."); if (!s) return null; var a = lines(val("action"));
      return { good: "الخطة " + w * s + (w * s > 10 || w * s < 3 ? " جلسة" : " جلسات") + "، وخانة الملاحظة تُعبأ بعد التنفيذ.", html: "<h4>خطة علاجية: " + esc(val("skill")) + "</h4>" + info([["الأداء الحالي", val("now") + "."], ["الفجوة", val("gap")], ["المدة", "عدد الأسابيع " + w + "، وعدد الجلسات في الأسبوع " + s + "."], ["معيار المتابعة", val("criterion")]]) + "<table><thead>" + band(4, "خطوات التنفيذ الأسبوعية") + "<tr><th style=\"width:12%\">الأسبوع</th><th>التركيز</th><th>الإجراء</th><th style=\"width:26%\">ملاحظة الأداء بعد التنفيذ</th></tr></thead><tbody>" + L.remedialWeeks(w).map(function (f, i) { var act = w === 1 ? a : a.filter(function (_, k) { return a.length >= w ? k % w === i : k === i % a.length; }); return "<tr><th class=\"n\">" + (i + 1) + "</th><td>" + f + "</td><td>" + act.map(esc).join("<br>") + "</td><td></td></tr>"; }).join("") + "</tbody></table><table><thead>" + band(2, "قرار الخطوة التالية بعد المتابعة") + "<tr><th style=\"width:38%\">النتيجة</th><th>القرار</th></tr></thead><tbody><tr><th>تحقق المعيار</th><td>عودة إلى المهمة الأساسية مع متابعة.</td></tr><tr><th>تحسن دون بلوغ المعيار</th><td>تمديد الدعم وتغيير نوع الممارسة.</td></tr><tr><th>لم يظهر تحسن</th><td>مراجعة الإجراء والتشاور مع المختصة في المدرسة.</td></tr></tbody></table>" };
    }
  };

  T.priorities = {
    wide: true,
    form: function () { return '<fieldset><legend>المهام</legend><span class="hint" style="margin-bottom:10px">المهم يؤثر في تعلم الطالبات أو التزاماتك الأساسية. والعاجل له موعد قريب.</span><div id="rows"></div><button type="button" class="btn quiet sm" id="addRow">إضافة مهمة</button><span class="err" id="f-rows-e"></span></fieldset>'; },
    init: function () {
      var me = this, n = 0;
      this.r = rowsEditor($("#rows"), function (d) { n++; return '<div class="row-grid pri">' + inp("tk", "المهمة", d.text) + '<label class="check"><input type="checkbox" class="im"' + (d.important ? " checked" : "") + '> مهمة</label><label class="check"><input type="checkbox" class="ur"' + (d.urgent ? " checked" : "") + "> عاجلة</label>" + DEL + "</div>"; }, function () {}, 1);
      this.reset(); $("#addRow").addEventListener("click", function () { me.r.add(); $("input", me.r.items().pop()).focus(); });
    },
    reset: function () { this.r.fill([{}, {}, {}]); },
    sample: function () { this.r.fill([{ text: "رصد درجات الاختبار القصير", important: 1, urgent: 1 }, { text: "إعداد نشاط متمايز لوحدة الأسبوع القادم", important: 1 }, { text: "الرد على رسالة تنسيق موعد", urgent: 1 }, { text: "إعادة ترتيب ملفات الجهاز القديمة" }, { text: "تجهيز أدوات تجربة الغد", important: 1, urgent: 1 }]); },
    run: function () {
      var t = this.r.items().map(function (x) { return { text: $(".tk", x).value.trim(), important: $(".im", x).checked, urgent: $(".ur", x).checked }; }).filter(function (x) { return x.text; });
      clearErr(); if (!t.length) { $("#f-rows-e").textContent = "اكتبي مهمة واحدة على الأقل."; $(".tk", root).focus(); return null; }
      var q = L.prioritize(t), B = [["doNow", "مهم وعاجل: ابدئي به", "خصصي له أول وقت متاح اليوم."], ["schedule", "مهم وغير عاجل: حددي له موعدًا", "احجزي له وقتًا ثابتًا قبل أن يصبح عاجلًا."], ["delegate", "عاجل وأقل أهمية: اختصريه أو نسقيه", "أنجزيه في وقت محدود أو نسقيه مع زميلة."], ["drop", "أقل أهمية وغير عاجل: أجّليه", "راجعيه نهاية الأسبوع، أو احذفيه."]];
      return { good: "رُتبت المهام حسب الأهمية والاستعجال.", html: "<h4>مصفوفة الأولويات</h4><div class=\"matrix\">" + B.map(function (b) { return "<section><h5 style=\"margin-top:0\">" + b[1] + "</h5><p>" + b[2] + "</p>" + (q[b[0]].length ? "<ul>" + q[b[0]].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : '<p class="muted">لا مهام هنا.</p>') + "</section>"; }).join("") + "</div><table><thead>" + band(4, "ترتيب التنفيذ المقترح") + "<tr><th style=\"width:9%\">م</th><th>المهمة</th><th style=\"width:13%\">نُفذ</th><th style=\"width:13%\">لم يُنفذ</th></tr></thead><tbody>" + q.order.map(function (x, i) { return "<tr><th class=\"n\">" + (i + 1) + "</th><td>" + esc(x) + "</td><td></td><td></td></tr>"; }).join("") + "</tbody></table>" };
    }
  };

  function menu() { root.innerHTML = '<h2 class="sr">قائمة الأدوات</h2><ul class="gallery">' + D.toolList.map(function (t) { return U.card(t.id, "#" + t.id, t.title, t.brief); }).join("") + "</ul>"; }
  var EMPTY = '<p class="empty">يظهر المخرج هنا بعد تعبئة الحقول. اضغطي «تجربة بمثال» لرؤية نموذج.</p>';
  function open(id, focus) {
    var info = D.toolList.filter(function (t) { return t.id === id; })[0], t = T[id];
    document.body.classList.toggle("tool-open", !!info); $("[data-guide=tools]").hidden = !!info; if (!info) { menu(); document.title = "آفاق مهنية | الأدوات المهنية"; return; }
    document.title = "آفاق مهنية | " + info.title;
    root.innerHTML = '<nav class="tool-nav" aria-label="الأدوات">' + D.toolList.map(function (x) { return '<a class="chip-link" href="#' + x.id + '"' + (x.id === id ? ' aria-current="page"' : "") + ">" + esc(x.title) + "</a>"; }).join("") + '</nav><div class="tool-title">' + '<div class="tool-art">' + U.mini(id) + '</div><div><h2 id="toolH" tabindex="-1">' + esc(info.title) + "</h2><p>" + esc(info.brief) + "</p>" + U.toGuide + '</div></div><div class="workbench' + (t.wide ? " wide" : "") + '"><form id="tForm" novalidate autocomplete="off">' + SUBJECTS + t.form() + signForm() + '<div class="btn-row"><button class="btn" type="submit">إنشاء المخرج</button><button class="btn quiet" type="button" id="tSample">تجربة بمثال</button><button class="btn quiet" type="button" id="tReset">إعادة ضبط</button></div></form><div class="result"><div class="result-bar"><h3>المخرج</h3><span id="tExtra"></span><button class="btn sm" type="button" id="tPdf" disabled>تنزيل PDF</button><button class="btn quiet sm" type="button" id="tPrint" disabled>طباعة</button><button class="btn quiet sm" type="button" id="tCopy" disabled>نسخ</button></div><div id="tMsg" role="status"></div><div class="sheet" id="sheet"><div class="print-head"><b><img src="assets/img/school-logo.webp" alt="مدارس بنات الغد الأهلية"> آفاق مهنية</b><span>' + esc(info.title) + '</span></div><div id="tOut" class="doc">' + EMPTY + "</div></div></div></div>" + U.guide(id);
    if (t.init) t.init(); put(NAMES);
    var tn = $(".tool-nav", root), cur = $("[aria-current]", tn).getBoundingClientRect(), box = tn.getBoundingClientRect(); tn.scrollLeft += cur.left + cur.width / 2 - box.left - box.width / 2;
    var out = $("#tOut"), isSample = false;
    function empty() { out.innerHTML = EMPTY; ["contenteditable", "role", "aria-label", "aria-multiline"].forEach(function (a) { out.removeAttribute(a); }); $("#tMsg").innerHTML = $("#tExtra").innerHTML = ""; $("#tPdf").disabled = $("#tCopy").disabled = $("#tPrint").disabled = true; }
    function run() {
      var r = t.run(); if (!r) return; clearErr();
      out.innerHTML = (isSample ? '<p class="sample">مثال افتراضي</p>' : "") + r.html + sign();
      out.contentEditable = "true"; out.setAttribute("role", "textbox"); out.setAttribute("aria-multiline", "true"); out.setAttribute("aria-label", "المخرج، قابل للتعديل");
      $("#tMsg").innerHTML = (r.warn || []).map(function (w) { return '<p class="warn">' + esc(w) + "</p>"; }).join("") || '<p class="warn ok">' + esc(r.good) + " يمكنك تعديل النص مباشرة.</p>";
      $("#tExtra").innerHTML = r.extra || ""; if (t.bind) t.bind(); $("#tPdf").disabled = $("#tCopy").disabled = $("#tPrint").disabled = false;
      if (innerWidth < 980 || t.wide) $(".result", root).scrollIntoView({ block: "start" });
    }
    $("#tForm").addEventListener("submit", function (e) { e.preventDefault(); run(); });
    $("#tForm").addEventListener("input", function (e) { var k = e.target.name; if (!(k in NAMES)) { isSample = false; return; } NAMES[k] = val(k); var n = $('[data-nm="' + k + '"]', out); if (n) n.textContent = NAMES[k]; });
    $("#tSample").addEventListener("click", function () { t.sample(); isSample = true; run(); });
    $("#tReset").addEventListener("click", function () { $("#tForm").reset(); NAMES.teacher = NAMES.principal = ""; if (t.reset) t.reset(); if (t.after) t.after(); clearErr(); empty(); isSample = false; var f = $("input,select,textarea", $("#tForm")); if (f) f.focus(); U.toast("أُعيد ضبط الأداة"); });
    $("#tCopy").addEventListener("click", function () { U.copy(out.innerText.trim()); });
    function doc(kind, msg) { var h = $("h4", out), b = $("#tPdf"); b.disabled = true; window.AfaqSheet[kind](out, (h && h.textContent.trim().slice(0, 70)) || info.title).then(function () { if (msg) U.toast(msg); }, function () { U.toast("تعذّر تجهيز الصفحة. أعيدي المحاولة."); }).then(function () { b.disabled = false; }); }
    $("#tPdf").addEventListener("click", function () { U.toast("يُجهّز الملف"); doc("download", "نُزّل ملف PDF"); });
    $("#tPrint").addEventListener("click", function () { doc("print"); });
    if (focus) { var h = $("#toolH"); h.focus({ preventScroll: true }); root.scrollIntoView(); }
  }
  window.addEventListener("hashchange", function () { open(location.hash.slice(1), true); });
  open(location.hash.slice(1), false); if (location.hash) requestAnimationFrame(function () { root.scrollIntoView(); });
})();
