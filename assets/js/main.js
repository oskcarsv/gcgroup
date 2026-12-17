(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =======================================================
     Nav
     ======================================================= */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("mobile-menu");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.hidden = !open;
  };
  toggle.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

  /* =======================================================
     Reveal + active section
     ======================================================= */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
        el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 5) * 70}ms`;
        el.classList.add("is-visible");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    reveals.forEach((el) => io.observe(el));
  } else {
    document.documentElement.classList.add("no-io");
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  const navLinks = [...document.querySelectorAll(".nav__links a")];
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });
  }

  /* =======================================================
     Configurador
     ======================================================= */
  const INDUSTRIES = {
    retail: "retail y comercio",
    finanzas: "servicios financieros",
    manufactura: "manufactura y distribución",
    educacion: "educación",
    movilidad: "aeropuertos y movilidad",
    servicios: "servicios profesionales",
  };
  const GOALS = {
    crecer: {
      title: (i) => `Crecer ingresos en ${i}: más demanda, mejor convertida.`,
      steps: [
        "Diagnóstico comercial: canales, márgenes y fugas en el embudo de ventas.",
        "Rediseño de la propuesta de valor y del modelo de go-to-market.",
        "Agentes de IA en WhatsApp para prospectar, cotizar y dar seguimiento.",
      ],
      tags: ["Estrategia", "Tecnología e IA"],
    },
    costos: {
      title: (i) => `Reducir costos en ${i} sin sacrificar capacidad.`,
      steps: [
        "Mapa de costos y procesos: dónde se concentra el esfuerzo sin retorno.",
        "Automatización de tareas repetitivas con IA integrada a sus sistemas.",
        "Equipos nearshore para operar funciones clave con mayor eficiencia.",
      ],
      tags: ["Estrategia", "Tecnología e IA", "Talento"],
    },
    ia: {
      title: (i) => `IA con impacto medible para ${i}, no pilotos sin fin.`,
      steps: [
        "Selección de casos de uso con retorno claro y datos disponibles.",
        "Arquitectura segura sobre sus datos, políticas y sistemas actuales.",
        "Despliegue en producción, medición de resultados y adopción del equipo.",
      ],
      tags: ["Tecnología e IA"],
    },
    escalar: {
      title: (i) => `Escalar su equipo en ${i} con talento senior desde Guatemala.`,
      steps: [
        "Definición de perfiles, responsabilidades y modelo de integración.",
        "Conformación de células dedicadas de ingeniería, analítica u operación.",
        "Gestión continua y transferencia de capacidades a su organización.",
      ],
      tags: ["Talento"],
    },
    expandir: {
      title: (i) => `Entrar a nuevos mercados en ${i} con una ruta clara.`,
      steps: [
        "Análisis de mercado, competencia y tamaño de la oportunidad.",
        "Modelo de entrada, estructura financiera y consideraciones fiscales.",
        "Plan de ejecución comercial y equipo para el lanzamiento.",
      ],
      tags: ["Estrategia", "Talento"],
    },
  };

  const state = { industry: "retail", goal: "crecer" };
  const result = document.querySelector(".config__result");
  const $title = document.getElementById("cfg-title");
  const $steps = document.getElementById("cfg-steps");
  const $tags = document.getElementById("cfg-tags");

  const renderConfig = (animate) => {
    const g = GOALS[state.goal];
    const apply = () => {
      $title.textContent = g.title(INDUSTRIES[state.industry]);
      $steps.innerHTML = g.steps.map((s) => `<li>${s}</li>`).join("");
      $tags.innerHTML = g.tags.map((t) => `<span>${t}</span>`).join("");
      result.classList.remove("is-updating");
    };
    if (animate && !reduceMotion) { result.classList.add("is-updating"); setTimeout(apply, 200); } else apply();
  };

  document.querySelectorAll(".chips").forEach((group) => {
    group.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      group.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      state[group.dataset.group] = chip.dataset.value;
      renderConfig(true);
    });
  });

  document.getElementById("cfg-cta").addEventListener("click", () => {
    const area = document.querySelector('select[name="area"]');
    const msg = document.querySelector('textarea[name="mensaje"]');
    area.value = GOALS[state.goal].tags[0];
    if (!msg.value.trim()) {
      const label = document.querySelector(`.chip[data-value="${state.goal}"]`).textContent;
      msg.value = `Industria: ${INDUSTRIES[state.industry]}. Prioridad: ${label.toLowerCase()}.\n`;
    }
  });
  renderConfig(false);

  /* =======================================================
     Formulario (MVP: abre el cliente de correo)
     ======================================================= */
  const form = document.getElementById("contact-form");
  const status = form.querySelector(".form__status");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((input) => {
      const valid = input.type === "email" ? /\S+@\S+\.\S+/.test(input.value) : input.value.trim() !== "";
      input.closest(".field").classList.toggle("is-invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) { status.textContent = "Por favor complete los campos requeridos."; return; }
    const d = Object.fromEntries(new FormData(form));
    const body = [
      `Nombre: ${d.nombre}`, d.cargo ? `Cargo: ${d.cargo}` : null, `Empresa: ${d.empresa}`,
      `Correo: ${d.correo}`, `Área de interés: ${d.area}`, "", d.mensaje,
    ].filter((l) => l !== null).join("\n");
    window.location.href = `mailto:hola@gcgroup.pro?subject=${encodeURIComponent(`Contacto web: ${d.empresa} · ${d.area}`)}&body=${encodeURIComponent(body)}`;
    status.textContent = "Gracias. Abrimos su correo para enviar el mensaje.";
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  /* =======================================================
     SEÑAL — firma visual generativa
     Cada imagen se traza con líneas verticales cuyo grosor
     sigue un campo de intensidad, y se disuelve en píxeles.
     ======================================================= */
  const BLUE = "#1B3BFF";
  const WHITE = "#FFFFFF";
  const BLACK = "#0A0A0B";
  const GREY = "#F2F2F0";

  const hash = (x, y, s = 0) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const cone = (u, c, peak, w, k = 1.25) => peak * Math.pow(Math.max(0, 1 - Math.abs(u - c) / w), k);

  // Campos de intensidad (u, v en 0..1, v=0 arriba) → 0..1
  const FIELDS = {
    // Volcanes de Agua, Acatenango y Fuego, con la fumarola de Fuego
    hero: (u, v, t) => {
      const ridge =
        Math.max(
          cone(u, 0.27, 0.70, 0.30),
          cone(u, 0.655, 0.80, 0.26),
          cone(u, 0.735, 0.70, 0.17),
          0.16 + 0.04 * Math.sin(u * 23) + 0.02 * Math.sin(u * 61)
        );
      const alt = 1 - v;
      if (alt < ridge) {
        const shade = u < 0.27 || (u > 0.5 && u < 0.655) ? 0.18 : 0;
        return 0.62 + shade + 0.18 * smooth(ridge, 0, alt);
      }
      // Fumarola del volcán de Fuego, a la deriva hacia la derecha
      const px = 0.735 + (alt - 0.70) * 0.9 + 0.02 * Math.sin(alt * 18 - t * 0.6);
      const spread = 0.012 + (alt - 0.70) * 0.22;
      const plume = alt > 0.70 ? Math.exp(-Math.pow((u - px) / spread, 2)) * smooth(1.05, 0.72, alt) : 0;
      return 0.08 + 0.1 * alt + 0.55 * plume;
    },
    kora: (u, v, t) => 0.12 + 0.5 * (0.5 + 0.5 * Math.sin(u * 7 + v * 4 - t * 0.5)) * (1 - v * 0.6),
    display: (u, v, t) => {
      const cols = 4, rows = 3;
      const gx = u * cols, gy = (v - 0.12) / 0.76 * rows;
      if (gy < 0 || gy >= rows) return 0.06;
      const fx = gx % 1, fy = gy % 1;
      if (fx < 0.1 || fx > 0.9 || fy < 0.12 || fy > 0.88) return 0.06;
      const on = hash(Math.floor(gx), Math.floor(gy), Math.floor(t / 1.6)) > 0.55;
      return on ? 0.92 : 0.32;
    },
    vision: (u, v) => {
      const head = Math.hypot((u - 0.5) / 0.15, (v - 0.4) / 0.19);
      const body = v > 0.62 ? Math.abs(u - 0.5) / (0.18 + (v - 0.62) * 0.9) : 9;
      return head < 1 || body < 1 ? 0.85 : 0.1;
    },
    portrait: (u, v, t, seed) => {
      const ox = (hash(seed, 1) - 0.5) * 0.08;
      const head = Math.hypot((u - 0.5 - ox) / 0.19, (v - 0.38) / 0.22);
      const body = v > 0.64 ? Math.abs(u - 0.5 - ox * 0.5) / (0.24 + (v - 0.64) * 0.85) : 9;
      const light = 0.15 * (1 - u);
      return head < 1 || body < 1 ? 0.78 + light : 0.08 + 0.06 * v;
    },
    "art-a": (u, v) => {
      const d = Math.hypot(u - 0.78, (v - 1.05) * 0.8);
      return 0.15 + 0.75 * (0.5 + 0.5 * Math.cos(d * 26));
    },
    "art-b": (u, v) => {
      const bars = [0.35, 0.5, 0.42, 0.62, 0.58, 0.78, 0.9];
      const i = Math.min(bars.length - 1, Math.floor(u * bars.length));
      return 1 - v < bars[i] * 0.85 ? 0.85 : 0.06;
    },
    "art-c": (u, v) => {
      const wave = 0.5 + 0.18 * Math.sin(u * 9) + 0.08 * Math.sin(u * 23);
      return Math.abs(v - wave) < 0.06 ? 0.95 : 0.1 + 0.25 * smooth(0, 1, Math.abs(v - wave));
    },
  };

  // Estilo por pieza: fondo, tinta, paso, disolución
  const STYLES = {
    hero:     { bg: BLUE,  ink: WHITE, step: 7, dissolve: { to: WHITE, from: 0.84, cell: 16 }, animate: 0.35 },
    kora:     { bg: BLUE,  ink: WHITE, step: 6, dissolve: { to: "#141416", from: 0.9, cell: 12 }, animate: 0.5 },
    display:  { bg: BLUE,  ink: WHITE, step: 6, dissolve: { to: "#141416", from: 0.9, cell: 12 }, animate: 0.8 },
    vision:   { bg: BLUE,  ink: WHITE, step: 6, dissolve: { to: "#141416", from: 0.9, cell: 12 } },
    portrait: { bg: BLUE,  ink: WHITE, step: 5, dissolve: { to: GREY, from: 0.9, cell: 10 } },
    "art-a":  { bg: BLACK, ink: WHITE, step: 6 },
    "art-b":  { bg: GREY,  ink: BLUE,  step: 6, dissolve: { to: WHITE, from: 0.88, cell: 12 } },
    "art-c":  { bg: BLUE,  ink: WHITE, step: 6 },
  };

  const pieces = [];
  let seedCounter = 0;

  document.querySelectorAll("canvas[data-signal]").forEach((canvas) => {
    const name = canvas.dataset.signal;
    if (!FIELDS[name]) return;
    pieces.push({ canvas, ctx: canvas.getContext("2d"), name, seed: ++seedCounter, visible: false, w: 0, h: 0 });
  });

  const size = (p) => {
    const r = p.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    p.w = r.width; p.h = r.height;
    p.canvas.width = Math.max(1, Math.round(r.width * dpr));
    p.canvas.height = Math.max(1, Math.round(r.height * dpr));
    p.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (p, t) => {
    const { ctx, w, h, name, seed } = p;
    if (!w || !h) return;
    const st = STYLES[name];
    const field = FIELDS[name];
    const step = w < 520 ? Math.max(4, st.step - 2) : st.step;
    const dy = 2;
    const maxW = step * 0.92;

    ctx.fillStyle = st.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = st.ink;

    // Líneas de escaneo
    for (let x = step / 2; x < w; x += step) {
      const u = x / w;
      for (let y = 0; y < h; y += dy) {
        const f = field(u, y / h, t, seed);
        const lw = 0.6 + f * (maxW - 0.6);
        if (lw > 0.7) ctx.fillRect(x - lw / 2, y, lw, dy);
      }
    }

    // Disolución en píxeles hacia el borde inferior
    const d = st.dissolve;
    if (d) {
      const cell = w < 520 ? Math.round(d.cell * 0.75) : d.cell;
      const y0 = Math.floor((h * d.from) / cell) * cell;
      const tick = Math.floor(t * 2.2);
      for (let y = y0; y < h; y += cell) {
        const depth = (y - y0) / Math.max(1, h - y0);
        for (let x = 0; x < w; x += cell) {
          const r = hash(x / cell, y / cell, seed + (hash(x, y) > 0.82 ? tick : 0));
          if (r < 0.15 + depth * 0.95) {
            ctx.fillStyle = d.to;
            ctx.fillRect(x, y, cell, cell);
          } else if (r > 0.96 - depth * 0.1) {
            ctx.fillStyle = st.ink;
            ctx.fillRect(x, y, cell, cell);
          }
        }
      }
    }
  };

  const drawAll = (t) => pieces.forEach((p) => { if (p.visible || t === 0) draw(p, t); });

  const resizeAll = () => { pieces.forEach(size); drawAll(0); };
  resizeAll();
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resizeAll, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resizeAll);

  if ("IntersectionObserver" in window) {
    const vis = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const p = pieces.find((q) => q.canvas === e.target);
        if (p) p.visible = e.isIntersecting;
      });
    });
    pieces.forEach((p) => vis.observe(p.canvas));
  }

  // Animación a baja frecuencia: se siente como una señal, no como un efecto
  if (!reduceMotion) {
    let last = 0;
    const loop = (ms) => {
      if (ms - last > 140) {
        last = ms;
        const t = ms / 1000;
        pieces.forEach((p) => { if (p.visible && STYLES[p.name].animate) draw(p, t * STYLES[p.name].animate * 2); });
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* =======================================================
     EXPERIENCIA DE SCROLL
     GSAP ScrollTrigger sobre scroll nativo.
     Si las librerías no cargan o el usuario prefiere menos
     movimiento, el sitio funciona igual sin ellas.
     ======================================================= */

  // Nav: se oculta al bajar y reaparece al subir
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    nav.classList.toggle("is-hidden", y > lastY && y > 400 && menu.hidden);
    lastY = y;
  }, { passive: true });

  const hasGsap = window.gsap && window.ScrollTrigger;
  if (!hasGsap || reduceMotion) {
    document.documentElement.classList.add("no-motion");
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  document.documentElement.classList.add("has-motion");

  // Scroll nativo (sin Lenis): más fluido y confiable en trackpad, mouse y móvil.

  const ease = "expo.out";

  /* ---- Entrada del hero ---- */
  gsap.timeline({ delay: 0.15 })
    .from(".hero__title .line > span", { yPercent: 115, duration: 1.4, stagger: 0.12, ease })
    .from(".hero__tag", { opacity: 0, y: 12, duration: 1, ease }, 0.2)
    .from(".hero__side", { opacity: 0, y: 24, duration: 1.2, ease }, 0.5)
    .from(".hero__lines span", { scaleY: 0, transformOrigin: "top", duration: 1.6, stagger: 0.06, ease: "power3.inOut" }, 0)
    .from(".tile", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.4, ease }, 0.5)
    .from(".tile img", { scale: 1.3, duration: 1.8, ease }, 0.5)
    .from(".sq", { scale: 0, duration: 0.9, stagger: 0.12, ease: "back.out(1.6)" }, 0.8)
    .from(".signal__photo", { scale: 1.08, opacity: 0, duration: 1.8, ease: "power2.out" }, 0.4);

  /* ---- Parallax suave ---- */
  gsap.utils.toArray("[data-speed]").forEach((el) => {
    const speed = parseFloat(el.dataset.speed);
    gsap.to(el, {
      y: () => speed * window.innerHeight,
      ease: "none",
      scrollTrigger: { trigger: el.closest("section") || el, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
    });
  });
  // En la galería el parallax es relativo a la propia imagen
  gsap.utils.toArray(".gallery__img img").forEach((img) => {
    gsap.fromTo(img, { yPercent: -8 }, {
      yPercent: 0, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  /* ---- La foto se abre de enmarcada a todo el ancho (sin fijar la página) ---- */
  const mm = gsap.matchMedia();
  // El marco inicial coincide con los bordes de la retícula
  const padPx = () => {
    const w = document.querySelector(".hero .wrap");
    return w ? w.getBoundingClientRect().left + parseFloat(getComputedStyle(w).paddingLeft) : 48;
  };
  mm.add("(min-width: 901px)", () => {
    gsap.timeline({
      scrollTrigger: { trigger: ".signal", start: "top bottom", end: "top 20%", scrub: true, invalidateOnRefresh: true },
    })
      .fromTo(".signal",
        { clipPath: () => `inset(0px ${padPx()}px 0px ${padPx()}px)` },
        { clipPath: "inset(0px 0px 0px 0px)", ease: "none" })
      .fromTo(".signal__photo", { scale: 1.15 }, { scale: 1, ease: "none" }, 0);
  });
  mm.add("(max-width: 900px)", () => {
    gsap.fromTo(".signal__photo", { scale: 1.12 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: ".signal", start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  /* ---- Statement: las palabras se encienden al leer ---- */
  document.querySelectorAll("[data-words]").forEach((el) => {
    const wrap = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const span = document.createElement("span");
            span.className = "w";
            span.textContent = part;
            frag.appendChild(span);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          wrap(child);
        }
      });
    };
    wrap(el);
    // Lectura palabra por palabra: cada palabra se enciende cuando termina la anterior,
    // a lo largo de un recorrido amplio para que el texto se "lea" al bajar.
    const words = el.querySelectorAll(".w");
    gsap.set(words, { opacity: 0.12 });
    gsap.timeline({
      scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 25%", scrub: 0.6 },
    }).to(words, { opacity: 1, duration: 1, ease: "power1.in", stagger: { each: 0.55 } });
  });

  /* ---- Cifras que cuentan ---- */
  document.querySelectorAll(".stat__num").forEach((el) => {
    const m = el.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m) return;
    const end = parseInt(m[1], 10), suffix = m[2], obj = { v: 0 };
    el.textContent = `0${suffix}`;
    gsap.to(obj, {
      v: end, duration: 1.8, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
      onUpdate: () => { el.textContent = `${Math.round(obj.v)}${suffix}`; },
    });
  });

  /* ---- Prácticas: los números flotan ---- */
  gsap.utils.toArray(".practice__num").forEach((el, i) => {
    gsap.fromTo(el, { y: 40 + i * 20 }, {
      y: 0, ease: "none",
      scrollTrigger: { trigger: ".practices", start: "top bottom", end: "center center", scrub: true },
    });
  });

  /* ---- Método: avanza con el scroll ---- */
  const steps = gsap.utils.toArray(".step");
  const bars = gsap.utils.toArray(".step__bar span");
  mm.add("(min-width: 901px)", () => {
    gsap.set(bars, { width: "0%" });
    gsap.set(steps, { opacity: 0.35 });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: ".steps", start: "top 85%", end: "bottom 50%", scrub: true },
    });
    steps.forEach((step, i) => {
      tl.to(step, { opacity: 1, duration: 0.15 }, i)
        .to(bars[i], { width: "100%", duration: 1, ease: "none" }, i);
    });
    return () => gsap.set([...bars, ...steps], { clearProps: "all" });
  });

  /* =======================================================
     COREOGRAFÍA DE SCROLL (todo sobre scroll nativo, sin pins)
     ======================================================= */
  const takeOver = (els) => els.forEach((el) => { el.classList.remove("reveal"); el.style.transitionDelay = ""; });

  // Barra de progreso de lectura
  const progress = document.createElement("div");
  progress.className = "progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);
  gsap.to(progress, {
    scaleX: 1, ease: "none",
    scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.3 },
  });

  // El hero se aleja con profundidad mientras entra la fotografía
  gsap.to(".hero__grid", {
    y: () => -window.innerHeight * 0.12, opacity: 0.25, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
  });

  // Títulos: cada línea sube desde una máscara, como en el hero
  gsap.utils.toArray(".h2, .contact__title").forEach((h) => {
    const parts = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = parts.map((t) => `<span class="line"><span>${t.trim()}</span></span>`).join("");
    takeOver([h]);
    gsap.from(h.querySelectorAll(".line > span"), {
      yPercent: 110, duration: 1.3, stagger: 0.1, ease,
      scrollTrigger: { trigger: h, start: "top 88%", once: true },
    });
  });

  // Escenas de color: los bloques azul y negro se abren desde la retícula
  gsap.utils.toArray(".practices, .labs, .contact").forEach((sec) => {
    gsap.fromTo(sec,
      { clipPath: () => `inset(0px ${padPx()}px 0px ${padPx()}px)` },
      { clipPath: "inset(0px 0px 0px 0px)", ease: "none",
        scrollTrigger: { trigger: sec, start: "top bottom", end: "top 25%", scrub: true, invalidateOnRefresh: true } });
  });

  // Columnas que se alinean al bajar: cada una llega a su ritmo
  const lineUp = (selector, step) => {
    gsap.utils.toArray(selector).forEach((grid) => {
      const items = [...grid.children];
      takeOver(items);
      items.forEach((item, i) => {
        gsap.fromTo(item, { y: () => (i % 4) * step() + step() * 0.6, opacity: 0 }, {
          y: 0, opacity: 1, ease: "power1.out",
          scrollTrigger: { trigger: grid, start: "top 95%", end: "top 35%", scrub: 0.4, invalidateOnRefresh: true },
        });
      });
    });
  };
  const stepPx = () => Math.min(window.innerHeight * 0.08, 90);
  lineUp(".stats, .practices__grid, .labs__grid, .insights__grid", stepPx);

  // Industrias: cada fila entra desde la izquierda mientras traza su línea
  gsap.utils.toArray(".rows li").forEach((row) => {
    takeOver([row]);
    gsap.from(row.querySelectorAll(".rows__name, .rows__tags, .arr"), {
      x: -40, opacity: 0, duration: 1.1, stagger: 0.08, ease,
      scrollTrigger: { trigger: row, start: "top 92%", once: true },
    });
  });

  /* ---- Imágenes que se revelan ---- */
  gsap.utils.toArray(".insight__art, .gallery__img, .product__visual, .person__photo").forEach((box) => {
    const inner = box.querySelector("img, canvas");
    const tl = gsap.timeline({ scrollTrigger: { trigger: box, start: "top 85%", once: true } });
    tl.fromTo(box, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease });
    if (inner && inner.tagName === "IMG" && !box.classList.contains("gallery__img")) {
      tl.fromTo(inner, { scale: 1.25 }, { scale: 1, duration: 1.8, ease }, 0);
    }
  });

  /* ---- Industrias: cada fila traza su línea ---- */
  gsap.utils.toArray(".rows li").forEach((row) => {
    gsap.fromTo(row, { "--draw": 0 }, { "--draw": 1, duration: 1.2, ease, scrollTrigger: { trigger: row, start: "top 90%", once: true } });
  });

  /* ---- Marquee que responde a la velocidad del scroll ---- */
  const track = document.querySelector(".marquee__track");
  if (track) {
    const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
    ScrollTrigger.create({
      trigger: ".marquee",
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const v = self.getVelocity() / 300;
        gsap.to(loop, { timeScale: gsap.utils.clamp(-6, 6, (self.direction || 1) * (1 + Math.abs(v))), duration: 0.2, overwrite: true });
        gsap.to(loop, { timeScale: self.direction || 1, duration: 1.2, delay: 0.2, overwrite: false });
      },
    });
  }

  /* ---- Cierre: el GCG del footer emerge ---- */
  gsap.fromTo(".footer__mark", { yPercent: 35 }, {
    yPercent: 0, ease: "none",
    scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true },
  });

  window.addEventListener("load", () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
