/* محاكاة تفاعلية — ميكاترونكس بالمصري */
(function () {
  "use strict";

  function h(s) { return s; }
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
        var pct = Math.min(100, (I / 6) * 100);
        root.querySelector('[data-out="bar"]').style.width = pct + "%";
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
        '<rect x="8" y="58" width="20" height="34" rx="3" class="batt"/><text x="4" y="108" class="lbl">12V</text>' +
        '<line x1="28" y1="75" x2="70" y2="75" class="wire"/>' +
        '<line x1="70" y1="75" x2="95" y2="55" class="wire sw" data-part="sw"/>' +
        '<circle cx="72" cy="75" r="4" class="node"/><circle cx="98" cy="55" r="4" class="node"/>' +
        '<line x1="98" y1="55" x2="150" y2="55" class="wire"/>' +
        '<circle cx="170" cy="55" r="18" class="lamp" data-part="lamp"/><text x="158" y="20" class="lbl">لمبة</text>' +
        '<line x1="188" y1="55" x2="235" y2="55" class="wire"/>' +
        '<line x1="235" y1="55" x2="235" y2="110" class="wire"/>' +
        '<line x1="235" y1="110" x2="18" y2="110" class="wire"/>' +
        '<line x1="18" y1="110" x2="18" y2="92" class="wire"/>' +
        '</svg></div>' +
        '<button class="sim-btn" data-act="toggle">اضغط المفتاح</button>' +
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
        sw.setAttribute("x2", closed ? "95" : "95");
        sw.setAttribute("y2", closed ? "75" : "55");
        lamp.classList.toggle("on", closed);
        state.textContent = closed ? "الدايرة مقفولة — التيار ماشي واللمبة نوّرت (12 فولت ÷ 24 أوم = 0.5 أمبير)" : "الدايرة مفتوحة — مفيش تيار واللمبة مطفية";
        btn.textContent = closed ? "افتح المفتاح" : "اقفل المفتاح";
      }
      btn.addEventListener("click", function () { closed = !closed; draw(); });
      draw();
    }
  };

  /* ---------- 3) Star-delta sequence ---------- */
  SIMS.stardelta = {
    html: function () {
      return '' +
        '<div class="sim-chips">' +
        '<span class="sim-chip" data-part="main">رئيسي</span>' +
        '<span class="sim-chip" data-part="star">ستار</span>' +
        '<span class="sim-chip" data-part="delta">دلتا</span>' +
        '</div>' +
        '<div class="sim-state" data-out="state">متوقف</div>' +
        '<div class="sim-actions"><button class="sim-btn" data-act="start">ستارت</button><button class="sim-btn ghost" data-act="stop">إيقاف</button></div>' +
        '<div class="sim-meter"><span>تيار البدء</span><div class="sim-bar"><i data-out="cur" style="width:0%"></i></div><b data-out="curTxt">0%</b></div>' +
        '<div class="sim-note">في ستار التيار والعزم بينزلوا لحدود الثلث (الملف بياخد جهد أقل بـ √3). بعد المدة، دلتا بتقفل والموتور يكمل بجهد كامل. لاحظ إن ستار ودلتا ما بيقفلوش مع بعض أبدًا.</div>';
    },
    init: function (root) {
      var t = null, phase = "idle", secs = 0;
      var chips = { main: root.querySelector('[data-part="main"]'), star: root.querySelector('[data-part="star"]'), delta: root.querySelector('[data-part="delta"]') };
      var state = root.querySelector('[data-out="state"]');
      var cur = root.querySelector('[data-out="cur"]');
      var curTxt = root.querySelector('[data-out="curTxt"]');
      function paint() {
        chips.main.classList.toggle("on", phase !== "idle");
        chips.star.classList.toggle("on", phase === "star");
        chips.delta.classList.toggle("on", phase === "delta");
        var pct = phase === "star" ? 33 : (phase === "delta" ? 100 : 0);
        cur.style.width = pct + "%";
        curTxt.textContent = pct + "%";
        if (phase === "idle") state.textContent = "متوقف";
        if (phase === "star") state.textContent = "ستار شغال — عدّاد " + (3 - secs) + " ثانية قبل دلتا";
        if (phase === "delta") state.textContent = "دلتا شغال — الموتور على جهد كامل";
      }
      function start() {
        if (phase !== "idle") return;
        phase = "star"; secs = 0; paint();
        t = setInterval(function () {
          secs++;
          if (secs >= 3) { clearInterval(t); phase = "delta"; }
          paint();
        }, 1000);
      }
      function stop() { clearInterval(t); phase = "idle"; secs = 0; paint(); }
      root.querySelector('[data-act="start"]').addEventListener("click", start);
      root.querySelector('[data-act="stop"]').addEventListener("click", stop);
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
      root.querySelector('[data-act="start"]').addEventListener("click", function () {
        startPressed = true; evalLadder(); startPressed = false;
      });
      root.querySelector('[data-act="stop"]').addEventListener("click", function () {
        stopClosed = !stopClosed; evalLadder();
      });
      root.querySelector('[data-act="reset"]').addEventListener("click", function () {
        stopClosed = true; motor = false; evalLadder();
      });
      evalLadder();
    }
  };

  window.SIMS = SIMS;
})();
