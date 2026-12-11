// AI & Mechatronics Hub — functions: attendance
// Classic script: shares global scope with the other files; load order is set in index.html.

function attDirty(key) {
  if (!(isOwner && db) || PREVIEW) return;
  ATT_DIRTY = { key, at: Date.now() };
  const bar = $("att-notify"); bar.hidden = false;
  bar.querySelector("span").innerHTML = `<b>Attendance saved</b> · ${key === "agents" ? "AI Agents workshop" : "Bootcamp"}. Done marking? Let everyone know.`;
}
function heldCount(key) {
  const now = Date.now();
  return ATT[key].sessions.filter(s => new Date(s.date + "T00:00:00+04:00").getTime() <= now).length;   /* a session counts from the morning of its day, so marks taken during it show at once */
}
function rateOf(p, key, rule, assumeRest) {
  const n = ATT[key].sessions.length, h = assumeRest ? n : heldCount(key);
  if (!h) return null;
  let a = 0, e = 0;
  for (let i = 0; i < h; i++) { const m = p.marks[i] || "-"; const mm = assumeRest && i >= heldCount(key) && m === "-" ? "A" : m; if (mm === "A") a++; else if (mm === "E") e++; }
  if (rule.mode === "credit") return (a + e) / h * 100;
  if (rule.mode === "neutral") return h - e ? a / (h - e) * 100 : 100;
  return a / h * 100;
}
function statusOf(p, key, rule) {
  const P = ATT[key], h = heldCount(key), n = P.sessions.length;
  if (isContest(key)) {
    if (!h) return "pending";
    const held = [...p.marks.padEnd(n, "-").slice(0, h)];
    if (held.some(m => m === "X" || m === "E")) return "missed";
    return h === n && held.every(m => m === "A") ? "full" : "track";
  }
  if (!h) return "pending";
  const r = rateOf(p, key, rule), flagsOk = P.flags.every(f => !f.required || p.flags?.[f.key]);
  if (h === n) return r >= rule.threshold - 1e-9 && flagsOk ? "ok" : "no";
  if (r >= rule.threshold - 1e-9) return "track";
  return rateOf(p, key, rule, true) >= rule.threshold - 1e-9 ? "risk" : "no";
}
function attStats(key) {
  const P = ATT[key], rule = ruleOf(key), h = heldCount(key);
  const per = P.sessions.map((s, i) => ({ A: 0, E: 0, X: 0, N: 0, i, ...s }));
  P.people.forEach(p => P.sessions.forEach((s, i) => { const m = p.marks[i] || "-"; per[i][m === "-" ? "N" : m]++; }));
  const st = P.people.map(p => ({ p, rate: rateOf(p, key, rule), off: statusOf(p, key, P.rule), now: statusOf(p, key, rule) }));
  const seats = P.people.length * h, att = per.slice(0, h).reduce((a, s) => a + s.A, 0);
  const dist = Array.from({ length: P.sessions.length + 1 }, () => 0);
  P.people.forEach(p => dist[[...p.marks.slice(0, h)].filter(m => m === "A").length]++);
  return { P, rule, h, per, st, seats, att, dist,
    cert: st.filter(x => x.now === "ok" || x.now === "track").length,
    certOff: st.filter(x => x.off === "ok" || x.off === "track").length,
    perfect: h ? P.people.filter(p => [...p.marks.slice(0, h)].every(m => m === "A")).length : 0,
    full: st.filter(x => x.now === "full" || x.now === "track").length, missed: st.filter(x => x.now === "missed").length,
    win: [1, 2, 3].map(k => P.people.filter(p => +p.place === k)), winN: P.people.filter(p => PLACE[p.place]).length,
    changed: st.filter(x => (x.off === "ok" || x.off === "track") !== (x.now === "ok" || x.now === "track")) };
}
function projTabs(key, active) {
  const n = ATT[key].people.length;
  return `<nav class="ptabs" aria-label="Project sections">
    <button class="${active === "overview" ? "on" : ""}" data-go="#projects/${key}">Overview</button>
    <button class="${active === "details" ? "on" : ""}" data-go="#projects/${key}/details">Details</button>
    <button class="${active === "attendance" ? "on" : ""}" data-go="#projects/${key}/attendance">Attendance tracker <span class="cnt">${n}</span></button>
  </nav>`;
}
function renderAttendance(key) {
  const S = attStats(key), P = S.P, proj = PROJECTS.find(p => p.id === key);
  setHead(`${proj.status === "done" ? "Project · Completed" : "Project · Upcoming"} · Attendance`, proj.title, true);
  const ed = canEditAtt();
  if (!P.people.length) {
    $("pv-body").innerHTML = projTabs(key, "attendance") + `
      <div class="pv-sec"><div class="at-card at-empty">
        <h3 style="margin:0 0 6px;font:600 18px var(--f-display);color:var(--fg)">No participants yet</h3>
        <p style="margin:0 auto;max-width:52ch">Sessions on ${P.sessions.map(s => sessDate(s.date)).join(" and ")}. ${ed ? "Add participants once registration closes, then mark attendance session by session. Certificate status updates live." : "The team will add participants once registration closes."}</p>
        ${ed ? addRowHTML() : ""}
      </div></div>`;
    return;
  }
  const lastI = S.h - 1, ret = S.h > 1 && S.per[0].A ? Math.round(S.per[lastI].A / S.per[0].A * 100) : null;
  const groups = [...new Set(P.people.map(p => p.group))];
  $("pv-body").innerHTML = projTabs(key, "attendance") + `
    <div class="pv-sec">
      <div class="at-top">
        <div class="at-kpi"><div class="k">Registered</div><div class="v">${P.people.length}</div><div class="d">${groups.map(g => `${P.people.filter(p => p.group === g).length} ${g.toLowerCase()}${P.people.filter(p => p.group === g).length === 1 ? "" : "s"}`).join(" · ")}</div></div>
        <div class="at-kpi"><div class="k">Average attendance</div><div class="v">${S.seats ? Math.round(S.att / S.seats * 100) : 0}<small>%</small></div><div class="d">${S.att} of ${S.seats} seats over ${S.h} session${S.h === 1 ? "" : "s"}</div></div>
        ${isContest(key) ? `<div class="at-kpi hl"><div class="k">Certificates</div><div class="v">${S.winN}<small>winner${S.winN === 1 ? "" : "s"}</small></div><div class="d">${S.winN ? "1st, 2nd and 3rd place" : `Decided at ${P.sessions[P.sessions.length - 1].label} · ${sessDate(P.sessions[P.sessions.length - 1].date)}`}</div></div>`
        : `<div class="at-kpi hl"><div class="k">${S.h === P.sessions.length ? "Certificates" : "On track"}</div><div class="v">${S.cert}<small>of ${P.people.length}</small></div><div class="d">${S.cert === S.certOff ? "Official rule" : `Preview rule · official <b>${S.certOff}</b>`}</div></div>`}
        <div class="at-kpi"><div class="k">Perfect attendance</div><div class="v">${S.perfect}</div><div class="d">attended every session</div></div>
        <div class="at-kpi"><div class="k">Retention</div><div class="v">${ret == null ? "—" : ret}<small>${ret == null ? "" : "%"}</small></div><div class="d">${ret == null ? "after two sessions" : `${P.sessions[lastI].label} attendance vs ${P.sessions[0].label}`}</div></div>
      </div>
    </div>
    <div class="pv-sec at-grid2">
      <div class="at-card at-chart"><h5><span>Per session</span><span class="legend3"><span><span class="mk s-A">A</span>Attended</span>${isContest(key) ? "" : `<span><span class="mk s-E">E</span>Excused</span>`}<span><span class="mk s-X">X</span>Absent</span></span></h5>${perSessionSVG(S)}</div>
      ${isContest(key) ? contestCard(S) : `<div class="at-card rule"><h5><span>Certificate rule</span><span>${ATT_UI.preview[key] ? "Previewing" : "Official"}</span></h5>
        <div class="seg" role="group" aria-label="How excused absences count">${Object.entries(MODES).map(([k, [t]]) => `<button data-mode="${k}" class="${S.rule.mode === k ? "on" : ""}">${t}</button>`).join("")}</div>
        <div class="row"><span class="note">${MODES[S.rule.mode][1]}</span><span class="thr" id="thr-v">≥ ${S.rule.threshold}%</span></div>
        <input type="range" min="40" max="100" step="5" value="${S.rule.threshold}" id="thr" aria-label="Certificate threshold">
        <div class="diff">${S.changed.length ? `With this rule <b>${S.changed.length}</b> ${S.changed.length === 1 ? "person changes" : "people change"} status: ${S.changed.map(x => `<b>${esc(x.p.name)}</b> ${x.now === "ok" || x.now === "track" ? "gains" : "loses"} the certificate`).join(", ")}.` : `Same result as the official rule (${MODES[P.rule.mode][0].toLowerCase()}, ≥ ${P.rule.threshold}%).`}</div>
        <div class="tools">${ATT_UI.preview[key] ? `<button class="btn ghost sm" id="rule-reset">Back to official</button>${ed ? `<button class="btn sm" id="rule-save">Make this the official rule</button>` : ""}` : ""}</div>
      </div>`}
    </div>
    <div class="pv-sec at-grid2">
      <div class="at-card"><h5><span>What the data says</span></h5><ul class="insights">${insights(S).map(([i, t]) => `<li><i>${i}</i><span>${t}</span></li>`).join("")}</ul></div>
      <div class="at-card at-chart"><h5><span>Sessions attended per person</span></h5>${distSVG(S)}</div>
    </div>
    <div class="pv-sec">
      <div class="at-bar">
        <div class="l">
          <div class="seg" role="group" aria-label="Filter">${(isContest(key) ? [["all", "All"], ["full", "Attended all"], ["missed", "Missed"], ["win", "Winners"]] : [["all", "All"], ["cert", "Certificate"], ["nocert", "No certificate"], ...groups.map(g => [g, g])]).map(([k, t]) => `<button data-filter="${esc(k)}" class="${ATT_UI.filter === k ? "on" : ""}">${esc(t)}</button>`).join("")}</div>
          <label class="search"><svg class="ic" viewBox="0 0 24 24" style="width:16px;height:16px"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><input id="att-q" placeholder="Search name" value="${esc(ATT_UI.q)}" aria-label="Search participants"></label>
        </div>
        <div class="l"><span class="savestate" id="savestate">${ed ? (ATT_UI.saving || "Click a cell to change it") : "View only"}</span><button class="btn ghost sm" id="att-csv" hidden>Export CSV</button></div>
      </div>
      <div class="mx-wrap"><table class="mx" id="mx"></table></div>
      ${ed ? addRowHTML() : ""}
    </div>`;
  renderMatrix(key);
  claudeDownloads().then(d => { const b = $("att-csv"); if (d && b) b.hidden = false; });
}
/* the contest card: why there is no excused, and the podium that fills in at Session 2 */
function contestCard(S) {
  const P = S.P, last = P.sessions[P.sessions.length - 1];
  const who = k => { const l = S.win[k - 1]; return l.length ? l.map(p => esc(p.name)).join(", ") : `<small>to be decided</small>`; };
  return `<div class="at-card ctst"><h5><span>How this workshop works</span><span>Contest</span></h5>
    <ul class="why">
      <li><i>📅</i><span>Both sessions fall on a <b>Sunday</b>, so there are no excused absences: every participant is expected at ${P.sessions.map(s => `${s.label} (${sessDate(s.date)})`).join(" and ")}. A cell is either <b>A</b> attended or <b>X</b> absent.</span></li>
      <li><i>🏆</i><span>Certificates go to the <b>competition winners</b>, the top 3 at the ${last.label} demos, not by attendance.</span></li>
      <li><i>📋</i><span>Attendance is still recorded, together with whether each person presented their own project. Evaluation is individual and there is no submission deadline.</span></li>
    </ul>
    <div class="podium"><div class="p2"><span class="nm">${who(2)}</span><span class="st">2</span></div><div class="p1"><span class="nm">${who(1)}</span><span class="st">1</span></div><div class="p3"><span class="nm">${who(3)}</span><span class="st">3</span></div></div>
  </div>`;
}
function perSessionSVG(S) {
  const n = S.per.length, W = 520, H = 210, top = 26, base = 172, max = S.P.people.length || 1, bw = Math.min(64, (W - 20) / n - 16);
  const col = (s, i) => {
    const x = 10 + i * ((W - 20) / n) + ((W - 20) / n - bw) / 2, sc = v => (v / max) * (base - top);
    let y = base; const seg = (v, cls) => { if (!v) return ""; const h = sc(v); y -= h; return `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="3" class="${cls}"/>`; };
    const held = i < S.h;
    return `<g class="col ${ATT_UI.col === i ? "on" : ""}" data-col="${i}" role="button" tabindex="0" aria-label="${s.label}: ${s.A} attended, ${s.E} excused, ${s.X} absent">
      <rect class="bg" x="${x - 6}" y="${top - 18}" width="${bw + 12}" height="${base - top + 52}" rx="10" fill="transparent"/>
      ${seg(s.A, "fa")}${seg(s.E, "fe")}${seg(s.X, "fx")}${!held ? `<rect x="${x}" y="${top}" width="${bw}" height="${base - top}" rx="3" class="fn"/>` : ""}
      <text class="val" x="${x + bw / 2}" y="${(held ? y : top) - 7}" text-anchor="middle">${held ? s.A : "—"}</text>
      <text class="lbl" x="${x + bw / 2}" y="${base + 17}" text-anchor="middle">${s.label}</text>
      <text class="lbl" x="${x + bw / 2}" y="${base + 31}" text-anchor="middle">${sessDate(s.date)}</text></g>`;
  };
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Attendance per session"><style>.fa{fill:#1f9d55}.fe{fill:#f2b705}.fx{fill:#d92d3f}.fn{fill:none;stroke:var(--line-2);stroke-dasharray:4 4}</style>
    <line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line-2)"/>${S.per.map(col).join("")}</svg>`;
}
function distSVG(S) {
  const d = S.dist, W = 360, H = 170, base = 132, max = Math.max(1, ...d), bw = (W - 20) / d.length - 10;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="People by number of sessions attended">${d.map((v, i) => {
    const x = 10 + i * ((W - 20) / d.length) + 5, h = (v / max) * (base - 24);
    return `<rect x="${x}" y="${base - h}" width="${bw}" height="${h}" rx="4" fill="${i === d.length - 1 ? "var(--accent)" : "color-mix(in srgb, var(--accent) 45%, var(--solid))"}"/>
      <text class="val" x="${x + bw / 2}" y="${base - h - 6}" text-anchor="middle">${v}</text>
      <text class="lbl" x="${x + bw / 2}" y="${base + 16}" text-anchor="middle">${i}</text>`; }).join("")}
    <line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line-2)"/><text class="lbl" x="${W / 2}" y="${H - 4}" text-anchor="middle">sessions attended</text></svg>`;
}
function visiblePeople(key) {
  const S = attStats(key), q = ATT_UI.q.trim().toLocaleLowerCase();
  let rows = S.st.filter(x => {
    const f = ATT_UI.filter, has = x.now === "ok" || x.now === "track";
    if (isContest(key)) { if (f === "full" && !(x.now === "full" || x.now === "track")) return false; if (f === "missed" && x.now !== "missed") return false; if (f === "win" && !PLACE[x.p.place]) return false; }
    else { if (f === "cert" && !has) return false; if (f === "nocert" && has) return false;
    if (!["all", "cert", "nocert"].includes(f) && x.p.group !== f) return false; }
    return !q || x.p.name.toLocaleLowerCase().includes(q);
  });
  const by = { name: x => x.p.name, rate: x => x.rate ?? -1, status: x => ({ ok: 0, full: 0, track: 1, risk: 2, missed: 3, no: 3, pending: 4 })[x.now], place: x => PLACE[x.p.place] ? +x.p.place : 9 };
  if (typeof ATT_UI.sort === "number") { const i = ATT_UI.sort; rows.sort((a, b) => ("AEX-".indexOf(a.p.marks[i] || "-") - "AEX-".indexOf(b.p.marks[i] || "-")) * ATT_UI.dir); }
  else rows.sort((a, b) => { const A = by[ATT_UI.sort](a), B = by[ATT_UI.sort](b); return (typeof A === "string" ? AZ.compare(A, B) : A - B) * ATT_UI.dir; });
  return { S, rows };
}
function renderMatrix(key) {
  const { S, rows } = visiblePeople(key), P = S.P, ed = canEditAtt(), arrow = k => ATT_UI.sort === k ? (ATT_UI.dir > 0 ? " ↑" : " ↓") : "";
  $("mx").innerHTML = `<thead><tr>
      <th class="nm"><button data-sort="name">Name${arrow("name")}</button></th>
      ${P.sessions.map((s, i) => `<th class="${ATT_UI.col === i ? "colhl" : ""}"><button data-sort="${i}">${s.label}${arrow(i)}<span class="sub">${sessDate(s.date)}</span></button></th>`).join("")}
      ${P.flags.map(f => `<th>${esc(f.short)}</th>`).join("")}
      <th><button data-sort="rate">Rate${arrow("rate")}</button></th><th><button data-sort="status">${isContest(key) ? "Attendance" : "Status"}${arrow("status")}</button></th>${isContest(key) ? `<th><button data-sort="place">Certificate${arrow("place")}</button></th>` : ""}
    </tr></thead><tbody>${rows.length ? rows.map(x => {
      const p = x.p, chg = (x.off === "ok" || x.off === "track") !== (x.now === "ok" || x.now === "track"), [cls, txt] = PILL[x.now];
      return `<tr data-pid="${p.id}">
        <td class="nm"><button data-person="${p.id}"><span>${esc(p.name)}</span>${p.group !== "Participant" ? `<span class="grp">${esc(p.group)}</span>` : ""}${p.team ? `<span class="teamchip">${esc(p.team)}</span>` : ""}</button></td>
        ${P.sessions.map((s, i) => { const m = p.marks[i] || "-", c = m === "-" ? "N" : m; return `<td class="${ATT_UI.col === i ? "colhl" : ""}">${ed ? `<button class="mk s-${c}" data-cell="${p.id}:${i}" aria-label="${esc(p.name)}, ${s.label}: ${MK_NAME[m]}. Click to change">${m === "-" ? "·" : m}</button>` : `<span class="mk s-${c}" title="${MK_NAME[m]}">${m === "-" ? "·" : m}</span>`}</td>`; }).join("")}
        ${P.flags.map(f => `<td>${ed ? `<button class="flagbtn ${p.flags?.[f.key] ? "on" : ""}" data-flag="${p.id}:${f.key}" aria-label="${f.label}">${p.flags?.[f.key] ? "✓" : ""}</button>` : (p.flags?.[f.key] ? "✓" : "—")}</td>`).join("")}
        <td><div class="rate"><span class="b"><span style="width:${x.rate ?? 0}%"></span>${isContest(key) ? "" : `<i style="left:${S.rule.threshold}%"></i>`}</span><b>${pctTxt(x.rate)}</b></div></td>
        <td><span class="pill ${cls}">${txt}${chg ? ` <span class="chg">*</span>` : ""}</span></td>${isContest(key) ? `<td>${medalHTML(p, ed)}</td>` : ""}</tr>`; }).join("")
      : `<tr><td colspan="${P.sessions.length + P.flags.length + (isContest(key) ? 4 : 3)}" class="at-empty">No one matches this filter.</td></tr>`}</tbody>`;
}
function personHTML(key, id) {
  const P = ATT[key], p = P.people.find(x => x.id === id); if (!p) return "";
  const rule = ruleOf(key), r = rateOf(p, key, rule), st = statusOf(p, key, rule), [cls, txt] = PILL[st], ed = canEditAtt();
  const ini = p.name.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  return `<div class="pf-head" style="--c:var(--accent)">
      <span class="av xl" style="--c:var(--accent)">${esc(ini)}</span>
      ${ed ? `<input class="pd-name" id="pd-name" value="${esc(p.name)}" aria-label="Name">` : `<h3>${esc(p.name)}</h3>`}
      <span class="pill ${cls}">${txt}</span>
    </div>
    <div class="pf-sec"><h4>Sessions</h4><div class="pd-tl" style="--n:${P.sessions.length}">${P.sessions.map((s, i) => { const m = p.marks[i] || "-", c = m === "-" ? "N" : m;
      return `<div>${ed ? `<button class="mk s-${c}" data-cell="${p.id}:${i}" aria-label="${s.label}: ${MK_NAME[m]}">${m === "-" ? "·" : m}</button>` : `<span class="mk s-${c}">${m === "-" ? "·" : m}</span>`}<span>${s.label}</span><span>${sessDate(s.date)}</span></div>`; }).join("")}</div></div>
    <div class="pf-sec"><h4>Attendance rate</h4><div class="rate"><span class="b"><span style="width:${r ?? 0}%"></span>${isContest(key) ? "" : `<i style="left:${rule.threshold}%"></i>`}</span><b>${pctTxt(r)}</b></div><p class="note" style="margin-top:6px">${isContest(key) ? "attended ÷ sessions · Sunday sessions, so no excused absences" : `${MODES[rule.mode][1]} · certificate at ${rule.threshold}%`}</p></div>
    ${isContest(key) ? `<div class="pf-sec"><h4>Competition</h4>${ed ? `<div class="seg">${[[0, "No place"], [1, "🥇 1st"], [2, "🥈 2nd"], [3, "🥉 3rd"]].map(([k, t]) => `<button data-setplace="${k}" class="${(+p.place || 0) === k ? "on" : ""}">${t}</button>`).join("")}</div>` : `<p>${placeTxt(p) ? PLACE[p.place][0] + " " + placeTxt(p) + " · certificate" : "No place yet"}</p>`}<p class="note" style="margin-top:6px">Certificates go to the 1st, 2nd and 3rd place winners.</p></div>` : ""}
    ${P.flags.length ? `<div class="pf-sec"><h4>Requirements</h4>${P.flags.map(f => `<div class="row" style="display:flex;align-items:center;gap:8px">${ed ? `<button class="flagbtn ${p.flags?.[f.key] ? "on" : ""}" data-flag="${p.id}:${f.key}">${p.flags?.[f.key] ? "✓" : ""}</button>` : (p.flags?.[f.key] ? "✓" : "—")}<span>${f.label}</span></div>`).join("")}</div>` : ""}
    <div class="pf-sec"><h4>Group</h4>${ed ? `<div class="seg">${["Participant", "Board"].map(g => `<button data-group="${g}" class="${p.group === g ? "on" : ""}">${g}</button>`).join("")}</div>` : `<p>${esc(p.group)}</p>`}</div>
    <div class="pf-sec"><h4>Notes</h4>${ed ? `<textarea class="pd-note" id="pd-note" placeholder="${isContest(key) ? "e.g. what their team built" : "e.g. reason for an excused absence"}">${esc(p.note || "")}</textarea>` : `<p>${p.note ? esc(p.note) : `<span class="empty">No notes.</span>`}</p>`}</div>
    ${ed ? `<div class="pf-sec"><button class="btn ghost sm" id="pd-del">Remove from tracker</button></div>` : ""}`;
}
function openPerson(key, id) {
  ATT_UI.person = id;
  $("pdrawer-body").innerHTML = personHTML(key, id);
  $("pdrawer").classList.add("open");
  $("pdrawer-close").focus();
}
function closePerson() { ATT_UI.person = null; $("pdrawer").classList.remove("open"); }
function attChanged(key, full = true) {
  saveAtt(key); attDirty(key);
  if (curView !== key + "/attendance") return;
  if (full) renderAttendance(key); else renderMatrix(key);
  if (ATT_UI.person) $("pdrawer-body").innerHTML = personHTML(key, ATT_UI.person);
}
async function exportCSV(key) {
  const S = attStats(key), P = S.P, q = v => `"${String(v).replace(/"/g, '""')}"`;
  const C = isContest(key);
  const lines = [["Name", "Group", ...P.sessions.map(s => `${s.label} ${s.date}`), ...P.flags.map(f => f.label), "Rate", "Status", ...(C ? ["Certificate"] : [])].map(q).join(",")];
  S.st.forEach(x => lines.push([x.p.name, x.p.group, ...P.sessions.map((s, i) => MK_NAME[x.p.marks[i] || "-"]), ...P.flags.map(f => x.p.flags?.[f.key] ? "Yes" : "No"), pctTxt(x.rate), PILL[x.now][1], ...(C ? [placeTxt(x.p) || "—"] : [])].map(q).join(",")));
  try { const d = await claudeDownloads(); await d.save({ filename: `${key}-attendance.csv`, data: "﻿" + lines.join("\n") }); } catch (e) { /* declined or unavailable */ }
}
function openMkPick(cell, key) {
  const [id, i] = cell.dataset.cell.split(":"), P = ATT[key], p = P.people.find(x => x.id === id), cur = (p.marks[+i] || "-");
  mkTarget = { key, id, i: +i, cell };
  MKP.innerHTML = `<div class="mkp-h"><b>${esc(p.name)}</b><span>${esc(P.sessions[+i].label)}${P.sessions[+i].date ? " · " + sessDate(P.sessions[+i].date) : ""}</span></div>
    <div class="mkp-b">${[["A", "Attended"], ...(isContest(key) ? [] : [["E", "Excused"]]), ["X", "Absent"], ["-", "Clear"]].map(([k, t]) => `<button data-mkset="${k}" class="${cur === k ? "on" : ""}"><span class="mk s-${k === "-" ? "N" : k}">${k === "-" ? "·" : k}</span>${t}</button>`).join("")}</div>
    <div class="mkp-f">${isContest(key) ? "Sunday session, no excused · Keys: A · X · Del" : "Keys: A · E · X · Del"}</div>`;
  MKP.hidden = false;
  const r = cell.getBoundingClientRect(), w = MKP.offsetWidth, h = MKP.offsetHeight;
  let x = r.right + 8, y = r.top - 8;
  if (x + w > innerWidth - 8) x = r.left - w - 8;
  if (x < 8) x = Math.max(8, Math.min(innerWidth - w - 8, r.left));
  if (y + h > innerHeight - 8) y = innerHeight - h - 8;
  MKP.style.left = x + "px"; MKP.style.top = Math.max(8, y) + "px";
  MKP.querySelector(".on, button")?.focus();
}
function setMk(v) {
  if (!mkTarget) return; const { key, id, i } = mkTarget, P = ATT[key], p = P.people.find(x => x.id === id);
  const arr = (p.marks.padEnd(P.sessions.length, "-")).split(""); arr[i] = v; p.marks = arr.join("");
  MKP.hidden = true; mkTarget = null; attChanged(key);
}
/* ----- events ----- */
function attKey() { const m = (curView || "").match(/^(\w+)\/attendance$/); return m ? m[1] : null; }
