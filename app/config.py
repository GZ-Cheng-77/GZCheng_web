"""Configuration classes.

Override any value with environment variables (see python-dotenv / .env).
"""
from __future__ import annotations

import os


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-please-change")
    APP_NAME = "程冠肇的个人主页"


class DevelopmentConfig(Config):
    DEBUG = True


class ProductionConfig(Config):
    DEBUG = False
    # In production always set a real SECRET_KEY via environment.
    SECRET_KEY = os.environ.get("SECRET_KEY", "force-a-real-secret-key")


config = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "default": DevelopmentConfig,
}
