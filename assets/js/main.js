/* Shared behaviour for every demo page.
   Needs: assets/js/motion.js (window.Motion) and assets/js/lucide.min.js (window.lucide). */
(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const M = window.Motion || {};
  const { animate, inView, scroll, stagger } = M;
  const ease = [0.22, 1, 0.36, 1];
  const ok = !reduce && typeof animate === "function";

  // Icons
  if (window.lucide) window.lucide.createIcons();

  // Year
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Split headline into words for a masked reveal
  document.querySelectorAll("[data-split]").forEach((el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(document.createTextNode(part));
            const w = document.createElement("span"); w.className = "word";
            const i = document.createElement("span"); i.textContent = part; w.append(i); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("word")) walk(n);
      });
    };
    walk(el);
  });

  // Header shadow + scroll progress
  const header = document.querySelector("[data-header]");
  const onScroll = () => header && header.classList.toggle("scrolled", scrollY > 12);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });
  const bar = document.querySelector("[data-progress]");
  if (bar && ok && scroll) scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" }));

  // Mobile menu
  const btn = document.querySelector("[data-menu-btn]");
  const menu = document.querySelector("[data-menu]");
  if (btn && menu) {
    const setOpen = (open) => {
      menu.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open);
      btn.querySelector("[data-icon-open]")?.classList.toggle("hidden", open);
      btn.querySelector("[data-icon-close]")?.classList.toggle("hidden", !open);
      document.body.style.overflow = open ? "hidden" : "";
      if (open && ok) {
        animate(menu, { opacity: [0, 1], y: [-12, 0] }, { duration: 0.35, ease });
        animate(menu.querySelectorAll("a"), { opacity: [0, 1], x: [-16, 0] }, { delay: stagger(0.05, { startDelay: 0.08 }), duration: 0.4, ease });
      }
    };
    btn.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    addEventListener("resize", () => innerWidth >= 1024 && setOpen(false));
  }

  // Hero entrance
  document.querySelectorAll("[data-hero]").forEach((hero) => {
    const items = [...hero.children];
    if (!ok) return items.forEach((i) => (i.style.opacity = 1));
    animate(items, { opacity: [0, 1], y: [28, 0] }, { delay: stagger(0.12, { startDelay: 0.1 }), duration: 0.9, ease });
    hero.querySelectorAll("[data-split] .word > span").forEach((w, i) => {
      animate(w, { y: ["110%", "0%"] }, { delay: 0.25 + i * 0.06, duration: 0.9, ease });
    });
  });

  // Reveal on scroll
  const reveal = (el, opts = {}) => {
    const dir = el.dataset.reveal || "up";
    const from = { up: { y: [36, 0] }, left: { x: [-40, 0] }, right: { x: [40, 0] }, zoom: { scale: [0.92, 1] } }[dir] || { y: [36, 0] };
    animate(el, { opacity: [0, 1], ...from }, { duration: 0.9, ease, delay: Number(el.dataset.delay || 0), ...opts });
  };
  if (ok && inView) {
    document.querySelectorAll("[data-reveal]").forEach((el) => inView(el, () => reveal(el), { amount: 0.2 }));
    document.querySelectorAll("[data-stagger]").forEach((group) =>
      inView(group, () => {
        animate([...group.children], { opacity: [0, 1], y: [40, 0] }, { delay: stagger(0.09), duration: 0.8, ease });
      }, { amount: 0.15 })
    );
  } else {
    document.querySelectorAll("[data-reveal], [data-stagger] > *").forEach((el) => (el.style.opacity = 1));
  }

  // Counters: <span data-count="4.9" data-decimals="1" data-suffix="+">
  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = parseFloat(el.dataset.count), dec = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || "", prefix = el.dataset.prefix || "";
    const fmt = (v) => prefix + v.toLocaleString("fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
    if (!ok) return (el.textContent = fmt(end));
    el.textContent = fmt(0);
    inView(el, () => { animate(0, end, { duration: 2, ease, onUpdate: (v) => (el.textContent = fmt(v)) }); }, { amount: 0.6 });
  });

  // Bars that grow when visible: <div data-bar="72">
  document.querySelectorAll("[data-bar]").forEach((el) => {
    const h = el.dataset.bar + "%";
    const prop = el.dataset.axis === "x" ? "width" : "height";
    if (!ok) return (el.style[prop] = h);
    el.style[prop] = "0%";
    inView(el, () => { animate(el, { [prop]: h }, { duration: 1.4, ease, delay: Number(el.dataset.delay || 0) }); });
  });

  // Parallax: <div data-parallax="-80"> (px moved across the viewport)
  if (ok && scroll) {
    document.querySelectorAll("[data-parallax]").forEach((el) => {
      const d = Number(el.dataset.parallax);
      scroll(animate(el, { y: [0, d] }, { ease: "linear" }), { target: el, offset: ["start end", "end start"] });
    });
  }

  // Tilt cards (pointer devices only)
  if (ok && matchMedia("(hover: hover)").matches) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        animate(card, { rotateX: -y * 8, rotateY: x * 10 }, { duration: 0.4, ease });
        card.style.setProperty("--mx", `${(x + 0.5) * 100}%`); card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
      });
      card.addEventListener("pointerleave", () => animate(card, { rotateX: 0, rotateY: 0 }, { duration: 0.6, ease }));
    });
    // Magnetic buttons
    document.querySelectorAll("[data-magnetic]").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        animate(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.3 }, { duration: 0.3 });
      });
      b.addEventListener("pointerleave", () => animate(b, { x: 0, y: 0 }, { type: "spring", stiffness: 300, damping: 15 }));
    });
  }

  // Accordion (only one open per group)
  document.querySelectorAll("[data-acc] [data-acc-btn]").forEach((b) => {
    b.addEventListener("click", () => {
      const item = b.closest("[data-acc]");
      const open = !item.classList.contains("open");
      item.parentElement.querySelectorAll(":scope > [data-acc].open").forEach((o) => {
        o.classList.remove("open"); o.querySelector("[data-acc-btn]").setAttribute("aria-expanded", "false");
      });
      item.classList.toggle("open", open); b.setAttribute("aria-expanded", open);
    });
  });

  // Tabs: [data-tabs] > [data-tab="id"] buttons + [data-panel="id"]
  document.querySelectorAll("[data-tabs]").forEach((wrap) => {
    const tabs = wrap.querySelectorAll("[data-tab]"), panels = wrap.querySelectorAll("[data-panel]");
    const show = (id) => {
      tabs.forEach((t) => { const on = t.dataset.tab === id; t.setAttribute("aria-selected", on); t.classList.toggle("is-active", on); });
      panels.forEach((p) => {
        const on = p.dataset.panel === id; p.hidden = !on;
        if (on && ok) animate([...p.children], { opacity: [0, 1], y: [14, 0] }, { delay: stagger(0.06), duration: 0.5, ease });
      });
    };
    tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.tab)));
    if (tabs[0]) show(tabs[0].dataset.tab);
  });

  // Active nav link
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("section[id]").forEach((s) => io.observe(s));

  // Contact forms -> open WhatsApp with a pre-filled message (no backend needed)
  document.querySelectorAll("form[data-whatsapp]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const lines = [form.dataset.intro || "Bonjour,"];
      data.forEach((v, k) => v && lines.push(`${k} : ${v}`));
      const url = `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
      const done = form.querySelector("[data-success]");
      if (done) { done.hidden = false; if (ok) animate(done, { opacity: [0, 1], y: [10, 0] }, { duration: 0.5, ease }); }
      window.open(url, "_blank", "noopener");
      form.reset();
    });
  });

  // Floating WhatsApp button entrance
  const fab = document.querySelector("[data-fab]");
  if (fab && ok) animate(fab, { scale: [0, 1], opacity: [0, 1] }, { delay: 1.2, type: "spring", stiffness: 260, damping: 18 });
})();
