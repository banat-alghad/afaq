/* منطق الأدوات: دوال خالصة لا تتعامل مع الصفحة ولا تحفظ شيئًا. */
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else root.AfaqLogic = make();
})(typeof self !== "undefined" ? self : this, function () {
  var EPS = 1e-9;

  function toLatinDigits(s) {
    return String(s).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x0660; })
      .replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x06F0; })
      .replace(/٫/g, ".").replace(/٪/g, "%").replace(/[−–]/g, "-")
      .replace(/[\u200e\u200f\u061c]/g, "");
  }
  function toNumber(s) {
    var t = toLatinDigits(s == null ? "" : s).trim().replace(/%$/, "").trim();
    return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? parseFloat(t) : NaN;
  }
  /* الفواصل المقبولة: الفاصلة العربية واللاتينية والمنقوطة والمسافة والسطر الجديد. */
  function parseScores(text) {
    var values = [], invalid = [];
    toLatinDigits(text || "").split(/[\s,،;؛|]+/).forEach(function (tok) {
      if (!tok) return;
      var n = toNumber(tok);
      if (isNaN(n)) invalid.push(tok); else values.push(n);
    });
    return { values: values, invalid: invalid };
  }
  function round(n, d) { var p = Math.pow(10, d == null ? 1 : d); return Math.round((n + EPS) * p) / p; }

  function analyzeScores(text, totalIn, thresholdIn) {
    var errors = [], total = toNumber(totalIn), threshold = toNumber(thresholdIn), p = parseScores(text);
    if (!(total > 0)) errors.push({ field: "total", msg: "اكتبي درجة كلية أكبر من صفر." });
    if (!(threshold > 0 && threshold <= 100)) errors.push({ field: "threshold", msg: "حد الإتقان نسبة أكبر من 0 ولا تتجاوز 100." });
    if (p.invalid.length) errors.push({ field: "scores", msg: "قيم غير رقمية: " + p.invalid.join("، ") + ". اكتبي أرقامًا فقط دون أسماء." });
    if (!p.values.length && !p.invalid.length) errors.push({ field: "scores", msg: "أدخلي درجة واحدة على الأقل." });
    var neg = p.values.filter(function (v) { return v < 0; });
    if (neg.length) errors.push({ field: "scores", msg: "لا تُقبل الدرجات السالبة: " + neg.join("، ") + "." });
    if (total > 0) {
      var over = p.values.filter(function (v) { return v > total; });
      if (over.length) errors.push({ field: "scores", msg: "درجات تتجاوز الدرجة الكلية (" + total + "): " + over.join("، ") + "." });
    }
    if (errors.length) return { ok: false, errors: errors };
    var pct = p.values.map(function (v) { return v / total * 100; });
    var sum = p.values.reduce(function (a, b) { return a + b; }, 0), n = p.values.length;
    var mastered = pct.filter(function (x) { return x + EPS >= threshold; }).length;
    var bins = [["أقل من 50", -1, 50], ["50 – 59", 50, 60], ["60 – 69", 60, 70], ["70 – 79", 70, 80], ["80 – 89", 80, 90], ["90 – 100", 90, 101]]
      .map(function (b) { return { label: b[0], count: pct.filter(function (x) { return x + EPS >= b[1] && x + EPS < b[2]; }).length }; });
    return { ok: true, count: n, total: total, threshold: threshold, values: p.values, percents: pct,
      mean: round(sum / n, 2), meanPercent: round(sum / n / total * 100), mastered: mastered, masteryRate: round(mastered / n * 100),
      min: Math.min.apply(null, p.values), max: Math.max.apply(null, p.values), bins: bins };
  }
  function scoresCsv(r) {
    var rows = [["م", "الدرجة", "النسبة %", "بلغت حد الإتقان"]];
    r.values.forEach(function (v, i) { rows.push([i + 1, v, round(r.percents[i]), r.percents[i] + EPS >= r.threshold ? "نعم" : "لا"]); });
    rows.push([], ["العدد", r.count], ["الدرجة الكلية", r.total], ["حد الإتقان %", r.threshold], ["المتوسط %", r.meanPercent], ["عدد المتقنات", r.mastered], ["نسبة الإتقان %", r.masteryRate]);
    return "\ufeff" + rows.map(function (x) { return x.join(","); }).join("\r\n");
  }

  /* توزيع عدد صحيح على أوزان بحيث يساوي المجموع الهدف تمامًا (أكبر البواقي). */
  function distribute(total, weights) {
    var n = weights.length, w = weights.map(function (x) { return x > 0 ? x : 0; });
    var s = w.reduce(function (a, b) { return a + b; }, 0);
    if (!n) return [];
    if (!s) { w = w.map(function () { return 1; }); s = n; }
    var floor1 = total >= n ? 1 : 0, rest = total - floor1 * n;
    var raw = w.map(function (x) { return x / s * total; });
    var over = raw.map(function (x) { return Math.max(0, x - floor1); });
    var os = over.reduce(function (a, b) { return a + b; }, 0) || 1;
    var exact = over.map(function (x) { return x / os * rest; });
    var out = exact.map(function (x) { return Math.floor(x + EPS); });
    var left = rest - out.reduce(function (a, b) { return a + b; }, 0);
    exact.map(function (x, i) { return { i: i, f: x - out[i] }; }).sort(function (a, b) { return b.f - a.f || a.i - b.i; })
      .slice(0, left).forEach(function (o) { out[o.i]++; });
    return out.map(function (x) { return x + floor1; });
  }
  function planStatus(duration, minutes) {
    var sum = minutes.reduce(function (a, b) { return a + (b || 0); }, 0);
    return { sum: sum, diff: sum - duration, ok: sum === duration };
  }

  var VERBS = {
    "التذكر": ["تذكر", "تعدد", "تسمي", "تحدد", "تسترجع"],
    "الفهم": ["تشرح", "تلخص", "تصنف", "تعطي مثالًا على", "تعبر بأسلوبها عن"],
    "التطبيق": ["تطبق", "تحسب", "تستخدم", "تحل", "توظف"],
    "التحليل": ["تقارن بين", "تميز بين", "تحلل", "تستنتج", "تربط بين"],
    "التقويم": ["تبرر", "تنقد", "تقيّم", "تدافع عن", "تختار مع التعليل"],
    "الإبداع": ["تصمم", "تؤلف", "تقترح", "تبتكر", "تركب"]
  };
  var VAGUE = ["تفهم", "تعرف", "تدرك", "تعي", "تستوعب", "تتعلم", "تلم"];
  function buildObjective(v) {
    var c = function (s) { return String(s || "").trim().replace(/[.،\s]+$/, ""); };
    var errors = [], warnings = [];
    if (!c(v.verb)) errors.push({ field: "verb", msg: "اختاري فعلًا سلوكيًا." });
    if (!c(v.topic)) errors.push({ field: "topic", msg: "اكتبي المحتوى الذي ستتعامل معه الطالبة." });
    if (errors.length) return { ok: false, errors: errors };
    if (VAGUE.indexOf(c(v.verb).split(/\s+/)[0]) >= 0) warnings.push("الفعل «" + c(v.verb) + "» لا يُلاحظ مباشرة. اختاري فعلًا من البنك مثل: " + (VERBS[v.level] || VERBS["الفهم"]).slice(0, 3).join("، ") + ".");
    if (!c(v.criterion)) warnings.push("معيار النجاح ناقص: كيف ستعرفين أن الهدف تحقق؟ أضيفي عددًا أو نسبة أو وصفًا واضحًا.");
    if (!c(v.condition)) warnings.push("شرط الأداء غير مذكور: ما الأداة أو الموقف الذي ستعمل فيه الطالبة؟");
    var parts = c(v.verb).split(/\s+/);
    var text = "أن " + parts[0] + " الطالبة " + (parts.length > 1 ? parts.slice(1).join(" ") + " " : "") + c(v.topic);
    if (c(v.condition)) text += "، " + c(v.condition);
    if (c(v.criterion)) text += "، " + c(v.criterion);
    return { ok: true, text: text + ".", warnings: warnings, complete: !warnings.length };
  }

  function weightStatus(weights) {
    var s = round(weights.reduce(function (a, b) { return a + (b || 0); }, 0), 2);
    return { sum: s, ok: Math.abs(s - 100) < 0.001 && weights.every(function (w) { return w > 0; }) };
  }
  function prioritize(tasks) {
    var q = { doNow: [], schedule: [], delegate: [], drop: [] };
    tasks.forEach(function (t) { q[t.important ? (t.urgent ? "doNow" : "schedule") : (t.urgent ? "delegate" : "drop")].push(t.text); });
    q.order = q.doNow.concat(q.schedule, q.delegate, q.drop);
    return q;
  }
  function remedialWeeks(weeks) {
    var w = Math.floor(weeks), out = [];
    for (var i = 1; i <= w; i++) {
      out.push(w === 1 ? "نمذجة ثم ممارسة مدعومة ثم تحقق" : i === 1 ? "نمذجة وممارسة موجهة" : i === w ? "تحقق من معيار المتابعة وقرار الخطوة التالية" : i <= Math.ceil(w / 2) ? "ممارسة مدعومة مع تغذية راجعة فورية" : "ممارسة مستقلة في مواقف جديدة");
    }
    return out;
  }
  /* توحيد الحروف لتسهيل البحث العربي. */
  function normalize(s) {
    return toLatinDigits(s || "").toLowerCase().replace(/[\u064b-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/\s+/g, " ").trim();
  }
  function matches(hay, query) {
    var h = normalize(hay);
    return normalize(query).split(" ").filter(Boolean).every(function (w) {
      return h.indexOf(w) >= 0 || (w.length > 4 && w.indexOf("ال") === 0 && h.indexOf(w.slice(2)) >= 0);
    });
  }
  return { toLatinDigits: toLatinDigits, toNumber: toNumber, parseScores: parseScores, analyzeScores: analyzeScores, scoresCsv: scoresCsv, distribute: distribute, planStatus: planStatus, VERBS: VERBS, buildObjective: buildObjective, weightStatus: weightStatus, prioritize: prioritize, remedialWeeks: remedialWeeks, normalize: normalize, matches: matches, round: round };
});
