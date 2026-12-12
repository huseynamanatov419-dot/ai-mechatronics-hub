// AI & Mechatronics Hub — main: startup state and wiring, in original order
// Classic script: shares global scope with the other files; load order is set in index.html.

TEAM.forEach(m => { if (!m.photo && PHOTOS[m.id]) m.photo = PHOTOS[m.id]; });
const chapOf = x => CHAPTER.find(c => c.id === x || c.name === x);
const colorOf = m => m.tier === "chapter" ? "var(--chapter)" : tierOf(m.tier).color;
/* -------------------------------------------------------------------------------------------------------------- */

const $ = id => document.getElementById(id);
const tierOf = k => TIERS.find(t => t.key === k);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const initials = m => m.pending ? m.role.split(" ").pop().slice(0, 1).toUpperCase() + "?" : m.name.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
const avatar = (m, size = "") => `<span class="av ${size}" style="--c:${tierOf(m.tier).color}">${m.photo ? `<img src="${esc(m.photo)}" alt="">` : esc(initials(m))}</span>`;
const closeChap = () => { $("chap-view").hidden = true; };
const chChip = name => { const c = chapOf(name); return c ? `<span class="ch-chip" data-chap="${c.id}" role="button" tabindex="0" title="${esc(c.role)} · Chapter Lead Team">${pAv(c.name)}${esc(c.name)}</span>` : esc(name); };
document.addEventListener("click", e => {
  const go = e.target.closest("[data-chgo]"); if (go) { closeChap(); if (!$("team-view").hidden) closeTeam(); location.hash = go.dataset.chgo; return; }
  if (e.target.closest("[data-chclose]") || e.target === $("chap-view")) { closeChap(); return; }
  const c = e.target.closest("[data-chap]"); if (c) { e.stopPropagation(); openChap(c.dataset.chap); }
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("chap-view").hidden) { e.stopImmediatePropagation(); closeChap(); } }, true);
const TEAM_PROJ = [
  { id: "all", label: "Overview" },
  { id: "bootcamp", label: "Bootcamp", sessions: () => SESSIONS },
  { id: "agents", label: "AI Agents", sessions: null },
];
let boardProj = "all";
$("org").addEventListener("mouseover", e => { const n = e.target.closest(".mod"); hotTraces(n?.dataset.id || null); });
$("org").addEventListener("mouseleave", () => hotTraces(null));
$("org").addEventListener("focusin", e => { const n = e.target.closest(".mod"); if (n) hotTraces(n.dataset.id); });
$("org").addEventListener("click", e => { const b = e.target.closest("[data-bproj]"); if (b) { e.stopPropagation(); boardProj = b.dataset.bproj; renderOrg(); } });
let lastFocus = null;
document.addEventListener("click", e => {
  if (e.target.closest("#proj-view, #lb, #mentor-view, #drive-view, #rec-view, #insight-view, #cal-view, .mpop")) return;
  const card = e.target.closest("[data-id]");
  if (card) return openProfile(card.dataset.id);
  if (e.target === $("team-view")) closeTeam();
});
$("open-team").onclick = openTeam;
$("nav-team").onclick = openTeam;
$("nav-home").onclick = closeTeam;
$("close-team").onclick = closeTeam;
$("close-drawer").onclick = closeProfile;
document.addEventListener("keydown", e => {
  if (e.key !== "Escape" || $("team-view").hidden) return;
  $("drawer").classList.contains("open") ? closeProfile() : closeTeam();
});
window.addEventListener("resize", () => requestAnimationFrame(drawLinks));
window.addEventListener("hashchange", () => (location.hash === "#team" ? openTeam() : !$("team-view").hidden && closeTeam()));
greet();
 renderChips();
 renderRoster();
if (location.hash === "#team") setTimeout(openTeam);
const SESSIONS = [
  { n: 1, date: "2026-10-17", topic: "Intro: Mechatronics and AI in Robotics", mentors: [{ n: "Ismayil Hajiyev", r: "Team Leader, IMechE ASOIU AI & Mechatronics", u: "https://www.linkedin.com/in/ismayil-haj%C4%B1yev-50a919338/", team: "ismayil", ph: FACE.ismayil }], att: 16, exc: 3, abs: 1, duty: ["ismayil", "huseyn", "salman", "huseynali"], pr: "Shabnam Jabbarli" },
  { n: 2, date: "2026-10-18", topic: "Mechanics: Transmissions, Reducers, Degrees of Freedom", mentors: [{ n: "Ilkin Shahbazov", r: "Mechanical Design & Manufacturing Team Leader", u: "https://www.linkedin.com/in/ilkin-shahbazov/", ph: FACE.ilkin }], att: 15, exc: 1, abs: 4, duty: ["ismayil", "huseyn", "amin", "salman"], pr: "Aytaj Rahimova" },
  { n: 3, date: "2026-10-24", topic: "Electronics: Robot Control Systems", mentors: [{ n: "Amina Naziyeva", r: "Robotics Teacher / Embedded Systems Engineer", u: "https://www.linkedin.com/in/aliyeva-amina/", ph: FACE.amina }], att: 12, exc: 5, abs: 3, duty: ["ismayil", "salman", "huseyn"], pr: "Aytaj Rahimova", lead: "Rail Abdullazade" },
  { n: 4, date: "2026-10-31", planned: "2026-10-25", topic: "Sensors and Perception", mentors: [{ n: "Alish Hajiyev", r: "Robotics & Automation Engineer", u: "https://www.linkedin.com/in/alish-haciyev/", ph: FACE.alish }], att: 11, exc: 2, abs: 7, duty: ["huseyn", "salman"], pr: "Aysu Suleymanova, Shabnam Jabbarli", cover: "1wdnzEHywaj4vGL_8htz5fFltjk_jmvH-" },
  { n: 5, date: "2026-11-01", topic: "Modeling of Mathematical Systems · Certificates", plannedTopic: "Integration Workshop: AID-1 Demonstration", mentors: [{ n: "Mirkamran Salimli", r: "Deputy Dean for Research & International Relations, ASOIU", ph: MK_PHOTO, by: "ismayil", u: "https://www.linkedin.com/in/mirkamran-salimli-0b6b36207/" }], att: 16, exc: 0, abs: 4, duty: ["ismayil", "huseyn", "salman"], pr: "", noCredit: true, cover: "13DkcmoLlhe2UccM1jQ01talYVgR7yqLL" },
];
 /* from the bootcamp minute sheet */
SESSIONS.forEach(s => { s.plan = SESS_PLAN[s.n] || []; s.key = "s" + s.n; s.speaker = (s.mentors || []).map(m => m.n).join(" & "); s.photos = SESS_PHOTOS[s.key]; s.draft = true; });
const PROJECTS = [
  { id: "bootcamp", status: "done", lead: "ismayil", title: "Robotics & Mechatronics Career Bootcamp", range: "17 Oct – 1 Nov 2026", cover: HERO },
  { id: "agents", status: "done", lead: "huseyn", title: "Agentic AI: From Models to Systems Workshop", range: "22 & 29 Nov 2026 · 11:00–14:00", start: "2026-11-22T11:00:00+04:00" },
];
/* each project has a lead who put the idea forward; the rest of the team supports */
const leadOf = pid => TEAM.find(t => t.id === PROJECTS.find(p => p.id === pid)?.lead);
const leadsOf = mid => PROJECTS.filter(p => p.lead === mid);
const leadChip = pid => { const t = leadOf(pid); return t ? `<span class="leadchip">${avatar(t)}<span><small>Project lead</small><b>${esc(t.name)}</b></span></span>` : ""; };
const thumb = id => `p/t/${id}.jpg`, full = id => `p/f/${id}.jpg`;
const fmtDate = (d, o) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", o);
const photoIndex = {};
SESSIONS.forEach(s => s.photos.forEach(p => (photoIndex[p[0]] = p)));
const totalPhotos = SESSIONS.reduce((a, s) => a + s.photos.length, 0) + AGENTS.sessions.reduce((a, s) => a + (s.photos ? s.photos.length : 0), 0);
let db = null, isOwner = false, curSess = 1, arranging = false, PREVIEW = false;
const ordered = s => {
  const L = LAYOUT[s.key], ids = s.photos.map(p => p[0]);
  if (!L?.order) return s.photos;
  const seen = new Set(), out = [];
  L.order.forEach(id => { if (photoIndex[id] && ids.includes(id) && !seen.has(id)) { seen.add(id); out.push(photoIndex[id]); } });
  s.photos.forEach(p => { if (!seen.has(p[0])) out.push(p); });
  return out;
};
const coverOf = s => LAYOUT[s.key]?.cover || s.cover || s.photos[0][0];
const det = s => ({ topic: DETAILS[s.key]?.topic ?? s.topic, speaker: DETAILS[s.key]?.speaker ?? s.speaker ?? "", draft: false });
const ringSVG = (parts, r = 26, w = 6) => {
  const C = 2 * Math.PI * r; let off = 0;
  return `<svg viewBox="0 0 ${2 * r + w} ${2 * r + w}"><circle cx="${r + w / 2}" cy="${r + w / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${w}"/>${parts.map(([v, c]) => {
    const len = (v / REGISTERED) * C, s = `<circle cx="${r + w / 2}" cy="${r + w / 2}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}"/>`;
    off += len; return s; }).join("")}</svg>`;
};
/* ----- shared store: layout (order, cover, lock) and session details; owner-only writes ----- */
let saveT = null;
let SNAP = false;
/* ----- arranging: pointer drag (mouse + touch) plus step buttons ----- */
let drag = null;
/* ----- lightbox ----- */
let lbList = [], lbI = 0, lbTimer = null;
const lbSess = () => curView === "agents" ? { n: 2, label: "Session 2", list: AGENTS.sessions[1].photos } : (() => { const s = SESSIONS.find(x => x.n === curSess); return { n: s.n, label: "Session " + s.n, list: ordered(s) }; })();
const stepLB = d => { lbI = (lbI + d + lbList.length) % lbList.length; showLB(); };
/* ----- projects index + one space per project ----- */
let curView = null, projFocus = null, cdTimer = null;
/* ----- AI Agents sessions: circuit, attendance bars and a page per session, like the bootcamp ----- */
let A_STEPS = [], curAStep = Date.now() >= new Date(AGENTS.s2) ? 3 : 1;
const aRing = (part, whole, r, w) => { const C = 2 * Math.PI * r, len = whole ? part / whole * C : 0;
  return `<svg viewBox="0 0 ${2 * r + w} ${2 * r + w}"><circle cx="${r + w / 2}" cy="${r + w / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${w}"/><circle cx="${r + w / 2}" cy="${r + w / 2}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="${w}" stroke-dasharray="${len} ${C - len}"/></svg>`; };
