"""GradeLab AI 3.0 - local Flask server. Run python app.py."""

from learning import ROOT, Lab, RealStudy, FEATURES, validate
import os, re, csv, io, json, secrets, sqlite3, sys, threading, webbrowser
from datetime import timedelta
from flask import Flask, request, session, jsonify, g, send_file, abort
from werkzeug.security import generate_password_hash, check_password_hash
from phone import install_phone, remote, start_phone
from exports import report, workbook, read_rows

app = Flask(__name__)
app.config.update(
    SECRET_KEY=os.environ.get("GRADELAB_SECRET_KEY") or secrets.token_hex(32),
    SESSION_COOKIE_SAMESITE="Strict",
    SESSION_COOKIE_HTTPONLY=True,
    MAX_CONTENT_LENGTH=2_000_000,
    PERMANENT_SESSION_LIFETIME=timedelta(hours=6),
    DATABASE=ROOT / "gradelab.sqlite3",
    TRUSTED_HOSTS=["127.0.0.1", "localhost", ".onrender.com"],
)
install_phone(app)
OWNER_CODE = secrets.token_hex(6)
lab = None
real = None


def db():
    if "db" not in g:
        g.db = sqlite3.connect(app.config["DATABASE"], timeout=10)
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys=ON")
    return g.db


@app.teardown_appcontext
def close_db(error):
    if "db" in g:
        g.db.close()


def rows(sql, args=()):
    return [dict(r) for r in db().execute(sql, args)]


def init():
    global lab, real
    lab, real = Lab(), RealStudy()
    with app.app_context():
        db().executescript("""
        CREATE TABLE IF NOT EXISTS students(id INTEGER PRIMARY KEY, code TEXT UNIQUE, name TEXT,
            sem INTEGER, features TEXT, actual REAL);
        CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE,
            display TEXT, password TEXT, role TEXT, sid INTEGER REFERENCES students(id) ON DELETE CASCADE,
            version INTEGER DEFAULT 1);
        CREATE TABLE IF NOT EXISTS self_profiles(
            uid INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            sid INTEGER UNIQUE REFERENCES students(id) ON DELETE CASCADE);
        CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY,sid INTEGER REFERENCES students(id) ON DELETE CASCADE,
            ts TEXT DEFAULT CURRENT_TIMESTAMP, model TEXT, score REAL, target REAL, features TEXT);
        CREATE TABLE IF NOT EXISTS subjects(id INTEGER PRIMARY KEY,sid INTEGER REFERENCES students(id) ON DELETE CASCADE,
            sem INTEGER,title TEXT,marks REAL,credits REAL,attended INTEGER,total INTEGER,
            UNIQUE(sid,sem,title));
        """)


def check(ok, msg="Invalid input"):
    if not ok:
        raise ValueError(msg)


def clean(s, maxlen=50):
    s = str(s).strip()
    check(
        0 < len(s) <= maxlen and s[0] not in "=+-@" and all(c.isprintable() for c in s),
        "Use a short, non-empty name or ID.",
    )
    return s


def number(v, lo=0, hi=100, integer=False):
    x = float(v)
    check(lo <= x <= hi and (not integer or x.is_integer()), f"Expected a value from {lo} to {hi}.")
    return int(x) if integer else x


def password(p):
    check(8 <= len(p) <= 128, "Use 8 to 128 characters for your password.")
    return generate_password_hash(p)


def user():
    u = (
        db()
        .execute(
            "SELECT * FROM users WHERE id=? AND version=?", (session.get("id"), session.get("v"))
        )
        .fetchone()
    )
    if not u:
        session.clear()
        abort(401)
    return u


def can_read(u, sid):
    if u["role"] == "Student" and sid != u["sid"]:
        abort(403)
    check(db().execute("SELECT 1 FROM students WHERE id=?", (sid,)).fetchone(), "Unknown student.")


def dataset(u):
    where, args = ("", ()) if u["role"] != "Student" else (" WHERE id=?", (u["sid"],))
    people = rows("SELECT * FROM students" + where + " ORDER BY code", args)
    for s in people:
        s["features"] = json.loads(s["features"])
    filt = where.replace("id=", "sid=")
    hist = rows("SELECT * FROM history" + filt + " ORDER BY id DESC", args)
    for h in hist:
        h["features"] = json.loads(h["features"])
    subjects = rows("SELECT * FROM subjects" + filt + " ORDER BY sem,title", args)
    if people:
        for s, p in zip(people, lab.predict([r["features"] for r in people])):
            s.update(p)
    return people, hist, subjects


