import { pick, featured, byId, buildImg, srcset, preload } from "./image-manager.js";
import { getScripture } from "./scripture-data.js";
import { randomStatement } from "./quote-data.js";
import { initInvitation } from "./invitation.js";
import { initNavigation } from "./navigation.js";
import { Slideshow, attachSwipe } from "./slideshow-engine.js";
import { initScrollReveal, initScrollStory } from "./scroll-engine.js";
import { initLightbox, openLightbox } from "./lightbox.js";
import { initGallery } from "./gallery-engine.js";
import { initCinematic } from "./cinematic-mode.js";

function hydrateScriptures() {
  document.querySelectorAll("[data-scripture]").forEach(el => {
    const s = getScripture(el.dataset.scripture);
    if (!s) return;
    const bq = el.querySelector("blockquote");
    const cite = el.querySelector("cite");
    if (bq) bq.innerHTML = `&ldquo;${s.text}&rdquo;`;
    if (cite) cite.textContent = `${s.reference} — ${s.translation}${s.excerpt ? " excerpt" : ""}`;
  });
}

function hydrateQuotes() {
  document.querySelectorAll("[data-quote]").forEach((el, i) => {
    el.textContent = randomStatement(i % 15);
  });
}

function lightboxAttrs(el, image) {
  el.dataset.lightboxGroup = el.closest("[data-group]")?.dataset.group || "section";
  el.dataset.photoId = image.id;
  el.dataset.photoSrc = JSON.stringify(image.src);
  el.dataset.photoAlt = image.alt;
}

function mountHero() {
  const wrap = document.getElementById("hero-slides");
  const images = featured("hero");
  images.forEach((image, i) => {
    const slide = document.createElement("div");
    slide.className = "hero-slide" + (i === 0 ? " is-active" : "");
    slide.appendChild(buildImg(image, { fetchpriority: i === 0 ? "high" : "auto", loading: i === 0 ? "eager" : "lazy" }));
    wrap.appendChild(slide);
  });
  const show = new Slideshow({ root: wrap, slideSelector: ".hero-slide", interval: 7200 });
  show.start();
  document.getElementById("hero-prev")?.addEventListener("click", () => show.prev());
  document.getElementById("hero-next")?.addEventListener("click", () => show.next());
  const pauseBtn = document.getElementById("hero-pause");
  pauseBtn?.addEventListener("click", () => {
    const paused = show.togglePause();
    pauseBtn.innerHTML = paused
      ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  });
}

function mountLoveStory() {
  const slots = [["love-story-img-a", 0], ["love-story-img-b", 1], ["love-story-img-c", 2]];
  const images = pick("newlyweds", 3, 0);
  slots.forEach(([id, i]) => {
    const el = document.getElementById(id);
    const image = images[i];
    if (!el || !image) return;
    el.appendChild(buildImg(image, { loading: i === 0 ? "eager" : "lazy" }));
  });
}

function mountPortraitChapter({ stageId, dotsId, category, offset = 0, count = 5 }) {
  const stage = document.getElementById(stageId);
  const dotsWrap = document.getElementById(dotsId);
  if (!stage) return;
  const images = pick(category, count, offset);
  images.forEach((image, i) => {
    const img = buildImg(image, { loading: i === 0 ? "eager" : "lazy" });
    if (i === 0) img.classList.add("is-active");
    stage.appendChild(img);
  });
  if (!dotsWrap) return;
  images.forEach((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = i === 0 ? "is-active" : "";
    b.setAttribute("aria-label", `Show photograph ${i + 1}`);
    dotsWrap.appendChild(b);
  });
  const show = new Slideshow({ root: stage, slideSelector: "img", interval: 4600, onChange: (idx) => {
    Array.from(dotsWrap.children).forEach((b, i) => b.classList.toggle("is-active", i === idx));
  }});
  show.start();
  Array.from(dotsWrap.children).forEach((b, i) => b.addEventListener("click", () => show.goTo(i)));
}

