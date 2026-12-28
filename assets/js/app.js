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
  window.AfaqUI = { $: $, $$: $$, esc: esc, link: link, toast: toast, copy: copy, print: printEl };

  /* القائمة */
  var mb = $("#menuBtn"), nav = $("#nav");
  function closeMenu() { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); }
  mb.addEventListener("click", function () { var o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { closeMenu(); mb.focus(); } });
  document.addEventListener("click", function (e) { if (nav.classList.contains("open") && !e.target.closest(".site-head")) closeMenu(); });

  /* البحث الموحد */
  var PAGES = [["رحلتي التدريبية", "قائمة شخصية محلية لبرامجك وساعاتك", "journey.html"], ["مصمم الأوامر", "توليد أمر تعليمي جاهز للنسخ", "studio.html#builder"], ["ميثاق الاستخدام المسؤول للذكاء الاصطناعي", "خصوصية مراجعة حقوق دقة", "studio.html#charter"], ["سياسة الخصوصية", "لا حسابات ولا تتبع ولا إرسال بيانات", "trust.html#privacy"]];
  var index = [].concat(
    D.toolList.map(function (t) { return { k: "أداة", t: t.title, b: t.brief, x: t.skill, h: "tools.html#" + t.id }; }),
    D.programs.map(function (p) { return { k: "برنامج مدرسي", t: p.title, b: p.goal, x: p.skill + " " + (p.sub || "") + p.brief, h: "programs.html#" + p.id }; }),
    D.external.map(function (p) { return { k: "فرصة خارجية", t: p.title, b: D.providers[p.group].name, x: p.skill + p.brief + D.providers[p.group].platform, h: "external.html#" + p.id }; }),
    D.library.map(function (p) { return { k: "مرجع", t: p.title, b: p.brief, x: p.org + p.skill + p.type, h: "library.html#" + p.id }; }),
    D.videos.map(function (p) { return { k: "فيديو", t: p.title, b: p.org, x: p.track + p.skill, h: "videos.html#" + p.id }; }),
    D.prompts.map(function (p, i) { return { k: "أمر جاهز", t: p.title, b: p.output, x: p.kind + p.context, h: "studio.html#prompt-" + (i + 1) }; }),
    D.aiTools.map(function (p) { return { k: "أداة رقمية", t: p.name, b: p.use, x: p.access, h: "studio.html#platforms" }; }),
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

  /* رحلتي: تخزين محلي اختياري */
  var KEY = "afaq-journey", mem = {};
  var J = {
    get: function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return mem; } },
    set: function (v) { mem = v; try { if (Object.keys(v).length) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) { toast("المتصفح لا يسمح بالحفظ. ستبقى القائمة حتى إغلاق الصفحة."); } }
  };

  function jumpToHash() { var id = decodeURIComponent(location.hash.slice(1)), el = id && document.getElementById(id); if (el) { if (el.tagName === "DETAILS") el.open = true; el.scrollIntoView(); } }
  function options(sel, items) { sel.innerHTML += items.filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (x) { return "<option>" + esc(x) + "</option>"; }).join(""); }
  function segmented(box, fn) { box.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; $$("button", box).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); fn(b.dataset.v); }); }

  var pages = {
    home: function () {
      var tabs = $$("#horizon button"), panel = $("#needPanel");
      function show(i, focus) {
        var n = D.needs[i];
        tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
        if (focus) tabs[i].focus();
        panel.setAttribute("aria-labelledby", tabs[i].id);
        panel.innerHTML = '<div class="wrap"><h3>' + esc(n.ask) + '</h3><ul class="need-links"><li><small>أداة تبدئين بها</small>' + link(n.tool.href, n.tool.title) + "</li><li><small>مرجع يساندك</small>" + link(n.ref.href, n.ref.title) + "</li><li><small>فرصة تعلم</small>" + link(n.learn.href, n.learn.title) + "</li></ul></div>";
      }
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { show(i); });
        t.addEventListener("keydown", function (e) { var d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; var j = d ? (i + d + 6) % 6 : e.key === "Home" ? 0 : e.key === "End" ? 5 : -1; if (j >= 0) { e.preventDefault(); show(j, true); } });
      });
      show(0);
      ["done", "soon"].forEach(function (s) { $("#home-" + s).innerHTML = D.programs.filter(function (p) { return p.status === s; }).map(function (p) { return "<li>" + link("programs.html#" + p.id, p.title) + "</li>"; }).join(""); });
      $("#homeTools").innerHTML = D.toolList.map(function (t) { return '<li><a href="tools.html#' + t.id + '"><strong>' + esc(t.title) + "</strong><span>" + esc(t.brief) + "</span></a></li>"; }).join("");
    },
    programs: function () {
      var nD = D.programs.filter(function (p) { return p.status === "done"; }).length;
      $("#pSummary").textContent = countText(nD, "برنامج واحد منفذ", "برنامجان منفذان", "برامج منفذة", "برنامجًا منفذًا") + " عن بعد عبر Zoom، و" + countText(D.programs.length - nD, "برنامج واحد قادم", "برنامجان قادمان", "برامج قادمة", "برنامجًا قادمًا") + ".";
      function draw(f) {
        $("#path").innerHTML = D.programs.filter(function (p) { return f === "all" || p.status === f; }).map(function (p) {
          var tool = p.tool === "studio" ? { h: "studio.html", t: "استوديو الذكاء الاصطناعي" } : p.tool ? { h: "tools.html#" + p.tool, t: D.toolList.filter(function (t) { return t.id === p.tool; })[0].title } : null;
          return '<li id="' + p.id + '" class="' + p.status + '"><div><span class="state">' + (p.status === "done" ? "تم التنفيذ، عن بعد عبر Zoom" : "قريبًا") + "</span><h3>" + esc(p.title) + "</h3>" + (p.sub ? '<span class="sub">' + esc(p.sub) + "</span>" : "") + "<p>" + esc(p.brief) + "</p></div><dl><dt>الهدف</dt><dd>" + esc(p.goal) + "</dd>" + (p.resource ? "<dt>مورد مساند</dt><dd>" + link(p.resource.url, p.resource.title) + '<span class="hint">' + esc(p.resource.org) + "</span></dd>" : "") + (tool ? "<dt>أداة للتطبيق</dt><dd>" + link(tool.h, tool.t) + "</dd>" : "") + "</dl></li>";
        }).join("");
      }
      draw("all"); segmented($("#pFilter"), draw);
    },
    external: function () {
      options($("#xSkill"), D.external.map(function (x) { return x.skill; }));
      function draw() {
        var q = $("#xq").value, sk = $("#xSkill").value, saved = J.get();
        var list = D.external.filter(function (x) { return (!sk || x.skill === sk) && L.matches([x.title, x.brief, x.skill, D.providers[x.group].name, D.providers[x.group].platform].join(" "), q); });
        $("#xCount").textContent = list.length ? countText(list.length, "برنامج واحد", "برنامجان", "برامج", "برنامجًا") : "لا برامج بهذه التصفية. امسحي كلمة البحث أو اختاري كل المهارات.";
        $("#xList").innerHTML = Object.keys(D.providers).map(function (g) {
          var items = list.filter(function (x) { return x.group === g; }), pr = D.providers[g]; if (!items.length) return "";
          return '<section class="provider"><div class="provider-head"><div><h2>' + esc(pr.platform) + '</h2><p class="muted">' + esc(pr.note) + "</p></div>" + link(pr.url, "زيارة المنصة") + '</div><div class="cards">' + items.map(function (x) {
            return '<article class="course" id="' + x.id + '"><h3>' + esc(x.title) + "</h3><p>" + esc(x.brief) + "</p><dl><dt>الجهة</dt><dd>" + esc(pr.name) + "</dd><dt>المدة المعلنة</dt><dd>" + (x.hours === 2 ? "ساعتان" : x.hours + (x.hours <= 10 ? " ساعات" : " ساعة")) + "</dd><dt>المهارة</dt><dd>" + esc(x.skill) + "</dd>" + (x.note ? "<dt>تنبيه</dt><dd>" + esc(x.note) + "</dd>" : "") + '</dl><div class="btn-row">' + link(x.url, x.direct ? "صفحة البرنامج" : "زيارة المنصة", "btn sm") + '<button type="button" class="btn quiet sm" data-add="' + x.id + '" aria-pressed="' + !!saved[x.id] + '">' + (saved[x.id] ? "في رحلتي ✓" : "أضيفي إلى رحلتي") + "</button></div></article>";
          }).join("") + "</div></section>";
        }).join("");
      }
      $("#xq").addEventListener("input", draw); $("#xSkill").addEventListener("change", draw);
      $("#xList").addEventListener("click", function (e) {
        var b = e.target.closest("[data-add]"); if (!b) return; var s = J.get(), id = b.dataset.add;
        if (s[id]) { delete s[id]; toast("أزيل من رحلتي"); } else { s[id] = "plan"; toast("أضيف إلى رحلتي في هذا المتصفح"); }
        J.set(s); b.setAttribute("aria-pressed", !!s[id]); b.textContent = s[id] ? "في رحلتي ✓" : "أضيفي إلى رحلتي";
      });
      draw();
    },
    journey: function () {
      var ST = { "": "غير مضاف", plan: "أخطط له", done: "أنهيته" };
      function text() {
        var s = J.get(), sum = { plan: 0, done: 0 }, out = { plan: [], done: [] };
        D.external.forEach(function (x) { if (s[x.id]) { sum[s[x.id]] += x.hours; out[s[x.id]].push("- " + x.title + " (" + x.hours + " ساعات تدريبية)"); } });
        return { sum: sum, any: out.plan.length + out.done.length, text: "رحلتي التدريبية (قائمة شخصية غير رسمية)\n\nأنهيته: " + sum.done + " ساعة\n" + (out.done.join("\n") || "- لا شيء بعد") + "\n\nأخطط له: " + sum.plan + " ساعة\n" + (out.plan.join("\n") || "- لا شيء بعد") };
      }
      function sums() { var t = text(); $("#jSum").innerHTML = "<div><b>" + t.sum.done + "</b>ساعة أنهيتها</div><div><b>" + t.sum.plan + "</b>ساعة أخطط لها</div>"; $("#jCopy").disabled = $("#jClear").disabled = !t.any; }
      function draw() {
        var s = J.get();
        $("#jList").innerHTML = D.external.map(function (x) { return '<li><div><strong>' + esc(x.title) + '</strong><span class="hint">' + esc(D.providers[x.group].platform) + "، " + (x.hours === 2 ? "ساعتان" : x.hours + (x.hours <= 10 ? " ساعات" : " ساعة")) + '</span></div><div><label class="sr" for="j-' + x.id + '">حالة ' + esc(x.title) + '</label><select id="j-' + x.id + '" data-id="' + x.id + '">' + Object.keys(ST).map(function (k) { return '<option value="' + k + '"' + ((s[x.id] || "") === k ? " selected" : "") + ">" + ST[k] + "</option>"; }).join("") + "</select></div></li>"; }).join(""); sums();
      }
      $("#jList").addEventListener("change", function (e) { var s = J.get(); if (e.target.value) s[e.target.dataset.id] = e.target.value; else delete s[e.target.dataset.id]; J.set(s); sums(); });
      $("#jCopy").addEventListener("click", function () { copy(text().text); });
      $("#jClear").addEventListener("click", function () { if (confirm("مسح قائمة رحلتي من هذا المتصفح؟")) { J.set({}); draw(); toast("مُسحت القائمة"); } });
      draw();
    },
    library: function () {
      options($("#lSkill"), D.library.map(function (x) { return x.skill; })); options($("#lOrg"), D.library.map(function (x) { return x.org; }));
      function draw() {
        var q = $("#lq").value, s = $("#lSkill").value, o = $("#lOrg").value;
        var list = D.library.filter(function (x) { return (!s || x.skill === s) && (!o || x.org === o) && L.matches([x.title, x.brief, x.org, x.skill, x.type].join(" "), q); });
        $("#lCount").textContent = list.length ? countText(list.length, "مرجع واحد", "مرجعان", "مراجع", "مرجعًا") : "لا مراجع بهذه التصفية. وسّعي الاختيار أو امسحي كلمة البحث.";
        $("#lList").innerHTML = list.map(function (x) { return '<li id="' + x.id + '"><div><h3>' + link(x.url, x.title) + "</h3><p>" + esc(x.brief) + "</p></div><dl><dt>الجهة</dt><dd>" + esc(x.org) + "</dd><dt>النوع</dt><dd>" + esc(x.type) + "</dd><dt>المهارة</dt><dd>" + esc(x.skill) + "</dd><dt>آخر مراجعة</dt><dd>" + dateAr(x.checked) + "</dd></dl></li>"; }).join("");
      }
      ["lq", "lSkill", "lOrg"].forEach(function (i) { $("#" + i).addEventListener("input", draw); }); draw();
    },
    videos: function () {
      var track = "", box = $("#vTrack");
      box.innerHTML = '<button type="button" data-v="" aria-pressed="true">الكل</button>' + D.videoTracks.map(function (t) { return '<button type="button" data-v="' + t + '" aria-pressed="false">' + t + "</button>"; }).join("");
      var ART = ['<circle cx="160" cy="180" r="120" fill="#E7D4DC"/><circle cx="160" cy="180" r="70" fill="#A56E83"/>', '<path d="M60 180v-60a26 26 0 0 1 52 0v60zM134 180V80a26 26 0 0 1 52 0v100zM208 180v-86a26 26 0 0 1 52 0v86z" fill="#A56E83"/><path d="M134 180V80a26 26 0 0 1 52 0v100z" fill="#58747F"/>', '<path d="M160 180c0-80 34-130 110-140 6 90-34 134-110 140z" fill="#A56E83"/><path d="M160 180c-4-60-34-94-104-100 2 60 34 94 104 100z" fill="#58747F"/>', '<path d="M60 180a100 100 0 0 1 100-100v100zM160 80a100 100 0 0 1 100 100H160z" fill="#fff"/><path d="M160 180a70 70 0 0 1 70-70v70z" fill="#58747F"/><path d="M90 180a70 70 0 0 1 70-70v70z" fill="#A56E83"/>', '<path d="M50 180a110 110 0 0 1 220 0h-34a76 76 0 0 0-152 0z" fill="#58747F"/><path d="M106 180a54 54 0 0 1 108 0z" fill="#A56E83"/>'];
      function draw() {
        var q = $("#vq").value, list = D.videos.filter(function (v) { return (!track || v.track === track) && L.matches([v.title, v.org, v.track, v.skill].join(" "), q); });
        $("#vCount").textContent = list.length ? countText(list.length, "فيديو واحد", "فيديوهان", "فيديوهات", "فيديو") : "لا فيديوهات بهذه التصفية. اختاري «الكل» أو امسحي كلمة البحث.";
        $("#vList").innerHTML = list.map(function (v) { return '<li class="video" id="' + v.id + '"><div class="frame"><button class="play" type="button" data-id="' + v.id + '" aria-label="تشغيل: ' + esc(v.title) + '"><svg class="art" viewBox="0 0 320 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + ART[D.videoTracks.indexOf(v.track)] + '</svg><span class="cue">تشغيل <span class="ltr">' + v.time + "</span></span></button></div><h3>" + esc(v.title) + "</h3><p>" + esc(v.org) + ". المهارة: " + esc(v.skill) + (v.lang ? ". " + esc(v.lang) : "") + ".</p>" + link("https://www.youtube.com/watch?v=" + v.id, "مشاهدة في يوتيوب") + "</li>"; }).join("");
      }
      segmented(box, function (v) { track = v; draw(); }); $("#vq").addEventListener("input", draw);
      $("#vList").addEventListener("click", function (e) {
        var b = e.target.closest(".play"); if (!b) return; var f = document.createElement("iframe");
        f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.id + "?autoplay=1&rel=0"; f.title = b.getAttribute("aria-label").replace("تشغيل: ", ""); f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
        b.replaceWith(f); f.focus();
      });
      $("#vChannels").innerHTML = D.channels.map(function (c) { return "<li>" + link(c.url, c.title) + "</li>"; }).join(""); draw();
    },
    studio: function () {
      $("#aiTools").innerHTML = D.aiTools.map(function (t) { return "<li><div><h3>" + link(t.url, t.name) + "</h3><p>" + esc(t.use) + "</p></div><p>" + esc(t.access) + "</p></li>"; }).join("");
      var f = $("#bForm"), out = $("#bOut");
      $("#bTask").innerHTML = D.prompts.map(function (p, i) { return '<option value="' + i + '">' + esc(p.title) + "</option>"; }).join("");
      function vals() { return { subject: $("#bSubject").value.trim(), grade: $("#bGrade").value, topic: $("#bTopic").value.trim(), outcome: $("#bOutcome").value.trim(), needs: $("#bNeeds").value.trim() }; }
      function setErr(id, msg) { var i = $("#" + id), e = $("#" + id + "Err"); i.setAttribute("aria-invalid", !!msg); e.textContent = msg || ""; return !!msg; }
      f.addEventListener("submit", function (e) {
        e.preventDefault(); var v = vals(), p = D.prompts[$("#bTask").value], needsReq = p.inputs.indexOf("[المتطلبات]") >= 0;
        var bad = [setErr("bSubject", v.subject ? "" : "اكتبي المادة."), setErr("bTopic", v.topic ? "" : "اكتبي موضوع الدرس."), setErr("bOutcome", v.outcome || p.inputs.indexOf("[الناتج]") < 0 ? "" : "اكتبي ناتج التعلم الذي تريدين تحقيقه."), setErr("bNeeds", v.needs || !needsReq ? "" : "هذه المهمة تحتاج تفاصيل: " + p.inputs.match(/([^.]*?):?\s*\[المتطلبات\]/)[1].trim() + ".")];
        if (bad.indexOf(true) >= 0) { $("[aria-invalid=true]", f).focus(); return; }
        out.value = D.composePrompt(p, v); $("#bCopy").disabled = false; toast("الأمر جاهز للمراجعة والنسخ"); if (innerWidth < 980) $("#bResult").scrollIntoView();
      });
      f.addEventListener("reset", function () { out.value = ""; $("#bCopy").disabled = true; ["bSubject", "bTopic", "bOutcome", "bNeeds"].forEach(function (i) { setErr(i, ""); }); });
      $("#bSample").addEventListener("click", function () { f.reset(); $("#bTask").value = 2; $("#bSubject").value = "العلوم"; $("#bGrade").value = "الرابع الابتدائي"; $("#bTopic").value = "حالات المادة"; $("#bOutcome").value = "تقارن الطالبة بين حالات المادة الثلاث من حيث الشكل والحجم"; $("#bNeeds").value = "استخدام خامات متوفرة في الصف، والعمل في مجموعات ثلاثية"; f.requestSubmit(); });
      $("#bCopy").addEventListener("click", function () { copy(out.value); });
      options($("#kKind"), D.prompts.map(function (p) { return p.kind; }));
      var FT = [["الدور", "role"], ["السياق", "context"], ["المدخلات", "inputs"], ["القيود", "limits"], ["المخرج", "output"], ["معايير المراجعة", "review"]];
      function draw() {
        var k = $("#kKind").value, n = 0;
        $("#pList").innerHTML = D.prompts.map(function (p, i) { if (k && p.kind !== k) return ""; n++; return '<details class="prompt" id="prompt-' + (i + 1) + '"><summary>' + esc(p.title) + "<small>" + esc(p.kind) + '</small></summary><div class="body"><dl>' + FT.map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + esc(p[x[1]]) + "</dd>"; }).join("") + '</dl><div class="btn-row"><button class="btn sm" type="button" data-copy="' + i + '">نسخ الأمر</button><button class="btn quiet sm" type="button" data-fill="' + i + '">تعبئته في المصمم</button></div></div></details>'; }).join("");
        $("#kCount").textContent = countText(n, "أمر واحد", "أمران", "أوامر", "أمرًا");
      }
      $("#kKind").addEventListener("change", draw);
      $("#pList").addEventListener("click", function (e) { var c = e.target.closest("[data-copy]"), g = e.target.closest("[data-fill]"); if (c) copy(D.composePrompt(D.prompts[c.dataset.copy])); if (g) { $("#bTask").value = g.dataset.fill; $("#builder").scrollIntoView(); $("#bSubject").focus({ preventScroll: true }); } });
      draw();
    }
  };
  var pg = pages[document.body.dataset.page]; if (pg) pg();
  window.addEventListener("hashchange", function () { if (document.body.dataset.page !== "tools") jumpToHash(); });
  if (document.body.dataset.page !== "tools") { jumpToHash(); if (document.fonts && location.hash) document.fonts.ready.then(jumpToHash); }
})();
