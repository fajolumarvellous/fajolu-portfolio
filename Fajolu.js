// Mobile menu
const btn = document.querySelector(".menu-btn");
const nav = document.querySelector(".nav");
const setMenu = (open) => {
  nav.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", String(open));
  btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  btn.textContent = open ? "✕" : "☰";
};
btn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });





// Light / dark theme toggle
const themeBtn = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const systemLight = matchMedia("(prefers-color-scheme: light)");
const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  const next = theme === "light" ? "dark" : "light";
  themeBtn.setAttribute("aria-label", `Switch to ${next} theme`);
  if (themeMeta) themeMeta.setAttribute("content", theme === "light" ? "#f4f6fa" : "#0a0e15");
};
applyTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
themeBtn.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyTheme(theme);
  try { localStorage.setItem("theme", theme); } catch {}
});
systemLight.addEventListener("change", (e) => {
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch {}
  if (!saved) applyTheme(e.matches ? "light" : "dark");
});

// Highlight the nav link for the section in view
const links = [...nav.querySelectorAll('a[href^="#"]')];
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((l) => l.setAttribute("aria-current", String(l.hash === "#" + entry.target.id)));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
}

// Copy email button
const copy = document.getElementById("copy");
copy.addEventListener("click", async () => {
  const email = document.getElementById("email").getAttribute("href").replace("mailto:", "");
  try { await navigator.clipboard.writeText(email); copy.textContent = "Copied"; }
  catch { copy.textContent = "Copy failed"; }
  setTimeout(() => { copy.textContent = "Copy email"; }, 2000);
});



// Scroll progress bar and gentle photo parallax
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
const profile = document.querySelector(".profile");
let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const max = root.scrollHeight - innerHeight;
    root.style.setProperty("--p", max > 0 ? scrollY / max : 0);
    if (!reduce && innerWidth > 860) profile.style.setProperty("--py", Math.max(-scrollY * 0.06, -50) + "px");
    ticking = false;
  });
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();





// Reveal sections as they scroll into view, staggering siblings
const groups = ".head,.pull,.copy,.skills li,.card,.role,.contact h2,.contact .intro,.contact .actions,.links";
if (!reduce && "IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("in");
      reveal.unobserve(el);
      setTimeout(() => el.classList.add("done"), 1400);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(groups).forEach((el) => {
    const sibs = [...el.parentElement.children].filter((s) => s.matches(groups));
    el.style.setProperty("--i", sibs.indexOf(el));
    el.classList.add("reveal");
    if (el.matches(".pull")) el.classList.add("from-left");
    if (el.matches(".copy")) el.classList.add("from-right");
    reveal.observe(el);
  });
}
