// Whilson Software Pvt Ltd - site scripts
(function () {
  "use strict";
  // Set this to the company's enquiry mailbox
  var ENQUIRY_EMAIL = "director@whilsoft.in";   // where Send enquiry submissions go
  var PUBLIC_EMAIL = "info@whilsoft.in";       // shown to visitors if sending fails
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  /* ---------- Theme (dark / light) ---------- */
  try {
    var saved = localStorage.getItem("whilson-theme");
    if (saved) root.setAttribute("data-theme", saved);
  } catch (e) {}
  document.getElementById("themeToggle").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("whilson-theme", next); } catch (e) {}
  });

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  toggle.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  links.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
  });

  /* ---------- Scroll: header, progress, back-to-top, active link ---------- */
  var header = document.querySelector(".site-header");
  var bar = document.getElementById("progress");
  var toTop = document.getElementById("toTop");
  var navAs = Array.prototype.slice.call(links.querySelectorAll("a"));
  var secs = navAs.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle("scrolled", y > 10);
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    toTop.classList.toggle("show", y > 700);
    var current = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < 140) current = i; });
    navAs.forEach(function (a, i) { a.classList.toggle("active", i === current); });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  toTop.addEventListener("click", function () { scrollTo({ top: 0, behavior: "smooth" }); });

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Reveal on scroll ---------- */
  var items = document.querySelectorAll(".tile, .ai-card, .lifecycle li, .delivery > div, .roadmap li, .stat, .readiness, .contact, .sec-head");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.1 });
    items.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (i % 3) * 80 + "ms";
      io.observe(el);
    });
  }

  /* ---------- Count-up stats ---------- */
  var counters = document.querySelectorAll("[data-count]");
  function runCount(el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || "", t0 = null;
    if (reduced) { el.textContent = end + suf; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } });
    });
    counters.forEach(function (c) { co.observe(c); });
  } else counters.forEach(runCount);

  /* ---------- Spotlight hover ---------- */
  document.querySelectorAll(".spot").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--x", e.clientX - r.left + "px");
      el.style.setProperty("--y", e.clientY - r.top + "px");
    });
  });

  /* ---------- Hero terminal typing ---------- */
  var lines = [
    ['<span class="dim">$</span> whilson assess --env production', 0],
    ['<span class="ok">✓</span> Network, compute &amp; storage inventoried', 1],
    ['<span class="ok">✓</span> Endpoint &amp; identity controls verified', 1],
    ['<span class="ai">◆ AIOps</span> anomaly model trained on baseline telemetry', 1],
    ['<span class="ai">◆ GenAI</span> private assistant ready for IT helpdesk', 1],
    ['<span class="ok">✓</span> 24×7 monitoring active. One accountable partner.', 1]
  ];
  var pre = document.getElementById("typed");
  if (reduced) {
    pre.innerHTML = lines.map(function (l) { return l[0]; }).join("\n");
  } else {
    var li = 0;
    (function nextLine() {
      if (li >= lines.length) { pre.innerHTML += '<span class="caret"></span>'; return; }
      var html = lines[li][0], tmp = document.createElement("div");
      tmp.innerHTML = html;
      var plain = tmp.textContent, ci = 0, base = pre.innerHTML;
      if (lines[li][1]) {
        // output lines appear at once
        setTimeout(function () { pre.innerHTML = base + html + "\n"; li++; nextLine(); }, 420);
      } else {
        (function type() {
          ci++;
          pre.innerHTML = base + plain.slice(0, ci).replace(/&/g, "&amp;") + '<span class="caret"></span>';
          if (ci < plain.length) setTimeout(type, 38);
          else setTimeout(function () { pre.innerHTML = base + html + "\n"; li++; nextLine(); }, 350);
        })();
      }
    })();
  }

  /* ---------- Neural network canvas ---------- */
  var cv = document.getElementById("neural");
  if (cv && cv.getContext && !reduced) {
    var ctx = cv.getContext("2d"), pts = [], W, H, dpr = Math.min(devicePixelRatio || 1, 2);
    function size() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(90, Math.floor(W * H / 14000));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 });
    }
    size(); addEventListener("resize", size);
    var mouse = { x: -999, y: -999 };
    cv.parentElement.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    cv.parentElement.addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
    var visible = true;
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
    (function draw() {
      requestAnimationFrame(draw);
      if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      var light = root.getAttribute("data-theme") === "light";
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 16000) {
            ctx.strokeStyle = (light ? "rgba(79,70,229," : "rgba(129,140,248,") + (1 - d / 16000) * .35 + ")";
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        var md = (p.x - mouse.x) * (p.x - mouse.x) + (p.y - mouse.y) * (p.y - mouse.y);
        if (md < 30000) {
          ctx.strokeStyle = "rgba(34,211,238," + (1 - md / 30000) * .6 + ")";
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = light ? "rgba(79,70,229,.6)" : "rgba(165,180,252,.8)";
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 6.283); ctx.fill();
      }
    })();
  }

  /* ---------- Services tabs ---------- */
  var tabs = document.querySelectorAll(".tabs button");
  tabs.forEach(function (b) {
    b.addEventListener("click", function () {
      tabs.forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      document.querySelectorAll(".tab-panel").forEach(function (p) { p.classList.toggle("active", p.id === "tab-" + b.dataset.tab); });
    });
  });

  /* ---------- AI readiness quiz ---------- */
  var quiz = document.getElementById("aiQuiz");
  quiz.addEventListener("submit", function (e) {
    e.preventDefault();
    var total = 0, answered = 0;
    for (var i = 1; i <= 5; i++) {
      var c = quiz.querySelector('input[name="q' + i + '"]:checked');
      if (c) { answered++; total += +c.value; }
    }
    var warn = quiz.querySelector(".warn");
    if (answered < 5) {
      if (!warn) { warn = document.createElement("p"); warn.className = "warn"; quiz.querySelector(".btn").after(warn); }
      warn.textContent = "Please answer all five questions.";
      return;
    }
    if (warn) warn.remove();
    var pct = Math.round(total / 10 * 100), level, text;
    if (pct >= 80) { level = "AI-ready: time to scale"; text = "Your foundations are strong. Focus on production-grade platforms, AIOps and governance to scale AI safely."; }
    else if (pct >= 50) { level = "Building momentum"; text = "You have key pieces in place. A focused pilot plus targeted infrastructure and security upgrades will close the gaps."; }
    else { level = "Getting started"; text = "Start with a readiness assessment covering data, compute and security, then pick one high-value use case to pilot."; }
    var res = document.getElementById("quizResult");
    res.hidden = false;
    document.getElementById("quizLevel").textContent = level;
    document.getElementById("quizText").textContent = text;
    var ring = res.querySelector(".val"), out = document.getElementById("quizScore");
    ring.style.strokeDashoffset = 327;
    requestAnimationFrame(function () { requestAnimationFrame(function () { ring.style.strokeDashoffset = 327 - 327 * pct / 100; }); });
    out.textContent = pct + "%";
  });

  /* ---------- Contact form (emails enquiries via FormSubmit) ---------- */
  var form = document.getElementById("contactForm");
  var note = document.getElementById("formNote");
  var sendBtn = form.querySelector('button[type="submit"]');
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.elements._honey.value) return; // spam bot
    var ok = true;
    ["name", "email", "message"].forEach(function (n) {
      var f = form.elements[n];
      var valid = f.value.trim() !== "" && (n !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
      f.classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) { note.style.color = "#F87171"; note.textContent = "Please fill in your name, a valid email and a message."; return; }

    var d = form.elements;
    var data = {
      Name: d.name.value, Company: d.company.value, Email: d.email.value, Phone: d.phone.value,
      "Area of interest": d.topic.value, Message: d.message.value,
      _subject: "New website enquiry: " + d.topic.value + " (" + d.name.value + ")",
      _replyto: d.email.value, _template: "table"
    };
    sendBtn.disabled = true; sendBtn.textContent = "Sending...";
    note.style.color = ""; note.textContent = "";

    fetch("https://formsubmit.co/ajax/" + ENQUIRY_EMAIL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== "true") throw new Error(j.message || "failed"); }); })
      .then(function () {
        form.reset();
        note.style.color = "";
        note.textContent = "Thank you! Your enquiry has been sent. Our team will get back to you shortly.";
      })
      .catch(function () {
        note.style.color = "#F87171";
        note.innerHTML = 'Sorry, the message could not be sent. Please email us at <a href="mailto:' + PUBLIC_EMAIL + '">' + PUBLIC_EMAIL + '</a> or call +91 93106 63365.';
      })
      .then(function () { sendBtn.disabled = false; sendBtn.textContent = "Send enquiry"; });
  });
})();
