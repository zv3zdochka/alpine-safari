// ==UserScript==
// @name         Alpine
// @namespace    https://github.com/zv3zdochka/alpine-safari
// @version      1.0.1
// @description  Bring 35 illustrated landscapes to Google Search in Safari.
// @license      Apache-2.0
// @copyright    2026 Alpine contributors
// @homepageURL  https://github.com/zv3zdochka/alpine-safari
// @match        https://www.google.com/*
// @grant        GM.getValue
// @grant        GM.setValue
// @inject-into  content
// @run-at       document-start
// @noframes
// ==/UserScript==
// The code is Apache-2.0. The Google wordmark is a vector reconstruction of
// Francesco Vittorioso’s concept, seen at https://icanbecreative.com/article/google-logo-redesign-concept
// The project license grants no rights to the underlying artwork or marks.
(() => {
  if (self !== top || location.origin !== "https://www.google.com") return;
  const query = new URLSearchParams(location.search).has("q");
  const results = location.pathname === "/search" && query;
  if (!results && (query || !["/", "/webhp"].includes(location.pathname)))
    return;
  const album = __ALBUM__;
  const pack = __PACK__;
  const starter = __STARTER__;
  const start = 3;
  const hour = 3600000;
  function currentIndex(state) {
    if (
      !Number.isInteger(state?.index) ||
      !album[state.index] ||
      !Number.isFinite(state.stamp)
    )
      return start;
    const steps = Math.max(0, Math.floor((Date.now() - state.stamp) / hour));
    return (state.index + steps) % album.length;
  }
  function ready(fn) {
    if (document.readyState === "loading")
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    else fn();
  }
  // @RESULTS@
  if (results) {
    ready(() => alpineResults().catch(() => {}));
    return;
  }
  const surface = document.createElement("div");
  const root = surface.attachShadow({ mode: "closed" });
  root.innerHTML = __UI__;
  const $ = (selector) => root.querySelector(selector);
  const logo = $(".logo"),
    picker = $("#picker"),
    status = $("#status");
  const walls = [...root.querySelectorAll(".wall")];
  let html,
    q,
    index = start,
    active,
    installed = false,
    importing = false,
    revision = 0;
  function prepare(i) {
    const scene = album[i];
    surface.toggleAttribute("data-dark", scene.dark);
    if (!html) return;
    html.toggleAttribute("data-alpine-dark", scene.dark);
    if (!active)
      html.style.setProperty(
        "--alpine-first",
        "linear-gradient(" + scene.colors + ")",
      );
    else html.style.removeProperty("--alpine-first");
  }
  function mount() {
    if (
      html ||
      !document.body ||
      !document.head ||
      document.querySelector("[aria-modal=true]")
    )
      return;
    q = document.querySelector('form[action="/search"] [name="q"]');
    const search =
      q?.closest(".A8SBwf") || q?.closest(".RNNXgb")?.parentElement;
    if (!search || document.documentElement.hasAttribute("data-alpine")) return;
    html = document.documentElement;
    const css = document.createElement("style");
    css.textContent = __CSS__;
    document.head.append(css);
    search.classList.add("alpine-search");
    document.body.prepend(surface);
    html.dataset.alpine = "art";
    prepare(index);
    if (!q.placeholder) q.placeholder = "Search Google";
    const row = search.querySelector(".SDkEP");
    if (row && !row.querySelector(".iblpc,.alpine-loupe")) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "alpine-loupe";
      button.setAttribute("aria-label", "Search");
      button.innerHTML =
        '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5.5 5.5"/></svg>';
      button.onclick = () =>
        q.value.trim() ? q.form?.requestSubmit() : q.focus();
      row.prepend(button);
    }
  }
  // @IMPORT@
  // @ROTATION@
  mount();
  if (!html && document.readyState === "loading") {
    const observer = new MutationObserver(() => {
      mount();
      if (html) observer.disconnect();
    });
    observer.observe(document, { subtree: true, childList: true });
    ready(() => {
      observer.disconnect();
      mount();
    });
  }
})();
