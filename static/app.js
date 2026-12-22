"use strict";
const $ = (id) => document.getElementById(id),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const icons = {
  logo: "M2 8l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 8v8",
  Dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  Students:
    "M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M2 21v-2a7 5 0 0 1 14 0v2M17 4q6 4 0 7M18 15q4 1 4 6",
  Prediction: "M2 13h5l3-9 4 16 3-10 2 3h3",
  Analytics: "M4 20V9m6 11V4m6 16v-8m5 8H2",
  Subjects: "M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  Planner:
    "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 12L22 2",
  Reports: "M5 2h10l5 5v15H5z M9 12h7m-7 5h7M14 2v6h6",
  Models: "M12 2L2 7l10 5 10-5z M2 12l10 5 10-5M2 17l10 5 10-5",
  History: "M4 7a9 9 0 1 1-1 10M3 3v5h5m4 0v5l4 2",
  Calculators: "M5 2h14v20H5zM8 6h8M9 11h1m4 0h1m-6 4h1m4 0h1M9 18h1m4 0h1",
  Settings: "M4 3v18M12 3v18M20 3v18M1 9h6M9 15h6M17 7h6",
  Risk: "M12 3L2 21h20zM12 10v4m0 3v.4",
  Assistant: "M3 4h18v13H9l-6 4zM7 9h10m-10 4h6",
  menu: "M3 6h18M3 12h18M3 18h18",
  moon: "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12",
  logout: "M10 3H3v18h7M8 12h14m-5-5 5 5-5 5",
  plus: "M5 12h14M12 5v14",
  Research: "M8 2h8M10 2v8L3 21h18L14 10V2M7 15h10",
};
const icon = (k) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const brand = `<div class="brand"><b>${icon("logo")}</b><span>GradeLab <em>AI</em></span></div>`;
const fields = [
  "Attendance %",
  "Study hours / day",
  "Previous exam",
  "Assignment marks",
  "Internal marks",
  "Practical marks",
  "Sleep hours / day",
  "Screen hours / day",
  "Backlogs",
  "Study days / week",
  "Mock test",
  "Participation %",
];
const base = [82, 3, 72, 85, 70, 85, 7, 3, 0, 5, 72, 80];
let S,
  view = "Dashboard",
  sid = 0,
  plots = [],
  timer,
  requestID = 0,
  modelChoice = "",
  target = 75,
  working = null;
const admin = () => S.me.role === "Admin",
  staff = () => S.me.role !== "Student";
const student = (id = sid) => S.students.find((s) => s.id == id);
const average = (a) =>
  a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : "—";
const button = (label, action, cls = "") =>
  `<button type="button" class="${cls}" data-act="${action}">${label}</button>`;
