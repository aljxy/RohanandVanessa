export const APP_STATES = {
  INVITATION: "invitation",
  ENTERING: "entering",
  ALBUM: "album",
  CINEMATIC: "cinematic",
  LIGHTBOX: "lightbox"
};

class AppStateStore {
  constructor() {
    this._state = APP_STATES.INVITATION;
    this._listeners = new Set();
    this._transitioning = false;
  }
  get state() { return this._state; }
  get isTransitioning() { return this._transitioning; }
  setTransitioning(val) { this._transitioning = val; }
  set(state) {
    if (this._state === state) return;
    this._state = state;
    this._listeners.forEach(fn => fn(state));
  }
  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }
}

export const appState = new AppStateStore();

const STORAGE_KEY = "simpson-wedding-entered";

export function hasEnteredAlbum() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function markEnteredAlbum() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "true");
  } catch {
    /* sessionStorage unavailable — ceremonial state only, safe to ignore */
  }
}

export function clearEnteredAlbum() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* no-op */
  }
}

const FAVOURITES_KEY = "simpson-wedding-favourites";

export function getFavourites() {
  try {
    return JSON.parse(localStorage.getItem(FAVOURITES_KEY) || "[]");
  } catch {
    return [];
  }
}

export function toggleFavourite(id) {
  const favs = new Set(getFavourites());
  if (favs.has(id)) favs.delete(id); else favs.add(id);
  try {
    localStorage.setItem(FAVOURITES_KEY, JSON.stringify([...favs]));
  } catch {
    /* localStorage unavailable — favourites simply won't persist */
  }
  return favs.has(id);
}

export function isFavourite(id) {
  return getFavourites().includes(id);
}
