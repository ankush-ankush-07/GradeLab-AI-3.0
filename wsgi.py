"""WSGI entry point for hosted GradeLab AI deployment."""
import os
from app import app, init

app.config["PUBLIC_DEPLOYMENT"] = os.environ.get("GRADELAB_PUBLIC_DEPLOYMENT", "1") == "1"
init()