document.addEventListener("click", e => { const b = e.target.closest("[data-astep]"); if (!b) return; curAStep = +b.dataset.astep; renderASessions(); });
const openProject = () => go("#projects");
$("proj-view").addEventListener("click", e => {
  if (e.target === $("proj-view")) return closeProject();
  const g = e.target.closest("[data-go]"); if (g) return go(g.dataset.go);
  const sn = e.target.closest("[data-sess]"); if (sn) return selectSession(+sn.dataset.sess);
  const s = SESSIONS.find(x => x.n === curSess);
  const t = e.target.closest("button, [data-ph]"); if (!t) return;
  if (t.id === "arr-start") { arranging = true; return renderSession(); }
  if (t.id === "arr-done") { arranging = false; return renderSession(); }
  if (t.id === "arr-lock") { saveLayout(s, { locked: true, lockedAt: Date.now() }); arranging = false; return renderSession(); }
  if (t.id === "arr-unlock") {
    t.outerHTML = `<span class="tools"><span class="note">Unlock the order?</span><button class="btn sm" id="arr-unlock-yes">Unlock</button></span>`; return;
  }
  if (t.id === "arr-unlock-yes") { LAYOUT[s.key] = { ...(LAYOUT[s.key] || {}), locked: false }; db.doc("layouts/" + s.key).set({ ...LAYOUT[s.key], at: Date.now() }).catch(() => {}); return renderSession(); }
  if (t.id === "edit-det") { $("det-form").hidden = false; t.hidden = true; return $("in-topic").focus(); }
  if (t.id === "cancel-det") return renderSession();
  if (t.id === "save-det") {
    const v = { topic: $("in-topic").value.trim() || s.topic, speaker: $("in-speaker").value.trim(), at: Date.now() };
    DETAILS[s.key] = v; db.doc("sessions/" + s.key).set(v).catch(() => {}); renderCircuit(); return renderSession();
  }
  if (arranging) {
    const tile = t.closest(".ph"); if (!tile) return;
    if (e.target.closest("[data-cov]")) { saveLayout(s, { cover: tile.dataset.ph }); return renderSession(); }
    const mv = e.target.closest("[data-mv]");
    if (mv) {
      const sib = +mv.dataset.mv < 0 ? tile.previousElementSibling : tile.nextElementSibling;
      if (sib) { +mv.dataset.mv < 0 ? sib.before(tile) : sib.after(tile); renumber(); saveLayout(s); tile.querySelector(`[data-mv="${mv.dataset.mv}"]`).focus(); }
    }
    return;
  }
  const ph = t.closest("[data-ph]"); if (ph) return openLB(ph.dataset.ph);
  const dm = t.closest(".duty-m");
});
$("proj-view").addEventListener("keydown", e => {
  if (!(e.key === "Enter" || e.key === " ")) return;
  if (e.target.matches(".att-row")) { e.preventDefault(); selectSession(+e.target.dataset.sess); }
  else if (e.target.matches(".ph") && !arranging) { e.preventDefault(); openLB(e.target.dataset.ph); }
});
$("pv-body").addEventListener("pointerdown", onPointerDown);
window.addEventListener("pointermove", onPointerMove);
window.addEventListener("pointerup", onPointerUp);
window.addEventListener("pointercancel", onPointerUp);
$("proj-grid").addEventListener("click", e => { const c = e.target.closest("[data-proj]"); if (c) go("#projects/" + c.dataset.proj); });
$("close-proj").onclick = closeProject;
$("nav-proj").onclick = () => go("#projects");
$("lb-close").onclick = closeLB;
$("lb-prev").onclick = () => { playLB(false); stepLB(-1); };
$("lb-next").onclick = () => { playLB(false); stepLB(1); };
$("lb-play").onclick = () => playLB(!lbTimer);
$("lb-strip").onclick = e => { const b = e.target.closest("[data-lbi]"); if (b) { playLB(false); lbI = +b.dataset.lbi; showLB(); } };
$("lb-stage").addEventListener("click", e => { if (e.target === $("lb-stage")) closeLB(); });
let tx = null;
$("lb-stage").addEventListener("touchstart", e => (tx = e.touches[0].clientX), { passive: true });
$("lb-stage").addEventListener("touchend", e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) { playLB(false); stepLB(dx < 0 ? 1 : -1); } tx = null; });
document.addEventListener("keydown", e => {
  if (!$("lb").hidden) {
    if (e.key === "Escape") closeLB(); else if (e.key === "ArrowRight") stepLB(1); else if (e.key === "ArrowLeft") stepLB(-1);
    return;
  }
  if (e.key === "Escape" && !$("proj-view").hidden && $("pdrawer").classList.contains("open")) return closePerson();
  if (e.key === "Escape" && !$("proj-view").hidden) arranging ? (arranging = false, renderSession()) : curView !== "index" ? go("#projects") : closeProject();
});
const M_ORDER = Object.keys(MSTAT);
const chairNotes = m => [...(m.notes || []).map(n => ({ t: n.t, old: true })), ...(CHAIR_FB[m.id] || [])];
const awaitingChair = m => m.added && !(CHAIR_FB[m.id] || []).length;
const mStatus = m => M_OVR[m.id] || m.status;
const mUi = { st: "all", tag: null, scout: null, q: "" };
const SHORT = ["shortlisted", ...CONTACTED];
const scoutOf = id => TEAM.find(t => t.id === id);
const mPill = m => { const [t, cls] = MSTAT[mStatus(m)]; return `<span class="pill ${cls}">${t}</span>`; };
const mChip = m => `<a class="mchip" href="${esc(m.url)}" target="_blank" rel="noopener" title="${esc(m.field)}"><b>${esc(m.name)}</b><span>${esc(m.field)}</span></a>`;
 /* owner-pinned shortlists per round, from the shared store */
const MROUNDS = [
  { id: "bootcamp", state: "done", title: "Robotics & Mechatronics Career Bootcamp", when: "17 Oct – 1 Nov 2026", tags: ["Robotics", "Mechanical", "Electronics", "Mechatronics"], go: "#projects/bootcamp", blurb: "Our first mentor search: one external mentor per session, sourced from four team networks." },
  { id: "agents", state: "next", title: "Agentic AI: From Models to Systems Workshop", when: "22 & 29 Nov 2026", tags: ["AI", "Education"], go: "#projects/agents", blurb: "Two-part workshop on building agents. Mentor: Gadim Gadimov (minute sheet)." },
  ...PROPOSALS.map(p => ({ ...p, state: "proposed", when: typeof p.sessions === "number" ? p.sessions + " sessions" : p.sessions })),
];
const mUi2 = { q: "", st: "all", tag: null, open: {}, hub: null, tab: {}, sess: {}, flash: null };
const SCOUT_IDS = () => TEAM.filter(t => MENTORS.some(m => m.scouts.includes(t.id))).sort((a, b) => MENTORS.filter(m => m.scouts.includes(b.id)).length - MENTORS.filter(m => m.scouts.includes(a.id)).length).map(t => t.id);
const byId = id => MENTORS.find(m => m.id === id);
const sessNo = m => { const x = m.mt?.session?.match(/^(\d)/); return x ? +x[1] : null; };
/* override: pinned shortlists win over automatic matches */
const matchPlanAuto = matchPlan;
matchPlan = function () {
  const auto = matchPlanAuto();
  Object.keys(M_PLAN).forEach(k => { const l = (M_PLAN[k] || []).map(byId).filter(Boolean); if (l.length) auto[k] = l; });
  return auto;
};
const skyLegend = () => `<div class="legend2 sky-lg">${[["accepted", "Accepted"], ["future", "Future"], ["contacted", "Contacted"], ["nofeedback", "No reply"], ["shortlisted", "Shortlisted"], ["scouted", "Scouted"], ["declined", "Declined / not a fit"]].map(([k, t]) => `<span><i style="background:${k === "declined" ? "transparent;border:1.5px solid var(--line-2)" : SCOL[k]};border-radius:50%"></i>${t}</span>`).join("")}</div>`;
const mSort = (a, b) => MSTAT[mStatus(b)][2] - MSTAT[mStatus(a)][2] || a.name.localeCompare(b.name);
const netToolbar = () => `<div class="at-bar">
  <div class="l"><div class="seg" role="group" aria-label="Status filter">${[["all", "All"], ["yes", "Said yes"], ["progress", "In progress"], ["scouted", "Scouted"], ["closed", "Closed"]].map(([k, t]) => `<button data-mst="${k}" class="${mUi2.st === k ? "on" : ""}">${t}</button>`).join("")}</div>
    <label class="search"><svg class="ic" viewBox="0 0 24 24" style="width:16px;height:16px"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><input id="m-q" placeholder="Search name, field or skill" value="${esc(mUi2.q)}" aria-label="Search mentors"></label></div>
  <div class="l">${mUi2.tag ? `<button class="btn ghost sm" id="m-clear">${esc(mUi2.tag)} ✕</button>` : ""}<button class="btn ghost sm" data-allnets="1">Expand all</button><button class="btn ghost sm" data-allnets="0">Collapse all</button></div>
</div>`;
let rcdT = null;
let mRoute = null;
let mFocus = null;
$("mentor-view").addEventListener("click", e => {
  if (e.target === $("mentor-view")) return closeMentors();
  const g = e.target.closest("[data-go]"); if (g) { const h = g.dataset.go; if (!h.startsWith("#mentors")) { $("mentor-view").hidden = true; $("nav-mentors").classList.remove("on"); clearInterval(rcdT); } location.hash = h; return; }
  const hub = e.target.closest("[data-hub]"); if (hub) { const id = hub.dataset.hub; mUi2.hub = mUi2.hub === id ? null : id; if (mUi2.hub) { mUi2.open[id] = true; } renderMentorIndex(); if (mUi2.hub) $("nets-sec").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  if (e.target.closest("[data-hubclear]")) { mUi2.hub = null; return renderMentorIndex(); }
  const dot = e.target.closest("[data-mdot]"); if (dot) return jumpTo(dot.dataset.mdot);
  const tn = e.target.closest("[data-tnet]"); if (tn) { const k = tn.dataset.tnet, sec = tn.closest(".mnet"); mUi2.open[k] = !sec.classList.contains("open"); return renderMGrid(); }
  const ts = e.target.closest("[data-tsess]"); if (ts) { const k = ts.dataset.tsess; mUi2.sess[k] = !ts.closest(".mnet").classList.contains("open"); return renderRound(mRoute); }
  const all = e.target.closest("[data-allnets]"); if (all) { const v = all.dataset.allnets === "1", pre = mRoute ? mRoute + "-" : ""; SCOUT_IDS().forEach(id => (mUi2.open[pre + id] = v)); return renderMGrid(); }
  const rt = e.target.closest("[data-rtab]"); if (rt) { mUi2.tab[mRoute] = rt.dataset.rtab; renderRound(mRoute); $("mv-body").scrollTop = 0; return; }
  const nt = e.target.closest("[data-mnote]"); if (nt) { nt.closest(".mrow").classList.toggle("show"); return; }
  const pin = e.target.closest("[data-pin]"); if (pin && isOwner && db) { const [rid, mid] = pin.dataset.pin.split("|"); const l = M_PLAN[rid] = M_PLAN[rid] || []; const i = l.indexOf(mid); i >= 0 ? l.splice(i, 1) : l.push(mid);
    db.doc("mentors/plans").set({ lists: JSON.parse(JSON.stringify(M_PLAN)), at: Date.now() }).catch(() => {}); renderMentors(); renderMentorHome(); return; }
  const tg = e.target.closest("[data-mtag]"); if (tg) { mUi2.tag = mUi2.tag === tg.dataset.mtag ? null : tg.dataset.mtag; renderMentorIndex(); $("nets-sec").scrollIntoView({ behavior: "smooth" }); return; }
  const st = e.target.closest("[data-mst]"); if (st) { mUi2.st = st.dataset.mst; document.querySelectorAll("[data-mst]").forEach(b => b.classList.toggle("on", b === st)); return renderMGrid(); }
  if (e.target.closest("#m-clear")) { mUi2.tag = null; return renderMentors(); }
});
$("mentor-view").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-hub],[data-mdot]")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
$("mentor-view").addEventListener("input", e => { if (e.target.id === "m-q") { mUi2.q = e.target.value; renderMGrid(); } });
$("mentor-view").addEventListener("change", e => {
  const s = e.target.closest("[data-mset]"); if (!s || !(isOwner && db)) return;
  const m = byId(s.dataset.mset);
  if (s.value === m.status) delete M_OVR[m.id]; else M_OVR[m.id] = s.value;
  db.doc("mentors/pipeline").set({ status: { ...M_OVR }, at: Date.now() }).catch(() => {});
  renderMentors(); renderMentorHome();
});
 /* bump with every hub version, after retaking the screenshots */
