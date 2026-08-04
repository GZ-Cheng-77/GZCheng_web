"""Content loading helpers.

All editable homepage data lives in ``app/content/*.yaml`` so you can update
copy, projects, and links without touching Python code.
"""
from __future__ import annotations

from pathlib import Path

CONTENT_DIR = Path(__file__).resolve().parent.parent / "content"

# Sensible defaults so the site renders even before you edit the YAML.
DEFAULT_NAV = [
    {"label": "首页", "url": "/"},
    {"label": "项目", "url": "/projects"},
    {"label": "联系", "url": "/contact"},
]

DEFAULT_PROFILE = {
    "name": "程冠肇",
    "title": "全栈开发工程师",
    "tagline": "用代码与设计，创造有温度的数字体验。",
    "bio": "这里写一段关于你的简介。可以在 app/content/site.yaml 中自由修改。",
    "location": "中国",
    "email": "you@example.com",
}


def load_yaml(name: str) -> dict:
    """Load a YAML file from the content directory (cached)."""
    path = CONTENT_DIR / f"{name}.yaml"
    if not path.exists():
        return {}
    import yaml

    with path.open("r", encoding="utf-8") as fh:
        return yaml.safe_load(fh) or {}


def get_site_config() -> dict:
    """Return a fully-populated site config with safe defaults."""
    site = load_yaml("site")
    profile = {**DEFAULT_PROFILE, **(site.get("profile") or {})}
    return {
        "profile": profile,
        "social": site.get("social", []),
        "nav": site.get("nav", DEFAULT_NAV),
        "accent": site.get("accent", {}),
        "skills": site.get("skills", []),
    }
