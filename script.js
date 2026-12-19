// ======== CONFIGURAÇÃO — EDITE AQUI ========
const CONFIG = {
  whatsapp: "5511942443390",
  email: "contato@wechsel.com.br",
  waDefault: "Olá! Vim através do site da Wechsel e gostaria de saber mais sobre as soluções de gerenciamento, obras e manutenção predial.",
  offices: {
    sp: { name: "Matriz São Paulo", addr: "Rua Dr. Fonseca Brasil, 207 – Vila Andrade", phone: "(11) 5678-4848", q: "Rua Dr. Fonseca Brasil, 207, Vila Andrade, São Paulo" },
    rj: { name: "Rio de Janeiro", addr: "Av. Pastor Martin Luther King Jr., 126, Office 1000, salas 925 e 926 – Del Castilho", phone: "(21) 2303-5260", q: "Av. Pastor Martin Luther King Jr., 126, Del Castilho, Rio de Janeiro" },
    bh: { name: "Belo Horizonte", addr: "Av. Raja Gabaglia, 2000, Sala 207, Torre 1 – Estoril", phone: "", q: "Avenida Raja Gabaglia, 2000, Estoril, Belo Horizonte" },
  },
  // Textos dos segmentos
  segments: {
    patrimonio: { n: "01", title: "Patrimônio", desc: "Gestão e operação do patrimônio predial, do dia a dia ao planejamento.", img: "images/intro-engenheira.jpg", alt: "Engenheira monitorando sistemas prediais", list: ["Gestão e operação de sistemas prediais", "Manutenção preventiva e corretiva", "Laudos técnicos", "Planejamento e alterações de layout"], for: "Ideal para bancos, edifícios corporativos e redes com muitas unidades.", service: "Patrimônio" },
    facilities: { n: "02", title: "Facilities", desc: "Gerenciamento da manutenção e dos serviços terceirizados.", img: "images/srv-arcondicionado.jpg", alt: "Técnico fazendo manutenção em ar-condicionado", list: ["Gerenciamento da manutenção e de terceiros", "Conservação predial", "Operação de auditórios, eventos e multimídia", "Call center 24 horas"], for: "Ideal para edifícios comerciais, condomínios, hospitais e universidades.", service: "Facilities" },
    telecom: { n: "03", title: "Telecom", desc: "Manutenção de estações telefônicas, CCCs, ERBs, contêineres e microcélulas.", img: "images/seg-telecom.jpg", alt: "Técnico trabalhando em torre de telecomunicações ao entardecer", list: ["Estações telefônicas, CCCs e ERBs", "Infraestrutura de telecomunicações", "Cabeamento estruturado, telefonia e PABX", "Grupo motor gerador e no-break"], for: "Ideal para operadoras, call centers e data rooms.", service: "Telecom" },
    obras: { n: "04", title: "Obras", desc: "Engenharia térmica, civil, elétrica, hidráulica e de incêndio.", img: "images/srv-obras.jpg", alt: "Engenheiro com capacete observando prédio em construção", list: ["Engenharia térmica, civil e elétrica", "Sistemas hidráulicos e de combate a incêndio", "Gerenciamento de obras", "Projetos, consultoria e planejamento"], for: "Ideal para reformas, retrofit e adequação de espaços corporativos e lojas.", service: "Obras" },
  },
};
// ===========================================

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const waLink = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;

/* WhatsApp */
$$("[data-wa]").forEach((a) => { a.href = waLink(CONFIG.waDefault); a.target = "_blank"; a.rel = "noopener"; });

/* Ano e anos de história */
$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
$$("[data-since]").forEach((el) => { el.dataset.count = new Date().getFullYear() - Number(el.dataset.since); el.textContent = el.dataset.count; });

/* Rolagem: progresso, header, WhatsApp compacto */
const progress = $(".progress");
const header = $(".header");
const waFloat = $(".wa-float");
let ticking = false;
function onScroll() {
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  header.classList.toggle("scrolled", y > 40);
  waFloat.classList.toggle("compact", y > 600);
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

/* Link ativo no menu e no índice lateral */
const spyLinks = $$('.nav a[href^="#"]:not(.btn)');
const spyObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    spyLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${en.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
new Set(spyLinks.map((l) => l.getAttribute("href"))).forEach((h) => { const s = $(h); if (s) spyObs.observe(s); });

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
  const dur = 1700, start = performance.now();
  const step = (now) => {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 4))).toLocaleString("pt-BR");
    if (t < 1) requestAnimationFrame(step);
  };
  el.textContent = "0";
  requestAnimationFrame(step);
}

/* Revelar ao rolar (escalonado) */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add("in");
    $$("[data-count]", el).forEach(animateCount);
    revealObs.unobserve(el);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
