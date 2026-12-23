"""Build the static Pages artifact with automatic release cache versions."""
import json
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1]).resolve()
release = sys.argv[2]
assert re.fullmatch(r"[a-f0-9]{40}", release)
assert not out.exists(), "Use a new output directory"
out.mkdir(parents=True)
for folder in ("assets", "img", "NCTE", "RESULTS"):
    shutil.copytree(root / folder, out / folder)
for source in root.glob("*.html"):
    shutil.copyfile(source, out / source.name)
(out / ".nojekyll").touch()
(out / "version.json").write_text(json.dumps({"version": release}) + "\n")

asset_exts = {".css", ".js", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".ico", ".woff", ".woff2", ".pdf", ".gif", ".avif"}
def version_url(url):
    parts = urlsplit(url)
    if parts.scheme or parts.netloc or not parts.path or Path(parts.path).suffix.lower() not in asset_exts:
        return url
    query = [(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True) if k != "v"]
    query.append(("v", release))
    return urlunsplit(("", "", parts.path, urlencode(query), parts.fragment)).replace("&", "&amp;")

attr = re.compile(r"""\b(src|href)=(["'])([^"']*)\2""", re.I)
for path in out.glob("*.html"):
    source = path.read_text()
    assert "noindex" in source, f"Staging SEO protection missing: {path.name}"
    source = attr.sub(lambda m: f'{m[1]}={m[2]}{version_url(m[3].replace("&amp;", "&"))}{m[2]}', source)
    base = "/kres-ainapur-staging/" if path.name == "404.html" else ""
    tag = f'<meta name="site-release" content="{release}"><script defer src="{base}assets/site-update.js?v={release}"></script>'
    source = source.replace("</head>", tag + "</head>", 1)
    assert tag in source
    path.write_text(source)

# Keep CSS subresources (including the preloaded fonts) on the same release.
css_url = re.compile(r"""url\(\s*(["']?)([^)"']+)\1\s*\)""", re.I)
for path in (out / "assets").rglob("*.css"):
    path.write_text(css_url.sub(lambda m: "url(" + m[1] + version_url(m[2].strip()).replace("&amp;", "&") + m[1] + ")", path.read_text()))
print(f"Built {len(list(out.glob('*.html')))} pages for {release}")
