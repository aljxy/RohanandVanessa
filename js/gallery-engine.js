import { albumImages } from "./album-data.js";
import { isFavourite, toggleFavourite } from "./app-state.js";

const PAGE_SIZE = 24;

export function initGallery() {
  const section = document.getElementById("gallery");
  if (!section) return;
  const grid = section.querySelector(".gallery-grid");
  const countEl = section.querySelector("#gallery-count");
  const loadMoreBtn = section.querySelector("#gallery-load-more");

  let visibleCount = PAGE_SIZE;

  function currentList() {
    return albumImages;
  }

  function render() {
    const list = currentList();
    const slice = list.slice(0, visibleCount);
    grid.innerHTML = "";
    const frag = document.createDocumentFragment();
    slice.forEach(image => {
      const figure = document.createElement("figure");
      figure.dataset.lightboxGroup = "gallery";
      figure.dataset.photoId = image.id;
      figure.dataset.photoSrc = JSON.stringify(image.src);
      figure.dataset.photoAlt = image.alt;

      const img = document.createElement("img");
      img.src = image.src["480"];
      img.srcset = `${image.src["480"]} 480w, ${image.src["900"]} 900w, ${image.src["1600"]} 1600w`;
      img.sizes = "(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 33vw";
      img.alt = image.alt;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => { figure.style.display = "none"; }, { once: true });

      const favBtn = document.createElement("button");
      favBtn.type = "button";
      favBtn.className = "fav-toggle";
      favBtn.setAttribute("aria-label", "Mark as favourite");
      favBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.3-4.6-10-9.3C.3 8.4 2 4.5 6 4a5.4 5.4 0 0 1 6 3.4A5.4 5.4 0 0 1 18 4c4 .5 5.7 4.4 4 7.7C19.3 16.4 12 21 12 21z"/></svg>';
      if (isFavourite(image.id)) favBtn.classList.add("is-favourite");
      favBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        favBtn.classList.toggle("is-favourite", toggleFavourite(image.id));
      });

      const downloadLink = document.createElement("a");
      downloadLink.className = "gallery-download";
      downloadLink.href = image.src["1600"];
      downloadLink.download = `${image.id}.jpg`;
      downloadLink.setAttribute("aria-label", "Download photograph");
      downloadLink.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 21h16"/></svg>';
      downloadLink.addEventListener("click", (e) => e.stopPropagation());

      figure.appendChild(img);
      figure.appendChild(favBtn);
      figure.appendChild(downloadLink);
      frag.appendChild(figure);
    });
    grid.appendChild(frag);
    countEl.textContent = `${Math.min(visibleCount, list.length)} of ${list.length} photographs`;
    loadMoreBtn.hidden = visibleCount >= list.length;
  }

  loadMoreBtn.addEventListener("click", () => {
    visibleCount += PAGE_SIZE;
    render();
  });

  render();
}
