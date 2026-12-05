import { openOverlay, closeOverlay, trapFocus } from "./overlay-manager.js";
import { toggleFavourite, isFavourite } from "./app-state.js";
import { attachSwipe } from "./slideshow-engine.js";

const dialog = document.getElementById("photo-lightbox");
const stage = dialog.querySelector(".lightbox-stage");
const img = dialog.querySelector("#lightbox-image");
const counter = dialog.querySelector("#lightbox-counter");
const thumbstrip = dialog.querySelector("#lightbox-thumbstrip");
const closeBtn = dialog.querySelector("#lightbox-close");
const prevBtn = dialog.querySelector(".lightbox-arrow.prev");
const nextBtn = dialog.querySelector(".lightbox-arrow.next");
const favBtn = dialog.querySelector("#lightbox-fav");
const downloadLink = dialog.querySelector("#lightbox-download");

let currentSet = [];
let currentIndex = 0;
let scale = 1;
let panX = 0, panY = 0;
let overlayHandle = null;

function applyTransform() {
  img.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
}

function resetZoom() {
  scale = 1; panX = 0; panY = 0;
  applyTransform();
}

function renderThumbstrip() {
  thumbstrip.innerHTML = "";
  currentSet.forEach((image, i) => {
    const t = document.createElement("img");
    t.src = image.src["480"];
    t.alt = "";
    t.loading = "lazy";
    t.className = i === currentIndex ? "is-active" : "";
    t.addEventListener("click", () => show(i));
    thumbstrip.appendChild(t);
  });
}

function show(index) {
  currentIndex = (index + currentSet.length) % currentSet.length;
  const image = currentSet[currentIndex];
  img.src = image.src["1600"];
  img.alt = image.alt || "";
  counter.textContent = `${currentIndex + 1} / ${currentSet.length}`;
  resetZoom();
  Array.from(thumbstrip.children).forEach((t, i) => t.classList.toggle("is-active", i === currentIndex));
  thumbstrip.children[currentIndex]?.scrollIntoView({ inline: "center", block: "nearest" });
  favBtn.classList.toggle("is-favourite", isFavourite(image.id));
  downloadLink.href = image.src["1600"];
  downloadLink.download = `${image.id}.jpg`;
}

export function openLightbox(set, startIndex = 0) {
  currentSet = set;
  overlayHandle = openOverlay("lightbox", { onClose: doClose });
  dialog.classList.add("is-open");
  if (typeof dialog.showModal === "function" && !dialog.open) {
    try { dialog.showModal(); } catch { /* already open */ }
  }
  renderThumbstrip();
  show(startIndex);
  closeBtn.focus();
  document.addEventListener("keydown", onKeydown);
}

function doClose() {
  dialog.classList.remove("is-open");
  if (dialog.open) dialog.close();
  document.removeEventListener("keydown", onKeydown);
}

function closeLightbox() {
  closeOverlay("lightbox");
}

function onKeydown(e) {
  if (e.key === "Escape") { e.preventDefault(); closeLightbox(); }
  if (e.key === "ArrowRight") show(currentIndex + 1);
  if (e.key === "ArrowLeft") show(currentIndex - 1);
  if (e.key === "Tab") trapFocus(dialog, e);
}

closeBtn.addEventListener("click", closeLightbox);
prevBtn.addEventListener("click", () => show(currentIndex - 1));
nextBtn.addEventListener("click", () => show(currentIndex + 1));
dialog.addEventListener("cancel", (e) => { e.preventDefault(); closeLightbox(); });
dialog.addEventListener("click", (e) => { if (e.target === dialog) closeLightbox(); });

favBtn.addEventListener("click", () => {
  const image = currentSet[currentIndex];
  const fav = toggleFavourite(image.id);
  favBtn.classList.toggle("is-favourite", fav);
});

let lastTap = 0;
stage.addEventListener("dblclick", () => {
  scale = scale > 1 ? 1 : 2.2;
  panX = 0; panY = 0;
  applyTransform();
});

stage.addEventListener("touchend", () => {
  const now = Date.now();
  if (now - lastTap < 300) {
    scale = scale > 1 ? 1 : 2.2;
    panX = 0; panY = 0;
    applyTransform();
  }
  lastTap = now;
});

let dragging = false, dragStartX = 0, dragStartY = 0;
stage.addEventListener("mousedown", (e) => {
  if (scale <= 1) return;
  dragging = true; dragStartX = e.clientX - panX; dragStartY = e.clientY - panY;
});
window.addEventListener("mousemove", (e) => {
  if (!dragging) return;
  panX = e.clientX - dragStartX; panY = e.clientY - dragStartY;
  applyTransform();
});
window.addEventListener("mouseup", () => { dragging = false; });

attachSwipe(stage, {
  onSwipeLeft: () => { if (scale <= 1) show(currentIndex + 1); },
  onSwipeRight: () => { if (scale <= 1) show(currentIndex - 1); }
});

export function initLightbox() {
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-lightbox-group]");
    if (!trigger) return;
    const groupName = trigger.dataset.lightboxGroup;
    const group = Array.from(document.querySelectorAll(`[data-lightbox-group="${groupName}"]`));
    const index = group.indexOf(trigger);
    const set = group.map(el => ({
      id: el.dataset.photoId,
      src: JSON.parse(el.dataset.photoSrc),
      alt: el.dataset.photoAlt
    }));
    openLightbox(set, index);
  });
}

export { renderThumbstrip };