const gImg = id => "g/" + id + ".jpg?v=" + (typeof GUIDE_SHOTS !== "undefined" ? GUIDE_SHOTS.ver : 0);
 /* the version busts old cached screenshots */
const gThumb = c => c.steps.find(x => x.img)?.img;
let gSeen = [];
 try { gSeen = JSON.parse(localStorage.getItem("hub-guide-seen") || "[]"); } catch (e) {}
const gMarkSeen = id => { if (gSeen.includes(id)) return; gSeen.push(id); try { localStorage.setItem("hub-guide-seen", JSON.stringify(gSeen)); } catch (e) {} };
 /* chapters added since the team last saw the hub */
const G_ALL = [...GUIDE, { id: "roles", title: "Who can do what", blurb: "Every action in the hub and who is allowed to do it.", go: null, steps: [] }];
let gRoute = { ch: null, n: 0 };
let gFocus = null;
const gGo = h => { if (location.hash !== h) location.hash = h; else routeGuide(); };
$("guide-view").addEventListener("click", e => {
  if (e.target === $("guide-view")) return (location.hash = "");
  const ch = e.target.closest("[data-gch]"); if (ch) { const id = ch.dataset.gch; return gGo(id === "__index" ? "#guide" : "#guide/" + id); }
  const sp = e.target.closest("[data-gst]"); if (sp && !sp.disabled) { const c = G_ALL.find(x => x.id === gRoute.ch); const i = Math.min(Math.max(+sp.dataset.gst, 0), c.steps.length - 1); history.replaceState(null, "", "#guide/" + c.id + "/" + (i + 1)); gRoute.n = i; renderGuideChapter(); return; }
  const z = e.target.closest("[data-gzoom]"); if (z) { $("gz-img").src = z.dataset.gzoom; $("gz").hidden = false; return; }
  const g = e.target.closest("[data-ggo]"); if (g) { $("guide-view").hidden = true; $("nav-guide").classList.remove("on"); location.hash = g.dataset.ggo; if (!g.dataset.ggo) history.replaceState(null, "", location.pathname + location.search); return; }
});
$("gz").onclick = () => { $("gz").hidden = true; };
document.addEventListener("keydown", e => {
  if ($("guide-view").hidden) return;
  if (e.key === "Escape") { if (!$("gz").hidden) { $("gz").hidden = true; return; } return $("close-guide").onclick(); }
  if (!gRoute.ch || e.target.matches?.("input, textarea, select")) return;
  const c = G_ALL.find(x => x.id === gRoute.ch); if (!c?.steps.length) return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const i = gRoute.n + (e.key === "ArrowRight" ? 1 : -1); if (i < 0 || i >= c.steps.length) return; e.preventDefault(); gRoute.n = i; history.replaceState(null, "", "#guide/" + c.id + "/" + (i + 1)); renderGuideChapter(); }
});
$("close-guide").onclick = () => { history.replaceState(null, "", location.pathname + location.search); routeGuide(); };
$("nav-guide").onclick = () => (location.hash = "#guide");
$("open-guide").onclick = () => (location.hash = "#guide");
$("nav-home").addEventListener("click", () => { if (!$("guide-view").hidden) $("close-guide").onclick(); });
window.addEventListener("hashchange", routeGuide);
renderGuideHome();
if (location.hash.startsWith("#guide")) setTimeout(routeGuide);
/* ================= RAIL SCROLL + SWIPE BETWEEN SECTIONS =================
   The rail scrolls (down on a computer, sideways on a phone) once there are more sections than room.
   Swipe left / right on a phone, or two-finger swipe on a trackpad, to move to the next / previous section.
   Inside the guide, a swipe moves between steps instead. Swipes that start inside something that scrolls
   sideways (tables, strips, the rail itself), a text field or an open pop-up are left alone. */
const RAIL = document.querySelector(".rail");
const isPhone = () => matchMedia("(max-width: 720px)").matches;
const railTip = document.createElement("div");
 railTip.className = "rail-tip";
 railTip.hidden = true;
 document.body.appendChild(railTip);
RAIL.addEventListener("mouseover", e => { const b = e.target.closest("button"); b && RAIL.contains(b) ? showRailTip(b) : (railTip.hidden = true); });
RAIL.addEventListener("mouseleave", () => (railTip.hidden = true));
RAIL.addEventListener("focusin", e => { const b = e.target.closest("button"); if (b && b.matches(":focus-visible")) showRailTip(b); });
RAIL.addEventListener("focusout", () => (railTip.hidden = true));
/* on phones the bar lives directly in <body> so it can sit above the full-screen section pages; on computers it goes back into the layout */
const RAIL_HOME = RAIL.parentElement;
RAIL.addEventListener("scroll", () => { railTip.hidden = true; railFade(); }, { passive: true });
RAIL.addEventListener("click", e => { const b = e.target.closest("button[data-c]"); if (!b || !isPhone()) return; const i = SECTIONS.findIndex(([id]) => id === b.id); if (i >= 0) setTimeout(() => swipePill(SEC_NAME(b.id), i), 60); });
window.addEventListener("resize", () => requestAnimationFrame(railFit));
new MutationObserver(() => requestAnimationFrame(railShowActive)).observe(RAIL, { attributes: true, subtree: true, attributeFilter: ["class"] });
railFit();
 setTimeout(railFit, 600);
meltBuild();
new MutationObserver(() => requestAnimationFrame(meltActive)).observe(RAIL, { attributes: true, subtree: true, attributeFilter: ["class"] });
window.addEventListener("resize", () => requestAnimationFrame(meltLayout));
requestAnimationFrame(meltLayout);
 setTimeout(meltLayout, 700);
