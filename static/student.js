"use strict";
let hindi = localStorage.getItem("grade-lang") === "hi";
const tr = (en, hi) => (hindi ? hi : en);
const langBtn = () => button(hindi ? "English" : "हिन्दी", "language", "lang");
const namesHI = [
  "उपस्थिति %",
  "रोज़ पढ़ाई के घंटे",
  "पिछली परीक्षा",
  "असाइनमेंट",
  "इंटरनल परीक्षा",
  "प्रैक्टिकल",
  "रोज़ नींद के घंटे",
  "रोज़ स्क्रीन के घंटे",
  "बैकलॉग",
  "हफ़्ते में पढ़ाई के दिन",
  "मॉक टेस्ट",
  "कक्षा में भागीदारी %",
  "लक्ष्य अंक",
];
const descriptions = [
  [
    "Classes attended out of every 100. For 40 of 50 classes, enter 80.",
    "50 में से 40 क्लास की हैं तो 80 लिखें।",
  ],
  [
    "Time you study outside class each day.",
    "क्लास के अलावा रोज़ कितने घंटे पढ़ते हैं?",
  ],
  [
    "Convert your last exam score to a percentage.",
    "पिछली परीक्षा के अंक प्रतिशत में डालें।",
  ],
  [
    "Average assignment score out of 100.",
    "असाइनमेंट का औसत 100 में से डालें।",
  ],
  [
    "Class tests or mid-semester marks out of 100.",
    "क्लास टेस्ट या मिड सेम के अंक 100 में से डालें।",
  ],
  [
    "Lab or practical marks out of 100.",
    "लैब या प्रैक्टिकल के अंक 100 में से डालें।",
  ],
  ["Average hours of sleep in a day.", "रोज़ औसतन कितने घंटे सोते हैं?"],
  [
    "Daily time using your phone, computer and other screens.",
    "फ़ोन और लैपटॉप पर रोज़ कुल कितने घंटे बिताते हैं?",
  ],
  [
    "Number of subjects still to clear. Enter 0 if none.",
    "कितने विषय पास करने बाकी हैं? कोई नहीं तो 0 लिखें।",
  ],
  [
    "Count a day once, even if you study twice.",
    "हफ़्ते में कितने दिन पढ़ाई करते हैं?",
  ],
  [
    "Score from a practice exam, converted to a percentage.",
    "अभ्यास परीक्षा के अंक प्रतिशत में डालें।",
  ],
  [
    "Estimate how often you take part in class activities. Half the time means 50.",
    "आधी क्लास में गतिविधियों में हिस्सा लेते हैं तो 50 लिखें।",
  ],
  [
    "The mark you want to achieve. It does not change the estimate.",
    "आप कितने अंक पाना चाहते हैं? इससे अनुमान नहीं बदलता।",
  ],
];
const steps3 = [
  [0, 2, 4, 3, 5],
  [1, 6, 7, 9],
  [8, 10, 11, 12],
];
const stepTitles = () =>
  tr(
    ["Academic details", "Daily routine", "Performance & goal"],
    ["पढ़ाई के अंक", "रोज़ की आदतें", "प्रदर्शन और लक्ष्य"],
  );
