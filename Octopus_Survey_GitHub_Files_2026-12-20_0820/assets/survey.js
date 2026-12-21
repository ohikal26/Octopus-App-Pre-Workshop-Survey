(function () {
  "use strict";
  var S = window.SURVEY, C = window.SURVEY_CONFIG || {};
  var KEY = "pcc." + S.id + ".draft";
  var stage = document.getElementById("stage");
  var bar = document.getElementById("bar");
  var topMeta = document.getElementById("topMeta");

  /* ---------- screens ---------- */
  var screens = [{ kind: "intro" }];
  S.parts.forEach(function (part) {
    part.screens.forEach(function (sc) { screens.push({ kind: "q", part: part, sc: sc }); });
  });
  var LAST = screens.length - 1;

  /* ---------- state (kept on this device so people can come back) ---------- */
  var state = { name: "", answers: {}, at: 0, rid: "", sent: false };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && typeof saved === "object") {
      state.name = String(saved.name || "");
      state.answers = saved.answers && typeof saved.answers === "object" ? saved.answers : {};
      state.at = Math.min(Math.max(parseInt(saved.at, 10) || 0, 0), LAST);
      state.rid = String(saved.rid || "");
      state.sent = !!saved.sent;
    }
  } catch (e) { /* storage not available: carry on without it */ }
  if (!state.rid) state.rid = newId();
  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    }, 250);
  }
  function newId() {
    var a = new Uint8Array(12), s = "";
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < a.length; i++) s += ("0" + a[i].toString(16)).slice(-2);
    return s;
  }

  /* ---------- small DOM helper ---------- */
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
  function has(id) { return String(state.answers[id] == null ? "" : state.answers[id]).trim() !== ""; }

  /* ---------- question renderers ---------- */
  function textField(id, rows, labelledBy) {
    var t = el("textarea", { class: "field", id: "f_" + id, rows: rows || 3, maxlength: 3000, "aria-labelledby": labelledBy });
    t.value = state.answers[id] || "";
    t.addEventListener("input", function () { state.answers[id] = t.value; clearMissing(t); save(); });
    return t;
  }
  function radios(item, values, cls) {
    var box = el("div", { class: cls });
    values.forEach(function (v, i) {
      var rid = "r_" + item.id + "_" + i;
      var inp = el("input", { type: "radio", name: item.id, id: rid, value: v });
      if (String(state.answers[item.id]) === String(v)) inp.checked = true;
      inp.addEventListener("change", function () { state.answers[item.id] = v; clearMissing(inp); save(); });
      box.appendChild(inp);
      box.appendChild(el("label", { for: rid, text: String(v) }));
    });
    return box;
  }
  function clearMissing(node) {
    var q = node.closest(".q"); if (!q) return;
    var ids = (q.getAttribute("data-ids") || "").split(",");
    if (ids.every(has)) q.classList.remove("is-missing");
  }
  function renderItem(item, compact) {
    var ids = [item.id].concat(item.why ? [item.why.id] : []);
    var cls = "q" + (compact ? " q--compact" : "");
    var lid = "l_" + item.id, q;
    if (item.type === "long") {
      q = el("div", { class: cls, "data-ids": ids.join(",") }, [
        el("label", { class: "q__label", id: lid, for: "f_" + item.id, text: item.label }),
        textField(item.id, item.rows, lid)
      ]);
    } else {
      var body = [el("legend", { class: "q__label", id: lid, text: item.label })];
      if (item.desc) body.push(el("p", { class: "q__desc", text: item.desc }));
      if (item.type === "scale") {
        body.push(radios(item, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "scale"));
        body.push(el("div", { class: "scale__ends" }, [el("span", { text: "1  " + item.lo }), el("span", { text: item.hi + "  10" })]));
      } else {
        body.push(radios(item, item.options, "choice"));
      }
      if (item.why) {
        var wl = "w_" + item.why.id;
        body.push(el("label", { class: "sublabel", id: wl, for: "f_" + item.why.id, text: item.why.label }));
        body.push(textField(item.why.id, 2, wl));
      }
      q = el("fieldset", { class: cls, "data-ids": ids.join(",") }, body);
    }
    q.appendChild(el("p", { class: "err", text: "Please answer this before you go on." }));
    return q;
  }

  /* ---------- screens ---------- */
  function show(i, focusFirst) {
    state.at = i; save();
    stage.innerHTML = "";
    var sc = screens[i];
    bar.style.width = (state.sent ? 100 : Math.round((i / LAST) * 100)) + "%";
    if (state.sent) return renderDone();
    if (sc.kind === "intro") { topMeta.textContent = S.client + " · Strategy kick-off"; renderIntro(); }
    else { topMeta.textContent = "Part " + sc.part.key + " · " + i + " of " + LAST; renderQuestions(sc, i); }
    window.scrollTo(0, 0);
    if (focusFirst) { var f = stage.querySelector("textarea, input"); if (f) f.focus({ preventScroll: true }); }
  }

  function renderIntro() {
    var name = el("input", { class: "field", id: "f_name", type: "text", maxlength: 80, autocomplete: "name", placeholder: "First and last name" });
    name.value = state.name;
    name.addEventListener("input", function () { state.name = name.value; clearMissingName(); save(); });
    name.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); start(); } });
    var nameQ = el("div", { class: "q q--compact", id: "nameQ" }, [
      el("label", { class: "q__label", for: "f_name", text: "Your full name" }),
      name,
      el("p", { class: "hint", text: "Seen only by Omar. It does not appear in the combined report." }),
      el("p", { class: "err", text: "Please enter your name to start." })
    ]);
    function clearMissingName() { if (name.value.trim()) nameQ.classList.remove("is-missing"); }
    function start() {
      if (!name.value.trim()) { nameQ.classList.add("is-missing"); name.focus(); return; }
      show(Math.max(1, resumeAt), true);
    }
    var resumeAt = firstUnanswered();
    var started = Object.keys(state.answers).some(has);
    stage.appendChild(el("div", { class: "intro" }, [
      el("div", { class: "rule" }),
      el("p", { class: "eyebrow", text: S.client + " · Strategy kick-off" }),
      el("h1", { text: S.title }),
      el("p", { class: "intro__event", text: S.event }),
      el("ul", { class: "intro__list" }, [
        row("Time", "About " + S.minutes + " minutes. Short answers are fine."),
        row("Due", "Please finish by " + S.due + "."),
        row("Privacy", "Your answers go only to Omar Hikal at PCC. He combines them without names, so the team can see where it agrees and where it splits. In a team this size some answers may still be recognisable."),
        row("How to answer", "Be as honest as you can. The most useful answers are the uncomfortable ones."),
        row("Saving", "Your answers are saved on this device as you go. You can close the page and come back later in the same browser.")
      ]),
      nameQ,
      el("div", { class: "nav" }, [el("div", { class: "nav__right" }, [
        el("button", { class: "btn btn--primary", type: "button", onclick: start, text: started ? "Continue" : "Start" })
      ])])
    ]));
    function row(k, v) { return el("li", {}, [el("span", { text: k }), el("p", { text: v })]); }
  }

  function firstUnanswered() {
    for (var i = 1; i <= LAST; i++) if (missingOn(screens[i]).length) return i;
    return LAST;
  }
  function missingOn(sc) {
    var out = [];
    sc.sc.items.forEach(function (it) {
      [it.id].concat(it.why ? [it.why.id] : []).forEach(function (id) { if (!has(id)) out.push(id); });
    });
    return out;
  }

  function renderQuestions(sc, i) {
    var part = sc.part, s = sc.sc, multi = s.items.length > 1;
    var kids = [el("p", { class: "eyebrow screen__part" }, [el("b", { text: part.key }), part.title])];
    if (s.heading) kids.push(el("h2", { class: "screen__heading", text: s.heading }));
    if (s.intro) kids.push(el("p", { class: "screen__intro", text: s.intro }));
    else if (!s.heading && part.note && s === part.screens[0]) kids.push(el("p", { class: "screen__intro", text: part.note }));
    s.items.forEach(function (it) { kids.push(renderItem(it, multi)); });
    var msg = el("div", { id: "msg" });
    kids.push(msg);
    var next = el("button", { class: "btn " + (i === LAST ? "btn--accent" : "btn--primary"), type: "button", text: i === LAST ? "Send my answers" : "Next" });
    next.addEventListener("click", function () {
      if (!validate()) return;
      if (i === LAST) submit(next, msg); else show(i + 1, true);
    });
    kids.push(el("div", { class: "nav" }, [
      el("button", { class: "btn btn--quiet", type: "button", text: "Back", onclick: function () { show(i - 1); } }),
      el("div", { class: "nav__right" }, [next])
    ]));
    stage.appendChild(el("div", { class: "screen" }, kids));
  }

  function validate() {
    var first = null;
    Array.prototype.forEach.call(stage.querySelectorAll(".q[data-ids]"), function (q) {
      var ok = q.getAttribute("data-ids").split(",").every(has);
      q.classList.toggle("is-missing", !ok);
      if (!ok && !first) first = q;
    });
    if (first) {
      first.scrollIntoView({ behavior: "smooth", block: "center" });
      var f = first.querySelector("textarea, input"); if (f) f.focus({ preventScroll: true });
    }
    return !first;
  }

  /* ---------- sending ---------- */
  function submit(btn, msg) {
    msg.innerHTML = "";
    var gap = firstUnanswered();
    if (missingOn(screens[gap]).length) { show(gap); validate(); return; }
    if (!state.name.trim()) { show(0); return; }
    if (!C.endpoint) {
      msg.appendChild(el("div", { class: "notice notice--ok", text: "Preview mode: everything is filled in, but nothing was sent because the survey is not connected yet." }));
      return;
    }
    var answers = {};
    Object.keys(state.answers).forEach(function (k) { if (has(k)) answers[k] = typeof state.answers[k] === "number" ? state.answers[k] : String(state.answers[k]).trim(); });
    btn.disabled = true; btn.textContent = "Sending…";
    fetch(C.endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "submit", survey: S.id, rid: state.rid, name: state.name.trim(), answers: answers }),
      redirect: "follow"
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || "The survey could not save your answers.");
      state.sent = true; save(); show(state.at);
    }).catch(function (err) {
      btn.disabled = false; btn.textContent = "Send my answers";
      var box = el("div", { class: "notice", role: "alert" }, [
        el("p", {}, [el("strong", { text: "Your answers were not sent. " }), "They are still saved on this device. Check your connection and try again."]),
        el("p", { class: "hint", text: "Detail: " + (err && err.message ? err.message : "no response") }),
        el("button", { class: "btn btn--quiet", type: "button", text: "Download my answers", onclick: download })
      ]);
      box.appendChild(el("p", { class: "hint", text: "If it keeps failing, download your answers and email the file to " + (C.contactEmail || "Omar") + "." }));
      msg.appendChild(box);
    });
  }

  function download() {
    var lines = [S.client + " " + S.title, "Name: " + state.name, ""];
    S.parts.forEach(function (p) { p.screens.forEach(function (s) { s.items.forEach(function (it) {
      lines.push(it.n + " " + (it.short || it.label) + ": " + (state.answers[it.id] == null ? "" : state.answers[it.id]));
      if (it.why) lines.push("   " + it.why.label + ": " + (state.answers[it.why.id] || ""));
    }); }); });
    var a = el("a", { href: URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/plain" })), download: "Octopus_PreWork_Answers.txt" });
    document.body.appendChild(a); a.click(); a.remove();
  }

  function renderDone() {
    topMeta.textContent = S.client + " · Strategy kick-off";
    stage.appendChild(el("div", { class: "intro" }, [
      el("div", { class: "rule" }),
      el("p", { class: "eyebrow", text: "Sent" }),
      el("h1", { text: "Thank you, your answers are in." }),
      el("ul", { class: "intro__list" }, [
        el("li", {}, [el("span", { text: "Before we meet" }), el("p", { text: "You will get a short pre-read. Please read it before we meet." })]),
        el("li", {}, [el("span", { text: "On the day" }), el("p", { text: "Bring one member story you tell often." })])
      ]),
      el("p", { class: "hint", style: "margin-top:28px" }, [
        "Need to change something? ",
        el("a", { href: "#", text: "Edit and resend my answers", onclick: function (e) { e.preventDefault(); state.sent = false; save(); show(1); } }),
        ". Only your latest version is used."
      ])
    ]));
  }

  if (!C.endpoint) document.getElementById("preview").hidden = false;
  show(state.sent ? state.at : 0);
})();
