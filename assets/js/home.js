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

  /* مسار البرامج */
  var PG = D.programs, done = PG.filter(function (p) { return p.status === "done"; }).length;
  $("homeCount").textContent = U.countText(done, "برنامج واحد نُفذ", "برنامجان نُفذا", "برامج نُفذت", "برنامجًا نُفذ") + " عن بعد، و" + (PG.length - done ? U.countText(PG.length - done, "برنامج قادم", "برنامجان قادمان", "برامج قادمة", "برنامجًا قادمًا") : "اكتملت الخطة") + ". اضغطي أي محطة لتعرفي هدفها.";
  $("rt").style.setProperty("--n", PG.length); $("rt").style.setProperty("--d", Math.max(0, done - .5));
  $("rt").innerHTML = PG.map(function (p, i) { return '<button type="button" class="' + (p.status === "soon" ? "s" : "") + '" aria-label="' + (i + 1) + "، " + esc(p.title) + '">' + (i + 1) + "</button>"; }).join("");
  function prog(i) { press($("rt"), i); var p = PG[i]; $("pc").innerHTML = "<h3>" + esc(p.title) + "</h3><span>" + (p.status === "soon" ? "قادم" : "نُفّذ عن بعد") + "</span><p>" + esc(p.goal) + '</p><small>المجال: ' + esc(p.skill) + '</small><a class="go" href="programs.html#' + p.id + '">تفاصيل البرنامج</a>'; }
  each($("rt").children, function (b, i) { b.addEventListener("click", function () { prog(i); }); }); prog(Math.max(0, done - 1));

  /* الساعات */
  var X = D.external, own = []; X.forEach(function (e, i) { for (var k = 0; k < e.hours; k++) own.push(i); });
  if (own.length !== 50) $("hoursTitle").textContent = U.hoursText(own.length) + " متاحة لك";
  $("ce").innerHTML = own.map(function () { return "<i></i>"; }).join("");
  $("xl").innerHTML = X.map(function (e) { return '<li><button type="button"><span>' + esc(e.title) + "</span><b>" + U.hoursText(e.hours) + "</b></button></li>"; }).join("");
  function hour(i) { press($("xl"), i); each($("ce").children, function (c, k) { c.className = own[k] === i ? "on" : ""; }); }
  each($("xl").querySelectorAll("button"), function (b, i) { b.addEventListener("click", function () { hour(i); }); b.addEventListener("mouseenter", function () { hour(i); }); }); hour(0);

  /* الاستوديو: الاسم الظاهر، ثم عنوان الأمر المقابل في data/prompts.js */
  var ASK = [["نشاطًا متمايزًا", "نشاط متمايز"], ["ورقة عمل", "ورقة عمل"], ["أسئلة تفكير عليا", "أسئلة تفكير عليا"], ["بطاقة خروج", "بطاقة خروج"]], GR = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس"];
  $("s1").innerHTML = ASK.map(function (t) { return "<option>" + t[0] + "</option>"; }).join("");
  $("s3").innerHTML = GR.map(function (g, i) { return "<option" + (i === 3 ? " selected" : "") + ">الصف " + g + "</option>"; }).join("");
  function write() {
    $("out").textContent = "تصرف كخبير تربوي في المرحلة الابتدائية السعودية. أعدّ " + $("s1").value + " في مادة " + $("s2").value + " لطالبات " + $("s3").value + "، بلغة تناسب أعمارهن وخامات متاحة في الصف. لا تخترع مرجعًا أو بيانات، ونبّه إلى كل معلومة تحتاج تحققًا من الكتاب المدرسي.";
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
