// ======== CONFIGURAÇÃO — EDITE AQUI ========
const CONFIG = {
  whatsapp: "5511942443390",
  waDefault: "Olá! Vim através do site da Wechsel e gostaria de saber mais sobre os serviços de manutenção predial.",
  offices: {
    sp: { name: "Matriz São Paulo", addr: "Rua Dr. Fonseca Brasil, 207 – Vila Andrade", phone: "+55 11 5678-4848", q: "Rua Dr. Fonseca Brasil, 207, Vila Andrade, São Paulo" },
    rj: { name: "Rio de Janeiro", addr: "Av. Pastor Martin Luther King Jr, 126, Office 1000, salas 925 e 926 – Del Castilho", phone: "+55 21 2303-5260 / 2303-5261 / 2303-5262 / 2303-5263", q: "Av. Pastor Martin Luther King Jr, 126, Del Castilho, Rio de Janeiro" },
    bh: { name: "Belo Horizonte", addr: "Av. Raja Gabáglia, 2000, Sala 207, Torre 1 – Estoril", phone: "", q: "Avenida Raja Gabáglia, 2000, Estoril, Belo Horizonte" },
  },
};
// ===========================================

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const waLink = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;

/* WhatsApp links */
$$("[data-wa]").forEach((a) => {
  a.href = waLink(CONFIG.waDefault);
  a.target = "_blank";
  a.rel = "noopener";
});

/* Ano no rodapé */
$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

/* Progresso de rolagem + header + botão WhatsApp compacto */
const progress = $(".progress");
const header = $(".header");
const waFloat = $(".wa-float");
const heroBg = $(".hero-bg");
let ticking = false;
function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  header.classList.toggle("scrolled", y > 40);
  waFloat.classList.toggle("compact", y > 600);
  if (heroBg && !reduceMotion && y < innerHeight * 1.2) heroBg.style.transform = `translateY(${y * 0.3}px)`;
  updateStepsLine();
  ticking = false;
}
addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });

/* Menu mobile */
const burger = $(".burger");
const menu = $("#menu");
const setMenu = (open) => {
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  document.body.style.overflow = open ? "hidden" : "";
};
burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* Link ativo no menu */
const navLinks = $$('.nav a[href^="#"]:not(.btn)');
const sectionObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${en.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
navLinks.forEach((l) => { const s = $(l.getAttribute("href")); if (s) sectionObs.observe(s); });

/* Título do hero palavra por palavra */
const title = $("[data-split]");
if (title) {
  let i = 0;
  const wrap = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement("span");
          w.className = "w";
          const inner = document.createElement("span");
          inner.textContent = part;
          inner.style.setProperty("--i", i++);
          w.append(inner);
          frag.append(w);
        });
        child.replaceWith(frag);
      } else wrap(child);
    });
  };
  title.setAttribute("aria-label", title.textContent);
  wrap(title);
  requestAnimationFrame(() => setTimeout(() => title.classList.add("in"), 80));
}

/* Contadores */
function animateCount(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion) { el.textContent = target.toLocaleString("pt-BR"); return; }
  const dur = 1800;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - t, 4);
    el.textContent = Math.round(target * eased).toLocaleString("pt-BR");
    if (t < 1) requestAnimationFrame(step);
  };
  el.textContent = "0";
  requestAnimationFrame(step);
}

/* Revelar ao rolar (com escalonamento) */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add("in");
    $$("[data-count]", el).forEach(animateCount);
    if (el.dataset.count) animateCount(el);
    revealObs.unobserve(el);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

$$(".reveal, .map").forEach((el) => {
  const siblings = $$(":scope > .reveal", el.parentElement);
  const idx = siblings.indexOf(el);
  if (idx > 0) el.style.setProperty("--d", `${Math.min(idx, 6) * 0.09}s`);
  revealObs.observe(el);
});

