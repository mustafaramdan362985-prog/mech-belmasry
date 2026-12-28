/* محاكاة تفاعلية — ميكاترونكس بالمصري */
(function () {
  "use strict";

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  var SIMS = {};

  /* ---------- 1) Ohm's law ---------- */
  SIMS.ohm = {
    html: function () {
      return '' +
        '<div class="sim-row"><label>الجهد V (فولت)</label><input type="range" class="sim-range" data-k="v" min="1" max="24" step="1" value="12"><b class="sim-val" data-out="v">12</b></div>' +
        '<div class="sim-row"><label>المقاومة R (أوم)</label><input type="range" class="sim-range" data-k="r" min="2" max="100" step="1" value="24"><b class="sim-val" data-out="r">24</b></div>' +
        '<div class="sim-out">' +
        '<div class="sim-big"><span>التيار I</span><strong data-out="i">0.50</strong><small>أمبير</small></div>' +
        '<div class="sim-big"><span>القدرة P</span><strong data-out="p">6.0</strong><small>وات</small></div>' +
        '</div>' +
        '<div class="sim-bar"><i data-out="bar" style="width:50%"></i></div>' +
        '<div class="sim-formula">I = V ÷ R &nbsp;·&nbsp; P = V × I</div>' +
        '<div class="sim-note">حرّك المسطرتين وشوف التيار بيتغير. لو صغّرت المقاومة، التيار يزيد — وده اللي بيخلي السلك يسخن لما يحصل قصر.</div>';
    },
    init: function (root) {
      var v = root.querySelector('[data-k="v"]'), r = root.querySelector('[data-k="r"]');
      function upd() {
        var V = +v.value, R = +r.value, I = V / R, P = V * I;
        root.querySelector('[data-out="v"]').textContent = V;
        root.querySelector('[data-out="r"]').textContent = R;
        root.querySelector('[data-out="i"]').textContent = I.toFixed(2);
        root.querySelector('[data-out="p"]').textContent = P.toFixed(1);
        root.querySelector('[data-out="bar"]').style.width = Math.min(100, (I / 6) * 100) + "%";
      }
      v.addEventListener("input", upd); r.addEventListener("input", upd); upd();
    }
  };

  /* ---------- 2) Switch + lamp ---------- */
  SIMS.switchlamp = {
    html: function () {
      return '' +
        '<div class="sim-circuit">' +
        '<svg viewBox="0 0 260 150" class="sim-svg">' +
        '<rect x="8" y="58" width="20" height="34" rx="3" class="batt"/><text x="2" y="52" class="lbl">12V</text>' +
        '<line x1="28" y1="75" x2="70" y2="75" class="wire"/>' +
        '<line x1="70" y1="75" x2="95" y2="55" class="wire sw" data-part="sw"/>' +
        '<circle cx="72" cy="75" r="4" class="node"/><circle cx="98" cy="55" r="4" class="node"/>' +
        '<line x1="98" y1="55" x2="150" y2="55" class="wire"/>' +
        '<circle cx="170" cy="55" r="18" class="lamp" data-part="lamp"/><text x="160" y="22" class="lbl">لمبة</text>' +
        '<line x1="188" y1="55" x2="235" y2="55" class="wire"/>' +
        '<line x1="235" y1="55" x2="235" y2="110" class="wire"/>' +
        '<line x1="235" y1="110" x2="18" y2="110" class="wire"/>' +
        '<line x1="18" y1="110" x2="18" y2="92" class="wire"/>' +
        '</svg></div>' +
        '<button class="sim-btn" data-act="toggle">اقفل المفتاح</button>' +
        '<div class="sim-state" data-out="state">الدايرة مفتوحة — مفيش تيار</div>' +
        '<div class="sim-note">المفتاح بيقفل الدايرة، فالتيار يلاقي مسار كامل من الموجب للسالب واللمبة تنور. افتح الدايرة في أي نقطة، التيار يقف كله.</div>';
    },
    init: function (root) {
      var closed = false;
      var sw = root.querySelector('[data-part="sw"]');
      var lamp = root.querySelector('[data-part="lamp"]');
      var state = root.querySelector('[data-out="state"]');
      var btn = root.querySelector('[data-act="toggle"]');
      function draw() {
        sw.setAttribute("x2", "95");
        sw.setAttribute("y2", closed ? "75" : "55");
        lamp.classList.toggle("on", closed);
        state.textContent = closed ? "الدايرة مقفولة — التيار ماشي واللمبة نوّرت (12 فولت ÷ 24 أوم = 0.5 أمبير)" : "الدايرة مفتوحة — مفيش تيار واللمبة مطفية";
        btn.textContent = closed ? "افتح المفتاح" : "اقفل المفتاح";
      }
      btn.addEventListener("click", function () { closed = !closed; draw(); });
      draw();
    }
  };

  /* ---------- 3) Star-delta with overload + event log ---------- */
  SIMS.stardelta = {
    html: function () {
      return '' +
        '<div class="sim-chips">' +
        '<span class="sim-chip" data-part="main">K1 رئيسي</span>' +
        '<span class="sim-chip" data-part="star">K2 ستار</span>' +
        '<span class="sim-chip" data-part="delta">K3 دلتا</span>' +
        '<span class="sim-chip ol" data-part="ol">أوفرلود</span>' +
        '</div>' +
        '<div class="sim-row"><label>زمن التايمر</label><input type="range" class="sim-range" data-k="t" min="3" max="10" step="1" value="5"><b class="sim-val" data-out="t">5 ث</b></div>' +
        '<div class="sim-out">' +
        '<div class="sim-big"><span>التيار</span><strong data-out="cur">0</strong><small>% من الاسمي</small></div>' +
        '<div class="sim-big"><span>السرعة</span><strong data-out="spd">0</strong><small>%</small></div>' +
        '</div>' +
        '<div class="sim-state" data-out="state">متوقف</div>' +
        '<div class="sim-actions">' +
        '<button class="sim-btn" data-act="start">ستارت</button>' +
        '<button class="sim-btn ghost" data-act="stop">إيقاف</button>' +
        '<button class="sim-btn ghost" data-act="trip">افصل أوفرلود</button>' +
        '<button class="sim-btn ghost" data-act="reset">إعادة ضبط</button>' +
        '</div>' +
        '<div class="sim-log" data-out="log"></div>' +
        '<div class="sim-note">جرّب تفصل الأوفرلود والموتور شغال، وشوف الكونتاكتورات بتحصلها إيه، وبعدين اعمل إعادة ضبط. سجل الأحداث تحت بيفسر كل خطوة زي ما بتحصل في اللوحة الحقيقية.</div>';
    },
    init: function (root) {
      var state = "off", tLeft = 0, timerLen = 5, cur = 0, spd = 0, last = 0, raf = null;
      var chips = {
        main: root.querySelector('[data-part="main"]'), star: root.querySelector('[data-part="star"]'),
        delta: root.querySelector('[data-part="delta"]'), ol: root.querySelector('[data-part="ol"]')
      };
      var out = {
        cur: root.querySelector('[data-out="cur"]'), spd: root.querySelector('[data-out="spd"]'),
        state: root.querySelector('[data-out="state"]'), log: root.querySelector('[data-out="log"]'),
        t: root.querySelector('[data-out="t"]')
      };
      var tSlider = root.querySelector('[data-k="t"]');

      function stamp() {
        var d = new Date();
        return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + ":" + ("0" + d.getSeconds()).slice(-2);
      }
      function log(msg) {
        var row = document.createElement("div");
        row.className = "sim-log-row";
        row.innerHTML = '<span class="ts">' + stamp() + '</span><span>' + msg + '</span>';
        out.log.appendChild(row);
        out.log.scrollTop = out.log.scrollHeight;
        while (out.log.children.length > 12) out.log.removeChild(out.log.firstChild);
      }
      function paint() {
        chips.main.classList.toggle("on", state === "star" || state === "delta");
        chips.star.classList.toggle("on", state === "star");
        chips.delta.classList.toggle("on", state === "delta");
        chips.ol.classList.toggle("tripped", state === "trip");
        out.cur.textContent = Math.round(cur);
        out.spd.textContent = Math.round(spd);
        out.state.textContent =
          state === "off" ? "متوقف" :
          state === "star" ? "ستار — عدّاد " + tLeft.toFixed(1) + " ثانية قبل دلتا" :
          state === "delta" ? "دلتا — الموتور على جهد كامل" : "أوفرلود فاصل — الدايرة مقطوعة";
      }
      function tick(ts) {
        if (!document.body.contains(root)) { return; }
        if (!last) last = ts;
        var dt = Math.min(0.1, (ts - last) / 1000); last = ts;
        if (state === "star") {
          tLeft -= dt;
          spd = Math.min(35, spd + dt * 45);
          cur = cur + ((33 + 200 * Math.max(0, tLeft / timerLen)) - cur) * Math.min(1, dt * 6);
          if (tLeft <= 0) {
            state = "delta"; cur = 260;
            log("<b>التايمر خلص</b> — K2 (ستار) فصل، وبعده K3 (دلتا) دخل. الموتور بقى على جهد كامل.");
          }
        } else if (state === "delta") {
          spd = Math.min(100, spd + dt * 22);
          cur = cur + (100 - cur) * Math.min(1, dt * 3);
        } else {
          spd = Math.max(0, spd - dt * 70);
          cur = Math.max(0, cur - dt * 400);
        }
        paint();
        raf = requestAnimationFrame(tick);
      }
      function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
      function start() {
        if (state === "trip") { log("مش هينفع تشغّل والأوفرلود فاصل — اعمل <b>إعادة ضبط</b> الأول."); return; }
        if (state !== "off") return;
        state = "star"; tLeft = timerLen; cur = 320; spd = 0;
        log("<b>دوست ستارت</b> — K1 قفل، والموتور بدأ على <b>ستار</b>. التيار عالي لحظة البدء ثم ينزل.");
        log("في ستار الملف بياخد جهد أقل بـ √3، فالتيار والعزم ينزلوا لحدود <b>الثلث</b>.");
        startLoop();
      }
      function stop() {
        if (state === "off") return;
        var was = state;
        state = "off"; tLeft = 0;
        log("<b>إيقاف</b> — " + (was === "star" ? "K2 و K1 فصلوا." : "K3 و K1 فصلوا.") + " الموتور بدأ يبطأ.");
        startLoop();
      }
      function trip() {
        if (state === "off" || state === "trip") { log("الأوفرلود مش قادر يفصل وهو مش شغال."); return; }
        state = "trip"; tLeft = 0;
        log("<b>الأوفرلود فصل</b> — نقطته NC في دايرة التحكم فتحت، فكل الكونتاكتورات وقعت في نفس اللحظة.");
        log("لاحظ: الأوفرلود مش بيفصل تيار الموتور مباشرة — هو بيقطع دايرة التحكم. عشان كده لازم تعمل إعادة ضبط.");
        startLoop();
      }
      function reset() {
        if (state !== "trip") { log("مفيش فصل محتاج إعادة ضبط."); return; }
        state = "off";
        log("<b>إعادة ضبط</b> — الأوفرلود رجع. قبل ما تشغّل تاني، اسأل: إيه اللي خلاه يفصل؟");
        startLoop();
      }
      tSlider.addEventListener("input", function () { timerLen = +tSlider.value; out.t.textContent = timerLen + " ث"; });
      root.querySelector('[data-act="start"]').addEventListener("click", start);
      root.querySelector('[data-act="stop"]').addEventListener("click", stop);
      root.querySelector('[data-act="trip"]').addEventListener("click", trip);
      root.querySelector('[data-act="reset"]').addEventListener("click", reset);
      log("جاهز. اضغط ستارت.");
      paint();
    }
  };

  /* ---------- 4) Ladder logic playground ---------- */
  SIMS.ladder = {
    html: function () {
      return '' +
        '<div class="ladder">' +
        '<div class="rung"><span class="cond" data-part="stop">إيقاف (NC)</span><span class="cond" data-part="start">ستارت (NO)</span><span class="cond par" data-part="hold">حفظ</span><span class="coil" data-part="motor">موتور</span></div>' +
        '</div>' +
        '<div class="sim-toggles">' +
        '<button class="sim-btn ghost" data-act="stop">اقلب الإيقاف</button>' +
        '<button class="sim-btn" data-act="start">اضغط ستارت</button>' +
        '<button class="sim-btn ghost" data-act="reset">ريست</button>' +
        '</div>' +
        '<div class="sim-state" data-out="state">الموتور متوقف</div>' +
        '<div class="sim-note">جرّب: دوس ستارت مرة واحدة — الموتور يفضل شغال (نقطة الحفظ). دوس الإيقاف — يقف. وحاول تدوس ستارت والإيقاف مقفول — مش هيشتغل، وده بالظبط منطق اللوحة الحقيقية.</div>';
    },
    init: function (root) {
      var stopClosed = true, startPressed = false, motor = false;
      var el = {
        stop: root.querySelector('[data-part="stop"]'), start: root.querySelector('[data-part="start"]'),
        hold: root.querySelector('[data-part="hold"]'), motor: root.querySelector('[data-part="motor"]'),
        state: root.querySelector('[data-out="state"]')
      };
      function evalLadder() {
        motor = stopClosed && (startPressed || motor);
        if (!stopClosed) motor = false;
        el.motor.classList.toggle("on", motor);
        el.hold.classList.toggle("on", motor);
        el.stop.classList.toggle("on", stopClosed);
        el.start.classList.toggle("on", startPressed);
        el.state.textContent = motor ? "الموتور شغال" : "الموتور متوقف";
      }
      root.querySelector('[data-act="start"]').addEventListener("click", function () { startPressed = true; evalLadder(); startPressed = false; });
      root.querySelector('[data-act="stop"]').addEventListener("click", function () { stopClosed = !stopClosed; evalLadder(); });
      root.querySelector('[data-act="reset"]').addEventListener("click", function () { stopClosed = true; motor = false; evalLadder(); });
      evalLadder();
    }
  };

  /* ---------- 5) Hydraulic / pneumatic cylinder with load + relief ---------- */
  SIMS.cylinder = {
    html: function () {
      return '' +
        '<div class="sim-actions" style="margin-bottom:6px">' +
        '<button class="sim-btn" data-act="hyd">هيدروليك (زيت)</button>' +
        '<button class="sim-btn ghost" data-act="pne">نيوماتيك (هوا)</button>' +
        '</div>' +
        '<div class="sim-row"><label>ضبط الضغط (بار)</label><input type="range" class="sim-range" data-k="p" min="20" max="200" step="1" value="140"><b class="sim-val" data-out="p">140</b></div>' +
        '<div class="sim-row"><label>قطر المكبس (مم)</label><input type="range" class="sim-range" data-k="d" min="40" max="125" step="1" value="63"><b class="sim-val" data-out="d">63</b></div>' +
        '<div class="sim-row"><label>التدفق (لتر/دقيقة)</label><input type="range" class="sim-range" data-k="q" min="2" max="40" step="1" value="10"><b class="sim-val" data-out="q">10</b></div>' +
        '<div class="sim-row"><label>الحمل (كيلو نيوتن)</label><input type="range" class="sim-range" data-k="l" min="0" max="80" step="1" value="10"><b class="sim-val" data-out="l">10</b></div>' +
        '<div class="sim-out">' +
        '<div class="sim-big"><span>قوة النظام</span><strong data-out="f">34.9</strong><small>كيلو نيوتن</small></div>' +
        '<div class="sim-big"><span>الضغط الفعلي</span><strong data-out="pa">0</strong><small>بار</small></div>' +
        '<div class="sim-big"><span>السرعة</span><strong data-out="v">54</strong><small>مم/ث</small></div>' +
        '</div>' +
        '<div class="sim-circuit"><svg viewBox="0 0 280 96" class="sim-svg">' +
        '<rect x="10" y="30" width="240" height="42" rx="6" class="cyl-body"/>' +
        '<rect x="18" y="36" width="30" height="30" rx="4" class="cyl-piston" data-part="piston"/>' +
        '<line x1="48" y1="51" x2="250" y2="51" class="wire rod" data-part="rod"/>' +
        '<text x="105" y="20" class="lbl">أسطوانة مزدوجة الفعل</text>' +
        '<circle cx="26" cy="86" r="6" class="relief" data-part="relief"/><text x="36" y="90" class="lbl">صمام أمان</text>' +
        '</svg></div>' +
        '<div class="sim-actions"><button class="sim-btn" data-act="extend">بسّط</button><button class="sim-btn ghost" data-act="retract">رجّع</button><button class="sim-btn ghost" data-act="stop">قف</button></div>' +
        '<div class="sim-state" data-out="state">جاهز</div>' +
        '<div class="sim-log" data-out="log"></div>' +
        '<div class="sim-formula">F = p × A × η &nbsp;·&nbsp; v = Q ÷ A</div>' +
        '<div class="sim-note">زوّد الحمل لحد ما يعدي قوة النظام: الأسطوانة تقف، والضغط ما يزيدش عن الضبط، وصمام الأمان يفتح ويرجّع الزيت للتانك. وجرّب تحوّل للنيوماتيك: الضغط بيتحدد بحوالي 6–7 بار، فالقوة بتنزل جدًا والحركة بتبقى أنعم وأقل ثبات.</div>';
    },
    init: function (root) {
      var medium = "hyd", dir = 0, pos = 18, raf = null, last = 0, vmm = 0, reliefOpen = false;
      var P = root.querySelector('[data-k="p"]'), D = root.querySelector('[data-k="d"]'),
          Q = root.querySelector('[data-k="q"]'), L = root.querySelector('[data-k="l"]');
      var piston = root.querySelector('[data-part="piston"]'), rod = root.querySelector('[data-part="rod"]');
      var relief = root.querySelector('[data-part="relief"]');
      var out = {
        p: root.querySelector('[data-out="p"]'), d: root.querySelector('[data-out="d"]'),
        q: root.querySelector('[data-out="q"]'), l: root.querySelector('[data-out="l"]'),
        f: root.querySelector('[data-out="f"]'), pa: root.querySelector('[data-out="pa"]'),
        v: root.querySelector('[data-out="v"]'), state: root.querySelector('[data-out="state"]'),
        log: root.querySelector('[data-out="log"]')
      };
      function stamp() { var d = new Date(); return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)+":"+("0"+d.getSeconds()).slice(-2); }
      function log(m) {
        var row = document.createElement("div"); row.className = "sim-log-row";
        row.innerHTML = '<span class="ts">' + stamp() + '</span><span>' + m + '</span>';
        out.log.appendChild(row); out.log.scrollTop = out.log.scrollHeight;
        while (out.log.children.length > 10) out.log.removeChild(out.log.firstChild);
      }
      function areaMM2() { var d = +D.value; return Math.PI / 4 * d * d; }
      function forceKN() { var eta = medium === "hyd" ? 0.8 : 0.6; return (+P.value * 1e5) * (areaMM2() * 1e-6) * eta / 1000; }
      function calc() {
        var A = areaMM2();
        var v = (medium === "hyd" ? (+Q.value / 60000) : (+Q.value / 60000) * 1.6) / (A * 1e-6) * 1000;
        vmm = v;
        out.p.textContent = P.value; out.d.textContent = D.value; out.q.textContent = Q.value; out.l.textContent = L.value;
        out.f.textContent = forceKN().toFixed(1);
        out.v.textContent = v.toFixed(0);
      }
      function pressureShown() {
        var A = areaMM2(), eta = medium === "hyd" ? 0.8 : 0.6;
        var pReq = (+L.value * 1000) / (A * 1e-6 * eta) / 1e5;
        return Math.min(+P.value, Math.max(0, pReq));
      }
      function step(ts) {
        if (!document.body.contains(root)) return;
        if (!last) last = ts;
        var dt = Math.min(0.1, (ts - last) / 1000); last = ts;
        var blocked = forceKN() < (+L.value);
        reliefOpen = blocked && dir !== 0;
        relief.classList.toggle("on", reliefOpen);
        out.pa.textContent = (dir === 0 ? 0 : pressureShown()).toFixed(0);
        if (dir !== 0 && blocked) {
          out.state.textContent = "الحمل أكبر من قوة النظام — صمام الأمان فاتح ومفيش حركة";
        } else if (dir !== 0) {
          var wobble = medium === "pne" ? Math.sin(ts / 90) * 1.2 : 0;
          pos += dir * (Math.min(60, vmm) * dt * 0.6 + wobble);
          if (pos > 210) { pos = 210; dir = 0; out.state.textContent = "وصلت لآخر الشوط"; }
          if (pos < 18) { pos = 18; dir = 0; out.state.textContent = "رجعت لآخر الشوط"; }
          if (dir !== 0) out.state.textContent = (dir > 0 ? "بسط" : "رجع") + " — الضغط " + pressureShown().toFixed(0) + " بار";
          piston.setAttribute("x", pos); rod.setAttribute("x1", pos + 30);
        }
        raf = requestAnimationFrame(step);
      }
      function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(step); } }
      [P, D, Q, L].forEach(function (e) { e.addEventListener("input", calc); });
      root.querySelector('[data-act="hyd"]').addEventListener("click", function () {
        medium = "hyd"; P.max = 200; if (+P.value < 20) P.value = 140;
        log("<b>هيدروليك</b> — الزيت شبه غير قابل للانضغاط، فالحركة ثابتة وتقدر تشيل أحمال تقيلة بضغط عالي.");
        calc(); startLoop();
      });
      root.querySelector('[data-act="pne"]').addEventListener("click", function () {
        medium = "pne"; P.max = 7; if (+P.value > 7) P.value = 6;
        log("<b>نيوماتيك</b> — الهوا المضغوط في المصانع بيشتغل في حدود 6–7 بار، فالقوة أقل بكتير والحركة أنعم (بسبب انضغاط الهوا).");
        calc(); startLoop();
      });
      root.querySelector('[data-act="extend"]').addEventListener("click", function () {
        dir = 1; log("أمر بسط — الزيت بيدخل جهة المكبس."); startLoop();
      });
      root.querySelector('[data-act="retract"]').addEventListener("click", function () {
        dir = -1; log("أمر رجوع — الزيت بيدخل جهة الساق."); startLoop();
      });
      root.querySelector('[data-act="stop"]').addEventListener("click", function () {
        dir = 0; out.state.textContent = "واقفة"; log("قف — الصمام في وضع محايد."); startLoop();
      });
      calc(); log("جاهز. اضغط «بسّط» وجرّب.");
    }
  };

  /* ---------- 6) Quantity take-off ---------- */
  SIMS.takeoff = {
    html: function () {
      return '' +
        '<div class="sim-row"><label>مسار أفقي (م)</label><input type="range" class="sim-range" data-k="h" min="0" max="200" step="1" value="40"><b class="sim-val" data-out="h">40</b></div>' +
        '<div class="sim-row"><label>صعود (م)</label><input type="range" class="sim-range" data-k="u" min="0" max="30" step="1" value="3"><b class="sim-val" data-out="u">3</b></div>' +
        '<div class="sim-row"><label>نزول (م)</label><input type="range" class="sim-range" data-k="d" min="0" max="30" step="1" value="2"><b class="sim-val" data-out="d">2</b></div>' +
        '<div class="sim-row"><label>هوالك %</label><input type="range" class="sim-range" data-k="w" min="0" max="20" step="1" value="5"><b class="sim-val" data-out="w">5</b></div>' +
        '<div class="sim-out">' +
        '<div class="sim-big"><span>الكمية الأساسية</span><strong data-out="base">45</strong><small>متر</small></div>' +
        '<div class="sim-big"><span>بعد الهوالك</span><strong data-out="tot">47.3</strong><small>متر</small></div>' +
        '</div>' +
        '<div class="sim-formula">الكمية = أفقي + صعود + نزول &nbsp;·&nbsp; أمر الشراء = الكمية × (1 + الهوالك)</div>' +
        '<div class="sim-note">المسافة الرأسية جزء من الكمية. والهوالك بتتحسب بعد الكمية الأساسية كنسبة مكتوبة — مش بديل عن حساب المسار الصح.</div>';
    },
    init: function (root) {
      var ks = ['h', 'u', 'd', 'w'];
      function upd() {
        var v = {};
        ks.forEach(function (k) { var e = root.querySelector('[data-k="' + k + '"]'); v[k] = +e.value; root.querySelector('[data-out="' + k + '"]').textContent = e.value; });
        var base = v.h + v.u + v.d;
        var tot = base * (1 + v.w / 100);
        root.querySelector('[data-out="base"]').textContent = base.toFixed(0);
        root.querySelector('[data-out="tot"]').textContent = tot.toFixed(1);
      }
      ks.forEach(function (k) { root.querySelector('[data-k="' + k + '"]').addEventListener("input", upd); });
      upd();
    }
  };

  window.SIMS = SIMS;
})();
