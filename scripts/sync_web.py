#!/usr/bin/env python3
"""
Synchronise le cœur Web depuis le dossier HappyScenar vers HappyScenar-Desktop/web/
tout en préservant le pont natif Tauri v2 (js/00-platform-bridge.js).

Usage :
    python3 scripts/sync_web.py
    python3 scripts/sync_web.py /chemin/vers/HappyScenar
"""
import os, shutil, sys

DESKTOP_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB_DST = os.path.join(DESKTOP_ROOT, "web")
WEB_SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(DESKTOP_ROOT, "..", "HappyScenar"))

if not os.path.isfile(os.path.join(WEB_SRC, "index.html")):
    raise SystemExit(f"Source introuvable : {WEB_SRC}/index.html")

bridge_path = os.path.join(WEB_DST, "js", "00-platform-bridge.js")
bridge_backup = open(bridge_path, encoding="utf-8").read() if os.path.isfile(bridge_path) else None

for folder in ("css", "js", "examples"):
    src_dir = os.path.join(WEB_SRC, folder)
    dst_dir = os.path.join(WEB_DST, folder)
    if os.path.isdir(src_dir):
        if os.path.isdir(dst_dir):
            shutil.rmtree(dst_dir)
        shutil.copytree(src_dir, dst_dir)

if bridge_backup is not None:
    with open(bridge_path, "w", encoding="utf-8") as f:
        f.write(bridge_backup)

with open(os.path.join(WEB_SRC, "index.html"), encoding="utf-8") as f:
    html = f.read()

tag = '<script src="js/00-platform-bridge.js"></script>'
if tag not in html:
    html = html.replace(
        '<script src="js/00-storage.js"></script>',
        '<script src="js/00-storage.js"></script>\n' + tag,
        1
    )

with open(os.path.join(WEB_DST, "index.html"), "w", encoding="utf-8") as f:
    f.write(html)

print(f"Synchro terminée : {WEB_SRC} -> {WEB_DST} (pont Tauri conservé)")