def save_student(d):
    code = clean(d["code"], 24).upper()
    args = (
        code,
        clean(d["name"]),
        number(d["sem"], 1, 12, True),
        json.dumps(validate(d["features"])),
        None if d.get("actual") in ("", None) else number(d["actual"]),
    )
    if d.get("id"):
        check(
            db()
            .execute(
                "UPDATE students SET code=?,name=?,sem=?,features=?,actual=? WHERE id=?",
                args + (int(d["id"]),),
            )
            .rowcount
        )
    else:
        db().execute("INSERT INTO students(code,name,sem,features,actual) VALUES(?,?,?,?,?)", args)


def register(d):
    """Atomically create a fresh profile. Never link by a supplied student ID."""
    check(not session.get("id"), "Sign out before creating a new account.")
    check(
        isinstance(d, dict)
        and all(isinstance(d.get(k), str) for k in ("display", "username", "password", "confirm")),
        "Complete the account fields.",
    )
    name = clean(d["display"])
    username = clean(d["username"], 32).lower()
    check(
        re.fullmatch(r"[a-z0-9][a-z0-9_.-]{2,31}", username),
        "Use 3–32 letters, digits, dots, underscores or hyphens. Start with a letter or digit.",
    )
    check(d["password"] == d["confirm"], "Passwords do not match.")
    check(d["password"].strip(), "Choose a non-blank password.")
    hashed = password(d["password"])
    code = clean(d["code"], 24).upper()
    check(
        re.fullmatch(r"[A-Z0-9][A-Z0-9_-]{1,23}", code),
        "Use 2–24 letters, digits, hyphens or underscores for enrollment.",
    )
    check(not code.startswith("DEMO-"), "DEMO- is reserved. Use a different enrollment ID.")
    check(isinstance(d.get("features"), list), "Enter your academic inputs.")
    values = validate(d["features"])
    sem = number(d["sem"], 1, 12, True)
    db().execute("BEGIN IMMEDIATE")
    check(
        not rows("SELECT 1 FROM users WHERE username=?", (username,)),
        "Username unavailable. Choose another one.",
    )
    check(
        not rows("SELECT 1 FROM students WHERE code=?", (code,)),
        "Enrollment already in use. Sign in or ask the administrator to link your existing profile.",
    )
    sid = (
        db()
        .execute(
            "INSERT INTO students(code,name,sem,features) VALUES(?,?,?,?)",
            (code, name, sem, json.dumps(values)),
        )
        .lastrowid
    )
    uid = (
        db()
        .execute(
            "INSERT INTO users(username,display,password,role,sid) VALUES(?,?,?,'Student',?)",
            (username, name, hashed, sid),
        )
        .lastrowid
    )
    db().execute("INSERT INTO self_profiles(uid,sid) VALUES(?,?)", (uid, sid))


def seed():
    with open(ROOT / "sample_class.csv", encoding="utf8") as f:
        for row in csv.DictReader(f):
            save_student(dict(row, features=[row[k] for k in FEATURES]))
    for s in rows("SELECT * FROM students WHERE code LIKE 'DEMO-%'"):
        x = json.loads(s["features"])
        for sem in range(1, s["sem"] + 1):
            for j, title in enumerate(["Python", "Networks", "Data mining", "AI"]):
                marks = max(0, min(100, x[2] + ((s["id"] * 7 + j * 11 + sem * 5) % 31) - 16))
                db().execute(
                    "INSERT INTO subjects(sid,sem,title,marks,credits,attended,total) VALUES(?,?,?,?,?,?,?)",
                    (s["id"], sem, title, marks, 4, round(x[0] * 0.4), 40),
                )
        score = lab.predict([x])[0]["score"]
        db().execute(
            "INSERT INTO history(sid,model,score,target,features) VALUES(?,?,?,?,?)",
            (s["id"], lab.best, score, 75, s["features"]),
        )


@app.after_request
def headers(resp):
    resp.headers["Cache-Control"] = "no-store"
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Content-Security-Policy"] = (
        "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'"
    )
    return resp


@app.get("/")
def index():
    return app.send_static_file("index.html")


