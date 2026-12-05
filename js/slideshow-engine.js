// Master slideshow engine — reusable across hero, portraits, ceremony, filmstrip, etc.

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export class Slideshow {
  constructor({
    root,
    slideSelector = ".slide",
    autoplay = true,
    interval = 7000,
    loop = true,
    onChange = () => {},
    pauseWhenOffscreen = true
  }) {
    this.root = root;
    this.slides = Array.from(root.querySelectorAll(slideSelector));
    this.index = 0;
    this.autoplay = autoplay && !reduceMotion;
    this.interval = interval;
    this.loop = loop;
    this.onChange = onChange;
    this.timer = null;
    this.isVisible = true;
    this.isPaused = false;

    if (pauseWhenOffscreen && "IntersectionObserver" in window) {
      this.observer = new IntersectionObserver(([entry]) => {
        this.isVisible = entry.isIntersecting;
        this._reschedule();
      }, { threshold: 0.2 });
      this.observer.observe(root);
    }

    document.addEventListener("visibilitychange", () => this._reschedule());
  }

  start() {
    this._show(0, true);
    this._reschedule();
  }

  _reschedule() {
    clearTimeout(this.timer);
    if (!this.autoplay || this.isPaused || !this.isVisible || document.hidden) return;
    this.timer = setTimeout(() => this.next(), this.interval);
  }

  _show(i, immediate = false) {
    const prev = this.index;
    this.index = ((i % this.slides.length) + this.slides.length) % this.slides.length;
    this.slides.forEach((s, idx) => s.classList.toggle("is-active", idx === this.index));
    this.onChange(this.index, prev, immediate);
  }

  next() {
    if (!this.loop && this.index === this.slides.length - 1) return;
    this._show(this.index + 1);
    this._reschedule();
  }

  prev() {
    if (!this.loop && this.index === 0) return;
    this._show(this.index - 1);
    this._reschedule();
  }

  goTo(i) {
    this._show(i);
    this._reschedule();
  }

  pause() {
    this.isPaused = true;
    clearTimeout(this.timer);
  }

  resume() {
    this.isPaused = false;
    this._reschedule();
  }

  togglePause() {
    this.isPaused ? this.resume() : this.pause();
    return this.isPaused;
  }

  destroy() {
    clearTimeout(this.timer);
    this.observer?.disconnect();
  }
}

// Lightweight swipe/drag helper shared by carousels, the book, and the lightbox.
export function attachSwipe(el, { onSwipeLeft, onSwipeRight, threshold = 40 }) {
  let startX = 0, startY = 0, tracking = false;

  const start = (x, y) => { startX = x; startY = y; tracking = true; };
  const end = (x, y) => {
    if (!tracking) return;
    tracking = false;
    const dx = x - startX;
    const dy = y - startY;
    if (Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) onSwipeLeft?.(); else onSwipeRight?.();
    }
  };

  el.addEventListener("touchstart", (e) => {
    const t = e.changedTouches[0];
    start(t.clientX, t.clientY);
  }, { passive: true });

  el.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    end(t.clientX, t.clientY);
  }, { passive: true });

  let mouseDown = false;
  el.addEventListener("mousedown", (e) => { mouseDown = true; start(e.clientX, e.clientY); });
  window.addEventListener("mouseup", (e) => {
    if (!mouseDown) return;
    mouseDown = false;
    end(e.clientX, e.clientY);
  });
}
