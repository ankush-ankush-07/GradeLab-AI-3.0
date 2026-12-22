"""Reproduce the synthetic teaching dataset. Run manually, never on startup."""

import csv
import numpy as np
from learning import FEATURES

r = np.random.default_rng(42)
a, h, p, w, i, lab, sleep, screen, backlog, regular, mock, participation = [
    r.integers(low, high + 1, 1500)
    for low, high in [
        (30, 100),
        (0, 8),
        (15, 100),
        (15, 100),
        (10, 100),
        (20, 100),
        (4, 10),
        (0, 10),
        (0, 4),
        (0, 7),
        (10, 100),
        (20, 100),
    ]
]
score = (
    0.14 * a
    + 1.8 * h
    + 0.18 * p
    + 0.11 * w
    + 0.14 * i
    + 0.09 * lab
    - 0.65 * (sleep - 8) ** 2
    - 0.6 * screen
    - 1.8 * backlog
    + 1.25 * regular
    + 0.14 * mock
    + 0.06 * participation
    + r.normal(0, 5, len(a))
)
with open("students.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(FEATURES + ["final_marks"])
    writer.writerows(
        zip(
            a,
            h,
            p,
            w,
            i,
            lab,
            sleep,
            screen,
            backlog,
            regular,
            mock,
            participation,
            np.clip(score.round(), 0, 100).astype(int),
        )
    )
