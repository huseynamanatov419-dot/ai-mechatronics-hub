// AI & Mechatronics Hub — functions: recommendations
// Classic script: shares global scope with the other files; load order is set in index.html.

function mpopData(key) {
  if (key === "agents") return { n: "Gadim Gadimov", r: "Lead specialist, ASOIU Startup & TTO · mentor of the Agentic AI workshop", u: "https://www.linkedin.com/in/kadimonpath", sessions: ["22 Nov · Lecture: Understanding and Building AI Agents", "29 Nov · Feedback to teams"], go: "#projects/agents" };
  let base = null, sess = [];
  if (key.startsWith("s:")) {
    const [, n, i] = key.split(":"); const s = SESSIONS.find(x => x.n === +n); base = s?.mentors?.[+i];
    if (!base) return null;
    sess = SESSIONS.filter(x => (x.mentors || []).some(y => y.n === base.n)).map(x => `S${x.n} · ${fmtDate(x.date, { day: "numeric", month: "short" })} · ${det(x).topic}`);
    base = { ...base, note: SESSIONS.find(x => x.n === +n).speakerNote };
  } else if (key.startsWith("m:")) {
    const m = MENTORS.find(x => x.id === key.slice(2)); if (!m) return null;
    base = { n: m.name, r: m.field, u: m.url };
  }
  const rec = MENTORS.find(x => (base.u && normUrl(x.url) === normUrl(base.u)) || x.name === base.n);
  const team = base.team && TEAM.find(t => t.id === base.team);
  const fits = rec ? Object.entries(matchPlan()).filter(([, l]) => l.some(x => x.id === rec.id)).map(([pid]) => propOf(pid)?.title || (pid === "agents" ? "AI Agents workshop" : pid)) : [];
  return { ...base, rec, team, sessions: sess, fits };
}
function mpopHTML(d) {
  const ph = d.ph || d.team?.photo;
  const ini = d.n.split(" ").map(w => w[0]).join("").slice(0, 2);
  return `<div class="mp-h">${ph ? `<span class="mp-av"><img src="${esc(ph)}" alt=""></span>` : `<span class="mp-av">${esc(ini)}</span>`}
      <div><b>${esc(d.n)}</b><small>${esc(d.r || d.rec?.field || "")}</small></div><button class="x sm" data-mpclose aria-label="Close">✕</button></div>
    ${MENTOR_INFO[d.n] ? `<p class="mp-about">${esc(MENTOR_INFO[d.n])}</p>` : ""}
    ${(() => { const b = d.by || d.rec?.mt?.by; const t = b && TEAM.find(x => x.id === b); return t ? `<div class="mp-sec"><span>Proposed by</span><div class="mp-row"><span class="mp-sc">${avatar(t)}</span><b>${esc(t.name)}</b></div></div>` : ""; })()}
    ${d.note ? `<p class="mp-warn"><span class="draft">check</span> ${esc(d.note)}</p>` : ""}
    ${d.sessions?.length ? `<div class="mp-sec"><span>Instructed</span>${d.sessions.map(x => `<div>${esc(x)}</div>`).join("")}</div>` : ""}
    ${d.rec ? `<div class="mp-sec"><span>Mentor Network</span><div class="mp-row">${mPill(d.rec)}${d.rec.scouts.map(id => { const t = scoutOf(id); return t ? `<span class="mp-sc" title="Scouted by ${esc(t.name)}">${avatar(t)}</span>` : ""; }).join("")}${d.rec.mt ? `<span class="note">Mentor Test · ${esc(d.rec.mt.session)}</span>` : ""}</div></div>` : ""}
    ${d.rec && chairNotes(d.rec).length ? `<details class="mp-notes"><summary>Chair's feedback · Madina Jafarova (${chairNotes(d.rec).length})</summary>${fbListHTML(d.rec, true)}</details>` : ""}
    <div class="mp-act">${d.u ? `<a class="btn sm" href="${esc(d.u)}" target="_blank" rel="noopener">LinkedIn ↗</a>` : `<span class="note">LinkedIn link not added yet</span>`}
      ${d.team ? `<button class="btn ghost sm" data-mpteam="${d.team.id}">Team profile</button>` : ""}
      ${d.go ? `<a class="btn ghost sm" data-mpgo="${d.go}">Open project</a>` : d.rec ? `<a class="btn ghost sm" data-mpgo="#mentors">Mentor Network</a>` : ""}</div>`;
}
function readiness(p) {
  const parts = RFACT.map(([k, t, w, fn, tip]) => ({ k, t, w, v: fn(p), tip }));
  return { score: Math.round(parts.reduce((a, x) => a + x.w * x.v, 0)), parts };
}
function gaugeSVG(v, size = 64) {
  const r = size / 2 - 6, c = 2 * Math.PI * r, col = v >= 70 ? "#1f9d55" : v >= 45 ? "#d98e04" : "var(--accent)";
  return `<svg viewBox="0 0 ${size} ${size}" class="gauge" width="${size}" height="${size}" aria-label="Readiness ${v} of 100"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--line)" stroke-width="6" fill="none"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="${c * v / 100} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle">${v}</text></svg>`;
}
function recGroup(id, title, sub, body) {
  const open = recUi.open[id] ?? false;
  return `<section class="mnet ${open ? "open" : ""}"><button class="mnet-h rg-h" data-rgrp="${id}" aria-expanded="${open}"><span class="mnet-who"><b>${title}</b><small>${sub}</small></span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>${open ? `<div class="mnet-b rg-b">${body}</div>` : ""}</section>`;
}
function renderRecIndex() {
  const list = recList(), top = list[0];
  const toContact = top ? matchPlan()[top.p.id].filter(m => ["scouted", "shortlisted"].includes(mStatus(m))) : [];
  const more = top ? mentorMatches(top.p.tags, 8, toContact.map(m => m.id)).filter(m => ["scouted", "shortlisted"].includes(mStatus(m))).slice(0, 4) : [];
  const nofb = MENTORS.filter(m => mStatus(m) === "nofeedback"), fut = MENTORS.filter(m => mStatus(m) === "future");
  $("rv-h").textContent = "Recommendations";
  $("rv-body").innerHTML = `
    <div class="pv-sec rec-hero"><div><div class="eyebrow">Run next</div><h3>${top ? esc(top.p.title) : "—"}</h3>
      <p class="note">Ranked by readiness: minute sheet, plan, budget, mentor pool, a mentor who already said yes, pipeline stage and cost.</p>
      ${top ? `<button class="btn" data-go="#recs/${top.p.id}">Why this one ›</button>` : ""}</div>${top ? gaugeSVG(top.score, 120) : ""}</div>
    <div class="pv-sec">
      ${recGroup("next", "Projects to run next", `${list.length} proposals ranked by readiness`, `<div class="rgrid">${list.map((x, i) => `
        <button class="rcard rc2" data-go="#recs/${x.p.id}"><span class="rc-top"><span class="rk">#${i + 1}</span>${gaugeSVG(x.score, 54)}</span>
          <b class="rc-t">${esc(x.p.title)}</b><span class="note">${esc(x.p.blurb)}</span>
          <span class="rc-miss">${x.parts.filter(q => q.v < 1).slice(0, 2).map(q => `<span>${esc(q.t)}</span>`).join("") || `<span class="ok">Ready</span>`}</span>
          <span class="rc-f"><span class="note">${STAGES.find(s => s[0] === stageOf(x.p.id))[1]}</span><span class="lnk">Open ›</span></span></button>`).join("")}</div>`)}
      ${recGroup("contact", "Mentors to contact next", top ? `for ${esc(top.p.title)} · not contacted yet` : "", (toContact.concat(more)).map(m => `<div class="rrow"><button class="mname" data-mpop="m:${esc(m.id)}"><i>${esc(m.name.split(" ").map(w => w[0]).join("").slice(0, 2))}</i><span>${esc(m.name)}</span></button><span class="note">${esc(m.field)}</span>${mPill(m)}</div>`).join("") || `<div class="at-empty">Everyone suggested has already been contacted.</div>`)}
      ${recGroup("follow", "Follow-ups", `${nofb.length} without a reply · ${fut.length} agreed to future work`, `${fut.map(m => `<div class="rrow"><button class="mname" data-mpop="m:${esc(m.id)}"><i>★</i><span>${esc(m.name)}</span></button><span class="note">Agreed to future collaboration: invite to the next project</span>${mPill(m)}</div>`).join("")}${nofb.map(m => `<div class="rrow"><button class="mname" data-mpop="m:${esc(m.id)}"><i>…</i><span>${esc(m.name)}</span></button><span class="note">No reply yet: a short second message usually works</span>${mPill(m)}</div>`).join("")}`)}
    </div>`;
}
function renderRec(id) {
  const x = recList().find(r => r.p.id === id); if (!x) return renderRecIndex();
  const p = x.p, f = DFILES.find(d => d.prop === p.id && !d.dupOf), pd = f && PROPDOCS[f.id], tab = recUi.tab[id] || "why";
  $("rv-h").textContent = p.title;
  const tabs = [["why", "Why & next steps"], ["plan", "Plan"], ["mentors", "Mentors"]];
  let body = "";
  if (tab === "why") body = `<div class="pv-sec rec-why"><div class="rw-g">${gaugeSVG(x.score, 140)}<p class="note">Readiness out of 100</p></div>
      <div class="rw-list">${x.parts.map(q => `<div class="rw"><span class="rw-t">${esc(q.t)}</span><span class="rw-b"><i style="width:${q.v * 100}%;background:${q.v >= 1 ? "#1f9d55" : q.v > 0 ? "#d98e04" : "var(--line-2)"}"></i></span><b>${Math.round(q.w * q.v)}/${q.w}</b></div>`).join("")}</div></div>
    <div class="pv-sec"><h4><span>Next steps</span><span class="legend2">each one raises the score</span></h4><div class="lineup">${x.parts.filter(q => q.v < 1).map((q, i) => `<div><span class="mk s-N">${i + 1}</span><span><b>${esc(q.tip)}</b><small>+${Math.round(q.w * (1 - q.v))} points · ${esc(q.t)}</small></span></div>`).join("") || `<p class="note">Nothing left: this one is ready to approve.</p>`}</div></div>`;
  if (tab === "plan") body = pd ? `<div class="pv-sec dread"><section class="dsec"><h5>Duration</h5><p>${esc(pd.duration)}</p></section>${pd.secs[5] ? `<section class="dsec"><h5>Agenda</h5>${pd.secs[5].h}</section>` : ""}${pd.secs[4] ? `<section class="dsec"><h5>Work to be done</h5>${pd.secs[4].h}</section>` : ""}</div>` : `<div class="pv-sec"><p class="note">No minute sheet yet.</p></div>`;
  if (tab === "mentors") body = `<div class="pv-sec"><h4><span>${M_PLAN[p.id]?.length ? "Team shortlist" : "Suggested mentors"}</span><a class="lnk" data-go="#mentors/${p.id}">Full mentor search ›</a></h4>
    <div class="lineup">${matchPlan()[p.id].map((m, i) => `<div><span class="mk s-A">${i + 1}</span><span><button class="mname plain" data-mpop="m:${esc(m.id)}"><span>${esc(m.name)}</span></button><small>${esc(m.field)} · ${MSTAT[mStatus(m)][0]}</small></span></div>`).join("")}</div></div>`;
  $("rv-body").innerHTML = `<nav class="ptabs"><button class="back" data-go="#recs">‹ All recommendations</button>${tabs.map(([k, t]) => `<button class="${k === tab ? "on" : ""}" data-rtab2="${k}">${t}</button>`).join("")}</nav>
    <div class="pv-sec r-head"><div><div class="eyebrow">Recommendation · <span class="pill ${stageOf(p.id) === "approved" ? "ok" : "no"}">${STAGES.find(s => s[0] === stageOf(p.id))[1]}</span></div><p class="note">${esc(p.blurb)}</p>
      <div class="tags" style="margin-top:8px">${p.tags.map(t => `<span class="tag">${t}</span>`).join("")}</div></div>
      ${f ? `<a class="btn ghost sm" data-go="#files/doc/${f.id}">Minute sheet ›</a>` : ""}</div>${body}`;
}
function renderRecs() { recRoute ? renderRec(recRoute) : renderRecIndex(); }
function routeRecs() {
  const m = location.hash.match(/^#recs(?:\/([\w-]+))?$/);
  if (!m) { if (!$("rec-view").hidden) { $("rec-view").hidden = true; $("nav-recs").classList.remove("on"); $("nav-home").classList.add("on"); rFocus?.focus?.(); } return; }
  recRoute = m[1] || null;
  if ($("rec-view").hidden) { rFocus = document.activeElement; $("rec-view").hidden = false; ["nav-home", "nav-team", "nav-proj", "nav-mentors", "nav-files"].forEach(id => $(id).classList.remove("on")); $("nav-recs").classList.add("on"); }
  renderRecs(); $("rv-body").scrollTop = 0;
}
function renderRecHome() {
  const l = recList().slice(0, 3);
  $("rec-home").innerHTML = `<div class="rgrid sm">${l.map((x, i) => `<button class="rcard rc2" data-rgo="#recs/${x.p.id}"><span class="rc-top"><span class="rk">#${i + 1}</span>${gaugeSVG(x.score, 46)}</span><b class="rc-t">${esc(x.p.title)}</b></button>`).join("")}</div>`;
}
