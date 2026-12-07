/* ==========================================================
   SUBHECHHYA SIGDEL — PORTFOLIO INTERACTIONS
   ========================================================== */

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

/* =========================================
   THEME TOGGLE
========================================= */

const themeToggle = document.querySelector(".theme-toggle");

const savedTheme = localStorage.getItem("theme");

if (savedTheme) {
  document.body.setAttribute("data-theme", savedTheme);
} else {
  document.body.setAttribute("data-theme", "light");
}

function updateThemeIcon() {
  if (!themeToggle) return;

  const isDark = document.body.getAttribute("data-theme") === "dark";

  themeToggle.innerHTML = isDark
    ? `
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4"></circle>
        <path d="M12 2v2"></path>
        <path d="M12 20v2"></path>
        <path d="m4.93 4.93 1.41 1.41"></path>
        <path d="m17.66 17.66 1.41 1.41"></path>
        <path d="M2 12h2"></path>
        <path d="M20 12h2"></path>
        <path d="m6.34 17.66-1.41 1.41"></path>
        <path d="m19.07 4.93-1.41 1.41"></path>
      </svg>
    `
    : `
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3
          7 7 0 0 0 21 12.79z">
        </path>
      </svg>
    `;
}

updateThemeIcon();

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const currentTheme = document.body.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    document.body.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);

    updateThemeIcon();
  });
}

/* =========================================
   PAGE LOAD CURTAIN
========================================= */

const loader = document.querySelector(".loader");

function dismissLoader() {
  if (!loader) return;
  loader.classList.add("is-done");
  setTimeout(() => loader.remove(), 800);
}

if (prefersReducedMotion) {
  loader?.remove();
} else {
  window.addEventListener("load", () => {
    setTimeout(dismissLoader, 650);
  });
  // safety net in case load never fires
  setTimeout(dismissLoader, 3500);
}

/* =========================================
   SCROLL PROGRESS BAR
========================================= */

const progressBar = document.querySelector(".progress-bar");

function updateProgress() {
  if (!progressBar) return;
  const scrollable =
    document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${progress}%`;
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

/* =========================================
   DYNAMIC COPYRIGHT YEAR
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  const yearElement = document.getElementById("year");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
});

/* =========================================
   MOBILE NAV
========================================= */

const menuToggle = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector(".mobile-nav");

function setMenu(open) {
  if (!menuToggle || !mobileNav) return;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  mobileNav.hidden = !open;
}

if (menuToggle && mobileNav) {
  menuToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    setMenu(mobileNav.hidden);
  });

  mobileNav.addEventListener("click", (event) => {
    event.stopPropagation();
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("click", () => setMenu(false));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 800) setMenu(false);
  });
}

/* =========================================
   SCROLL REVEALS
========================================= */

const revealElements = document.querySelectorAll(".reveal");

if (prefersReducedMotion) {
  revealElements.forEach((el) => el.classList.add("is-visible"));
} else if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
  );

  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add("is-visible"));
}

/* =========================================
   ACTIVE NAV LINK
========================================= */

const navLinks = document.querySelectorAll(".nav a, .mobile-nav a");
const sections = document
  .querySelectorAll("section[id]")
  ? Array.from(document.querySelectorAll("section[id]"))
  : [];

function setActiveLink(id) {
  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    const activeRoute = id ? `/${id}` : "/";
    link.classList.toggle("is-active", href === activeRoute);
  });
}

navLinks.forEach((link) => {
  const route = link.getAttribute("href");
  if (!route?.startsWith("/")) return;

  link.addEventListener("click", (event) => {
    event.preventDefault();

    if (route === "/") {
      history.pushState({}, "", "/");
      setActiveLink("");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const section = document.getElementById(route.slice(1));
    if (!section) return;

    history.pushState({}, "", route);
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

window.addEventListener("popstate", () => {
  if (window.location.pathname === "/") {
    setActiveLink("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const section = document.getElementById(window.location.pathname.slice(1));
  if (section) {
    setActiveLink(section.id);
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

function updateActiveNav() {
  /* Keep every topic inactive while the hero/top of the page is visible. */
  if (window.scrollY < window.innerHeight * 0.55) {
    setActiveLink("");
    return;
  }

  const focusLine = window.innerHeight * 0.42;
  const activeSection = sections.find((section) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= focusLine && rect.bottom > focusLine;
  });

  setActiveLink(activeSection?.id || "");
}

setActiveLink("");
window.addEventListener("scroll", updateActiveNav, { passive: true });
window.addEventListener("resize", updateActiveNav);
updateActiveNav();

/* Restore a clean section route after a GitHub Pages refresh fallback. */
const routeParam = new URLSearchParams(window.location.search).get("route");
const initialRoute = routeParam || window.location.pathname;
const initialSection = initialRoute.startsWith("/")
  ? document.getElementById(initialRoute.slice(1))
  : null;

if (routeParam) {
  history.replaceState({}, "", initialSection ? routeParam : "/");
}

if (initialSection) {
  setActiveLink(initialSection.id);
  initialSection.scrollIntoView({ block: "start" });
} else if (initialRoute !== "/") {
  history.replaceState({}, "", "/");
  setActiveLink("");
}

/* =========================================
   TYPEWRITER HEADLINE
========================================= */

const typewriterEl = document.querySelector("[data-typewriter]");

if (typewriterEl && !prefersReducedMotion) {
  const fullText = typewriterEl.getAttribute("data-typewriter") || "";
  let index = 0;
  let typing = true;

  typewriterEl.textContent = "";

  function tick() {
    if (typing) {
      index += 1;
      typewriterEl.textContent = fullText.slice(0, index);
      if (index >= fullText.length) {
        typing = false;
        setTimeout(tick, 3200);
        return;
      }
      setTimeout(tick, 45 + Math.random() * 55);
    } else {
      index -= 1;
      typewriterEl.textContent = fullText.slice(0, index);
      if (index <= 0) {
        typing = true;
        setTimeout(tick, 500);
        return;
      }
      setTimeout(tick, 22);
    }
  }

  // start after the loader curtain lifts
  setTimeout(tick, prefersReducedMotion ? 0 : 1400);
}

/* =========================================
   CARD TILT (desktop only)
========================================= */

const tiltCards = document.querySelectorAll(".tilt");

if (!prefersReducedMotion && !isCoarsePointer) {
  tiltCards.forEach((card) => {
    let frame = null;
    let delayCleared = false;

    card.addEventListener("mousemove", (event) => {
      if (!delayCleared) {
        // drop the reveal stagger delay so tilt feels instant
        card.style.transitionDelay = "0ms";
        delayCleared = true;
      }
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 3.5).toFixed(
          2,
        )}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-6px)`;
        card.style.boxShadow = "none";
      });
    });

    card.addEventListener("mouseleave", () => {
      if (frame) cancelAnimationFrame(frame);
      card.style.transform = "";
      card.style.boxShadow = "";
    });
  });
}