const SEC_NAME = id => id === "nav-recs" ? "Recommendations" : $(id)?.querySelector(".tip")?.textContent || "";
window.addEventListener("hashchange", () => setTimeout(syncNav, 0));
{ const mo = new MutationObserver(() => setTimeout(syncNav, 0)); ["team-view", "proj-view", "mentor-view", "drive-view", "rec-view", "insight-view", "cal-view", "guide-view"].forEach(id => $(id) && mo.observe($(id), { attributes: true, attributeFilter: ["hidden"] })); }
setTimeout(syncNav, 0);
const canScrollX = (n, dir) => dir > 0 ? n.scrollLeft < n.scrollWidth - n.clientWidth - 2 : n.scrollLeft > 2;
let tS = null;
document.addEventListener("touchstart", e => { if (e.touches.length !== 1) { tS = null; return; } const t = e.touches[0], bx = xBoxes(e.target); tS = { x: t.clientX, y: t.clientY, t: Date.now(), bx, pos: bx ? bx.map(n => n.scrollLeft) : null }; }, { passive: true });
document.addEventListener("touchmove", e => { if (e.touches.length !== 1) tS = null; }, { passive: true });
document.addEventListener("touchend", e => {
  if (!tS) return; const s = tS; tS = null; const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y;
  if (Date.now() - s.t > 700 || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
  const dir = dx < 0 ? 1 : -1;
  if (s.x < 18 || s.x > innerWidth - 18 || swipeBlocked() || !s.bx) return;
  /* a box that scrolled during the swipe keeps the gesture */
  if (s.bx.some((n, i) => Math.abs(n.scrollLeft - s.pos[i]) > 4)) return;
  swipe(dir);
}, { passive: true });
let wAcc = 0, wT = 0, wCool = 0;
document.addEventListener("wheel", e => {
  if (e.shiftKey || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.5) return;
  const now = Date.now(); if (now < wCool) return; if (now - wT > 250) wAcc = 0; wT = now;
  const bx = xBoxes(e.target);
  if (swipeBlocked() || !bx || bx.some(n => canScrollX(n, e.deltaX > 0 ? 1 : -1))) { wAcc = 0; return; }
  wAcc += e.deltaX; if (Math.abs(wAcc) > 180) { swipe(wAcc > 0 ? 1 : -1); wAcc = 0; wCool = now + 900; }
}, { passive: true });
const VIEW_CLOSE = {
  "guide-view": () => { $("guide-view").hidden = true; $("gz").hidden = true; renderGuideHome(); },
  "team-view": () => closeTeam(), "proj-view": () => closeProject(), "mentor-view": () => closeMentors(true),
  "drive-view": () => closeDrive(true), "rec-view": () => { $("rec-view").hidden = true; }, "insight-view": () => { $("insight-view").hidden = true; }, "cal-view": () => { $("cal-view").hidden = true; }
};
SECTIONS.forEach(([id]) => { const b = $(id); if (b) b.onclick = () => navSection(id); });
if ($("open-team")) $("open-team").onclick = () => navSection("nav-team");
const SKY_AR = 1060 / 620;
/* where the picture starts inside its box (SVG elements have no offsetLeft) */
const skyOff = (st, svg) => { const a = st.getBoundingClientRect(), r = svg.getBoundingClientRect(); return { l: r.left - a.left + st.scrollLeft, t: r.top - a.top + st.scrollTop }; };
const skyRoot = k => k === "max" ? $("sky-max") : $("mn-sky");
document.addEventListener("click", e => {
  const b = e.target.closest("[data-sky]"); if (!b) return;
  const k = b.closest("[data-skyroot]")?.dataset.skyroot; if (!k) return;
  e.stopPropagation();
  const a = b.dataset.sky, st = skyRoot(k).querySelector(".sky-stage");
  if (a === "in") skySet(k, SKY[k].z * 1.5); else if (a === "out") skySet(k, SKY[k].z / 1.5);
  else if (a === "reset") { const L = skyLimits(k, st); SKY[k].cx = SKY[k].cy = .5; SKY[k].z = L.start; skyRestore(k); }
  else if (a === "max") skyMaxOpen(); else if (a === "min") skyMaxClose();
}, true);
/* taps inside the full-screen map */
document.addEventListener("click", e => {
  const d = $("sky-max"); if (!d || !d.contains(e.target)) return;
  const hub = e.target.closest("[data-hub]"); if (hub) { const id = hub.dataset.hub; mUi2.hub = mUi2.hub === id ? null : id; if (mUi2.hub) mUi2.open[id] = true; renderMentorIndex(); skyMaxRedraw(); return; }
  if (e.target.closest("[data-hubclear]")) { mUi2.hub = null; renderMentorIndex(); skyMaxRedraw(); return; }
  const dot = e.target.closest("[data-mdot]"); if (dot) { skyMaxClose(true); jumpTo(dot.dataset.mdot); }
});
document.addEventListener("keydown", e => {
  if (e.key !== "Escape" || !$("sky-max")) return; e.stopImmediatePropagation(); skyMaxClose();
}, true);
document.addEventListener("keydown", e => {
  if ((e.key !== "Enter" && e.key !== " ") || !e.target.matches?.(".sky .core")) return; e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
});
/* the in-card map: keep zoom and position through every re-render */
{ const _rmi = renderMentorIndex; renderMentorIndex = function () { skyKeep("card"); _rmi.apply(this, arguments); requestAnimationFrame(() => skyRestore("card")); }; }
window.addEventListener("resize", () => requestAnimationFrame(() => { if ($("mn-sky")) skyRestore("card"); if ($("sky-max")) skyMaxRedraw(); }));
/* closing the Mentor Network also closes its full-screen map */
new MutationObserver(() => { if ($("mentor-view").hidden) skyMaxClose(true); }).observe($("mentor-view"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("click", e => { const b = e.target.closest("[data-coach]"); if (b) closeCoach(b.dataset.coach === "go"); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector(".coach")) closeCoach(false); });
window.addEventListener("hashchange", () => { if (location.hash) document.querySelector(".coach") && closeCoach(false); });
const LOAD_AT = Date.now();
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const myName = () => isOwner ? OWNER_NAME : PEOPLE.me;
const nameOfUid = uid => uid === PEOPLE.uid ? (myName() || "You") : uid === PEOPLE.ownerUid ? OWNER_NAME : PEOPLE.claims.find(c => c.uid === uid)?.name || null;
const first = n => (n || "Someone").split(" ")[0];
const colOf = n => PCOL[[...(n || "?")].reduce((a, c) => a + c.charCodeAt(0), 0) % PCOL.length];
const tShort = t => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const dayKey = t => new Date(t).toDateString();
const dayLabel = t => { const d = new Date(t), now = new Date(); if (d.toDateString() === now.toDateString()) return "Today"; const y = new Date(now); y.setDate(now.getDate() - 1); if (d.toDateString() === y.toDateString()) return "Yesterday"; return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }); };
const closeMe = () => { $("me-view").hidden = true; };
const closeNotify = () => { $("notify").hidden = true; };
let ATT_DIRTY = null;
const myRead = () => Math.max(CHAT.docs[PEOPLE.uid]?.read || 0, +lsGet("hub-chatread", 0));
$("me-chip").onclick = openMe;
$("me-view").addEventListener("click", e => {
  if (e.target === $("me-view") || e.target.closest("[data-meclose]")) return closeMe();
  const a = e.target.closest("[data-meact]"); if (!a) return;
  const k = a.dataset.meact, n = myName();
  if (k === "team") { closeMe(); openProfile(TEAM.find(x => x.name === n).id); }
  if (k === "chap") { closeMe(); openChap(chapOf(n).id); }
  if (k === "chat") { closeMe(); openChat(); }
  if (k === "guide") { closeMe(); location.hash = "#guide"; }
  if (k === "theme") { setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); renderMe(); }
  if (k === "toasts") { lsSet("hub-toasts", lsGet("hub-toasts", "1") === "1" ? "0" : "1"); renderMe(); }
});
$("bell").onclick = () => { const p = $("bell-pop"); p.hidden = !p.hidden; if (!p.hidden) { p.innerHTML = bellHTML(); setTimeout(() => { lsSet("hub-nread", Date.now()); renderBell(); }, 1200); } };
document.addEventListener("click", e => {
  const p = $("bell-pop");
  if (p && !p.hidden && !e.target.closest("#bell-pop, #bell")) p.hidden = true;
  if (e.target.closest("[data-ncompose]")) { p.hidden = true; return openNotify("custom"); }
  const nd = e.target.closest("[data-ndel]"); if (nd && isOwner && db) { db.doc("notices/" + nd.dataset.ndel).delete().catch(() => {}); return; }
  if (e.target.closest("[data-attnotify]")) { $("att-notify").hidden = true; return openNotify("attendance", ATT_DIRTY?.key); }
  if (e.target.closest("[data-attnotify-x]")) { $("att-notify").hidden = true; return; }
  if (e.target.closest("[data-chgo]") && !$("chat").hidden && e.target.closest("#chat")) closeChat();
  if (e.target.closest("#bell-pop [data-chgo]")) $("bell-pop").hidden = true;
  const nt = e.target.closest(".ntoast [data-chgo]"); if (nt) nt.closest(".ntoast").remove();
  const gg = e.target.closest("[data-gtgo]"); if (gg) { $("greet-toast").hidden = true; const k = gg.dataset.gtgo; if (k === "chat") openChat(); else if (k === "bell") { $("bell").click(); } else location.hash = k; }
});
$("notify").addEventListener("click", e => {
  if (e.target === $("notify") || e.target.closest("[data-nclose]")) return closeNotify();
  const k = e.target.closest("[data-nkind]"); if (k) return openNotify(k.dataset.nkind, NT.key);
  if (e.target.closest("[data-ncopy]")) {
    const f = new FormData($("notify-form")), txt = `${(NKIND[NT.kind] || NKIND.custom)[0]} ${f.get("title")}\n${f.get("body") || ""}\n\nSee it in the AI & Mechatronics Hub.`.trim();
    const b = e.target.closest("[data-ncopy]");
    navigator.clipboard?.writeText(txt).then(() => { b.textContent = "Copied ✓"; setTimeout(() => (b.textContent = "Copy for WhatsApp"), 1600); }).catch(() => { $("notify-err").textContent = "Copy didn't work here. Select the message text and copy it."; });
  }
});
$("notify").addEventListener("change", e => { if (e.target.name === "key") { NT.key = e.target.value; openNotify("attendance", NT.key); } });
$("notify").addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); closeNotify(); } });
$("notify-form").addEventListener("submit", async e => {
  e.preventDefault(); if (!(isOwner && db)) return;
  const f = new FormData(e.target), title = (f.get("title") || "").trim(), err = $("notify-err");
  if (!title) { err.textContent = "Add a title."; return; }
  const n = { kind: NT.kind, title, body: (f.get("body") || "").trim(), link: f.get("link") || "", chat: false, at: Date.now() };
  const btn = e.submitter; if (btn) btn.disabled = true;
  try { const id = "n" + n.at.toString(36); await db.doc("notices/" + id).set(n); if (!NOTICES.some(x => x.id === id)) NOTICES.push({ id, ...n }); rebuildChat(); renderBell(); renderChat(true); closeNotify(); ATT_DIRTY = null; toast({ ...n, title: "Sent · " + n.title }); }
  catch (x) { err.textContent = "Couldn't send. Try again."; } finally { if (btn) btn.disabled = false; }
});
$("chat-fab").onclick = openChat;
$("chat").addEventListener("click", async e => {
  if (e.target.closest("[data-cclose]")) return closeChat();
  if (e.target.closest("[data-cmembers]")) { const mb = $("chat-members"); mb.hidden = !mb.hidden; if (!mb.hidden) mb.innerHTML = chatMembers(); return; }
  const tg = e.target.closest("[data-cmtag]"); if (tg) { $("chat-members").hidden = true; const ta = $("chat-in"); ta.value = (ta.value && !/\s$/.test(ta.value) ? ta.value + " " : ta.value) + "@" + tg.dataset.cmtag + " "; ta.focus(); return; }
  if (!e.target.closest("#chat-members")) $("chat-members").hidden = true;
  if (!e.target.closest("#chat-act") && !e.target.closest("[data-cact]")) { $("chat-act").hidden = true; CHAT.actFor = null; }
  const ac = e.target.closest("[data-cact]"); if (ac) { e.stopPropagation(); return showActs(ac.dataset.cact, ac); }
  const rx = e.target.closest("[data-creact]"); if (rx) {
    if (!db || !myName() || PREVIEW) return;
    const [id, emo] = rx.dataset.creact.split("|"), react = { ...(CHAT.docs[PEOPLE.uid]?.react || {}) };
    if (react[id] === emo) delete react[id]; else react[id] = emo;
    $("chat-act").hidden = true;
    try { await writeMyChat({ react }); renderChat(true); } catch (x) { CHAT.err = "Couldn't save the reaction."; renderComposer(); } return; }
  const rp = e.target.closest("[data-creply]"); if (rp) { CHAT.reply = rp.dataset.creply; $("chat-act").hidden = true; renderComposer(); $("chat-in").focus(); return; }
  if (e.target.closest("[data-cnoreply]")) { CHAT.reply = null; return renderComposer(); }
  const cp = e.target.closest("[data-ccopy]"); if (cp) { const m = CHAT.msgs.find(x => x.id === cp.dataset.ccopy); navigator.clipboard?.writeText(m?.t || "").catch(() => {}); $("chat-act").hidden = true; return; }
  const dl = e.target.closest("[data-cdel]"); if (dl) {
    const target = CHAT.msgs.find(x => x.id === dl.dataset.cdel); if (!target) return; $("chat-act").hidden = true;
    const strip = l => (l || []).map(m => m.id === target.id ? { id: m.id, at: m.at, t: "", del: true } : m);
    try {
      if (target.uid === PEOPLE.uid) await writeMyChat({ msgs: strip(CHAT.docs[PEOPLE.uid]?.msgs) });
      else if (isOwner && db) { const d = CHAT.docs[target.uid]; const nd = { ...d, msgs: strip(d.msgs), at: Date.now() }; await db.doc("chat/" + target.uid).set(JSON.parse(JSON.stringify(nd))); CHAT.docs[target.uid] = nd; rebuildChat(); }
      renderChat(true);
    } catch (x) { CHAT.err = "Couldn't delete that message."; renderComposer(); } return; }
  const jp = e.target.closest("[data-cjump]"); if (jp) { const el = $("chat-list").querySelector(`[data-cm="${CSS.escape(jp.dataset.cjump)}"]`); el?.scrollIntoView({ block: "center", behavior: "smooth" }); el?.classList.add("flash"); setTimeout(() => el?.classList.remove("flash"), 1500); return; }
  if (e.target.closest("#chat-jump")) { $("chat-list").scrollTo({ top: $("chat-list").scrollHeight, behavior: "smooth" }); return; }
  const em = e.target.closest("[data-cemoji]"); if (em) { const ta = $("chat-in"); ta.value += em.dataset.cemoji; ta.focus(); return; }
  if (e.target.closest("[data-cemojis]")) { $("chat-emojis").hidden = !$("chat-emojis").hidden; return; }
  const mt = e.target.closest("[data-cment]"); if (mt) { const ta = $("chat-in"); ta.value = ta.value.replace(/@([^\s@]*)$/, "@" + mt.dataset.cment + " "); $("chat-mention").hidden = true; ta.focus(); return; }
  if (e.target.closest("#chat-send")) return sendChat();
});
$("chat-list").addEventListener("scroll", () => { const b = $("chat-list"); $("chat-jump").hidden = b.scrollHeight - b.scrollTop - b.clientHeight < 80; $("chat-act").hidden = true; }, { passive: true });
$("chat-list").addEventListener("dblclick", e => { const cm = e.target.closest(".cm"); if (cm && !e.target.closest("a, button")) { const id = cm.dataset.cm; const r = { ...(CHAT.docs[PEOPLE.uid]?.react || {}) }; if (!db || !myName() || PREVIEW) return; r[id] === "❤️" ? delete r[id] : (r[id] = "❤️"); writeMyChat({ react: r }).then(() => renderChat(true)).catch(() => {}); } });
let typingSent = 0;
$("chat-in").addEventListener("input", () => {
  autoGrow(); CHAT.err = ""; $("chat-err").hidden = true;
  const v = $("chat-in").value, m = v.match(/@([^\s@]*)$/); m ? mentionList(m[1]) : ($("chat-mention").hidden = true);
  if (Date.now() - typingSent > 2500 && v.trim()) { typingSent = Date.now(); myPresence({ typing: Date.now() }).catch(() => {}); }
});
$("chat-in").addEventListener("keydown", e => {
  const mb = $("chat-mention");
  if (!mb.hidden && (e.key === "Enter" || e.key === "Tab")) { e.preventDefault(); mb.querySelector("button.on")?.click(); return; }
  if (!mb.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); const bs = [...mb.querySelectorAll("button")], i = bs.findIndex(b => b.classList.contains("on")); bs[i]?.classList.remove("on"); bs[(i + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length]?.classList.add("on"); return; }
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendChat(); }
  if (e.key === "Escape") { e.stopPropagation(); if (!mb.hidden) mb.hidden = true; else if (CHAT.reply) { CHAT.reply = null; renderComposer(); } else closeChat(); }
});
$("chat-in").addEventListener("blur", () => { myPresence({ typing: 0 }).catch(() => {}); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("me-view").hidden) closeMe(); });
document.addEventListener("visibilitychange", markChatRead);
setInterval(() => { if (!$("chat").hidden) $("chat-sub").innerHTML = chatHead(); }, 2000);
const myPresence = (extra = {}) => PEOPLE.room ? PEOPLE.room.presence({ name: PEOPLE.me || null, uid: PEOPLE.uid, view: VIEWNAME(), ...extra }) : Promise.resolve();
/* ================= ADD MENTOR (owner) + CHAIR FEEDBACK (Chair's own account only) ================= */
const isChair = () => { try { return !!(PEOPLE.uid && PEOPLE.chairUid && PEOPLE.uid === PEOPLE.chairUid); } catch (e) { return false; } };
const fbDraft = {};
document.addEventListener("click", async e => {
  const v = e.target.closest("[data-fbv]"); if (v) { const [id, k] = v.dataset.fbv.split("|"); const d = fbDraft[id] = fbDraft[id] || {}; d.v = d.v === k ? null : k; v.parentElement.querySelectorAll("button").forEach(b => { const kk = b.dataset.fbv.split("|")[1]; b.className = d.v === kk ? "on " + FBV[kk][1] : ""; }); return; }
  const sv = e.target.closest("[data-fbsave]"); if (sv) { const id = sv.dataset.fbsave, d = fbDraft[id] || {}, ta = document.querySelector(`[data-fbt="${CSS.escape(id)}"]`); d.t = (ta?.value || "").trim();
    const err = document.querySelector(`[data-fberr="${CSS.escape(id)}"]`);
    if (!d.v && !d.t) { if (err) err.textContent = "Pick a verdict or write a note."; return; }
    const next = JSON.parse(JSON.stringify(CHAIR_FB)); (next[id] = next[id] || []).push({ v: d.v || null, t: d.t, at: Date.now() });
    sv.disabled = true; try { await saveChairFb(next, id); delete fbDraft[id]; Object.keys(CHAIR_FB).forEach(k => delete CHAIR_FB[k]); Object.assign(CHAIR_FB, next); mUi2.keepOpen = id; renderMentors(); renderMentorHome(); } catch (x) {} finally { sv.disabled = false; } return; }
  const dl = e.target.closest("[data-fbdel]"); if (dl && isChair()) { const [id, i] = dl.dataset.fbdel.split("|"); const next = JSON.parse(JSON.stringify(CHAIR_FB)); (next[id] || []).splice(+i, 1); if (next[id] && !next[id].length) delete next[id];
    try { await saveChairFb(next, id); Object.keys(CHAIR_FB).forEach(k => delete CHAIR_FB[k]); Object.assign(CHAIR_FB, next); mUi2.keepOpen = id; renderMentors(); renderMentorHome(); } catch (x) {} return; }
  const md = e.target.closest("[data-mdel]"); if (md) { const m = byId(md.dataset.mdel); if (!canDelMentor(m)) return;
    const next = M_ADDED.filter(x => x.src === m.src && x.id !== m.id);
    try { await writeAdded(m.src, next); if (m.src === "owner") ADD_SRC.owner = next.map(({ src: _s, ...y }) => y); else if (ADD_SRC.people[m.src]) ADD_SRC.people[m.src].list = next.map(({ src: _s, ...y }) => y); refreshAdded(); } catch (x) {} return; }
});
document.addEventListener("input", e => { const t = e.target.closest("[data-fbt]"); if (t) { const d = fbDraft[t.dataset.fbt] = fbDraft[t.dataset.fbt] || {}; d.t = t.value; } });
/* keep a mentor's feedback panel open after a re-render */
new MutationObserver(() => { const id = mUi2.keepOpen; if (!id) return; const r = document.getElementById("mr-" + id) || document.querySelector(`[id$="${CSS.escape(id)}"].mrow`); if (r) { r.classList.add("show"); mUi2.keepOpen = null; } }).observe(document.body, { childList: true, subtree: true });
const canAddMentor = () => !!db && !SNAP && !PREVIEW && (isOwner || !!PEOPLE.me);
const canDelMentor = m => !!(m?.added && db && !PREVIEW && (isOwner || m.src === PEOPLE.uid));
const refreshAdded = () => { applyAdded(); renderMentorHome(); renderRecHome(); renderChapter(); if (!$("mentor-view").hidden && !document.activeElement?.matches?.("#mentor-view select, #mentor-view input, #mentor-view textarea")) renderMentors(); };
const mAddUi = { tags: [] };
const closeAddMentor = () => { $("madd").hidden = true; };
$("madd").addEventListener("click", e => {
  if (e.target === $("madd") || e.target.closest("[data-maddclose]")) return closeAddMentor();
  const t = e.target.closest("[data-matag]"); if (t) { const k = t.dataset.matag, i = mAddUi.tags.indexOf(k); i >= 0 ? mAddUi.tags.splice(i, 1) : mAddUi.tags.push(k); t.classList.toggle("on", i < 0); }
});
$("madd").addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); closeAddMentor(); } });
$("madd-form").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target), name = (f.get("name") || "").trim(), url = (f.get("url") || "").trim(), err = $("madd-err");
  if (!name) { err.textContent = "Add a name."; return; }
  if (url && !/^https:\/\/([a-z]+\.)?linkedin\.com\/in\//i.test(url)) { err.textContent = "That doesn't look like a LinkedIn profile link (linkedin.com/in/…)."; return; }
  const slug = (url.match(/linkedin\.com\/in\/([^/?#]+)/i)?.[1] || name).toLowerCase().normalize("NFKD").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "");
  const dup = MENTORS.find(m => m.id === slug || m.name.toLowerCase() === name.toLowerCase() || (url && m.url.replace(/\/$/, "").toLowerCase() === url.replace(/\/$/, "").toLowerCase()));
  if (dup) { err.textContent = `${dup.name} is already in the network.`; return; }
  if (!mAddUi.tags.length) { err.textContent = "Pick at least one area."; return; }
  const x = { id: slug, name, url, field: (f.get("field") || "").trim(), tags: [...mAddUi.tags], by: f.get("by"), status: f.get("status"), at: Date.now() };
  const src = isOwner ? "owner" : PEOPLE.uid; if (!src) { err.textContent = "The hub can't tell who you are yet. Reload and pick your name."; return; }
  const next = [...M_ADDED.filter(m => m.src === src), x];
  e.submitter && (e.submitter.disabled = true);
  writeAdded(src, next).then(() => {
    if (src === "owner") ADD_SRC.owner = next.map(({ src: _s, ...y }) => y); else ADD_SRC.people[src] = { name: PEOPLE.me, list: next.map(({ src: _s, ...y }) => y) };
    refreshAdded(); closeAddMentor(); if ($("mentor-view").hidden) location.hash = "#mentors"; setTimeout(() => jumpTo(slug), 500);
  }).catch(() => { err.textContent = isOwner ? "Couldn't save. Try again." : "Couldn't save. Your invitation may be view-only. Ask Hüseyn for contributor access."; }).finally(() => { if (e.submitter) e.submitter.disabled = false; });
});
$("m-add-h").onclick = openAddMentor;
$("m-add-home").onclick = openAddMentor;
$("close-mentors").onclick = () => closeMentors();
$("nav-mentors").onclick = () => (location.hash = "#mentors");
$("open-mentors").onclick = () => (location.hash = "#mentors");
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("mentor-view").hidden) closeMentors(); });
window.addEventListener("hashchange", routeMentors);
renderMentorHome();
const DFOLDERS = [
  { id: DRIVE_ROOT, key: "", title: "AI & Mechatronics", parent: null, owner: "IMechE ASOIU", modified: "2026-11-03", blurb: "The team's shared Drive folder." },
  { id: "1eqNb3H82fkMltz4nhjvOrMzFjhZHxIIm", key: "proposed", title: "Proposed projects", parent: DRIVE_ROOT, owner: "Hüseyn Amanatov", modified: "2026-10-17", blurb: "Minute sheets for projects the team has put forward, by proposal round." },
  { id: "1JBOu8EM_4qYzRnU5R85DiZchoRred4_0", key: "proposed/1st", title: "1st Proposals", parent: "1eqNb3H82fkMltz4nhjvOrMzFjhZHxIIm", owner: "Hüseyn Amanatov", modified: "2026-12-12", blurb: "First round: the bootcamp minute sheet and five project ideas, all on the IMechE minute-sheet template." },
  { id: "1xmFZ156gX1qImJ3eOlHrD9HeKcJ3HeW3", key: "proposed/2nd", title: "2nd Proposals", parent: "1eqNb3H82fkMltz4nhjvOrMzFjhZHxIIm", owner: "Hüseyn Amanatov", modified: "2026-12-12", blurb: "Second round: the AI Agents workshop minute sheet." },
  { id: "1WVaXyTxoglf2xsJD_5EPe1M8HGln28Cu", key: "approved", title: "Approved Projects", parent: DRIVE_ROOT, owner: "Hüseyn Amanatov", modified: "2026-12-12", blurb: "Proposals the chapter has approved: a copy of each approved minute sheet." },
  { id: "16fdCKnrbcPoL0dlMnnu0e3bqJ7_tK18Z", key: "attendance", title: "Attendance Lists", parent: DRIVE_ROOT, owner: "Hüseyn Amanatov", modified: "2026-10-17", blurb: "Attendance sheets, one per project." },
];
 /* from the shared store: files/meta */