/* Faixas de título começam recortadas (área zero), então o observador
   acompanha o elemento pai e revela a faixa quando ele entra na tela */
const bandObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    $$(":scope > .band.reveal", en.target).forEach((b) => b.classList.add("in"));
    bandObs.unobserve(en.target);
  });
}, { threshold: 0, rootMargin: "0px 0px -60px 0px" });
$$(".band.reveal").forEach((b) => bandObs.observe(b.parentElement));
$$(".reveal:not(.band)").forEach((el) => {
  const sibs = $$(":scope > .reveal", el.parentElement);
  const idx = sibs.indexOf(el);
  if (idx > 0) el.style.setProperty("--d", `${Math.min(idx, 8) * 0.08}s`);
  revealObs.observe(el);
});
/* Lista de serviços entra em cascata */
const srvList = $("[data-srv-list]");
$$("li", srvList).forEach((li, i) => li.style.setProperty("--d", `${i * 0.035}s`));
revealObs.observe(srvList);
revealObs.observe($(".ino-panels"));

/* Hero: paralaxe do mouse na composição */
const heroVisual = $("[data-parallax]");
if (heroVisual && finePointer && !reduceMotion) {
  const hero = $(".hero");
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    heroVisual.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    heroVisual.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  });
  hero.addEventListener("pointerleave", () => { heroVisual.style.setProperty("--px", 0); heroVisual.style.setProperty("--py", 0); });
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

/* Linha do tempo: arrastar, setas, filtro e barra de progresso */
const track = $(".tl-track");
if (track) {
  const bar = $(".tl-bar span");
  const updateBar = () => {
    const max = track.scrollWidth - track.clientWidth;
    const vis = track.clientWidth / track.scrollWidth;
    bar.style.width = `${Math.max(vis, 0.08) * 100}%`;
    bar.style.transform = `translateX(${max > 0 ? (track.scrollLeft / max) * ((1 - vis) / vis) * 100 : 0}%)`;
  };
  track.addEventListener("scroll", updateBar, { passive: true });
  addEventListener("resize", updateBar);
  updateBar();

  const stepSize = () => ($(".tl-item", track).offsetWidth + 22) * 2;
  $$("[data-tl]").forEach((b) => b.addEventListener("click", () => track.scrollBy({ left: stepSize() * Number(b.dataset.tl), behavior: reduceMotion ? "auto" : "smooth" })));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); track.scrollBy({ left: stepSize() / 2, behavior: "smooth" }); }
    if (e.key === "ArrowLeft") { e.preventDefault(); track.scrollBy({ left: -stepSize() / 2, behavior: "smooth" }); }
  });

  let down = false, startX = 0, startLeft = 0, moved = false;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) { moved = true; track.classList.add("dragging"); }
    track.scrollLeft = startLeft - dx;
  });
  addEventListener("pointerup", () => { if (!down) return; down = false; track.classList.remove("dragging"); });

  $$("[data-filter]").forEach((chip) => chip.addEventListener("click", () => {
    const f = chip.dataset.filter;
    $$("[data-filter]").forEach((c) => c.classList.toggle("is-active", c === chip));
    let first = null;
    $$(".tl-item", track).forEach((it) => {
      const on = f === "all" || it.dataset.type === f;
      it.classList.toggle("dim", !on);
      if (on && !first) first = it;
    });
    if (first) track.scrollTo({ left: first.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: reduceMotion ? "auto" : "smooth" });
  }));
}

/* Segmentos: diamante interativo */
const segPanel = $(".seg-panel");
function showSeg(key) {
  const s = CONFIG.segments[key];
  if (!s) return;
  $$(".d-arrow").forEach((a) => { const on = a.dataset.seg === key; a.classList.toggle("is-active", on); a.setAttribute("aria-selected", String(on)); });
  segPanel.classList.add("swap");
  setTimeout(() => {
    $("[data-seg-n]").textContent = `${s.n} / 04`;
    $("[data-seg-title]").textContent = s.title;
    $("[data-seg-desc]").textContent = s.desc;
    $("[data-seg-list]").innerHTML = s.list.map((t) => `<li><svg><use href="#check"/></svg>${t}</li>`).join("");
    $("[data-seg-for]").textContent = s.for;
    const img = $("[data-seg-img]"); img.src = s.img; img.alt = s.alt;
    $("[data-seg-cta]").dataset.service = s.service;
    segPanel.classList.remove("swap");
  }, reduceMotion ? 0 : 220);
}
$$(".d-arrow").forEach((a) => a.addEventListener("click", () => showSeg(a.dataset.seg)));
$$("[data-go-seg]").forEach((a) => a.addEventListener("click", () => showSeg(a.dataset.goSeg)));
showSeg("patrimonio");