const badge = (text, cls = "") => `<span class="tag ${cls}">${text}</span>`;
const input = (text, name, value = "", type = "text", attrs = "required") =>
  `<label>${text}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const num = (label, key, v, max = 100, min = 0, step = "any") =>
  input(
    label,
    key,
    v,
    "number",
    `min="${min}" max="${max}" step="${step}" required`,
  );
const opts = (items, v) =>
  items
    .map(
      ([id, t]) =>
        `<option value="${esc(id)}" ${id == v ? "selected" : ""}>${esc(t)}</option>`,
    )
    .join("");
const picker = () =>
  S.students.length
    ? `<select aria-label="Select student" id="person">${opts(
        S.students.map((s) => [s.id, s.code + " · " + s.name]),
        sid,
      )}</select>`
    : "";
const table = (head, items) =>
  `<div class="scroll"><table><thead><tr>${head.map((x) => "<th>" + x + "</th>").join("")}</tr></thead><tbody>${items.map((r) => "<tr>" + r.map((x) => "<td>" + x + "</td>").join("") + "</tr>").join("")}</tbody></table>${items.length ? "" : "<p>No matching records yet.</p>"}</div>`;
function notice(t) {
  clearTimeout(timer);
  $("toast").textContent = t;
  $("toast").hidden = false;
  timer = setTimeout(() => ($("toast").hidden = true), 5500);
}
async function api(name, data = {}) {
  const res = await fetch("/api/" + name, {
    method: "POST",
    headers: {
      "X-GradeLab": "local",
      ...(data instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
    },
    body: data instanceof FormData ? data : JSON.stringify(data),
  });
  if (res.status === 401) {
    location.reload();
    throw Error("Session expired");
  }
  if (!res.ok)
    throw Error(
      (await res.json().catch(() => ({}))).error ||
        "Check your input and try again.",
    );
  if (["pdf", "excel", "backup"].includes(name)) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await res.blob());
    a.download =
      "GradeLab-" +
      Date.now() +
      "." +
      { pdf: "pdf", excel: "xlsx", backup: "sqlite3" }[name];
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return;
  }
  return res.json();
}
let access;
function auth(first, mode = "login") {
  const setup = mode === "setup",
    join = mode === "register";
  const studentButton = button("Create student account", "register", "wide");
  const passwordBox = (name, title) =>
    input(
      title,
      name,
      "",
      "password",
      'minlength="8" maxlength="128" required autocomplete="new-password"',
    );
  const nameBox = input(
    "Full name",
    "display",
    "",
    "text",
    'maxlength="50" autocomplete="name" required',
  );
  const username = input(
    "Username",
    "username",
    "",
    "text",
    'maxlength="50" autocomplete="username" required',
  );
  $("root").innerHTML =
    `<div class="auth ${join ? "signup" : ""}"><div><div class="intro">${brand}
 <h1>${join ? "Your study plan starts here." : "See your progress, term by term."}</h1>
 <p>${join ? "Create your own profile, estimate marks and save different study plans." : "Track subjects, explore predictions and plan your next week."}</p>
 ${join ? '<div class="steps"><b id="step1">1 &nbsp; Account details</b><b id="step2">2 &nbsp; Academic profile</b></div>' : ""}</div>
 <form id="login" class="card">
 ${
   join
     ? `<div id="identity"><div class="row"><h2>Student registration</h2>${badge("1 of 2")}</div>
 <small>Use a new enrollment ID. Already in the class list? Ask your administrator to link a login.</small>
 ${nameBox}<div class="fields">${input("Enrollment ID", "code", "", "text", 'required maxlength="24" minlength="2" placeholder="e.g. BCA105"')}<label>Semester<select name="sem" required><option value="">Choose</option>${Array.from({ length: 12 }, (_, i) => "<option>" + (i + 1) + "</option>").join("")}</select></label></div>
 ${username}<small>3–32 characters. Letters, numbers, dots, hyphens and underscores.</small>
 ${passwordBox("password", "Password · at least 8 characters")}${passwordBox("confirm", "Confirm password")}
 <label><input type="checkbox" id="showPass"> Show passwords</label>
 <button type="button" id="next" class="primary space">Continue to academic profile →</button>
 ${button("Already registered? Sign in", "signin", "link")}</div>
 <div id="academic" hidden><div class="row"><h2>Academic profile</h2>${badge("2 of 2")}</div>
 <small>Use marks out of 100. These values are self-reported and editable. The local admin and teachers can view your profile.</small>
 <div class="fields inputs21">${fields.map((l, i) => field3(i, "")).join("")}</div>
 <div class="actions space">${button("Back", "backStep")}${button("Fill demo values", "demoValues")}</div>
 <button class="primary space" id="finish">Create account &amp; sign in</button></div>`
     : `<h2>${setup ? "Set up workspace owner" : "Welcome back"}</h2><small>${setup ? "Only the computer owner needs this step." : "Sign in to your local workspace."}</small>
 ${setup ? input("Owner code from server terminal", "owner") + nameBox : ""}${username}${input("Password", "password", "", "password", 'required minlength="8" maxlength="128"')}
 ${setup ? '<label><input name="sample" type="checkbox" checked> Load 16 fictional profiles</label>' : button("Forgot password?", "forgot", "link")}
 <button class="primary space">${setup ? "Set up GradeLab" : "Sign in"}</button>
 ${setup ? button("Back to sign in", "signin", "link") : '<div class="separator">New student?</div>' + studentButton + (first ? button("Computer owner setup", "ownerSetup", "link") : "")}`
 }
 <p id="help" role="alert"></p></form></div></div>`;
  const f = $("login");
  f.dataset.mode = mode;
  if (access.phone && !join && !setup)
    f.insertAdjacentHTML("beforeend", phoneBox());
  f.insertAdjacentHTML(
    "afterbegin",
    '<div class="language3">' + langBtn() + "</div>",
  );
  translateAuth();
  if (join) {
    function step(second) {
      $("identity").hidden = second;
      $("academic").hidden = !second;
      $("step1").classList.toggle("inactive", second);
      $("step2").classList.toggle("inactive", !second);
      $("help").textContent = "";
      $("academic")
        .querySelectorAll("input")
        .forEach((i) => (i.disabled = !second));
      window.scrollTo(0, 0);
    }
    step(false);
    $("showPass").onchange = (e) => {
      for (const k of ["password", "confirm"])
        f.elements[k].type = e.target.checked ? "text" : "password";
    };
    $("next").onclick = () => {
      if (!f.reportValidity()) return;
      const d = Object.fromEntries(new FormData(f));
      if (!/^[a-z0-9][a-z0-9_.-]{2,31}$/i.test(d.username.trim()))
        return ($("help").textContent = tr(
          "Choose a valid username starting with a letter or number.",
          "यूज़रनेम अंग्रेज़ी अक्षर या अंक से शुरू करें।",
        ));
      if (!/^[a-z0-9][a-z0-9_-]{1,23}$/i.test(d.code.trim()))
        return ($("help").textContent = tr(
          "Use 2–24 letters, digits, hyphens or underscores for enrollment.",
          "एनरोलमेंट में 2–24 अंग्रेज़ी अक्षर, अंक, हाइफ़न या अंडरस्कोर डालें।",
        ));
      if (d.password !== d.confirm)
        return ($("help").textContent = tr(
          "Passwords do not match.",
          "दोनों पासवर्ड अलग हैं।",
        ));
      step(true);
    };
    f.querySelector("[data-act=backStep]").onclick = () => step(false);
    f.querySelector("[data-act=demoValues]").onclick = () => {
      if (
        fields.some((_, i) => f.elements["f" + i].value !== "") &&
        !confirm("Replace your inputs with example values?")
      )
        return;
      base.forEach((v, i) => (f.elements["f" + i].value = v));
      $("help").textContent = tr(
        "Example values loaded. You can edit them before saving.",
        "उदाहरण भर दिए हैं। सेव करने से पहले बदल सकते हैं।",
      );
    };
  }
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (join && $("academic").hidden) {
      $("next").click();
      return;
    }
    const d = Object.fromEntries(new FormData(f));
    if (join) d.features = featureValues(d);
    const submit = f.querySelector("button:not([type=button])");
    submit.disabled = true;
    try {
      await api(mode, d);
      await load();
      if (join)
        notice(
          tr(
            "Student account created. You are signed in.",
            "आपका खाता बन गया है।",
          ),
        );
    } catch (err) {
      if (join && /username|enrollment|password|name or ID/i.test(err.message))
        f.querySelector("[data-act=backStep]").click();
      $("help").textContent = hindi ? friendlyHindi(err.message) : err.message;
    } finally {
      submit.disabled = false;
    }
  };
}
async function load() {
  S = await api("state");
  if (!student()) sid = S.students[0]?.id || 0;
  render();
}
const pages = {
  Dashboard: "Dashboard",
  Students: "Students",
  Prediction: "ML prediction",
  Analytics: "Analytics",
  Risk: "Early warnings",
  Subjects: "Subjects",
  Planner: "Study planner",
  Assistant: "Study assistant",
  Calculators: "Calculators",
  Research: "UCI research",
  Models: "ML models",
  History: "History",
  Reports: "Reports",
  Settings: "Settings",
};
function render() {
  $("toast").hidden = true;
  if ($("page")) $("page").oninput = null;
  plots.forEach((c) => c.destroy());
  plots = [];
  requestID++;
  if (!staff()) return personal();
  document.documentElement.lang = "en";
  pages.Students = "Students";
  const menu = Object.entries(pages)
    .map(
      ([k, t]) =>
        (({
          Dashboard: "<small>WORKSPACE</small>",
          Subjects: "<small>ACADEMICS</small>",
          Research: "<small>RESEARCH & DATA</small>",
        })[k] || "") +
        `<button data-act="go:${k}" title="${t}" class="${view === k ? "on" : ""}">${icon(k)}<span>${t}</span></button>`,
    )
    .join("");
  $("root").innerHTML =
    `<aside>${brand}<nav>${menu}</nav>${button(icon("logout") + "<span>Sign out</span>", "logout", "exit")}</aside><main>
 <header><div class="person">${button(icon("menu"), "menu")} <span class="hideMobile">GradeLab &nbsp; / &nbsp; ${pages[view]}</span></div><div class="person">${access.phone ? button("Phone QR", "phoneQR") : ""}${button(icon("moon"), "theme")}<div class="avatar">${esc(S.me.display[0].toUpperCase())}</div><div>${esc(S.me.display)}<br><small>${S.me.role}</small></div></div></header>
 <article id="page"></article><footer>GradeLab AI 3.0 &nbsp; · &nbsp; Local SQLite workspace &nbsp; · &nbsp; ${view === "Research" ? "UCI Mathematics" : "Synthetic training data · Educational use only"}</footer></main>`;
  document.querySelector("[data-act=theme]").ariaLabel = "Toggle theme";
  document.querySelector("[data-act=menu]").ariaLabel = "Toggle sidebar";
  const nav = document.querySelector("nav"),
    active = nav.querySelector(".on");
  if (active.offsetTop > nav.clientHeight)
    nav.scrollTop = active.offsetTop - 180;
  ({
    Dashboard: dashboard,
    Students: students,
    Prediction: prediction,
    Analytics: analytics,
    Risk: risk,
    Subjects: subjects,
    Planner: planner,
    Assistant: assistant,
    Calculators: calculators,
    Research: research,
    Models: models,
    History: historyPage,
    Reports: reports,
    Settings: settings,
  })[view]();
}
function page(title, desc, actions, content) {
  $("page").innerHTML =
    `<div class="row"><div><h1>${title}</h1><p>${desc}</p></div><div class="actions">${actions}</div></div><div class="space">${content}</div>`;
  if ($("person"))
    $("person").onchange = (e) => {
      sid = +e.target.value;
      working = null;
      render();
    };
}
function plot(id, type, labels, datasets, opt = {}) {
  const color = getComputedStyle(document.body).getPropertyValue("--soft");
  Chart.defaults.color = color;
  Chart.defaults.borderColor = "#8895b421";
  plots.push(
    new Chart($(id), {
      type,
      data: { labels, datasets },
      options: {
        animation: false,
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: datasets.length > 1 || type === "doughnut",
            position: "bottom",
            labels: { usePointStyle: true, boxHeight: 8, padding: 18 },
          },
        },
        ...opt,
      },
    }),
  );
}
const graph = (title, id, subtitle = "") =>
  `<div class="card"><h2>${title}</h2><p>${subtitle}</p><div class="plot"><canvas id="${id}"></canvas></div></div>`;
const bar = (label, data, color = "#7759e8") => ({
  label,
  data,
  backgroundColor: color,
  borderColor: color,
  borderRadius: 6,
  maxBarThickness: 36,
  tension: 0.3,
  spanGaps: true,
});
const flag = (s) =>
  s.score < 40
    ? "Below 40"
    : s.score < 55 || s.features[0] < 65
      ? "Review"
      : "On track";
const status = (s) => badge(flag(s), flag(s) === "On track" ? "good" : "warn");
function roster(list, edit = false) {
  return table(
    [
      "Student",
      "Enrollment",
      "Sem",
      "Attendance",
      "Estimate",
      "Actual",
      "Status",
      "Actions",
    ],
    list.map((s) => [
      esc(s.name),
      esc(s.code),
      s.sem,
      s.features[0] + "%",
      s.score,
      s.actual ?? "—",
      status(s),
      button("Explore", "pick:" + s.id) +
        (edit && staff() ? " " + button("Edit", "edit:" + s.id) : "") +
        (edit && admin()
          ? " " + button("Delete", "delete:" + s.id, "danger")
          : ""),
    ]),
  );
}
function dashboard() {
  if (!admin()) return teacher3();
  const a = S.students,
    n = a.length,
    pass = a.filter((s) => s.score >= 40).length,
    review = a.filter((s) => flag(s) !== "On track").length;
  const cards = [
    ["Students", "Students", n, "Enrolled profiles"],
    [
      "Prediction",
      "Mean estimate",
      average(a.map((s) => s.score)),
      "Out of 100 marks",
    ],
    [
      "Analytics",
      "Estimated pass",
      n ? ((100 * pass) / n).toFixed(1) + "%" : "—",
      n - pass + " below 40 marks",
    ],
    ["Risk", "Needs review", review, "Marks or attendance"],
  ];
  page(
    "Admin overview",
    "Current profiles · " + S.stats.best + " estimates",
    button("Manage accounts", "go:Settings", "primary") +
      (staff() ? button(icon("plus") + " Add student", "edit:0") : ""),
    `<div class="grid four">${cards.map(([i, l, v, t]) => `<div class="card"><div class="row"><b>${l}</b><span class="symbol ${i === "Risk" ? "warn" : i === "Analytics" ? "good" : ""}">${icon(i)}</span></div><div class="stat">${v}</div><small>${t}</small></div>`).join("")}</div>
 ${n ? '<div class="grid split space">' + graph("Estimated vs. actual marks", "compare", "First 8 profiles by enrollment") + graph("Performance bands", "bands", "Based on estimated marks") + "</div>" : '<div class="note">Add a student or import a class in Students to begin.</div>'}
 <div class="card space"><div class="row"><h2>Student overview</h2>${button("View all", "go:Students", "tiny")}</div>${roster(a.slice(0, 5))}</div><div class="card space"><h2>Recent predictions</h2>${historyTable(S.history.slice(0, 5))}</div>`,
  );
  if (n) {
    const list = a.slice(0, 8);
    plot(
      "compare",
      "bar",
      list.map((s) => s.name),
      [
        bar(
          "Estimated",
          list.map((s) => s.score),
        ),
        bar(
          "Actual",
          list.map((s) => s.actual),
          "#37b9a4",
        ),
      ],
      { scales: { y: { min: 0, max: 100 } } },
    );
    plot(
      "bands",
      "doughnut",
      ["75+", "55–74.9", "40–54.9", "Below 40"],
      [
        {
          data: [75, 55, 40, 0].map(
            (v, i) =>
              a.filter((s) => s.score >= v && s.score < [101, 75, 55, 40][i])
                .length,
          ),
          backgroundColor: ["#7153df", "#29b6a0", "#f8b456", "#ed7380"],
          borderWidth: 2,
        },
      ],
      { cutout: "68%" },
    );
  }
}
function students() {
  if (!staff()) {
    const s = student();
    return page(
      "My academic profile",
      esc(s.name) + " · " + esc(s.code) + " · Semester " + s.sem,
      S.own ? button("Edit academic details", "mydata", "primary") : "",
      '<div class="card">' +
        table(
          ["Input", "Value"],
          fields.map((l, i) => [l, s.features[i]]),
        ) +
        "</div>",
    );
  }
  page(
    "Students",
    "Manage profiles and run predictions for the full class.",
    staff() ? button(icon("plus") + " Add student", "edit:0", "primary") : "",
    `
 <div class="card"><div class="actions"><input id="search" placeholder="Search name or enrollment"><select id="semester"><option value="">All semesters</option>${opts([...new Set(S.students.map((s) => s.sem))].sort((a, b) => a - b).map((n) => [n, "Semester " + n]))}</select>${button("Export Excel", "excel")}</div><div id="list" class="space"></div></div>
 ${staff() ? '<div class="card space"><h2>Bulk import &amp; prediction</h2><p>Keep the sample headers. Use unique enrollment IDs. Up to 500 new profiles per file. Actual marks are optional.</p><form id="import" class="actions space"><a class="btn" href="/static/import.csv" download>Sample CSV</a><input name="file" type="file" accept=".csv,.xlsx" required><button class="primary">Import &amp; predict</button></form></div>' : ""}`,
  );
  function filter() {
    $("list").innerHTML = roster(
      S.students.filter(
        (s) =>
          (!$("semester").value || s.sem == $("semester").value) &&
          (s.name + " " + s.code)
            .toLowerCase()
            .includes($("search").value.toLowerCase()),
      ),
      true,
    );
  }
  $("search").oninput = $("semester").onchange = filter;
  filter();
}
function featureInputs(v) {
  return fields
    .map((l, i) =>
      num(
        l,
        "f" + i,
        v[i],
        S.stats.limits[i],
        0,
        [8, 9].includes(i) ? 1 : "any",
      ),
    )
    .join("");
}
function featureValues(d) {
  return fields.map((_, i) => +d["f" + i]);
}
function edit(id) {
  const s = student(id) || { code: "", name: "", sem: 5, features: base };
  $("modal").innerHTML =
    `<form id="student"><div class="row"><h2>${id ? "Edit" : "Add"} student</h2>${button("Close", "close")}</div><input type="hidden" name="id" value="${id || ""}"><div class="fields space">${input("Enrollment", "code", s.code)}${input("Student name", "name", s.name)}${num("Semester", "sem", s.sem, 12, 1, 1)}${input("Actual final marks (optional)", "actual", s.actual ?? "", "number", "min=0 max=100 step=any")}${featureInputs(s.features)}</div><p id="formError" class="danger"></p><button class="primary space">Save student</button></form>`;
  $("modal").showModal();
}
function prediction() {
  const v = working || student()?.features || base;
  page(
    "ML prediction",
    "Explore a scenario without changing the saved profile.",
    picker() + button("Reset", "reset"),
    `<div class="grid"><form class="card" id="predict"><h2>Student inputs</h2><div class="fields">${featureInputs(v)}
 ${num("Target marks", "target", target)}<label>Model<select name="model">${opts(
   S.stats.metrics.map((r) => [r[0], r[0]]),
   modelChoice || S.stats.best,
 )}</select></label></div>
 <div class="actions space"><button class="primary">Update estimate</button>${student() ? button("Save to history", "save") : ""}</div></form>
 <div id="output"><div class="card">Calculating…</div></div></div>`,
  );
  let delay;
  $("predict").oninput = () => {
    clearTimeout(delay);
    requestID++;
    delay = setTimeout(() => {
      if ($("predict")?.checkValidity())
        calculate().catch((e) => notice(e.message));
    }, 320);
  };
  calculate().catch((e) => notice(e.message));
}
async function calculate(save = false) {
  const form = $("predict");
  if (!form.reportValidity()) return;
  const d = Object.fromEntries(new FormData(form)),
    id = ++requestID;
  working = featureValues(d);
  modelChoice = d.model;
  target = +d.target;
  const r = await api("predict", {
    sid,
    model: modelChoice,
    target,
    features: working,
    save,
  });
  if (save) {
    S = await api("state");
    notice("Prediction saved to history.");
  }
  if (id !== requestID) return;
  const first = r.hours.findIndex((x) => x >= target);
  plots.forEach((c) => c.destroy());
  plots = [];
  $("output").innerHTML =
    `<div class="hero"><small>ESTIMATED FINAL MARKS · ${esc(r.model)}</small><div class="stat">${r.score} <small>/ 100</small></div>
 <div class="row"><b>${r.score >= target ? "Target reached" : (target - r.score).toFixed(1) + " marks to target"}</b>${badge("Group " + r.group)}</div>
 <p>Logistic pass probability: ${r.prob}% · threshold 40</p></div>
 <div class="card space"><h2>Study hours vs. predicted marks</h2><div class="plot" style="height:160px"><canvas id="hours"></canvas></div>
 <div class="note">${first < 0 ? "No whole-hour scenario reaches this goal." : "First tested schedule reaching " + target + ": " + first + " h/day at " + r.hours[first] + " marks."} Other inputs stay fixed.</div>
 ${r.outside.length ? '<p class="danger">Outside training range: ' + esc(r.outside.join(", ")) + "</p>" : ""}
 <div class="space">${table(["Model", "Estimate"], Object.entries(r.compare))}</div><p>Groups A–C indicate similar profiles, not grades. The scenario does not establish cause and effect.</p></div>`;
  plot(
    "hours",
    "line",
    r.hours.map((_, i) => i + "h"),
    [
      bar("Estimate", r.hours),
      {
        label: "Goal",
        data: r.hours.map(() => target),
        borderColor: "#e89a38",
        borderDash: [5, 4],
        pointRadius: 0,
      },
    ],
    { plugins: { legend: { display: false } } },
  );
}
const terms = () => S.subjects.filter((r) => r.sid == sid);
const semesters = (a) =>
  [...new Set(a.map((r) => r.sem))].sort((a, b) => a - b);
function analytics() {
  const a = terms(),
    ss = semesters(a),
    students = S.students.slice(0, 20);
  const monthly = {};
  for (const r of S.history.filter((h) => h.sid == sid))
    (monthly[r.ts.slice(0, 7)] ??= []).push(r.score);
  const months = Object.keys(monthly).sort();
  page(
    "Academic analytics",
    "Term and monthly trends follow the selected profile.",
    picker(),
    `<div class="grid">${graph("Semester average", "term", "Recorded subject marks")}${graph("Monthly progress", "monthly", "Mean of saved predictions · UTC")}</div>
 <div class="card space"><h2>Subject heatmap</h2><p>Orange below 50 · purple 50–74 · green 75 and above</p>
 ${table(
   ["Subject", ...ss.map((s) => "Sem " + s)],
   [...new Set(a.map((r) => r.title))].map((t) => [
     esc(t),
     ...ss.map((sem) => {
       const r = a.find((x) => x.sem === sem && x.title === t);
       return r
         ? badge(r.marks, r.marks < 50 ? "warn" : r.marks >= 75 ? "good" : "")
         : "—";
     }),
   ]),
 )}</div>
 <div class="card space"><h2>Student comparison</h2><p>First 20 profiles · absolute error uses the current estimate</p>${table(
   ["Student", "Actual", "Estimated", "Absolute error", "Group"],
   students.map((s) => [
     esc(s.name),
     s.actual ?? "—",
     s.score,
     s.actual == null ? "—" : Math.abs(s.score - s.actual).toFixed(1),
     s.group,
   ]),
 )}</div>`,
  );
  plot(
    "term",
    "line",
    ss.map((s) => "Sem " + s),
    [
      bar(
        "Mean marks",
        ss.map((s) => average(a.filter((t) => t.sem == s).map((t) => t.marks))),
      ),
    ],
    { scales: { y: { min: 0, max: 100 } } },
  );
  plot(
    "monthly",
    "bar",
    months,
    [
      bar(
        "Prediction",
        months.map((m) => average(monthly[m])),
        "#24b89e",
      ),
    ],
    { scales: { y: { min: 0, max: 100 } } },
  );
}
function risk() {
  const a = S.students.filter((s) => flag(s) !== "On track");
  page(
    "Early warnings",
    "Review estimates below 55 or attendance below 65%. These are demo rules.",
    button("Study planner", "go:Planner", "primary"),
    '<div class="card"><h2>Profiles to review · ' +
      a.length +
      "</h2>" +
      roster(a) +
      "<p>Use these flags for practice only. They should never determine academic outcomes.</p></div>",
  );
}
const grade = (x) => (x < 40 ? 0 : Math.min(10, Math.floor(x / 10) + 1));
const weighted = (a) =>
  a.length
    ? (
        a.reduce((s, t) => s + grade(t.marks) * t.credits, 0) /
        a.reduce((s, t) => s + t.credits, 0)
      ).toFixed(2)
    : "—";
function subjects() {
  const s = student(),
    a = terms(),
    ss = semesters(a);
  page(
    "Subjects & attendance",
    "Subject records are separate from overall profile inputs.",
    picker(),
    !s
      ? '<div class="note">Add a student first.</div>'
      : `
 ${staff() || S.own ? `<form id="subject" class="card"><h2>Add or update a subject</h2><div class="fields">${input("Subject", "title")}${num("Semester", "sem", s.sem, 12, 1, 1)}${num("Marks", "marks", 70)}${num("Credits", "credits", 4, 20, 0.5)}${num("Lectures attended", "attended", 32, 5000, 0, 1)}${num("Lectures held", "total", 40, 5000, 1, 1)}</div><p>Saving the same subject name and semester replaces that entry.</p><button class="primary space">Save subject</button></form>` : ""}
 <div class="card space"><h2>Semester record · Demo CGPA ${weighted(a)}</h2><div class="actions">${ss.map((n) => badge("Sem " + n + " SGPA " + weighted(a.filter((r) => r.sem == n)))).join("")}</div>
 <div class="space">${table(
   [
     "Semester",
     "Subject",
     "Marks",
     "Credits",
     "Present / held",
     "Attendance",
     "",
   ],
   a.map((r) => [
     r.sem,
     esc(r.title),
     r.marks,
     r.credits,
     r.attended + " / " + r.total,
     ((100 * r.attended) / r.total).toFixed(1) + "%",
     staff() || S.own ? button("Remove", "removeSubject:" + r.id) : "",
   ]),
 )}</div>
 <p>Demo grading only. Under 40 gives 0 points, 40–49 gives 5, then one extra point per ten marks up to 10.</p></div>`,
  );
}
function assistant() {
  const s = student(),
    a = terms()
      .filter((r) => r.sem === Math.max(...terms().map((t) => t.sem)))
      .sort((x, y) => x.marks - y.marks);
  if (!s)
    return page("Study assistant", "Create a student profile first.", "", "");
  const prompts = [
    "Which subject needs work?",
    "How do I plan revision?",
    "What about attendance?",
    "What does my estimate mean?",
  ];
  const replies = [
    a.length
      ? esc(a[0].title) +
        " has the lowest mark in the latest semester (" +
        a[0].marks +
        "/100). Review two missed questions, practise three similar ones and retry tomorrow."
      : "Enter subject marks in Subjects to compare them.",
    "Use " +
      Math.max(1, Math.round(s.features[1] * 2)) +
      " short study blocks of up to 25 minutes. " +
      (s.features[10] < 65
        ? "Start with a mock test and review errors."
        : "Begin with a timed past paper.") +
      " Leave breaks between blocks.",
    "Your profile attendance is " +
      s.features[0] +
      "%. " +
      (s.features[0] < 75
        ? "Check the recovery calculator with exact lecture counts."
        : "Review missed sessions and keep track of new lectures.") +
      " The 75% reference is only a planning example.",
    "The selected model estimates " +
      s.score +
      " marks from 12 values. Its test MAE is " +
      S.stats.metrics[0][2].toFixed(2) +
      " marks on simulated data. This is not a guaranteed result.",
  ];
  page(
    "Study assistant",
    "Choose a question for a rule-based answer using the selected profile.",
    picker(),
    '<div class="card"><h2>' +
      esc(s.name) +
      '</h2><div class="actions" id="topics">' +
      prompts
        .map((q, i) => '<button data-question="' + i + '">' + q + "</button>")
        .join("") +
      '</div><div class="note" id="reply" aria-live="polite">' +
      replies[0] +
      '</div><div class="actions space">' +
      button("Weekly plan", "go:Planner", "primary") +
      button("Attendance tools", "go:Calculators") +
      "</div></div>",
  );
  $("topics").onclick = (e) => {
    if (e.target.dataset.question)
      $("reply").innerHTML = replies[+e.target.dataset.question];
  };
}
function planner() {
  const s = student(),
    a = terms(),
    current = a
      .filter((r) => r.sem === Math.max(...a.map((t) => t.sem)))
      .sort((x, y) => x.marks - y.marks);
  if (!s) return page("Study planner", "Add a student first.", "", "");
  const v = s.features,
    advice = [];
  if (v[0] < 75)
    advice.push(
      "List missed lectures and collect the notes before your next class.",
    );
  if (v[3] < 65)
    advice.push("Rework one low-scoring assignment and check the feedback.");
  if (v[10] < 65)
    advice.push("Take a timed mock test and record every incorrect answer.");
  if (v[8])
    advice.push("Reserve a separate revision block for backlog subjects.");
  if (!advice.length)
    advice.push(
      "Practise a timed paper and explain the two hardest answers aloud.",
    );
  const topics = current.length
    ? current.map((r) => r.title)
    : ["Core concepts", "Practice questions", "Revision"];
  page(
    "Study planner",
    "Rule-based suggestions using the latest recorded semester.",
    picker(),
    `
 <div class="grid"><div class="card"><h2>Focus for ${esc(s.name)}</h2>${current.length ? "<p>Lowest score: " + esc(current[0].title) + " · " + current[0].marks + "/100</p>" : "<p>Add subjects to tailor the timetable.</p>"}
 ${advice.map((t) => '<div class="note">' + t + "</div>").join("")}<div class="space">${button("Plan a target", "pick:" + sid, "primary")}</div></div>
 <div class="card"><h2>Subject scenarios</h2><p>Use each subject mark in place of previous exam marks. These are exploratory overall estimates.</p><div id="subjectResults"></div></div></div>
 <div class="card space"><h2>Weekly timetable</h2>${table(
   ["Day", "Topic", "Practice", "Minutes"],
   [
     "Monday",
     "Tuesday",
     "Wednesday",
     "Thursday",
     "Friday",
     "Saturday",
     "Sunday",
   ].map((day, i) => [
     day,
     esc(topics[i % topics.length]),
     [
       "Revise notes",
       "Solve exercises",
       "Self-test",
       "Review mistakes",
       "Timed quiz",
       "Past paper",
       "Weekly recap",
     ][i],
     Math.round(Math.max(1, Math.min(v[1], 2)) * 60),
   ]),
 )}</div>`,
  );
  if (current.length)
    api("batch", {
      rows: current.map((r) => v.map((x, i) => (i === 2 ? r.marks : x))),
    })
      .then((data) => {
        if ($("subjectResults") && student()?.id === s.id)
          $("subjectResults").innerHTML = table(
            ["Subject", "Estimate"],
            current.map((r, i) => [esc(r.title), data[i].score]),
          );
      })
      .catch((e) => notice(e.message));
}
function calculators() {
  page(
    "Academic calculators",
    "Change any value to recalculate. Grade points use a 10-point scale.",
    "",
    `<div class="grid">
 <div class="card"><h2>Attendance recovery</h2><div class="fields">${num("Present", "present", 32, 10000, 0, 1)}${num("Held", "held", 50, 10000, 1, 1)}${num("Target %", "goal", 75, 100, 1)}</div><div id="attendance" class="note"></div></div>
 <div class="card"><h2>Target percentage</h2><div class="fields">${num("Marks earned", "earned", 240, 100000)}${num("Maximum so far", "maximum", 300, 100000, 1)}${num("Remaining marks", "left", 200, 100000, 1)}${num("Target %", "pct", 85)}</div><div id="need" class="note"></div></div>
 <div class="card"><h2>SGPA &amp; CGPA</h2><p>Enter subject points for SGPA or semester GPAs for CGPA. Use matching credit totals.</p>${input("Grade points / GPAs", "points", "8,7,9")}${input("Credits", "credits", "4,3,4")}<div class="note" id="gpa"></div></div>
 <div class="card"><h2>Credit-weighted example</h2><p>For points 8, 7 and 9 with 4, 3 and 4 credits, the weighted total is 89. Divide by 11 credits to obtain 8.09.</p><div class="space">${button("View semester records", "go:Subjects")}</div></div></div>`,
  );
  function run() {
    const get = (k) => document.querySelector('[name="' + k + '"]'),
      val = (k) => get(k).valueAsNumber;
    const p = val("present"),
      n = val("held"),
      t = val("goal"),
      e = val("earned"),
      m = val("maximum"),
      l = val("left"),
      required = Math.max(
        0,
        Math.ceil(((m + l) * val("pct")) / 100 - e - 1e-9),
      );
    $("attendance").textContent =
      p > n || !["present", "held", "goal"].every((k) => get(k).checkValidity())
        ? "Check attendance values."
        : ((100 * p) / n).toFixed(2) +
          "% now. " +
          (p * 100 >= n * t
            ? "Goal reached."
            : t === 100
              ? "100% cannot be reached after a missed lecture."
              : "Attend the next " +
                Math.ceil((n * t - 100 * p) / (100 - t)) +
                " lectures.");
    $("need").textContent =
      e > m ||
      !["earned", "maximum", "left", "pct"].every((k) => get(k).checkValidity())
        ? "Check marks."
        : required > l
          ? "Target exceeds available marks."
          : "Need " + required + " of " + l + " remaining marks.";
    const list = (k) =>
        get(k)
          .value.split(",")
          .map((x) => (x.trim() ? Number(x) : NaN)),
      a = list("points"),
      b = list("credits");
    $("gpa").textContent =
      a.length === b.length &&
      a.every((x) => x >= 0 && x <= 10) &&
      b.every((x) => x > 0 && Number.isFinite(x))
        ? "Weighted GPA: " +
          (
            a.reduce((v, x, i) => v + x * b[i], 0) /
            b.reduce((v, x) => v + x, 0)
          ).toFixed(2)
        : "Check points and credits.";
  }
  $("page").oninput = run;
  run();
}
function research() {
  const r = S.real;
  page(
    "UCI research lab",
    "Independent real-data experiment · Mathematics · 0–20 scale",
    badge("Random forest", "good"),
    `
 <div class="grid"><form id="real" class="card"><h2>Final grade estimate</h2><div class="fields">
 ${num("First period (G1)", "g1", 12, 20, 0, 1)}${num("Second period (G2)", "g2", 14, 20, 0, 1)}
 <label>Weekly study time<select name="study">${opts(
   [
     [1, "Under 2 hours"],
     [2, "2–5 hours"],
     [3, "5–10 hours"],
     [4, "Over 10 hours"],
   ],
   2,
 )}</select></label>
 ${num("Past failures", "fails", 0, 3, 0, 1)}${num("Absences", "absent", 4, 93, 0, 1)}</div><button class="primary space">Predict final grade</button>
 <div id="realresult" class="note" aria-live="polite">Enter the two period grades and click Predict.</div></form>
 <div class="hero"><small>REAL DATA · UCI STUDENT PERFORMANCE</small><div class="stat">${r.rows} <small>records</small></div><p>${r.rows - r.test} training · ${r.test} test</p><hr>
 <h2>Mean absolute error</h2><p>Random forest: ${r.mae} marks</p><p>Repeat second grade as estimate: ${r.baseline} marks</p><p>Lower is better. This experiment uses earlier grades and cannot be used before the second term.</p></div></div>
 <div class="card space"><h2>Dataset scope</h2><p>Portuguese secondary-school mathematics, separate from the synthetic dashboard. These results do not validate predictions for BCA students.</p><p>Adapted from P. Cortez, <a href="https://doi.org/10.24432/C5TG7T" target="_blank" rel="noopener">Student Performance</a>, UCI Machine Learning Repository, CC BY 4.0. Only six numeric columns are retained.</p></div>`,
  );
}
function models() {
  const m = S.stats;
  page(
    "Model comparison",
    "Five-fold cross-validation selects the lowest training CV error.",
    admin() ? button("Retrain models", "train", "primary") : "",
    `<div class="hero"><small>SELECTED MODEL · SIMULATED DATA</small><h1>${m.best}</h1><p>${m.train} training profiles · ${m.test} held out · mean baseline MAE ${m.baseline.toFixed(2)}</p></div>
 <div class="card space">${table(
   ["Regressor", "CV MAE", "Test MAE", "RMSE", "R²"],
   m.metrics.map((r) => [
     r[0],
     ...r.slice(1).map((x, i) => x.toFixed(i === 3 ? 3 : 2)),
   ]),
 )}<p>Lower MAE and RMSE indicate smaller errors. R² measures explained variation.</p></div>
 <div class="grid space">${graph("Permutation importance", "importance", "Increase in training MAE after shuffling one input")}
 <div class="card"><h2>Classification and grouping</h2><div class="stat">${(100 * m.accuracy).toFixed(1)}%</div><p>Logistic regression accuracy at a 40-mark pass threshold, measured on test rows.</p><hr><p>K-Means groups standardized profiles into three clusters. Letters identify similarity, not achievement level.</p><p>Retraining reads students.csv, never the class database. Historical predictions stay unchanged.</p></div></div>`,
  );
  const top = m.importance
    .map((x, i) => [fields[i], x])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7);
  plot(
    "importance",
    "bar",
    top.map((x) => x[0]),
    [
      bar(
        "MAE increase",
        top.map((x) => x[1]),
      ),
    ],
    { indexAxis: "y" },
  );
}
function historyTable(a) {
  return table(
    ["Student", "Saved (UTC)", "Model", "Score", "Target", ""],
    a.map((h) => [
      esc(student(h.sid)?.name),
      esc(h.ts),
      esc(h.model),
      h.score,
      h.target,
      button("Restore", "restore:" + h.id),
    ]),
  );
}
function historyPage() {
  page(
    "Prediction history",
    "Restore a saved scenario to compare it with the current models.",
    button("Export Excel", "excel"),
    '<div class="card">' + historyTable(S.history) + "</div>",
  );
}
function reports() {
  page(
    "Reports & exports",
    "Choose a profile or export all visible records.",
    picker(),
    `
 <div class="grid">${[
   [
     "Individual report",
     "The selected profile, subject marks and saved scenarios.",
     "one",
   ],
   [
     "Class report",
     "Current estimates, actual grades and pass probabilities.",
     "",
   ],
 ]
   .map(
     ([name, text, p]) =>
       `<div class="card"><h2>${name}</h2><p>${text}</p><div class="actions space">${button("Download PDF", "pdf:" + p, "primary")}${button("Export Excel", "excel:" + p)}</div></div>`,
   )
   .join("")}</div>
 <div class="card space"><h2>Monthly progress</h2><p>Choose a month of saved predictions. Print the filtered table or save it as a PDF.</p><div class="actions space"><input type="month" id="month" value="${S.history[0]?.ts.slice(0, 7) || new Date().toISOString().slice(0, 7)}">${button("Print monthly report", "print")}</div><div id="monthlyTable" class="space"></div></div>`,
  );
  $("month").onchange = () =>
    ($("monthlyTable").innerHTML = historyTable(
      S.history.filter((h) => h.ts.startsWith($("month").value)),
    ));
  $("month").onchange();
}
function settings() {
  page(
    "Settings",
    "Manage your local workspace.",
    button("Toggle theme", "theme"),
    `
 <form class="card" id="profile"><h2>Profile · ${esc(S.me.username)}</h2><div class="fields">${input("Display name", "display", S.me.display)}${input("Current password", "current", "", "password")}${input("New password (optional)", "new", "", "password", 'minlength="8"')}</div><button class="primary space">Save profile</button></form>
 ${
   admin()
     ? `<form id="account" class="card space"><h2>Create a login</h2><div class="fields">${input("Display name", "display")}${input("Username", "username")}${input("Password", "password", "", "password", 'minlength="8" required')}
 <label>Role<select name="role"><option>Teacher</option><option>Student</option></select></label><label>Link for student role<select name="sid"><option value="">Choose a student</option>${opts(S.students.map((s) => [s.id, s.code + " " + s.name]))}</select></label></div><button class="primary space">Create login</button></form>
 <div class="card space"><h2>Access management</h2>${table(
   ["Username", "Role", "Linked profile", "Actions"],
   S.users.map((u) => [
     esc(u.username),
     u.role,
     esc(student(u.sid)?.name || "—"),
     u.role === "Admin"
       ? "Owner"
       : button("Reset password", "pwd:" + u.id) +
         " " +
         button("Revoke", "revoke:" + u.id, "danger"),
   ]),
 )}</div>
 <div class="card space"><h2>Database backup</h2><p>Includes student records and login password hashes. Keep this private and outside your GitHub repository.</p><div class="space">${button("Download backup", "backup")}</div></div>`
     : ""
 }`,
  );
}
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target,
    k = f.getAttribute("id");
  if (k === "login") return;
  const fd = new FormData(f),
    d = Object.fromEntries(fd);
  const submit = f.querySelector("button:not([type=button])");
  if (submit) submit.disabled = true;
  try {
    if (k === "predict") return await calculate();
    if (k === "student" || k === "mydata") d.features = featureValues(d);
    if (k === "subject") {
      if (+d.attended > +d.total)
        throw Error(
          tr(
            "Attendance cannot exceed total classes.",
            "उपस्थित क्लास कुल क्लास से ज़्यादा नहीं हो सकती।",
          ),
        );
      d.sid = sid;
    }
    if (k === "account" && d.role === "Student" && !d.sid)
      throw Error("Select the student to link.");
    if (k === "real") {
      const r = await api("real", {
        features: [d.g1, d.g2, d.study, d.fails, d.absent],
      });
      $("realresult").textContent =
        "Estimated final grade (G3): " + r.score + " / 20";
      return;
    }
    const response = await api(k, k === "import" ? fd : d);
    $("modal").close();
    working = null;
    await load();
    notice(
      response.count
        ? response.count + " students imported."
        : tr("Saved.", "सेव हो गया।"),
    );
  } catch (err) {
    if ($("modal").open) $("formError").textContent = err.message;
    else notice(err.message);
  } finally {
    if (submit) submit.disabled = false;
  }
});
document.addEventListener("click", async (e) => {
  if (
    document.body.classList.contains("mobile") &&
    !e.target.closest("aside")
  ) {
    document.body.classList.remove("mobile");
    return;
  }
  const hint = e.target.closest("[data-hint]");
  if (hint) {
    const info = $("hint" + hint.dataset.hint);
    info.hidden = !info.hidden;
    hint.setAttribute("aria-expanded", String(!info.hidden));
    return;
  }
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const [action, value] = b.dataset.act.split(":"),
    id = Number(value);
  try {
    if (action === "language") return switchLanguage();
    if (action === "tour3") return startTour();
    if (action === "edit3") return edit3();
    if (action === "subject3") {
      const r = S.subjects.find((t) => t.id === id);
      for (const k of ["title", "sem", "marks", "credits", "attended", "total"])
        $("subject").elements[k].value = r[k];
      $("subject").scrollIntoView({ block: "center" });
      $("subject").elements.marks.focus();
      return;
    }
    if (action === "prev3") {
      remember3();
      phase--;
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (action === "example3") {
      working = [...base];
      target = 75;
      render();
      notice(
        tr(
          "Demo inputs loaded. Your profile stays unchanged.",
          "डेमो भर गया। प्रोफ़ाइल नहीं बदली।",
        ),
      );
      return;
    }
    if (action === "revise3") {
      answer = null;
      phase = 0;
      render();
      return;
    }
    if (action === "store3") {
      b.disabled = true;
      await api("predict", {
        sid,
        save: true,
        features: working,
        model: answer.model,
        target,
      });
      stored = true;
      await load();
      notice(tr("Saved to My progress.", "मेरी प्रगति में सेव हुआ।"));
      return;
    }
    if (action === "register" || action === "signin" || action === "ownerSetup")
      return auth(
        access.setup,
        { register: "register", signin: "login", ownerSetup: "setup" }[action],
      );

    if (action === "forgot") {
      if (hindi) {
        $("help").textContent =
          "पासवर्ड बदलने के लिए अपने एडमिन से संपर्क करें।";
        return;
      }
      $("help").textContent =
        "Ask the local admin to reset your password in Settings. Admins can stop the app and run python app.py --reset-admin on this computer.";
      return;
    }
    if (action === "menu") {
      document.body.classList.toggle(innerWidth <= 800 ? "mobile" : "compact");
      return;
    }
    if (action === "theme") {
      document.body.classList.toggle("dark");
      localStorage.setItem(
        "grade-theme",
        document.body.classList.contains("dark") ? "dark" : "light",
      );
      render();
      return;
    }
    if (action === "phoneQR") return openQR();
    if (action === "logout") {
      await api("logout");
      location.reload();
      return;
    }
    if (action === "go") {
      if (!staff() && value === "Prediction" && view !== "Prediction") {
        phase = 0;
        answer = null;
        working = null;
        target = S.history[0]?.target ?? 75;
      }
      view = value;
      document.body.classList.remove("mobile");
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (action === "edit") return edit(id);
    if (action === "close") return $("modal").close();
    if (action === "pick" || action === "reset") {
      sid = id || sid;
      working = null;
      modelChoice = "";
      target = 75;
      view = "Prediction";
      render();
      return;
    }
    if (action === "restore") {
      const h = S.history.find((x) => x.id === id);
      sid = h.sid;
      working = [...h.features];
      phase = 0;
      answer = null;
      modelChoice = h.model;
      target = h.target;
      view = "Prediction";
      render();
      return;
    }
    if (action === "save") return await calculate(true);
    if (["delete", "removeSubject", "revoke"].includes(action)) {
      if (
        !confirm(
          action === "delete"
            ? "Delete this student, linked logins, history and subjects permanently?"
            : "Remove this record?",
        )
      )
        return;
      await api(action, { id });
      working = null;
      await load();
      notice("Removed.");
      return;
    }
    if (action === "pwd") {
      $("modal").innerHTML =
        '<form id="reset"><h2>Reset password</h2><input type="hidden" name="id" value="' +
        id +
        '">' +
        input(
          "New password",
          "password",
          "",
          "password",
          'minlength="8" required',
        ) +
        '<p id="formError"></p><button class="primary space">Reset password</button> ' +
        button("Cancel", "close") +
        "</form>";
      $("modal").showModal();
      return;
    }
    if (action === "train") {
      b.disabled = true;
      b.textContent = "Training…";
      await api("train");
      await load();
      notice("Models retrained.");
      return;
    }
    if (["pdf", "excel", "backup"].includes(action)) {
      await api(action, { sid: value === "one" ? sid : null });
      return;
    }
    if (action === "print") window.print();
  } catch (err) {
    b.disabled = false;
    notice(err.message);
  }
});
window.addEventListener("resize", () => {
  if (innerWidth <= 800) document.body.classList.remove("compact");
  else document.body.classList.remove("mobile");
});
(async () => {
  document.body.classList.toggle(
    "dark",
    localStorage.getItem("grade-theme") === "dark",
  );
  const r = await (await fetch("/status")).json();
  access = r;
  if (r.pairing) return pairScreen();
  if (r.signed) await load();
  else {
    access = r;
    auth(r.setup);
  }
})().catch((e) => notice(e.message));