const dUi = { open: {} };
let dRoute = { kind: "folder", key: "" };
const dFolder = key => DFOLDERS.find(f => f.key === key);
const dFolderById = id => DFOLDERS.find(f => f.id === id);
const dFile = id => DFILES.find(f => f.id === id);
const dKids = id => DFOLDERS.filter(f => f.parent === id);
const dUploads = id => D_META.uploads.filter(u => u.folder === id);
const dFilesIn = id => id === APPROVED_ID ? DFILES.filter(f => f.prop && !f.dupOf && stageOf(f.prop) === "approved") : DFILES.filter(f => f.parent === id);
const dDeep = id => dFilesIn(id).length + dUploads(id).length + dKids(id).reduce((a, k) => a + dDeep(k.id), 0);
const dSize = b => b > 1e6 ? (b / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1e3)) + " KB";
const dDate = d => fmtDate(d, { day: "numeric", month: "short", year: "numeric" });
const dDriveUrl = (f, folderId) => f.ext === "sheet" ? `https://docs.google.com/spreadsheets/d/${f.id}/edit` : `https://drive.google.com/file/d/${folderId === APPROVED_ID && f.approvedCopy ? f.approvedCopy : (f.drive || f.id)}/view`;
const dFolderUrl = id => `https://drive.google.com/drive/folders/${id}`;
const propOf = pid => PROPOSALS.find(p => p.id === pid) || (pid === "agents" ? { id: "agents", title: "Agentic AI: From Models to Systems", tags: ["AI", "Education"] } : pid === "bootcamp" ? { id: "bootcamp", title: "AI & Mechatronics Career Bootcamp", tags: ["Robotics", "Mechatronics", "Electronics"] } : null);
const stageOf = pid => D_META.stage[pid] || (pid === "agents" || pid === "bootcamp" ? "approved" : "1st");
const upKind = u => u.kind === "link" ? "link" : /pdf/.test(u.type) ? "pdf" : /^image\//.test(u.type) ? "img" : "file";
let dFocus = null;
let assetsNs;
$("drive-view").addEventListener("click", async e => {
  if (e.target === $("drive-view")) return closeDrive();
  const g = e.target.closest("[data-go]"); if (g) { const h = g.dataset.go; if (!h.startsWith("#files")) { $("drive-view").hidden = true; $("nav-files").classList.remove("on"); } location.hash = h; return; }
  const dl = e.target.closest("[data-dlink]"); if (dl) { const f = $("dlinkf-" + dl.dataset.dlink); f.hidden = !f.hidden; f.querySelector("input")?.focus(); return; }
  const ds = e.target.closest("[data-dlsave]"); if (ds) {
    const box = ds.closest(".dlinkf"), name = box.querySelector("[data-dln]").value.trim(), url = box.querySelector("[data-dlu]").value.trim();
    if (!/^https?:\/\//i.test(url)) { box.querySelector("[data-dlu]").focus(); return; }
    D_META.uploads.push({ id: "l" + Date.now(), kind: "link", name: name || url.replace(/^https?:\/\//, "").slice(0, 60), url, folder: ds.dataset.dlsave, at: Date.now() });
    saveDMeta(); return renderDrive();
  }
  const un = e.target.closest("[data-dunup]"); if (un) {
    const i = D_META.uploads.findIndex(u => u.id === un.dataset.dunup); if (i < 0) return;
    const [u] = D_META.uploads.splice(i, 1); saveDMeta(); renderDrive();
    if (u.asset) { try { (assetsNs ??= await window.claude?.use?.("assets"))?.delete(u.asset).catch(() => {}); } catch {} }
  }
});
$("drive-view").addEventListener("change", async e => {
  const st = e.target.closest("[data-dstage]"); if (st && isOwner && db) { if (st.value === "1st") delete D_META.stage[st.dataset.dstage]; else D_META.stage[st.dataset.dstage] = st.value; saveDMeta(); renderDrive(); return; }
  const up = e.target.closest("[data-dupload]"); if (!up || !up.files?.[0]) return;
  const file = up.files[0], msg = $("dup-msg");
  try {
    assetsNs ??= await window.claude?.use?.("assets");
    if (!assetsNs) { msg.textContent = "Uploading is available when the hub is opened from its link."; return; }
    msg.textContent = `Uploading ${file.name}…`;
    const r = await assetsNs.upload(file);
    D_META.uploads.push({ id: "u" + Date.now(), kind: "file", asset: r.id, url: r.url, name: file.name, type: r.contentType || file.type, size: r.sizeBytes || file.size, folder: up.dataset.dupload, at: Date.now() });
    saveDMeta(); renderDrive();
  } catch (err) { msg.textContent = `Could not upload: ${err?.message || err?.code || "unknown error"}. Word files need to be saved as PDF first.`; }
});
$("close-drive").onclick = () => closeDrive();
$("nav-files").onclick = () => (location.hash = "#files");
$("open-drive").onclick = () => (location.hash = "#files");
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("drive-view").hidden) closeDrive(); });
window.addEventListener("hashchange", routeDrive);
renderDriveHome();
/* ================= MENTOR CARD (popover) ================= */
/* Any element with data-mpop opens a small card: "s:<session>:<i>" = a session mentor, "m:<id>" = a Mentor Network entry, "agents" = the workshop mentor. */
const normUrl = u => (u || "").toLowerCase().replace(/^https?:\/\/(www\.|[a-z]{2}\.)?/, "").replace(/\/+$/, "");
const MPOP = document.createElement("div");
MPOP.className = "mpop";
 MPOP.hidden = true;
 MPOP.setAttribute("role", "dialog");
 MPOP.setAttribute("aria-label", "Mentor card");
document.body.appendChild(MPOP);
const closeMpop = () => { MPOP.hidden = true; };
document.addEventListener("click", e => {
  const t = e.target.closest("[data-mpop]");
  if (t) { e.preventDefault(); e.stopPropagation(); return openMpop(t); }
  if (MPOP.hidden || e.target.closest(".mpop") && !e.target.closest("[data-mpclose],[data-mpteam],[data-mpgo]")) return;
  const tm = e.target.closest("[data-mpteam]"); const g = e.target.closest("[data-mpgo]");
  closeMpop();
  if (tm) { ["proj-view", "mentor-view", "drive-view", "rec-view", "insight-view", "cal-view"].forEach(id => $(id) && ($(id).hidden = true)); location.hash = "#team"; setTimeout(() => openProfile(tm.dataset.mpteam), 60); }
  if (g) { ["proj-view", "mentor-view", "drive-view", "rec-view", "insight-view", "cal-view"].forEach(id => $(id) && ($(id).hidden = true)); location.hash = g.dataset.mpgo; }
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && !MPOP.hidden) { e.stopImmediatePropagation(); closeMpop(); } }, true);
window.addEventListener("resize", closeMpop);
document.addEventListener("scroll", closeMpop, true);
/* ================= RECOMMENDATIONS ================= */
/* What to run next, ranked by readiness, plus which mentors to contact and who to follow up with.
   Each recommendation has its own page with tabs. */