function mountBrideCarousel() {
  const track = document.getElementById("bride-carousel-track");
  const progress = document.getElementById("bride-carousel-progress");
  const root = document.getElementById("bride-carousel");
  if (!track) return;
  const images = pick("bride", 1).concat(pick("newlyweds", 5, 5));
  let index = 0;

  images.forEach(() => {
    const dot = document.createElement("span");
    progress.appendChild(dot);
  });

  function layout() {
    track.innerHTML = "";
    images.forEach((image, i) => {
      const offset = i - index;
      const item = document.createElement("div");
      item.className = "bride-carousel__item";
      const abs = Math.abs(offset);
      if (abs > 2) { item.style.display = "none"; }
      item.style.transform = `translate(-50%,-50%) translateX(${offset * 62}%) scale(${1 - abs * 0.14})`;
      item.style.opacity = abs > 2 ? "0" : String(1 - abs * 0.32);
      item.style.zIndex = String(10 - abs);
      item.appendChild(buildImg(image, { loading: abs === 0 ? "eager" : "lazy" }));
      track.appendChild(item);
    });
    Array.from(progress.children).forEach((d, i) => d.classList.toggle("is-active", i === index));
  }

  function go(delta) {
    index = (index + delta + images.length) % images.length;
    layout();
  }
  layout();
  attachSwipe(root, { onSwipeLeft: () => go(1), onSwipeRight: () => go(-1) });
  document.getElementById("bride-carousel-prev")?.addEventListener("click", () => go(-1));
  document.getElementById("bride-carousel-next")?.addEventListener("click", () => go(1));
}

function mountCovenant() {
  const el = document.getElementById("covenant-media");
  const image = featured("covenant")[0];
  if (el && image) el.appendChild(buildImg(image, { loading: "lazy" }));
}

function mountCeremony() {
  const stage = document.getElementById("ceremony-stage");
  const captionEl = document.getElementById("ceremony-caption");
  if (!stage) return;
  const labels = ["The Arrival", "Together at Last", "The First Embrace", "A Sacred Promise", "Hand in Hand", "Rejoicing"];
  const images = pick("ceremony", 1).concat(pick("newlyweds", 5, 15));
  images.forEach((image, i) => {
    const slide = document.createElement("div");
    slide.className = "ceremony-slide" + (i === 0 ? " is-active is-entering" : "");
    slide.appendChild(buildImg(image, { loading: i === 0 ? "eager" : "lazy" }));
    stage.appendChild(slide);
  });
  const show = new Slideshow({ root: stage, slideSelector: ".ceremony-slide", interval: 5200, onChange: (idx) => {
    captionEl.textContent = labels[idx % labels.length];
    stage.children[idx].classList.add("is-entering");
  }});
  captionEl.textContent = labels[0];
  show.start();
  document.getElementById("ceremony-prev")?.addEventListener("click", () => show.prev());
  document.getElementById("ceremony-next")?.addEventListener("click", () => show.next());
}

function mountCeremonyOverlay() {
  const el = document.getElementById("ceremony-scripture-overlay");
  const image = pick("newlyweds", 1, 24)[0];
  if (el && image) el.prepend(buildImg(image, { loading: "lazy" }));
}

function mountWeddingPartyGlass() {
  const wrap = document.getElementById("wedding-party-glass");
  const image = pick("wedding-party", 1, 4)[0];
  if (wrap && image) wrap.prepend(buildImg(image, { loading: "lazy" }));
}

function mountFamilySplit() {
  const el = document.getElementById("family-scripture-media");
  const image = pick("family", 1, 10)[0];
  if (el && image) el.appendChild(buildImg(image, { loading: "lazy" }));
}

function mountBento() {
  const grid = document.getElementById("wedding-party-grid");
  if (!grid) return;
  const spans = ["span-2x2", "span-1x2", "span-1x2", "span-1x1", "span-1x1", "span-1x2", "span-1x2", "span-1x1"];
  const images = pick("wedding-party", 8);
  images.forEach((image, i) => {
    const item = document.createElement("div");
    item.className = "bento-item " + spans[i % spans.length];
    const img = buildImg(image, { loading: i < 3 ? "eager" : "lazy" });
    lightboxAttrs(item, image);
    item.dataset.group = "wedding-party";
    item.appendChild(img);
    grid.appendChild(item);
  });
}

function mountNewlywedsSplit() {
  const a = document.getElementById("newlyweds-split-a");
  const b = document.getElementById("newlyweds-split-b");
  const images = pick("newlyweds", 2, 20);
  if (a && images[0]) a.appendChild(buildImg(images[0], { loading: "lazy" }));
  if (b && images[1]) b.appendChild(buildImg(images[1], { loading: "lazy" }));
}

function mountScrollStory() {
  const root = document.getElementById("newlyweds-scroll-story");
  const sticky = document.getElementById("scroll-story-sticky");
  if (!root || !sticky) return;
  const images = pick("newlyweds", 5, 22);
  images.forEach((image, i) => {
    const img = buildImg(image, { loading: i === 0 ? "eager" : "lazy" });
    img.classList.toggle("is-active", i === 0);
    img.dataset.step = String(i);
    sticky.appendChild(img);
  });
  initScrollStory(root);
}

