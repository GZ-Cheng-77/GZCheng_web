"""Home (landing) page."""
from __future__ import annotations

from flask import Blueprint, render_template

from ..utils.content import load_yaml

bp = Blueprint("home", __name__)


@bp.route("/")
def index() -> str:
    site = load_yaml("site")
    projects_data = load_yaml("projects")
    featured = projects_data.get("projects", [])[:3]
    stats = site.get("stats", [])
    return render_template("home.html", featured_projects=featured, stats=stats)
