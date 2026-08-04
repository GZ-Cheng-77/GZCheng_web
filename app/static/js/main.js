/* =================================================================
   main.js — premium interactions
   - theme toggle (persisted)
   - nav background + reading progress + back-to-top on scroll
   - mobile menu
   - scroll reveal (IntersectionObserver)
   - magnetic buttons
   - hero typewriter
   - 3D tilt + light sweep on cards
   - scroll parallax
   - skills radar chart
   ================================================================= */
(function () {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Theme toggle ---- */
  const toggle = document.getElementById("themeToggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---- Scroll-driven: nav, progress, back-to-top, parallax ---- */
  const nav = document.getElementById("nav");
  const progress = document.getElementById("readingProgress");
  const toTop = document.getElementById("toTop");
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("is-scrolled", y > 24);
    if (progress) {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? y / max : 0;
      progress.style.transform = "scaleX(" + pct + ")";
    }
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
    if (!reduceMotion) {
      for (const el of parallaxEls) {
        const speed = parseFloat(el.getAttribute("data-parallax")) || 0;
        el.style.transform = "translate3d(0," + (y * speed).toFixed(1) + "px,0)";
      }
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* ---- Back to top ---- */
  if (toTop) {
    toTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
    );
  }

  /* ---- Mobile menu ---- */
  const burger = document.getElementById("navBurger");
  const links = document.getElementById("navLinks");
  if (burger && links) {
    burger.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        links.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      })
    );
  }

  /* ---- Scroll reveal ---- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---- Magnetic buttons ---- */
  const magnetic = document.querySelectorAll(".magnetic");
  magnetic.forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.3}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });

  /* ---- Stat cards: magnetic pull + cursor glow ---- */
  const stats = document.querySelectorAll(".stat");
  if (!reduceMotion && stats.length) {
    stats.forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${(x * 0.18).toFixed(1)}px, ${(y * 0.22 - 8).toFixed(1)}px)`;
        el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
        el.style.setProperty("--mx", "50%");
        el.style.setProperty("--my", "30%");
      });
    });
  }

  /* ---- Hero typewriter ---- */
  const typed = document.getElementById("heroTyped");
  if (typed) {
    const full = typed.getAttribute("data-text") || typed.textContent || "";
    if (reduceMotion) {
      typed.textContent = full;
    } else {
      typed.textContent = "";
      let i = 0;
      const step = () => {
        if (i <= full.length) {
          typed.textContent = full.slice(0, i);
          i++;
          setTimeout(step, 55);
        }
      };
      setTimeout(step, 450);
    }
  }

  /* ---- Card 3D tilt + light sweep ---- */
  if (!reduceMotion) {
    document.querySelectorAll(".card").forEach((card) => {
      if (!card.querySelector(".card__shine")) {
        const shine = document.createElement("span");
        shine.className = "card__shine";
        card.appendChild(shine);
      }
      card.addEventListener("mouseenter", () => {
        card.style.transition = "none";
      });
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 10;
        const ry = (px - 0.5) * 12;
        card.style.transform = `perspective(800px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px)`;
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("mouseleave", () => {
        card.style.transition = "";
        card.style.transform = "";
      });
    });
  }

  /* ---- About gallery: mouse parallax & tilt ---- */
  const gallery = document.querySelector("[data-gallery]");
  if (!reduceMotion && gallery) {
    const photos = Array.from(gallery.querySelectorAll(".about__photo"));
    gallery.addEventListener("mousemove", (e) => {
      const r = gallery.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      photos.forEach((p) => {
        const depth = parseFloat(p.getAttribute("data-depth")) || 0.12;
        const baseRot = p.classList.contains("about__photo--1") ? -4
                      : p.classList.contains("about__photo--2") ? 5
                      : p.classList.contains("about__photo--3") ? 3
                      : -6;
        p.style.transform = `translate(${(px * depth * 60).toFixed(1)}px, ${(py * depth * 60).toFixed(1)}px) rotate(${baseRot}deg) scale(1)`;
      });
    });
    gallery.addEventListener("mouseleave", () => {
      photos.forEach((p) => {
        p.style.transform = "";
      });
    });
  }

  /* ---- Footer year ---- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---- Timeline page: twinkling starfield + whimsical folded spine ----
     Robust by design:
       • Planets are plain CSS nodes (always visible, never depend on JS).
       • The connecting curve is decorative; if JS fails the page is intact.
       • All measurement is relative to the timeline box, so theme/transform
         (reveal) never skews coordinates. Everything wrapped in try/catch. */
  const timelineEl = document.querySelector(".timeline");
  const starsEl = document.querySelector(".timeline__stars");

  function seedStars() {
    if (!starsEl) return;
    const n = window.innerWidth < 640 ? 40 : 66;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      // 约 1/4 的星星做成"内凹菱形"四芒星（clip-path），其余保持圆形光点
      const isDiamond = Math.random() < 0.26;
      s.className = isDiamond ? "twinkle-star twinkle-star--gem" : "twinkle-star";
      // 菱形星需要更大一点才看得出形状
      const size = isDiamond
        ? (Math.random() * 6 + 6).toFixed(1)
        : (Math.random() * 2 + 1).toFixed(1);
      s.style.width = size + "px";
      s.style.height = size + "px";
      s.style.left = (Math.random() * 100).toFixed(2) + "%";
      s.style.top = (Math.random() * 100).toFixed(2) + "%";
      s.style.animationDelay = (Math.random() * 4).toFixed(2) + "s";
      s.style.animationDuration = (2.4 + Math.random() * 2.6).toFixed(2) + "s";
      const t = Math.random();
      if (t > 0.86) s.style.background = "#ffd9a0";
      else if (t > 0.7) s.style.background = "#bfe0ff";
      frag.appendChild(s);
    }
    starsEl.appendChild(frag);
  }

  /* ---- 流星：约每 5s 一颗，节奏克制，用完即销毁 ----
     • 只在时间轴页（存在 .timeline__stars）运行
     • 页面不可见时不生成，避免后台空转
     • 尊重 prefers-reduced-motion */
  function initMeteors() {
    if (!starsEl || reduceMotion) return;

    function shoot() {
      if (document.hidden) return;
      const m = document.createElement("span");
      m.className = "meteor";
      // 从视口上方偏左出发，向右下坠落；起点随机分布在顶部与左侧
      const fromTop = Math.random() < 0.72;
      if (fromTop) {
        m.style.left = (Math.random() * 88 - 4).toFixed(2) + "vw";
        m.style.top = (Math.random() * 26 - 12).toFixed(2) + "vh";
      } else {
        m.style.left = (Math.random() * 18 - 14).toFixed(2) + "vw";
        m.style.top = (Math.random() * 55 + 4).toFixed(2) + "vh";
      }
      // 长度 / 速度 / 角度轻微随机，避免重复感
      const len = (Math.random() * 130 + 150).toFixed(0);
      const dur = (Math.random() * 0.5 + 1.05).toFixed(2);
      const angle = (Math.random() * 10 + 28).toFixed(1);
      const travel = (Math.random() * 220 + 420).toFixed(0);
      m.style.setProperty("--m-len", len + "px");
      m.style.setProperty("--m-angle", angle + "deg");
      m.style.setProperty("--m-travel", travel + "px");
      m.style.animationDuration = dur + "s";
      // 少量流星带暖色调，呼应土星
      if (Math.random() > 0.74) m.classList.add("meteor--warm");

      starsEl.appendChild(m);
      const kill = setTimeout(function () {
        if (m.parentNode) m.parentNode.removeChild(m);
      }, parseFloat(dur) * 1000 + 400);
      m.addEventListener("animationend", function () {
        clearTimeout(kill);
        if (m.parentNode) m.parentNode.removeChild(m);
      });
    }

    // 每 5s 一颗为基准，±1.4s 抖动，让节奏自然而不密集
    function loop() {
      const wait = 5000 + (Math.random() * 2800 - 1400);
      setTimeout(function () {
        try { shoot(); } catch (e) {}
        loop();
      }, wait);
    }
    setTimeout(function () { try { shoot(); } catch (e) {} }, 1600);
    loop();
  }

  function drawTimeline() {
    if (!timelineEl) return;
    const spine = timelineEl.querySelector(".timeline__spine");
    if (!spine) return;
    spine.innerHTML = "";

    const W = timelineEl.clientWidth;
    const H = timelineEl.clientHeight;
    if (W < 10 || H < 10) return;

    const items = Array.from(timelineEl.querySelectorAll(".timeline__item"));
    const tlRect = timelineEl.getBoundingClientRect();
    const pts = items.map((it) => {
      const node = it.querySelector(".timeline__node");
      const r = node.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - tlRect.left,
        y: r.top + r.height / 2 - tlRect.top,
        left: it.classList.contains("timeline__item--left"),
      };
    });
    if (!pts.length) return;

    // virtual start (above first planet) and end (below last) at center line
    const aug = [{ x: W / 2, y: -36, left: false }].concat(
      pts,
      [{ x: W / 2, y: H + 36, left: false }]
    );

    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);

    const defs = document.createElementNS(NS, "defs");
    const grad = document.createElementNS(NS, "linearGradient");
    grad.setAttribute("id", "tlStroke");
    grad.setAttribute("x1", "0"); grad.setAttribute("y1", "0");
    grad.setAttribute("x2", "0"); grad.setAttribute("y2", "1");
    [["0%", "#9b7bff"], ["50%", "#4fd1c5"], ["100%", "#f6b04a"]].forEach((pair) => {
      const st = document.createElementNS(NS, "stop");
      st.setAttribute("offset", pair[0]);
      st.setAttribute("stop-color", pair[1]);
      grad.appendChild(st);
    });
    defs.appendChild(grad);
    svg.appendChild(defs);

    // whimsical "fold-back": each segment bows toward the OPPOSITE side,
    // so the line crosses the centre between every pair of planets.
    const cross = W <= 760 ? Math.min(W * 0.05, 16) : Math.min(W * 0.1, 50);
    let d = "M " + aug[0].x.toFixed(1) + " " + aug[0].y.toFixed(1) + " ";
    for (let i = 0; i < aug.length - 1; i++) {
      const p0 = aug[i];
      const p1 = aug[i + 1];
      const c1x = p0.left ? p0.x + cross : p0.x - cross;
      const c2x = p1.left ? p1.x - cross : p1.x + cross;
      const dy = p1.y - p0.y;
      const c1y = p0.y + dy * 0.42;
      const c2y = p1.y - dy * 0.42;
      d += "C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + ", " +
                  c2x.toFixed(1) + " " + c2y.toFixed(1) + ", " +
                  p1.x.toFixed(1) + " " + p1.y.toFixed(1) + " ";
    }

    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("class", "timeline__path");
    svg.appendChild(path);
    spine.appendChild(svg);
  }

  try { seedStars(); } catch (e) {}
  try { initMeteors(); } catch (e) {}
  function refreshTimeline() { try { drawTimeline(); } catch (e) {} }
  refreshTimeline();
  window.addEventListener("load", refreshTimeline);
  let tlTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(tlTimer);
    tlTimer = setTimeout(refreshTimeline, 150);
  });
})();