/* =========================================
   MAGNETIC BUTTONS (desktop only)
========================================= */

const magneticEls = document.querySelectorAll(".magnetic");

if (!prefersReducedMotion && !isCoarsePointer) {
  magneticEls.forEach((el) => {
    el.addEventListener("mousemove", (event) => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.14}px, ${y * 0.18}px)`;
    });

    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
}

/* =========================================
   HERO POINTER PARALLAX (desktop only)
========================================= */

const heroStickers = document.querySelectorAll(".portrait-frame, .hero > .doodle");

if (!prefersReducedMotion && !isCoarsePointer && heroStickers.length) {
  const hero = document.querySelector(".hero");

  hero?.addEventListener("mousemove", (event) => {
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    heroStickers.forEach((el, i) => {
      const depth = (i % 3) + 1;
      el.style.translate = `${x * depth * 8}px ${y * depth * 8}px`;
    });
  });

  hero?.addEventListener("mouseleave", () => {
    heroStickers.forEach((el) => {
      el.style.translate = "";
    });
  });
}

/* =========================================
   LIGHTBOX (internship images)
========================================= */

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxTriggers = document.querySelectorAll(
  '.project-grid-three .project-media[role="button"]'
);

let lastFocused = null;

function openLightbox(trigger) {
  if (!lightbox || !lightboxImg) return;

  const img = trigger.querySelector("img");
  if (!img) return;

  lastFocused = trigger;

  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt;
  if (lightboxCaption) {
    const title = trigger
      .closest(".project-bento")
      ?.querySelector("h4")?.textContent;
    lightboxCaption.textContent = title ? `${title} — ${img.alt}` : img.alt;
  }

  lightbox.hidden = false;
  document.body.classList.add("lightbox-open");
  lightbox.querySelector(".lightbox-close")?.focus();
}

function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;
  lightbox.hidden = true;
  document.body.classList.remove("lightbox-open");
  if (lightboxImg) lightboxImg.src = "";
  lastFocused?.focus();
  lastFocused = null;
}

lightboxTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => openLightbox(trigger));
  trigger.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(trigger);
    }
  });
});

if (lightbox) {
  lightbox.addEventListener("click", (event) => {
    if (event.target.closest("[data-lightbox-close]")) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;

    if (event.key === "Escape") {
      closeLightbox();
      return;
    }

    /* keep Tab focus inside the dialog */
    if (event.key === "Tab") {
      const focusable = lightbox.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])");
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}
