#!/usr/bin/env python3
"""Static integrity check: every local href/src resolves; no orphaned assets."""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "public"  # the only folder that gets deployed
PAGES = ["index.html", "design.html", "rendering.html", "d2m.html",
         "gallery.html", "pricing.html", "contact.html"]

def refs_in(html: str):
    return re.findall(r'(?:href|src|poster)="([^"#]+)"', html)

def main(argv):
    pages = argv or [p for p in PAGES if (SITE / p).exists()]
    failures = []
    referenced = set()

    for page in pages:
        path = SITE / page
        if not path.exists():
            failures.append(f"{page}: page missing")
            continue
        html = path.read_text()
        for ref in refs_in(html):
            if ref.startswith(("http://", "https://", "mailto:", "tel:", "data:")):
                continue
            target = (path.parent / ref).resolve()
            referenced.add(target)
            if not target.exists():
                failures.append(f"{page}: broken ref -> {ref}")

    # CSS url() references (fonts, images)
    css = SITE / "css" / "style.css"
    if css.exists():
        for ref in re.findall(r'url\("([^"]+)"\)', css.read_text()):
            target = (css.parent / ref).resolve()
            referenced.add(target)
            if not target.exists():
                failures.append(f"style.css: broken url() -> {ref}")

    # assets consumed by the media-generation scripts count as referenced
    for script in (ROOT / "tools").glob("*.sh"):
        for ref in re.findall(r'assets/[\w./-]+\.(?:jpg|mp4|woff2)', script.read_text()):
            referenced.add((SITE / ref).resolve())

    # orphaned assets (only when checking the full site)
    if not argv:
        for folder in ["assets/img", "assets/video"]:
            for f in (SITE / folder).glob("*.*"):
                if f.name.startswith("."):
                    continue
                if f.resolve() not in referenced:
                    failures.append(f"orphaned asset: {f.relative_to(SITE)}")

    if failures:
        print("\n".join(failures))
        sys.exit(1)
    print(f"OK — {len(pages)} page(s) checked, {len(referenced)} refs resolve.")

if __name__ == "__main__":
    main(sys.argv[1:])
