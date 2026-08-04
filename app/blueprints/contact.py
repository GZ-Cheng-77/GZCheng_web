"""Contact page."""
from __future__ import annotations

from flask import Blueprint, render_template

bp = Blueprint("contact", __name__)


@bp.route("/contact/")
def index() -> str:
    return render_template("contact.html")
