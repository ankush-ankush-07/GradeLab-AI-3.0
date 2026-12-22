from learning import FEATURES
import io, csv, zipfile, json
from datetime import datetime
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4

COLUMNS = ["code", "name", "sem"] + FEATURES + ["actual"]


def read_rows(upload):
    try:
        if upload.filename.lower().endswith(".xlsx"):
            f = io.BytesIO(upload.read())
            with zipfile.ZipFile(f) as z:
                if sum(i.file_size for i in z.infolist()) > 12000000:
                    raise ValueError()
            sheet = load_workbook(f, read_only=True, data_only=True).active
            data = sheet.values
        elif upload.filename.lower().endswith(".csv"):
            data = csv.reader(io.StringIO(upload.read().decode("utf-8-sig")))
        else:
            raise ValueError()
        if list(next(data)) != COLUMNS:
            raise ValueError()
        items = []
        for row in data:
            if (
                len(items) >= 500
                or len(row) != len(COLUMNS)
                or any(v in (None, "") for v in row[:-1])
            ):
                raise ValueError()
            items.append(
                dict(code=row[0], name=row[1], sem=row[2], features=row[3:-1], actual=row[-1])
            )
        if not items:
            raise ValueError()
        return items
    except Exception as exc:
        raise ValueError(
            "Use the sample CSV or XLSX layout with 1–500 complete rows. Actual marks can be blank."
        ) from exc


def workbook(people, hist, subjects):
    book = Workbook()
    book.remove(book.active)
    ids = {s["id"]: s["code"] for s in people}

    def sheet(name, head, lines):
        ws = book.create_sheet(name)
        ws.append(head)
        for row in lines:
            ws.append(row)
        for cell in ws[1]:
            cell.font = Font(color="FFFFFF", bold=True)
            cell.fill = PatternFill("solid", fgColor="37306F")
        for col in ws.columns:
            ws.column_dimensions[col[0].column_letter].width = 22
        ws.freeze_panes = "A2"
        ws.auto_filter.ref = ws.dimensions

    sheet(
        "Predictions",
        COLUMNS + ["estimate", "pass_probability_pct", "group", "model"],
        (
            [
                s["code"],
                s["name"],
                s["sem"],
                *s["features"],
                s["actual"],
                s["score"],
                s["prob"],
                s["group"],
                s["model"],
            ]
            for s in people
        ),
    )
    sheet(
        "History",
        ["code", "time_utc", "model", "estimate", "target"] + FEATURES,
        (
            [ids[h["sid"]], h["ts"], h["model"], h["score"], h["target"], *h["features"]]
            for h in hist
        ),
    )
    sheet(
        "Subjects",
        ["code", "semester", "subject", "marks", "credits", "attended", "total"],
        (
            [
                ids[s["sid"]],
                s["sem"],
                s["title"],
                s["marks"],
                s["credits"],
                s["attended"],
                s["total"],
            ]
            for s in subjects
        ),
    )
    f = io.BytesIO()
    book.save(f)
    f.seek(0)
    return f


def report(people, hist, subjects):
    f = io.BytesIO()
    c = Canvas(f, pagesize=A4)

    def text(x, y, s, size=10, b=False, col="#1D2844"):
        c.setFillColor(col)
        c.setFont("Helvetica-Bold" if b else "Helvetica", size)
        c.drawString(x, y, str(s))

    def page(title):
        text(
            36,
            790,
            "GRADELAB AI     /     " + datetime.now().strftime("%d %b %Y"),
            11,
            True,
            "#6248CF",
        )
        text(36, 750, title, 20, True)
        text(
            36,
            30,
            "Synthetic training data  |  Educational estimates only  |  Demo pass threshold 40/100",
            9,
        )
        text(530, 30, c.getPageNumber(), 9)

    def block(title, head, lines, xs):
        for i, row in enumerate(lines):
            if i % 25 == 0:
                if i:
                    c.showPage()
                page(title)
                for x, k in zip(xs, head):
                    text(x, 700, k, 10, True, "#6248CF")
            y = 675 - i % 25 * 24
            for x, value in zip(xs, row):
                text(x, y, value, 9)
        c.showPage()

    block(
        "Performance report",
        ["Enrollment", "Name", "Sem", "Estimate", "Actual", "Pass prob."],
        [
            [
                s["code"][:16],
                s["name"][:20],
                s["sem"],
                s["score"],
                s["actual"] if s["actual"] != None else "-",
                str(s["prob"]) + "%",
            ]
            for s in people
        ],
        [36, 145, 285, 335, 410, 480],
    )
    if len(people) == 1:
        s = people[0]
        block(
            "Student profile / " + s["code"],
            ["Input", "Value"],
            list(zip(FEATURES, s["features"]))
            + [
                ("Model", s["model"]),
                ("Cluster", s["group"]),
                ("Outside training range", ", ".join(s["outside"]) or "None"),
            ],
            [36, 202],
        )
        if subjects:
            block(
                "Subject record",
                ["Sem", "Subject", "Marks", "Credits", "Attendance"],
                [
                    [
                        r["sem"],
                        r["title"][:25],
                        r["marks"],
                        r["credits"],
                        str(r["attended"]) + "/" + str(r["total"]),
                    ]
                    for r in subjects
                ],
                [36, 100, 290, 370, 450],
            )
        if hist:
            block(
                "Saved predictions",
                ["Time (UTC)", "Model", "Estimate", "Goal"],
                [[r["ts"], r["model"], r["score"], r["target"]] for r in hist],
                [36, 205, 390, 480],
            )
    c.save()
    f.seek(0)
    return f
