export function initNavigation() {
  const nav = document.getElementById("floating-navigation");
  const navLinks = Array.from(nav.querySelectorAll(".nav-links a, .mobile-nav-list a"));
  const progressBar = nav.querySelector(".nav-progress__bar");
  const sections = navLinks
    .map(a => document.getElementById(a.getAttribute("href").slice(1)))
    .filter(Boolean);

  const toggle = document.getElementById("nav-menu-toggle");
  const mobileOverlay = document.getElementById("mobile-nav-overlay");
  const mobileClose = document.getElementById("mobile-nav-close");

  function revealNav() {
    nav.classList.add("is-visible");
  }
  window.addEventListener("album:entered", revealNav, { once: true });
  if (!document.getElementById("album-app").hidden) revealNav();

  let lastY = window.scrollY;
  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle("is-compact", y > 120);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0;
    if (progressBar) progressBar.style.width = pct + "%";

    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(a => {
            a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(s => observer.observe(s));
  }

  navLinks.forEach(a => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        closeMobileMenu();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  function openMobileMenu() {
    mobileOverlay.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("is-locked");
    mobileOverlay.querySelector("a, button")?.focus();
    document.addEventListener("keydown", onMobileKeydown);
  }
  function closeMobileMenu() {
    mobileOverlay.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("is-locked");
    document.removeEventListener("keydown", onMobileKeydown);
  }
  function onMobileKeydown(e) {
    if (e.key === "Escape") { closeMobileMenu(); toggle.focus(); }
  }

  toggle?.addEventListener("click", () => {
    mobileOverlay.classList.contains("is-open") ? closeMobileMenu() : openMobileMenu();
  });
  mobileClose?.addEventListener("click", closeMobileMenu);
}
