// Ano no rodapé
document.getElementById("year").textContent = new Date().getFullYear();

// Nav: borda ao rolar + menu mobile
const nav = document.querySelector(".nav");
const menu = document.querySelector(".menu");
const menuBtn = document.querySelector(".menu-btn");
window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 10), { passive: true });
menuBtn.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => menu.classList.remove("open")));

// Efeito de digitação no cargo
const roles = ["Arquiteto de Soluções", "Especialista VTEX", "Instrutor VTEX", "E-commerce desde 2017"];
const typed = document.getElementById("typed");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduced) {
  let r = 0, i = roles[0].length, deleting = true;
  const tick = () => {
    const word = roles[r];
    typed.textContent = word.slice(0, i);
    if (deleting) {
      i--;
      if (i < 0) { deleting = false; r = (r + 1) % roles.length; i = 0; }
      setTimeout(tick, 45);
    } else {
      i++;
      if (i > roles[r].length) { deleting = true; setTimeout(tick, 2200); return; }
      setTimeout(tick, 85);
    }
  };
  setTimeout(tick, 2500);
}

// Revelar ao rolar + contadores
const counters = document.querySelectorAll("[data-count]");
const animateCount = el => {
  const target = +el.dataset.count;
  if (reduced) { el.textContent = target; return; }
  const start = performance.now(), dur = 1400;
  const step = now => {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("visible");
    e.target.querySelectorAll("[data-count]").forEach(animateCount);
    io.unobserve(e.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// Destacar item ativo no menu
const sections = [...document.querySelectorAll("section[id]")];
const navIo = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      menu.querySelectorAll("a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach(s => navIo.observe(s));

// Repositórios do GitHub (ao vivo)
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
fetch("https://api.github.com/users/ericnascimentoyt/repos?per_page=100&sort=updated")
  .then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(repos => {
    const list = repos
      .filter(r => !r.fork && r.name !== "ericnascimentoyt")
      .slice(0, 6);
    document.getElementById("repos").innerHTML = list.map(r => `
      <a class="repo" href="${escapeHtml(r.html_url)}" target="_blank" rel="noopener">
        <strong>${escapeHtml(r.name)}</strong>
        <span class="${r.language ? "lang" : ""}">${escapeHtml(r.language || "repo")}</span>
        ${r.stargazers_count ? `<span> · ★ ${r.stargazers_count}</span>` : ""}
      </a>`).join("");
  })
  .catch(() => {
    document.getElementById("repos").innerHTML =
      '<a class="repo" href="https://github.com/ericnascimentoyt" target="_blank" rel="noopener"><strong>github.com/ericnascimentoyt</strong><span>Ver todos os repositórios</span></a>';
  });
