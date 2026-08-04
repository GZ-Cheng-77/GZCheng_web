"""Application factory for 程冠肇的个人主页.

A small, premium Flask project structured for easy editing in PyCharm:
  - content lives in YAML (edit without touching Python)
  - pages are blueprints (home / projects / contact)
  - the design system + Three.js hero live in static/
"""
from __future__ import annotations

import os
from pathlib import Path

from flask import Flask, render_template

from .config import config
from .utils.content import get_site_config


def create_app(config_name: str = "default") -> Flask:
    app = Flask(
        __name__,
        template_folder="templates",
        static_folder="static",
    )

    # --- Configuration ---------------------------------------------------
    app.config.from_object(config[config_name])
    app.config["APP_ROOT"] = Path(__file__).resolve().parent.parent
    # Load all site content once and expose it everywhere via `site`.
    app.config["SITE"] = get_site_config()

    # Make `site` available to every template automatically.
    @app.context_processor
    def inject_site() -> dict:
        return {"site": app.config["SITE"]}

    # --- Blueprints ------------------------------------------------------
    from .blueprints import home, projects, contact, footprints

    app.register_blueprint(home.bp)
    app.register_blueprint(projects.bp)
    app.register_blueprint(contact.bp)
    app.register_blueprint(footprints.bp)

    # --- Error handlers --------------------------------------------------
    @app.errorhandler(404)
    def page_not_found(_error) -> tuple[str, int]:
        return render_template("errors/404.html"), 404

    return app