function mountBook() {
  const left = document.getElementById("book-page-left");
  const right = document.getElementById("book-page-right");
  const label = document.getElementById("book-page-label");
  if (!left || !right) return;
  const images = pick("newlyweds", 16, 35);
  let spread = 0;
  const totalSpreads = Math.ceil(images.length / 2);

  function render() {
    left.innerHTML = ""; right.innerHTML = "";
    const li = images[spread * 2];
    const ri = images[spread * 2 + 1];
    if (li) { const img = buildImg(li, { loading: "lazy" }); left.appendChild(img); }
    if (ri) { const img = buildImg(ri, { loading: "lazy" }); right.appendChild(img); }
    label.textContent = `${spread * 2 + 1}–${Math.min(spread * 2 + 2, images.length)} of ${images.length}`;
  }
  function turn(delta) {
    spread = Math.max(0, Math.min(totalSpreads - 1, spread + delta));
    render();
  }
  render();
  document.getElementById("book-prev")?.addEventListener("click", () => turn(-1));
  document.getElementById("book-next")?.addEventListener("click", () => turn(1));
  attachSwipe(document.getElementById("book-stage"), { onSwipeLeft: () => turn(1), onSwipeRight: () => turn(-1) });
}

function mountFilmstrip() {
  const strip = document.getElementById("family-filmstrip");
  const progressBar = document.getElementById("filmstrip-progress-bar");
  if (!strip) return;
  const images = pick("family", 22);
  images.forEach((image, i) => {
    const img = buildImg(image, { loading: i < 4 ? "eager" : "lazy" });
    lightboxAttrs(img, image);
    img.dataset.group = "family";
    strip.appendChild(img);
  });
  function updateProgress() {
    const max = strip.scrollWidth - strip.clientWidth;
    const pct = max > 0 ? (strip.scrollLeft / max) * 100 : 0;
    progressBar.style.width = `${Math.max(6, pct)}%`;
  }
  strip.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
  document.getElementById("filmstrip-prev")?.addEventListener("click", () => strip.scrollBy({ left: -340, behavior: "smooth" }));
  document.getElementById("filmstrip-next")?.addEventListener("click", () => strip.scrollBy({ left: 340, behavior: "smooth" }));
}

function mountMontage() {
  const grid = document.getElementById("celebration-montage");
  if (!grid) return;
  const images = pick("celebration", 5).concat(pick("family", 2, 60));
  images.forEach((image, i) => {
    const figure = document.createElement("figure");
    if (i === 0) figure.classList.add("m-dom");
    lightboxAttrs(figure, image);
    figure.dataset.group = "celebration";
    figure.appendChild(buildImg(image, { loading: i === 0 ? "eager" : "lazy" }));
    grid.appendChild(figure);
  });
}

function mountFilmPreview() {
  const el = document.getElementById("film-preview-bg");
  const image = featured("hero")[2] || pick("newlyweds", 1)[0];
  if (el && image) el.appendChild(buildImg(image, { loading: "lazy" }));
}

function mountForever() {
  const el = document.getElementById("forever-bg");
  const image = featured("closing")[0];
  if (el && image) el.appendChild(buildImg(image, { loading: "lazy", fetchpriority: "low" }));
}

function wireReturnTop() {
  document.querySelectorAll("[data-scroll-top]").forEach(btn => {
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  });
}

function wireShare() {
  document.querySelectorAll("[data-share]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const shareData = {
        title: "Mr. & Mrs. Simpson — A Celebration of Love, Faith & Forever",
        text: "Relive the wedding of Mr. & Mrs. Simpson.",
        url: window.location.href
      };
      if (navigator.share) {
        try { await navigator.share(shareData); } catch { /* user cancelled */ }
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.url);
        btn.textContent = "Link Copied";
        setTimeout(() => { btn.textContent = "Share the Experience"; }, 2200);
      }
    });
  });
}

function setupFallbackClass() {
  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js-ready");
}

document.addEventListener("DOMContentLoaded", () => {
  setupFallbackClass();
  initInvitation();
  initNavigation();
  hydrateScriptures();
  hydrateQuotes();

  mountHero();
  mountLoveStory();
  mountPortraitChapter({ stageId: "groom-stage", dotsId: "groom-dots", category: "groom", offset: 0, count: 5 });
  mountBrideCarousel();
  mountCovenant();
  mountCeremony();
  mountCeremonyOverlay();
  mountBento();
  mountWeddingPartyGlass();
  mountNewlywedsSplit();
  mountScrollStory();
  mountBook();
  mountFilmstrip();
  mountFamilySplit();
  mountMontage();
  mountFilmPreview();
  mountForever();

  initGallery();
  initLightbox();
  initCinematic();
  initScrollReveal();
  wireReturnTop();
  wireShare();

  const firstHero = featured("hero")[0];
  if (firstHero) preload(firstHero, "1600");
});