function field3(i, v) {
  const max = i === 12 ? 100 : (access?.limits || S.stats.limits)[i],
    label = hindi ? namesHI[i] : i === 12 ? "Target marks" : fields[i];
  return `<div class="field3"><div class="row"><label for="i${i}">${label}</label><button type="button" class="hint" data-hint="${i}" aria-label="${tr("Explain", "समझें")} ${label}" aria-expanded="false">i</button></div><div class="input3"><input id="i${i}" name="f${i}" type="number" inputmode="${[8, 9].includes(i) ? "numeric" : "decimal"}" min="0" max="${max}" step="${[8, 9].includes(i) ? 1 : "any"}" required value="${esc(v)}" placeholder="0–${max}"><span>${[1, 6, 7].includes(i) ? tr("hours", "घंटे") : i === 9 ? tr("days", "दिन") : i === 8 ? "" : i === 0 || i === 11 ? "%" : "/ 100"}</span></div><small id="hint${i}" hidden>${descriptions[i][+hindi]}</small></div>`;
}
function translateAuth() {
  document.documentElement.lang = hindi ? "hi" : "en";
  if (!hindi) return;
  const dict = {
    "See your progress, term by term.": "अपनी पढ़ाई की प्रगति देखें।",
    "Your study plan starts here.": "अपनी पढ़ाई की योजना बनाएं।",
    "Track subjects, explore predictions and plan your next week.":
      "विषय, अनुमानित अंक और अगले हफ़्ते की योजना एक जगह देखें।",
    "Create your own profile, estimate marks and save different study plans.":
      "अपनी प्रोफ़ाइल बनाएं, अंक का अनुमान देखें और पढ़ाई का प्लान बनाएं।",
    "Welcome back": "लॉग इन करें",
    "Sign in to your local workspace.": "अपना यूज़रनेम और पासवर्ड डालें।",
    "Sign in": "लॉग इन",
    "Forgot password?": "पासवर्ड भूल गए?",
    "New student?": "पहली बार आए हैं?",
    "Create student account": "छात्र खाता बनाएं",
    "Computer owner setup": "एडमिन सेटअप",
    Username: "यूज़रनेम",
    Password: "पासवर्ड",
    "Student registration": "छात्र पंजीकरण",
    "Full name": "पूरा नाम",
    "Enrollment ID": "एनरोलमेंट नंबर",
    Semester: "सेमेस्टर",
    Choose: "चुनें",
    "3–32 characters. Letters, numbers, dots, hyphens and underscores.":
      "3 से 32 अंग्रेज़ी अक्षर, अंक, डॉट, हाइफ़न या अंडरस्कोर।",
    "Password · at least 8 characters": "पासवर्ड · कम से कम 8 अक्षर",
    "Confirm password": "पासवर्ड दोहराएं",
    "Show passwords": "पासवर्ड देखें",
    "Continue to academic profile →": "अगला चरण →",
    "Already registered? Sign in": "खाता बना है? लॉग इन करें",
    "Use a new enrollment ID. Already in the class list? Ask your administrator to link a login.":
      "नया एनरोलमेंट नंबर डालें। पहले से नाम दर्ज है तो एडमिन से लॉगिन लें।",
    "Academic profile": "पढ़ाई की जानकारी",
    "Use marks out of 100. These values are self-reported and editable. The local admin and teachers can view your profile.":
      "अंक 100 में से डालें। आप इन्हें बदल सकते हैं। एडमिन और शिक्षक आपकी प्रोफ़ाइल देख सकते हैं।",
    Back: "पीछे",
    "Fill demo values": "उदाहरण भरें",
    "Create account & sign in": "खाता बनाएं और लॉग इन करें",
    "1 of 2": "1 / 2",
    "2 of 2": "2 / 2",
    "1 Account details": "1 खाते की जानकारी",
    "2 Academic profile": "2 पढ़ाई की जानकारी",
  };
  const walker = document.createTreeWalker(
    $("login").closest(".auth"),
    NodeFilter.SHOW_TEXT,
  );
  while (walker.nextNode()) {
    const n = walker.currentNode,
      k = n.textContent.trim().replace(/\s+/g, " ");
    if (Object.hasOwn(dict, k)) n.textContent = dict[k];
  }
}
function switchLanguage() {
  hindi = !hindi;
  localStorage.setItem("grade-lang", hindi ? "hi" : "en");
  if ($("login")) {
    const f = $("login"),
      mode = f.dataset.mode,
      values = new FormData(f),
      second = $("identity")?.hidden;
    auth(access.setup, mode);
    for (const [k, v] of values) {
      const el = $("login").elements[k];
      if (el && el.type !== "checkbox") el.value = v;
    }
    if (second) $("next").click();
  } else render();
}
function startTour() {
  let pos = 0;
  const steps = [
    [
      tr("Start with your profile", "प्रोफ़ाइल से शुरुआत करें"),
      tr(
        "Check your saved marks and attendance in My profile. Use the info buttons to see examples.",
        "मेरी प्रोफ़ाइल में अपने अंक और उपस्थिति देखें। उदाहरण के लिए i दबाएं।",
      ),
    ],
    [
      tr("Predict in three steps", "तीन चरणों में अनुमान पाएं"),
      tr(
        "Check your academic details, daily routine and target. Trying a new value does not change your profile.",
        "अंक, रोज़ की आदतें और लक्ष्य जांचें। अनुमान के लिए बदले हुए अंक आपकी प्रोफ़ाइल नहीं बदलते।",
      ),
    ],
    [
      tr("Save and compare", "सेव करें और तुलना करें"),
      tr(
        "Save a result to My progress. Add your subjects for a weekly plan, or open Attendance to check how many classes you need.",
        "नतीजा मेरी प्रगति में सेव करें। प्लान के लिए विषय जोड़ें और उपस्थिति में ज़रूरी क्लास की संख्या देखें।",
      ),
    ],
  ];
  const d = $("modal");
  function show() {
    d.innerHTML = `<div class="row">${badge(tr("Quick tour", "छोटी गाइड") + " · " + (pos + 1) + "/3")}<button id="skip">${tr("Skip", "छोड़ें")}</button></div><h2 class="space">${steps[pos][0]}</h2><p>${steps[pos][1]}</p><button class="primary space" id="tourNext">${pos === 2 ? tr("Go to home", "होम खोलें") : tr("Next →", "आगे →")}</button>`;
    $("skip").onclick = () => d.close();
    $("tourNext").onclick = () => {
      if (++pos < 3) show();
      else {
        d.close();
        view = "Dashboard";
        render();
      }
    };
  }
  show();
  d.showModal();
}
function studentMenu() {
  return {
    Dashboard: ["Home", "होम"],
    Students: ["My profile", "मेरी प्रोफ़ाइल"],
    Prediction: ["Predict my marks", "अंक का अनुमान"],
    Subjects: ["My subjects", "मेरे विषय"],
    Attendance: ["Attendance", "उपस्थिति"],
    Analytics: ["My progress", "मेरी प्रगति"],
    Assistant: ["Study assistant", "पढ़ाई में मदद"],
    Planner: ["Study plan", "पढ़ाई का प्लान"],
    Calculators: ["Calculators", "कैलकुलेटर"],
    Reports: ["My reports", "मेरी रिपोर्ट"],
    Help: ["How to use", "कैसे इस्तेमाल करें"],
    Settings: ["Settings", "सेटिंग्स"],
  };
}
function goBtn(k, txt, cl = "") {
  return button(txt, "go:" + k, cl);
}
const studentTitle = (k) => studentMenu()[k][+hindi];
const ico3 = (k) => icon({ Attendance: "History", Help: "Assistant" }[k] || k);
function personal() {
  document.documentElement.lang = hindi ? "hi" : "en";
  document.body.classList.add("learner");
  if (!studentMenu()[view]) view = "Dashboard";
  const nav = Object.keys(studentMenu())
    .map(
      (k) =>
        `<button title="${studentTitle(k)}" data-act="go:${k}" class="${k === view ? "on" : ""}">${ico3(k)}<span>${studentTitle(k)}</span></button>`,
    )
    .join("");
  $("root").innerHTML =
    `<aside>${brand}<nav>${nav}</nav>${button(icon("logout") + "<span>" + tr("Sign out", "लॉग आउट") + "</span>", "logout", "exit")}</aside>
 <main><header><div class="person">${button(icon("menu"), "menu")}<b class="crumb">${studentTitle(view)}</b><b class="smallbrand">GradeLab</b></div>
 <div class="person">${langBtn()}${button(icon("moon"), "theme")}<div class="avatar">${esc(S.me.display[0].toUpperCase())}</div></div></header>
 <article id="page"></article><footer>${tr("Practice estimates from simulated data. Actual exam results may differ.", "अनुमान उदाहरण डेटा पर आधारित हैं। परीक्षा के असली अंक अलग हो सकते हैं।")}</footer></main>
 <div class="dock">${["Dashboard", "Prediction", "Subjects", "Analytics", "menu"].map((k, i) => button(ico3(k) + "<span>" + tr(["Home", "Predict", "Subjects", "Progress", "More"], ["होम", "अनुमान", "विषय", "प्रगति", "और"])[i] + "</span>", k === "menu" ? "menu" : "go:" + k, k === view ? "selected" : "")).join("")}</div>`;
  document.querySelector("header [data-act=menu]").ariaLabel = tr(
    "Menu",
    "मेन्यू",
  );
  document.querySelector("[data-act=theme]").ariaLabel = tr("Theme", "थीम");
  const act = document.querySelector("nav .on");
  if (act.offsetTop > document.querySelector("nav").clientHeight)
    document.querySelector("nav").scrollTop = act.offsetTop - 180;
  ({
    Dashboard: home3,
    Students: profile3,
    Prediction: wizard,
    Subjects: subjects3,
    Attendance: attendance3,
    Analytics: progress3,
    Assistant: assistant3,
    Planner: plan3,
    Calculators: calc3,
    Reports: reports3,
    Help: guide3,
    Settings: settings3,
  })[view]();
  const key = "tour3-" + S.me.username;
  if (view === "Dashboard" && !localStorage.getItem(key)) {
    localStorage.setItem(key, "seen");
    startTour();
  }
}
const nowSubjects = () =>
  terms()
    .filter((r) => r.sem === student().sem)
    .sort((a, b) => a.marks - b.marks);