const RFACT = [
  ["sheet", "Minute sheet written", 15, p => DFILES.some(f => f.prop === p.id) ? 1 : 0, "Write the minute sheet on the IMechE template."],
  ["sessions", "Sessions planned", 10, p => PROPDOCS[DFILES.find(f => f.prop === p.id && !f.dupOf)?.id]?.sessions ? 1 : 0, "Fill in the agenda with dates and session topics."],
  ["budget", "Budget filled", 10, p => PROPDOCS[DFILES.find(f => f.prop === p.id && !f.dupOf)?.id]?.budget != null ? 1 : 0, "Complete the budget table (even £0 counts)."],
  ["pool", "Mentor pool depth", 20, p => Math.min(1, MENTORS.filter(m => m.tags.includes(p.tags[0])).length / 8), "Scout more mentors with the project's main skill."],
  ["yes", "A mentor in this field said yes", 20, p => MENTORS.some(m => ["accepted", "future"].includes(mStatus(m)) && m.tags.includes(p.tags[0])) ? 1 : 0, "Contact the top suggested mentors first."],
  ["stage", "Pipeline stage", 15, p => ({ "1st": 0, "2nd": .5, approved: 1 })[stageOf(p.id)], "Move it to 2nd proposals once the team agrees, then approve it."],
  ["cost", "Low cost", 10, p => { const d = PROPDOCS[DFILES.find(f => f.prop === p.id && !f.dupOf)?.id]; return d?.budget == null ? 0 : d.budget <= 100 ? 1 : .5; }, "Keep the budget under £100 or find a sponsor."],
];
const recList = () => PROPOSALS.map(p => ({ p, ...readiness(p) })).sort((a, b) => b.score - a.score);
const recUi = { tab: {}, open: { next: true } };
let recRoute = null;
let rFocus = null;
$("rec-view").addEventListener("click", e => {
  if (e.target === $("rec-view")) return (location.hash = "");
  const g = e.target.closest("[data-go]"); if (g) { const h = g.dataset.go; if (!h.startsWith("#recs")) { $("rec-view").hidden = true; $("nav-recs").classList.remove("on"); } location.hash = h; return; }
  const gr = e.target.closest("[data-rgrp]"); if (gr) { recUi.open[gr.dataset.rgrp] = !gr.closest(".mnet").classList.contains("open"); return renderRecIndex(); }
  const t = e.target.closest("[data-rtab2]"); if (t) { recUi.tab[recRoute] = t.dataset.rtab2; renderRec(recRoute); }
});
$("close-recs").onclick = () => { history.replaceState(null, "", location.pathname + location.search); routeRecs(); };
$("nav-recs").onclick = () => (location.hash = "#recs");
$("open-recs").onclick = () => (location.hash = "#recs");
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("rec-view").hidden && MPOP.hidden) $("close-recs").onclick(); });
window.addEventListener("hashchange", routeRecs);
$("rec-home").addEventListener("click", e => { const b = e.target.closest("[data-rgo]"); if (b) location.hash = b.dataset.rgo; });
renderRecHome();
const insCur = () => insRoute?.id || INS_OURS;
const iInit = n => n.split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const iChip = r => `<span class="ipc ${r[5] ? "in" : ""}" title="${esc(r[2])} · ${YLAB[r[3]] || r[3]} · ${esc(r[4])}${r[5] ? " · accepted" : ""}"><i style="background:${UCOL[r[1]] || "#94a3b8"}">${esc(iInit(r[0]))}</i>${esc(r[0])}${r[5] ? `<b>✓</b>` : ""}</span>`;
const insUi = { tab: {}, open: {} };
let insRoute = null, insFocus = null;
const iDate = (iso, add = 0) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + add); return d; };
const iDay = d => `${d.getDate()} ${MON[d.getMonth()]}`;
const iPct = (a, b) => b ? Math.round(a / b * 100) : 0;
const iP = id => INS.projects[id];
const iCol = id => INS_COL[id] || "var(--ins)";
const hr2 = h => String(h).padStart(2, "0") + ":00";
/* charts are drawn at the width they will show at, so the labels stay readable on a phone */
const insW = () => Math.max(300, Math.min(820, (($("iv-body")?.clientWidth) || 680) - 56));
const REDUCED = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const cu = (v, suf = "") => `<span data-cu="${v}" data-suf="${suf}">${v}${suf}</span>`;
$("insight-view").addEventListener("pointermove", e => { const h = e.target.closest?.("[data-tli]"); const w = e.target.closest?.("[data-tl]"); if (h && w) insTip(w, h.dataset.tli); });
$("insight-view").addEventListener("pointerleave", e => { document.querySelectorAll("#insight-view [data-tl]").forEach(insTipOff); }, true);
$("insight-view").addEventListener("click", e => {
  if (e.target === $("insight-view")) return (location.hash = "");
  const g = e.target.closest("[data-go]"); if (g) { location.hash = g.dataset.go; return; }
  const h = e.target.closest("[data-tli]"); if (h) { const w = h.closest("[data-tl]"); insTip(w, h.dataset.tli); const box = w.querySelector('[data-whobox="day"]'); if (box) { box.hidden = false; box.innerHTML = insWhoBox("day", h.dataset.tli, "Registered on " + iDay(iDate(w.dataset.start, +h.dataset.tli))); } return; }
  if (e.target.closest("[data-whox]")) { const b = e.target.closest(".iwho"); b.hidden = true; b.innerHTML = ""; document.querySelectorAll("#iv-body .wsel").forEach(x => x.classList.remove("wsel")); return; }
  const tg = e.target.closest("[data-iptog]"); if (tg) { insUi.open[tg.dataset.iptog] = !tg.closest(".mnet").classList.contains("open"); $("ip-list").innerHTML = insPeopleList(); return; }
  const wh = e.target.closest("[data-who]"); if (wh) { const k = wh.dataset.who, box = $("iv-body").querySelector(`[data-whobox="${k}"]`); if (box) { const same = wh.classList.contains("wsel"); document.querySelectorAll(`#iv-body [data-who="${k}"]`).forEach(x => x.classList.remove("wsel")); if (same) { box.hidden = true; box.innerHTML = ""; } else { wh.classList.add("wsel"); box.hidden = false; box.innerHTML = insWhoBox(k, wh.dataset.wv, wh.dataset.wl); } } }
  const s = e.target.closest("[data-dseg]"); if (s) {
    const dn = s.closest("[data-donut]"), i = s.dataset.dseg, btn = dn.querySelector(`button[data-dseg="${i}"]`), on = !btn.classList.contains("on");
    dn.querySelectorAll("[data-dseg]").forEach(x => { x.classList.toggle("on", on && x.dataset.dseg === i); x.classList.toggle("dim", on && x.dataset.dseg !== i); });
    const n = dn.querySelector(".id-n"), sub = dn.querySelector(".id-s");
    if (on) { n.textContent = btn.dataset.n; sub.textContent = `${iPct(+btn.dataset.n, +dn.dataset.tot)}% · ${btn.dataset.a} in`; } else { n.textContent = dn.dataset.tot; sub.textContent = "applicants"; }
    const box = dn.parentElement.querySelector('[data-whobox="field"]'); if (box) { box.hidden = !on; box.innerHTML = on ? insWhoBox("field", btn.dataset.t, btn.dataset.t) : ""; }
  }
});
$("close-ins").onclick = () => { history.replaceState(null, "", location.pathname + location.search); routeInsights(); window.dispatchEvent(new HashChangeEvent("hashchange")); };
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("insight-view").hidden && (typeof MPOP === "undefined" || MPOP.hidden)) $("close-ins").onclick(); });
window.addEventListener("hashchange", routeInsights);
$("insight-view").addEventListener("input", e => { if (e.target.id !== "ip-q") return; insUi.q = e.target.value; $("ip-list").innerHTML = insPeopleList(); });
$("insight-view").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("[data-who][role=button]")) { e.preventDefault(); e.target.click(); } });
{ let t = 0, w0 = 0; window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { const w = $("iv-body")?.clientWidth; if ($("insight-view").hidden || Math.abs(w - w0) < 40) return; w0 = w; renderIns(); }, 250); }); }
$("ins-home").addEventListener("click", e => { const b = e.target.closest("[data-igo]"); if (b) location.hash = b.dataset.igo; });
$("open-ins").onclick = () => (location.hash = "#insights");
renderInsHome();
                         /* events/<id> from the shared store */
