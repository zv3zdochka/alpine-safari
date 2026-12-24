// Use the same album index and crop as the homepage, but decode only a small
// preview for this intentionally defocused layer. Never store query data.
async function alpineResults() {
  const html = document.documentElement;
  const body = document.body;
  if (
    !body ||
    html.hasAttribute("data-alpine-results") ||
    matchMedia("(forced-colors: active)").matches
  )
    return;
  const state = await GM.getValue("rotation");
  const index = currentIndex(state);
  const src = state ? await GM.getValue("thumb-" + index) : starter;
  if (!src) return;
  const image = new Image();
  image.alt = "";
  image.src = src;
  await image.decode();
  if (
    location.pathname !== "/search" ||
    html.hasAttribute("data-alpine-results")
  )
    return;
  const theme = () => {
    for (const node of [body, html]) {
      const rgb = getComputedStyle(node)
        .backgroundColor.match(/[\d.]+/g)
        ?.map(Number);
      if (rgb?.length >= 3 && (rgb.length === 3 || rgb[3] > 0.65))
        return rgb[0] * 0.21 + rgb[1] * 0.72 + rgb[2] * 0.07 < 140
          ? "dark"
          : "light";
    }
    return matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light";
  };
  const layer = document.createElement("div"),
    root = layer.attachShadow({ mode: "closed" });
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText =
    "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:-1;user-select:none";
  image.style.cssText =
    "display:block;width:100%;height:100%;object-fit:cover;transform:scale(1.025);filter:blur(4px) saturate(115%)";
  image.style.objectPosition = album[index].position;
  const veil = document.createElement("div");
  veil.style.cssText =
    "position:absolute;inset:0;background:linear-gradient(to bottom, rgb(var(--alpine-paper) / .7),rgb(var(--alpine-paper) / .835) 31%,rgb(var(--alpine-paper) / .8) 66%,rgb(var(--alpine-paper) / .745))";
  root.append(image, veil);
  const style = document.createElement("style");
  style.textContent = `
 @media screen and (forced-colors: none) {
  html[data-alpine-results="dark"] {--alpine-paper:15 17 26;--alpine-field:255 255 255;--alpine-rim:255 255 255}
  html[data-alpine-results="light"] {--alpine-paper:255 255 255;--alpine-field:255 255 255;--alpine-rim:30 32 41}
  html[data-alpine-results] :is(body,#main,#cnt,#rcnt,#center_col,#res,#search,#rso,#rhs) {background-color:transparent!important}
  html[data-alpine-results]:not([data-alpine-scrolled]) :is(#top_nav,#hdtb,#appbar,#searchform,#searchform .sfbg) {background-color:transparent!important}
  html[data-alpine-results]:not([data-alpine-scrolled]) #searchform .A8SBwf:not(.emcav):not(:has([aria-expanded=true])) .RNNXgb {
    background-color:rgb(var(--alpine-field) / .13)!important;
    box-shadow:inset 0 0 0 1px rgb(var(--alpine-rim) / .16)!important;
  }
  html[data-alpine-results]:not([data-alpine-scrolled]) #searchform .A8SBwf:not(.emcav):not(:has([aria-expanded=true])) .RNNXgb :is(.SDkEP,.dRYYxd,.dRYYxd div,.ywK6Rd,.a4bIc,.Jg3Gue) {background-color:transparent!important}
  html[data-alpine-results="light"]:not([data-alpine-scrolled]) #searchform .A8SBwf:not(.emcav):not(:has([aria-expanded=true])) .RNNXgb {background-color:rgba(255,255,255,.72)!important}
 }
 @media print,(forced-colors:active){[data-alpine-backdrop]{display:none!important}}
 `;
  const mode = theme();
  layer.setAttribute("data-alpine-backdrop", "");
  document.head.append(style);
  body.prepend(layer);
  html.setAttribute("data-alpine-results", mode);
  let scrolled;
  const updateHeader = () => {
    const next = window.scrollY > 5;
    if (next !== scrolled)
      html.toggleAttribute("data-alpine-scrolled", (scrolled = next));
  };
  updateHeader();
  addEventListener("scroll", updateHeader, { passive: true });
  addEventListener("pageshow", updateHeader);
}