function home3() {
  const s = student(),
    subjects = nowSubjects(),
    weak = subjects[0],
    last = S.history[0],
    goal = last?.target ?? 75,
    gap = Math.max(0, goal - s.score).toFixed(1);
  const tiles = [
    ["Attendance", s.features[0] + "%", tr("Attendance", "उपस्थिति")],
    [
      "Planner",
      s.features[1] + " " + tr("h", "घंटे"),
      tr("Daily study", "रोज़ की पढ़ाई"),
    ],
    [
      "Subjects",
      subjects.length,
      tr("Current subjects", "इस सेमेस्टर के विषय"),
    ],
    ["Analytics", S.history.length, tr("Saved estimates", "सेव किए अनुमान")],
  ];
  page(
    tr("Hello, ", "नमस्ते, ") + esc(S.me.display.split(" ")[0]) + "!",
    esc(s.code) + " · " + tr("Semester ", "सेमेस्टर ") + s.sem,
    goBtn("Help", tr("How to use", "कैसे इस्तेमाल करें")),
    `<div class="overview3"><section class="score3"><div><small>${tr("ESTIMATED FINAL MARKS", "अनुमानित अंक")}</small><div class="big3">${s.score}<span> / 100</span></div><p>${+gap ? tr(gap + " marks below your target of " + goal, goal + " के लक्ष्य से " + gap + " अंक कम") : tr("Your estimate meets the target of " + goal, goal + " का लक्ष्य पूरा हो रहा है")}</p>${goBtn("Prediction", tr("Predict my marks →", "अंक का अनुमान लगाएं →"), "start3")}</div>
 <div class="ring3" style="--reach:${Math.min(100, (s.score / Math.max(1, goal)) * 100)}%"><div><strong>${goal}</strong>${tr("Target", "लक्ष्य")}</div></div></section>
 <div class="card focus3"><div class="row">${badge(tr("STUDY FOCUS", "आज का अभ्यास"), "good")}${icon("Planner")}</div><h2>${weak ? esc(weak.title) : tr("Start with a subject", "अपना विषय जोड़ें")}</h2><p>${weak ? tr("Your lowest mark this term is " + weak.marks + "/100. Review two past mistakes today.", "इस सेमेस्टर में सबसे कम अंक " + weak.marks + "/100 हैं। आज दो पुरानी गलतियाँ सुधारें।") : tr("Add marks to get a weekly plan based on your subjects.", "अपने विषयों के हिसाब से साप्ताहिक प्लान के लिए अंक जोड़ें।")}</p>
 ${goBtn(weak ? "Planner" : "Subjects", weak ? tr("Open study plan →", "प्लान देखें →") : tr("View subjects →", "विषय देखें →"), "text3")}</div></div>
 <div class="grid four space">${tiles.map(([k, v, t]) => goBtn(k, '<span class="symbol">' + ico3(k) + "</span><div><strong>" + v + "</strong><small>" + t + "</small></div>", "tile3")).join("")}</div>
 <div class="grid space"><div class="card"><div class="row"><h2>${studentTitle("Subjects")}</h2>${goBtn("Subjects", tr("View all", "सभी देखें"), "tiny")}</div>
 ${
   subjects
     .slice(0, 4)
     .map((r) => meter3(esc(r.title), r.marks))
     .join("") ||
   "<p>" +
     tr(
       "No marks recorded for this semester.",
       "इस सेमेस्टर के अंक अभी नहीं जोड़े गए हैं।",
     ) +
     "</p>"
 }</div>
 <div class="card"><div class="row"><h2>${tr("Recent predictions", "हाल के अनुमान")}</h2>${goBtn("Analytics", tr("Compare", "तुलना करें"), "tiny")}</div>${history3(S.history.slice(0, 3))}</div></div>`,
  );
}
function meter3(l, v) {
  return `<div class="meter3"><div class="row"><b>${l}</b><b>${v}/100</b></div><progress value="${v}" max="100"></progress></div>`;
}
function history3(a) {
  return a.length
    ? a
        .map(
          (h) =>
            `<div class="row record3"><div><b>${h.score}/100</b> · ${tr("Goal", "लक्ष्य")} ${h.target}<br><small>${new Date(h.ts.replace(" ", "T") + "Z").toLocaleString(hindi ? "hi-IN" : "en-IN", { dateStyle: "medium", timeStyle: "short" })}</small></div>${button(tr("Try again", "फिर देखें"), "restore:" + h.id, "tiny")}</div>`,
        )
        .join("")
    : "<p>" +
        tr(
          "Save a prediction to compare it here.",
          "यहाँ तुलना करने के लिए पहले अनुमान सेव करें।",
        ) +
        "</p>";
}
let phase = 0,
  answer = null,
  stored = false;