/* "Solicitar cotação" já marca a opção no formulário */
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-service]");
  if (!a) return;
  const radio = $(`input[name="servico"][value="${a.dataset.service}"]`);
  if (radio) radio.checked = true;
});

/* Serviços: busca com destaque */
const srvInput = $("[data-srv-search]");
if (srvInput) {
  const items = $$("li", srvList).map((li) => ({ li, text: li.textContent }));
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  srvInput.addEventListener("input", () => {
    const q = norm(srvInput.value.trim());
    let n = 0;
    items.forEach(({ li, text }) => {
      const i = q ? norm(text).indexOf(q) : -1;
      const show = !q || i >= 0;
      li.classList.toggle("hide", !show);
      if (show) n++;
      li.innerHTML = `<span>${i >= 0 ? `${esc(text.slice(0, i))}<mark>${esc(text.slice(i, i + q.length))}</mark>${esc(text.slice(i + q.length))}` : esc(text)}</span>`;
    });
    $("[data-srv-count]").textContent = `${n} ${n === 1 ? "serviço" : "serviços"}`;
    $("[data-srv-empty]").hidden = n > 0;
  });
}

/* Inovação: lâmpada + painéis */
const bulbSvg = $(".bulb-svg");
function showIno(btn) {
  $$(".bi").forEach((b) => { const on = b === btn; b.classList.toggle("is-active", on); b.setAttribute("aria-selected", String(on)); });
  bulbSvg.classList.add("has-active");
  $$(".slice", bulbSvg).forEach((s) => s.classList.toggle("on", s.dataset.slice === btn.dataset.slice));
  const tab = btn.dataset.tab;
  $$(".ino-panel").forEach((p) => {
    const on = p.dataset.panel === tab;
    if (on && p.hidden) {
      p.hidden = false; p.classList.add("is-active");
      $$("[data-count]", p).forEach(animateCount);
    } else if (!on) { p.hidden = true; p.classList.remove("is-active"); }
  });
}
$$(".bi").forEach((b) => {
  b.addEventListener("click", () => showIno(b));
  if (finePointer) {
    const light = (slice) => $$(".slice", bulbSvg).forEach((s) => s.classList.toggle("on", s.dataset.slice === slice));
    b.addEventListener("pointerenter", () => light(b.dataset.slice));
    b.addEventListener("pointerleave", () => light($(".bi.is-active").dataset.slice));
  }
});
$$(".slice[data-slice]", bulbSvg).forEach((s) => {
  s.style.cursor = "pointer";
  s.addEventListener("click", () => { const b = $(`.bi[data-slice="${s.dataset.slice}"]`); if (b) showIno(b); });
});
showIno($(".bi"));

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
$$(".office-tab, .pin").forEach((t) => t.addEventListener("click", () => showOffice(t.dataset.office)));
showOffice("sp");

/* Modal: fotos ampliadas */
const modal = $(".video-modal");
const frame = $(".video-frame");
let lastFocus = null;
function openModal(html, isImg, label) {
  lastFocus = document.activeElement;
  frame.innerHTML = html;
  frame.classList.toggle("is-img", isImg);
  modal.setAttribute("aria-label", label);
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  $(".video-close").focus();
}
function closeModal() {
  modal.hidden = true;
  frame.innerHTML = "";
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}
$$("[data-lightbox]").forEach((b) => b.addEventListener("click", () => {
  const alt = $("img", b).alt;
  openModal(`<img src="${b.dataset.lightbox}" alt="${alt.replace(/"/g, "&quot;")}">`, true, alt);
}));
$(".video-close").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

/* Formulário de cotação em 2 passos → WhatsApp ou e-mail */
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
    const via = (e.submitter && e.submitter.dataset.send) || "wa";
    if (!form.servico.value) { go(1); $('[data-err="1"]', form).hidden = false; return; }
    const nome = form.nome.value.trim();
    const tel = form.telefone.value.trim();
    const ok = nome && tel;
    $('[data-err="2"]', form).hidden = !!ok;
    if (!ok) return;
    const lines = [
      "Olá! Vim pelo site da Wechsel e gostaria de solicitar uma cotação.",
      `Solução: ${form.servico.value}`,
      `Nome: ${nome}`,
      form.empresa.value.trim() && `Empresa: ${form.empresa.value.trim()}`,
      `Telefone: ${tel}`,
      form.email.value.trim() && `E-mail: ${form.email.value.trim()}`,
      form.mensagem.value.trim() && `Mensagem: ${form.mensagem.value.trim()}`,
    ].filter(Boolean);
    if (via === "email") {
      const subject = `Cotação pelo site: ${form.servico.value}`;
      location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    } else {
      window.open(waLink(lines.join("\n")), "_blank", "noopener");
    }
  });
}

onScroll();
