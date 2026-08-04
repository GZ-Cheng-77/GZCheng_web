"""Footprints page — an interactive, tilted map of China marking visited cities."""
from __future__ import annotations

from pathlib import Path

from flask import Blueprint, render_template

from ..utils.content import load_yaml

bp = Blueprint("footprints", __name__)

_MARQUEE_DIR = Path(__file__).resolve().parent.parent / "static" / "images" / "marquee"
_MARQUEE_EXT = (".jpg", ".jpeg", ".png", ".webp", ".gif")
_MARQUEE_PER_ROW = 12


def _marquee_rows() -> list[list[str]]:
    """Read the 弹幕相册 images from static, split into rows of 12 (each row
    is duplicated by the template for a seamless infinite loop)."""
    try:
        files = sorted(
            f.name for f in _MARQUEE_DIR.iterdir()
            if f.is_file() and f.name.lower().endswith(_MARQUEE_EXT)
        )
    except FileNotFoundError:
        files = []
    return [files[i:i + _MARQUEE_PER_ROW] for i in range(0, len(files), _MARQUEE_PER_ROW)]


@bp.route("/footprints/")
def index() -> str:
    data = load_yaml("footprints")
    return render_template(
        "footprints.html",
        footprints=data,
        marquee_rows=_marquee_rows(),
    )
