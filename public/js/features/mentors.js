// AI & Mechatronics Hub — functions: mentors
// Classic script: shares global scope with the other files; load order is set in index.html.

function mentorMatches(tags, n = 3, avoid = []) {
  const bonus = { accepted: 1.5, future: 1.5, contacted: .5, shortlisted: .25, scouted: 0, nofeedback: -1, declined: -3, nofit: -9 };
  const w = t => (t === "Education" ? .6 : 2);
  return MENTORS.filter(m => m.tags.includes(tags[0]) && !avoid.includes(m.id))
    .map(m => ({ m, s: m.tags.filter(t => tags.includes(t)).reduce((a, t) => a + w(t), 0) + (bonus[mStatus(m)] || 0) - (chairNotes(m).some(n => n.v === "later" || /no[t]? now/i.test(n.t)) ? 1 : 0) - (chairNotes(m).some(n => n.v === "no") ? 4 : 0) }))
    .sort((a, b) => b.s - a.s || a.m.name.localeCompare(b.m.name)).slice(0, n).map(x => x.m);
}
/* one shortlist per upcoming or proposed project, spreading people so the same names do not fill every card */
function matchPlan() {
  const used = [], plan = {};
  [["agents", ["AI", "Education"]], ...PROPOSALS.map(p => [p.id, p.tags])].forEach(([id, tags]) => {
    let picks = mentorMatches(tags, 3, used);
    if (picks.length < 3) picks = picks.concat(mentorMatches(tags, 3 - picks.length, picks.map(x => x.id)));
    picks.forEach(m => used.push(m.id)); plan[id] = picks;
  });
  return plan;
}
function mStats() {
  const st = MENTORS.map(mStatus), c = k => st.filter(s => k.includes(s)).length;
  return { total: MENTORS.length, short: c(SHORT), contacted: c(CONTACTED), responded: c(RESPONDED), accepted: c(["accepted"]), future: c(["future"]) };
}
function funnelSVG(S) {
  const rows = [["Scouted", S.total], ["Shortlisted", S.short], ["Contacted", S.contacted], ["Responded", S.responded], ["Accepted", S.accepted]];
  const W = 560, rh = 34, H = rows.length * rh + 4, lw = 96, max = S.total || 1;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mentor pipeline funnel">${rows.map(([k, v], i) => {
    const w = Math.max(4, (v / max) * (W - lw - 70)), y = i * rh + 4, pct = i ? Math.round(v / rows[i - 1][1] * 100) : null;
    return `<text class="lbl" x="0" y="${y + 18}">${k}</text><rect x="${lw}" y="${y}" width="${w}" height="${rh - 10}" rx="6" fill="var(--accent)" opacity="${1 - i * .14}"/>
      <text class="val" x="${lw + w + 8}" y="${y + 17}">${v}${pct != null && rows[i - 1][1] ? `<tspan class="lbl" dx="6">${pct}%</tspan>` : ""}</text>`; }).join("")}</svg>`;
}
function fitWhy(m, tags) { const hit = m.tags.filter(t => tags.includes(t)); return hit.length ? hit.join(" + ") : "adjacent field"; }
function renderMentorHome() {
  const S = mStats();
  $("mentor-home").innerHTML = `
    <div class="mh-grid">
      ${[["Scouted", S.total, `${SCOUT_IDS().length} team networks`], ["Shortlisted", S.short, "for bootcamp sessions"], ["Contacted", S.contacted, `${S.responded} replied`], ["Accepted", S.accepted, `${S.future} more for future work`]].map(([k, v, d]) => `<div class="at-kpi"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join("")}
    </div>
    <div class="mh-next"><span class="eyebrow">AI Agents workshop · mentor found</span><div class="mchips"><button class="mchip" data-mpop="agents"><b>Gadim Gadimov</b><span>Named in the Agentic AI minute sheet</span></button></div></div>`;
}
/* ---------- constellation: the team's networks as one picture ---------- */
function skySVG(o = {}) {
  /* o.portrait: a tall layout for the full-screen map on a phone held upright (team members above and below the centre) */
  const P = !!o.portrait, W = P ? 640 : 1060, H = P ? 1080 : 620, cx = W / 2, cy = H / 2, ids = SCOUT_IDS();
  const ang = P ? [-120, -60, 60, 120, 180, 0] : [-150, -30, 30, 150, -90, 90], rx = P ? 260 : 345, ry = P ? 304 : 170;
  const hubs = ids.map((id, i) => { const a = ang[i % ang.length] * Math.PI / 180; return { id, t: scoutOf(id), x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) * 1.25, a }; });
  const pos = {}, extra = [];
  hubs.forEach(h => {
    const mine = MENTORS.filter(m => m.scouts[0] === h.id).sort((a, b) => MSTAT[mStatus(b)][2] - MSTAT[mStatus(a)][2]);
    const out = Math.atan2(h.y - cy, h.x - cx);
    mine.forEach((m, i) => {
      const ring = i < 11 ? 0 : 1, k = ring ? i - 11 : i, n = ring ? Math.max(1, mine.length - 11) : Math.min(11, mine.length);
      const spread = ring ? 2.9 : 3.5, r = ring ? 108 : 72;
      const th = out + (n === 1 ? 0 : (k / (n - 1) - .5) * spread);
      pos[m.id] = { x: h.x + r * Math.cos(th), y: h.y + r * Math.sin(th), h: h.id };
    });
  });
  MENTORS.forEach(m => m.scouts.slice(1).forEach(s => { const h = hubs.find(x => x.id === s); if (h && pos[m.id]) extra.push([pos[m.id], h]); }));
  const dim = id => mUi2.hub && mUi2.hub !== id;
  return `<svg viewBox="0 0 ${W} ${H}" class="sky" role="img" aria-label="Mentor network: ${ids.length} team members and the ${MENTORS.length} people they found">
    <defs>${hubs.map(h => `<clipPath id="cp-${P ? "p" : ""}${h.id}"><circle cx="${h.x}" cy="${h.y}" r="29"/></clipPath>`).join("")}
      <radialGradient id="skyglow"><stop offset="0" stop-color="var(--accent)" stop-opacity=".22"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${cx}" cy="${cy}" r="170" fill="url(#skyglow)"/>
    ${hubs.map(h => `<line class="sp ${dim(h.id) ? "dim" : ""}" x1="${cx}" y1="${cy}" x2="${h.x}" y2="${h.y}"/>`).join("")}
    ${extra.map(([p, h]) => `<line class="xl" x1="${p.x}" y1="${p.y}" x2="${h.x}" y2="${h.y}"/>`).join("")}
    ${MENTORS.map((m, i) => { const p = pos[m.id]; if (!p) return ""; const h = hubs.find(x => x.id === p.h); const st = mStatus(m);
      return `<g class="nd ${dim(p.h) ? "dim" : ""} st-${st}" data-mdot="${esc(m.id)}" style="animation-delay:${(i % 25) * 18}ms" tabindex="0" role="button" aria-label="${esc(m.name)}, ${MSTAT[st][0]}">
        <line x1="${h.x}" y1="${h.y}" x2="${p.x}" y2="${p.y}"/>${st === "accepted" || st === "future" ? `<circle class="halo" cx="${p.x}" cy="${p.y}" r="15" fill="${SCOL[st]}"/>` : ""}
        <circle class="hit" cx="${p.x}" cy="${p.y}" r="14"/>
        <circle cx="${p.x}" cy="${p.y}" r="${st === "accepted" ? 10 : 8}" fill="${["declined", "nofit"].includes(st) ? "var(--sheet)" : SCOL[st]}" stroke="${SCOL[st]}" stroke-width="1.6"/>
        <title>${esc(m.name)} — ${esc(m.field)} · ${MSTAT[st][0]}</title></g>`; }).join("")}
    <g class="core ${mUi2.hub ? "sel" : ""}" data-hubclear tabindex="0" role="button" aria-label="AI and Mechatronics: show everyone"><title>Show everyone</title><circle class="cpulse" cx="${cx}" cy="${cy}" r="54"/><circle cx="${cx}" cy="${cy}" r="54"/><text x="${cx}" y="${cy - 4}" text-anchor="middle">AI &amp;</text><text x="${cx}" y="${cy + 15}" text-anchor="middle">Mechatronics</text></g>
    ${hubs.map(h => { const n = MENTORS.filter(m => m.scouts.includes(h.id)).length, ac = MENTORS.filter(m => m.scouts.includes(h.id) && ["accepted", "future"].includes(mStatus(m))).length;
      const below = h.y > cy; return `<g class="hub ${mUi2.hub === h.id ? "on" : ""} ${dim(h.id) ? "dim" : ""}" data-hub="${h.id}" tabindex="0" role="button" aria-label="${esc(h.t.name)}'s network, ${n} people">
        <circle class="ring" cx="${h.x}" cy="${h.y}" r="34"/>
        ${h.t.photo ? `<image href="${esc(h.t.photo)}" x="${h.x - 29}" y="${h.y - 29}" width="58" height="58" clip-path="url(#cp-${P ? "p" : ""}${h.id})" preserveAspectRatio="xMidYMid slice"/>` : `<circle cx="${h.x}" cy="${h.y}" r="29" fill="var(--panel-2)"/><text x="${h.x}" y="${h.y + 4}" text-anchor="middle" class="ini">${esc(initials(h.t))}</text>`}
        <text class="hn" x="${h.x}" y="${below ? h.y + 152 : h.y - 140}" text-anchor="middle">${esc(h.t.name.split(" ")[0])}</text>
        <text class="hs" x="${h.x}" y="${below ? h.y + 170 : h.y - 122}" text-anchor="middle">${n} people${ac ? ` · ${ac} yes` : ""}</text></g>`; }).join("")}
  </svg>`;
}
/* ---------- one compact row per person ---------- */
function mRow(m, opt = {}) {
  const ed = isOwner && !!db, st = mStatus(m), pinned = opt.round && (M_PLAN[opt.round] || []).includes(m.id);
  return `<div class="mrow ${mUi2.flash === m.id ? "flash" : ""}" id="mr-${esc(opt.pre || "")}${esc(m.id)}">
    <span class="sdot" style="background:${["declined", "nofit"].includes(st) ? "transparent" : SCOL[st]};border-color:${SCOL[st]}" title="${MSTAT[st][0]}"></span>
    <span class="mr-n"><a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.name)} <span aria-hidden="true">↗</span></a><small>${esc(m.field)}${m.addedBy ? ` · added by ${esc(m.addedBy.split(" ")[0])}` : ""}</small></span>
    <span class="mr-t">${awaitingChair(m) ? `<span class="tag await" title="Added ${esc(fmtDate(new Date(m.added).toISOString().slice(0, 10), { day: "numeric", month: "short" }))} · the Chair has not given feedback yet">Awaiting Chair</span>` : m.added ? `<span class="tag new">New</span>` : ""}${opt.why ? `<span class="tag hl">${esc(opt.why)}</span>` : m.tags.slice(0, awaitingChair(m) || m.added ? 1 : 2).map(t => `<span class="tag">${t}</span>`).join("")}${m.mt && !opt.noSess ? `<span class="grp">S${sessNo(m)}${/backup/.test(m.mt.session) ? " backup" : ""}</span>` : ""}</span>
    <span class="mr-s">${ed ? `<select data-mset="${esc(m.id)}" aria-label="Status of ${esc(m.name)}">${M_ORDER.map(k => `<option value="${k}" ${st === k ? "selected" : ""}>${MSTAT[k][0]}</option>`).join("")}</select>` : mPill(m)}</span>
    <span class="mr-a">${(() => { const n = chairNotes(m).length; return n ? `<button class="ib" data-mnote aria-label="Chair's feedback · Madina Jafarova" title="Chair's feedback · Madina Jafarova">💬<b>${n}</b></button>` : isChair() ? `<button class="ib fb-open" data-mnote aria-label="Give feedback" title="Give feedback">✎</button>` : ""; })()}${canDelMentor(m) ? `<button class="ib" data-mdel="${esc(m.id)}" title="Remove this added mentor" aria-label="Remove ${esc(m.name)}">🗑</button>` : ""}${opt.round && ed ? `<button class="ib pin ${pinned ? "on" : ""}" data-pin="${esc(opt.round)}|${esc(m.id)}" title="${pinned ? "Remove from" : "Add to"} this project's shortlist" aria-pressed="${pinned}">${pinned ? "★" : "☆"}</button>` : ""}</span>
    ${chairNotes(m).length || isChair() ? `<div class="mr-notes"><p class="mr-nh">${pAv("Madina Jafarova")}Chair's feedback · Madina Jafarova</p>${fbListHTML(m)}${isChair() ? fbFormHTML(m) : ""}</div>` : ""}
  </div>`;
}
function statusBar(list) {
  const c = {}; list.forEach(m => { const s = mStatus(m); c[s] = (c[s] || 0) + 1; });
  return `<span class="sbar" aria-hidden="true">${M_ORDER.filter(k => c[k]).map(k => `<i style="flex:${c[k]};background:${["declined", "nofit"].includes(k) ? "var(--line)" : SCOL[k]}"></i>`).join("")}</span>`;
}
/* ---------- networks: one collapsible block per team member ---------- */
function mFilter(m) {
  const q = mUi2.q.trim().toLowerCase(), st = mStatus(m);
  const grp = { progress: ["shortlisted", "contacted", "nofeedback"], closed: ["declined", "nofit"], yes: ["accepted", "future"] };
  if (mUi2.st !== "all" && !(grp[mUi2.st] || [mUi2.st]).includes(st)) return false;
  if (mUi2.tag && !m.tags.includes(mUi2.tag)) return false;
  return !q || (m.name + " " + m.field + " " + m.tags.join(" ")).toLowerCase().includes(q);
}
function netsHTML(opt = {}) {
  const filtering = mUi2.q.trim() || mUi2.st !== "all" || mUi2.tag;
  const blocks = SCOUT_IDS().map(id => {
    const t = scoutOf(id), all = MENTORS.filter(m => m.scouts.includes(id) && (!opt.only || opt.only(m)));
    const list = all.filter(mFilter).sort(opt.sort || mSort);
    if (!all.length || (filtering && !list.length)) return "";
    const key = (opt.pre || "") + id, open = mUi2.open[key] ?? (filtering ? true : !!opt.openAll);
    const sh = all.filter(m => SHORT.includes(mStatus(m))).length, yes = all.filter(m => ["accepted", "future"].includes(mStatus(m)));
    return `<section class="mnet ${open ? "open" : ""}">
      <button class="mnet-h" data-tnet="${key}" aria-expanded="${open}">
        ${avatar(t)}<span class="mnet-who"><b>${esc(t.name)}'s network</b><small>${esc(t.role)}${yes.length ? ` · brought in ${yes.map(m => esc(m.name.split(" ")[0])).join(", ")}` : ""}</small></span>
        <span class="mnet-nums"><span><b>${all.length}</b> people</span><span><b>${sh}</b> shortlisted</span><span><b>${yes.length}</b> yes</span></span>
        ${statusBar(all)}<svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      ${open ? `<div class="mnet-b">${list.map(m => mRow(m, { ...opt.row, pre: opt.pre, why: opt.why?.(m) })).join("") || `<div class="at-empty">No one here matches these filters.</div>`}</div>` : ""}
    </section>`;
  }).join("");
  return blocks || `<div class="at-empty">No one matches these filters.</div>`;
}
/* ---------- index page ---------- */
function roundCard(r) {
  const plan = matchPlan(), [st, cls] = RSTATE[r.state];
  const who = r.id === "bootcamp" ? SESSIONS.flatMap(s => s.mentors || []).filter((x, i, a) => a.findIndex(y => y.n === x.n) === i).map(x => x.n) : r.id === "agents" ? ["Gadim Gadimov"] : (plan[r.id] || []).map(m => m.name);
  const sub = r.id === "bootcamp" ? `${MENTORS.filter(m => m.mt).length} shortlisted · ${SESSIONS.length}/${SESSIONS.length} sessions covered` : r.id === "agents" ? "Mentor found · from the minute sheet" : M_PLAN[r.id]?.length ? `${M_PLAN[r.id].length} on the shortlist` : `${MENTORS.filter(m => m.tags.includes(r.tags[0])).length} in the pool · 3 suggested`;
  return `<button class="rcard st-${r.state}" data-go="#mentors/${r.id}">
    <span class="rc-top"><span class="pill ${cls}">${st}</span><span class="note">${esc(r.when)}</span></span>
    <b class="rc-t">${esc(r.title)}</b>
    <span class="tags">${r.tags.slice(0, 3).map(t => `<span class="tag">${t}</span>`).join("")}</span>
    <span class="rc-who">${who.slice(0, 3).map(n => `<span>${esc(n)}</span>`).join("")}${who.length > 3 ? `<span>+${who.length - 3}</span>` : ""}</span>
    <span class="rc-f"><span class="note">${sub}</span><span class="lnk">Open ›</span></span>
  </button>`;
}
function renderMentorIndex() {
  const S = mStats();
  const tagCount = MTAGS.map(t => [t, MENTORS.filter(m => m.tags.includes(t)).length]).filter(x => x[1]), tmax = Math.max(...tagCount.map(x => x[1]));
  $("mv-body").innerHTML = `
    <div class="pv-sec mn-hero">
      <div class="mn-l">
        <div class="eyebrow">The network so far</div>
        <p class="mn-big"><b>${SCOUT_IDS().length}</b> scouts found <b>${S.total}</b> people. <b>${S.contacted}</b> were asked, <b>${S.responded}</b> answered, <b class="g">${S.accepted + S.future}</b> said yes.</p>
        <div class="mn-kpis">
          <div><span>Response rate</span><b>${S.contacted ? Math.round(S.responded / S.contacted * 100) : 0}%</b></div>
          <div><span>Yes rate</span><b>${S.contacted ? Math.round((S.accepted + S.future) / S.contacted * 100) : 0}%</b></div>
          <div><span>Projects served</span><b>${MROUNDS.filter(r => r.state === "done").length}<small> / ${MROUNDS.length}</small></b></div>
        </div>
        <p class="note">Tap a team member in the map to open their network below, tap any dot to jump to that person, and tap the AI &amp; Mechatronics circle in the middle to show everyone again. Use + and − to zoom, or ⤢ to open the map full screen.</p>
        ${mUi2.hub ? `<button class="btn ghost sm" data-hubclear>Show everyone</button>` : ""}
      </div>
      <div class="mn-sky" id="mn-sky" data-skyroot="card"><div class="sky-tools">${skyTools(false)}</div><div class="sky-stage">${skySVG()}</div>${skyLegend()}</div>
    </div>
    <div class="pv-sec"><h4><span>Mentor search by project</span><span class="legend2">every project keeps its own page and shortlist</span></h4>
      <div class="rgrid">${MROUNDS.filter(r => r.state !== "proposed").map(roundCard).join("")}</div>
      <details class="mn-more prop-tog" ${mUi2.propOpen ? "open" : ""}><summary><span>Proposed · ${MROUNDS.filter(r => r.state === "proposed").length}</span><span class="legend2" style="margin-left:auto;margin-right:10px">from the 1st proposals</span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary>
        <div class="rgrid" style="margin-top:12px">${MROUNDS.filter(r => r.state === "proposed").map(roundCard).join("")}</div></details></div>
    <div class="pv-sec" id="nets-sec"><h4><span>Team networks</span><span class="legend2">open a network to see who is in it</span></h4>
      ${netToolbar()}<div id="mnets">${netsHTML()}</div></div>
    <div class="pv-sec"><details class="mn-more"><summary><span>Pipeline &amp; expertise</span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary>
      <div class="at-grid2" style="margin-top:14px">
        <div class="at-card at-chart"><h5><span>Pipeline</span><span>step-to-step conversion</span></h5>${funnelSVG(S)}</div>
        <div class="at-card"><h5><span>Expertise map</span><span>select to filter networks</span></h5>
          <div class="tagbars">${tagCount.map(([t, n]) => `<button data-mtag="${t}" class="${mUi2.tag === t ? "on" : ""}"><span>${t}</span><span class="b"><span style="width:${n / tmax * 100}%"></span></span><b>${n}</b></button>`).join("")}</div></div>
      </div></details></div>`;
}
/* ---------- one page per project ---------- */
function rTabs(r, active) {
  const tabs = r.id === "bootcamp" ? [["overview", "Line-up"], ["shortlist", "Shortlist by session"], ["sourcing", "Sourcing"]] : [["overview", "Overview"], ["pool", "Candidate pool"]];
  return `<nav class="ptabs" aria-label="Mentor search sections"><button data-go="#mentors" class="back">‹ All projects</button>${tabs.map(([k, t]) => `<button class="${active === k ? "on" : ""}" data-rtab="${k}">${t}</button>`).join("")}</nav>`;
}
function renderRound(id) {
  const r = MROUNDS.find(x => x.id === id); if (!r) return renderMentorIndex();
  const tab = mUi2.tab[id] || "overview", [st, cls] = RSTATE[r.state];
  const head = `<div class="pv-sec r-head"><div><div class="eyebrow">Mentor search · <span class="pill ${cls}">${st}</span></div><p class="note">${esc(r.when)} · ${esc(r.blurb)}</p></div>${r.go ? `<a class="btn ghost sm" data-go="${r.go}">Open project ›</a>` : ""}</div>`;
  let body = "";
  if (r.id === "bootcamp") {
    const sl = MENTORS.filter(m => m.mt);
    if (tab === "overview") body = `
      <div class="pv-sec"><div class="at-top">
        ${[["Shortlisted", sl.length, "from four networks"], ["Contacted", sl.filter(m => CONTACTED.includes(mStatus(m))).length, ""], ["Replied", sl.filter(m => RESPONDED.includes(mStatus(m))).length, ""], ["Sessions covered", `${SESSIONS.length}<small>/ ${SESSIONS.length}</small>`, "every session had a mentor"]].map(([k, v, d], i) => `<div class="at-kpi ${i === 3 ? "hl" : ""}"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join("")}
      </div></div>
      <div class="pv-sec"><h4><span>Who led each session</span></h4><div class="tl-m">${SESSIONS.map(s => { const d = det(s); return `
        <div class="tlm"><span class="mk s-A">S${s.n}</span><div><div class="note">${fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })} · ${esc(d.topic)}</div>
          ${(s.mentors || []).map(x => `<div class="tlm-p">${x.team && TEAM.find(t => t.id === x.team) ? avatar(TEAM.find(t => t.id === x.team)) : `<span class="av" style="--c:var(--accent)">${x.ph ? `<img src="${x.ph}" alt="">` : esc(x.n.split(" ").map(w => w[0]).join("").slice(0, 2))}</span>`}<span><b>${x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.n)} ↗</a>` : esc(x.n)}</b><small>${esc(x.r)}${x.team ? " · our team" : ""}</small></span></div>`).join("")}
          ${s.speakerNote ? `<div class="note"><span class="draft">check</span> ${esc(s.speakerNote)}</div>` : ""}
          <a class="lnk" data-go="#projects/bootcamp/s${s.n}">Session page ›</a></div></div>`; }).join("")}</div></div>`;
    if (tab === "shortlist") body = `<div class="pv-sec"><h4><span>Candidates by session</span><span class="legend2">from the Mentor Test sheet</span></h4>${SESSIONS.map(s => {
      const list = sl.filter(m => sessNo(m) === s.n).sort(mSort), key = "s" + s.n, open = mUi2.sess[key] ?? s.n === 1;
      return `<section class="mnet ${open ? "open" : ""}"><button class="mnet-h" data-tsess="${key}" aria-expanded="${open}"><span class="mk s-${list.length ? "A" : "N"}">S${s.n}</span>
        <span class="mnet-who"><b>${esc(det(s).topic)}</b><small>Led by ${esc((s.mentors || []).map(x => x.n).join(" & ") || "—")}</small></span>
        <span class="mnet-nums"><span><b>${list.length}</b> candidates</span><span><b>${list.filter(m => mStatus(m) === "accepted").length}</b> accepted</span></span>${statusBar(list)}<svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
        ${open ? `<div class="mnet-b">${list.map(m => mRow(m, { noSess: true, pre: "b" })).join("") || `<div class="at-empty">No external candidates were listed for this session${(s.mentors || []).some(x => x.team) ? "; our team led it" : ""}.</div>`}</div>` : ""}</section>`; }).join("")}</div>`;
    if (tab === "sourcing") { const rows = SCOUT_IDS().map(id => ({ t: scoutOf(id), sh: sl.filter(m => m.mt.by === id), sc: MENTORS.filter(m => m.scouts.includes(id)) })); const mx = Math.max(...rows.map(x => x.sc.length));
      body = `<div class="pv-sec"><h4><span>Where the bootcamp mentors came from</span><span class="legend2"><span><i style="background:var(--line-2)"></i>scouted</span><span><i style="background:var(--accent)"></i>shortlisted</span><span><i style="background:#1f9d55"></i>accepted</span></span></h4>
        <div class="src">${rows.map(x => `<div class="src-r">${avatar(x.t)}<span class="src-n"><b>${esc(x.t.name)}</b><small>${x.sh.filter(m => mStatus(m) === "accepted").map(m => esc(m.name)).join(", ") || "—"}</small></span>
          <span class="src-b"><i style="width:${x.sc.length / mx * 100}%;background:var(--line-2)"></i><i style="width:${x.sh.length / mx * 100}%;background:var(--accent)"></i><i style="width:${x.sh.filter(m => mStatus(m) === "accepted").length / mx * 100}%;background:#1f9d55"></i></span>
          <span class="src-v">${x.sc.length} · ${x.sh.length} · ${x.sh.filter(m => mStatus(m) === "accepted").length}</span></div>`).join("")}</div>
        <p class="note" style="margin-top:12px">Lesson for the next round: ${(() => { const S2 = sl.filter(m => CONTACTED.includes(mStatus(m))); return `${S2.length} of ${sl.length} shortlisted people were contacted and ${sl.filter(m => mStatus(m) === "accepted").length} said yes. Contacting the backups earlier keeps every session covered.`; })()}</p></div>`; }
  } else {
    const pool = MENTORS.filter(m => m.tags.some(t => r.tags.includes(t))), pins = (M_PLAN[r.id] || []).map(byId).filter(Boolean);
    const sugg = matchPlanAuto()[r.id] || [], ed = isOwner && !!db;
    const cov = r.tags.map(t => [t, MENTORS.filter(m => m.tags.includes(t)).length, MENTORS.filter(m => m.tags.includes(t) && ["accepted", "future"].includes(mStatus(m))).length]);
    if (tab === "overview") body = `
      ${r.id === "agents" ? `<div class="pv-sec"><div class="at-top"><div class="at-kpi hl"><div class="k">Starts in</div><div class="v" id="r-cd">—</div><div class="d">${esc(r.when)}</div></div><div class="at-kpi"><div class="k">Pool</div><div class="v">${pool.length}</div><div class="d">people with a matching skill</div></div><div class="at-kpi"><div class="k">Shortlist</div><div class="v">${pins.length}</div><div class="d">${pins.length ? "pinned by the team" : "pin people with ☆"}</div></div></div></div>` : ""}
      ${r.id === "agents" ? `<div class="pv-sec"><h4><span>Confirmed mentor</span><span class="legend2">from the Agentic AI minute sheet</span></h4><button class="mname" data-mpop="agents"><i>GG</i><span>Gadim Gadimov</span></button></div>` : ""}
      <div class="pv-sec"><h4><span>${r.id === "agents" ? "Backup options" : pins.length ? "Shortlist" : "Suggested mentors"}</span><span class="legend2">${pins.length ? "pinned for this project" : "ranked by skill fit and past replies"}</span></h4>
        <div class="sugg">${(pins.length ? pins : sugg).map((m, i) => `<div class="sg"><span class="sg-n">${i + 1}</span>${mRow(m, { round: r.id, pre: "o", why: fitWhy(m, r.tags) })}</div>`).join("")}</div>
        ${ed ? `<p class="note" style="margin-top:10px">${pins.length ? "★ removes someone. Add more from the candidate pool." : "Pin people with ☆ to build this project's own shortlist; it then replaces the suggestions everywhere in the hub."}</p>` : ""}</div>
      <div class="pv-sec"><h4><span>Skill coverage</span><span class="legend2">people in the network · said yes</span></h4>
        <div class="tagbars">${cov.map(([t, n, y]) => `<div class="tb-r"><span>${t}</span><span class="b"><span style="width:${n / MENTORS.length * 100 * 2.5}%"></span></span><b>${n}</b><b class="g">${y}</b></div>`).join("")}</div>
        ${cov.some(([, , y]) => !y) ? `<p class="note" style="margin-top:10px">Gap: nobody with <b>${cov.filter(([, , y]) => !y).map(x => x[0]).join(", ")}</b> skills has said yes yet. Start outreach here first.</p>` : ""}</div>`;
    if (tab === "pool") body = `<div class="pv-sec"><h4><span>Candidate pool</span><span class="legend2">${pool.length} people with ${r.tags.join(" / ")} skills, grouped by whose network they came from</span></h4>
      ${netToolbar()}<div id="mnets">${netsHTML({ only: m => r.tags.some(t => m.tags.includes(t)), pre: r.id + "-", row: { round: r.id }, why: m => fitWhy(m, r.tags), sort: (a, b) => b.tags.filter(t => r.tags.includes(t)).length - a.tags.filter(t => r.tags.includes(t)).length || mSort(a, b) })}</div></div>`;
  }
  $("mv-body").innerHTML = rTabs(r, tab) + head + body;
  if (r.id === "agents" && tab === "overview") tickRoundCd();
}
function tickRoundCd() {
  clearInterval(rcdT); const t0 = new Date(PROJECTS.find(p => p.id === "agents").start).getTime();
  const f = () => { const el = $("r-cd"); if (!el) return clearInterval(rcdT); const d = t0 - Date.now(); if (d <= 0) { el.textContent = "Live"; return clearInterval(rcdT); }
    el.innerHTML = `${Math.floor(d / 864e5)}<small>d</small> ${Math.floor(d / 36e5) % 24}<small>h</small> ${Math.floor(d / 6e4) % 60}<small>m</small>`; };
  f(); rcdT = setInterval(f, 30000);
}
function renderMentors() { mRoute ? renderRound(mRoute) : renderMentorIndex(); $("mv-h").textContent = mRoute ? MROUNDS.find(r => r.id === mRoute)?.title || "Mentor Network" : "Mentor Network"; $("mentor-view").querySelector(".sheet-h .eyebrow").textContent = mRoute ? "Mentor Network · Project" : "Team · Network"; }
function openMentors() {
  mFocus = document.activeElement;
  $("mentor-view").hidden = false;
  ["nav-home", "nav-team", "nav-proj"].forEach(id => $(id).classList.remove("on")); $("nav-mentors").classList.add("on");
  renderMentors(); $("close-mentors").focus();
}
function closeMentors(keepHash) {
  if ($("mentor-view").hidden) return;
  $("mentor-view").hidden = true; $("nav-mentors").classList.remove("on"); $("nav-home").classList.add("on"); clearInterval(rcdT);
  if (!keepHash && location.hash.startsWith("#mentors")) history.replaceState(null, "", location.pathname + location.search);
  mFocus?.focus?.();
}
function routeMentors() {
  const m = location.hash.match(/^#mentors(?:\/([\w-]+))?$/);
  if (!m) return closeMentors(true);
  const prev = mRoute; mRoute = m[1] && MROUNDS.some(r => r.id === m[1]) ? m[1] : null;
  if ($("mentor-view").hidden) openMentors(); else { renderMentors(); if (prev !== mRoute) $("mv-body").scrollTop = 0; }
}
function skyTools(max) {
  return `<button class="sk-b" data-sky="out" aria-label="Zoom out" title="Zoom out"><svg class="ic" viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
    <button class="sk-z" data-sky="reset" title="Reset the zoom">100%</button>
    <button class="sk-b" data-sky="in" aria-label="Zoom in" title="Zoom in"><svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
    ${max ? `<button class="sk-b sk-x" data-sky="min" aria-label="Close full screen" title="Close full screen"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`
      : `<button class="sk-b sk-max" data-sky="max" aria-label="Open the map full screen" title="Full screen"><svg class="ic" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>`}`;
}
function skyLimits(k, st) {
  const vb = st.querySelector("svg.sky")?.viewBox?.baseVal, ar = vb && vb.height ? vb.width / vb.height : SKY_AR;
  const w = st.clientWidth, h = st.clientHeight, fitH = h * ar / w;
  return k === "max" ? { min: Math.min(1, fitH), max: Math.max(6, fitH * 3), start: Math.max(1, fitH) } : { min: 1, max: 6, start: 1 };
}
/* set zoom z for map k, keeping the point under (fx, fy) of the box (0…1) where it is */
function skySet(k, z, fx = .5, fy = .5) {
  const root = skyRoot(k), st = root?.querySelector(".sky-stage"), svg = st?.querySelector("svg.sky"); if (!svg) return;
  const L = skyLimits(k, st); z = Math.min(Math.max(z, L.min), L.max);
  const W0 = svg.getBoundingClientRect().width || 1, H0 = svg.getBoundingClientRect().height || 1;
  const o0 = skyOff(st, svg);
  const px = (st.scrollLeft + fx * st.clientWidth - o0.l) / W0, py = (st.scrollTop + fy * st.clientHeight - o0.t) / H0;
  SKY[k].z = z; svg.style.width = Math.round(st.clientWidth * z) + "px";
  const W1 = svg.getBoundingClientRect().width, H1 = svg.getBoundingClientRect().height;
  const o1 = skyOff(st, svg); st.scrollLeft = px * W1 + o1.l - fx * st.clientWidth; st.scrollTop = py * H1 + o1.t - fy * st.clientHeight;
  skyLabel(k);
}
function skyLabel(k) {
  const root = skyRoot(k), st = root?.querySelector(".sky-stage"); if (!st) return;
  const L = skyLimits(k, st), z = SKY[k].z;
  const zl = root.querySelector(".sk-z"); if (zl) zl.textContent = Math.round(z / (k === "max" ? L.start : 1) * 100) + "%";
  const o = root.querySelector('[data-sky="out"]'), i = root.querySelector('[data-sky="in"]');
  if (o) o.disabled = z <= L.min + .001; if (i) i.disabled = z >= L.max - .001;
  root.classList.toggle("zoomed", z > L.min + .001);
}
function skyKeep(k) { const st = skyRoot(k)?.querySelector(".sky-stage"), svg = st?.querySelector("svg.sky"); if (!svg) return;
  const r = svg.getBoundingClientRect(), o = skyOff(st, svg); if (!r.width) return; SKY[k].cx = (st.scrollLeft + st.clientWidth / 2 - o.l) / r.width; SKY[k].cy = (st.scrollTop + st.clientHeight / 2 - o.t) / r.height; }
/* after a re-render: put the zoom and the view centre back */
function skyRestore(k) {
  const root = skyRoot(k), st = root?.querySelector(".sky-stage"), svg = st?.querySelector("svg.sky"); if (!svg || !st.clientWidth) return;
  if (k === "card") st.style.height = Math.round(st.clientWidth / SKY_AR) + "px";
  const L = skyLimits(k, st); if (!SKY[k].z) SKY[k].z = L.start;
  SKY[k].z = Math.min(Math.max(SKY[k].z, L.min), L.max);
  svg.style.width = Math.round(st.clientWidth * SKY[k].z) + "px";
  const r = svg.getBoundingClientRect(), cx = SKY[k].cx ?? .5, cy = SKY[k].cy ?? .5;
  const o = skyOff(st, svg); st.scrollLeft = cx * r.width + o.l - st.clientWidth / 2; st.scrollTop = cy * r.height + o.t - st.clientHeight / 2;
  skyLabel(k); skyWire(k);
}
function skyWire(k) {
  const st = skyRoot(k)?.querySelector(".sky-stage"); if (!st || st._wired) return; st._wired = true;
  st.addEventListener("scroll", () => skyKeep(k), { passive: true });
  /* pinch */
  let p0 = null;
  const mid = (a, b) => { const r = st.getBoundingClientRect(); return [((a.clientX + b.clientX) / 2 - r.left) / r.width, ((a.clientY + b.clientY) / 2 - r.top) / r.height]; };
  const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  st.addEventListener("touchstart", e => { if (e.touches.length === 2) { p0 = { d: dist(e.touches[0], e.touches[1]), z: SKY[k].z }; } }, { passive: true });
  st.addEventListener("touchmove", e => { if (e.touches.length !== 2 || !p0) return; e.preventDefault(); const [fx, fy] = mid(e.touches[0], e.touches[1]); skySet(k, p0.z * dist(e.touches[0], e.touches[1]) / p0.d, fx, fy); }, { passive: false });
  st.addEventListener("touchend", e => { if (e.touches.length < 2) p0 = null; }, { passive: true });
  /* ctrl + wheel, trackpad pinch */
  st.addEventListener("wheel", e => { if (!e.ctrlKey) return; e.preventDefault(); const r = st.getBoundingClientRect(); skySet(k, SKY[k].z * Math.exp(-e.deltaY * .01), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, { passive: false });
  /* mouse drag to move around once zoomed */
  let drag = null;
  st.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, l: st.scrollLeft, t: st.scrollTop, moved: false }; });
  window.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 5) return; drag.moved = true; st.classList.add("grabbing"); st.scrollLeft = drag.l - dx; st.scrollTop = drag.t - dy; });
  window.addEventListener("pointerup", () => { if (!drag) return; const m = drag.moved; drag = null; st.classList.remove("grabbing"); if (m) { st._noClick = true; setTimeout(() => (st._noClick = false), 0); } });
  st.addEventListener("click", e => { if (st._noClick) { e.stopPropagation(); e.preventDefault(); } }, true);
}
/* full screen */
function skyMaxOpen() {
  skyMaxClose(true);
  const d = document.createElement("div"); d.id = "sky-max"; d.className = "sky-max"; d.dataset.skyroot = "max";
  d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Mentor network map, full screen");
  d.innerHTML = `<div class="sm-h"><div class="sm-t"><span class="eyebrow">Mentor Network</span><b>Team map</b></div><div class="sky-tools">${skyTools(true)}</div></div>
    <div class="sky-stage"></div>
    <div class="sm-f">${skyLegend()}<p class="note">Pinch or use + and − to zoom, drag to move around. Tap a team member to light up their network, tap the middle circle to show everyone, tap a dot to open that person.</p></div>`;
  document.body.appendChild(d); document.body.classList.add("sky-open");
  const st = d.querySelector(".sky-stage"); SKY.max.portrait = st.clientHeight > st.clientWidth * 1.1; st.innerHTML = skySVG({ portrait: SKY.max.portrait });
  SKY.max.z = 0; SKY.max.cx = .5; SKY.max.cy = .5;
  requestAnimationFrame(() => skyRestore("max"));
  d.querySelector('[data-sky="min"]').focus({ preventScroll: true });
}
function skyMaxClose(silent) { const d = $("sky-max"); if (!d) return; d.remove(); document.body.classList.remove("sky-open"); if (!silent) $("mn-sky")?.querySelector('[data-sky="max"]')?.focus({ preventScroll: true }); }
function skyMaxRedraw() { const st = $("sky-max")?.querySelector(".sky-stage"); if (!st) return; skyKeep("max"); const pt = st.clientHeight > st.clientWidth * 1.1; if (pt !== SKY.max.portrait) { SKY.max.portrait = pt; SKY.max.z = 0; SKY.max.cx = SKY.max.cy = .5; } st.innerHTML = skySVG({ portrait: pt }); requestAnimationFrame(() => skyRestore("max")); }
function fbListHTML(m, ro) {
  const l = chairNotes(m);
  if (!l.length) return isChair() ? `<p class="note" style="margin:0">No feedback yet. Yours will be the first.</p>` : "";
  return l.map((n, i) => `<div class="fb-item"><span class="fb-v ${n.old ? "old" : FBV[n.v]?.[1] || "old"}">${n.old ? "Earlier" : FBV[n.v]?.[0] || "Note"}</span><span>${esc(n.t || "")}${n.at ? `<small>${esc(ago(n.at))}</small>` : ""}</span>${!ro && !n.old && isChair() ? `<button class="ib" data-fbdel="${esc(m.id)}|${i - (m.notes || []).length}" title="Delete this feedback" aria-label="Delete">✕</button>` : "<span></span>"}</div>`).join("");
}
function fbFormHTML(m) {
  const d = fbDraft[m.id] || {};
  return `<div class="fb-new"><div class="tchips">${Object.entries(FBV).map(([k, [l, c]]) => `<button type="button" class="${d.v === k ? "on " + c : ""}" data-fbv="${esc(m.id)}|${k}">${l}</button>`).join("")}</div>
    <textarea class="fb-ta" data-fbt="${esc(m.id)}" placeholder="Your feedback on ${esc(m.name.split(" ")[0])}, e.g. fits the AI Agents workshop, ask about availability in December">${esc(d.t || "")}</textarea>
    <div class="row"><span class="madd-err" data-fberr="${esc(m.id)}"></span><button type="button" class="btn sm chapter" data-fbsave="${esc(m.id)}">Save feedback</button></div></div>`;
}
async function saveChairFb(next, id) {
  if (!isChair() || !db) return;
  const el = document.querySelector(`[data-fberr="${CSS.escape(id)}"]`);
  try { await db.doc("people/" + PEOPLE.uid).update({ fb: JSON.parse(JSON.stringify(next)), seen: Date.now() }); }
  catch (e) { if (el) el.textContent = "Couldn't save. Your invitation may be view-only. Ask Hüseyn for contributor access."; throw e; }
}
function applyAdded(list) {
  if (list !== undefined) ADD_SRC.owner = Array.isArray(list) ? list : [];
  for (let i = MENTORS.length - 1; i >= 0; i--) if (MENTORS[i].added) MENTORS.splice(i, 1);
  M_ADDED.length = 0;
  const all = [...ADD_SRC.owner.map(x => ({ x, src: "owner", who: OWNER_NAME })), ...Object.entries(ADD_SRC.people).flatMap(([uid, v]) => (v.list || []).map(x => ({ x, src: uid, who: v.name })))];
  all.sort((a, b) => (a.x?.at || 0) - (b.x?.at || 0)).forEach(({ x, src, who }) => { if (!x?.id || !x.name || MENTORS.some(m => m.id === x.id)) return;
    const m = { id: String(x.id), name: String(x.name).slice(0, 80), field: String(x.field || "").slice(0, 120), url: /^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(x.url || "") ? x.url : "", notes: [], scouts: [TEAM.some(t => t.id === x.by) ? x.by : "huseyn"], mt: null, status: MSTAT[x.status] ? x.status : "scouted", tags: (x.tags || []).filter(t => MTAGS.includes(t)).length ? x.tags.filter(t => MTAGS.includes(t)) : ["Robotics"], added: x.at || Date.now(), src, addedBy: who || "" };
    MENTORS.push(m); M_ADDED.push({ ...x, src }); });
}
async function writeAdded(src, list) {
  const clean = JSON.parse(JSON.stringify(list.map(({ src: _s, ...x }) => x)));
  if (src === "owner") return db.doc("mentors/added").set({ list: clean, at: Date.now() });
  const ex = PEOPLE.claims.find(c => c.uid === src);
  return ex ? db.doc("people/" + src).update({ madd: clean, seen: Date.now() }) : db.doc("people/" + src).set({ name: PEOPLE.me, at: Date.now(), seen: Date.now(), madd: clean });
}
function openAddMentor() {
  if (!db) return;
  if (PREVIEW) return;
  if (!isOwner && !PEOPLE.me) { openPicker(); return; }
  mAddUi.tags = [];
  const by = TEAM.find(t => t.name === PEOPLE.me)?.id || "huseyn";
  $("madd-form").innerHTML = `<button type="button" class="x sm" data-maddclose aria-label="Close">✕</button>
    <div><div class="eyebrow">Mentor Network</div><h2 id="madd-h">Add a mentor</h2></div>
    <p class="note" style="margin:-6px 0 0">Saved straight into the hub for everyone, no spreadsheet needed. The Chair sees them as new and can leave feedback. Added by <b>${esc(isOwner ? OWNER_NAME : PEOPLE.me)}</b>.</p>
    <div class="fgrid">
      <label class="fl full">Full name<input name="name" required placeholder="e.g. Leyla Mammadova"></label>
      <label class="fl full">LinkedIn URL<input name="url" placeholder="https://www.linkedin.com/in/…"></label>
      <label class="fl full">Role / field<input name="field" placeholder="e.g. Embedded Systems Engineer at …"></label>
      <div class="fl full">Areas<div class="tchips">${MTAGS.map(t => `<button type="button" data-matag="${t}">${t}</button>`).join("")}</div></div>
      <label class="fl">Scouted by<select name="by">${TEAM.map(t => `<option value="${t.id}" ${t.id === by ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></label>
      <label class="fl">Status<select name="status">${M_ORDER.map(k => `<option value="${k}" ${k === "scouted" ? "selected" : ""}>${MSTAT[k][0]}</option>`).join("")}</select></label>
    </div>
    <div class="madd-err" id="madd-err"></div>
    <div class="madd-act"><button type="button" class="btn ghost" data-maddclose>Cancel</button><button type="submit" class="btn">Add mentor</button></div>`;
  $("madd").hidden = false; $("madd-form").querySelector("input").focus();
}
function subscribeMentors() {
  $("m-add-h").hidden = $("m-add-home").hidden = !db || PREVIEW;
  db.doc("mentors/added").onSnapshot(snap => { applyAdded(snap.data()?.list); renderMentorHome(); renderRecHome(); renderChapter(); if (!$("mentor-view").hidden && !document.activeElement?.matches?.("#mentor-view select, #mentor-view input, #mentor-view textarea")) renderMentors(); }, () => {});
  const busy = () => document.activeElement?.matches?.("#mentor-view select, #mentor-view input, #mentor-view textarea");
  db.doc("mentors/pipeline").onSnapshot(snap => {
    const v = snap.data(); Object.keys(M_OVR).forEach(k => delete M_OVR[k]); if (v?.status) Object.assign(M_OVR, v.status);
    renderMentorHome(); renderRecHome(); if (!$("mentor-view").hidden && !busy()) renderMentors();
  }, () => {});
  db.doc("mentors/plans").onSnapshot(snap => {
    const v = snap.data(); Object.keys(M_PLAN).forEach(k => delete M_PLAN[k]); if (v?.lists) Object.assign(M_PLAN, v.lists);
    renderMentorHome(); if (!$("mentor-view").hidden && !busy()) renderMentors();
  }, () => {});
}
