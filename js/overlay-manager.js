// Coordinates overlapping overlays (lightbox + cinematic player) so only one is ever interactive.

let activeOverlay = null;
let lastFocused = null;

const stack = [];

export function openOverlay(name, { onClose } = {}) {
  if (activeOverlay && activeOverlay !== name) {
    closeOverlay(activeOverlay);
  }
  lastFocused = document.activeElement;
  activeOverlay = name;
  stack.push({ name, onClose });
  document.body.classList.add("is-locked");
  return {
    close: () => closeOverlay(name)
  };
}

export function closeOverlay(name) {
  const idx = stack.findIndex(o => o.name === name);
  if (idx === -1) return;
  const [entry] = stack.splice(idx, 1);
  entry.onClose?.();
  if (stack.length === 0) {
    document.body.classList.remove("is-locked");
    activeOverlay = null;
    if (lastFocused && document.contains(lastFocused)) {
      lastFocused.focus({ preventScroll: true });
    }
  } else {
    activeOverlay = stack[stack.length - 1].name;
  }
}

export function isOverlayOpen(name) {
  return stack.some(o => o.name === name);
}

export function currentOverlay() {
  return activeOverlay;
}

export function trapFocus(container, event) {
  const focusables = container.querySelectorAll(
    'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
  );
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
