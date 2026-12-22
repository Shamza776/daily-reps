// Quiz lessons with rewards: 5 or 10-question lessons, XP, combos, levels, a gentle daily nudge and badges.
// The quiz is optional: skipping it never counts against a day.
// Results live in S.quiz, one record per calendar day: {xp, n, r, l, p, best, qa:{questionId: 1|0}, t}.
// Everything else (totals, level, streak, badges, mastery) is worked out from those records,
// so it syncs across devices with the same newest-record-wins merge as the rest of the app.
{
const R = window.Reps, LEARN = window.LEARN || [];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const pad = n => String(n).padStart(2, "0");
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dkey(new Date());

const NUDGE = 5, STRETCH = 10;  // the daily nudge: try 5 questions, 10 if you're up for it
const XP = { right: 10, retry: 5, combo: 5, lesson: 10, perfect: 20 };
const LEVELS = ["Curious Beginner", "Prompt Tinkerer", "Token Counter", "Embedding Explorer", "Retrieval Wrangler",
  "Eval Detective", "Tool Wielder", "Agent Builder", "Attention Expert", "Fine-tune Crafter", "Pipeline Pilot",
  "System Designer", "Production Shipper", "AI Engineer", "Senior AI Engineer", "Staff AI Engineer"];
const need = n => 25 * n * (n - 1);           // total XP to reach level n (1-based): 0, 50, 150, 300, 500…
const levelOf = xp => { let n = 1; while (xp >= need(n + 1)) n++; return n; };

// Every question gets a stable id: "<week>-<position>".
const ALL = [];
LEARN.forEach((w, wi) => {
  (w.quiz || []).forEach((q, qi) => ALL.push({ id: wi + "-" + qi, w: wi, q }));
  (w.gen || []).forEach(q => ALL.push({ id: q[4], w: wi, q }));   // generated coding-pattern questions (quizbank2.js)
});
const byId = Object.fromEntries(ALL.map(x => [x.id, x]));

const Q = () => { const S = R.state(); if (!S.quiz || typeof S.quiz !== "object") S.quiz = {}; return S.quiz; };
function stats() {
  const qz = Q(), hist = {};
  let xp = 0, lessons = 0, perfect = 0, best = 0, answered = 0, right = 0;
  for (const k of Object.keys(qz).sort()) {
    const d = qz[k]; xp += d.xp || 0; lessons += d.l || 0; perfect += d.p || 0; best = Math.max(best, d.best || 0);
    answered += d.n || 0; right += d.r || 0;
    for (const [id, ok] of Object.entries(d.qa || {})) { const h = hist[id] || (hist[id] = { right: 0, wrong: 0, last: null }); ok ? h.right++ : h.wrong++; h.last = ok; }
  }
  const mastered = Object.values(hist).filter(h => h.right >= 2 && h.last).length;
  // No streak to lose: count the days you answered at least 5 questions, this week (Mon to Sun) and in total.
  const monday = new Date(); monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const mondayKey = dkey(monday);
  let weekDays = 0, quizDays = 0;
  for (const [k, x] of Object.entries(qz)) if ((x.n || 0) >= NUDGE) { quizDays++; if (k >= mondayKey) weekDays++; }
  const weekDone = LEARN.some((w, wi) => (w.quiz || []).length && (w.quiz || []).every((_, qi) => { const h = hist[wi + "-" + qi]; return h && h.right >= 2 && h.last; }));
  return { xp, lessons, perfect, best, answered, right, hist, mastered, weekDays, quizDays, weekDone, todayXp: (qz[today()] || {}).xp || 0, todayN: (qz[today()] || {}).n || 0, todayL: (qz[today()] || {}).l || 0 };
}

const BADGES = [
  ["first", "🌱", "First steps", "Finish your first lesson", s => s.lessons >= 1],
  ["flawless", "💎", "Flawless", "Get every question right in a lesson", s => s.perfect >= 1],
  ["fire", "🔥", "On fire", "Answer 5 in a row correctly", s => s.best >= 5],
  ["streak3", "📅", "Good week", "Answer 5+ questions on 3 days in one week", s => s.weekDays >= 3],
  ["streak10", "🗓️", "Habit formed", "Answer 5+ questions on 10 different days", s => s.quizDays >= 10],
  ["xp100", "⭐", "Century", "Earn 100 XP", s => s.xp >= 100],
  ["xp500", "🌟", "High flyer", "Earn 500 XP", s => s.xp >= 500],
  ["xp1500", "🚀", "Liftoff", "Earn 1,500 XP", s => s.xp >= 1500],
  ["lessons10", "📚", "Regular", "Finish 10 lessons", s => s.lessons >= 10],
  ["master10", "🧠", "Sharp mind", "Master 10 questions (right twice)", s => s.mastered >= 10],
  ["master60", "🏛️", "Half the bank", "Master 60 questions", s => s.mastered >= 60],
  ["topic", "🏆", "Topic master", "Master every question in one week's topic", s => s.weekDone]
];
const earned = s => BADGES.filter(b => b[4](s)).map(b => b[0]);

// ---- The card on the Today tab ----
function card() {
  const box = $("quiz"); if (!box) return;
  if (!ALL.length) { box.hidden = true; return; }
  box.hidden = false;
  const s = stats(), lv = levelOf(s.xp), lo = need(lv), hi = need(lv + 1), got = new Set(earned(s));
  const n = s.todayN, target = n >= NUDGE ? STRETCH : NUDGE, goalPct = Math.min(100, Math.round(n / target * 100));
  const nudge = n >= STRETCH ? "🎉 You did 10 today. That's plenty, enjoy the rest of your day."
    : n >= NUDGE ? `Nice, ${n} done. Fancy ${STRETCH - n} more to make it 10?`
    : n ? `${n} answered. ${NUDGE - n} more makes today's 5.`
    : "Optional, whenever you like. Today's nudge: just 5 questions, about 3 minutes.";
  box.innerHTML = `
    <div class="qhead"><h3>Quiz</h3><span class="qstreak" title="Days this week you answered 5 or more">📅 ${s.weekDays} quiz day${s.weekDays == 1 ? "" : "s"} this week</span></div>
    <p class="nudge">${nudge}</p>
    <div class="lvl"><b>Level ${lv}</b> · ${esc(LEVELS[Math.min(lv - 1, LEVELS.length - 1)])}<span>${s.xp} XP · ${hi - s.xp} to level ${lv + 1}</span></div>
    <div class="bar" aria-label="Level progress"><i style="width:${Math.round((s.xp - lo) / (hi - lo) * 100)}%"></i></div>
    <div class="goal"><span>Today</span><div class="bar small${goalPct >= 100 ? " done" : ""}"><i style="width:${goalPct}%"></i></div><span>${n}/${target} questions</span></div>
    <div class="acts"><button class="btn" id="qStart5">Quick 5</button><button class="btn alt" id="qStart10">Go for 10</button><button class="btn alt" id="qStart0">Keep going ∞</button></div>
    <p class="hint" style="margin:0 0 8px">${s.mastered} of ${ALL.length} mastered (right on 2 days)${s.answered ? ` · ${Math.round(s.right / s.answered * 100)}% right overall` : ""}</p>
    <div class="badges">${BADGES.map(b => `<span class="badge${got.has(b[0]) ? " on" : ""}" title="${esc(b[2] + ": " + b[3])}"><i>${b[1]}</i><small>${esc(b[2])}</small></span>`).join("")}</div>`;
  $("qStart5").onclick = () => start(NUDGE);
  $("qStart10").onclick = () => start(STRETCH);
  $("qStart0").onclick = () => start(0);
}

// ---- Picking questions ----
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Never repeat a question while there are ones you haven't seen. Order of preference:
// missed last time (but not already today) > never seen (this week's topic, then earlier weeks, then later weeks)
// > seen but not mastered > mastered > anything already asked today or in this session.
function pick(n, skip) {
  const w = Math.min(R.week(), LEARN.length - 1), { hist } = stats();
  const asked = new Set([...Object.keys((Q()[today()] || {}).qa || {}), ...(skip || [])]);
  const score = x => {
    const h = hist[x.id], r = Math.random();
    if (asked.has(x.id)) return 9 + r;
    if (h && h.last === false) return 0 + r;
    if (!h) return 1 + (x.w === w ? 0 : x.w < w ? 1 : 2) + r;
    if (h.right >= 2 && h.last) return 6 + r;
    return 4 + r;
  };
  const set = ALL.map(x => [score(x), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(p => p[1]);
  return shuffle(set).map(x => {
    const order = shuffle([0, 1, 2, 3]);
    return { id: x.id, w: x.w, text: x.q[0], opts: order.map(i => x.q[1][i]), ans: order.indexOf(x.q[2]), why: x.q[3], retry: false };
  });
}

// ---- A lesson ----
let L = null;
let lastSize = NUDGE;
// size 0 means "keep going": questions keep coming until you press ✕.
function start(size) {
  size = size == null ? lastSize : size; lastSize = size;
  const before = stats(), endless = size === 0;
  L = { endless, qs: pick(endless ? 10 : size), i: 0, total: endless ? 0 : size, done: 0, xp: 0, right: 0, firstTry: 0, combo: 0, best: 0, missed: new Set(), before, answered: false };
  $("lesson").hidden = false; document.body.classList.add("locked");
  show();
}
function close() { $("lesson").hidden = true; document.body.classList.remove("locked"); L = null; R.render(); }
function record(id, ok, xpGain) {
  const qz = Q(), k = today(), d = qz[k] || (qz[k] = { xp: 0, n: 0, r: 0, l: 0, p: 0, best: 0, qa: {} });
  d.xp += xpGain; d.n++; if (ok) d.r++; d.qa = { ...d.qa, [id]: ok ? 1 : 0 }; d.best = Math.max(d.best || 0, L.combo); d.t = Date.now();
  R.commit(true);
}
function show() {
  const q = L.qs[L.i];
  L.answered = false;
  $("lsBar").style.width = barW() + "%"; $("lsCount").textContent = L.endless ? `${L.done} answered` : `${L.done}/${L.total}`;
  $("lsCombo").textContent = L.combo >= 2 ? `🔥 ${L.combo} in a row` : "";
  $("lsBody").innerHTML = `${q.retry ? `<p class="again">Let's try this one again</p>` : ""}<p class="lq">${esc(q.text)}</p>
    <div class="opts big">${q.opts.map((o, j) => `<button data-o="${j}">${esc(o)}</button>`).join("")}</div>`;
  $("lsFoot").className = "lfoot"; $("lsFoot").innerHTML = "";
  $("lsBody").querySelector("button").focus({ preventScroll: true });
}
function answer(j) {
  if (L.answered) return; L.answered = true;
  const q = L.qs[L.i], ok = j === q.ans;
  const btns = $("lsBody").querySelectorAll("[data-o]");
  btns.forEach((b, k) => { b.disabled = true; if (k === q.ans) b.classList.add("right"); else if (k === j) b.classList.add("wrong"); });
  let gain = 0, extra = "";
  if (ok) {
    L.combo++; L.best = Math.max(L.best, L.combo); L.right++;
    gain = q.retry ? XP.retry : XP.right; if (!q.retry) L.firstTry++;
    if (L.combo > 0 && L.combo % 3 === 0) { gain += XP.combo; extra = ` · ${L.combo} in a row, +${XP.combo} bonus!`; burst(14); }
    L.done++;
  } else {
    L.combo = 0;
    if (!q.retry) { L.missed.add(q.id); L.qs.push({ ...q, retry: true }); }  // ask it again at the end
    else L.done++;
  }
  L.xp += gain;
  record(q.id, ok, gain);
  const praise = ["Nice!", "Correct!", "Great job!", "Spot on!", "You got it!"][Math.floor(Math.random() * 5)];
  $("lsFoot").className = "lfoot " + (ok ? "good" : "bad");
  $("lsFoot").innerHTML = `<div><b>${ok ? `${praise} +${gain} XP${extra}` : q.retry ? "Not this time. Moving on." : "Not quite. You'll see it again at the end."}</b>
    <p>${ok ? "" : `Answer: ${esc(q.opts[q.ans])}. `}${esc(q.why)}</p>
    <p><button class="ask" data-ask="${esc(`I'm studying AI engineering. Quiz question: "${q.text}" The correct answer is "${q.opts[q.ans]}"${ok ? "" : ` and I chose "${q.opts[j]}"`}. Explain why, with a simple example, and give me one follow-up question to check I understand.`)}">Ask Claude about this</button><span class="askmsg"></span></p></div><button class="btn" id="lsNext">Continue</button>`;
  $("lsBar").style.width = barW() + "%"; $("lsCount").textContent = L.endless ? `${L.done} answered` : `${L.done}/${L.total}`;
  $("lsCombo").textContent = L.combo >= 2 ? `🔥 ${L.combo} in a row` : "";
  $("lsNext").focus({ preventScroll: true });
}
function next() {
  if (L.endless && L.i >= L.qs.length - 2) L.qs = L.qs.concat(pick(10, L.qs.map(q => q.id)));
  if (L.i < L.qs.length - 1) { L.i++; show(); return; }
  finish();
}
const barW = () => L.endless ? (L.done % 10) * 10 : Math.round(L.done / L.total * 100);
function finish() {
  if (L.endless) L.total = L.done;
  if (!L.total) { close(); return; }
  const perfect = L.firstTry === L.total && L.total >= NUDGE;
  const bonus = XP.lesson + (perfect ? XP.perfect : 0);
  const qz = Q(), d = qz[today()];
  d.xp += bonus; d.l = (d.l || 0) + 1; if (perfect) d.p = (d.p || 0) + 1; d.t = Date.now();
  L.xp += bonus;
  R.commit(true);
  const after = stats(), gotBefore = new Set(earned(L.before)), fresh = BADGES.filter(b => b[4](after) && !gotBefore.has(b[0]));
  const lvBefore = levelOf(L.before.xp), lvAfter = levelOf(after.xp);
  const hit = c => L.before.todayN < c && after.todayN >= c;
  $("lsBar").style.width = "100%"; $("lsCombo").textContent = "";
  $("lsBody").innerHTML = `<div class="done">
    <div class="trophy">${perfect ? "💎" : "🎉"}</div>
    <h2>${perfect ? "Perfect lesson!" : "Lesson complete!"}</h2>
    <div class="tiles"><div><b>+${L.xp}</b><span>XP earned</span></div><div><b>${Math.round(L.firstTry / L.total * 100)}%</b><span>right first try</span></div><div><b>${L.best}</b><span>best combo</span></div></div>
    ${lvAfter > lvBefore ? `<p class="up">⬆️ Level up! You're now level ${lvAfter}: <b>${esc(LEVELS[Math.min(lvAfter - 1, LEVELS.length - 1)])}</b></p>` : ""}
    ${hit(STRETCH) ? `<p class="up">🎯 10 questions today. Brilliant consistency.</p>` : hit(NUDGE) ? `<p class="up">🎯 Today's nudge done: 5 questions. That's a quiz day, ${after.weekDays} this week.</p>` : ""}
    ${fresh.map(b => `<p class="up">${b[1]} New badge: <b>${esc(b[2])}</b>. ${esc(b[3])}.</p>`).join("")}
  </div>`;
  $("lsFoot").className = "lfoot"; $("lsFoot").innerHTML = `<button class="btn alt" id="lsDone">Done</button><button class="btn" id="lsMore">${L.endless ? "Keep going" : "Another lesson"}</button>`;
  burst(perfect || fresh.length || lvAfter > lvBefore ? 90 : 50);
}

// Confetti, skipped for people who prefer reduced motion.
function burst(n) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = $("confetti"), cols = ["#f7e463", "#4fc1c6", "#3b4fd8", "#e8452c", "#eef1ff"];
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i");
    s.style.left = Math.random() * 100 + "vw"; s.style.background = cols[i % cols.length];
    s.style.animationDuration = 1.2 + Math.random() * 1.3 + "s"; s.style.animationDelay = Math.random() * .3 + "s";
    s.style.setProperty("--x", (Math.random() * 160 - 80) + "px"); s.style.setProperty("--r", Math.random() * 720 + "deg");
    box.appendChild(s); setTimeout(() => s.remove(), 3000);
  }
}

$("lesson").addEventListener("click", e => {
  const o = e.target.closest("[data-o]"); if (o && !o.disabled) { answer(+o.dataset.o); return; }
  if (e.target.id === "lsNext") next();
  else if (e.target.id === "lsDone") close();
  else if (e.target.id === "lsMore") start();
});
$("lsClose").addEventListener("click", () => {
  if (!L) return;
  if (L.endless) { if ($("lsDone")) close(); else finish(); return; }   // keep going: ✕ ends the run and shows your results
  if (L.done === 0 || $("lsDone") || confirm("Quit this lesson? XP you've earned so far is kept.")) close();
});
addEventListener("keydown", e => {
  if (!L || $("lesson").hidden) return;
  if (e.key === "Escape") $("lsClose").click();
  else if (/^[1-4]$/.test(e.key) && !L.answered) answer(+e.key - 1);
  else if (e.key === "Enter" && L.answered && $("lsNext")) { e.preventDefault(); next(); }
});

window.Quiz = { card };
card();
}
