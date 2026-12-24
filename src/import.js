// The input stays detached from the host document. Read only the exact
// published album. No ZIP extraction or network requests are needed.
function selectAlbum() {
  if (importing) return;
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".zip";
  input.onchange = () => {
    const file = input.files[0];
    if (file) importAlbum(file);
  };
  input.click();
}
async function matchesAlbum(file) {
  if (file.size !== pack.size) return false;
  const digest = await crypto.subtle.digest(
    "SHA-256",
    await file.arrayBuffer(),
  );
  return (
    Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("") === pack.digest
  );
}
function asImage(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
async function importAlbum(file) {
  importing = true;
  revision++;
  status.textContent = "Checking album…";
  try {
    if (!(await matchesAlbum(file))) {
      status.textContent = "Choose the matching Alpine-35.zip · Try again";
      return;
    }
    for (const [i, scene] of album.entries()) {
      status.textContent = "Importing " + (i + 1) + " of " + album.length;
      for (const [kind, key] of [
        ["full", "wall-"],
        ["preview", "thumb-"],
      ]) {
        const [from, to] = scene[kind];
        const src = await asImage(file.slice(from, to, "image/webp"));
        await GM.setValue(key + i, src);
        if ((await GM.getValue(key + i)) !== src)
          throw new Error("Storage verification failed");
      }
    }
    await GM.setValue("rotation", { index: start, stamp: Date.now() });
    installed = true;
    status.textContent = "";
    await show(start, true);
  } catch {
    status.textContent =
      "Could not save album · Check Userscripts storage and retry";
  } finally {
    importing = false;
  }
}
status.onclick = selectAlbum;