/* Canvas do hero: rede de pontos que reage ao mouse */
(function heroCanvas() {
  const canvas = $(".hero-canvas");
  const hero = $(".hero");
  if (!canvas || reduceMotion) return;
  const ctx = canvas.getContext("2d");
  let w, h, pts, dpr;
  const mouse = { x: -999, y: -999 };

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, (w * h) / 16000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      s: Math.random() < 0.15 ? 3.4 : 1.8,
    }));
  }

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }).observe(hero);

  function loop() {
    if (!visible) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 140) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) {
          ctx.strokeStyle = `rgba(20,207,217,${(1 - d / 130) * 0.28})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      ctx.fillStyle = p.s > 3 ? "rgba(203,240,36,.9)" : "rgba(255,255,255,.45)";
      ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    requestAnimationFrame(loop);
  }

  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    hero.style.setProperty("--x", `${mouse.x}px`);
    hero.style.setProperty("--y", `${mouse.y}px`);
  });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
  addEventListener("resize", resize);
  resize();
})();

/* Inclinação 3D do painel */
const tilt = $("[data-tilt]");
if (tilt && finePointer && !reduceMotion) {
  tilt.addEventListener("pointermove", (e) => {
    const r = tilt.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    tilt.style.setProperty("--ry", `${px * 12}deg`);
    tilt.style.setProperty("--rx", `${-py * 12}deg`);
  });
  tilt.addEventListener("pointerleave", () => { tilt.style.setProperty("--rx", "0deg"); tilt.style.setProperty("--ry", "0deg"); });
}

/* Botões magnéticos */
if (finePointer && !reduceMotion) {
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty("--mx", `${(e.clientX - r.left - r.width / 2) * 0.25}px`);
      btn.style.setProperty("--my", `${(e.clientY - r.top - r.height / 2) * 0.35}px`);
    });
    btn.addEventListener("pointerleave", () => { btn.style.setProperty("--mx", "0px"); btn.style.setProperty("--my", "0px"); });
  });
}

/* Luz que segue o mouse nos cards de serviço */
$$(".srv-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--sx", `${e.clientX - r.left}px`);
    card.style.setProperty("--sy", `${e.clientY - r.top}px`);
  });
});

/* Chips do hero levam ao serviço */
$$(".hero-chips li").forEach((chip) => {
  chip.tabIndex = 0;
  chip.setAttribute("role", "link");
  const go = () => {
    const card = document.getElementById(chip.dataset.target);
    if (!card) return;
    card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    card.classList.add("flash");
    setTimeout(() => card.classList.remove("flash"), 1600);
  };
  chip.addEventListener("click", go);
  chip.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
});

/* "Solicitar cotação" no card já marca o serviço no formulário */
$$("[data-service]").forEach((a) => a.addEventListener("click", () => {
  const radio = $(`input[name="servico"][value="${a.dataset.service}"]`);
  if (radio) radio.checked = true;
}));

/* Acordeão de diferenciais */
$$(".acc-item").forEach((item) => {
  const btn = $(".acc-btn", item);
  btn.addEventListener("click", () => {
    const open = !item.classList.contains("is-open");
    $$(".acc-item").forEach((i) => { i.classList.remove("is-open"); $(".acc-btn", i).setAttribute("aria-expanded", "false"); });
    item.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
  });
});

/* Linha de progresso do processo */
const stepsLine = $(".steps-line");
function updateStepsLine() {
  if (!stepsLine) return;
  const sec = stepsLine.closest("section").getBoundingClientRect();
  const p = Math.min(Math.max((innerHeight - sec.top) / (sec.height + innerHeight * 0.3), 0), 1);
  stepsLine.style.setProperty("--p", `${p * 100}%`);
}

/* Escritórios: abas + pinos no mapa */
const officeCard = $(".office-card");
function showOffice(key) {
  const o = CONFIG.offices[key];
  if (!o) return;
  $$(".office-tab").forEach((t) => { const on = t.dataset.office === key; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", String(on)); });
  $$(".pin").forEach((p) => p.classList.toggle("is-active", p.dataset.office === key));
  officeCard.classList.add("swap");
  setTimeout(() => {
    $("[data-office-name]").textContent = o.name;
    $("[data-office-addr]").textContent = o.addr;
    const ph = $("[data-office-phone]");
    ph.textContent = o.phone; ph.hidden = !o.phone;
    $("[data-office-map]").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.q)}`;
    officeCard.classList.remove("swap");
  }, reduceMotion ? 0 : 200);
}
$$(".office-tab").forEach((t) => t.addEventListener("click", () => showOffice(t.dataset.office)));
$$(".pin").forEach((p) => p.addEventListener("click", () => showOffice(p.dataset.office)));
showOffice("sp");

/* Modal de vídeo (YouTube) */
const modal = $(".video-modal");
const frame = $(".video-frame");
let lastFocus = null;
function openVideo(id) {
  lastFocus = document.activeElement;
  frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="Vídeo institucional Wechsel" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  $(".video-close").focus();
}
function closeVideo() {
  modal.hidden = true;
  frame.innerHTML = "";
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}
$$("[data-video]").forEach((b) => b.addEventListener("click", () => openVideo(b.dataset.video)));
$(".video-close").addEventListener("click", closeVideo);
modal.addEventListener("click", (e) => { if (e.target === modal) closeVideo(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeVideo(); });

/* Formulário de cotação em 2 passos → WhatsApp */
const form = $("#cot-form");
if (form) {
  const steps = $$(".fstep", form);
  const labels = $$(".form-steps span", form);
  const go = (n) => {
    steps.forEach((s) => s.classList.toggle("is-active", s.dataset.fstep === String(n)));
    labels.forEach((l, i) => l.classList.toggle("is-active", i < n));
    const first = $(`[data-fstep="${n}"] input, [data-fstep="${n}"] button`, form);
    if (first) first.focus({ preventScroll: true });
  };
  $("[data-next]", form).addEventListener("click", () => {
    const ok = !!form.servico.value;
    $('[data-err="1"]', form).hidden = ok;
    if (ok) go(2);
  });
  $$('input[name="servico"]', form).forEach((r) => r.addEventListener("change", () => { $('[data-err="1"]', form).hidden = true; }));
  $("[data-prev]", form).addEventListener("click", () => go(1));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.servico.value) { go(1); $('[data-err="1"]', form).hidden = false; return; }
    const nome = form.nome.value.trim();
    const tel = form.telefone.value.trim();
    const ok = nome && tel;
    $('[data-err="2"]', form).hidden = !!ok;
    if (!ok) return;
    const lines = [
      "Olá! Vim pelo site da Wechsel e gostaria de solicitar uma cotação.",
      `Serviço: ${form.servico.value}`,
      `Nome: ${nome}`,
      form.empresa.value.trim() && `Empresa: ${form.empresa.value.trim()}`,
      `Telefone: ${tel}`,
      form.email.value.trim() && `E-mail: ${form.email.value.trim()}`,
      form.mensagem.value.trim() && `Mensagem: ${form.mensagem.value.trim()}`,
    ].filter(Boolean);
    window.open(waLink(lines.join("\n")), "_blank", "noopener");
  });
}

onScroll();
