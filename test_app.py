"""Run with python -m unittest -v. All tests use a temporary database."""

import io, tempfile, unittest
from openpyxl import load_workbook
import app as project


class GradeLabTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        project.app.config.update(TESTING=True, DATABASE=cls.tmp.name + "/test.sqlite")
        project.init()
        cls.admin = project.app.test_client()
        cls.post(
            cls.admin,
            "setup",
            owner=project.OWNER_CODE,
            username="owner",
            display="Demo",
            password="local-testing",
            sample=True,
        )
        for role in ["Teacher", "Student"]:
            cls.post(
                cls.admin,
                "account",
                role=role,
                username=role,
                display=role,
                password="local-testing",
                sid=1,
            )

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    @staticmethod
    def post(client, path, status=200, **data):
        res = client.post("/api/" + path, json=data, headers={"X-GradeLab": "local"})
        assert res.status_code == status, (path, res.status_code, res.get_data()[:120])
        return res

    def login(self, role):
        c = project.app.test_client()
        self.post(c, "login", username=role, password="local-testing")
        return c

    def test_roles(self):
        c = project.app.test_client()
        self.post(c, "state", 401)
        s = self.login("Student")
        self.assertEqual(len(self.post(s, "state").json["students"]), 1)
        self.post(s, "pdf", 403, sid=2)
        self.post(s, "student", 403)
        self.post(s, "backup", 403)
        teacher = self.login("Teacher")
        self.post(teacher, "delete", 403, id=1)
        self.post(teacher, "train", 403)
        self.post(teacher, "account", 403)
        self.post(s, "logout")
        self.post(s, "state", 401)

    def test_models(self):
        p = self.post(self.admin, "state").json
        v = p["students"][0]["features"]
        for row in p["stats"]["metrics"]:
            r = self.post(self.admin, "predict", model=row[0], features=v).json
            self.assertTrue(0 <= r["score"] <= 100)
            self.assertEqual(len(r["hours"]), 9)
        self.post(self.admin, "predict", 400, features=[-1] + v[1:])
        self.post(self.admin, "predict", features=v, save=True, target=75, sid=1)
        self.post(self.admin, "real", features=[12, 14, 2, 0, 4])
        self.post(self.admin, "real", 400, features=[100, 14, 2, 0, 4])

    def test_exports(self):
        self.assertTrue(self.post(self.admin, "pdf", sid=1).data.startswith(b"%PDF"))
        f = self.post(self.admin, "excel").data
        self.assertEqual(len(load_workbook(io.BytesIO(f)).sheetnames), 3)
        self.assertTrue(self.post(self.admin, "backup").data.startswith(b"SQLite format"))

    def test_import(self):
        from exports import COLUMNS
        from openpyxl import Workbook

        w = Workbook()
        w.active.append(COLUMNS)
        w.active.append(["XX90", "Example", 1] + [1] * 12 + [None])
        out = io.BytesIO()
        w.save(out)
        out.seek(0)
        res = self.admin.post(
            "/api/import", data={"file": (out, "demo.xlsx")}, headers={"X-GradeLab": "local"}
        )
        self.assertEqual(res.json.get("count"), 1)

    def test_edit(self):
        teacher = self.login("Teacher")
        d = dict(name="Demo", code="BC300", sem=4, features=[1] * 12)
        self.post(teacher, "student", **d)
        record = next(
            s for s in self.post(teacher, "state").json["students"] if s["code"] == d["code"]
        )
        self.post(teacher, "student", **d, id=record["id"], actual=76)
        self.post(
            teacher,
            "subject",
            sid=record["id"],
            sem=4,
            title="AI",
            marks=85,
            credits=4,
            total=12,
            attended=9,
        )
        self.post(self.admin, "delete", id=record["id"])

    def test_registration(self):
        c = project.app.test_client()
        data = dict(
            display="Test learner",
            username="test.learner",
            password="local-testing",
            confirm="local-testing",
            code="BCA-12",
            sem=5,
            features=[2] * 12,
        )
        self.post(c, "register", 400, **dict(data, confirm="different"))
        self.post(c, "register", 400, **dict(data, code="DEMO-01"))
        self.post(c, "register", 400, **dict(data, sem=13))
        self.post(c, "register", **data)
        state = self.post(c, "state").json
        self.assertEqual(state["me"]["role"], "Student")
        self.assertTrue(state["own"])
        self.assertEqual(len(state["students"]), 1)
        self.post(c, "mydata", sem=6, features=[3] * 12)
        me = self.post(c, "state").json["students"][0]
        self.assertEqual(me["sem"], 6)
        self.post(
            c,
            "subject",
            sid=me["id"],
            title="Networks",
            marks=72,
            credits=4,
            total=30,
            attended=22,
            sem=6,
        )
        self.assertEqual(len(self.post(c, "state").json["subjects"]), 1)
        self.post(c, "logout")
        self.post(c, "login", username="TEST.LEARNER", password="local-testing")
        self.assertEqual(self.post(c, "state").json["students"][0]["features"][0], 3)

    def test_duplicate_enrollment(self):
        a = project.app.test_client()
        b = project.app.test_client()
        d = dict(
            display="Practice",
            username="student_11",
            password="local-testing",
            confirm="local-testing",
            code="GL-777",
            sem=2,
            features=[1] * 12,
        )
        self.post(a, "register", **d)
        self.post(b, "register", 400, **dict(d, username="other.student", code="gl-777"))
        self.post(b, "register", 400, **dict(d, code="GL-888"))
        self.post(b, "register", **dict(d, username="other.student", code="GL-888"))
        first = self.post(a, "state").json
        self.assertEqual([r["code"] for r in first["students"]], ["GL-777"])
        second = self.post(b, "state").json
        self.assertEqual([r["code"] for r in second["students"]], ["GL-888"])

    def test_phone_demo(self):
        cfg = project.app.config
        old=cfg["PHONE_URL"]
        cfg["PHONE_URL"]="http://192.168.1.20:5001/"
        self.addCleanup(cfg.update,PHONE_URL=old)
        c=project.app.test_client()
        self.assertEqual(c.get('/qr.png').mimetype,'image/png')
        c.environ_base['REMOTE_ADDR']='192.168.1.30'
        status=c.get('/status').json
        self.assertTrue(status['pairing'])
        self.assertFalse(status['setup'])
        self.assertFalse(status['pin'])
        self.post(c,'state',403)
        headers={'X-GradeLab':'local'}
        self.assertEqual(c.post('/pair',json={'pin':cfg['PHONE_PIN']},headers=headers).status_code,200)
        self.post(c,'login',username='student',password='local-testing')
        data=self.post(c,'state').json
        self.assertEqual(data['me']['role'],'Student')
        self.assertEqual(len(data['students']),1)
