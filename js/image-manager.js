import { imagesByCategory, getFeaturedList, imagesById } from "./album-data.js";

export function pick(category, count, offset = 0) {
  const list = imagesByCategory[category] || [];
  return list.slice(offset, offset + count);
}

export function featured(name) {
  return getFeaturedList(name);
}

export function byId(id) {
  return imagesById[id];
}

export function srcset(image) {
  return `${image.src["480"]} 480w, ${image.src["900"]} 900w, ${image.src["1600"]} 1600w`;
}

export function buildImg(image, { sizes = "100vw", cls = "", loading = "lazy", fetchpriority } = {}) {
  const img = document.createElement("img");
  img.src = image.src["900"];
  img.srcset = srcset(image);
  img.sizes = sizes;
  img.alt = image.alt || "Wedding photograph of Mr. and Mrs. Simpson";
  img.loading = loading;
  img.decoding = "async";
  if (fetchpriority) img.setAttribute("fetchpriority", fetchpriority);
  if (cls) img.className = cls;
  img.dataset.photoId = image.id;
  img.addEventListener("error", () => {
    img.closest("figure, .bento-item, .gallery-grid figure, .portrait-stage")?.classList.add("is-broken");
    img.style.visibility = "hidden";
  }, { once: true });
  return img;
}

export function preload(image, size = "1600") {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => resolve(true);
    im.onerror = () => resolve(false);
    im.src = image.src[size];
  });
}