const calUi = { y: 0, m: 0, view: "month", hide: {}, open: {}, day: null, edit: null };
const cIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const cD = iso => new Date(iso + "T12:00:00");
const cAdd = (iso, n) => { const d = cD(iso); d.setDate(d.getDate() + n); return cIso(d); };
const cToday = () => cIso(new Date());
const cFmt = (iso, o = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) => cD(iso).toLocaleDateString("en-GB", o);
const cTime = ts => ts ? ts.slice(11, 16) : "";
{ const t = new Date(); calUi.y = t.getFullYear(); calUi.m = t.getMonth(); }
const cCol = e => (CAL_PROJ[e.proj] || CAL_PROJ.other).c;
$("cal-view").addEventListener("click", async e => {
  if (e.target === $("cal-view")) return (location.hash = "");
  const q = s => e.target.closest(s);
  let b;
  if ((b = q("[data-cgo]"))) { location.hash = b.dataset.cgo; return; }
  if ((b = q("[data-cday]"))) { calSetDay(calUi.day === b.dataset.cday && calUi.view === "month" ? null : b.dataset.cday); return; }
  if ((b = q("[data-cmon]"))) { const d = new Date(calUi.y, calUi.m + +b.dataset.cmon, 1); calUi.y = d.getFullYear(); calUi.m = d.getMonth(); calUi.day = null; history.replaceState(null, "", `#calendar/${calUi.y}-${String(calUi.m + 1).padStart(2, "0")}`); renderCalendar(); return; }
  if (q("[data-ctoday]")) { const t = new Date(); calUi.y = t.getFullYear(); calUi.m = t.getMonth(); calSetDay(cToday()); return; }
  if ((b = q("[data-cview]"))) { calUi.view = b.dataset.cview; renderCalendar(); return; }
  if ((b = q("[data-cproj]"))) { calUi.hide[b.dataset.cproj] = !calUi.hide[b.dataset.cproj]; renderCalendar(); return; }
  if ((b = q("[data-ctog]"))) { calUi.open[b.dataset.ctog] = !b.closest(".mnet").classList.contains("open"); renderCalendar(); return; }
  if (q("[data-cclose]")) { calSetDay(null); return; }
  if (q("[data-cnew]")) { calUi.edit = "new"; renderCalendar(); $("cform")?.querySelector("input")?.focus(); return; }
  if ((b = q("[data-cedit]"))) { calUi.edit = b.dataset.cedit; renderCalendar(); return; }
  if (q("[data-ccancel]")) { calUi.edit = null; renderCalendar(); return; }
  if ((b = q("[data-cdel]"))) {
    if (!isOwner || !db) return; const id = b.dataset.cdel;
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; setTimeout(() => { if (b.isConnected) { b.dataset.sure = ""; b.textContent = "Delete"; } }, 3000); return; }
    try { await db.doc("events/" + id).delete(); delete CALDB[id]; renderCalendar(); } catch (err) { console.warn(err); }
  }
});
$("cal-view").addEventListener("submit", async e => {
  if (e.target.id !== "cform") return; e.preventDefault();
  if (!isOwner || !db) return;
  const f = new FormData(e.target), v = Object.fromEntries([...f.entries()].map(([k, x]) => [k, String(x).trim()]));
  if (!v.title || !/^\d{4}-\d\d-\d\d$/.test(v.date)) return;
  if (v.end && v.end <= v.date) v.end = "";
  if (v.link && !/^https?:\/\//i.test(v.link)) v.link = "";
  const id = e.target.dataset.id || ("e" + Date.now().toString(36));
  const doc = { title: v.title.slice(0, 90), date: v.date, end: v.end || "", time: v.time.slice(0, 30), kind: CAL_KIND[v.kind] ? v.kind : "event", proj: CAL_PROJ[v.proj] ? v.proj : "other", note: v.note.slice(0, 600), link: v.link.slice(0, 300), at: Date.now() };
  const btn = e.target.querySelector("[type=submit]"); btn.disabled = true; btn.textContent = "Saving…";
  try { await db.doc("events/" + id).set(doc); CALDB[id] = doc; calUi.edit = null; calSetDay(doc.date); renderCalHome(); }
  catch (err) { btn.disabled = false; btn.textContent = "Could not save, try again"; console.warn(err); }
});
$("close-cal").onclick = () => { history.replaceState(null, "", location.pathname + location.search); routeCalendar(); window.dispatchEvent(new HashChangeEvent("hashchange")); };
document.addEventListener("keydown", e => {
  if ($("cal-view").hidden || e.target.matches?.("input, textarea, select")) return;
  if (e.key === "Escape") { calUi.day ? calSetDay(null) : $("close-cal").onclick(); }
  else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { if (!calUi.day) return; calSetDay(cAdd(calUi.day, e.key === "ArrowLeft" ? -1 : 1)); }
});
window.addEventListener("hashchange", routeCalendar);
$("cal-home").addEventListener("click", e => { const b = e.target.closest("[data-chgo]"); if (b) location.hash = "#calendar/" + b.dataset.chgo; });
$("open-cal").onclick = () => (location.hash = "#calendar");
renderCalHome();
/* ================= ATTENDANCE TRACKER (one per project) ================= */
/* marks: one letter per session — A attended · E excused · X absent · - not marked */
const ATT_BASE = {
  bootcamp: {
    sessions: SESSIONS.map(s => ({ label: "S" + s.n, date: s.date })),
    rule: { mode: "credit", threshold: 80 },
    flags: [],
    people: [{"id":"p1","name":"Ağayev Rinat","group":"Participant","marks":"EAEAA"},{"id":"p2","name":"Axundov Nicat","group":"Participant","marks":"AAAXA"},{"id":"p3","name":"Alışova Sara","group":"Participant","marks":"AAEAA"},{"id":"p4","name":"Aslanov Azər","group":"Participant","marks":"AAAAA"},{"id":"p5","name":"Bayramova Aydan","group":"Participant","marks":"AXXXX"},{"id":"p6","name":"Daşdəmirli Zərifə","group":"Participant","marks":"AXAAA"},{"id":"p7","name":"Əliyeva Gülay","group":"Participant","marks":"EAAEA"},{"id":"p8","name":"Əzimova Fidan","group":"Participant","marks":"AAEAX"},{"id":"p9","name":"Həsənova Aydan","group":"Participant","marks":"AAAAA"},{"id":"p10","name":"Hüseynova Türkay","group":"Participant","marks":"AXEAA"},{"id":"p11","name":"Xəlilov Vaqif","group":"Participant","marks":"AAAAA"},{"id":"p12","name":"Qasımova Nərgiz","group":"Participant","marks":"AAAXA"},{"id":"p13","name":"Qəhrəmanov Kənan","group":"Participant","marks":"AAXAA"},{"id":"p14","name":"Qafarzadə Məhəmməd","group":"Participant","marks":"AAAAA"},{"id":"p15","name":"Kərimli Riad","group":"Participant","marks":"AAAAA"},{"id":"p16","name":"Nəcəfov Nurlan","group":"Participant","marks":"AAAXA"},{"id":"p17","name":"Nərgiz Ələkbərova","group":"Board","marks":"EAEXA"},{"id":"p18","name":"Şəbnəm Cabbarlı","group":"Board","marks":"XXXXX"},{"id":"p19","name":"Əzizə Hacıyeva","group":"Board","marks":"AEAEX"},{"id":"p20","name":"Aydan Osmanlı","group":"Board","marks":"AAAXA"}],
  },
  agents: {
    sessions: [{ label: "S1", date: "2026-11-22" }, { label: "S2", date: "2026-11-29" }],
    rule: { mode: "strict", threshold: 100 },
    flags: [{ key: "submitted", label: "Project presented", short: "Project", required: true }],
    /* the 19 accepted from the form (highlighted green); names in Azerbaijani spelling, surname first (22 Nov) */
    people: [{"id":"a11","name":"Abbaslı Nuray","group":"Participant","marks":"AA","rank":6},{"id":"a19","name":"Abdullayev Ziya","group":"Participant","marks":"AX"},{"id":"a16","name":"Ağayev Rinat","group":"Participant","marks":"AA","rank":5},{"id":"a10","name":"Əlizadə Məzahim","group":"Participant","marks":"AA","rank":7},{"id":"a17","name":"Əsgərov Telman","group":"Participant","marks":"AX"},{"id":"a6","name":"Həsənli Fidan","group":"Participant","marks":"AX"},{"id":"a8","name":"Həsənli Jalə","group":"Participant","marks":"AA","rank":2,"place":2},{"id":"a7","name":"İmanov Fərid","group":"Participant","marks":"AA","rank":4},{"id":"a12","name":"İnayətov Nurlan","group":"Participant","marks":"AX"},{"id":"a2","name":"Qəribli Əli","group":"Participant","marks":"AX"},{"id":"a15","name":"Mahmudlu Rəsul","group":"Participant","marks":"AX"},{"id":"a5","name":"Manaflı Elcan","group":"Participant","marks":"AA","rank":1,"place":1},{"id":"a1","name":"Məhərrəmli Əli","group":"Participant","marks":"AA","rank":10},{"id":"a14","name":"Məmmədəliyev Ramil","group":"Participant","marks":"AX"},{"id":"a4","name":"Məmmədov Ağayar","group":"Participant","marks":"AX"},{"id":"a13","name":"Mustafazadə Ömər","group":"Participant","marks":"AX"},{"id":"a3","name":"Nəbiyev Əmirxan","group":"Participant","marks":"AA","rank":9},{"id":"a9","name":"Paşazadə Cavad","group":"Participant","marks":"AA","rank":11},{"id":"a18","name":"Vəlizadə Tofiq","group":"Participant","marks":"AA","rank":8},{"id":"a20","name":"Osmanlı Aydan","group":"Participant","marks":"AA","rank":3,"place":3}],
  },
};
const ATT = JSON.parse(JSON.stringify(ATT_BASE));
const isContest = key => ATT_KIND[key] === "contest";
const placeTxt = p => PLACE[p?.place] ? PLACE[p.place][1] : "";
const AZ = new Intl.Collator("az");
const canEditAtt = () => isOwner && !!db;
const ruleOf = key => ATT_UI.preview[key] || ATT[key].rule;
const pctTxt = v => v == null ? "—" : Math.round(v) + "%";
const sessDate = d => fmtDate(d, { day: "numeric", month: "short" });
const medalHTML = (p, ed) => { const k = +p.place || 0, m = PLACE[k]; return ed ? `<button class="medal p${k}" data-place="${p.id}" aria-label="${esc(p.name)}: ${m ? m[1] : "no place"}. Click to change" title="${m ? m[1] : "No place"}">${m ? m[0] : "—"}</button>` : `<span class="medal p${k}" title="${m ? m[1] : "No place"}">${m ? m[0] : "—"}</span>`; };
const addRowHTML = () => `<div class="addrow"><input id="att-new" placeholder="Add participant — full name" maxlength="80" aria-label="New participant name"><button class="btn sm" id="att-add">Add</button></div>`;
/* ----- persistence ----- */
let attT = null;
let dlNs;
 const claudeDownloads = () => (dlNs ??= (window.claude?.use ? window.claude.use("downloads").catch(() => null) : Promise.resolve(null)));
/* ----- mark picker: a small window beside the cell with Attended / Excused / Absent / Clear ----- */
const MKP = document.createElement("div");
MKP.className = "mkpick";
 MKP.hidden = true;
 MKP.setAttribute("role", "dialog");
 MKP.setAttribute("aria-label", "Set attendance");
document.body.appendChild(MKP);
let mkTarget = null;
MKP.addEventListener("click", e => { const b = e.target.closest("[data-mkset]"); if (b) setMk(b.dataset.mkset); });
document.addEventListener("keydown", e => {
  if (MKP.hidden) return;
  const k = e.key.toUpperCase();
  if (["A", "E", "X"].includes(k)) { e.preventDefault(); if (k === "E" && isContest(mkTarget?.key)) return; setMk(k); }
  else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); setMk("-"); }
  else if (e.key === "Escape") { e.stopImmediatePropagation(); MKP.hidden = true; mkTarget = null; }
}, true);
document.addEventListener("mousedown", e => { if (!MKP.hidden && !e.target.closest(".mkpick, [data-cell]")) { MKP.hidden = true; mkTarget = null; } }, true);
document.addEventListener("scroll", () => { if (!MKP.hidden) { MKP.hidden = true; mkTarget = null; } }, true);
document.addEventListener("toggle", e => { if (e.target.classList?.contains("prop-tog")) mUi2.propOpen = e.target.open; }, true);
document.addEventListener("click", e => {
  const key = attKey(); if (!key) return;
  const inPv = e.target.closest("#pv-body, #pdrawer"); if (!inPv) return;
  const P = ATT[key], t = e.target;
  const cell = t.closest("[data-cell]");
  if (cell && canEditAtt()) return openMkPick(cell, key);
  const fl = t.closest("[data-flag]");
  if (fl && canEditAtt()) { const [id, k] = fl.dataset.flag.split(":"), p = P.people.find(x => x.id === id); p.flags = { ...(p.flags || {}), [k]: !p.flags?.[k] }; return attChanged(key); }
  const per = t.closest("[data-person]"); if (per) return openPerson(key, per.dataset.person);
  const pl = t.closest("[data-place]"); if (pl && canEditAtt()) { const p = P.people.find(x => x.id === pl.dataset.place), nx = ((+p.place || 0) + 1) % 4; if (nx) p.place = nx; else delete p.place; return attChanged(key); }
  const sp = t.closest("[data-setplace]"); if (sp && canEditAtt()) { const p = P.people.find(x => x.id === ATT_UI.person), k = +sp.dataset.setplace; if (k) p.place = k; else delete p.place; return attChanged(key); }
  const md = t.closest("[data-mode]"); if (md) { ATT_UI.preview[key] = { ...ruleOf(key), mode: md.dataset.mode }; if (JSON.stringify(ATT_UI.preview[key]) === JSON.stringify(P.rule)) delete ATT_UI.preview[key]; return renderAttendance(key); }
  const fi = t.closest("[data-filter]"); if (fi) { ATT_UI.filter = fi.dataset.filter; document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("on", b === fi)); return renderMatrix(key); }
  const so = t.closest("[data-sort]"); if (so) { const k = isNaN(+so.dataset.sort) ? so.dataset.sort : +so.dataset.sort; ATT_UI.dir = ATT_UI.sort === k ? -ATT_UI.dir : (k === "rate" ? -1 : 1); ATT_UI.sort = k; return renderMatrix(key); }
  const co = t.closest("[data-col]"); if (co) { ATT_UI.col = ATT_UI.col === +co.dataset.col ? null : +co.dataset.col; renderAttendance(key); return $("mx").scrollIntoView({ behavior: "smooth", block: "nearest" }); }
  const gr = t.closest("[data-group]"); if (gr && canEditAtt()) { P.people.find(x => x.id === ATT_UI.person).group = gr.dataset.group; return attChanged(key); }
  if (t.closest("#rule-reset")) { delete ATT_UI.preview[key]; return renderAttendance(key); }
  if (t.closest("#rule-save") && canEditAtt()) { P.rule = { ...ATT_UI.preview[key] }; delete ATT_UI.preview[key]; return attChanged(key); }
  if (t.closest("#att-csv")) return exportCSV(key);
  if (t.closest("#att-add") && canEditAtt()) { const v = $("att-new").value.trim(); if (!v) return $("att-new").focus(); P.people.push({ id: "p" + Date.now().toString(36), name: v, group: "Participant", marks: "-".repeat(P.sessions.length) }); attChanged(key); return $("att-new")?.focus(); }
  if (t.closest("#pd-del") && canEditAtt()) { t.closest(".pf-sec").innerHTML = `<p class="note">Remove ${esc(P.people.find(x => x.id === ATT_UI.person).name)} and their attendance?</p><div class="tools"><button class="btn sm" id="pd-del-yes">Remove</button><button class="btn ghost sm" id="pd-del-no">Keep</button></div>`; return; }
  if (t.closest("#pd-del-yes") && canEditAtt()) { P.people = P.people.filter(x => x.id !== ATT_UI.person); closePerson(); return attChanged(key); }
  if (t.closest("#pd-del-no")) return openPerson(key, ATT_UI.person);
});
document.addEventListener("input", e => {
  const key = attKey(); if (!key) return;
  if (e.target.id === "att-q") { ATT_UI.q = e.target.value; return renderMatrix(key); }
  if (e.target.id === "thr") { ATT_UI.preview[key] = { ...ruleOf(key), threshold: +e.target.value }; $("thr-v").textContent = "≥ " + e.target.value + "%"; renderMatrix(key); }
  if (e.target.id === "pd-note" && canEditAtt()) { ATT[key].people.find(x => x.id === ATT_UI.person).note = e.target.value; saveAtt(key); }
  if (e.target.id === "pd-team" && canEditAtt()) { const p = ATT[key].people.find(x => x.id === ATT_UI.person), v = e.target.value.trim(); if (v) p.team = v; else delete p.team; saveAtt(key); renderMatrix(key); }
  if (e.target.id === "pd-name" && canEditAtt()) { const v = e.target.value.trim(); if (v) { ATT[key].people.find(x => x.id === ATT_UI.person).name = v; saveAtt(key); renderMatrix(key); } }
});
document.addEventListener("change", e => {
  const key = attKey(); if (!key) return;
  if (e.target.id === "thr") { if (JSON.stringify(ATT_UI.preview[key]) === JSON.stringify(ATT[key].rule)) delete ATT_UI.preview[key]; renderAttendance(key); $("thr")?.focus(); }
});
document.addEventListener("keydown", e => {
  const key = attKey(); if (!key) return;
  if (e.key === "Enter" && e.target.id === "att-new") $("att-add").click();
  if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("[data-col]")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
});
$("pdrawer-close").onclick = closePerson;
window.addEventListener("hashchange", routeProjects);
renderProjects();
routeProjects();
routeMentors();
 routeDrive();
 routeRecs();
 routeInsights();
 routeCalendar();