@app.get("/status")
def status():
    return jsonify(
        phone=app.config['PHONE_URL'] if not remote() else '',
        pin=app.config['PHONE_PIN'] if not remote() and app.config['PHONE_URL'] else '',
        pairing=remote() and not session.get('paired'),
        setup=not remote() and not bool(rows("SELECT id FROM users WHERE role='Admin' LIMIT 1")),
        signed=bool(
            rows(
                "SELECT 1 FROM users WHERE id=? AND version=?",
                (session.get("id"), session.get("v")),
            )
        ),
        limits=lab.stats["limits"],
    )


@app.errorhandler(401)
@app.errorhandler(403)
@app.errorhandler(413)
def denied(e):
    return (
        jsonify(
            error={
                401: "Sign in again.",
                403: "Action unavailable for this account.",
                413: "File too large. Maximum 2 MB.",
            }[e.code]
        ),
        e.code,
    )


@app.post("/api/<action>")
def api(action):
    global lab
    if request.headers.get("X-GradeLab") != "local":
        abort(403)
    d = request.get_json(silent=True) or {}
    try:
        with db():
            if action == "register":
                register(d)
                action = "login"
            if action == "setup":
                db().execute("BEGIN IMMEDIATE")
                check(
                    not rows("SELECT id FROM users WHERE role='Admin' LIMIT 1"),
                    "Setup already complete.",
                )
                check(
                    secrets.compare_digest(str(d.get("owner", "")).strip(), OWNER_CODE),
                    "Enter the owner code printed in the server terminal.",
                )
                db().execute(
                    "INSERT INTO users(username,display,password,role) VALUES(?,?,?,'Admin')",
                    (clean(d["username"]).lower(), clean(d["display"]), password(d["password"])),
                )
                if d.get("sample"):
                    seed()
                action = "login"
            if action == "login":
                u = (
                    db()
                    .execute(
                        "SELECT * FROM users WHERE username=?", (clean(d["username"]).lower(),)
                    )
                    .fetchone()
                )
                check(
                    u and check_password_hash(u["password"], d["password"]),
                    "Incorrect username or password.",
                )
                if remote() and u['role']!='Student':abort(403)
                session.clear()
                if remote():session['paired']=True
                session.update(id=u["id"], v=u["version"])
                session.permanent = True
                return jsonify(ok=True)
            if action == "logout":
                session.clear()
                return jsonify(ok=True)
            u = user()
            if remote() and u["role"]!="Student":abort(403)
            admin = u["role"] == "Admin"
            own = bool(
                u["role"] == "Student"
                and rows("SELECT 1 FROM self_profiles WHERE uid=? AND sid=?", (u["id"], u["sid"]))
            )
            if action == "state":
                people, hist, sub = dataset(u)
                return jsonify(
                    own=own,
                    me={k: u[k] for k in ["username", "role", "display", "sid"]},
                    students=people,
                    history=hist,
                    subjects=sub,
                    stats=lab.stats,
                    real=real.stats,
                    users=rows("SELECT id,username,display,role,sid FROM users") if admin else [],
                )
            if action == "profile":
                check(
                    check_password_hash(u["password"], d["current"]),
                    "Current password is incorrect.",
                )
                new = password(d["new"]) if d["new"] else u["password"]
                db().execute(
                    "UPDATE users SET display=?,password=?,version=version+1 WHERE id=?",
                    (clean(d["display"]), new, u["id"]),
                )
                session["v"] = u["version"] + 1
            elif action == "predict":
                result = lab.scenario(d["features"], d.get("model"))
                if d.get("save"):
                    sid = int(d["sid"])
                    can_read(u, sid)
                    db().execute(
                        "INSERT INTO history(sid,model,score,target,features) VALUES(?,?,?,?,?)",
                        (
                            sid,
                            result["model"],
                            result["score"],
                            number(d["target"]),
                            json.dumps(validate(d["features"])),
                        ),
                    )
                return jsonify(result)
            elif action == "batch":
                check(0 < len(d["rows"]) <= 500)
                return jsonify(lab.predict(d["rows"]))
            elif action == "real":
                return jsonify(score=real.predict(d["features"]))
            elif action in ("pdf", "excel"):
                people, hist, sub = dataset(u)
                if d.get("sid"):
                    sid = int(d["sid"])
                    can_read(u, sid)
                    people = [s for s in people if s["id"] == sid]
                    hist = [h for h in hist if h["sid"] == sid]
                    sub = [r for r in sub if r["sid"] == sid]
                check(people, "Add a student first.")
                if action == "pdf":
                    return send_file(
                        report(people, hist, sub), download_name="GradeLab.pdf", as_attachment=True
                    )
                return send_file(
                    workbook(people, hist, sub), download_name="GradeLab.xlsx", as_attachment=True
                )
            elif action == "mydata":
                if not own:
                    abort(403)
                check(isinstance(d.get("features"), list), "Enter your academic inputs.")
                db().execute(
                    "UPDATE students SET sem=?,features=? WHERE id=?",
                    (number(d["sem"], 1, 12, True), json.dumps(validate(d["features"])), u["sid"]),
                )
            elif u["role"] == "Student" and not (own and action in ("subject", "removeSubject")):
                abort(403)
            elif action == "student":
                save_student(d)
            elif action == "subject":
                sid = int(d["sid"])
                can_read(u, sid)
                total = number(d["total"], 1, 5000, True)
                args = (
                    sid,
                    number(d["sem"], 1, 12, True),
                    clean(d["title"]),
                    number(d["marks"]),
                    number(d["credits"], 0.5, 20),
                    number(d["attended"], 0, total, True),
                    total,
                )
                db().execute(
                    """INSERT INTO subjects(sid,sem,title,marks,credits,attended,total) VALUES(?,?,?,?,?,?,?)
                    ON CONFLICT(sid,sem,title) DO UPDATE SET marks=excluded.marks,credits=excluded.credits,
                    attended=excluded.attended,total=excluded.total""",
                    args,
                )
            elif action == "removeSubject":
                if own:
                    if (
                        not db()
                        .execute(
                            "DELETE FROM subjects WHERE id=? AND sid=?", (int(d["id"]), u["sid"])
                        )
                        .rowcount
                    ):
                        abort(403)
                else:
                    db().execute("DELETE FROM subjects WHERE id=?", (int(d["id"]),))
            elif action == "import":
                items = read_rows(request.files["file"])
                for item in items:
                    save_student(item)
                return jsonify(count=len(items))
            elif not admin:
                abort(403)
            elif action == "delete":
                db().execute("DELETE FROM students WHERE id=?", (int(d["id"]),))
            elif action == "account":
                role = d["role"]
                check(role in ("Teacher", "Student"))
                sid = int(d["sid"]) if role == "Student" else None
                if sid:
                    can_read(u, sid)
                db().execute(
                    "INSERT INTO users(username,display,password,role,sid) VALUES(?,?,?,?,?)",
                    (
                        clean(d["username"]).lower(),
                        clean(d["display"]),
                        password(d["password"]),
                        role,
                        sid,
                    ),
                )
            elif action in ("reset", "revoke"):
                uid = int(d["id"])
                check(uid != u["id"], "Use Profile to update your password.")
                if action == "reset":
                    db().execute(
                        "UPDATE users SET password=?,version=version+1 WHERE id=?",
                        (password(d["password"]), uid),
                    )
                else:
                    db().execute("DELETE FROM users WHERE id=?", (uid,))
            elif action == "train":
                lab = Lab()
            elif action == "backup":
                return send_file(
                    io.BytesIO(db().serialize()),
                    download_name="GradeLab-backup.sqlite3",
                    as_attachment=True,
                )
            else:
                abort(404)
        return jsonify(ok=True)
    except sqlite3.IntegrityError:
        return jsonify(error="Duplicate enrollment or username. Check linked records."), 400
    except (ValueError, KeyError, TypeError, OverflowError, IndexError) as e:
        return jsonify(error=str(e)[:180] or "Check your input."), 400


if __name__ == "__main__":
    print("GradeLab AI | Training models. Please wait...", flush=True)
    init()
    if "--reset-admin" in sys.argv:
        from getpass import getpass

        with app.app_context(), db():
            check(
                rows("SELECT id FROM users WHERE role='Admin'"),
                "Start the app and create an admin first.",
            )
            db().execute(
                "UPDATE users SET password=?,version=version+1 WHERE role='Admin'",
                (password(getpass("New admin password: ")),),
            )
            print("Admin password changed.")
    else:
        from werkzeug.serving import make_server

        with app.app_context():
            if not rows("SELECT id FROM users WHERE role='Admin'"):
                print("Private owner code for optional admin setup:", OWNER_CODE, flush=True)
        server = make_server("127.0.0.1", 5000, app)
        if "--mobile" in sys.argv:start_phone(app)
        print("Open http://127.0.0.1:5000   |   Ctrl+C to stop", flush=True)
        if "--no-browser" not in sys.argv:
            webbrowser.open("http://127.0.0.1:5000")
        server.serve_forever()
