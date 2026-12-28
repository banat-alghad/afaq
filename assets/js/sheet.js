/* صفحة المخرج الرسمية: توزع المحتوى على صفحات A4 بديباجة المدرسة، ثم تطبعها أو تنزّلها PDF.
   كل شيء يتم داخل المتصفح، ولا يُرسل أي محتوى. تصميم الصفحة: assets/img/letterhead.webp وقسم «الصفحة الرسمية» في site.css */
(function () {
  "use strict";
  var HEAD = "assets/img/letterhead.webp", DPI = 200, SPLIT = { DIV: 1, TABLE: 1, TBODY: 1, UL: 1, OL: 1 };
  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  /* ---------- توزيع المحتوى على الصفحات ---------- */
  function build(src, title) {
    var old = document.getElementById("a4host"); if (old) old.remove();
    var host = el("div"); host.id = "a4host"; host.setAttribute("aria-hidden", "true"); host.dir = "rtl"; document.body.appendChild(host);
    var copy = src.cloneNode(true), body, cur, open = [], sign = copy.querySelector(".sign"); if (sign) sign.remove();
    copy.querySelectorAll("img,script,style,iframe,video,object").forEach(function (x) { x.remove(); });
    copy.querySelectorAll("table").forEach(function (t) { t.style.minWidth = "0"; });
    copy.querySelectorAll("ol").forEach(function (o) { Array.prototype.forEach.call(o.children, function (li, i) { li.value = i + 1; }); });
    copy.querySelectorAll("[id]").forEach(function (x) { x.removeAttribute("id"); });
    function shell(w) { var c = w.cloneNode(false); if (w.tagName === "TABLE" && w.tHead) c.appendChild(w.tHead.cloneNode(true)); return c; }
    function bare(e) { return e.tagName === "TABLE" ? !e.querySelector("tbody tr") : !e.children.length && !e.textContent.trim(); }
    function over() { return body.scrollHeight > body.clientHeight + 1; }
    function page() {
      var carry = [], c = cur, last;
      if (body) {
        while (c !== body) { var up = c.parentElement; if (bare(c)) c.remove(); c = up; }
        while ((last = body.lastElementChild) && /^H[1-6]$/.test(last.tagName) && body.children.length > 1) { carry.unshift(last); last.remove(); }
      }
      var p = el("section", sign ? "a4 signed" : "a4"), im = el("img"); im.src = HEAD; im.alt = ""; p.appendChild(im); body = el("div", "a4-body doc"); p.appendChild(body); host.appendChild(p);
      carry.forEach(function (x) { body.appendChild(x); }); cur = body;
      open.forEach(function (w) { var n = shell(w); cur.appendChild(n); cur = n; });
    }
    function fresh() { var c = cur; while (c !== body) { if (c.tagName === "TABLE" ? c.querySelector("tbody tr") : c.children.length > (c.tagName === "TBODY" ? 0 : 1)) return false; c = c.parentElement; } return Array.prototype.every.call(body.children, function (x) { return /^H[1-6]$/.test(x.tagName) || x.contains(cur); }); }
    function shrink() { var s = 15; while (over() && s > 8) { s -= .5; body.style.fontSize = s + "pt"; } }
    function place(node) {
      if (node.nodeType === 3 && !node.textContent.trim()) return;
      if (node.nodeType !== 1 && node.nodeType !== 3) return;
      if (node.nodeType === 3) { var w = el("p"); w.textContent = node.textContent; node = w; }
      if (node.tagName === "THEAD") return;
      var c = node.cloneNode(true); cur.appendChild(c); if (!over()) return;
      c.remove();
      if (SPLIT[node.tagName] && node.children.length && !node.classList.contains("stats")) {
        var before = cur, depth = open.length, s = shell(node); cur.appendChild(s); cur = s; open.push(node);
        Array.prototype.forEach.call(node.childNodes, place);
        open.length = depth; cur = body === before || body.contains(before) ? before : (function () { var x = body.lastElementChild; if (!depth) return body; for (var i = 1; i < depth; i++) x = x.lastElementChild; return x; })();
        return;
      }
      if (!fresh()) page();
      cur.appendChild(c); if (!over()) return;
      if (!/^(P|LI|DIV)$/.test(c.tagName)) return shrink();
      /* فقرة أطول من صفحة: توزع كلماتها على صفحات متتالية */
      var words = c.textContent.trim().split(/\s+/), lo, hi, mid; c.remove();
      while (words.length) {
        var part = node.cloneNode(false); cur.appendChild(part); lo = 1; hi = words.length;
        while (lo < hi) { mid = Math.ceil((lo + hi) / 2); part.textContent = words.slice(0, mid).join(" "); if (over()) hi = mid - 1; else lo = mid; }
        part.textContent = words.slice(0, lo).join(" "); words = words.slice(lo); if (words.length) page();
      }
    }
    page();
    /* إن كان المحتوى يتسع لصفحة واحدة بخط أصغر قليلًا فلا داعي لصفحة ثانية */
    body.innerHTML = copy.innerHTML; for (var s = 15; over() && s > 12; ) { s -= .5; body.style.fontSize = s + "pt"; }
    if (over()) { host.innerHTML = ""; body = null; cur = null; page(); Array.prototype.forEach.call(copy.childNodes, place); }
    var P = host.querySelectorAll(".a4"); if (P.length > 1) P.forEach(function (p, i) { var n = el("p", "a4-no"); n.textContent = "صفحة " + (i + 1) + " من " + P.length; p.appendChild(n); });
    /* الاسمان في موضع ثابت أسفل الصفحة الأخيرة */
    if (sign) { sign.classList.add("doc", "a4-sign"); P[P.length - 1].appendChild(sign); }
    host.dataset.title = title; return host;
  }
  function ready(host) {
    var imgs = Array.prototype.map.call(host.querySelectorAll("img"), function (i) { return i.decode ? i.decode() : new Promise(function (r) { i.onload = r; }); });
    return Promise.all(imgs);
  }
  function fonts() { var f = '15px "Afaq Naskh"'; return document.fonts ? Promise.all([document.fonts.load(f, "أ1"), document.fonts.load("700 " + f, "أ1")]).catch(function () {}) : Promise.resolve(); }

  /* ---------- رسم الصفحة كما تظهر ---------- */
  function draw(page) {
    var o = page.getBoundingClientRect(), cv = el("canvas"); cv.width = Math.round(210 / 25.4 * DPI); cv.height = Math.round(297 / 25.4 * DPI);
    var x = cv.getContext("2d"), Z = cv.width / o.width; x.scale(Z, Z); x.fillStyle = "#fff"; x.fillRect(0, 0, o.width, o.height); x.imageSmoothingQuality = "high"; x.drawImage(page.querySelector("img"), 0, 0, o.width, o.height);
    function box(r, rad) { rad = Math.min(rad, r.width / 2, r.height / 2); var a = r.left - o.left, b = r.top - o.top, c = a + r.width, d = b + r.height; x.beginPath(); x.moveTo(a + rad, b); x.arcTo(c, b, c, d, rad); x.arcTo(c, d, a, d, rad); x.arcTo(a, d, a, b, rad); x.arcTo(a, b, c, b, rad); x.closePath(); }
    function font(cs) { x.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily; x.fillStyle = cs.color; x.direction = cs.direction; x.textAlign = "left"; x.textBaseline = "alphabetic"; }
    function base(r) { var m = x.measureText("أ"), a = m.fontBoundingBoxAscent || 3, d = m.fontBoundingBoxDescent || 1; return r.top - o.top + r.height * a / (a + d); }
    /* الاتجاه يتبع آخر حرف قبل الكلمة، كي تظهر الأرقام والنسب كما في الصفحة */
    function mark(before) { for (var i = before.length - 1; i >= 0; i--) { if (/[\u0621-\u064A\u066E-\u06D3]/.test(before[i])) return "\u061C"; if (/[A-Za-z]/.test(before[i])) return "\u200E"; } return ""; }
    function text(n, cs) {
      var s = n.textContent, re = /\S+/g, m, g = document.createRange(), blk = n.parentElement.closest("p,li,td,th,h4,h5,div,section") || n.parentElement, pre = document.createRange(); font(cs); pre.setStart(blk, 0);
      while ((m = re.exec(s))) {
        g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); var rs = Array.prototype.filter.call(g.getClientRects(), function (r) { return r.width > .1; }); if (!rs.length) continue;
        pre.setEnd(n, m.index); var L = mark(pre.toString()), tops = rs.map(function (r) { return Math.round(r.top); }), one = tops.every(function (t) { return Math.abs(t - tops[0]) < 3; });
        if (one) { x.fillText(L + m[0], Math.min.apply(null, rs.map(function (r) { return r.left; })) - o.left, base(rs[0])); continue; }
        /* كلمة أطول من السطر */
        for (var i = 0, a = 0, last = null; i <= m[0].length; i++) { var q = null; if (i < m[0].length) { g.setStart(n, m.index + i); g.setEnd(n, m.index + i + 1); q = g.getBoundingClientRect(); } if (last && (!q || Math.abs(q.top - last.top) > 3)) { g.setStart(n, m.index + a); g.setEnd(n, m.index + i); var b = g.getBoundingClientRect(); x.fillText(L + m[0].slice(a, i), b.left - o.left, base(b)); a = i; } last = q; }
      }
    }
    function svg(e) { e.querySelectorAll("rect,line,text").forEach(function (c) { var r = c.getBoundingClientRect(), cs = getComputedStyle(c); if (c.tagName === "text") { x.font = cs.fontWeight + " " + parseFloat(cs.fontSize) * e.getBoundingClientRect().width / e.viewBox.baseVal.width + "px " + cs.fontFamily; x.fillStyle = cs.fill; x.direction = cs.direction; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillText(c.textContent, r.left - o.left + r.width / 2, base(r)); } else { x.fillStyle = c.tagName === "line" ? cs.stroke : cs.fill; x.fillRect(r.left - o.left, r.top - o.top, r.width, Math.max(r.height, 1)); } }); }
    function side(w, st, col, a, b, c, d) { if (!w || st === "none") return; x.strokeStyle = col; x.lineWidth = w; x.setLineDash(st === "dashed" ? [w * 3, w * 3] : []); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.setLineDash([]); }
    function walk(e) {
      if (e.tagName.toLowerCase() === "svg") return svg(e);
      var cs = getComputedStyle(e), r = e.getBoundingClientRect(), rad = parseFloat(cs.borderTopLeftRadius) || 0, W = ["Top", "Right", "Bottom", "Left"].map(function (s) { return cs["border" + s + "Style"] === "none" ? 0 : parseFloat(cs["border" + s + "Width"]); });
      if (!/^rgba\(.*, 0\)$|^transparent$/.test(cs.backgroundColor)) { x.fillStyle = cs.backgroundColor; if (cs.boxShadow !== "none") { x.shadowColor = "rgba(0,0,0,.32)"; x.shadowBlur = 5 * Z; x.shadowOffsetY = 2.2 * Z; } box(r, rad); x.fill(); x.shadowColor = "transparent"; }
      var a = r.left - o.left, b = r.top - o.top, c = a + r.width, d = b + r.height;
      if (rad && W[0] && W[0] === W[2]) { x.strokeStyle = cs.borderTopColor; x.lineWidth = W[0]; x.setLineDash(cs.borderTopStyle === "dashed" ? [W[0] * 3, W[0] * 3] : []); box({ left: r.left + W[0] / 2, top: r.top + W[0] / 2, width: r.width - W[0], height: r.height - W[0] }, rad); x.stroke(); x.setLineDash([]); }
      else { side(W[0], cs.borderTopStyle, cs.borderTopColor, a, b, c, b); side(W[1], cs.borderRightStyle, cs.borderRightColor, c, b, c, d); side(W[2], cs.borderBottomStyle, cs.borderBottomColor, a, d, c, d); side(W[3], cs.borderLeftStyle, cs.borderLeftColor, a, b, a, d); }
      if (e.tagName === "LI") { var g = document.createRange(); g.selectNodeContents(e); var f = g.getClientRects()[0]; if (f) { font(cs); x.fillText(e.parentElement.tagName === "OL" ? e.value + "." : "•", c + parseFloat(cs.fontSize) * .35, base(f)); } }
      Array.prototype.forEach.call(e.childNodes, function (n) { if (n.nodeType === 1) walk(n); else if (n.nodeType === 3 && n.textContent.trim()) text(n, cs); });
    }
    page.querySelectorAll(".a4-body,.a4-sign").forEach(walk);
    var no = page.querySelector(".a4-no"); if (no) text(no.firstChild, getComputedStyle(no));
    return cv;
  }

  /* ---------- كتابة ملف PDF ---------- */
  function pdf(pages, title) {
    var parts = [], len = 0, at = [], enc = new TextEncoder();
    function add(s) { var b = typeof s === "string" ? enc.encode(s) : s; parts.push(b); len += b.length; }
    function obj(n, s, bin) { at[n] = len; add(n + " 0 obj\n" + s); if (bin) { add("stream\n"); add(bin); add("\nendstream"); } add("\nendobj\n"); }
    var hex = "FEFF" + Array.prototype.map.call(title, function (c) { return ("000" + c.charCodeAt(0).toString(16)).slice(-4); }).join(""), n = pages.length;
    add("%PDF-1.4\n"); add(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj(1, "<</Type/Catalog/Pages 2 0 R/Lang(ar)/ViewerPreferences<</Direction/R2L/DisplayDocTitle true>>>>");
    obj(2, "<</Type/Pages/Count " + n + "/Kids[" + pages.map(function (_, i) { return 4 + i * 3 + " 0 R"; }).join(" ") + "]>>");
    obj(3, "<</Title<" + hex + ">>>");
    pages.forEach(function (p, i) {
      var k = 4 + i * 3, c = "q 595.28 0 0 841.89 0 0 cm /I Do Q";
      obj(k, "<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Contents " + (k + 1) + " 0 R/Resources<</XObject<</I " + (k + 2) + " 0 R>>>>>>");
      obj(k + 1, "<</Length " + c.length + ">>\n", enc.encode(c));
      obj(k + 2, "<</Type/XObject/Subtype/Image/Width " + p.w + "/Height " + p.h + "/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length " + p.data.length + ">>\n", p.data);
    });
    var x = len, N = 4 + n * 3; add("xref\n0 " + N + "\n0000000000 65535 f \n"); for (var i = 1; i < N; i++) add(("000000000" + at[i]).slice(-10) + " 00000 n \n");
    add("trailer\n<</Size " + N + "/Root 1 0 R/Info 3 0 R>>\nstartxref\n" + x + "\n%%EOF");
    return new Blob(parts, { type: "application/pdf" });
  }
  function jpeg(cv) { var s = atob(cv.toDataURL("image/jpeg", .92).split(",")[1]), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return { w: cv.width, h: cv.height, data: b }; }

  window.AfaqSheet = {
    download: function (src, title) {
      return fonts().then(function () { var h = build(src, title); return ready(h).then(function () {
        var blob = pdf(Array.prototype.map.call(h.querySelectorAll(".a4"), function (p) { return jpeg(draw(p)); }), title); h.remove();
        var a = el("a"), u = URL.createObjectURL(blob); a.href = u; a.download = title.replace(/\s*:\s*/g, " - ").replace(/[\\/*?"<>|]+/g, " ") + ".pdf"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      }, function (e) { h.remove(); throw e; }); });
    },
    print: function (src, title) {
      return fonts().then(function () { var h = build(src, title); return ready(h).then(function () {
        var st = el("style"), t = document.title; st.textContent = "@page{size:A4;margin:0}"; document.head.appendChild(st); document.body.classList.add("print-a4"); document.title = title;
        window.addEventListener("afterprint", function done() { window.removeEventListener("afterprint", done); st.remove(); h.remove(); document.body.classList.remove("print-a4"); document.title = t; }); window.print();
      }, function (e) { h.remove(); throw e; }); });
    }
  };
})();
