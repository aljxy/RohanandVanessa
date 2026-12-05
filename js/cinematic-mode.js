import { pick, featured, byId, preload } from "./image-manager.js";
import { getScripture } from "./scripture-data.js";
import { openOverlay, closeOverlay } from "./overlay-manager.js";

function buildTimeline() {
  const t = (type, payload, duration) => ({ type, ...payload, duration });
  return [
    t("title", { title: "The Beginning of Forever", eyebrow: "Chapter One" }, 4200),
    t("photo", { image: pick("ceremony", 1)[0], caption: "The Arrival" }, 6500),
    t("photo", { image: pick("newlyweds", 1, 17)[0], caption: "Together at Last" }, 6500),
    t("scripture", { scriptureId: "1cor-13-13" }, 5500),

    t("title", { title: "Two Hearts", eyebrow: "Chapter Two" }, 4200),
    t("photo", { image: byId("photo-085"), caption: "The Bride" }, 6000),
    t("photo", { image: byId("photo-086"), caption: "The Groom" }, 6000),
    t("photo", { image: featured("hero")[1], caption: "Two Hearts, One Promise" }, 6500),

    t("title", { title: "The Sacred Covenant", eyebrow: "Chapter Three" }, 4200),
    t("photo", { image: featured("covenant")[0], caption: "What God Has Joined Together" }, 7000),
    t("scripture", { scriptureId: "mark-10-9" }, 5500),

    t("title", { title: "Becoming One", eyebrow: "Chapter Four" }, 4200),
    t("photo", { image: pick("newlyweds", 1, 10)[0], caption: "Becoming One" }, 6000),
    t("photo", { image: pick("newlyweds", 1, 30)[0], caption: "Forever Begins" }, 6000),
    t("scripture", { scriptureId: "eccl-4-9" }, 5500),

    t("title", { title: "A Celebration of Love", eyebrow: "Chapter Five" }, 4200),
    t("photo", { image: pick("celebration", 1, 1)[0], caption: "The Celebration" }, 6000),
    t("photo", { image: pick("wedding-party", 1, 2)[0], caption: "Surrounded by Love" }, 6000),
    t("photo", { image: pick("family", 1, 5)[0], caption: "Family & Friends" }, 6000),

    t("title", { title: "Together, Forever", eyebrow: "Chapter Six" }, 4200),
    t("photo", { image: featured("closing")[0], caption: "Forever Looks Beautiful on You" }, 7000),
    t("scripture", { scriptureId: "1cor-13-8" }, 6000),
  ].filter(scene => scene.type !== "photo" || scene.image);
}

