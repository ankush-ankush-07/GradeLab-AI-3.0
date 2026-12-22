"""Train exclusively from the packaged CSV. No student database rows enter training."""

import os

for key in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[key] = "1"
from pathlib import Path
import numpy as np
from sklearn.model_selection import train_test_split, KFold, cross_val_score
from sklearn.ensemble import RandomForestRegressor
from sklearn.tree import DecisionTreeRegressor
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import mean_absolute_error, r2_score, mean_squared_error, accuracy_score
from sklearn.inspection import permutation_importance

ROOT = Path(__file__).resolve().parent
FEATURES = "attendance study_hours previous assignments internal practical sleep screen backlog study_days mock participation".split()
LIMITS = [100, 8, 100, 100, 100, 100, 12, 16, 10, 7, 100, 100]
PASS = 40


def validate(values):
    if len(values) != len(FEATURES):
        raise ValueError("Expected 12 features.")
    out = []
    for label, x, upper in zip(FEATURES, values, LIMITS):
        n = float(x)
        if not 0 <= n <= upper or (label in ("study_days", "backlog") and not n.is_integer()):
            raise ValueError(f"Check {label}: allowed range 0 to {upper}.")
        out.append(n)
    return out


class Lab:
    def __init__(self):
        data = np.loadtxt(ROOT / "students.csv", delimiter=",", skiprows=1)
        X, T, y, z = train_test_split(data[:, :-1], data[:, -1], test_size=0.2, random_state=42)
        self.models = {
            "Linear regression": LinearRegression(),
            "Decision tree": DecisionTreeRegressor(
                max_depth=6, min_samples_leaf=8, random_state=42
            ),
            "Random forest": RandomForestRegressor(
                n_estimators=60, min_samples_leaf=3, random_state=42
            ),
        }
        try:
            from xgboost import XGBRegressor

            self.models["XGBoost"] = XGBRegressor(
                n_estimators=80, max_depth=3, learning_rate=0.09, n_jobs=1, random_state=42
            )
        except (ImportError, OSError):
            pass
        metrics = []
        folds = KFold(n_splits=5, shuffle=True, random_state=42)
        for name, model in self.models.items():
            cv = -cross_val_score(model, X, y, scoring="neg_mean_absolute_error", cv=folds).mean()
            preds = model.fit(X, y).predict(T).clip(0, 100)
            metrics.append(
                [
                    name,
                    float(cv),
                    float(mean_absolute_error(z, preds)),
                    float(mean_squared_error(z, preds) ** 0.5),
                    float(r2_score(z, preds)),
                ]
            )
        metrics.sort(key=lambda row: row[1])
        self.best = metrics[0][0]
        self.clf = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(
            X, y >= PASS
        )
        self.groups = make_pipeline(
            StandardScaler(), KMeans(n_clusters=3, n_init=10, random_state=42)
        ).fit(X)
        importance = permutation_importance(
            self.models[self.best],
            X,
            y,
            scoring="neg_mean_absolute_error",
            n_repeats=3,
            random_state=42,
        ).importances_mean
        self.lo, self.hi = X.min(axis=0), X.max(axis=0)
        self.stats = dict(
            metrics=metrics,
            best=self.best,
            importance=importance.tolist(),
            accuracy=float(accuracy_score(z >= PASS, self.clf.predict(T))),
            baseline=float(mean_absolute_error(z, np.full_like(z, y.mean()))),
            train=len(y),
            test=len(z),
            features=FEATURES,
            limits=LIMITS,
            threshold=PASS,
        )

    def predict(self, rows, model=None):
        model = model or self.best
        if model not in self.models:
            raise ValueError("Choose a listed model.")
        X = np.array([validate(row) for row in rows])
        scores = self.models[model].predict(X).clip(0, 100)
        probs = self.clf.predict_proba(X)[:, 1]
        groups = self.groups.predict(X)
        return [
            dict(
                score=round(float(s), 1),
                prob=round(float(p) * 100, 1),
                group="ABC"[int(g)],
                model=model,
                outside=[FEATURES[j] for j in np.where((row < self.lo) | (row > self.hi))[0]],
            )
            for s, p, g, row in zip(scores, probs, groups, X)
        ]

    def scenario(self, values, model=None):
        v = validate(values)
        results = self.predict([v] + [v[:1] + [h] + v[2:] for h in range(9)], model)
        return dict(
            **results[0],
            hours=[r["score"] for r in results[1:]],
            compare={
                name: round(float(m.predict([v])[0].clip(0, 100)), 1)
                for name, m in self.models.items()
            },
        )


class RealStudy:
    """Independent UCI Mathematics benchmark, with original 0-20 grade scale."""

    def __init__(self):
        data = np.loadtxt(ROOT / "uci_math.csv", delimiter=",", skiprows=1)
        X, T, y, z = train_test_split(data[:, :5], data[:, 5], test_size=0.2, random_state=42)
        self.model = RandomForestRegressor(
            n_estimators=120, min_samples_leaf=3, random_state=42
        ).fit(X, y)
        self.stats = {
            "rows": len(data),
            "test": len(z),
            "mae": round(float(mean_absolute_error(z, self.model.predict(T))), 2),
            "baseline": round(float(mean_absolute_error(z, T[:, 1])), 2),
        }

    def predict(self, x):
        if len(x) != 5 or not all(
            float(n).is_integer() and a <= float(n) <= b
            for n, a, b in zip(x, [0, 0, 1, 0, 0], [20, 20, 4, 3, 93])
        ):
            raise ValueError("Check grade and study ranges.")
        return round(float(self.model.predict([list(map(float, x))])[0]), 2)
