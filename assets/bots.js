/* Ahly bots: Q&A bot, daily summary bot, breaking-news subscription bot (web push). Plain JS, no deps. */
(function () {
  "use strict";
  if (window.__ahlyBots) return;
  window.__ahlyBots = 1;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  var AR = "ar-EG";
  var fmtDT = new Intl.DateTimeFormat(AR, { timeZone: "Africa/Cairo", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
  var fmtD = new Intl.DateTimeFormat(AR, { timeZone: "Africa/Cairo", weekday: "long", day: "numeric", month: "long" });
  var nA = function (n) { return Number(n).toLocaleString(AR); };

  function nrm(s) {
    return String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[؟?!.,،:;"'()\[\]{}\-_/\\|]+/g, " ").toLowerCase().replace(/\s+/g, " ").trim();
  }
  function has(q, words) { for (var i = 0; i < words.length; i++) { if (q.indexOf(nrm(words[i])) >= 0) return true; } return false; }

  var DATA = null, dataP = null;
  function loadData() {
    if (DATA) return Promise.resolve(DATA);
    if (!dataP) dataP = fetch("/assets/bot-data.json").then(function (r) { return r.json(); }).then(function (d) { DATA = d; return d; }).catch(function () { dataP = null; return null; });
    return dataP;
  }

  // ---------- helpers on data ----------
  function age(dob) { var d = new Date(dob), n = new Date(); var a = n.getFullYear() - d.getFullYear(); var m = n.getMonth() - d.getMonth(); if (m < 0 || (m === 0 && n.getDate() < d.getDate())) a--; return a; }
  var POS = { GK: "حارس مرمى", DF: "مدافع", MF: "لاعب وسط", FW: "مهاجم" };
  var NAT = { EGY: "مصر", MAR: "المغرب", ALG: "الجزائر", TUN: "تونس", PLE: "فلسطين", NGA: "نيجيريا", MLI: "مالي", CIV: "ساحل العاج", GHA: "غانا", SEN: "السنغال" };
  var STOP = nrm("محمد احمد علي محمود ابو عبد الله بن ابن").split(" ");

  function findPlayers(q) {
    var qt = q.split(" ");
    var squad = DATA.squad;
    var tokCount = {};
    squad.forEach(function (p) { nrm(p.ar).split(" ").forEach(function (t) { tokCount[t] = (tokCount[t] || 0) + 1; }); });
    var scored = [];
    squad.forEach(function (p) {
      var toks = nrm(p.ar).split(" ").filter(function (t) { return t.length >= 3; });
      var s = 0;
      toks.forEach(function (t) {
        var hit = qt.some(function (w) { return w === t || (w.length >= 4 && t.length >= 4 && (w.indexOf(t) === 0 || t.indexOf(w) === 0)) || w === "ال" + t; });
        if (hit) s += STOP.indexOf(t) >= 0 ? 0.4 : (tokCount[t] > 1 ? 0.8 : 2);
      });
      if (s >= 1.5 || (s >= 0.8 && toks.length > 1 && q.indexOf(toks.slice(0, 2).join(" ")) >= 0)) scored.push({ p: p, s: s });
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    if (!scored.length) return [];
    var top = scored[0].s;
    return scored.filter(function (x) { return x.s >= top - 0.01; }).map(function (x) { return x.p; });
  }
  function arName(en) { var p = DATA.squad.filter(function (x) { return x.en.indexOf(en.replace(/ \(.*\)/, "")) === 0 || en.indexOf(x.en) === 0; })[0]; return p ? p.ar : en; }

  function findOpponent(q) {
    var names = {};
    DATA.matches.forEach(function (m) { var o = m.home === "الأهلي" ? m.away : m.home; names[o] = 1; });
    DATA.upcoming.forEach(function (m) { var o = m.home === "الأهلي" ? m.away : m.home; names[o] = 1; });
    var qt = q.split(" ");
    var best = null;
    Object.keys(names).forEach(function (o) {
      var ot = nrm(o).split(" ").filter(function (t) { return t.length >= 3; });
      var hit = ot.some(function (t) { return qt.some(function (w) { return w === t || w === "ال" + t || (w.length >= 4 && t.length >= 4 && (w.indexOf(t) === 0 || t.indexOf(w) === 0)); }); });
      if (hit) best = best || o;
    });
    return best;
  }

  var sofaCache = {};
  function sofaResult(id) {
    if (sofaCache[id]) return sofaCache[id];
    sofaCache[id] = fetch("/api/sofa/event/" + id).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var e = j && j.event; if (!e || !e.status || e.status.type !== "finished") return null;
      var h = e.homeScore && e.homeScore.current, a = e.awayScore && e.awayScore.current;
      return (h == null || a == null) ? null : { h: h, a: a };
    }).catch(function () { return null; });
    return sofaCache[id];
  }

  function scoreLine(m) {
    var home = m.home === "الأهلي";
    var opp = home ? m.away : m.home;
    var us = home ? m.hs : m.as, them = home ? m.as : m.hs;
    var res = us > them ? "فاز" : us < them ? "خسر" : "تعادل";
    return { opp: opp, home: home, us: us, them: them, res: res, text: m.home + " " + nA(m.hs) + " - " + nA(m.as) + " " + m.away };
  }

  // ---------- intents ----------
  var A = {};
  function R(text, links) { return { text: text, links: links || [] }; }

  A.next = function (q, opp) {
    var now = Date.now();
    var up = DATA.upcoming.filter(function (m) { return m.start * 1000 > now - 2 * 3600e3; });
    if (opp) up = up.filter(function (m) { return m.home === opp || m.away === opp; });
    if (!up.length) return Promise.resolve(R(opp ? "مفيش ماتش قادم قدام " + opp + " في الجدول اللي عندي." : "مفيش ماتشات قادمة في الجدول اللي عندي حاليًا."));
    var list = has(q, ["الماتشات", "المباريات", "الجداول", "جدول"]) ? up.slice(0, 4) : up.slice(0, 1);
    var lines = list.map(function (m, i) {
      var when = fmtDT.format(new Date(m.start * 1000));
      var live = now >= m.start * 1000 && now < m.start * 1000 + 2 * 3600e3;
      var o = m.home === "الأهلي" ? m.away : m.home;
      var where = m.home === "الأهلي" ? "في ملعبه" : "بره ملعبه";
      var txt = m.home + " × " + m.away + "، " + when + " (بتوقيت القاهرة)، " + where + ".";
      if (live) txt += " الماتش شغال دلوقتي أو لسه مخلص، شوف شريط اللايف في الصفحة.";
      else { var ms = m.start * 1000 - now, d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5); txt += " فاضل " + (d ? nA(d) + " يوم و" : "") + nA(h) + " ساعة تقريبًا."; }
      return (list.length > 1 ? nA(i + 1) + ". " : "") + txt;
    });
    return Promise.resolve(R((list.length > 1 ? "الماتشات الجاية:\n" : "ماتش الأهلي الجاي:\n") + lines.join("\n")));
  };

  A.last = function (q, opp) {
    var now = Date.now();
    var done = DATA.matches.slice();
    var passed = DATA.upcoming.filter(function (m) { return m.start * 1000 + 3 * 3600e3 < now; });
    var pre = passed.length ? Promise.all(passed.map(function (m) { return sofaResult(m.id).then(function (r) { return r ? { id: m.id, date: new Date(m.start * 1000).toISOString(), comp: null, home: m.home, away: m.away, hs: r.h, as: r.a } : null; }); })) : Promise.resolve([]);
    return pre.then(function (extra) {
      extra.forEach(function (x) { if (x) done.push(x); });
      var missing = passed.length - extra.filter(Boolean).length;
      if (opp) done = done.filter(function (m) { return m.home === opp || m.away === opp; });
      done.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
      if (!done.length) {
        var up = DATA.upcoming.filter(function (m) { return (m.home === opp || m.away === opp) && m.start * 1000 > now; })[0];
        return R(opp ? "مالقيتش ماتش اتلعب قدام " + opp + " في بيانات الموسم اللي عندي." + (up ? " لكن فيه ماتش قدامهم يوم " + fmtD.format(new Date(up.start * 1000)) + "." : "") : "مفيش نتايج في البيانات.");
      }
      var wantMany = has(q, ["نتايج", "نتائج", "اخر ٥", "اخر 5", "اخر خمس"]);
      var list = done.slice(0, wantMany ? 5 : 1);
      var lines = list.map(function (m) {
        var s = scoreLine(m), comp = m.comp ? DATA.comps[m.comp] : "";
        return s.text + "، " + s.res + " الأهلي" + (comp ? " (" + comp + ")" : "") + "، " + fmtD.format(new Date(m.date)) + ".";
      });
      var note = (!opp && missing > 0) ? "\nفيه ماتش اتلعب بعد كده وماقدرتش أجيب نتيجته، راجع تاب ماتشات." : "";
      return R((wantMany ? "آخر النتايج:\n" : "آخر نتيجة" + (opp ? " قدام " + opp : "") + ":\n") + lines.join("\n") + note);
    });
  };

  A.table = function (q) {
    return fetch("/api/standings").then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (j) {
      var rows = (j && j.rows && j.rows.length === DATA.standings.length) ? j.rows : DATA.standings;
      var me = rows.filter(function (r) { return r.ar === "الأهلي"; })[0];
      if (!me) return R("مالقيتش الأهلي في جدول الدوري اللي عندي.");
      var lead = rows[0];
      var txt = "الأهلي في المركز " + nA(me.pos) + " في الدوري بـ " + nA(me.pts) + " نقطة (" + nA(me.p) + " لعب، " + nA(me.w) + " فوز، " + nA(me.d) + " تعادل، " + nA(me.l) + " خسارة، فارق الأهداف " + nA(me.gf - me.ga) + ").";
      if (me.pos > 1) txt += "\nالمتصدر " + lead.ar + " بـ " + nA(lead.pts) + " نقطة، يعني الفرق " + nA(lead.pts - me.pts) + " نقطة" + (lead.p !== me.p ? " (مع اختلاف عدد الماتشات)" : "") + ".";
      if (has(q, ["الترتيب كامل", "الجدول كامل", "اول ٥", "اول 5", "اعلي", "المتصدر", "ترتيب الدوري"])) txt += "\n\nأول ٥:\n" + rows.slice(0, 5).map(function (r) { return nA(r.pos) + ". " + r.ar + " " + nA(r.pts); }).join("\n");
      return R(txt);
    });
  };

  function statusOf(en) { return DATA.absences.filter(function (a) { return a.en.replace(/ \(.*\)/, "") === en || en.indexOf(a.en.replace(/ \(.*\)/, "")) === 0; })[0]; }
  function absLine(a) {
    var lvl = a.level === "out" ? "غايب" : "مشكوك فيه";
    var kind = a.kind === "suspension" ? "إيقاف" : a.kind === "injury" ? "إصابة" : "";
    return arName(a.en) + ": " + lvl + (kind ? " (" + kind + ")" : "") + (a.label ? "، " + a.label : "") + (a.expected ? "، " + a.expected : "") + ".";
  }
  A.absent = function (q) {
    var ps = findPlayers(q);
    if (ps.length === 1) {
      var p = ps[0], a = statusOf(p.en);
      return Promise.resolve(R(a ? absLine(a) + "\nآخر تحديث للبيانات: " + DATA.absAt + "." : p.ar + ": مفيش خبر إصابة أو إيقاف عنه في البيانات اللي عندي (ده مش تأكيد إنه سليم، الجهاز الطبي هو المرجع)."));
    }
    var list = DATA.absences.filter(function (a) { return a.level === "out" || a.level === "doubt"; });
    if (!list.length) return Promise.resolve(R("مفيش غيابات مسجلة دلوقتي."));
    var out = list.filter(function (a) { return a.level === "out"; }), dbt = list.filter(function (a) { return a.level === "doubt"; });
    var txt = "غيابات الأهلي (آخر تحديث " + DATA.absAt + "):\n";
    if (out.length) txt += "\nغايبين:\n" + out.map(function (a) { return "• " + absLine(a); }).join("\n");
    if (dbt.length) txt += "\n\nمشكوك فيهم:\n" + dbt.map(function (a) { return "• " + absLine(a); }).join("\n");
    return Promise.resolve(R(txt));
  };

  A.player = function (q, ps) {
    if (ps.length > 1) return Promise.resolve(R("تقصد مين فيهم؟\n" + ps.slice(0, 4).map(function (p) { return "• " + p.ar; }).join("\n")));
    var p = ps[0], st = DATA.stats[p.en];
    var txt = p.ar + ": " + (POS[p.pos] || p.pos) + "، " + nA(age(p.dob)) + " سنة، " + (NAT[p.nat] || p.nat) + (p.role ? "، " + p.role : "") + ".";
    if (st) {
      var parts = [];
      Object.keys(st).forEach(function (k) { var s = st[k]; parts.push((DATA.comps[k] || k) + ": " + nA(s.apps) + " ماتش، " + nA(s.goals) + " هدف، " + nA(s.assists) + " تمريرة حاسمة"); });
      txt += "\nإحصائيات الموسم:\n" + parts.join("\n");
    }
    var a = statusOf(p.en);
    if (a) txt += "\nالحالة: " + absLine(a);
    return Promise.resolve(R(txt));
  };

  A.scorers = function () {
    return fetch("/api/scorers").then(function (r) { return r.json(); }).then(function (d) {
      var rows = d && d.rows && d.rows.slice(0, 5);
      if (!rows || !rows.length) throw new Error("none");
      return R("هدافو الدوري المصري (آخر تحديث تلقائي):\n" + rows.map(function (r, i) { return nA(i + 1) + ". " + r.n + " (" + r.t + "): " + nA(r.g) + " هدف في " + nA(r.m) + " مباراة"; }).join("\n"));
    }).catch(function () {
      var rows = Object.keys(DATA.stats).map(function (en) { var s = DATA.stats[en], g = 0, as = 0; Object.keys(s).forEach(function (k) { g += s[k].goals || 0; as += s[k].assists || 0; }); return { en: en, g: g, a: as }; });
      var top = rows.filter(function (r) { return r.g > 0; }).sort(function (a, b) { return b.g - a.g || b.a - a.a; }).slice(0, 5);
      if (!top.length) return R("مفيش بيانات أهداف.");
      return R("أكتر اللاعيبة تسجيلًا (كل البطولات في بيانات الموقع):\n" + top.map(function (r, i) { return nA(i + 1) + ". " + arName(r.en) + ": " + nA(r.g) + " هدف و" + nA(r.a) + " تمريرة حاسمة"; }).join("\n"));
    });
  };

  A.position = function (q) {
    var pos = has(q, ["حراس", "حارس", "جول كيبر"]) ? "GK" : has(q, ["مدافع", "مدافعين", "دفاع"]) ? "DF" : has(q, ["وسط", "خط الوسط", "لاعبي الوسط"]) ? "MF" : "FW";
    var names = DATA.squad.filter(function (p) { return p.pos === pos; }).map(function (p) { return p.ar; });
    return Promise.resolve(R((pos === "GK" ? "حراس المرمى" : pos === "DF" ? "المدافعين" : pos === "MF" ? "لاعبي الوسط" : "المهاجمين") + " (" + nA(names.length) + "):\n" + names.join("، ")));
  };

  var NEWS_STOP = nrm("اخر الاخبار اخبار خبر جديد ايه في عن بتاع بتاعه الاهلي الاهلى النادي ال ايه الجديد اعرف عاوز عايز قولي هات").split(" ");
  var NOISE = /(البنك الاهلي|الجامعات الاهليه|المصرف الاهلي|الاهلي السعودي|الاهلي جده|الاهلي طرابلس|الاهلي بنغازي|الاهلي الليبي)/;
  function ago(ms) { var m = Math.round((Date.now() - ms) / 6e4); if (m < 1) return "دلوقتي"; if (m < 60) return "من " + nA(m) + " دقيقة"; var h = Math.round(m / 60); if (h < 24) return "من " + nA(h) + " ساعة"; return "من " + nA(Math.round(h / 24)) + " يوم"; }
  function cleanT(it) { var t = String(it.title || ""); t = t.replace(/\s*\|\s*[^|]{2,40}$/, ""); if (String(it.feedId || "").indexOf("gnews") === 0) t = t.replace(/\s+[-–—]\s+[^-–—]{2,40}$/, ""); return t.trim(); }
  A.news = function (q) {
    var words = q.split(" ").filter(function (w) { return w.length >= 3 && NEWS_STOP.indexOf(w) < 0; });
    return fetch("/api/news", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      var items = (j.items || []).filter(function (i) { var t = nrm(i.title); return t.indexOf("الاهلي") >= 0 && !NOISE.test(t); });
      var hits = items;
      if (words.length) hits = items.filter(function (i) { var t = nrm(i.title); return words.some(function (w) { return t.indexOf(w) >= 0 || (w.indexOf("ال") === 0 && t.indexOf(w.slice(2)) >= 0); }); });
      if (!hits.length) return R(words.length ? "مالقيتش أخبار عن \"" + words.join(" ") + "\" في آخر أخبار الموقع. جرب كلمة تانية أو اكتب \"آخر الأخبار\"." : "مفيش أخبار جديدة دلوقتي.");
      hits = hits.slice(0, 5);
      return { text: (words.length ? "آخر الأخبار عن " + words.join(" ") : "آخر أخبار الأهلي") + ":", links: hits.map(function (i) { return { t: cleanT(i), u: i.link, s: ago(i.pub) }; }) };
    }).catch(function () { return R("ماقدرتش أجيب الأخبار دلوقتي، جرب كمان شوية."); });
  };

  function summaryCard(box) {
    return fetch("/api/summary").then(function (r) { return r.json(); }).then(function (j) {
      box.textContent = "";
      if (!j.items || !j.items.length) { box.appendChild(el("p", "ab-muted", "مفيش أخبار كفاية لعمل ملخص دلوقتي.")); return; }
      var h = el("p", "ab-muted", "أهم " + nA(j.items.length) + " عناوين في آخر " + nA(j.windowHours) + " ساعة، متجمعين ومرتبين تلقائيًا (مش ملخص بالذكاء الاصطناعي). اتحدّث " + ago(j.generatedAt) + ".");
      box.appendChild(h);
      var ol = el("ol", "ab-list");
      j.items.forEach(function (i) {
        var li = el("li"), a = el("a", "ab-link", i.title); a.href = i.link; a.target = "_blank"; a.rel = "noopener noreferrer";
        li.appendChild(a); li.appendChild(el("span", "ab-meta", " · " + ago(i.pub) + (i.n > 1 ? " · اتذكر في " + nA(i.n) + " أخبار" : "")));
        ol.appendChild(li);
      });
      box.appendChild(ol);
    }).catch(function () { box.textContent = "ماقدرتش أجيب الملخص دلوقتي."; });
  }

  // ---------- routing ----------
  function answer(raw) {
    var q = nrm(raw);
    if (!q) return Promise.resolve(R("اكتب سؤالك."));
    return loadData().then(function (D) {
      if (!D) return R("ماقدرتش أحمل بيانات الموقع، جرب تاني.");
      if (has(q, ["ملخص", "لخص", "خلاصه", "الخلاصه", "اهم الاخبار", "اهم اخبار"])) return { summary: true, text: "ملخص اليوم:" };
      var opp = findOpponent(q);
      var ps = findPlayers(q);
      var matchy = has(q, ["ماتش", "مباراه", "لعب", "يلعب", "هيلعب", "المواجهه", "قدام", "ضد"]);
      if (has(q, ["هداف", "اكتر لاعب سجل", "اكثر لاعب سجل", "اكتر واحد سجل", "ماسوره"]) || (has(q, ["سجل", "اهداف"]) && has(q, ["اكتر", "اكثر", "اعلي"]))) return A.scorers();
      if (has(q, ["غايب", "غياب", "مصاب", "اصابه", "اصابات", "اصابتهم", "موقوف", "ايقاف", "جاهز", "هيلحق", "يلحق", "لسه بيعالج", "عيان"])) return A.absent(q);
      if (has(q, ["ترتيب", "المركز", "نقاط", "متصدر", "جدول الدوري", "الدوري"]) && !has(q, ["ماتش الاهلي الجاي"])) return A.table(q);
      if (has(q, ["اخر نتيجه", "اخر نتايج", "اخر نتائج", "نتيجه", "نتايج", "نتائج", "كسب", "فاز", "اتغلب", "خسر", "اتعادل", "كسبنا", "خسرنا", "اخر ماتش", "اخر مباراه"])) return A.last(q, opp);
      if (has(q, ["امتي", "ميعاد", "موعد", "الجاي", "الجايه", "القادم", "القادمه", "الجايين", "هيلعب", "بكره", "النهارده", "الليله", "جدول"]) && (matchy || opp || has(q, ["جدول"]))) return A.next(q, opp);
      if (has(q, ["حراس", "حارس", "مدافعين", "مدافع", "مهاجمين", "مهاجم", "لاعبي الوسط", "خط الوسط", "تشكيله الفريق", "قايمه اللاعيبه", "اللاعيبه", "لاعيبه الاهلي", "الفريق"]) && !ps.length) return A.position(q);
      if (ps.length) {
        if (has(q, ["اخبار", "خبر", "جديد", "اخر"])) return A.news(q);
        return A.player(q, ps);
      }
      if (has(q, ["اخبار", "خبر", "جديد", "اخر", "حصل ايه", "في ايه"])) return A.news(q);
      if (matchy || opp) return opp ? A.last(q, opp) : A.next(q, null);
      return R("مش فاهم السؤال ده لسه. أقدر أجاوب على:\n• ماتش الأهلي الجاي وميعاده\n• آخر نتيجة (وقدام فريق معين)\n• ترتيب الأهلي في الدوري\n• مين غايب أو مصاب، أو حالة لاعب بعينه\n• معلومات وإحصائيات لاعب\n• هداف الفريق\n• آخر الأخبار (وعن لاعب أو موضوع)\n• ملخص اليوم\n\nأنا بجاوب من بيانات الموقع بس، ومابخمنش.");
    });
  }

  // ---------- push ----------
  var LS = window.localStorage;
  function b64uToU8(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); var pad = "=".repeat((4 - s.length % 4) % 4); var raw = atob(s + pad); var a = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i); return a; }
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var standalone = window.navigator.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  function pushSupport() {
    if (isIOS && !standalone) return { ok: false, why: "ios-install" };
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return { ok: false, why: "unsupported" };
    return { ok: true };
  }
  function getSub() { return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }); }
  function postJSON(u, o) { return fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(o) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._status = r.status; return j; }); }); }

  function subscribe(prefs) {
    return Notification.requestPermission().then(function (perm) {
      if (perm !== "granted") throw new Error("denied");
      return fetch("/api/push/key").then(function (r) { if (!r.ok) throw new Error("nokey"); return r.json(); });
    }).then(function (k) {
      return navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToU8(k.key) }); });
      });
    }).then(function (sub) {
      return postJSON("/api/push/sub", { endpoint: sub.endpoint, b: prefs.b, s: prefs.s, g: prefs.g }).then(function (j) {
        if (!j.ok) { if (j._status === 429) throw new Error("full"); throw new Error("server"); }
        LS.setItem("ahly-push", JSON.stringify(prefs));
        return sub;
      });
    });
  }
  function unsubscribe() {
    return getSub().then(function (s) { if (!s) return; var e = s.endpoint; return s.unsubscribe().then(function () { return postJSON("/api/push/unsub", { endpoint: e }); }); }).then(function () { LS.removeItem("ahly-push"); });
  }

  function renderPush(box) {
    box.textContent = "";
    var sup = pushSupport();
    var intro = el("p", "ab-muted", "اشترك واستقبل إشعار على موبايلك: خبر عاجل مهم للأهلي (إصابة، إيقاف، قرار رسمي، بحد أقصى ٦ في اليوم ومفيش إشعارات بين ١٢ بالليل و٧ الصبح)، وملخص الصبح الساعة ٨، وأهداف ماتشات الأهلي ونتيجتها لحظة ما تحصل (للماتشات اللي مصدر الأهداف بيغطيها، دلوقتي كأس الكونفدرالية). الإشعارات مجانية وبتشتغل من غير حساب ولا واتساب.");
    box.appendChild(intro);
    if (!sup.ok) {
      var msg = sup.why === "ios-install" ? "على الآيفون لازم تضيف الموقع للشاشة الرئيسية الأول: اضغط زر المشاركة في سفاري، بعدين \"إضافة إلى الشاشة الرئيسية\"، وافتح الموقع من الأيقونة وارجع هنا." : "متصفحك مش بيدعم الإشعارات. جرب كروم أو سفاري (من الشاشة الرئيسية) أو فايرفوكس.";
      box.appendChild(el("p", "ab-warn", msg));
      return;
    }
    var prefs = { b: true, s: true, g: true };
    try { var saved = JSON.parse(LS.getItem("ahly-push") || "null"); if (saved) { prefs = saved; if (prefs.g === undefined) prefs.g = true; } } catch (e) {}
    var rowB = el("label", "ab-check"), cb = el("input"); cb.type = "checkbox"; cb.checked = !!prefs.b; rowB.appendChild(cb); rowB.appendChild(el("span", null, "الأخبار العاجلة"));
    var rowS = el("label", "ab-check"), cs = el("input"); cs.type = "checkbox"; cs.checked = !!prefs.s; rowS.appendChild(cs); rowS.appendChild(el("span", null, "ملخص الصبح (٨ ص)"));
    var rowG = el("label", "ab-check"), cg = el("input"); cg.type = "checkbox"; cg.checked = prefs.g !== false; rowG.appendChild(cg); rowG.appendChild(el("span", null, "أهداف ونتيجة الماتش")); box.appendChild(rowG);
    box.appendChild(rowB); box.appendChild(rowS);
    var status = el("p", "ab-status", "");
    var btn = el("button", "ab-btn", "...");
    var test = el("button", "ab-btn ab-btn2", "جرّب إشعار");
    test.style.display = "none";
    box.appendChild(btn); box.appendChild(test); box.appendChild(status);

    function refresh() {
      getSub().then(function (s) {
        if (s && LS.getItem("ahly-push")) { btn.textContent = "إلغاء الاشتراك"; btn.dataset.mode = "off"; test.style.display = ""; status.textContent = "أنت مشترك على الجهاز ده."; }
        else { btn.textContent = "اشترك في التنبيهات"; btn.dataset.mode = "on"; test.style.display = "none"; status.textContent = Notification.permission === "denied" ? "الإشعارات متقفلة للموقع في إعدادات المتصفح. فعّلها وجرب تاني." : ""; }
      }).catch(function () { btn.textContent = "اشترك في التنبيهات"; btn.dataset.mode = "on"; });
    }
    btn.onclick = function () {
      btn.disabled = true;
      if (btn.dataset.mode === "off") { unsubscribe().then(refresh).then(function () { btn.disabled = false; status.textContent = "اتلغى الاشتراك."; }); return; }
      var p = { b: cb.checked, s: cs.checked, g: cg.checked };
      if (!p.b && !p.s && !p.g) { status.textContent = "اختار نوع واحد على الأقل."; btn.disabled = false; return; }
      status.textContent = "ثانية...";
      subscribe(p).then(function () { refresh(); status.textContent = "تمام، اتفعّل الاشتراك."; }).catch(function (e) {
        var m = String(e && e.message);
        status.textContent = m === "denied" ? "ماوافقتش على الإشعارات." : m === "full" ? "عدد المشتركين وصل الحد حاليًا." : m === "nokey" ? "الخدمة لسه بتجهز، جرب كمان شوية." : "حصلت مشكلة، جرب تاني.";
      }).then(function () { btn.disabled = false; });
    };
    function resub() { if (btn.dataset.mode === "off") { getSub().then(function (s) { if (!s) return; var p = { b: cb.checked, s: cs.checked, g: cg.checked }; if (!p.b && !p.s && !p.g) return; postJSON("/api/push/sub", { endpoint: s.endpoint, b: p.b, s: p.s, g: p.g }).then(function () { LS.setItem("ahly-push", JSON.stringify(p)); status.textContent = "اتحفظ."; }); }); } }
    cb.onchange = resub; cs.onchange = resub; cg.onchange = resub;
    test.onclick = function () {
      test.disabled = true; status.textContent = "بعت إشعار تجريبي...";
      getSub().then(function (s) { return s ? postJSON("/api/push/test", { endpoint: s.endpoint }) : { ok: false }; }).then(function (j) { status.textContent = j.ok ? "اتبعت. المفروض يظهرلك خلال ثواني." : (j._status === 429 ? "استنى دقيقة وجرب." : "ماتبعتش، جرب تاني."); }).then(function () { test.disabled = false; });
    };
    refresh();
  }

  // ---------- UI ----------
  var root, panel, fab, log, input, tabs = {};
  function theme() { var p = $(".ahly-page"); return (p && p.getAttribute("data-theme")) || "dark"; }
  function addMsg(who, content) {
    var m = el("div", "ab-msg ab-" + who);
    if (typeof content === "string") m.textContent = content;
    else {
      m.appendChild(el("div", "ab-txt", content.text));
      if (content.links && content.links.length) { var ul = el("ul", "ab-list"); content.links.forEach(function (l) { var li = el("li"), a = el("a", "ab-link", l.t); a.href = l.u; a.target = "_blank"; a.rel = "noopener noreferrer"; li.appendChild(a); if (l.s) li.appendChild(el("span", "ab-meta", " · " + l.s)); ul.appendChild(li); }); m.appendChild(ul); }
      if (content.summary) { var box = el("div", "ab-sum"); m.appendChild(box); summaryCard(box); }
    }
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  function ask(text) {
    text = String(text || "").trim(); if (!text) return;
    addMsg("me", text);
    var wait = addMsg("bot", "...");
    answer(text).then(function (r) { wait.remove(); addMsg("bot", r); }).catch(function () { wait.remove(); addMsg("bot", "حصلت مشكلة، جرب تاني."); });
  }
  function show(name) {
    Object.keys(tabs).forEach(function (k) { tabs[k].btn.setAttribute("aria-selected", k === name ? "true" : "false"); tabs[k].pane.hidden = k !== name; });
    if (name === "sum" && !tabs.sum.done) { tabs.sum.done = 1; summaryCard(tabs.sum.box); }
    if (name === "push") renderPush(tabs.push.box);
  }
  function open() { root.setAttribute("data-theme", theme()); panel.hidden = false; fab.setAttribute("aria-expanded", "true"); loadData(); setTimeout(function () { input.focus(); }, 50); }
  function close() { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); }

  function build() {
    root = el("div", "ab-root"); root.setAttribute("data-theme", theme()); root.dir = "rtl";
    fab = el("button", "ab-fab"); fab.type = "button"; fab.setAttribute("aria-label", "بوت الأهلي"); fab.setAttribute("aria-expanded", "false");
    fab.appendChild(el("span", "ab-fab-ico", "🤖")); fab.appendChild(el("span", "ab-fab-txt", "اسأل البوت"));
    fab.onclick = function () { panel.hidden ? open() : close(); };
    panel = el("section", "ab-panel"); panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "بوت الأهلي");
    var head = el("header", "ab-head"); head.appendChild(el("strong", null, "بوت الأهلي")); var x = el("button", "ab-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "إغلاق"); x.onclick = close; head.appendChild(x);
    var tb = el("div", "ab-tabs"); tb.setAttribute("role", "tablist");
    var defs = [["ask", "اسأل"], ["sum", "ملخص اليوم"], ["push", "التنبيهات"]];
    var body = el("div", "ab-body");
    defs.forEach(function (d) { var b = el("button", "ab-tab", d[1]); b.type = "button"; b.setAttribute("role", "tab"); b.onclick = function () { show(d[0]); }; tb.appendChild(b); var pane = el("div", "ab-pane"); pane.hidden = true; body.appendChild(pane); tabs[d[0]] = { btn: b, pane: pane }; });
    // ask pane
    log = el("div", "ab-log"); var chips = el("div", "ab-chips");
    ["ماتش الأهلي الجاي إمتى؟", "آخر نتيجة", "مين غايب؟", "ترتيب الأهلي", "آخر الأخبار", "هداف الفريق"].forEach(function (t) { var c = el("button", "ab-chip", t); c.type = "button"; c.onclick = function () { ask(t); }; chips.appendChild(c); });
    var form = el("form", "ab-form"); input = el("input", "ab-input"); input.type = "text"; input.placeholder = "اسأل عن الأهلي..."; input.setAttribute("aria-label", "سؤالك"); input.autocomplete = "off";
    var send = el("button", "ab-send", "إرسال"); send.type = "submit"; form.appendChild(input); form.appendChild(send);
    form.onsubmit = function (e) { e.preventDefault(); var v = input.value; input.value = ""; ask(v); };
    tabs.ask.pane.appendChild(log); tabs.ask.pane.appendChild(chips); tabs.ask.pane.appendChild(form);
    addMsg("bot", { text: "أهلاً! اسألني عن ماتشات الأهلي، النتايج، الترتيب، الغيابات، اللاعيبة، أو آخر الأخبار. بجاوب من بيانات الموقع بس." });
    tabs.sum.box = el("div", "ab-sum"); tabs.sum.pane.appendChild(tabs.sum.box);
    tabs.push.box = el("div", "ab-push"); tabs.push.pane.appendChild(tabs.push.box);
    panel.appendChild(head); panel.appendChild(tb); panel.appendChild(body);
    root.appendChild(panel); root.appendChild(fab); document.body.appendChild(root);
    show("ask");
    var mo = new MutationObserver(function () { root.setAttribute("data-theme", theme()); });
    var pg = $(".ahly-page"); if (pg) mo.observe(pg, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(); });
    if (location.search.indexOf("bot=summary") >= 0) { open(); show("sum"); }
  }

  function boot() { if (document.body && $("#root")) build(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

;/* v2 */

;/* v3 */

;/* v4 */
