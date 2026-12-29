/* ميكاترونكس بالمصري — app logic (vanilla, no tracking, no network) */
(function () {
  "use strict";

  var C = window.CURRICULUM;
  var MODS = window.MODULES || {};
  var STORE_KEY = "mp_progress_v1";

  /* ---------- progress ---------- */
  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }
  function saveProgress(p) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) {}
  }
  var progress = loadProgress();

  function isDone(uid) { return !!progress[uid]; }
  function setDone(uid, v) {
    if (v) progress[uid] = Date.now(); else delete progress[uid];
    saveProgress(progress);
  }

  function liveUnits() {
    var out = [];
    C.modules.forEach(function (m) {
      if (m.status !== "live") return;
      m.units.forEach(function (u) { out.push({ mod: m, unit: u }); });
    });
    return out;
  }
  function doneCount() {
    return liveUnits().filter(function (x) { return isDone(x.mod.id + "/" + x.unit.id); }).length;
  }
  function modDone(m) {
    if (m.status !== "live") return 0;
    return m.units.filter(function (u) { return isDone(m.id + "/" + u.id); }).length;
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function inline(s) {
    // bold + inline code + source badges, after escaping
    var MAP = { "معيار": "std", "اشتقاق": "deriv", "ممارسة": "prac" };
    return esc(s)
      .replace(/\{\{(معيار|اشتقاق|ممارسة)\}\}/g, function (m, k) { return '<span class="tag tag-' + MAP[k] + '">' + k + "</span>"; })
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }
  function el(id) { return document.getElementById(id); }
  var simSeq = 0, simQueue = [];
  function mount(html) {
    el("app").innerHTML = html;
    var q = simQueue; simQueue = [];
    q.forEach(function (x) {
      var host = document.getElementById(x.id);
      if (!host || !window.SIMS || !window.SIMS[x.b.kind]) return;
      var body = host.querySelector(".sim-body");
      body.innerHTML = window.SIMS[x.b.kind].html(x.b);
      try { window.SIMS[x.b.kind].init(body, x.b); } catch (e) {}
    });
  }
  function getMod(id) { return C.modules.filter(function (m) { return m.id === id; })[0]; }
  function getUnit(modId, unitId) {
    var m = getMod(modId);
    if (!m) return null;
    var u = m.units.filter(function (x) { return x.id === unitId; })[0];
    return u ? { mod: m, unit: u } : null;
  }
  function content(modId, unitId) {
    var m = MODS[modId];
    if (!m) return null;
    return m.units.filter(function (u) { return u.id === unitId; })[0] || null;
  }

  /* ---------- blocks ---------- */
  function renderBlocks(blocks) {
    if (!blocks) return "";
    return blocks.map(function (b) {
      switch (b.t) {
        case "h": return '<h3 class="block">' + inline(b.text) + "</h3>";
        case "p": return '<p class="block">' + inline(b.text) + "</p>";
        case "list":
          return '<ul class="block">' + b.items.map(function (i) { return "<li>" + inline(i) + "</li>"; }).join("") + "</ul>";
        case "steps":
          return '<ol class="block">' + b.items.map(function (i) { return "<li>" + inline(i) + "</li>"; }).join("") + "</ol>";
        case "terms":
          return b.items.map(function (t) {
            return '<div class="term"><div class="en">' + esc(t.en) + "</div>" +
              '<div class="ar">' + esc(t.ar) + "</div>" +
              '<div class="def">' + inline(t.def) + "</div></div>";
          }).join("");
        case "formula":
          return '<div class="formula">' + esc(b.tex) + (b.note ? '<div class="note">' + inline(b.note) + "</div>" : "") + "</div>";
        case "callout":
          return '<div class="callout ' + (b.kind || "tip") + '"><b>' + esc(b.title) + "</b>" + inline(b.text) + "</div>";
        case "legend":
          return '<div class="legend"><div><span class="tag tag-std">معيار</span> نص من كود أو معيار، ومصدره مذكور.</div>' +
            '<div><span class="tag tag-deriv">اشتقاق</span> رقم محسوب من تعريف أو معادلة، والحساب مكتوب.</div>' +
            '<div><span class="tag tag-prac">ممارسة</span> قاعدة شغل شائعة — تتأكد من كود المشروع قبل التنفيذ.</div></div>';
        case "svg":
          return '<figure class="svgwrap">' + (b.svg || "") +
            (b.caption ? '<figcaption>' + inline(b.caption) + "</figcaption>" : "") + "</figure>";
        case "sim":
          var sid = "sim" + (++simSeq);
          simQueue.push({ id: sid, b: b });
          return '<div class="sim-card" id="' + sid + '"><div class="sim-title">🎛️ ' + esc(b.title || "محاكاة تفاعلية") + '</div><div class="sim-body"></div></div>';
        case "table":
          return '<div class="table-wrap"><table><thead><tr>' +
            b.head.map(function (h) { return "<th>" + inline(h) + "</th>"; }).join("") +
            "</tr></thead><tbody>" +
            b.rows.map(function (r) {
              return "<tr>" + r.map(function (c) { return "<td>" + inline(c) + "</td>"; }).join("") + "</tr>";
            }).join("") +
            "</tbody></table></div>";
        default: return "";
      }
    }).join("");
  }

  function renderFactory(f) {
    if (!f) return "";
    return '<div class="factory"><h4>🏭 ' + esc(f.title) + "</h4>" +
      f.body.map(function (p) { return "<p>" + inline(p) + "</p>"; }).join("") + "</div>";
  }

  function renderExercise(ex, key) {
    if (!ex) return "";
    var opts = ex.options.map(function (o, i) {
      return '<button class="opt" data-ex="' + key + '" data-i="' + i + '">' + inline(o) + "</button>";
    }).join("");
    return '<div class="exercise" data-exkey="' + key + '">' +
      '<h4>✍️ تمرين</h4>' +
      '<div class="q">' + inline(ex.q) + "</div>" + opts +
      '<div class="answer" id="ans-' + key + '"><b>الإجابة</b>' + inline(ex.answer) + "</div></div>";
  }

  function renderRefs(refs) {
    if (!refs || !refs.length) return "";
    return '<div class="refs"><h4>المراجع (اضغط تفتح المصدر)</h4>' +
      refs.map(function (r) {
        return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.title) +
          (r.src ? '<span class="src">' + esc(r.src) + "</span>" : "") + "</a>";
      }).join("") + "</div>";
  }

  /* ---------- views ---------- */
  function viewHome() {
    var total = liveUnits().length;
    var done = doneCount();
    var pct = total ? Math.round((done / total) * 100) : 0;

    var html =
      '<section class="hero">' +
      "<h1>اتعلم ميكاترونكس بالمصري، من الأول للآخر</h1>" +
      "<p>" + esc(C.tagline) + "</p>" +
      '<div class="pills">' +
      '<span class="pill">مجاني بالكامل</span>' +
      '<span class="pill">بدون تسجيل</span>' +
      '<span class="pill warn">بدون تتبع</span>' +
      "</div></section>" +
      '<div class="progress-card"><div class="progress-head"><span>تقدمك في المنهج</span>' +
      "<b>" + pct + "%</b></div>" +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="progress-head" style="margin-top:8px;font-size:12.5px"><span>' +
      done + " من " + total + " وحدة مفتوحة</span><span>" + C.modules.length + " موديول في الخريطة</span></div></div>" +
      '<div class="section-title"><h2>خريطة المنهج</h2><span>' + total + " وحدة متاحة</span></div>" +
      '<div class="mod-list">';

    C.modules.forEach(function (m) {
      var isLive = m.status === "live";
      var md = modDone(m);
      var chip = isLive
        ? '<span class="chip live">' + md + "/" + m.units.length + " مكتمل</span>"
        : '<span class="chip soon">قريبًا</span>';
      html += '<a class="mod-card' + (isLive ? " live" : "") + '" href="#/m/' + m.id + '">' +
        '<div class="mod-top"><div class="mod-num">' + (isLive ? m.icon : m.n) + "</div>" +
        '<div class="mod-name"><h3>' + esc(m.title) + "</h3><p>" + esc(m.desc) + "</p></div>" +
        chip + "</div></a>";
    });

    html += "</div>" +
      '<div class="section-title"><h2>إزاي تستخدم التطبيق</h2></div>' +
      '<div class="about-card"><p>كل وحدة فيها: شرح مبسط بالعربي المصري، محاكاة تفاعلية، مثال من شغل مصنع حقيقي، تمرين بإجابته، والمراجع اللي الكلام مبني عليها. ' +
      "المصطلحات المهمة ليها بطاقة خاصة: المصطلح الإنجليزي في سطر، وتحته معناه بالعربي وشرحه.</p>" +
      '<p>اتعلم بالترتيب من أول موديول. الوحدة بتتحفظ لما تدوس «خلصت الوحدة»، والتطبيق بيفتكر تقدمك على نفس التليفون.</p></div>' +
      '<footer class="foot">ميكاترونكس بالمصري — محتوى تعليمي مبني على مراجع هندسية مذكورة في آخر كل وحدة.<br>التطبيق شغال بدون إنترنت بعد أول فتح، وبدون أي تتبع.</footer>';

    mount(html);
  }

  function viewModule(modId) {
    var m = getMod(modId);
    if (!m) { location.hash = "#/"; return; }
    var isLive = m.status === "live";

    var html = '<div class="crumbs"><a href="#/">المنهج</a> <span>›</span> <span>الموديول ' + m.n + "</span></div>" +
      '<div class="unit-head"><h1>' + esc(m.icon || "") + " " + esc(m.title) + "</h1>" +
      '<div class="meta"><span>' + m.units.length + " وحدة</span>" +
      (isLive ? "<span>" + modDone(m) + " مكتمل</span>" : '<span class="chip soon">قريبًا</span>') +
      "</div></div>";

    if (isLive && MODS[m.id] && MODS[m.id].intro) {
      html += '<div class="about-card"><p>' + inline(MODS[m.id].intro) + "</p></div>";
    }

    html += '<div class="section-title"><h2>الوحدات</h2></div><div class="unit-list">';
    m.units.forEach(function (u, i) {
      var done = isDone(m.id + "/" + u.id);
      var has = isLive && content(m.id, u.id);
      var href = has ? "#/u/" + m.id + "/" + u.id : "#/m/" + m.id;
      html += '<a class="unit-row' + (done ? " done" : "") + (has ? "" : " locked") + '" href="' + href + '">' +
        '<span class="dot">' + (done ? "✓" : (i + 1)) + "</span>" +
        '<span class="u-txt"><h4>' + esc(u.title) + "</h4><small>" +
        (has ? (u.min ? u.min + " دقيقة" : "متاحة") : "هتنزل قريب") + "</small></span>" +
        '<span class="chip' + (has ? " live" : " soon") + '">' + (has ? "متاحة" : "قريبًا") + "</span></a>";
    });
    html += "</div>";

    html += '<footer class="foot">الموديول ده جزء من منهج «ميكاترونكس بالمصري».</footer>';
    mount(html);
  }

  function viewUnit(modId, unitId) {
    var got = getUnit(modId, unitId);
    var c = content(modId, unitId);
    if (!got || !c) { location.hash = "#/m/" + modId; return; }
    var m = got.mod, u = got.unit;
    var key = modId + "/" + unitId;
    var idx = m.units.map(function (x) { return x.id; }).indexOf(unitId);
    var prev = m.units[idx - 1], next = m.units[idx + 1];

    var html = '<div class="crumbs"><a href="#/">المنهج</a> <span>›</span> <a href="#/m/' + m.id + '">' + esc(m.title) + "</a></div>" +
      '<div class="unit-head"><h1>' + esc(c.title || u.title) + "</h1>" +
      '<div class="meta"><span>' + esc(m.title) + "</span>" + (u.min ? "<span>" + u.min + " دقيقة قراية</span>" : "") + "</div></div>";

    if (c.goals && c.goals.length) {
      html += '<div class="goals"><h5>بعد الوحدة دي هتقدر</h5><ul>' +
        c.goals.map(function (g) { return "<li>" + inline(g) + "</li>"; }).join("") + "</ul></div>";
    }

    html += renderBlocks(c.blocks);
    html += renderFactory(c.factory);
    html += renderExercise(c.exercise, key);
    html += renderRefs(c.refs);

    html += '<div class="unit-actions"><button class="btn primary' + (isDone(key) ? " done" : "") +
      '" id="doneBtn" data-key="' + key + '">' + (isDone(key) ? "✓ مكتملة — اضغط للتراجع" : "خلصت الوحدة") + "</button></div>";

    html += '<div class="nav-units">' +
      (prev ? '<a href="#/u/' + m.id + "/" + prev.id + '"><span>الوحدة السابقة</span>' + esc(prev.title) + "</a>" : "") +
      (next ? '<a href="#/u/' + m.id + "/" + next.id + '"><span>الوحدة اللي بعدها</span>' + esc(next.title) + "</a>" : "") +
      "</div>";

    mount(html);
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });

    var btn = el("doneBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-key");
        var now = !isDone(k);
        setDone(k, now);
        btn.className = "btn primary" + (now ? " done" : "");
        btn.textContent = now ? "✓ مكتملة — اضغط للتراجع" : "خلصت الوحدة";
      });
    }
  }

  function viewProgress() {
    var total = liveUnits().length, done = doneCount();
    var pct = total ? Math.round((done / total) * 100) : 0;
    var html = '<div class="unit-head"><h1>تقدمي</h1><div class="meta"><span>' + done + " من " + total + " وحدة</span></div></div>" +
      '<div class="progress-card"><div class="progress-head"><span>المنهج المفتوح</span><b>' + pct + "%</b></div>" +
      '<div class="bar"><i style="width:' + pct + '%"></i></div></div>';

    C.modules.forEach(function (m) {
      var isLive = m.status === "live";
      var md = modDone(m);
      html += '<div class="about-card"><h3>' + esc(m.title) + "</h3><p>" +
        (isLive ? md + " من " + m.units.length + " وحدة مكتملة" : "لسه هينزل") + "</p></div>";
    });

    html += '<div class="about-card"><h3>ابدأ من هنا</h3><p>لو لسه ما بدأتش، ابدأ الموديول الأول: التحكم الكلاسيكي.</p>' +
      '<p><a class="btn primary" style="display:block;text-align:center;margin-top:10px" href="#/m/m1">افتح الموديول الأول</a></p></div>';
    mount(html);
  }

  function viewAbout() {
    var html = '<div class="unit-head"><h1>عن التطبيق</h1></div>' +
      '<div class="about-card"><h3>إيه ده؟</h3><p>منهج ميكاترونكس بالعربي المصري: التحكم الكلاسيكي، الـ PLC، الكهرباء والحمايات، MEP، الـ HVAC، مكافحة الحريق، الـ commissioning، والصيانة. ' +
      "الهدف إنك تبقى ميكاترونكس بتفهم المصنع فعليًا، مش بس شهادات.</p></div>" +
      '<div class="about-card"><h3>المحتوى مبني على إيه؟</h3><ul>' +
      "<li>مواصفات ومعايير: IEC 60947-4-1 للكونتاكتورات وحمايات الموتورات، IEC 60364 للتركيبات الكهربائية، IEC 60364-6 للاختبارات.</li>" +
      "<li>كتالوجات وأدلة شركات معتمدة: دليل التركيبات الكهربائية (Schneider Electric)، وكتالوج ABB لبيانات الموتورات.</li>" +
      "<li>أكواد الحريق والـ HVAC في الموديولات اللي جاية: NFPA و ASHRAE.</li>" +
      "</ul><p>كل وحدة في آخرها لينكات المصادر اللي الكلام مبني عليها، والأرقام المرجعية مذكورة زي ما هي في المصدر.</p></div>" +
      '<div class="about-card"><h3>الخصوصية</h3><p>مفيش تسجيل، مفيش دفع، مفيش تحليلات ولا تتبع. تقدمك بيتحفظ في التليفون نفسه بس.</p></div>' +
      '<div class="about-card"><h3>ملاحظة مهنية</h3><p>المحتوى تعليمي. أي شغل على لوحات حقيقية لازم يكون تحت إشراف مهندس مسؤول وبعد فصل الكهرباء والتأكد منها بنفسك. ' +
      "الأرقام اللي بتتظبط على الجهاز (زي ضبط الأوفرلود) بتتأكد من الاسمبلت وكتالوج الشركة المصنعة.</p></div>" +
      '<footer class="foot">ميكاترونكس بالمصري — مجاني بالكامل، وبدون أي تتبع.</footer>';
    mount(html);
  }

  function viewSearch(q) {
    q = (q || "").trim();
    var results = [];
    liveUnits().forEach(function (x) {
      var c = content(x.mod.id, x.unit.id);
      var hay = [x.unit.title, c && c.title, c && (c.goals || []).join(" ")];
      if (c && c.blocks) {
        c.blocks.forEach(function (b) {
          if (b.text) hay.push(b.text);
          if (b.items) b.items.forEach(function (i) { hay.push(typeof i === "string" ? i : (i.en || "") + " " + (i.ar || "") + " " + (i.def || "")); });
        });
      }
      if (c && c.factory) hay.push(c.factory.title);
      var s = hay.join(" ").toLowerCase();
      if (!q || s.indexOf(q.toLowerCase()) > -1) results.push(x);
    });

    var html = '<div class="unit-head"><h1>بحث في المنهج</h1></div>' +
      '<div class="search-box"><input id="q" type="search" placeholder="اكتب كلمة: كونتاكتور، أوفرلود، ستار دلتا..." value="' + esc(q) + '"></div>';

    if (q) html += '<div class="section-title"><h2>نتايج البحث</h2><span>' + results.length + "</span></div>";

    if (!results.length && q) {
      html += '<div class="about-card"><p>مفيش نتايج بالكلمة دي. جرّب كلمة تانية زي «كونتاكتور» أو «أوفرلود».</p></div>';
    }
    results.forEach(function (x) {
      html += '<a class="hit" href="#/u/' + x.mod.id + "/" + x.unit.id + '"><h4>' + esc(x.unit.title) + "</h4><small>" + esc(x.mod.title) + "</small></a>";
    });

    mount(html);
    var input = el("q");
    if (input) {
      input.addEventListener("input", function () {
        var v = input.value;
        clearTimeout(input._t);
        input._t = setTimeout(function () { viewSearch(v); }, 220);
      });
      if (!q) input.focus();
    }
  }

  /* ---------- router ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean);
    var tab = "home";

    if (parts[0] === "m" && parts[1]) { viewModule(parts[1]); tab = "home"; }
    else if (parts[0] === "u" && parts[1] && parts[2]) { viewUnit(parts[1], parts[2]); tab = "home"; }
    else if (parts[0] === "progress") { viewProgress(); tab = "progress"; }
    else if (parts[0] === "tools") { window.renderTools(); tab = "tools"; }
    else if (parts[0] === "about") { viewAbout(); tab = "about"; }
    else if (parts[0] === "search") { viewSearch(decodeURIComponent(parts[1] || "")); tab = "home"; }
    else { viewHome(); tab = "home"; }

    Array.prototype.forEach.call(document.querySelectorAll("#tabbar a"), function (a) {
      a.classList.toggle("active", a.getAttribute("data-tab") === tab);
    });
    if (parts[0] !== "u") window.scrollTo(0, 0);
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest(".opt") : null;
    if (!t) return;
    var key = t.getAttribute("data-ex");
    var i = parseInt(t.getAttribute("data-i"), 10);
    var box = t.parentNode;
    var c = content(key.split("/")[0], key.split("/")[1]);
    if (!c || !c.exercise) return;
    var correct = c.exercise.answerIndex;

    Array.prototype.forEach.call(box.querySelectorAll(".opt"), function (b) {
      b.classList.remove("correct", "wrong");
    });
    if (i === correct) t.classList.add("correct");
    else {
      t.classList.add("wrong");
      Array.prototype.forEach.call(box.querySelectorAll(".opt"), function (b, bi) {
        if (bi === correct) b.classList.add("correct");
      });
    }
    var ans = box.querySelector(".answer");
    if (ans) ans.classList.add("show");
  });

  el("searchBtn").addEventListener("click", function () {
    location.hash = "#/search";
  });

  window.addEventListener("hashchange", route);
  route();
})();
