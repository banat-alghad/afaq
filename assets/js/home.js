/* اللوحة الرئيسية: كل مربع يعمل من بيانات المنصة في مجلد data. لا يرسل أي بيانات خارج المتصفح. */
(function () {
  "use strict";
  var D = window.AFAQ, U = window.AfaqUI, esc = U.esc;
  function $(i) { return document.getElementById(i); }
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  function press(box, i) { each(box.querySelectorAll("button"), function (b, j) { b.setAttribute("aria-pressed", j === i); }); }

  /* ساعة الحصة */
  var P = [["التهيئة", 5, "var(--k1)", "سؤال أو موقف قصير يربط الدرس بحياة الطالبات."], ["التقديم", 10, "var(--k2)", "عرض المفهوم بمثال وعينة، مع أسئلة تتحقق من المتابعة."], ["التطبيق", 15, "var(--k3)", "عمل الطالبات فرديًا أو في مجموعات، وأنت تتنقلين وتوجهين."], ["التقويم", 10, "var(--k4)", "مهمة قصيرة تكشف من أتقنت ومن تحتاج دعمًا."], ["الإغلاق", 5, "var(--k5)", "بطاقة خروج بسؤال واحد."]], MAIN = 2, sel = MAIN, h = "";
  for (var i = 0; i < 45; i++) { var a = (i + .5) * 8 * Math.PI / 180, x = Math.sin(a), y = -Math.cos(a); h += '<line x1="' + (120 + 84 * x).toFixed(1) + '" y1="' + (120 + 84 * y).toFixed(1) + '" x2="' + (120 + 110 * x).toFixed(1) + '" y2="' + (120 + 110 * y).toFixed(1) + '"/>'; }
  $("dl").innerHTML = h;
  $("ph").innerHTML = P.map(function (p, i) { return '<li style="--c:' + p[2] + '"><button type="button" class="nm">' + p[0] + "</button>" + (i === MAIN ? "<span></span><b></b><span></span>" : '<button type="button" class="sb" aria-label="زيادة ' + p[0] + '">+</button><b></b><button type="button" class="sb" aria-label="إنقاص ' + p[0] + '">−</button>') + "</li>"; }).join("");
  function owner(k) { for (var i = 0, s = 0; i < 5; i++) { s += P[i][1]; if (k < s) return i; } }
  function clock() {
    each($("dl").children, function (l, k) { var o = owner(k); l.style.stroke = P[o][2]; l.style.opacity = o === sel ? 1 : .62; });
    $("dn").textContent = P[sel][1]; $("dp").textContent = P[sel][0];
    each($("ph").children, function (li, i) { li.querySelector("b").textContent = P[i][1]; var n = li.querySelector(".nm"); n.classList.toggle("sel", i === sel); n.setAttribute("aria-pressed", i === sel); var b = li.querySelectorAll(".sb"); if (b.length) { b[0].disabled = P[MAIN][1] <= 5; b[1].disabled = P[i][1] <= 2; } });
    $("nt").textContent = P[sel][0] + "، " + U.countText(P[sel][1], "دقيقة", "دقيقتان", "دقائق", "دقيقة") + ": " + P[sel][3];
  }
  each($("dl").children, function (l, k) { l.addEventListener("click", function () { sel = owner(k); clock(); }); });
  each($("ph").children, function (li, i) { li.querySelector(".nm").addEventListener("click", function () { sel = i; clock(); }); each(li.querySelectorAll(".sb"), function (b, k) { b.addEventListener("click", function () { var d = k ? -1 : 1; P[i][1] += d; P[MAIN][1] -= d; sel = i; clock(); }); }); });
  clock();

  /* سلّم الأهداف */
  var G = [["التذكر", "تعدّد", "حالات المادة الثلاث", "دون خطأ"], ["الفهم", "تشرح", "الفرق بين الصلب والسائل", "بمثال من حياتها"], ["التطبيق", "تصنّف", "عشر مواد حسب حالتها", "بدقة تسع من عشر"], ["التحليل", "تقارن", "بين حالات المادة", "بخاصيتين لكل حالة"], ["التقويم", "تحكم على", "صحة تصنيف زميلتها", "مع ذكر السبب"], ["الابتكار", "تصمم", "تجربة تبيّن تحول المادة", "بخطوات مرتبة"]];
  $("lv").innerHTML = G.map(function (g, i) { return '<button type="button" style="--i:' + i + '">' + g[0] + "</button>"; }).join("");
  function goal(i) { press($("lv"), i); var g = G[i]; $("gl").innerHTML = "أن <mark>" + g[1] + "</mark> الطالبة " + g[2] + " " + g[3] + "."; }
  each($("lv").children, function (b, i) { b.addEventListener("click", function () { goal(i); }); }); goal(3);

  /* أقسام المنصة */
  $("doors").innerHTML = [["#tracks", "p4", "مسارات التطوير المهني", "برامج رسمية من منصتي نمو وأبعاد وبوابة المعهد الوطني"], ["#growth", "growth", "النمو المهني", "الدورات التدريبية التي تقدمها المدرسة"], ["#t6", "tools", "الأدوات المهنية", "أهداف وخطط وسلالم تقدير جاهزة"], ["#t5", "x2", "استوديو الذكاء الاصطناعي", "أوامر جاهزة لمادتك وصفك"], ["#t7", "videos", "المكتبة المرئية", "شروح قصيرة بحسب وقتك"], ["#t8", "library", "المكتبة المهنية", "أدلة ولوائح من مصادرها الرسمية"]].map(function (d) { return '<li><a href="' + d[0] + '">' + AfaqArt.scene(d[1]) + "<span><b>" + d[2] + "</b><small>" + d[3] + "</small></span></a></li>"; }).join("");

  /* مسارات التطوير المهني */
  var X = D.external, hrs = X.reduce(function (a, x) { return a + x.hours; }, 0);
  $("hoursTitle").textContent = U.countText(X.length, "برنامج واحد", "برنامجان", "برامج", "برنامجًا") + " من الجهات الوطنية، و" + U.hoursText(hrs) + " تدريبية متاحة لك. كل برنامج مع منصته ورابطه المباشر.";
  $("homeTracks").innerHTML = U.tracks(X, "h3");

  /* النمو المهني: برامج المدرسة */
  var PG = D.programs, done = PG.filter(function (p) { return p.status === "done"; }).length;
  $("homeCount").textContent = U.countText(done, "دورة واحدة نُفذت", "دورتان نُفذتا", "دورات نُفذت", "دورة نُفذت") + " عن بعد، و" + (PG.length - done ? U.countText(PG.length - done, "دورة قادمة", "دورتان قادمتان", "دورات قادمة", "دورة قادمة") : "اكتملت الخطة") + ". اضغطي أي نافذة لتظهر بياناتها على الشاشة.";
  function wins(st) { return PG.map(function (p, i) { return p.status !== st ? "" : '<button type="button" data-i="' + i + '" class="' + st + '"><span class="wb" aria-hidden="true"><i></i><i></i><i></i></span>' + AfaqArt.scene(p.id) + "<b>" + esc(p.title) + "</b></button>"; }).join(""); }
  ["Done", "Soon"].forEach(function (k) { var w = $("w" + k); w.innerHTML = wins(k.toLowerCase()); w.parentNode.hidden = !w.firstChild; });
  var WB = $("rt").querySelectorAll("button");
  function prog(i, go) {
    each(WB, function (b) { b.setAttribute("aria-pressed", +b.dataset.i === i); }); var p = PG[i], t = p.tool && D.toolList.filter(function (t) { return t.id === p.tool; })[0], soon = p.status === "soon"; $("mon").className = "mon " + p.status; $("addr").textContent = "الدورات التدريبية / " + p.skill;
    $("pc").innerHTML = '<div class="m-art">' + AfaqArt.scene(p.id) + '</div><div class="m-txt"><p class="cat">' + (soon ? "برنامج قادم" : "نُفّذ عن بعد") + "</p><h3>" + esc(p.title) + "</h3>" + (p.sub ? "<p><b>" + esc(p.sub) + "</b></p>" : "") + "<p>" + esc(p.brief) + "</p></div><dl><div><dt>هدف الدورة</dt><dd>" + esc(p.goal) + "</dd></div>" + (p.tool ? "<div><dt>طبّقي بأداة</dt><dd>" + (t ? U.link("tools.html#" + t.id, t.title) : U.link("studio.html", "استوديو الذكاء الاصطناعي")) + "</dd></div>" : "") + (p.resource ? "<div><dt>مورد مساند</dt><dd>" + U.link(p.resource.url, p.resource.title) + "</dd></div>" : "") + "</dl>";
    if (go) { var r = $("mon").getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .6) $("mon").scrollIntoView(); }
  }
  each(WB, function (b) { b.addEventListener("click", function () { prog(+b.dataset.i, true); }); }); prog(0);

  /* الاستوديو: الاسم الظاهر، ثم عنوان الأمر المقابل في data/prompts.js */
  var ASK = [["نشاطًا متمايزًا", "نشاط متمايز"], ["ورقة عمل", "ورقة عمل"], ["أسئلة تفكير عليا", "أسئلة تفكير عليا"], ["بطاقة خروج", "بطاقة خروج"]], GR = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس"];
  $("s1").innerHTML = ASK.map(function (t) { return "<option>" + t[0] + "</option>"; }).join("");
  $("s3").innerHTML = GR.map(function (g, i) { return "<option" + (i === 3 ? " selected" : "") + ">الصف " + g + "</option>"; }).join("");
  function subs() { U.subjectOptions($("s2"), $("s3").selectedIndex); } subs(); $("s2").value = "العلوم";
  $("s3").addEventListener("change", subs);
  function chips() {
    var on = $("s2").value; $("sj").innerHTML = D.subjectsFor($("s3").selectedIndex).map(function (s) { return '<button type="button" title="' + esc(s.title) + '" aria-label="' + esc(s.title) + '" aria-pressed="' + (s.title === on) + '">' + AfaqArt.subject(s.id) + "</button>"; }).join("");
    each($("sj").children, function (b) { b.addEventListener("click", function () { $("s2").value = b.title; write(); $("sj").querySelector("[aria-pressed=true]").focus(); }); });
  }
  function write() {
    chips();
    $("out").textContent = "تصرف كخبير تربوي في المرحلة الابتدائية السعودية. أعدّ " + $("s1").value + " في مادة " + $("s2").value + " لطالبات " + $("s3").value + "، بلغة تناسب أعمارهن وخامات متاحة في الصف. لا تخترع مرجعًا أو بيانات، ونبّه إلى كل معلومة تحتاج تحققًا من الكتاب المدرسي. " + D.subjects.filter(function (s) { return s.title === $("s2").value; })[0].note;
    var t = D.prompts.map(function (p) { return p.title; }).indexOf(ASK[$("s1").selectedIndex][1]);
    $("toStudio").href = "studio.html?t=" + Math.max(0, t) + "&s=" + encodeURIComponent($("s2").value) + "&g=" + $("s3").selectedIndex + "#builder";
  }
  ["s1", "s2", "s3"].forEach(function (i) { $(i).addEventListener("change", write); }); write();
  $("cp").addEventListener("click", function () { U.copy($("out").textContent); });

  $("homeTools").innerHTML = D.toolList.map(function (t) { return U.card(t.id, "tools.html#" + t.id, t.title, t.brief); }).join("");

  /* الفيديو بحسب الوقت */
  function sec(m) { return m.split(":").reduce(function (a, b) { return a * 60 + +b; }, 0); }
  var R = [["حتى 5 دقائق", 0, 300], ["حتى ربع ساعة", 300, 900], ["حتى ساعة", 900, 3600], ["أكثر من ساعة", 3600, 1e6]].map(function (r) { return [r[0], D.videos.filter(function (v) { var s = sec(v.time); return s > r[1] && s <= r[2]; })]; }).filter(function (r) { return r[1].length; });
  $("vt").innerHTML = R.map(function (r) { return '<button type="button">' + r[0] + "</button>"; }).join("");
  function vid(i) { press($("vt"), i); var l = R[i][1].slice(0, 4), mx = Math.max.apply(0, l.map(function (v) { return sec(v.time); })); $("homeVideos").innerHTML = l.map(function (v) { return '<li><a href="videos.html#' + v.id + '">' + esc(v.title) + "<small>" + esc(v.org) + '</small></a><span class="du" style="--w:' + Math.round(sec(v.time) / mx * 100) + '%">' + v.time + "</span></li>"; }).join(""); }
  each($("vt").children, function (b, i) { b.addEventListener("click", function () { vid(i); }); }); vid(0);

  /* الأسئلة: السؤال، ثم رمز المرجع في data/library.js */
  var find = function (t) { return D.library.filter(function (l) { return l.title.indexOf(t) > -1; })[0]; };
  var Q = [["كيف أقوّم طالباتي وفق النظام؟", "لائحة تقويم"], ["ما المعايير المهنية التي تخصني؟", "12 معيار"], ["كيف أراعي الفروق الفردية؟", "الفروق الفردية"], ["كيف أستخدم الذكاء الاصطناعي بمسؤولية؟", "لاستخدام الذكاء الاصطناعي"], ["أين أجد شرح منصة مدرستي؟", "منصة مدرستي"]].map(function (q) { return [q[0], find(q[1])]; }).filter(function (q) { return q[1]; });
  $("qs").innerHTML = Q.map(function (q, i) { return '<li><button type="button" aria-expanded="false" aria-controls="q' + i + '">' + q[0] + '</button><div id="q' + i + '" hidden><b>' + esc(q[1].title) + "</b><p>" + esc(q[1].org) + (q[1].year ? "، " + esc(q[1].year) : "") + "</p><p>" + esc(q[1].use) + '</p><a class="go" href="library.html#' + q[1].id + '">فتح المرجع</a></div></li>'; }).join("");
  function ask(i) { each($("qs").children, function (li, j) { li.firstChild.setAttribute("aria-expanded", i === j); li.lastChild.hidden = i !== j; }); }
  each($("qs").children, function (li, i) { li.firstChild.addEventListener("click", function () { ask(li.lastChild.hidden ? i : -1); }); }); ask(0);
})();
