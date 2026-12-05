export function initScrollReveal() {
  const revealTargets = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window) || revealTargets.length === 0) {
    revealTargets.forEach(el => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

  revealTargets.forEach((el, i) => {
    el.style.setProperty("--stagger-index", i % 6);
    observer.observe(el);
  });

  document.querySelectorAll(".scripture-interlude").forEach(el => {
    if (!el.hasAttribute("data-reveal")) observer.observe(el);
  });
}

export function initScrollStory(root) {
  const sticky = root.querySelector(".scroll-story__sticky");
  const images = sticky ? Array.from(sticky.querySelectorAll("img")) : [];
  const steps = Array.from(root.querySelectorAll(".scroll-story__step"));
  if (!steps.length || !images.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const idx = Number(entry.target.dataset.step);
      if (entry.isIntersecting) {
        steps.forEach(s => s.classList.remove("is-active"));
        entry.target.classList.add("is-active");
        images.forEach(img => img.classList.toggle("is-active", Number(img.dataset.step) === idx));
      }
    });
  }, { threshold: 0.5, rootMargin: "-20% 0px -20% 0px" });

  steps.forEach(s => observer.observe(s));
}