setTheme(document.documentElement.dataset.theme || "light");
document.querySelectorAll("[data-theme-set]").forEach(b => (b.onclick = () => setTheme(b.dataset.themeSet)));
$("nav-theme").onclick = () => setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
/* ================= PEOPLE & PRESENCE ================= */
/* Who is in the hub right now (like the avatars in Google Sheets) and who has visited.
   A visitor picks their own name once from ROSTER; only the owner can change anyone else's.
   ROSTER: the owner sends Claude the names to list here. */
const ROSTER = [...TEAM, ...CHAPTER].map(m => m.name);
const ROSTER_T = TEAM.map(m => m.name), ROSTER_C = CHAPTER.map(m => m.name);
const trustName = (uid, name) => !name ? null : name === OWNER_NAME && (!PEOPLE.ownerUid || uid !== PEOPLE.ownerUid) && !(uid && uid === PEOPLE.uid && isOwner) ? null : name;
const VIEWNAME = () => { const h = location.hash; return h.startsWith("#team") ? "Team" : h.startsWith("#projects") ? "Projects" : h.startsWith("#mentors") ? "Mentor Network" : h.startsWith("#files") ? "Team Drive" : h.startsWith("#recs") ? "Recommendations" : "Home"; };
const ago = t => { if (!t || !isFinite(t)) return "—"; const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : fmtDate(new Date(t).toISOString().slice(0, 10), { day: "numeric", month: "short" }); };
renderChapter();
const rosterOpts = cur => (cur === "Guest" ? `<option selected>Guest</option>` : "") + [["AI & Mechatronics", ROSTER_T], ["Chapter Lead Team", ROSTER_C]].map(([g, l]) => `<optgroup label="${g}">${l.map(n => `<option ${n === cur ? "selected" : ""}>${esc(n)}</option>`).join("")}</optgroup>`).join("");
/* a small greeting when someone opens the hub: who they are and who else is here */
let greeted = false, greetT = 0;
let gTries = 0, gLockUntil = 0;
$("pk-guest").onclick = () => { $("pk-gform").hidden = false; $("pk-pass").focus(); };
$("pk-gform").addEventListener("submit", async e => {
  e.preventDefault(); const err = $("pk-gerr");
  if (Date.now() < gLockUntil) { err.textContent = "Too many tries. Wait a minute."; return; }
  let ok = false; try { ok = (await sha256($("pk-pass").value)) === GUEST_HASH; } catch (x) { err.textContent = "This browser can't check the password here."; return; }
  if (!ok) { gTries++; $("pk-pass").value = ""; if (gTries >= 5) { gLockUntil = Date.now() + 60000; gTries = 0; err.textContent = "Too many tries. Wait a minute."; } else err.textContent = "Wrong password."; return; }
  $("pk-pass").value = ""; $("pk-gform").hidden = true; err.textContent = "";
  pickName(GUEST);
});
document.addEventListener("click", e => {
  if (e.target.closest("[data-pvexit]")) { try { sessionStorage.removeItem("hub-preview"); if (localStorage.getItem("hub-me") === GUEST) localStorage.removeItem("hub-me"); } catch (x) {} location.reload(); return; }
  if (e.target.closest("[data-pvstart]")) { try { sessionStorage.setItem("hub-preview", "1"); localStorage.removeItem("hub-me"); } catch (x) {} location.reload(); }
});
document.addEventListener("click", e => {
  const o = e.target.closest("#online");
  const pop = $("online-pop");
  if (o) { pop.hidden = !pop.hidden; if (!pop.hidden) pop.innerHTML = onlinePopHTML(onlineList()); return; }
  if (pop && !pop.hidden && !e.target.closest("#online-pop")) pop.hidden = true;
  if (e.target.closest("[data-pick-open]")) { pop.hidden = true; return openPicker(); }
  const pk = e.target.closest("[data-pick]"); if (pk) return pickName(pk.dataset.pick);
  if (e.target.closest("#picker-later")) { $("picker").hidden = true; return; }
  if (e.target.closest("[data-gt-close]")) { $("greet-toast").hidden = true; if (!gSeen.length) setTimeout(showCoach, 300); return; }
  if (e.target.closest("[data-tour]")) { $("greet-toast").hidden = true; location.hash = "#guide"; return; }
  const pc = e.target.closest("[data-pchair]"); if (pc && isOwner && db) { db.doc("people/_chair").set({ uid2: pc.dataset.pchair, at: Date.now() }).catch(() => {}); return; }
  const del = e.target.closest("[data-pdel]"); if (del && isOwner && db) { db.doc("people/" + del.dataset.pdel).delete().catch(() => {}); return; }
});
document.addEventListener("change", e => { const s = e.target.closest("[data-pset]"); if (s && isOwner && db) db.doc("people/" + s.dataset.pset).update({ name: s.value }).catch(() => {}); });
setInterval(renderPeopleHome, 60000);
initStore().finally(() => initPeople());
