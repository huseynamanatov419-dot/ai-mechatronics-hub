// AI & Mechatronics Hub — functions: projects
// Classic script: shares global scope with the other files; load order is set in index.html.

function renderProjects() {
  const b = SESSIONS;
  const days = Math.ceil((new Date(PROJECTS[1].start) - new Date()) / 864e5);
  $("proj-grid").innerHTML = `
    <button class="pcard" data-proj="bootcamp" aria-label="Open Robotics and Mechatronics Career Bootcamp">
      <div class="cover" style="background-image:url('${thumb(HERO)}')"><span class="badge"><i></i>Completed</span><div class="ttl">${PROJECTS[0].title}</div></div>
      <div class="meta"><span><b>5</b>sessions</span><span><b>${REGISTERED}</b>registered</span><span><b>${CERTIFIED}</b>certificates</span><span><b>${totalPhotos}</b>photos</span><span>${PROJECTS[0].range}</span></div>
      <div class="pc-lead">${leadChip("bootcamp")}</div>
    </button>
    <button class="pcard up" data-proj="agents" aria-label="Open AI Agents and Agentic Systems Workshop">
      <div class="cover"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="16" cy="16" r="9"/><circle cx="12.5" cy="13" r="1.6" fill="currentColor"/><circle cx="19.5" cy="13" r="1.6" fill="currentColor"/><circle cx="16" cy="19.5" r="1.6" fill="currentColor"/><path d="M12.5 13h7M12.5 13l3.5 6.5M19.5 13 16 19.5"/></svg>
        <span class="badge soon"><i></i>${days > 0 ? `Starts in ${days} day${days === 1 ? "" : "s"}` : days === 0 ? "Today" : "In progress"}</span><div class="ttl">${PROJECTS[1].title}</div></div>
      <div class="meta"><span><b>2</b>sessions</span><span><b>${AGENTS.reg.acc}</b>accepted of ${AGENTS.reg.n}</span><span>${PROJECTS[1].range}</span></div>
      <div class="pc-lead">${leadChip("agents")}</div>
    </button>`;
}
function renderBootcamp() {
  const avg = SESSIONS.reduce((a, s) => a + s.att, 0) / SESSIONS.length;
  $("pv-body").innerHTML = `
    <div class="hero" style="background-image:url('${full(HERO)}')">
      <div>
        <span class="badge"><i></i>Completed · ${PROJECTS[0].range}</span>
        <div class="hero-lead">${leadChip("bootcamp")}<span>with the whole team supporting</span></div>
        <h3>Robotics &amp; mechatronics in five sessions</h3>
        <p>From what mechatronics is, through mechanical transmissions, robot control electronics and sensors, to modeling of mathematical systems and the certificate ceremony. Each session was led by a working engineer or an academic, with the team running the room, the attendance and the photos.</p>
        <div class="kpis">
          <div class="kpi"><div class="v">5</div><div class="k">sessions</div></div>
          <div class="kpi"><div class="v">${REGISTERED}</div><div class="k">registered</div></div>
          <div class="kpi"><div class="v">${avg.toFixed(1)}</div><div class="k">attended per session</div></div>
          <div class="kpi"><div class="v">${CERTIFIED}/${REGISTERED}</div><div class="k">certificates awarded</div></div>
          <div class="kpi"><div class="v">${totalPhotos}</div><div class="k">photos archived</div></div>
        </div>
      </div>
    </div>
    ${projTabs("bootcamp", "overview")}
    <div class="pv-sec"><h4><span>Session circuit</span><span class="legend2">Select a session</span></h4><div class="circuit" id="circuit"></div></div>
    <div class="pv-sec"><h4><span>Attendance of ${REGISTERED} registered</span><span class="legend2"><span><i class="c-att"></i>Attended</span><span><i class="c-exc"></i>Excused</span><span><i class="c-abs"></i>Absent</span></span></h4><div class="att" id="att"></div></div>
    <div class="pv-sec" id="sess"></div>`;
  renderCircuit(); renderAtt(); renderSession();
}
function renderCircuit() {
  $("circuit").innerHTML = SESSIONS.map(s => `
    <button class="snode ${s.n === curSess ? "on" : ""}" data-sess="${s.n}" aria-label="Session ${s.n}, ${fmtDate(s.date, { day: "numeric", month: "long" })}">
      <span class="pad">${ringSVG([[s.att, "var(--accent)"], [s.exc, EXC]], 28, 4)}<b>S${s.n}</b></span>
      <span class="d">${fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })}</span>
      <span class="t">${esc(det(s).topic)}</span>
    </button>`).join("");
}
function projCards() {
  const days = Math.ceil((new Date(AGENTS.s1) - new Date()) / 864e5);
  return `
    <button class="pcard" data-go="#projects/bootcamp" aria-label="Open Robotics and Mechatronics Career Bootcamp">
      <div class="cover" style="background-image:url('${thumb(HERO)}')"><span class="badge"><i></i>Completed</span><div class="ttl">${PROJECTS[0].title}</div></div>
      <div class="meta"><span><b>5</b>sessions</span><span><b>${REGISTERED}</b>registered</span><span><b>${CERTIFIED}</b>certificates</span><span><b>${totalPhotos}</b>photos</span><span>${PROJECTS[0].range}</span></div>
      <div class="pc-lead">${leadChip("bootcamp")}</div>
    </button>
    <button class="pcard up" data-go="#projects/agents" aria-label="Open AI Agents and Agentic Systems Workshop">
      <div class="cover"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="16" cy="16" r="9"/><circle cx="12.5" cy="13" r="1.6" fill="currentColor"/><circle cx="19.5" cy="13" r="1.6" fill="currentColor"/><circle cx="16" cy="19.5" r="1.6" fill="currentColor"/><path d="M12.5 13h7M12.5 13l3.5 6.5M19.5 13 16 19.5"/></svg>
        <span class="badge soon"><i></i>${days > 0 ? `Starts in ${days} day${days === 1 ? "" : "s"}` : new Date() < new Date(AGENTS.end) ? "In progress" : "Completed"}</span><div class="ttl">${PROJECTS[1].title}</div></div>
      <div class="meta"><span><b>2</b>sessions</span><span><b>${AGENTS.reg.acc}</b>accepted of ${AGENTS.reg.n}</span><span>${PROJECTS[1].range}</span></div>
      <div class="pc-lead">${leadChip("agents")}</div>
    </button>`;
}
function tickCountdown() {
  const el = $("countdown"); if (!el) return clearInterval(cdTimer);
  const target = Date.now() < new Date(AGENTS.s1) ? AGENTS.s1 : Date.now() < new Date(AGENTS.s2) ? AGENTS.s2 : null;
  if (!target) { el.innerHTML = `<div class="kpi"><div class="v">Done</div><div class="k">workshop finished</div></div>`; return clearInterval(cdTimer); }
  let ms = new Date(target) - Date.now();
  const u = [["days", 864e5], ["hours", 36e5], ["minutes", 6e4], ["seconds", 1e3]].map(([k, v]) => { const n = Math.floor(ms / v); ms -= n * v; return [k, n]; });
  el.innerHTML = u.map(([k, n]) => `<div class="kpi"><div class="v">${String(n).padStart(2, "0")}</div><div class="k">${k} to ${target === AGENTS.s1 ? "Session 1" : "Session 2"}</div></div>`).join("");
}
function showProjects(view, sessN, sub) {
  if ($("proj-view").hidden) {
    projFocus = document.activeElement;
    $("proj-view").hidden = false;
    $("nav-proj").classList.add("on"); $("nav-home").classList.remove("on"); $("nav-team").classList.remove("on");
  }
  clearInterval(cdTimer); arranging = false; closeLB(); closePerson();
  if (sub === "attendance") { curView = view + "/attendance"; renderAttendance(view); }
  else if (sub === "details") { curView = view + "/details"; renderDetails(view); }
  else if (view === "bootcamp") { if (sessN) curSess = sessN; if (curView !== "bootcamp") { curView = view; setHead("Project · Completed", PROJECTS[0].title, true); renderBootcamp(); } else { renderCircuit(); renderAtt(); renderSession(); } }
  else { curView = view; view === "agents" ? renderAgents() : renderIndex(); }
  $("pv-body").scrollTop = 0;
  $("close-proj").focus({ preventScroll: true });
}
function go(h) { if (location.hash === h) routeProjects(); else location.hash = h; }
function closeProject() {
  closePerson(); arranging = false; closeLB(); clearInterval(cdTimer); curView = null;
  $("proj-view").hidden = true;
  $("nav-proj").classList.remove("on"); $("nav-home").classList.add("on");
  if (location.hash.startsWith("#projects")) history.replaceState(null, "", location.pathname + location.search);
  projFocus?.focus?.();
}
function routeProjects() {
  const m = location.hash.match(/^#projects(?:\/(bootcamp|agents)(?:\/(attendance|details)|\/s([1-5]))?)?$/);
  if (m) showProjects(m[1] || "index", m[3] ? +m[3] : null, m[2]);
  else if (!$("proj-view").hidden) closeProject();
}
