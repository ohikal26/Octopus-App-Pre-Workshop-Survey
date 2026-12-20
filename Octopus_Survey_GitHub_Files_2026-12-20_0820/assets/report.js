(function () {
  "use strict";
  var S = window.SURVEY, C = window.SURVEY_CONFIG || {};
  var stage = document.getElementById("stage");
  var DEMO = /[?&]demo=1/.test(location.search);

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    for (k in attrs || {}) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  var items = [];
  S.parts.forEach(function (p) { p.screens.forEach(function (s) { s.items.forEach(function (it) { items.push({ part: p, it: it }); }); }); });

  /* ---------- access gate ---------- */
  function gate(message) {
    stage.innerHTML = "";
    var key = el("input", { class: "field", type: "password", id: "key", autocomplete: "off", placeholder: "Report access key" });
    var btn = el("button", { class: "btn btn--primary", type: "submit", text: "Open report" });
    var note = el("div", {});
    if (message) note.appendChild(el("div", { class: "notice", role: "alert", text: message }));
    var form = el("form", {}, [el("label", { class: "sublabel", for: "key", text: "Access key" }), key, btn]);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!key.value) return;
      btn.disabled = true; btn.textContent = "Opening…";
      load(key.value);
    });
    var kids = [
      el("div", { class: "rule" }),
      el("p", { class: "eyebrow", text: S.client + " · " + S.title }),
      el("h1", { text: "Combined answers" })
    ];
    if (C.endpoint) kids.push(form);
    else kids.push(el("p", { class: "rep__meta", text: "The survey is not connected to its Google Sheet yet, so there is nothing to show." }));
    kids.push(note);
    kids.push(el("p", { class: "hint", style: "margin-top:24px" }, [el("a", { href: "?demo=1", text: "See the report with sample data" })]));
    stage.appendChild(el("div", { class: "gate" }, kids));
    if (C.endpoint) key.focus();
  }

  function load(key) {
    fetch(C.endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "report", survey: S.id, key: key }),
      redirect: "follow"
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || "The report could not be loaded.");
      render(res.rows || [], res.generatedAt, function () { load(key); });
    }).catch(function (err) { gate(err && err.message ? err.message : "The report could not be loaded."); });
  }

  /* ---------- helpers ---------- */
  function latest(rows) {
    var by = {}, order = [];
    rows.forEach(function (r) { if (!r.rid) return; if (!(r.rid in by)) order.push(r.rid); by[r.rid] = r; });
    /* same person on a second device: keep their latest only */
    var byName = {}, names = [];
    order.forEach(function (id) {
      var r = by[id], k = txt(r.name).toLowerCase().replace(/\s+/g, " ");
      if (!(k in byName)) { names.push(k); byName[k] = r; }
      else if (String(r.submitted_at) >= String(byName[k].submitted_at)) byName[k] = r;
    });
    return names.map(function (k) { return byName[k]; });
  }
  function num(v) { var n = Number(v); return n >= 1 && n <= 10 && Math.round(n) === n ? n : null; }
  function txt(v) { return v == null ? "" : String(v).trim(); }
  function stats(rows, id) {
    var v = rows.map(function (r) { return num(r[id]); }).filter(function (n) { return n !== null; });
    if (!v.length) return null;
    var counts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], sum = 0;
    v.forEach(function (n) { counts[n - 1]++; sum += n; });
    return { n: v.length, avg: sum / v.length, min: Math.min.apply(null, v), max: Math.max.apply(null, v), counts: counts };
  }
  /* A fixed shuffle per question, so one person's answers do not line up across questions. */
  function shuffled(arr, seedText) {
    var h = 2166136261;
    for (var i = 0; i < seedText.length; i++) { h ^= seedText.charCodeAt(i); h = Math.imul(h, 16777619); }
    function rnd() { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    var a = arr.slice();
    for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)); var x = a[j]; a[j] = a[k]; a[k] = x; }
    return a;
  }
  function fmtDate(iso) {
    var d = new Date(iso); if (isNaN(d)) return txt(iso);
    return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) + ", " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }
  function dist(st) {
    var mx = Math.max.apply(null, st.counts), box = el("div", { class: "dist" });
    st.counts.forEach(function (c) {
      var r = c / mx, cls = !c ? "" : r > .75 ? "d4" : r > .5 ? "d3" : r > .25 ? "d2" : "";
      box.appendChild(el("span", { class: cls, "data-n": c ? c : null, text: c ? String(c) : "0" }));
    });
    return box;
  }
  function axis() { var a = el("div", { class: "dist-axis" }); for (var i = 1; i <= 10; i++) a.appendChild(el("span", { text: String(i) })); return a; }

  /* ---------- the report ---------- */
  function render(rawRows, generatedAt, refresh) {
    var rows = latest(rawRows);
    stage.innerHTML = "";
    var rep = el("div", { class: "rep" });
    stage.appendChild(rep);
    if (DEMO) rep.appendChild(el("div", { class: "sample", text: "Sample data. These answers are made up to show the layout." }));

    rep.appendChild(el("img", { class: "print-only print-logo", src: "assets/logo/PCC-Logo.png", alt: "PCC" }));
    rep.appendChild(el("div", { class: "rule" }));
    rep.appendChild(el("p", { class: "eyebrow", text: S.client + " · " + S.event }));
    rep.appendChild(el("h1", { text: S.title + ": combined answers" }));
    rep.appendChild(el("p", { class: "rep__meta", text: rows.length + " of " + (C.invited || "?") + " responses. Generated " + fmtDate(generatedAt || new Date().toISOString()) + "." }));
    rep.appendChild(el("p", { class: "rep__note", text: "Names are left out. Under each question the answers are in a mixed order, so one person's answers do not line up from question to question." }));

    var tools = el("div", { class: "tools" }, [
      el("button", { class: "btn btn--primary", type: "button", text: "Print or save as PDF", onclick: function () { window.print(); } }),
      el("button", { class: "btn btn--quiet", type: "button", text: "Download raw data (CSV, with names)", onclick: function () { csv(rows); } })
    ]);
    if (refresh) tools.appendChild(el("button", { class: "btn btn--quiet", type: "button", text: "Refresh", onclick: refresh }));
    rep.appendChild(tools);

    if (!rows.length) { rep.appendChild(el("p", { class: "empty", style: "margin-top:40px", text: "No responses yet." })); return; }

    /* who has answered: on screen only, never printed */
    var who = el("section", { class: "screen-only" }, [
      el("h2", { text: "Who has answered" }),
      el("p", { class: "lead-in", text: "For Omar only. This list is not printed." })
    ]);
    var wt = el("table", {}, [el("thead", {}, [el("tr", {}, [el("th", { text: "Name" }), el("th", { text: "Sent" })])])]);
    var wb = el("tbody");
    rows.slice().sort(function (a, b) { return txt(a.name).localeCompare(txt(b.name)); }).forEach(function (r) {
      wb.appendChild(el("tr", {}, [el("td", { text: txt(r.name) }), el("td", { text: fmtDate(r.submitted_at) })]));
    });
    wt.appendChild(wb); who.appendChild(wt); rep.appendChild(who);

    /* scores at a glance */
    var scales = items.filter(function (x) { return x.it.type === "scale"; });
    var sec = el("section", {}, [
      el("h2", { text: "Scores at a glance" }),
      el("p", { class: "lead-in", text: "All scores are from 1 to 10. The boxes show how many people chose each score." })
    ]);
    var t = el("table", {}, [el("thead", {}, [el("tr", {}, [
      el("th", { text: "Question" }), el("th", { class: "num", text: "Average" }), el("th", { class: "num", text: "Low to high" }),
      el("th", {}, [axis()]), el("th", { text: "" })
    ])])]);
    var tb = el("tbody");
    scales.forEach(function (x) {
      var st = stats(rows, x.it.id); if (!st) return;
      tb.appendChild(el("tr", {}, [
        el("td", { text: x.it.short }),
        el("td", { class: "avg", text: st.avg.toFixed(1) }),
        el("td", { class: "num", text: st.min === st.max ? String(st.min) : st.min + " to " + st.max }),
        el("td", {}, [dist(st)]),
        el("td", {}, [st.max - st.min >= 5 ? el("span", { class: "tag", text: "Wide spread" }) : null])
      ]));
    });
    t.appendChild(tb); sec.appendChild(t);
    sec.appendChild(el("p", { class: "hint", text: "“Wide spread” marks a question where the highest and lowest scores are 5 or more points apart." }));
    var a = stats(rows, "b4_today"), b = stats(rows, "b4_future");
    if (a && b) {
      var d = b.avg - a.avg;
      var move = Math.abs(d) < 0.05 ? "no move on average" : "a move of " + Math.abs(d).toFixed(1) + " towards " + (d > 0 ? "service" : "price");
      sec.appendChild(el("p", { class: "lead-in", text: "Price or service: on average the team puts Octopus at " + a.avg.toFixed(1) + " today and wants it at " + b.avg.toFixed(1) + " in three years, " + move + "." }));
    }
    rep.appendChild(sec);

    /* every question, part by part */
    S.parts.forEach(function (part) {
      var ps = el("section", {}, [el("h2", { text: "Part " + part.key + ". " + part.title })]);
      part.screens.forEach(function (s) { s.items.forEach(function (it) { question(ps, it, rows); }); });
      rep.appendChild(ps);
    });
  }

  function question(ps, it, rows) {
    ps.appendChild(el("h3", {}, [el("small", { text: it.n }), it.type === "scale" && it.desc ? it.label + ": " + it.desc : it.label]));
    if (it.type === "choice") {
      var tb = el("tbody");
      it.options.forEach(function (o) {
        var c = rows.filter(function (r) { return txt(r[it.id]) === o; }).length;
        tb.appendChild(el("tr", {}, [el("td", { text: o }), el("td", { class: "num", text: String(c) })]));
      });
      ps.appendChild(el("table", { style: "max-width:320px" }, [el("thead", {}, [el("tr", {}, [el("th", { text: "Answer" }), el("th", { class: "num", text: "People" })])]), tb]));
      return;
    }
    if (it.type === "scale") {
      var st = stats(rows, it.id);
      if (!st) { ps.appendChild(el("p", { class: "empty", text: "No scores yet." })); return; }
      ps.appendChild(el("p", { class: "lead-in", text: "Average " + st.avg.toFixed(1) + ". Lowest " + st.min + ", highest " + st.max + ". " + st.n + " scores." }));
      if (!it.why) return;
      var list = el("ul", { class: "answers" });
      var withWhy = rows.filter(function (r) { return txt(r[it.why.id]); });
      shuffled(withWhy, it.why.id).sort(function (x, y) { return (num(x[it.id]) || 0) - (num(y[it.id]) || 0); }).forEach(function (r) {
        var chip = it.chipFrom ? (num(r[it.chipFrom]) || "–") + " → " + (num(r[it.id]) || "–") : String(num(r[it.id]) || "–");
        list.appendChild(el("li", { class: "scored" + (it.chipFrom ? " scored--wide" : "") }, [el("span", { class: "sc", text: chip }), txt(r[it.why.id])]));
      });
      ps.appendChild(list);
      return;
    }
    var answers = rows.map(function (r) { return txt(r[it.id]); }).filter(Boolean);
    if (!answers.length) { ps.appendChild(el("p", { class: "empty", text: "No answers yet." })); return; }
    var ul = el("ul", { class: "answers" });
    shuffled(answers, it.id).forEach(function (a) { ul.appendChild(el("li", { text: a })); });
    ps.appendChild(ul);
  }

  function csv(rows) {
    var cols = ["submitted_at", "name"];
    items.forEach(function (x) { cols.push(x.it.id); if (x.it.why) cols.push(x.it.why.id); });
    function cell(v) { var s = txt(v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }
    var out = [cols.map(cell).join(",")];
    rows.forEach(function (r) { out.push(cols.map(function (c) { return cell(r[c]); }).join(",")); });
    var a = el("a", { href: URL.createObjectURL(new Blob(["\ufeff" + out.join("\r\n")], { type: "text/csv" })), download: "Octopus_PreWork_Responses.csv" });
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- sample data, for looking at the layout ---------- */
  function sample() {
    var names = ["Sample Person 1", "Sample Person 2", "Sample Person 3", "Sample Person 4", "Sample Person 5", "Sample Person 6", "Sample Person 7", "Sample Person 8", "Sample Person 9"];
    var seed = 7; function r() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    return names.map(function (n, i) {
      var row = { rid: "s" + i, name: n, submitted_at: new Date(Date.UTC(2026, 11, 22 + i, 8 + i, 15)).toISOString() };
      items.forEach(function (x) {
        var it = x.it;
        if (it.type === "scale") { row[it.id] = String(1 + Math.floor(r() * 10)); if (it.why) row[it.why.id] = "Sample evidence line " + (i + 1) + " for " + it.short + "."; }
        else if (it.type === "choice") row[it.id] = it.options[Math.floor(r() * it.options.length)];
        else row[it.id] = "Sample answer " + (i + 1) + " to " + it.n + ".";
      });
      return row;
    });
  }

  if (DEMO) render(sample(), new Date().toISOString(), null); else gate();
})();
