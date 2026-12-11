// AI & Mechatronics Hub — functions: team
// Classic script: shares global scope with the other files; load order is set in index.html.

function greet() {
  const h = new Date().getHours();
  const part = h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  $("greet").innerHTML = part + ", <em>AI &amp; Mechatronics</em>";
  $("today").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
function renderChips() {
  const n = k => TEAM.filter(m => m.tier === k).length;
  const confirmed = TEAM.filter(m => !m.pending).length;
  $("chips").innerHTML = [
    ["Members", TEAM.length, `${confirmed} confirmed`],
    ["Coordinators", n("coord"), ""],
    ["Researchers", n("research"), ""],
  ].map(([k, v, s]) => `<div class="chip"><div class="k">${k}</div><div class="v">${v}${s ? `<small>${s}</small>` : ""}</div></div>`).join("");
}
function renderRoster() {
  const order = { lead: 0, coord: 1, research: 2 };
  $("roster").innerHTML = [...TEAM].sort((a, b) => order[a.tier] - order[b.tier]).map(m => `
    <button class="mem" data-id="${m.id}" aria-label="${esc(m.name)}, ${esc(m.role)}. Open profile">
      ${avatar(m)}
      <span class="who"><div class="nm">${esc(m.name)}</div><div class="rl"><span class="tier-dot" style="background:${tierOf(m.tier).color}"></span>${esc(m.role)}</div></span>
    </button>`).join("");
}
/* where each chapter lead meets our work — counted from the hub's own data, never guessed */
function chapTouch(c) {
  const out = [];
  if (c.id === "madina") {
    const fb = (typeof MENTORS !== "undefined" ? MENTORS : []).filter(m => chairNotes(m).length);
    const aw = (typeof MENTORS !== "undefined" ? MENTORS : []).filter(awaitingChair);
    if (aw.length) out.push({ i: "🆕", t: `${aw.length} new mentor${aw.length > 1 ? "s" : ""} awaiting feedback`, s: aw.map(m => m.name).join(", "), go: "#mentors" });
    if (fb.length) out.push({ i: "💬", t: `Feedback on ${fb.length} mentor${fb.length > 1 ? "s" : ""}`, s: "Shown as Chair's feedback in the Mentor Network", go: "#mentors" });
    const pend = (typeof PROPOSALS !== "undefined" ? PROPOSALS : []).filter(p => stageOf(p.id) !== "approved").length;
    out.push({ i: "📁", t: `${pend} proposal${pend === 1 ? "" : "s"} in review`, s: "1st and 2nd proposals in the Team Drive", go: "#files" });
  }
  const ev = (typeof SESSIONS !== "undefined" ? SESSIONS : []).filter(x => x.lead === c.name);
  if (ev.length) out.push({ i: "🎟️", t: `Events lead · Bootcamp ${ev.map(x => "S" + x.n).join(", ")}`, s: ev.map(x => det(x).topic).join(" · "), go: "#projects/bootcamp/s" + ev[0].n });
  const nx = PROJECTS.find(p => p.status === "soon" && p.start);
  if (nx) out.push({ i: "📅", t: "Next from our team", s: `${nx.title} · ${nx.range}`, go: "#projects/" + nx.id });
  return out;
}
function chapSeen(c) {
  const on = (typeof onlineList === "function" ? onlineList() : []).some(x => x.name === c.name);
  const cl = (typeof PEOPLE !== "undefined" ? PEOPLE.claims : []).filter(x => x.name === c.name).sort((a, b) => (b.seen || 0) - (a.seen || 0))[0];
  return { on, txt: on ? "online" : cl ? "here " + ago(cl.seen || cl.at) : "" };
}
function renderChapter() {
  const el = $("chap-row"); if (!el) return;
  el.innerHTML = CHAPTER.map(c => { const t = chapTouch(c)[0], v = chapSeen(c);
    return `<button class="cl" data-chap="${c.id}" aria-label="${esc(c.name)}, ${esc(c.role)}. Open profile">
      ${v.txt ? `<span class="live ${v.on ? "on" : ""}"><i></i>${esc(v.txt)}</span>` : ""}
      <span class="ph"><img src="${c.photo}" alt=""></span><span class="rib">${esc(c.name)}</span>
      <span class="rl">${esc(c.role)}</span><span class="tp">${t && !t.t.startsWith("Next") ? esc(t.t) : "IMechE ASOIU"}</span></button>`; }).join("");
}
function memberFacts(id) {
  const duty = SESSIONS.filter(s => s.duty.includes(id)).map(s => s.n);
  const led = SESSIONS.filter(s => (s.mentors || []).some(y => y.team === id)).map(s => s.n);
  const scouted = MENTORS.filter(m => m.scouts.includes(id)).length;
  const yes = MENTORS.filter(m => m.scouts.includes(id) && ["accepted", "future"].includes(mStatus(m))).length;
  return { duty, led, scouted, yes };
}
function modHTML(m, ref) {
  const f = memberFacts(m.id), t = tierOf(m.tier), P = TEAM_PROJ.find(p => p.id === boardProj), isLead = PROJECTS.find(p => p.id === boardProj)?.lead === m.id;
  let body = "";
  if (boardProj === "all") {
    const lf = leadsOf(m.id).map(p => `★ Lead · ${p.id === "bootcamp" ? "Bootcamp" : "AI Agents"}`);
    body = (m.facts?.length || lf.length) ? `<span class="io facts">${lf.map(x => `<span class="lead">${esc(x)}</span>`).join("")}${(m.facts || []).map(x => `<span>${esc(x)}</span>`).join("")}</span>` : `<span class="io dim"><span>Add a fact in the team data</span></span>`;
  } else if (P.sessions) {
    const ss = P.sessions();
    body = `<span class="leds" aria-label="Bootcamp sessions on duty: ${f.duty.join(", ") || "none"}">${ss.map(s => `<i class="${f.duty.includes(s.n) ? "on" : ""} ${f.led.includes(s.n) ? "led" : ""}" title="S${s.n}${f.duty.includes(s.n) ? " · on duty" : ""}${f.led.includes(s.n) ? " · led the session" : ""}"><em>S${s.n}</em></i>`).join("")}</span>
      <span class="io"><span><b>${f.duty.length}</b> of ${ss.length} on duty</span>${f.led.length ? `<span>led <b>S${f.led.join(", S")}</b></span>` : ""}${f.scouted ? `<span><b>${MENTORS.filter(x => x.mt?.by === m.id).length}</b> shortlisted</span>` : ""}</span>`;
  } else body = `<span class="io facts">${PROJECTS.find(p => p.id === boardProj)?.lead === m.id ? `<span class="lead">★ Project lead · put the idea forward</span>` : `<span>Supporting</span>`}</span>`;
  return `<button class="node mod t-${m.tier}" data-id="${m.id}" style="--c:${t.color}" aria-label="${esc(m.name)}, ${esc(m.role)}. Open profile">
    <span class="ref">${ref} · ${MODREF[m.tier][0]}</span><span class="pwr" aria-hidden="true"></span>${isLead ? `<span class="leadtag">Project lead</span>` : ""}
    ${avatar(m, m.tier === "lead" ? "xl" : "lg")}
    <span class="nm">${esc(m.name)}</span><span class="rl">${esc(m.role)}</span>
    ${body}
  </button>`;
}
function renderOrg() {
  const org = $("org");
  org.querySelectorAll(".tier, .bd-bar, .bd-note, .hole, .silk, .chap-strip").forEach(n => n.remove());
  const cs = document.createElement("div");
  cs.className = "chap-strip";
  cs.innerHTML = `<span class="j">J0 · CHAPTER IN</span><span class="pins"><i></i><i></i><i></i></span>${CHAPTER.map(c => `<button data-chap="${c.id}">${pAv(c.name)}${esc(c.name.split(" ")[0])} <small>${esc(c.role)}</small></button>`).join("")}<span class="note">Chapter Lead Team · feeds the board, not a module on it</span>`;
  org.appendChild(cs);
  $("legend").innerHTML = TIERS.map(t => `<span><span class="tier-dot" style="background:${t.color}"></span>${t.label} · ${MODREF[t.key][1]}</span>`).join("");
  const bar = document.createElement("div");
  bar.className = "bd-bar";
  const P = TEAM_PROJ.find(p => p.id === boardProj);
  bar.innerHTML = `<div class="seg" role="group" aria-label="Project">${TEAM_PROJ.map(p => `<button data-bproj="${p.id}" class="${p.id === boardProj ? "on" : ""}">${p.label}</button>`).join("")}</div>`;
  org.appendChild(bar);
  let ref = 1;
  TIERS.forEach(t => {
    const ms = TEAM.filter(m => m.tier === t.key);
    if (!ms.length) return;
    const el = document.createElement("div");
    el.className = "tier " + t.key;
    el.style.setProperty("--tc", t.color);
    el.innerHTML = `<div class="tier-label">${t.label} ${t.key === "lead" ? "· controller" : t.key === "coord" ? "bus · drivers" : "bus · sensors"}</div><div class="tier-row">${ms.map(m => modHTML(m, "U" + ref++)).join("")}</div>`;
    org.appendChild(el);
  });
  const note = document.createElement("div");
  note.className = "bd-note";
  note.innerHTML = boardProj === "agents" ? `Hüseyn put the AI Agents idea forward and leads it; the rest of the team supports.` :
    boardProj === "bootcamp" ? `Ismayil put the bootcamp forward and led it. Each LED is one session: lit = on duty, ringed = led the session.` :
    `Tap a module for the full profile.`;
  org.appendChild(note);
  ["tl", "tr", "bl", "br"].forEach(c => { const h = document.createElement("span"); h.className = "hole " + c; org.appendChild(h); });
  const s = document.createElement("span"); s.className = "silk"; s.textContent = `AI&M-TEAM · REV ${new Date().getFullYear()}.${String(new Date().getMonth() + 1).padStart(2, "0")} · ${TEAM.length} MODULES`; org.appendChild(s);
  requestAnimationFrame(drawLinks);
}
/* rounded orthogonal path through points */
function ortho(pts, r = 10) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const d1 = Math.hypot(x1 - x0, y1 - y0), d2 = Math.hypot(x2 - x1, y2 - y1), rr = Math.min(r, d1 / 2, d2 / 2);
    if (!rr) { d += ` L${x1} ${y1}`; continue; }
    d += ` L${x1 - (x1 - x0) / d1 * rr} ${y1 - (y1 - y0) / d1 * rr} Q${x1} ${y1} ${x1 + (x2 - x1) / d2 * rr} ${y1 + (y2 - y1) / d2 * rr}`;
  }
  const L = pts[pts.length - 1];
  return d + ` L${L[0]} ${L[1]}`;
}
function drawLinks() {
  const org = $("org"), svg = $("links");
  if ($("team-view").hidden) return;
  const box = org.getBoundingClientRect();
  const R = el => { const r = el.getBoundingClientRect(); return { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top, b: r.bottom - box.top, cx: (r.left + r.right) / 2 - box.left, cy: (r.top + r.bottom) / 2 - box.top }; };
  const tiers = [...org.querySelectorAll(".tier")];
  const nodes = tiers.map(t => [...t.querySelectorAll(".mod")].map(n => ({ id: n.dataset.id, ...R(n) })));
  const labels = tiers.map(t => R(t.querySelector(".tier-label")));
  let base = "", flow = "", vias = "";
  const add = (pts, a, b, cls, color) => {
    const d = ortho(pts);
    base += `<path d="${d}" data-a="${a}" data-b="${b}" class="tr ${cls}"/>`;
    flow += `<path d="${d}" data-a="${a}" data-b="${b}" class="fl ${cls}" stroke="${color}"/>`;
  };
  for (let i = 0; i < tiers.length - 1; i++) {
    const up = nodes[i], down = nodes[i + 1], busY = (Math.max(...nodes[i].map(n => n.b)) + labels[i + 1].t) / 2, color = getComputedStyle(tiers[i + 1]).getPropertyValue("--tc").trim();
    up.forEach((u, k) => down.forEach(dn => {
      const ux = up.length > 1 ? u.cx + (dn.cx < u.cx ? -12 : 12) * (down.length > 1 ? 1 : 0) : u.cx;
      add([[ux, u.b], [ux, busY], [dn.cx, busY], [dn.cx, dn.t]], u.id, dn.id, "cmd", color);
    }));
    down.forEach(dn => (vias += `<circle cx="${dn.cx}" cy="${busY}" r="3.5"/>`));
    up.forEach(u => (vias += `<circle cx="${u.cx}" cy="${u.b}" r="3"/>`));
  }
  svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  svg.innerHTML = `<g fill="none" stroke-linecap="round">${base}</g><g class="vias">${vias}</g>`;
}
function hotTraces(id) {
  $("links").querySelectorAll("path").forEach(p => { const on = id && (p.dataset.a === id || p.dataset.b === id); p.classList.toggle("hot", !!on); p.classList.toggle("cold", !!id && !on); });
  document.querySelectorAll("#org .mod").forEach(n => n.classList.toggle("cold", !!id && n.dataset.id !== id && ![...$("links").querySelectorAll(`path.hot`)].some(p => p.dataset.a === n.dataset.id || p.dataset.b === n.dataset.id)));
}
function profileHTML(m) {
  const t = tierOf(m.tier);
  const sec = (title, body) => `<div class="pf-sec"><h4>${title}</h4>${body}</div>`;
  const pend = `<p class="empty">To be added.</p>`;
  return `
    <div class="pf-head" style="--c:${t.color}">
      ${avatar(m, "xl")}
      <h3>${esc(m.name)}</h3>
      <span class="role-pill"><span class="tier-dot" style="background:${t.color};margin:0"></span>${esc(m.role)}</span>
    </div>
    ${sec("About", m.about ? `<p>${esc(m.about)}</p>` : pend)}
    ${sec("Focus areas", m.focus?.length ? `<div class="tags">${m.focus.map(f => `<span class="tag">${esc(f)}</span>`).join("")}</div>` : pend)}
    ${sec("Position in team", `<p>${t.label} tier</p>`)}
    ${(() => { const duty = SESSIONS.filter(x => x.duty.includes(m.id)).length, sc = MENTORS.filter(x => x.scouts.includes(m.id)).length, sh = MENTORS.filter(x => x.mt?.by === m.id).length, ac = MENTORS.filter(x => x.mt?.by === m.id && mStatus(x) === "accepted");
      const led = SESSIONS.filter(x => x.mentors?.some(y => y.team === m.id)).map(x => "S" + x.n);
      const rows = [...leadsOf(m.id).map(p => `<div class="tag">★ Project lead · ${esc(p.title)}</div>`), led.length && `<div class="tag">Led bootcamp ${led.join(", ")} as mentor</div>`, duty && `<div class="tag">On duty at ${duty} of 5 bootcamp sessions</div>`, sc && `<div class="tag">Scouted ${sc} mentor${sc === 1 ? "" : "s"}</div>`, sh && `<div class="tag">${sh} shortlisted for sessions</div>`, (() => { const extra = SESSIONS.flatMap(x => x.mentors || []).filter(y => y.by === m.id).map(y => y.n).filter((v, i, a) => a.indexOf(v) === i); const all = [...ac.map(x => x.name), ...extra]; return all.length && `<div class="tag">Brought in ${all.map(esc).join(", ")}</div>`; })()].filter(Boolean);
      return rows.length ? sec("Contributions", `<div class="tags">${rows.join("")}</div>`) : ""; })()}
    ${sec("Links", m.linkedin ? `<div class="links-row"><a class="btn ghost" href="${esc(m.linkedin)}" target="_blank" rel="noopener">LinkedIn profile ↗</a></div>` : pend)}`;
}
function openProfile(id) {
  const m = TEAM.find(x => x.id === id);
  if (!m) return;
  if ($("team-view").hidden) openTeam();
  document.querySelectorAll(".node").forEach(n => n.classList.toggle("sel", n.dataset.id === id));
  $("profile").innerHTML = profileHTML(m);
  $("drawer").classList.add("open");
  $("close-drawer").focus();
}
function closeProfile() {
  $("drawer").classList.remove("open");
  document.querySelectorAll(".node.sel").forEach(n => n.classList.remove("sel"));
}
function openTeam() {
  lastFocus = document.activeElement;
  $("team-view").hidden = false;
  $("nav-team").classList.add("on"); $("nav-home").classList.remove("on");
  if (location.hash !== "#team") history.replaceState(null, "", "#team");
  renderOrg();
  $("close-team").focus();
}
function closeTeam() {
  closeProfile();
  $("team-view").hidden = true;
  $("nav-team").classList.remove("on"); $("nav-home").classList.add("on");
  if (location.hash === "#team") history.replaceState(null, "", location.pathname + location.search);
  lastFocus?.focus?.();
}
