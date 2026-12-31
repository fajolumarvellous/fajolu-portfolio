// Mobile navigation
const menuButton = document.querySelector(".menu-btn");
const navigation = document.querySelector(".nav");

if (menuButton && navigation) {
  const setMenu = (open) => {
    navigation.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  menuButton.addEventListener("click", () => {
    setMenu(menuButton.getAttribute("aria-expanded") !== "true");
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (document.documentElement.clientWidth > 760) setMenu(false);
  }, { passive: true });
}

// Highlight the navigation link for the section in view
const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
const observedSections = document.querySelectorAll("main section[id]");

if ("IntersectionObserver" in window && navLinks.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const active = link.hash === `#${entry.target.id}`;
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-38% 0px -52% 0px" });

  observedSections.forEach((section) => navObserver.observe(section));
}

// Copy email address
const copyButton = document.getElementById("copy");
const emailLink = document.getElementById("email");

if (copyButton && emailLink) {
  let copyReset;
  copyButton.addEventListener("click", async () => {
    const email = emailLink.href.replace("mailto:", "");
    try {
      await navigator.clipboard.writeText(email);
      copyButton.innerHTML = 'Copied <span aria-hidden="true">✓</span>';
    } catch {
      copyButton.textContent = email;
    }
    window.clearTimeout(copyReset);
    copyReset = window.setTimeout(() => {
      copyButton.innerHTML = 'Copy email <span aria-hidden="true">⧉</span>';
    }, 2200);
  });
}

// Scroll progress and restrained profile parallax
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
const profile = document.querySelector(".profile");
let scrollTicking = false;

const updateScrollUI = () => {
  if (scrollTicking) return;
  scrollTicking = true;

  window.requestAnimationFrame(() => {
    const scrollable = root.scrollHeight - window.innerHeight;
    root.style.setProperty("--p", scrollable > 0 ? String(window.scrollY / scrollable) : "0");

    if (!reduceMotion && profile && root.clientWidth > 980) {
      const offset = Math.max(-window.scrollY * 0.035, -28);
      profile.style.setProperty("--py", `${offset}px`);
    }

    scrollTicking = false;
  });
};

window.addEventListener("scroll", updateScrollUI, { passive: true });
window.addEventListener("resize", updateScrollUI, { passive: true });
window.addEventListener("orientationchange", updateScrollUI, { passive: true });
if (window.visualViewport) window.visualViewport.addEventListener("resize", updateScrollUI, { passive: true });
updateScrollUI();

// Scroll reveal with a light stagger
const revealTargets = [
  ".section-eyebrow", ".pull", ".copy", ".text-link", ".section-heading",
  ".skill-card", ".skills-note", ".featured-project", ".card",
  ".projects-bottom", ".disclaimer", ".experience-card",
  ".contact-kicker", ".contact h2", ".contact .intro",
  ".contact .actions", ".contact-bottom"
].join(",");

const revealElements = [...document.querySelectorAll(revealTargets)];

if (!reduceMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealElements.forEach((element) => {
    const siblings = [...element.parentElement.children].filter((sibling) =>
      sibling.matches(revealTargets)
    );
    element.style.setProperty("--i", String(Math.max(0, siblings.indexOf(element))));
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => element.classList.add("in"));
}

// Keep the footer year current
const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());
