"""Freeze the Flask app into a static site under ./build.

This turns the whole project into plain HTML/CSS/JS that can be hosted on
any static host (GitHub Pages, Netlify, Vercel, 腾讯云 COS, CloudStudio...).

Run:
    python freeze.py

What it produces:
    build/index.html          -> 首页   (/)
    build/projects/index.html -> 项目页 (/projects/)
    build/contact/index.html  -> 联系页 (/contact/)
    build/static/...          -> CSS / JS / 图片等静态资源
    build/.nojekyll           -> 告诉 GitHub Pages 不要走 Jekyll

URLs are generated as *relative* paths (FREEZER_RELATIVE_URLS) so the site
works no matter which sub-path it is served from (e.g. a GitHub project page
like user.github.io/repo/ or a Netlify deploy preview).
"""
from __future__ import annotations

from pathlib import Path

from flask_frozen import Freezer

from app import create_app
from app.utils.content import load_yaml

# freeze.py lives at the project root, so resolve the build folder there
# (Frozen-Flask otherwise resolves a relative destination against app.root_path).
ROOT = Path(__file__).resolve().parent

app = create_app()
app.config["FREEZER_RELATIVE_URLS"] = True
app.config["FREEZER_DESTINATION"] = str(ROOT / "build")
app.config["FREEZER_REMOVE_EXTRA_FILES"] = True

freezer = Freezer(app)


def main() -> None:
    freezer.freeze()
    # GitHub Pages runs Jekyll by default, which would ignore files/folders
    # starting with an underscore and mangle our output. Drop a .nojekyll so
    # the raw static files are served as-is.
    build_dir = ROOT / "build"
    build_dir.mkdir(exist_ok=True)
    (build_dir / ".nojekyll").write_text("")
    # 若 site.yaml 配置了自定义域名，写入 CNAME，GitHub Pages / 静态托管会据此绑定域名
    domain = (load_yaml("site") or {}).get("custom_domain", "").strip()
    if domain:
        (build_dir / "CNAME").write_text(domain + "\n")
        print(f"🌐 已写入 CNAME: {domain}")
    print("✅ 静态站点已生成到 ./build —— 可直接上传到任意静态托管。")


if __name__ == "__main__":
    main()