function wizard() {
  const v = working || student().features;
  if (answer) return result3();
  const title = stepTitles();
  page(
    studentTitle("Prediction"),
    tr(
      "Try different inputs without changing your profile.",
      "प्रोफ़ाइल बदले बिना अलग-अलग अंक आज़माएं।",
    ),
    "",
    `<form id="wizard" class="card wizard3"><div class="row"><h2>${title[phase]}</h2>${badge(tr("Step ", "चरण ") + (phase + 1) + " / 3")}</div><div class="progress3">${title.map((t, i) => '<i class="' + (i <= phase ? "done" : "") + '"></i>').join("")}</div>
 <p>${tr("Tap ⓘ for an example. Use marks out of 100.", "उदाहरण के लिए ⓘ दबाएं। अंक 100 में से भरें।")}</p>
 <div class="fields space">${steps3[phase].map((i) => field3(i, i === 12 ? target : v[i])).join("")}</div>
 <p id="warn3" role="alert"></p>
 <div class="row space">${phase ? button(tr("← Back", "← पीछे"), "prev3") : button(tr("Fill demo data", "उदाहरण भरें"), "example3")}<button class="primary">${phase === 2 ? tr("Predict my marks", "अंक का अनुमान लगाएं") : tr("Continue →", "आगे →")}</button></div></form>`,
  );
  const f = $("wizard");
  f.noValidate = true;
  f.oninput = () => {
    remember3();
    $("warn3").textContent = "";
  };
  f.onsubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    for (const el of f.querySelectorAll("input"))
      if (!el.checkValidity()) {
        $("warn3").textContent = tr(
          "Enter a " +
            (el.step === "1" ? "whole " : "") +
            "number from 0 to " +
            el.max +
            ".",
          "0 से " +
            el.max +
            " के बीच " +
            (el.step === "1" ? "पूर्ण अंक" : "संख्या") +
            " डालें।",
        );
        el.focus();
        return;
      }
    remember3();
    if (phase < 2) {
      phase++;
      render();
      window.scrollTo(0, 0);
      return;
    }
    const id = ++requestID;
    e.submitter && (e.submitter.disabled = true);
    try {
      const r = await api("predict", {
        features: working,
        model: S.stats.best,
        target,
      });
      if (id !== requestID) return;
      answer = r;
      stored = false;
      render();
      window.scrollTo(0, 0);
    } catch (err) {
      notice(err.message);
      if (e.submitter) e.submitter.disabled = false;
    }
  };
}
function remember3() {
  if (!$("wizard")) return;
  working = [...(working || student().features)];
  for (const i of steps3[phase]) {
    const v = $("i" + i).value;
    const n = v === "" ? "" : +v;
    if (i === 12) target = n;
    else working[i] = n;
  }
}
function result3() {
  const p = answer,
    gap = (target - p.score).toFixed(1),
    first = p.hours.findIndex((x) => x >= target);
  const explanation =
    gap <= 0
      ? tr(
          "Your estimate meets your target.",
          "अनुमान आपके लक्ष्य तक पहुँच रहा है।",
        )
      : tr(
          "You are " + gap + " marks below your target of " + target + ".",
          target + " के लक्ष्य से " + gap + " अंक कम हैं।",
        );
  const next =
    first < 0
      ? tr(
          "None of the tested hours reached this target. Review a weak subject or try a smaller goal.",
          "इन घंटों में लक्ष्य नहीं मिला। कमज़ोर विषय का अभ्यास करें या छोटा लक्ष्य चुनें।",
        )
      : tr(
          "With other inputs fixed, the first tested schedule reaching your target is " +
            first +
            " hours per day.",
          "बाकी जानकारी समान रखने पर " +
            first +
            " घंटे प्रतिदिन वाले उदाहरण में पहली बार लक्ष्य मिला।",
        );
  page(
    tr("Your result", "आपका नतीजा"),
    tr(
      "This is a practice estimate, not a guaranteed exam result.",
      "यह अभ्यास के लिए अनुमान है। असली अंक अलग हो सकते हैं।",
    ),
    "",
    `<div class="grid"><div><div class="score3"><div><small>${tr("ESTIMATED MARKS", "अनुमानित अंक")}</small><div class="big3">${p.score}<span> / 100</span></div><p>${explanation}</p>
 ${stored ? goBtn("Analytics", tr("View saved result →", "सेव किया नतीजा देखें →"), "start3") : button(tr("Save to my progress", "मेरी प्रगति में सेव करें"), "store3", "start3")}</div></div>
 <div class="actions space">${button(tr("Change inputs", "जानकारी बदलें"), "revise3")}${goBtn("Planner", tr("Study plan", "पढ़ाई का प्लान"))}</div>
 ${p.outside.length ? '<p class="note">' + tr("Some inputs are outside the model’s training range. Treat this result with caution.", "कुछ मान मॉडल के अभ्यास डेटा से बाहर हैं। इस अनुमान पर निर्भर न रहें।") + "</p>" : ""}</div>
 <section class="card"><h2>${tr("What if I change my study time?", "अगर पढ़ाई का समय बदलूँ तो?")}</h2><p>${next}</p><div class="plot"><canvas id="what3"></canvas></div><small>${tr("Hours per day · The dotted line is your target.", "घंटे प्रतिदिन · बिंदीदार रेखा आपका लक्ष्य है।")}</small></section></div>`,
  );
  plot(
    "what3",
    "line",
    p.hours.map((_, i) => i + "h"),
    [
      bar(tr("Estimate", "अनुमान"), p.hours, "#1aa592"),
      {
        label: tr("Goal", "लक्ष्य"),
        data: p.hours.map(() => target),
        borderColor: "#ee9939",
        borderDash: [5, 5],
        pointRadius: 0,
      },
    ],
    { scales: { y: { min: 0, max: 100 } } },
  );
}
function profile3() {
  const s = student();
  page(
    studentTitle(view),
    esc(s.name) + " · " + esc(s.code),
    S.own ? button(tr("Edit details", "बदलें"), "edit3", "primary") : "",
    `<div class="card"><h2>${tr("Semester ", "सेमेस्टर ")}${s.sem}</h2><div class="grid">${s.features.map((v, i) => '<div class="row record3"><span>' + esc(hindi ? namesHI[i] : fields[i]) + "</span><b>" + v + "</b></div>").join("")}</div></div>`,
  );
}
function edit3() {
  const s = student();
  $("modal").innerHTML =
    `<form id="mydata"><div class="row"><h2>${studentTitle("Students")}</h2>${button(tr("Close", "बंद करें"), "close")}</div>
 ${num(tr("Semester", "सेमेस्टर"), "sem", s.sem, 12, 1, 1)}<div class="fields space">${s.features.map((v, i) => field3(i, v)).join("")}</div><p id="formError"></p><button class="primary space">${tr("Save changes", "सेव करें")}</button></form>`;
  $("modal").showModal();
}
function subjects3() {
  const a = terms(),
    s = student();
  page(
    studentTitle(view),
    tr(
      "Save the same subject and semester again to update it. Overall profile attendance stays separate.",
      "बदलने के लिए उसी नाम और सेमेस्टर से फिर सेव करें। प्रोफ़ाइल की उपस्थिति अलग रहेगी।",
    ),
    "",
    `<div class="grid"><div class="card"><h2>${tr("Subject records", "विषयों की जानकारी")}</h2>
 ${
   a.length
     ? semesters(a)
         .reverse()
         .map((sem) => {
           let list = a.filter((r) => r.sem === sem);
           return (
             '<div class="space">' +
             badge(
               tr("Semester ", "सेमेस्टर ") + sem + " · SGPA " + weighted(list),
             ) +
             "</div>" +
             list
               .map(
                 (r) =>
                   `<div class="row record3"><div><b>${esc(r.title)} · ${r.marks}/100</b><br><small>${tr("Attendance", "उपस्थिति")} ${r.attended}/${r.total} · ${r.credits} ${tr("credits", "क्रेडिट")}</small></div>${S.own ? button(tr("Edit", "बदलें"), "subject3:" + r.id, "tiny") + button(tr("Remove", "हटाएं"), "removeSubject:" + r.id, "tiny danger") : ""}</div>`,
               )
               .join("")
           );
         })
         .join("") +
       "<p>" +
       tr("Demo CGPA", "उदाहरण CGPA") +
       " " +
       weighted(a) +
       "</p>"
     : "<p>" + tr("No subjects yet.", "कोई विषय नहीं जोड़ा गया।") + "</p>"
 }
 </div>${
   S.own
     ? `<form id="subject" class="card"><h2>${tr("Add or update a subject", "विषय जोड़ें या बदलें")}</h2><div class="fields">
 ${input(tr("Subject name", "विषय"), "title")}${num(tr("Semester", "सेमेस्टर"), "sem", s.sem, 12, 1, 1)}${num(tr("Marks / 100", "अंक / 100"), "marks", "")}${num(tr("Credits", "क्रेडिट"), "credits", 4, 20, 0.5)}${num(tr("Classes attended", "उपस्थित क्लास"), "attended", "", 5000, 0, 1)}${num(tr("Total classes", "कुल क्लास"), "total", "", 5000, 1, 1)}</div><button class="primary space">${tr("Save subject", "विषय सेव करें")}</button></form>`
     : "<p>" +
       tr(
         "Ask your teacher to update these records.",
         "बदलाव के लिए शिक्षक से संपर्क करें।",
       ) +
       "</p>"
 }</div>`,
  );
}
function attendance3() {
  const a = nowSubjects(),
    total = a.reduce((n, r) => n + r.total, 0),
    att = a.reduce((n, r) => n + r.attended, 0);
  page(
    studentTitle(view),
    tr(
      "Use exact class counts to check your next step.",
      "सही नतीजे के लिए क्लास की संख्या भरें।",
    ),
    goBtn("Subjects", studentTitle("Subjects")),
    `<div class="grid"><div class="card" id="att3"><h2>${tr("Attendance calculator", "उपस्थिति कैलकुलेटर")}</h2><p>${total ? tr("Filled from this semester’s subjects.", "इस सेमेस्टर के विषयों से भरा गया।") : tr("Example values. Replace them with your own.", "ये उदाहरण हैं। अपने अंक भरें।")}</p><div class="fields space">${num(tr("Classes attended", "उपस्थित क्लास"), "p", total ? att : 32, 5000000, 0, 1)}${num(tr("Classes held", "कुल क्लास"), "n", total || 50, 5000000, 1, 1)}${num(tr("Target %", "लक्ष्य %"), "t", 75, 100, 1)}</div><div class="note" role="status" id="attOut"></div></div>
 <div class="card"><h2>${tr("By subject", "विषय के अनुसार")}</h2>${a.map((r) => meter3(esc(r.title), +((100 * r.attended) / r.total).toFixed(1)).replace("/100", "%")).join("") || "<p>" + tr("No subjects in the current semester.", "इस सेमेस्टर में कोई विषय नहीं है।") + "</p>"}</div></div>`,
  );
  const box = $("att3");
  box.oninput = () => {
    const [p, n, t] = [...box.querySelectorAll("input")].map(
      (x) => x.valueAsNumber,
    );
    $("attOut").textContent =
      box.querySelector(":invalid") || p > n
        ? tr(
            "Check the counts. Attended cannot exceed held.",
            "संख्या जांचें। उपस्थित क्लास कुल से ज़्यादा नहीं हो सकती।",
          )
        : ((100 * p) / n).toFixed(2) +
          "% · " +
          (100 * p >= n * t
            ? tr("Target reached.", "लक्ष्य पूरा हुआ।")
            : t === 100
              ? tr(
                  "100% is no longer possible with a missed class.",
                  "अनुपस्थिति के बाद 100% संभव नहीं।",
                )
              : tr(
                  "Attend the next " +
                    Math.ceil((n * t - p * 100) / (100 - t) - 1e-9) +
                    " classes in a row.",
                  "अगली " +
                    Math.ceil((n * t - p * 100) / (100 - t) - 1e-9) +
                    " क्लास लगातार करें।",
                ));
  };
  box.oninput();
}
function progress3() {
  const sems = semesters(terms());
  page(
    studentTitle(view),
    tr(
      "Compare saved estimates and average marks by semester.",
      "सेव किए अनुमान और सेमेस्टर के औसत अंक देखें।",
    ),
    goBtn("Prediction", studentTitle("Prediction"), "primary"),
    `<div class="grid"><div class="card"><h2>${tr("Prediction history", "पुराने अनुमान")}</h2>${history3(S.history)}</div><div class="card"><h2>${tr("Semester averages", "सेमेस्टर औसत")}</h2>${
      sems
        .map((sem) =>
          meter3(
            tr("Semester ", "सेमेस्टर ") + sem,
            average(
              terms()
                .filter((r) => r.sem === sem)
                .map((r) => r.marks),
            ),
          ),
        )
        .join("") || goBtn("Subjects", studentTitle("Subjects"))
    }</div></div>`,
  );
}
function plan3() {
  const a = nowSubjects(),
    v = student().features,
    topics = a.length
      ? a.map((r) => esc(r.title))
      : tr(
          ["Revision", "Practice", "Mock test"],
          ["दोहराना", "अभ्यास", "मॉक टेस्ट"],
        );
  const days = tr(
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    ["सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि", "रवि"],
  );
  const tasks = tr(
    [
      "Review notes",
      "Solve 3 questions",
      "Check your mistakes",
      "Explain a topic",
      "Timed quiz",
      "Past paper",
      "Weekly review",
    ],
    [
      "नोट्स दोहराएं",
      "3 सवाल बनाएं",
      "गलतियां जांचें",
      "एक विषय समझाएं",
      "समय लगाकर टेस्ट दें",
      "पुराना पेपर हल करें",
      "हफ़्ते की समीक्षा करें",
    ],
  );
  page(
    studentTitle(view),
    tr(
      "A suggested week, starting with your lowest current mark.",
      "सबसे कम अंक वाले विषय से शुरू होने वाला साप्ताहिक सुझाव।",
    ),
    goBtn("Subjects", studentTitle("Subjects")),
    '<div class="card">' +
      days
        .map(
          (day, i) =>
            `<div class="row record3"><div><b>${day} · ${topics[i % topics.length]}</b><p>${tasks[i]}</p></div>${badge(Math.round(Math.min(2, Math.max(0.5, v[1])) * 60) + tr(" min", " मिनट"))}</div>`,
        )
        .join("") +
      "</div>",
  );
}
function assistant3() {
  const s = student(),
    w = nowSubjects()[0];
  const q = tr(
    [
      "What should I revise?",
      "How can I improve attendance?",
      "What do predicted marks mean?",
      "How should I practise?",
    ],
    [
      "क्या दोहराऊँ?",
      "उपस्थिति कैसे बढ़ाऊँ?",
      "अनुमानित अंक का मतलब क्या है?",
      "अभ्यास कैसे करूँ?",
    ],
  );
  const a = [
    w
      ? esc(w.title) +
        " · " +
        w.marks +
        "/100. " +
        tr(
          "Redo two missed questions, then try them again tomorrow.",
          "दो गलत सवाल फिर हल करें और कल दोबारा कोशिश करें।",
        )
      : tr(
          "Add your subjects to find your lowest mark.",
          "सबसे कम अंक देखने के लिए विषय जोड़ें।",
        ),
    s.features[0] +
      "% · " +
      tr(
        "Enter lecture counts in Attendance to calculate your next goal.",
        "उपस्थिति में अपनी क्लास की संख्या डालें और अगला लक्ष्य देखें।",
      ),
    s.score +
      "/100 · " +
      tr(
        "This is an estimate based on a simulated dataset. It is not an official grade.",
        "यह उदाहरण डेटा पर आधारित अनुमान है। यह आधिकारिक अंक नहीं है।",
      ),
    s.features[10] < 65
      ? tr(
          "Take a short mock test and log your errors.",
          "छोटा मॉक टेस्ट दें और गलतियाँ लिखें।",
        )
      : tr(
          "Try a timed paper and review the hardest two questions.",
          "समय लगाकर पेपर हल करें और दो सबसे कठिन सवाल दोहराएं।",
        ),
  ];
  page(
    studentTitle(view),
    tr(
      "Select a question for a rule-based suggestion.",
      "अपने अंकों के अनुसार सुझाव के लिए सवाल चुनें।",
    ),
    "",
    '<div class="card">' +
      q
        .map(
          (v, i) =>
            `<details ${i === 0 ? "open" : ""}><summary>${v}</summary><p>${a[i]}</p></details>`,
        )
        .join("") +
      '<div class="actions space">' +
      goBtn("Attendance", studentTitle("Attendance")) +
      goBtn("Planner", studentTitle("Planner"), "primary") +
      "</div></div>",
  );
}
function calc3() {
  page(
    studentTitle(view),
    tr(
      "Change the examples to use your own values.",
      "उदाहरण की जगह अपनी जानकारी डालें।",
    ),
    goBtn("Attendance", studentTitle("Attendance")),
    `<div class="grid" id="math3"><div class="card"><h2>${tr("Marks needed", "कितने अंक चाहिए")}</h2><div class="fields">${num(tr("Marks earned", "मिले अंक"), "e", 240, 100000)}${num(tr("Maximum so far", "अब तक के कुल अंक"), "m", 300, 100000, 1)}${num(tr("Remaining marks", "बाकी अंक"), "l", 200, 100000, 1)}${num(tr("Target %", "लक्ष्य %"), "pct", 85)}</div><div class="note" id="needed"></div></div><div class="card"><h2>SGPA / CGPA</h2><p>${tr("Enter grade points or semester GPAs out of 10 and matching credits, separated by commas.", "10 में से ग्रेड पॉइंट या सेमेस्टर GPA और उनके क्रेडिट कॉमा से अलग करके लिखें।")}</p>${input(tr("Points", "अंक"), "points", "8,7,9")}${input(tr("Credits", "क्रेडिट"), "credits", "4,3,4")}<div class="note" id="grade3"></div></div></div>`,
  );
  const box = $("math3");
  box.oninput = () => {
    const [e, m, l, p] = [...box.querySelectorAll("[type=number]")].map(
      (i) => i.valueAsNumber,
    );
    const need = Math.max(0, Math.ceil(((m + l) * p) / 100 - e - 1e-9));
    $("needed").textContent =
      box.querySelector("[type=number]:invalid") || e > m
        ? tr("Check the marks.", "अंक जांचें।")
        : need > l
          ? tr(
              "Target exceeds available marks.",
              "बचे अंकों में यह लक्ष्य संभव नहीं।",
            )
          : tr(
              "You need " + need + " out of " + l + ".",
              l + " में से " + need + " अंक चाहिए।",
            );
    const [a, b] = [...box.querySelectorAll("[type=text]")].map((i) =>
      i.value.split(",").map((s) => (s.trim() ? +s : NaN)),
    );
    $("grade3").textContent =
      a.length === b.length &&
      a.every((x) => x >= 0 && x <= 10) &&
      b.every((x) => x > 0 && Number.isFinite(x))
        ? "GPA · " +
          (
            a.reduce((sum, x, i) => sum + x * b[i], 0) /
            b.reduce((s, x) => s + x, 0)
          ).toFixed(2)
        : tr("Check the two lists.", "दोनों सूचियां जांचें।");
  };
  box.oninput();
}
function reports3() {
  page(
    studentTitle(view),
    tr(
      "Downloads contain your own records. Reports are in English.",
      "डाउनलोड में आपकी जानकारी होगी। रिपोर्ट अंग्रेज़ी में है।",
    ),
    "",
    '<div class="card"><h2>' +
      esc(student().name) +
      "</h2><p>" +
      tr(
        "Academic details, subjects and saved estimates.",
        "प्रोफ़ाइल, विषय और सेव किए अनुमान।",
      ) +
      '</p><div class="actions space">' +
      button("Download PDF", "pdf:one", "primary") +
      button("Download Excel", "excel:one") +
      "</div></div>",
  );
}
function settings3() {
  page(
    studentTitle(view),
    esc(S.me.username),
    button(tr("Sign out", "लॉग आउट"), "logout"),
    '<form class="card" id="profile"><div class="fields">' +
      input(tr("Display name", "दिखने वाला नाम"), "display", S.me.display) +
      input(
        tr("Current password", "मौजूदा पासवर्ड"),
        "current",
        "",
        "password",
      ) +
      input(
        tr("New password (optional)", "नया पासवर्ड (वैकल्पिक)"),
        "new",
        "",
        "password",
        "minlength=8",
      ) +
      '</div><button class="primary space">' +
      tr("Save changes", "सेव करें") +
      "</button></form>",
  );
}
function guide3() {
  const paths = [
    "Students",
    "Prediction",
    "Analytics",
    "Subjects",
    "Attendance",
    "Reports",
  ];
  const lines = tr(
    [
      "Check your semester and marks. If your teacher created the account, ask them to change your profile.",
      "Review three short steps. Use the i buttons for examples. Try demo values without changing your profile.",
      "Save a prediction first. Use Try again to compare a different routine. Your last saved target appears on Home.",
      "Enter marks, credits and lecture counts. A new entry with the same name and semester updates that subject.",
      "Use exact counts to see how many future classes you need. The subject total is separate from profile attendance.",
      "Download a PDF or spreadsheet of your records.",
    ],
    [
      "सेमेस्टर और अंक जांचें। शिक्षक ने खाता बनाया है तो बदलाव उनसे करवाएं।",
      "तीन छोटे चरण भरें। i से उदाहरण देखें। डेमो भरने से प्रोफ़ाइल नहीं बदलती।",
      "पहले अनुमान सेव करें। फिर देखें से बदलाव आज़माएं। आखिरी लक्ष्य होम पर दिखेगा।",
      "विषय के अंक, क्रेडिट और क्लास भरें। समान नाम और सेमेस्टर से दोबारा सेव करने पर रिकॉर्ड बदल जाएगा।",
      "कितनी क्लास करनी हैं, यह जानने के लिए सही संख्या डालें। विषय का कुल प्रोफ़ाइल की उपस्थिति से अलग है।",
      "अपनी रिपोर्ट PDF या Excel में डाउनलोड करें।",
    ],
  );
  page(
    studentTitle(view),
    tr("Pick a task to get started.", "शुरू करने के लिए नीचे से चुनें।"),
    button(tr("Replay tour", "गाइड फिर देखें"), "tour3", "primary"),
    '<div class="grid">' +
      paths
        .map(
          (k, i) =>
            '<div class="card"><h2>' +
            (i + 1) +
            ". " +
            studentTitle(k) +
            "</h2><p>" +
            lines[i] +
            "</p>" +
            goBtn(k, tr("Open →", "खोलें →"), "text3") +
            "</div>",
        )
        .join("") +
      "</div>",
  );
}
function teacher3() {
  const list = S.students.filter((s) => flag(s) !== "On track");
  page(
    "Teacher workspace",
    "Review attendance, update subject records and discuss estimates.",
    button("Add student", "edit:0", "primary") +
      goBtn("Subjects", "Record marks"),
    '<div class="grid four">' +
      [
        ["Students", S.students.length, "Students"],
        ["To review", list.length, "Risk"],
        ["Subject entries", S.subjects.length, "Subjects"],
        ["Saved predictions", S.history.length, "History"],
      ]
        .map(([l, v, k]) =>
          goBtn(
            k,
            ico3(k) +
              "<div><strong>" +
              v +
              "</strong><small>" +
              l +
              "</small></div>",
            "tile3",
          ),
        )
        .join("") +
      '</div><div class="card space"><h2>Review with students</h2><p>Estimated marks below 55 or attendance below 65%. Use for practice only.</p>' +
      roster(list) +
      '</div><div class="card space"><h2>Latest scenarios</h2>' +
      historyTable(S.history.slice(0, 6)) +
      "</div>",
  );
}
function phoneBox() {
  return `<div class="pairBox"><b>${tr("Scan to open on your phone", "फ़ोन पर खोलने के लिए स्कैन करें")}</b><img width="176" height="176" alt="Wi-Fi QR" src="/qr.png"><small>${esc(access.phone)}<br>${tr("Pairing code", "कनेक्शन कोड")} · ${esc(access.pin)}</small><p>${tr("Student demo only. Use private Wi-Fi and fictional details.", "केवल छात्र डेमो। निजी वाई-फ़ाई और उदाहरण डेटा इस्तेमाल करें।")}</p></div>`;
}
function openQR() {
  $("modal").innerHTML = phoneBox() + button(tr("Close", "बंद करें"), "close");
  $("modal").showModal();
}
async function pairScreen() {
  $("root").innerHTML =
    `<div class="auth"><div><div class="intro">${brand}<h1>Student access</h1></div><form class="card" id="pairForm"><h2>Connect to GradeLab</h2><p style="color:var(--soft)">Enter the code shown on the laptop. Use fictional data and a demo password on private Wi-Fi.</p>${input("Pairing code · लैपटॉप का कोड", "pin")}<button class="primary space">Connect</button><p id="help"></p></form></div></div>`;
  const f = $("pairForm");
  f.onsubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await fetch("/pair", {
      method: "POST",
      headers: { "X-GradeLab": "local", "Content-Type": "application/json" },
      body: JSON.stringify({ pin: f.elements.pin.value }),
    });
    if (res.ok) location.replace("/");
    else $("help").textContent = "Please check the code on your laptop.";
  };
  if (location.hash.startsWith("#join=")) {
    f.elements.pin.value = location.hash.slice(6);
    history.replaceState(null, "", "/");
    f.requestSubmit();
  }
}

function friendlyHindi(message) {
  if (/Incorrect username/.test(message))
    return "यूज़रनेम या पासवर्ड सही नहीं है।";
  if (/Username unavailable/.test(message))
    return "यह यूज़रनेम पहले से लिया गया है। दूसरा चुनें।";
  if (/Enrollment already/.test(message))
    return "यह एनरोलमेंट पहले से दर्ज है। लॉग इन करें या एडमिन से संपर्क करें।";
  if (/DEMO-/.test(message))
    return "DEMO- से शुरू होने वाला एनरोलमेंट नहीं चुनें।";
  if (/password/i.test(message))
    return "पासवर्ड जांचें। कम से कम 8 अक्षर डालें।";
  return message;
}
