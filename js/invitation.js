import { appState, APP_STATES, hasEnteredAlbum, markEnteredAlbum, clearEnteredAlbum } from "./app-state.js";

const invitationScreen = document.getElementById("invitation-screen");
const transitionOverlay = document.getElementById("entrance-transition");
const albumApp = document.getElementById("album-app");
const enterButton = document.getElementById("enter-album-btn");

function setAlbumVisible(visible) {
  if (visible) {
    albumApp.hidden = false;
    albumApp.removeAttribute("inert");
  } else {
    albumApp.hidden = true;
    albumApp.setAttribute("inert", "");
  }
}

function setInvitationVisible(visible) {
  if (visible) {
    invitationScreen.hidden = false;
    invitationScreen.removeAttribute("inert");
    invitationScreen.classList.remove("is-leaving");
  } else {
    invitationScreen.setAttribute("inert", "");
  }
}

export function enterAlbum({ instant = false } = {}) {
  if (appState.isTransitioning || appState.state === APP_STATES.ALBUM) return;
  appState.setTransitioning(true);
  appState.set(APP_STATES.ENTERING);
  markEnteredAlbum();

  const finish = () => {
    invitationScreen.classList.add("is-leaving");
    setAlbumVisible(true);
    appState.set(APP_STATES.ALBUM);
    appState.setTransitioning(false);
    requestAnimationFrame(() => {
      setInvitationVisible(false);
      invitationScreen.hidden = true;
    });
    const heading = document.getElementById("hero-heading");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
    window.dispatchEvent(new CustomEvent("album:entered"));
  };

  if (instant) {
    finish();
    return;
  }

  transitionOverlay.classList.add("is-active");
  window.setTimeout(finish, 650);
  window.setTimeout(() => transitionOverlay.classList.remove("is-active"), 1300);
}

export function returnToInvitation() {
  clearEnteredAlbum();
  setAlbumVisible(false);
  setInvitationVisible(true);
  appState.set(APP_STATES.INVITATION);
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  const title = invitationScreen.querySelector(".invitation-card__title");
  title?.setAttribute("tabindex", "-1");
  title?.focus({ preventScroll: true });
}

export function initInvitation() {
  if (hasEnteredAlbum()) {
    setInvitationVisible(false);
    invitationScreen.hidden = true;
    setAlbumVisible(true);
    appState.set(APP_STATES.ALBUM);
  } else {
    setAlbumVisible(false);
  }

  enterButton.addEventListener("click", () => enterAlbum());
  enterButton.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      enterAlbum();
    }
  });

  document.querySelectorAll("[data-return-invitation]").forEach(btn => {
    btn.addEventListener("click", returnToInvitation);
  });

  const heroImg = invitationScreen.querySelector(".invitation-card__photo img");
  if (heroImg) {
    heroImg.addEventListener("error", () => {
      heroImg.closest(".invitation-card__photo")?.classList.add("is-image-failed");
    }, { once: true });
  }
}
