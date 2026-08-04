"""Projects listing page."""
from __future__ import annotations

from flask import Blueprint, render_template

from ..utils.content import load_yaml

bp = Blueprint("projects", __name__)


@bp.route("/projects/")
def index() -> str:
    projects = load_yaml("projects").get("projects", [])
    return render_template("projects.html", projects=projects)


@bp.route("/timeline/")
def timeline() -> str:
    """Winding timeline view — same cards as /projects/ but ordered by
    timeline_order (newest -> oldest) and laid out along a curved spine."""
    projects = load_yaml("projects").get("projects", [])
    items = sorted(projects, key=lambda p: p.get("timeline_order", 999))
    return render_template("timeline.html", projects=items)
