const number = (i) => String(i + 1).padStart(2, "0");
let cleanup;
async function show(i, force = false) {
  if (!force && active?.dataset.index === String(i)) {
    revision++;
    return;
  }
  const token = ++revision;
  const prev = active,
    next = prev === walls[0] ? walls[1] : walls[0];
  clearTimeout(cleanup);
  next.className = "wall pending";
  next.toggleAttribute("data-initial", !prev);
  next.style.objectPosition = album[i].position;
  next.dataset.index = i;
  if (!prev) {
    index = i;
    prepare(i);
  }
  const fail = () => {
    if (token === revision)
      status.textContent = "Wallpaper missing · Import Alpine-35.zip";
  };
  try {
    const src = installed ? await GM.getValue("wall-" + i) : starter;
    if (token !== revision) return;
    if (!src) return fail();
    next.onerror = fail;
    next.onload = async () => {
      try {
        await next.decode();
      } catch {
        fail();
        return;
      }
      if (token !== revision) return;
      active = next;
      index = i;
      prepare(i);
      logo.title = installed
        ? number(i) +
          " / " +
          album.length +
          " · " +
          album[i].title +
          " · Shift-click for gallery"
        : "Import Alpine-35.zip";
      logo.setAttribute("aria-label", logo.title);
      next.className = "wall current";
      if (prev) {
        prev.className = "wall";
        cleanup = setTimeout(() => {
          if (prev !== active) {
            prev.onload = prev.onerror = null;
            prev.removeAttribute("src");
          }
        }, 520);
      }
    };
    next.src = src;
  } catch {
    fail();
  }
}
async function choose(i) {
  if (!installed || importing) return;
  const selected = (i + album.length) % album.length;
  show(selected);
  try {
    await GM.setValue("rotation", { index: selected, stamp: Date.now() });
  } catch {
    status.textContent = "Could not save selection · Reimport album";
  }
}
async function sync() {
  if (document.hidden || picker.open || importing) return;
  const token = revision;
  const state = await GM.getValue("rotation").catch(() => null);
  if (token !== revision || picker.open || importing) return;
  if (!state && installed) return;
  installed = Boolean(state);
  if (!installed) status.textContent = "Import Alpine-35.zip";
  else status.textContent = "";
  const selected = currentIndex(state);
  show(selected, installed && logo.title === "Import Alpine-35.zip");
}
const tiles = [];
async function browse() {
  if (!tiles.length) {
    const previews = await Promise.all(
      album.map((_, i) => GM.getValue("thumb-" + i)),
    );
    if (tiles.length || picker.open) return;
    if (previews.some((src) => !src)) throw new Error("Missing thumbnails");
    album.forEach(({ title }, i) => {
      const tile = document.createElement("button"),
        img = new Image(),
        label = document.createElement("span");
      img.alt = "";
      img.src = previews[i];
      label.textContent = number(i);
      tile.title = title;
      tile.append(img, label, document.createTextNode(" " + title));
      tile.onclick = () => {
        picker.close();
        choose(i);
      };
      $("#tiles").append(tile);
      tiles.push(tile);
    });
  }
  tiles.forEach((tile, i) =>
    tile.setAttribute("aria-pressed", String(i === index)),
  );
  picker.showModal();
  tiles[index].focus({ preventScroll: true });
  tiles[index].scrollIntoView({ block: "nearest" });
}
$("#closePicker").onclick = () => picker.close();
picker.onclick = (e) => {
  if (e.target === picker) picker.close();
};
logo.onclick = (e) => {
  if (!installed) return selectAlbum();
  if (e.shiftKey)
    browse().catch(() => {
      status.textContent = "Gallery unavailable · Import album again";
    });
  else choose(index + 1);
};
addEventListener("keydown", (e) => {
  if (
    !html ||
    !installed ||
    picker.open ||
    e.defaultPrevented ||
    e.isComposing ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey
  )
    return;
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  if (document.querySelector("dialog[open],[aria-modal=true]")) return;
  const target = document.activeElement;
  if (
    target?.matches("input,textarea,[contenteditable=true]") &&
    (target !== q || q.value || q.getAttribute("aria-expanded") === "true")
  )
    return;
  e.preventDefault();
  choose(index + (e.key === "ArrowRight" ? 1 : -1));
});
sync();
setInterval(sync, 60000);
document.addEventListener("visibilitychange", sync);
addEventListener("pageshow", (e) => {
  if (e.persisted) sync();
});