export function initCinematic() {
  const player = document.getElementById("cinematic-player");
  const canvas = player.querySelector(".cinema-canvas");
  const progressWrap = player.querySelector(".cinema-progress");
  const caption = player.querySelector(".cinema-caption");
  const playBtn = player.querySelector("#cinema-play");
  const restartBtn = player.querySelector("#cinema-restart");
  const prevBtn = player.querySelector("#cinema-prev");
  const nextBtn = player.querySelector("#cinema-next");
  const exitBtn = player.querySelector("#cinema-exit");
  const fullscreenBtn = player.querySelector("#cinema-fullscreen");
  const muteBtn = player.querySelector("#cinema-mute");
  const volumeInput = player.querySelector("#cinema-volume");
  const audio = document.getElementById("cinema-audio");

  let timeline = [];
  let currentIndex = -1;
  let playing = false;
  let sceneTimer = null;
  let segmentEls = [];

  function buildProgress() {
    progressWrap.innerHTML = "";
    segmentEls = timeline.map(() => {
      const seg = document.createElement("div");
      seg.className = "cinema-progress__seg";
      progressWrap.appendChild(seg);
      return seg;
    });
  }

  function renderScene(scene) {
    const el = document.createElement("div");
    el.className = `cinema-scene cinema-scene--${scene.type}`;
    if (scene.type === "photo") {
      const img = document.createElement("img");
      img.src = scene.image.src["1600"];
      img.alt = scene.image.alt || "";
      el.appendChild(img);
    } else if (scene.type === "title") {
      el.innerHTML = `<div><span class="eyebrow eyebrow--light" style="display:block;margin-bottom:14px;">${scene.eyebrow}</span><h2>${scene.title}</h2></div>`;
    } else if (scene.type === "scripture") {
      const s = getScripture(scene.scriptureId);
      el.innerHTML = `<div><blockquote>&ldquo;${s.text}&rdquo;</blockquote><cite>${s.reference}, ${s.translation}</cite></div>`;
    }
    return el;
  }

  function goTo(index, { restartAudioSync = true } = {}) {
    clearTimeout(sceneTimer);
    currentIndex = (index + timeline.length) % timeline.length;
    const scene = timeline[currentIndex];

    canvas.innerHTML = "";
    canvas.appendChild(renderScene(scene));
    requestAnimationFrame(() => canvas.lastChild.classList.add("is-active"));

    if (scene.type === "photo" && scene.caption) {
      caption.innerHTML = `<span class="eyebrow eyebrow--light">Mr. &amp; Mrs. Simpson</span><h3>${scene.caption}</h3>`;
      caption.hidden = false;
    } else {
      caption.hidden = true;
    }

    segmentEls.forEach((seg, i) => {
      seg.classList.toggle("is-done", i < currentIndex);
      seg.classList.toggle("is-active", i === currentIndex);
      seg.style.animationDuration = i === currentIndex ? `${scene.duration}ms` : "";
    });

    if (currentIndex + 1 < timeline.length) {
      preload(timeline[currentIndex + 1].image || {}, "1600").catch(() => {});
    }

    if (playing) {
      sceneTimer = setTimeout(() => goTo(currentIndex + 1), scene.duration);
    }
  }

  function play() {
    playing = true;
    playBtn.innerHTML = pauseIcon();
    goTo(currentIndex === -1 ? 0 : currentIndex);
    if (audio && audio.dataset.hasSource === "true") audio.play().catch(() => {});
  }

  function pause() {
    playing = false;
    clearTimeout(sceneTimer);
    playBtn.innerHTML = playIcon();
    audio?.pause();
    segmentEls[currentIndex]?.style.removeProperty("animation-duration");
  }

  function playIcon() {
    return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  }
  function pauseIcon() {
    return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  }

  function openPlayer() {
    timeline = buildTimeline();
    buildProgress();
    currentIndex = -1;
    openOverlay("cinematic", { onClose: handleClose });
    player.classList.add("is-open");
    if (typeof player.showModal === "function" && !player.open) {
      try { player.showModal(); } catch { /* already open */ }
    }
    document.addEventListener("keydown", onKeydown);
    play();
  }

  function handleClose() {
    pause();
    player.classList.remove("is-open");
    if (player.open) player.close();
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    document.removeEventListener("keydown", onKeydown);
  }

  function closePlayer() {
    closeOverlay("cinematic");
  }

  function onKeydown(e) {
    if (e.key === "Escape") closePlayer();
    if (e.key === " ") { e.preventDefault(); playing ? pause() : play(); }
    if (e.key === "ArrowRight") goTo(currentIndex + 1);
    if (e.key === "ArrowLeft") goTo(currentIndex - 1);
  }

  playBtn.addEventListener("click", () => playing ? pause() : play());
  restartBtn.addEventListener("click", () => { pause(); play(); });
  nextBtn.addEventListener("click", () => goTo(currentIndex + 1));
  prevBtn.addEventListener("click", () => goTo(currentIndex - 1));
  exitBtn.addEventListener("click", closePlayer);
  player.addEventListener("cancel", (e) => { e.preventDefault(); closePlayer(); });

  fullscreenBtn.addEventListener("click", () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      player.requestFullscreen?.().catch(() => {});
    }
  });

  if (audio) {
    muteBtn?.addEventListener("click", () => {
      audio.muted = !audio.muted;
      muteBtn.setAttribute("aria-pressed", String(audio.muted));
    });
    volumeInput?.addEventListener("input", () => { audio.volume = Number(volumeInput.value); });
  }

  document.querySelectorAll("[data-open-cinematic]").forEach(btn => {
    btn.addEventListener("click", openPlayer);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) pause();
  });
}
