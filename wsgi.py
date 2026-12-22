import os
import app as gradelab
from app import app, init

gradelab.OWNER_CODE = os.environ["OWNER_CODE"]

app.config["PUBLIC_DEPLOYMENT"] = (
    os.environ.get("GRADELAB_PUBLIC_DEPLOYMENT", "1") == "1"
)

init()
