// AI & Mechatronics Hub — functions: sessions
// Classic script: shares global scope with the other files; load order is set in index.html.

function renderAtt() {
  $("att").innerHTML = SESSIONS.map(s => `
    <div class="att-row ${s.n === curSess ? "on" : ""}" data-sess="${s.n}" role="button" tabindex="0" aria-label="Session ${s.n}: ${s.att} attended, ${s.exc} excused, ${s.abs} absent">
      <span class="lab">S${s.n} · ${fmtDate(s.date, { day: "numeric", month: "short" })}</span>
      <span class="bar"><span class="c-att" style="width:${s.att / REGISTERED * 100}%" title="Attended ${s.att}"></span><span class="c-exc" style="width:${s.exc / REGISTERED * 100}%" title="Excused ${s.exc}"></span><span class="c-abs" style="width:${s.abs / REGISTERED * 100}%" title="Absent ${s.abs}"></span></span>
      <span class="num">${s.att}/${REGISTERED}</span>
    </div>`).join("");
}
function layoutState(s) {
  const L = LAYOUT[s.key];
  if (L?.locked) return `<span class="state lock">🔒 Order locked${L.lockedAt ? " · " + new Date(L.lockedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : ""}</span>`;
  if (L?.order) return `<span class="state">● Custom order saved</span>`;
  return `<span class="state">○ Curated order</span>`;
}
function renderSession() {
  const s = SESSIONS.find(x => x.n === curSess), d = det(s), L = LAYOUT[s.key] || {};
  const ph = ordered(s), cov = coverOf(s);
  const byNames = [...new Set(s.photos.map(p => PHOTOGRAPHERS[p[3]]))].join(", ");
  const canArrange = isOwner && db && !L.locked;
  $("sess").className = "pv-sec" + (arranging ? " arranging" : "");
  $("sess").innerHTML = `
    <div class="sess-head">
      <div>
        <div class="eyebrow">Session ${s.n} of 5 · ${fmtDate(s.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
        <h3>${esc(d.topic)} ${d.draft ? `<span class="draft" title="Topic not yet confirmed by the team">unconfirmed</span>` : ""}</h3>
        ${isOwner && db ? `<div class="tools" style="margin-top:10px"><button class="btn ghost sm" id="edit-det">Edit topic &amp; speaker</button></div>
          <div class="edit-row" id="det-form" hidden><input id="in-topic" maxlength="120" value="${esc(d.topic)}" aria-label="Topic"><input id="in-speaker" maxlength="120" value="${esc(d.speaker)}" placeholder="Speaker name and role" aria-label="Speaker"><div class="tools"><button class="btn sm" id="save-det">Save</button><button class="btn ghost sm" id="cancel-det">Cancel</button></div></div>` : ""}
      </div>
      <div class="ring" aria-label="${s.att} of ${REGISTERED} attended">${ringSVG([[s.att, "var(--accent)"], [s.exc, EXC]], 40, 8)}<div><span>${s.att}<small>of ${REGISTERED} attended</small></span></div></div>
    </div>
    <div class="facts">
      <div class="fact"><div class="k">Attendance</div><div class="v">${s.att} attended · ${s.exc} excused · ${s.abs} absent</div></div>
      ${s.mentors?.length ? `<div class="fact instr"><div class="k">Instructed by</div><div class="v">${s.mentors.map((m, i) => `<button class="mname" data-mpop="s:${s.n}:${i}">${(m.ph || TEAM.find(t => t.id === m.team)?.photo) ? `<img src="${m.ph || TEAM.find(t => t.id === m.team).photo}" alt="">` : `<i>${esc(m.n.split(" ").map(w => w[0]).join("").slice(0, 2))}</i>`}<span>${esc(m.n)}</span>${s.speakerNote ? `<em class="draft">check</em>` : ""}</button>`).join("")}</div></div>` : ""}
      <div class="fact"><div class="k">Team on duty</div><div class="duty">${s.duty.map(id => { const m = TEAM.find(t => t.id === id); return m ? `<span class="duty-m" data-id="${m.id}" title="${esc(m.name)}">${avatar(m)}</span>` : ""; }).join("")}</div></div>
      ${s.pr ? `<div class="fact"><div class="k">PR on duty</div><div class="v">${esc(s.pr)}</div></div>` : ""}
      ${s.lead ? `<div class="fact"><div class="k">Events lead</div><div class="v">${chChip(s.lead)}</div></div>` : ""}
    </div>
    ${s.plan.length ? `<div class="covered"><div class="k">Covered in this session</div><ul>${s.plan.map(x => `<li>${esc(x)}</li>`).join("")}</ul>${s.plannedTopic ? `<p class="note" style="margin:8px 0 0">The minute sheet planned «${esc(s.plannedTopic)}»; the session was held as ${esc(det(s).topic.split(" · ")[0])} instead.</p>` : ""}</div>` : ""}
    <h4 style="margin-top:22px"><span>Photos · ${ph.length}</span><span class="tools">${layoutState(s)}
      ${canArrange ? (arranging
        ? `<button class="btn ghost sm" id="arr-done">Done</button><button class="btn sm" id="arr-lock">🔒 Lock this order</button>`
        : `<button class="btn ghost sm" id="arr-start">Arrange photos</button>`) : ""}
      ${isOwner && db && L.locked ? `<button class="btn ghost sm" id="arr-unlock">Unlock</button>` : ""}
    </span></h4>
    ${arranging ? `<p class="note" style="margin:-4px 0 12px">Drag tiles, or use ‹ › to move one step. ★ marks the session cover. Changes save automatically; lock when the order is final.</p>` : ""}
    <div class="gallery" id="gallery">${ph.map((p, i) => `
      <div class="ph" data-ph="${p[0]}" role="button" tabindex="0" aria-label="Photo ${i + 1} of ${ph.length}${arranging ? ", drag to move" : ", open"}">
        <img src="${thumb(p[0])}" width="${p[1]}" height="${p[2]}" alt="Session ${s.n} photo ${i + 1}" loading="lazy" decoding="async">
        ${!arranging && p[0] === cov ? `<span class="cv badge">Cover</span>` : ""}
        <span class="pos">${i + 1}</span>
        <span class="ctl"><span><button data-mv="-1" aria-label="Move earlier">‹</button></span><button class="star ${p[0] === cov ? "on" : ""}" data-cov aria-label="Use as cover">★</button><span><button data-mv="1" aria-label="Move later">›</button></span></span>
      </div>`).join("")}</div>
    ${!db ? `<p class="note">Arranging and locking photo order is available when this page is opened from its link.</p>` : ""}`;
}
function selectSession(n) {
  if (n === curSess) return;
  curSess = n; arranging = false;
  renderCircuit(); renderAtt(); renderSession();
  history.replaceState(null, "", "#projects/bootcamp/s" + n);
  $("sess").scrollIntoView({ behavior: "smooth", block: "start" });
}
function saveLayout(s, extra = {}) {
  if (!db) return;
  const ids = [...document.querySelectorAll("#gallery .ph")].map(b => b.dataset.ph);
  LAYOUT[s.key] = { ...(LAYOUT[s.key] || {}), order: ids, ...extra, at: Date.now() };
  clearTimeout(saveT);
  const body = { ...LAYOUT[s.key] };
  saveT = setTimeout(() => db.doc("layouts/" + s.key).set(body).catch(err => console.warn("save failed", err)), extra.locked !== undefined ? 0 : 600);
}
function snapDb(docs) {
  const one = path => ({ id: path.split("/").pop(), data: () => (docs[path] ? JSON.parse(JSON.stringify(docs[path])) : undefined) });
  const ro = () => Promise.reject(new Error("This is a read-only copy of the hub."));
  return {
    doc: path => ({ onSnapshot: fn => { setTimeout(() => fn(one(path)), 0); return () => {}; }, get: async () => one(path), set: ro, update: ro, delete: ro }),
    collection: col => ({ onSnapshot: fn => { setTimeout(() => fn({ docs: Object.keys(docs).filter(k => k.startsWith(col + "/") && k.split("/").length === col.split("/").length + 1).map(one) }), 0); return () => {}; } }),
  };
}
function showSnapNote() {
  if (!window.claude) return;   /* on the hub's own site (GitHub Pages) this is the real hub, not a copy */
  if (document.querySelector(".snap-note")) return;
  const b = document.createElement("div"); b.className = "snap-note"; b.setAttribute("role", "status");
  b.innerHTML = `<span>📖 Read-only copy · saved ${DB_SNAP_AT}. Sign in to Claude for live updates and the team chat.</span><button type="button" aria-label="Hide">✕</button>`;
  b.querySelector("button").onclick = () => b.remove(); document.body.appendChild(b);
}
async function initStore() {
  try {
    const claude = window.claude;
    const [d, u] = claude?.use ? await Promise.all([claude.use("db"), claude.use("user")]) : [null, null];
    isOwner = (await u?.isOwner?.()) ?? false;
    /* Visitor preview: the owner sees the hub as everyone else does (read-only, with the "Who are you?" picker) until he exits */
    try { if (isOwner && sessionStorage.getItem("hub-preview") === "1") { isOwner = false; PREVIEW = true; } } catch (e) {}
    db = d;
    if (!db) { db = snapDb(DB_SNAP); SNAP = true; isOwner = false; showSnapNote(); }
    SESSIONS.forEach(s => {
      db.doc("layouts/" + s.key).onSnapshot(snap => {
        const v = snap.data(); if (v) LAYOUT[s.key] = v; else delete LAYOUT[s.key];
        if (curView === "bootcamp" && s.n === curSess && !arranging) renderSession();
        if (curView === "bootcamp") renderCircuit();
      }, () => {});
      db.doc("sessions/" + s.key).onSnapshot(snap => {
        const v = snap.data(); if (v) DETAILS[s.key] = v; else delete DETAILS[s.key];
        if (curView === "bootcamp") { renderCircuit(); if (s.n === curSess && !arranging) renderSession(); }
      }, () => {});
    });
    subscribeAtt(); subscribeMentors(); subscribeDrive(); subscribeV26(); subscribeCal();
    if (!$("mentor-view").hidden) renderMentors(); renderMentorHome();
    if (curView === "bootcamp") renderSession();
    if (attKey()) renderAttendance(attKey());
  } catch (e) { console.warn(e); }
}
function onPointerDown(e) {
  if (!arranging) return;
  const tile = e.target.closest(".ph"); if (!tile || e.target.closest(".ctl")) return;
  e.preventDefault();
  const g = document.createElement("div"); g.className = "ghost-tile"; g.innerHTML = `<img src="${tile.querySelector("img").src}" alt="">`;
  document.body.appendChild(g);
  drag = { tile, g }; tile.classList.add("drag"); moveGhost(e);
  tile.setPointerCapture?.(e.pointerId);
}
function moveGhost(e) { drag.g.style.left = e.clientX - 60 + "px"; drag.g.style.top = e.clientY - 60 + "px"; }
function onPointerMove(e) {
  if (!drag) return;
  moveGhost(e);
  const over = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.classList?.contains("ph") && el !== drag.tile);
  if (over) {
    const r = over.getBoundingClientRect(), after = e.clientX > r.left + r.width / 2;
    over.parentNode.insertBefore(drag.tile, after ? over.nextSibling : over);
    renumber();
  }
  const body = $("pv-body"), br = body.getBoundingClientRect();
  if (e.clientY < br.top + 60) body.scrollTop -= 12; else if (e.clientY > br.bottom - 60) body.scrollTop += 12;
}
function onPointerUp() {
  if (!drag) return;
  drag.tile.classList.remove("drag"); drag.g.remove(); drag = null;
  saveLayout(SESSIONS.find(x => x.n === curSess));
}
function renumber() { document.querySelectorAll("#gallery .ph .pos").forEach((p, i) => (p.textContent = i + 1)); }
function openLB(id) {
  lbList = lbSess().list; lbI = Math.max(0, lbList.findIndex(p => p[0] === id));
  $("lb").hidden = false;
  $("lb-strip").innerHTML = lbList.map((p, i) => `<button data-lbi="${i}" aria-label="Photo ${i + 1}"><img src="${thumb(p[0])}" alt="" loading="lazy"></button>`).join("");
  showLB(); $("lb-close").focus();
}
function showLB() {
  const p = lbList[lbI], s = lbSess();
  $("lb-img").src = full(p[0]);
  $("lb-img").alt = `${s.label} photo ${lbI + 1}`;
  $("lb-cap").innerHTML = `<b>${s.label}</b> · ${lbI + 1} / ${lbList.length}${p[4] ? " · " + p[4] : ""}`;
  document.querySelectorAll("#lb-strip button").forEach((b, i) => b.classList.toggle("on", i === lbI));
  document.querySelector("#lb-strip button.on")?.scrollIntoView({ block: "nearest", inline: "center" });
  [lbList[lbI + 1], lbList[lbI - 1]].forEach(n => { if (n) new Image().src = full(n[0]); });
}
function playLB(on) {
  clearInterval(lbTimer); lbTimer = on ? setInterval(() => stepLB(1), 3500) : null;
  $("lb-play").setAttribute("aria-pressed", on); $("lb-play").textContent = on ? "❚❚ Pause" : "▶ Slideshow";
}
function closeLB() { playLB(false); $("lb").hidden = true; $("lb-img").removeAttribute("src"); }
function setHead(eyebrow, title, back) {
  $("pv-eyebrow").innerHTML = (back ? BACK : "") + `<span>${esc(eyebrow)}</span>`;
  $("pv-h").textContent = title;
}
function renderIndex() {
  setHead("IMechE ASOIU · AI & Mechatronics", "Projects", false);
  const done = PROJECTS.filter(p => p.status === "done").length, soon = PROJECTS.length - done;
  $("pv-body").innerHTML = `
    <div class="pv-sec">
      <div class="kpis kpis-light">
        <div class="kpi"><div class="v">${PROJECTS.length}</div><div class="k">projects</div></div>
        <div class="kpi"><div class="v">${done}</div><div class="k">completed</div></div>
        <div class="kpi"><div class="v">${soon}</div><div class="k">upcoming</div></div>
        <div class="kpi"><div class="v">${REGISTERED}</div><div class="k">participants reached</div></div>
        <div class="kpi"><div class="v">${totalPhotos}</div><div class="k">photos archived</div></div>
      </div>
    </div>
    <div class="pv-sec"><h4><span>All projects</span><span class="legend2">Each project opens its own space</span></h4>
      <div class="proj-grid big">${projCards()}</div>
    </div>
    <div class="pv-sec"><div class="recnote"><span>💡</span><div><b>Proposed projects moved to Recommendations</b><span class="note">Ranked by readiness, each with its own page, plan and mentors.</span></div><button class="btn ghost sm" data-go="#recs">Open recommendations ›</button></div></div>`;
}
function renderAgents() {
  const RA = AGENTS.reg, started = Date.now() >= new Date(AGENTS.s1), ended = Date.now() >= new Date(AGENTS.end);
  const stWord = ended ? "Completed" : started ? "In progress" : "Upcoming";
  setHead("Project · " + stWord, PROJECTS[1].title, true);
  const steps = [
    ["2026-11-12T19:00:00+04:00", "Registration", `${RA.n} applied in ${RA.days} days`, `${RA.acc} accepted`],
    [AGENTS.s1, "Session 1", "Lecture: understanding and building AI agents", "11:00–14:00 · individual tasks assigned"],
    ["2026-11-22T14:00:00+04:00", "Project week", "Each participant builds their own agent", "No deadline · questions in the online group", AGENTS.s2, "22 → 29 Nov"],
    [AGENTS.s2, "Session 2", "Presentations & evaluation", "7 min demo + 3 min jury Q&A · top 3 awarded"],
  ];
  const now = Date.now();
  $("pv-body").innerHTML = `
    <div class="hero hero-agents">
      <div>
        <span class="badge soon"><i></i>${stWord} · ${PROJECTS[1].range}</span>
        <div class="hero-lead">${leadChip("agents")}<span>with the whole team supporting</span></div>
        <h3>AI agents that plan, use tools and finish the job</h3>
        <p>A lecture on how agents work and how to build them, a week of individual projects, then live demos in front of a jury. Open-source tools only, no paid subscription needed.</p>
        <div class="kpis" id="countdown"></div>
      </div>
    </div>
    ${projTabs("agents", "overview")}
    <div class="pv-sec"><h4><span>Timeline</span><span class="legend2">Select a step · 12 → 29 November</span></h4>
      <div class="circuit tl" id="atl"></div>
    </div>
    <div class="pv-sec"><h4><span>At a glance</span><a class="lnk" data-go="#projects/agents/details">All details ›</a></h4><div class="facts">
      <div class="fact"><div class="k">Project lead</div><div class="v">${leadChip("agents")}</div></div>
      <div class="fact"><div class="k">Mentor</div><div class="v"><button class="mname" data-mpop="agents"><i>GG</i><span>Gadim Gadimov</span></button></div></div>
      <div class="fact"><div class="k">Format</div><div class="v">Lecture → project week → live demos</div></div>
      <div class="fact"><div class="k">Registration</div><div class="v">${RA.n} applied · ${RA.acc} accepted</div><a class="lnk" data-go="#insights/agents">See who applied ›</a></div>
      <div class="fact"><div class="k">Participants</div><div class="v">${RA.acc} accepted (planned 25–30)</div><a class="lnk" data-go="#projects/agents/attendance">Open the attendance tracker ›</a></div>
    </div></div>
    <div class="pv-sec"><h4><span>Attendance of ${ATT.agents.people.length} participants</span><span class="legend2"><span><i class="c-att"></i>Attended</span><span><i class="c-abs"></i>Absent</span></span></h4><div class="att" id="aatt"></div></div>
    <div class="pv-sec" id="asess"></div>`;
  A_STEPS = steps; renderASessions();
  tickCountdown(); clearInterval(cdTimer); cdTimer = setInterval(tickCountdown, 1000);
}
   /* 0 registration · 1 S1 · 2 project week · 3 S2 */
