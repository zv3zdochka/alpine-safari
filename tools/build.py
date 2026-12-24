"""Build the userscript and a reproducible ZIP using the Python standard library."""
from base64 import b64encode
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "dist"
OUT.mkdir(exist_ok=True)
PACK = OUT / "Alpine-35.zip"
SCRIPT = OUT / "Alpine.user.js"


def source(name):
    return (ROOT / "src" / name).read_text(encoding="utf-8")


album = json.loads(source("album.json"))
assert len(album) == 35
# Stored entries allow the installer to read one byte range at a time.
# Use plain ASCII names, a fixed timestamp and no local extra fields.
with ZipFile(PACK, "w") as archive:
    for name in ("LICENSE", "NOTICE"):
        archive.writestr(ZipInfo(name), (ROOT / name).read_bytes())
    for i, scene in enumerate(album, 1):
        for kind in ("full", "preview"):
            name = f"{kind}/{i:02}.webp"
            data = (ROOT / "assets" / name).read_bytes()
            assert data[:4] == b"RIFF" and data[8:12] == b"WEBP"
            entry = ZipInfo(name)
            archive.writestr(entry, data)
            start = entry.header_offset + 30 + len(name)
            scene[kind] = [start, start + len(data)]

raw = PACK.read_bytes()
for i, scene in enumerate(album, 1):
    for kind in ("full", "preview"):
        a, b = scene[kind]
        assert raw[a:b] == (ROOT / "assets" / kind / f"{i:02}.webp").read_bytes()
summary = {"size": len(raw), "digest": sha256(raw).hexdigest()}
starter = "data:image/webp;base64," + b64encode(
    (ROOT / "assets/preview/04.webp").read_bytes()
).decode("ascii")
styles = source("layout.css").replace(":root", "html[data-alpine]") + source("search.css")
surface = source("gallery.css").replace("body[data-dark]", ":host([data-dark])")
markup = "<style>" + surface + source("surface.css") + "</style>"
markup += source("surface.html").replace("__WORDMARK__", source("google-kandinsky.svg"))
code = source("main.js")
for name, value in dict(ALBUM=album, PACK=summary, STARTER=starter, CSS=styles, UI=markup).items():
    code = code.replace("__" + name + "__", json.dumps(value, separators=(",", ":")))
for name in ("results", "import", "rotation"):
    code = code.replace("// @" + name.upper() + "@", source(name + ".js"))
SCRIPT.write_text(code, encoding="utf-8")
(OUT / "SHA256SUMS").write_text("".join(
    f"{sha256(p.read_bytes()).hexdigest()}  {p.name}\n" for p in (SCRIPT, PACK)
))
print(SCRIPT.name, PACK.name, summary["digest"])
