(() => {
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.matchMedia("(max-width: 768px)").matches;

  /* =========================
     YEAR
     ========================= */
  $("#year").textContent = new Date().getFullYear();

  /* =========================
     THEME (dark/light) + save
     ========================= */
  const root = document.documentElement;
  const themeBtn = $("#themeBtn");
  const themeLabel = $("#themeLabel");
  const THEME_KEY = "ml_theme";

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    themeLabel.textContent = theme === "light" ? "Light" : "Dark";
    localStorage.setItem(THEME_KEY, theme);
  }

  // init theme
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    setTheme(savedTheme);
  } else {
    // если не сохранено — можно стартовать с dark, как на оригинале
    setTheme("dark");
  }

  themeBtn?.addEventListener("click", () => {
    const cur = root.getAttribute("data-theme") || "dark";
    setTheme(cur === "dark" ? "light" : "dark");
  });

  /* =========================
     MOBILE MENU
     ========================= */
  const burger = $("#burger");
  const mobileNav = $("#mobileNav");
  burger?.addEventListener("click", () => mobileNav.classList.toggle("hidden"));

  /* =========================
     SMOOTH SCROLL + close mobile
     ========================= */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;

      const el = document.querySelector(id);
      if (!el) return;

      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "start" });

      if (mobileNav && !mobileNav.classList.contains("hidden")) {
        mobileNav.classList.add("hidden");
      }
    });
  });

  /* =========================
     SCROLL PROGRESS
     ========================= */
  const bar = $("#scrollProgress");
  function updateProgress() {
    const h = document.documentElement;
    const max = Math.max(1, h.scrollHeight - h.clientHeight);
    const p = (h.scrollTop / max) * 100;
    bar.style.width = `${p}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  /* =========================
     REVEAL + STAGGER
     ========================= */
  const revealEls = $$(".reveal");

  // auto delays for elements with data-stagger
  revealEls.forEach((el) => {
    const n = Number(el.dataset.stagger || "0");
    if (n > 0) {
      el.style.setProperty("--d", `${Math.min(420, n * 90)}ms`);
      el.setAttribute("data-delay", "1");
    }
  });

  if (!prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) en.target.classList.add("is-in");
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* =========================
     ACTIVE NAV HIGHLIGHT
     ========================= */
  const navLinks = $$(".navlink").map((a) => ({ a, href: a.getAttribute("href") }));
  const sectionIds = ["about","events","services","team","clients","contacts"];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  if (!prefersReduced && sections.length && navLinks.length) {
    const navIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const id = "#" + en.target.id;
          navLinks.forEach(({ a, href }) => {
            const active = href === id;
            a.style.opacity = active ? "1" : "0.75";
            a.style.color = active ? "var(--text)" : "var(--muted)";
          });
        });
      },
      { threshold: 0.5 }
    );
    sections.forEach((s) => navIO.observe(s));
  }

  /* =========================
     COUNTERS (stats)
     ========================= */
  const counters = $$(".counter");

  function animateCounter(el) {
    const to = Number(el.dataset.to || "0");
    const suffix = el.dataset.suffix || "";
    const prefix = el.dataset.prefix || "";
    const dur = 1100;

    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      // ease-out
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(to * eased);
      el.textContent = `${prefix}${val}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = `${prefix}${to}${suffix}`;
    };
    requestAnimationFrame(tick);
  }

  if (counters.length && !prefersReduced) {
    const cIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        cIO.unobserve(en.target);
        animateCounter(en.target);
      });
    }, { threshold: 0.35 });

    counters.forEach((c) => cIO.observe(c));
  } else {
    counters.forEach((c) => {
      const to = c.dataset.to || "0";
      c.textContent = `${c.dataset.prefix || ""}${to}${c.dataset.suffix || ""}`;
    });
  }

  /* =========================
     SERVICES TABS (original text + prices)
     ========================= */
  const data = {
    promo: {
      desc: "Оформлення бізнес-профілю у Google та просування компанії через GoogleAds",
      price: "від 3000 грн",
      items: [
        { name: "Оформлення бізнес-профілю у Google та точка на карті", price: "від 3000 грн" },
        { name: "Ведення та просування у соцмережах Facebook, Instagram, TikTok", price: "від 3000 грн" },
        { name: "Маркетингова стратегія бренду", price: "від 5000 грн" },
      ],
    },
    branding: {
      desc:
        "В рамках якого ми побудуємо для вашого бізнесу сильний бренд і нову філософію. Ми акумулюємо ваш бізнес та змусимо його розвиватися й змінюватися разом із цифровими трендами.",
      price: "від 2000 грн",
      items: [
        { name: "Неймінг", price: "від 2000 грн" },
        { name: "Фірмовий стиль", price: "від 5000 грн" },
        { name: "Маркетингова стратегія бренду", price: "від 5000 грн" },
      ],
    },
  };

  const tabBtns = $$(".tabBtn");
  const tabDesc = $("#tabDesc");
  const tabList = $("#tabList");
  const tabPrice = $("#tabPrice");

  function renderTab(key) {
    const d = data[key];
    if (!d) return;

    tabBtns.forEach((b) => {
      const active = b.dataset.tab === key;
      b.style.background = active ? "var(--accent)" : "transparent";
      b.style.color = active ? "#0B0B0F" : "var(--text)";
      b.style.opacity = active ? "1" : "0.85";
    });

    tabDesc.textContent = d.desc;
    tabPrice.textContent = d.price;

    tabList.innerHTML = d.items
      .map(
        (it) => `
      <div class="flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 active:scale-[0.99] transition"
           style="border-color: var(--stroke); background: var(--panel2);">
        <span style="color: var(--text);">${it.name}</span>
        <span class="font-semibold whitespace-nowrap" style="color: var(--accent);">${it.price}</span>
      </div>`
      )
      .join("");
  }

  renderTab("promo");
  tabBtns.forEach((b) => b.addEventListener("click", () => renderTab(b.dataset.tab)));

  /* =========================
     PROJECTS SLIDER
     ========================= */
  const track = $("#projectTrack");
  const prev = $("#prevProject");
  const next = $("#nextProject");
  const progress = $("#projectProgress");
  const pagerDots = $$(".pagerDot");
  let idx = 0;

  function slidesCount() {
    return track ? track.children.length : 0;
  }

  function setActiveDot() {
    pagerDots.forEach((d, i) => {
      d.style.background = i === idx ? "var(--accent)" : "transparent";
      d.style.borderColor = "var(--stroke)";
      d.style.transform = i === idx ? "scale(1.15)" : "scale(1)";
      d.style.transition = "transform .2s ease";
    });
  }

  function updateSlider() {
    const count = slidesCount();
    if (!count) return;
    idx = (idx + count) % count;

    track.style.transform = `translate3d(${-idx * 100}%, 0, 0)`;
    if (progress) progress.style.width = `${(idx + 1) * (100 / count)}%`;

    setActiveDot();
  }

  prev?.addEventListener("click", () => { idx--; updateSlider(); });
  next?.addEventListener("click", () => { idx++; updateSlider(); });

  pagerDots.forEach((d) => {
    d.addEventListener("click", () => {
      idx = Number(d.dataset.go || "0");
      updateSlider();
    });
  });

  // swipe (mobile)
  if (track) {
    let x0 = 0, dx = 0, dragging = false;
    track.addEventListener("touchstart", (e) => {
      dragging = true;
      x0 = e.touches[0].clientX;
      dx = 0;
    }, { passive: true });

    track.addEventListener("touchmove", (e) => {
      if (!dragging) return;
      dx = e.touches[0].clientX - x0;
    }, { passive: true });

    track.addEventListener("touchend", () => {
      dragging = false;
      if (Math.abs(dx) > 45) {
        idx += dx < 0 ? 1 : -1;
        updateSlider();
      }
    });
  }

  updateSlider();

  // autoplay like Tilda-ish (pause on interaction)
  let auto = setInterval(() => { idx++; updateSlider(); }, 6500);
  [prev, next, track].forEach((el) => {
    el?.addEventListener("mouseenter", () => clearInterval(auto));
    el?.addEventListener("mouseleave", () => {
      clearInterval(auto);
      auto = setInterval(() => { idx++; updateSlider(); }, 6500);
    });
  });

  /* =========================
     MARQUEE CLIENTS (infinite)
     ========================= */
  const marquee = $("#marquee");
  if (marquee && !prefersReduced) {
    marquee.innerHTML = marquee.innerHTML + marquee.innerHTML;

    let x = 0;
    let speed = isMobile ? 0.5 : 0.7;

    const step = () => {
      x -= speed;
      const half = marquee.scrollWidth / 2;
      if (Math.abs(x) >= half) x = 0;
      marquee.style.transform = `translate3d(${x}px, 0, 0)`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);

    marquee.addEventListener("mouseenter", () => (speed = 0.25));
    marquee.addEventListener("mouseleave", () => (speed = isMobile ? 0.5 : 0.7));
  }

  /* =========================
     FORM (validation demo)
     ========================= */
  const form = $("#leadForm");
  const ok = $("#formOk");

  function setErr(name, on) {
    const p = document.querySelector(`[data-err="${name}"]`);
    if (!p) return;
    p.classList.toggle("hidden", !on);
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    ok.classList.add("hidden");

    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    setErr("name", !name);
    setErr("email", !emailOk);

    if (!name || !emailOk) return;

    form.reset();
    ok.classList.remove("hidden");
  });

  /* =========================
     PARALLAX (scroll) + “power” (pointer/gyro)
     ========================= */
  const parallaxEls = $$("[data-parallax]");
  if (!prefersReduced && parallaxEls.length) {
    let latestY = window.scrollY || 0;
    let ticking = false;

    function updateScrollParallax() {
      const factor = isMobile ? 0.78 : 1;
      parallaxEls.forEach((el) => {
        const speed = Number(el.dataset.speed || "0.08") * factor;
        const axis = el.dataset.parallaxAxis || "y";
        const val = latestY * speed;

        if (axis === "x") el.style.transform = `translate3d(${val}px, 0, 0)`;
        else el.style.transform = `translate3d(0, ${val}px, 0)`;
      });
      ticking = false;
    }

    window.addEventListener("scroll", () => {
      latestY = window.scrollY || 0;
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollParallax);
      }
    }, { passive: true });

    updateScrollParallax();
  }

  /* =========================
     TILT (desktop) - lightweight
     ========================= */
  const tiltEls = $$("[data-tilt]");
  if (!prefersReduced && tiltEls.length && !isMobile) {
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    tiltEls.forEach((el) => {
      const max = Number(el.dataset.tiltMax || "6");
      el.style.transformStyle = "preserve-3d";

      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;

        const rx = clamp((0.5 - py) * max * 2, -max, max);
        const ry = clamp((px - 0.5) * max * 2, -max, max);

        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
      });

      el.addEventListener("mouseleave", () => {
        el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)";
      });
    });
  }

  /* =========================
     “POWER MOBILE” – gyro parallax (optional)
     (работает только если браузер даёт разрешение)
     ========================= */
  if (!prefersReduced && isMobile) {
    const gyroTargets = parallaxEls.slice(0, 6); // ограничим количество
    if (gyroTargets.length) {
      const applyGyro = (gamma, beta) => {
        // gamma: left/right, beta: front/back
        const gx = (gamma || 0) / 45; // ~[-1..1]
        const gy = (beta || 0) / 45;

        gyroTargets.forEach((el, i) => {
          const depth = (Number(el.dataset.speed || 0.06) + i * 0.01) * 18;
          const tx = gx * depth;
          const ty = gy * depth;
          // добавляем к текущему transform (не ломая scroll-parallax): используем CSS vars
          el.style.setProperty("--gx", `${tx}px`);
          el.style.setProperty("--gy", `${ty}px`);
          el.style.transform += ` translate3d(var(--gx, 0px), var(--gy, 0px), 0)`;
        });
      };

      // iOS требует permission
      async function requestGyro() {
        try {
          if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
            const res = await DeviceMotionEvent.requestPermission();
            if (res !== "granted") return;
          }
          window.addEventListener("deviceorientation", (e) => applyGyro(e.gamma, e.beta), true);
        } catch (_) {}
      }

      // запускаем по первому тапу, чтобы не раздражать
      window.addEventListener("touchstart", requestGyro, { once: true, passive: true });
    }
  }

})();