function aStats(i) {
  const P = ATT.agents, n = P.people.length, held = Date.now() >= new Date(P.sessions[i].date + "T00:00:00+04:00").getTime();
  const m = P.people.map(p => (p.marks || "")[i] || "-");
  return { n, held, att: m.filter(x => x === "A").length, abs: m.filter(x => x === "X" || x === "E").length, open: m.filter(x => x === "-").length };
}
/* Session 2 result: the podium, the full ranking and the day's log (from the handwritten sheet, 29 Nov) */
function aResultHTML(s) {
  const ranked = ATT.agents.people.filter(p => +p.rank).sort((a, b) => a.rank - b.rank);
  if (!ranked.length && !(s.log || []).length) return "";
  const top = ranked.filter(p => +p.rank <= 3), rest = ranked.filter(p => +p.rank > 3);
  const pod = k => { const p = top.find(x => +x.rank === k); return `<span class="nm">${p ? esc(p.name) : `<small>to be decided</small>`}</span>`; };
  return `${ranked.length ? `<div class="pv-sec" style="margin-top:22px"><h4><span>Final ranking</span><span class="legend2">${ranked.length} presenters · top 3 awarded</span></h4>
    <div class="podium"><div class="p2">${pod(2)}<span class="st">2</span></div><div class="p1">${pod(1)}<span class="st">1</span></div><div class="p3">${pod(3)}<span class="st">3</span></div></div>
    ${rest.length ? `<details style="margin-top:12px"><summary><b>Places 4–${rest[rest.length - 1].rank}</b> · ${rest.length} participants</summary><ol start="4" style="margin:8px 0 0 22px">${rest.map(p => `<li>${esc(p.name)}</li>`).join("")}</ol></details>` : ""}
  </div>` : ""}
  ${(s.log || []).length ? `<div class="covered"><div class="k">Session log</div><ul>${s.log.map(([t, a, n]) => `<li><b>${t}</b> · ${esc(a)}${n ? ` <span class="note">· ${esc(n)}</span>` : ""}</li>`).join("")}</ul></div>` : ""}`;
}
function renderASessions() {
  if (!$("atl")) return;
  const S = AGENTS.sessions, tot = ATT.agents.people.length || 1, now = Date.now(), RA = AGENTS.reg;
  $("atl").innerHTML = A_STEPS.map(([d, k, t, n, until, label], i) => {
    const begun = new Date(d).getTime() < now, past = new Date(until || d).getTime() < now;
    const sIdx = i === 1 ? 0 : i === 3 ? 1 : -1, st = sIdx >= 0 ? aStats(sIdx) : null;
    const pad = i === 0 ? aRing(RA.acc, RA.n, 28, 4) : st && st.held ? aRing(st.att, tot, 28, 4) : "";
    return `<button class="snode ${i === curAStep ? "on" : ""} ${past ? "past" : ""}" data-astep="${i}" aria-label="${k}"><span class="pad">${pad}<b>${i === 1 ? "S1" : i === 3 ? "S2" : past ? "✓" : i + 1}</b></span><span class="d">${label || new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}${until && begun && !past ? " · now" : ""}</span><span class="t">${k}</span><span class="note">${t}<br>${n}</span></button>`; }).join("");
  $("aatt").innerHTML = S.map((s, i) => { const st = aStats(i), step = i ? 3 : 1; return `
    <div class="att-row ${step === curAStep ? "on" : ""}" data-astep="${step}" role="button" tabindex="0" aria-label="Session ${s.n}: ${st.held ? `${st.att} attended, ${st.abs} absent` : "not held yet"}">
      <span class="lab">S${s.n} · ${fmtDate(s.date, { day: "numeric", month: "short" })}</span>
      <span class="bar">${st.held ? `<span class="c-att" style="width:${st.att / tot * 100}%" title="Attended ${st.att}"></span><span class="c-abs" style="width:${st.abs / tot * 100}%" title="Absent ${st.abs}"></span>` : ""}</span>
      <span class="num">${st.held ? `${st.att}/${tot}` : "—"}</span>
    </div>`; }).join("");
  const box = $("asess");
  if (curAStep === 0) {
    box.innerHTML = `
    <div class="sess-head"><div><div class="eyebrow">Step 1 of 4 · Registration · 12–15 November 2026</div><h3>${RA.n} applied, ${RA.acc} accepted</h3></div>
      <div class="ring" aria-label="${RA.acc} of ${RA.n} accepted">${aRing(RA.acc, RA.n, 40, 8)}<div><span>${RA.acc}<small>of ${RA.n} accepted</small></span></div></div></div>
    <div class="facts">
      <div class="fact"><div class="k">Form open</div><div class="v">${RA.days} days · 12 Nov 19:47 → 15 Nov 22:53</div></div>
      <div class="fact"><div class="k">Accepted</div><div class="v">${RA.acc} · highlighted green by the team</div><a class="lnk" data-go="#projects/agents/attendance">Open the tracker ›</a></div>
      <div class="fact"><div class="k">Who applied</div><div class="v">Universities, years, fields and names</div><a class="lnk" data-go="#insights/agents">Open Insights ›</a></div>
    </div>`;
    return;
  }
  if (curAStep === 2) {
    box.innerHTML = `
    <div class="sess-head"><div><div class="eyebrow">Step 3 of 4 · Project week · 22 → 29 November 2026</div><h3>Each participant builds their own agent</h3></div></div>
    <div class="facts">
      <div class="fact"><div class="k">Deadline</div><div class="v">None · the finished agent is presented live in Session 2</div></div>
      <div class="fact"><div class="k">Questions</div><div class="v">Online group, to the mentor and the organisers</div></div>
      <div class="fact instr"><div class="k">Mentor</div><div class="v"><button class="mname" data-mpop="agents"><i>GG</i><span>Gadim Gadimov</span></button></div></div>
    </div>
    <div class="covered"><div class="k">Example tasks</div><ul>${AGENTS.tasks.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <div class="covered"><div class="k">Rules</div><ul>${AGENTS.rules.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
    return;
  }
  const i = curAStep === 3 ? 1 : 0, s = S[i], st = aStats(i);
  box.innerHTML = `
    <div class="sess-head">
      <div>
        <div class="eyebrow">Session ${s.n} of ${S.length} · ${fmtDate(s.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · ${s.time}</div>
        <h3>${esc(s.topic)}</h3>
      </div>
      <div class="ring" aria-label="${st.held ? `${st.att} of ${tot} attended` : "not held yet"}">${aRing(st.held ? st.att : 0, tot, 40, 8)}<div><span>${st.held ? st.att : "—"}<small>${st.held ? `of ${tot} attended` : "not held yet"}</small></span></div></div>
    </div>
    <div class="facts">
      <div class="fact"><div class="k">Attendance</div><div class="v">${st.held ? `${st.att} attended · ${st.abs} absent${st.open ? ` · ${st.open} not marked` : ""}` : `${tot} expected · no excused (Sunday)`}</div><a class="lnk" data-go="#projects/agents/attendance">Open the tracker ›</a></div>
      <div class="fact instr"><div class="k">${s.n === 2 ? "Mentor &amp; jury" : "Instructed by"}</div><div class="v"><button class="mname" data-mpop="agents"><i>GG</i><span>Gadim Gadimov</span></button></div></div>
      ${s.duty.length ? `<div class="fact"><div class="k">Team on duty</div><div class="duty">${s.duty.map(id => { const m = TEAM.find(t => t.id === id); return m ? `<span class="duty-m" data-id="${m.id}" title="${esc(m.name)}">${avatar(m)}</span>` : ""; }).join("")}</div></div>` : ""}
      ${s.pr ? `<div class="fact"><div class="k">PR on duty</div><div class="v">${esc(s.pr)}</div></div>` : ""}
      <div class="fact"><div class="k">Venue</div><div class="v">${esc(s.venue)}</div></div>
    </div>
    ${st.held && s.n === 2 ? aResultHTML(s) : ""}
    <div class="covered"><div class="k">${st.held ? "Covered in this session" : "Planned for this session"}</div><ul>${s.plan.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <h4 style="margin-top:22px"><span>Photos${s.photos ? " · " + s.photos.length : ""}</span>${s.photos ? `<span class="legend2">Taken by ${PHOTOGRAPHERS[1]}</span>` : ""}</h4>
    ${s.photos ? `<div class="gallery" id="gallery">${s.photos.map((p, i) => `
      <div class="ph" data-ph="${p[0]}" role="button" tabindex="0" aria-label="Photo ${i + 1} of ${s.photos.length}, open">
        <img src="${thumb(p[0])}" width="${p[1]}" height="${p[2]}" alt="Session ${s.n} photo ${i + 1}" loading="lazy" decoding="async">
        ${p[0] === s.cover ? `<span class="cv badge">Cover</span>` : ""}<span class="pos">${i + 1}</span>
      </div>`).join("")}</div>`
    : `<div class="slot"><b>${st.held ? "Photos are on their way" : "After the session"}</b><span>Photos from Session ${s.n} will be sorted here, the same way as the bootcamp.</span></div>`}`;
}
/* ----- project details: everything that is not the overview ----- */
function renderDetails(key) {
  const proj = PROJECTS.find(p => p.id === key);
  setHead(`${proj.status === "done" ? "Project · Completed" : "Project · Upcoming"} · Details`, proj.title, true);
  if (key === "agents") {
    $("pv-body").innerHTML = projTabs("agents", "details") + `
    <div class="pv-sec two">
      <div><h4><span>Tools covered</span></h4><div class="facts">${AGENTS.tools.map(([n, d]) => `<div class="fact"><div class="v">${n}</div><div class="note">${d}</div></div>`).join("")}</div></div>
      <div><h4><span>Example project tasks</span></h4><div class="facts one">${AGENTS.tasks.map((t, i) => `<div class="fact"><div class="k">Task ${i + 1}</div><div class="v">${t}</div></div>`).join("")}</div></div>
    </div>
    <div class="pv-sec"><details class="mn-more"><summary><span>Jury criteria · 100 points</span><span class="legend2">Ties go to Functionality</span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary>
      <div class="att">${AGENTS.criteria.map(([n, w, d]) => `<div class="att-row crit"><span class="lab">${n}</span><span class="bar"><span class="c-att" style="width:${w}%"></span></span><span class="num">${w}</span><span class="note desc">${d}</span></div>`).join("")}</div>
    </details></div>
    <div class="pv-sec two">
      <div><h4><span>Rules</span></h4><div class="facts one">${AGENTS.rules.map(r => `<div class="fact"><div class="v" style="font-weight:500">${r}</div></div>`).join("")}</div></div>
      <div><h4><span>Team & roles</span></h4><div class="facts one">
        <div class="fact"><div class="k">Project lead</div><div class="v">${leadChip("agents")}</div></div>
        <div class="fact"><div class="k">Supporting</div><div class="duty">${TEAM.filter(m => m.id !== PROJECTS[1].lead).map(m => `<span class="duty-m" data-id="${m.id}" title="${esc(m.name)}">${avatar(m)}</span>`).join("")}</div></div>
        <div class="fact"><div class="k">Mentor</div><div class="v"><button class="mname" data-mpop="agents"><i>GG</i><span>Gadim Gadimov</span></button></div><div class="note" style="margin:8px 0">Named in the minute sheet. ${M_PLAN.agents?.length ? "Team shortlist" : "Backup options"} from the Mentor Network · <a class="lnk" data-go="#mentors/agents">Mentor search ›</a></div><div class="mchips">${matchPlan().agents.map(mChip).join("")}</div></div>
        <div class="fact"><div class="k">Capacity</div><div class="v">25–30 participants · own laptop, basic programming</div></div>
        <div class="fact"><div class="k">Recognition</div><div class="v">Individual evaluation · certificates for the competition winners: 1st, 2nd, 3rd place</div></div>
      </div></div>
    </div>
`;
    return;
  }
  const mentors = SESSIONS.flatMap(x => (x.mentors || []).map((m, i) => ({ s: x, m, i })));
  $("pv-body").innerHTML = projTabs("bootcamp", "details") + `
    <div class="pv-sec two">
      <div><h4><span>Certificates</span></h4><div class="facts one">
        <div class="fact"><div class="k">Rule</div><div class="v">At least 80% attendance; excused absences count in the participant's favour</div></div>
        <div class="fact"><div class="k">Result</div><div class="v">${CERTIFIED} of ${REGISTERED} registered participants</div><a class="lnk" data-go="#projects/bootcamp/attendance">Open the attendance tracker ›</a></div>
        <div class="fact"><div class="k">Organiser &amp; partners</div><div class="v">AI &amp; Mechatronics team, IMechE ASOIU · with ASOIU, UFAZ and invited industry experts</div></div>
        <div class="fact"><div class="k">Venue &amp; time</div><div class="v">Azerbaijan-French University (UFAZ) · Saturdays and Sundays, 10:00–12:00</div></div>
        <div class="fact"><div class="k">Budget</div><div class="v">$47 · tea and snacks after the five sessions; certificates</div></div>
        <div class="fact"><div class="k">Aimed at careers in</div><div class="v">Defence industry · oil &amp; gas automation · robotics startups in Azerbaijan</div><a class="lnk" data-go="#files/doc/bootcamp-minute-sheet">Read the minute sheet ›</a></div>
      </div></div>
      <div><h4><span>Team & roles</span></h4><div class="facts one">
        <div class="fact"><div class="k">Project lead</div><div class="v">${leadChip("bootcamp")}</div></div>
        <div class="fact"><div class="k">Supporting</div><div class="duty">${TEAM.filter(m => m.id !== PROJECTS[0].lead).map(m => `<span class="duty-m" data-id="${m.id}" title="${esc(m.name)}">${avatar(m)}</span>`).join("")}</div></div>
        <div class="fact"><div class="k">PR on duty</div><div class="v" style="font-weight:500">${SESSIONS.map(x => `S${x.n} · ${esc(x.pr || "—")}`).join("<br>")}</div></div>
        ${SESSIONS.some(x => x.lead) ? `<div class="fact"><div class="k">Events lead</div><div class="v">${SESSIONS.filter(x => x.lead).map(x => `S${x.n} · ${chChip(x.lead)}`).join("<br>")}</div></div>` : ""}
      </div></div>
    </div>
    <div class="pv-sec"><h4><span>Programme</span><span class="legend2">from the minute sheet · open a session</span></h4>
      ${SESSIONS.map(x => `<details class="prog"><summary><span class="mk s-A">S${x.n}</span><span><b>${esc(det(x).topic)}</b><small>${fmtDate(x.date, { weekday: "short", day: "numeric", month: "short" })}${x.planned ? ` · planned for ${fmtDate(x.planned, { day: "numeric", month: "short" })}` : ""} · ${esc((x.mentors || []).map(m => m.n).join(" & "))}</small></span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary><ul>${x.plan.map(i => `<li>${esc(i)}</li>`).join("")}</ul>${x.plannedTopic ? `<p class="note" style="margin:0 0 8px">Minute sheet plan: ${esc(x.plannedTopic)}. Changed to ${esc(det(x).topic.split(" · ")[0])}.</p>` : ""}<a class="lnk" data-go="#projects/bootcamp/s${x.n}">Session page ›</a></details>`).join("")}</div>
    <div class="pv-sec"><h4><span>Instructed by</span><span class="legend2">tap a name for the card</span></h4>
      <div class="lineup">${mentors.map(({ s, m, i }) => `<div><span class="mk s-A">S${s.n}</span><span><button class="mname" data-mpop="s:${s.n}:${i}">${m.ph ? `<img src="${m.ph}" alt="">` : `<i>${esc(m.n.split(" ").map(w => w[0]).join("").slice(0, 2))}</i>`}<span>${esc(m.n)}</span></button><small>${esc(det(s).topic)} · ${fmtDate(s.date, { day: "numeric", month: "short" })}</small></span></div>`).join("")}</div></div>`;
}
