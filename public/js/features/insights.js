// AI & Mechatronics Hub — functions: insights
// Classic script: shares global scope with the other files; load order is set in index.html.

/* names behind a bar, a slice, a column or a day */
function insWhoBox(key, val, label) {
  const ppl = iP(insCur()).people.filter(r => String(r[PK[key]]) === String(val)).sort((a, b) => b[5] - a[5] || a[0].localeCompare(b[0]));
  return `<div class="iwho-h"><b>${esc(label)}</b><span>${ppl.length} ${ppl.length === 1 ? "person" : "people"} · ${ppl.filter(r => r[5]).length} accepted</span><button class="iwho-x" data-whox aria-label="Hide names">✕</button></div><div class="iwho-l">${ppl.map(iChip).join("")}</div>`;
}
/* numbers that count up when the page opens */
function insCount(root) {
  root.querySelectorAll("[data-cu]").forEach(el => {
    const to = +el.dataset.cu, suf = el.dataset.suf || "";
    if (REDUCED()) { el.textContent = to + suf; return; }
    const t0 = performance.now(), dur = 900;
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
/* ring that sweeps to a share */
function insRing(p, size, col, inner = "", stroke = 10) {
  const r = (size - stroke) / 2, C = 2 * Math.PI * r, off = C * (1 - Math.max(0, Math.min(1, p)));
  return `<svg class="iring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ir-bg" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ir-fg" stroke="${col}" stroke-width="${stroke}" stroke-dasharray="${C}" stroke-dashoffset="${off}" style="--c:${C}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    ${inner}</svg>`;
}
/* little rising bars (sparkline) */
function insSpark(arr, col, h = 34) {
  const mx = Math.max(1, ...arr);
  return `<span class="ispark" style="height:${h}px">${arr.map((v, i) => `<i style="--h:${Math.max(4, v / mx * 100)}%;--i:${i};background:${col}" title="${v}"></i>`).join("")}</span>`;
}
/* horizontal bars: registered with the accepted part inside */
function insHBars(rows, col, opts = {}) {
  const mx = Math.max(1, ...rows.map(r => r[1]));
  return `<div class="ihb">${rows.filter(r => r[1] || opts.keep).map((r, i) => `<div class="ihb-r" style="--i:${i}" ${opts.who ? `data-who="${opts.who}" data-wv="${esc(r[0])}" data-wl="${esc(r[0])}" role="button" tabindex="0"` : ""}>
      <span class="ihb-l">${esc(opts.lab ? opts.lab(r[0]) : r[0])}</span>
      <span class="ihb-t"><i class="reg" style="width:${r[1] / mx * 100}%;background:${col}33"></i><i class="acc" style="width:${r[2] / mx * 100}%;background:${col}"></i></span>
      <span class="ihb-v"><b>${r[1]}</b><small>${r[2]} in</small></span></div>`).join("")}</div>`;
}
/* columns: registered vs accepted */
function insCols(rows, col, lab) {
  const mx = Math.max(1, ...rows.map(r => r[1]));
  return `<div class="icol">${rows.map((r, i) => `<div class="icol-c" style="--i:${i}" title="${esc(lab(r[0]))}: ${r[1]} applied, ${r[2]} accepted" data-who="year" data-wv="${esc(r[0])}" data-wl="${esc(lab(r[0]))}" role="button" tabindex="0">
      <span class="icol-v">${r[1]}</span>
      <span class="icol-bars"><i class="reg" style="--h:${r[1] / mx * 100}%;background:${col}40"></i><i class="acc" style="--h:${r[2] / mx * 100}%;background:${col}"></i></span>
      <span class="icol-l">${esc(r[0])}</span></div>`).join("")}</div>`;
}
function insDonut(rows, key) {
  const tot = rows.reduce((s, r) => s + r[1], 0) || 1, R = 70, C = 2 * Math.PI * R; let acc = 0;
  const live = rows.map((r, i) => [...r, DCOL[i % DCOL.length]]).filter(r => r[1]);
  const segs = live.map((r, i) => { const len = r[1] / tot * C, s = `<circle class="dseg" data-dseg="${i}" cx="90" cy="90" r="${R}" stroke="${r[3]}" stroke-dasharray="${Math.max(0, len - 2)} ${C}" stroke-dashoffset="${-acc}" style="--i:${i};--c:${C}" transform="rotate(-90 90 90)"><title>${esc(r[0])}: ${r[1]}</title></circle>`; acc += len; return s; }).join("");
  return `<div class="idonut" data-donut="${key}" data-tot="${tot}">
    <svg viewBox="0 0 180 180" class="id-svg">${segs}<text x="90" y="86" class="id-n">${tot}</text><text x="90" y="106" class="id-s">applicants</text></svg>
    <div class="id-leg">${live.map((r, i) => `<button data-dseg="${i}" data-n="${r[1]}" data-a="${r[2]}" data-t="${esc(r[0])}"><i style="background:${r[3]}"></i><span>${esc(r[0])}</span><b>${r[1]}</b></button>`).join("")}</div></div>`;
}
/* daily bars + running total you can scrub */
function insTimeline(p, col, key) {
  const W = insW(), H = 210, L = 30, B = 26, T = 14, n = p.daily.length, bw = (W - L - 8) / n;
  const mxD = Math.max(1, ...p.daily), cum = []; p.daily.reduce((s, v, i) => (cum[i] = s + v), 0);
  const y = v => T + (H - B - T) * (1 - v / mxD), yc = v => T + (H - B - T) * (1 - v / p.n);
  const bars = p.daily.map((v, i) => `<rect class="itl-b" x="${L + i * bw + bw * .18}" y="${y(v)}" width="${bw * .64}" height="${H - B - y(v)}" rx="${Math.min(6, bw * .2)}" fill="${col}" style="--i:${i}"/>`).join("");
  const acc = p.dacc.map((v, i) => v ? `<rect class="itl-b" x="${L + i * bw + bw * .18}" y="${y(v)}" width="${bw * .64}" height="${H - B - y(v)}" rx="${Math.min(6, bw * .2)}" fill="#0b1f12" opacity=".28" style="--i:${i}"/>` : "").join("");
  const line = cum.map((v, i) => `${i ? "L" : "M"}${(L + i * bw + bw / 2).toFixed(1)} ${yc(v).toFixed(1)}`).join(" ");
  const step = Math.ceil(n / 8), labs = p.daily.map((_, i) => i % step === 0 || i === n - 1 ? `<text x="${L + i * bw + bw / 2}" y="${H - 8}" class="itl-x">${iDay(iDate(p.start, i))}</text>` : "").join("");
  const grid = [0, .5, 1].map(f => `<line x1="${L}" x2="${W - 4}" y1="${y(mxD * f)}" y2="${y(mxD * f)}" class="itl-g"/><text x="${L - 6}" y="${y(mxD * f) + 4}" class="itl-y">${Math.round(mxD * f)}</text>`).join("");
  const hits = p.daily.map((v, i) => `<rect class="itl-hit" data-tli="${i}" x="${L + i * bw}" y="0" width="${bw}" height="${H - B}"/>`).join("");
  return `<div class="itl" data-tl="${key}" data-start="${p.start}" data-daily="${p.daily.join(",")}" data-dacc="${p.dacc.join(",")}" data-n="${p.n}">
    <svg viewBox="0 0 ${W} ${H}">${grid}${bars}${acc}<path class="itl-l" d="${line}" pathLength="1" stroke="${col}"/>${labs}<line class="itl-cur" x1="0" x2="0" y1="${T}" y2="${H - B}" style="opacity:0"/>${hits}</svg>
    <div class="itl-tip" hidden></div>
    <div class="itl-k"><span><i style="background:${col}"></i>Registrations that day</span><span><i style="background:${col};opacity:.55;box-shadow:inset 0 0 0 20px rgba(11,31,18,.28)"></i>of them accepted</span><span><i class="ln" style="background:${col}"></i>Running total (right scale: ${p.n})</span></div>${p.people ? `<div class="iwho" data-whobox="day" hidden></div>` : ""}</div>`;
}
/* 24-hour clock: when people fill in the form */
function insClock(hours, col) {
  const mx = Math.max(1, ...hours), cx = 120, cy = 120, r0 = 46, r1 = 104, pk = hours.indexOf(mx);
  const spokes = hours.map((v, h) => { const a = (h / 24) * 2 * Math.PI - Math.PI / 2, rr = r0 + (r1 - r0) * (v / mx);
    const x0 = cx + r0 * Math.cos(a), y0 = cy + r0 * Math.sin(a), x1 = cx + Math.max(r0 + 3, rr) * Math.cos(a), y1 = cy + Math.max(r0 + 3, rr) * Math.sin(a);
    return `<line class="ick-s ${h === pk ? "pk" : ""}" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${col}" stroke-opacity="${v ? .35 + .65 * v / mx : .12}" pathLength="1" style="--i:${h}"><title>${hr2(h)}–${hr2((h + 1) % 24)}: ${v}</title></line>`; }).join("");
  const lab = [0, 6, 12, 18].map(h => { const a = (h / 24) * 2 * Math.PI - Math.PI / 2; return `<text x="${cx + 116 * Math.cos(a)}" y="${cy + 116 * Math.sin(a) + 4}" class="ick-l">${hr2(h)}</text>`; }).join("");
  return `<svg class="ick" viewBox="0 0 240 240" role="img" aria-label="Registrations by hour of the day; busiest ${hr2(pk)} to ${hr2((pk + 1) % 24)}">
    <circle cx="${cx}" cy="${cy}" r="${r1}" class="ick-o"/><circle cx="${cx}" cy="${cy}" r="${r0 - 6}" class="ick-i"/>${spokes}${lab}
    <text x="${cx}" y="${cy - 2}" class="ick-n">${hr2(pk)}</text><text x="${cx}" y="${cy + 15}" class="ick-s2">${mx} people</text></svg>`;
}
function insWeek(wd, col) {
  const mx = Math.max(1, ...wd);
  return `<div class="iwk">${wd.map((v, i) => `<div style="--i:${i}"><span class="iwk-c" style="background:${col};opacity:${v ? .18 + .82 * v / mx : .06}"><b>${v}</b></span><small>${WD[i]}</small></div>`).join("")}</div>`;
}
/* what the numbers say, in plain words */
function insTakeaways(id) {
  const p = iP(id), out = [];
  const pk = p.hours.indexOf(Math.max(...p.hours)), di = p.daily.indexOf(Math.max(...p.daily));
  out.push(["⏱", `Half of the ${p.n} registrations arrived within ${p.d50} day${p.d50 > 1 ? "s" : ""} of the form opening, and 90% within ${p.d90}.`, `Open the form when the post goes out and plan the reminder for day ${Math.max(2, p.d50)}; later posts bring little.`]);
  out.push(["🕕", `The busiest hour was ${hr2(pk)}–${hr2((pk + 1) % 24)} (${p.hours[pk]} people), and the busiest day ${WD[(iDate(p.start, di).getDay() + 6) % 7]} ${iDay(iDate(p.start, di))} with ${p.daily[di]}.`, `Post announcements in the late afternoon or evening, when students are reading.`]);
  const ug = p.uni.filter(u => u[1] >= 3 && !/International/.test(u[0])).sort((a, b) => b[2] / b[1] - a[2] / a[1] || b[1] - a[1])[0];
  const top = p.uni.filter(u => !/International/.test(u[0])).sort((a, b) => b[1] - a[1])[0];
  out.push(["🏫", `${p.intl > top[1] ? `The biggest single group came from international or other universities (${p.intl}); among Azerbaijani universities ` : "Most applicants came from "}${top[0]} led with ${top[1]} of ${p.n}.${ug ? ` The best acceptance rate among the larger groups was ${ug[0]}: ${ug[2]} of ${ug[1]}.` : ""}`, `Share the next form in the ${top[0]} student groups first, and reach out to the other universities too.`]);
  if (p.intl) out.push(["🌍", `${p.intl} applied from international or other universities and ${p.intlAcc ? p.intlAcc + " was" : "none were"} accepted.`, `If the next event is in person in Baku, say so plainly in the post and on the form.`]);
  const yr = [...p.year].sort((a, b) => b[1] - a[1])[0];
  out.push(["🎓", `${YLAB[yr[0]]} students were the largest group (${yr[1]}).`, `Pitch the content at that level, and keep an easier entry point for 1st and 2nd years.`]);
  out.push(["🪪", `${p.mid} of ${p.n} (${iPct(p.mid, p.n)}%) gave an IMechE membership ID.`, p.mid < p.n ? `Remind people to register with IMechE before they apply.` : `Everyone already had a membership ID.`]);
  if (p.multi) out.push(["🔁", `${p.multi} of these applicants ${id === "agents" ? "had already applied to an earlier" : "also applied to another"} IMechE chapter project${p.boot ? `, ${p.boot} of them to our bootcamp (${p.bootAccIn} got a place again)` : ""}.`, `They are the most engaged students: good candidates to invite first next time.`]);
  if (p.firstEv != null) out.push(["✨", `${p.firstEv} of ${p.n} (${iPct(p.firstEv, p.n)}%) said this is their first IMechE event.`, `A big chance to grow the chapter: send the accepted list a short welcome about IMechE membership and what comes next.`]);
  if (p.aiYes != null) out.push(["🤖", `${p.aiYes} of ${p.n} said they had already worked with AI agents; the rest are starting out.`, `Keep the Session 1 lecture friendly for beginners and give the experienced ones a stretch task in the project week.`]);
  if (p.heard?.length) { const h = p.heard[0]; out.push(["📣", `Most heard about it through ${h[0].toLowerCase()} (${h[1]} of ${p.n}); ${p.heard.slice(1, 3).map(x => `${x[0].toLowerCase()} ${x[1]}`).join(", ")}.`, `The university group chats work best: post there first, then social media.`]); }
  if (p.dup) out.push(["🧾", `${p.dup} people sent the form twice, so the ${p.n} forms come from ${p.n - p.dup} different people.`, `Check for repeats before counting the next registration.`]);
  return out;
}
/* ---------- pages ---------- */
function insTabsNav(id, tab) {
  const sw = `<nav class="iproj" aria-label="Project">${INS.order.map(k => { const p = iP(k); return `<button class="${k === id ? "on" : ""}" style="--pc:${iCol(k)}" data-go="#insights/${k}${tab === "overview" ? "" : "/" + tab}" aria-pressed="${k === id}"><i></i><span><b>${esc(INS_SHORT[k])}</b><small>${p.n} applied · ${p.acc} in</small></span></button>`; }).join("")}</nav>`;
  return sw + `<nav class="ptabs">${INS_TABS.map(([k, t]) => `<button class="${k === tab ? "on" : ""}" data-go="${k === "overview" ? "#insights/" + id : "#insights/" + id + "/" + k}">${t}</button>`).join("")}</nav>`;
}
function renderInsProject(id, tab) {
  const p = iP(id), col = iCol(id), vi = id === "agents" ? "vi" : "", lt = vi ? "#e9d5ff" : "#d9f99d";
  $("iv-h").textContent = INS_NAME[id];
  let body = "";
  if (tab === "overview") body = `
    <div class="pv-sec ihero ${vi}" style="--pc:${col}">
      <div class="ih-l"><span class="ih-chip">● Our project</span><h3>${esc(INS_NAME[id])}</h3>
        <div class="ih-big">${cu(p.n)}<small>applied in ${p.daily.length} days · ${iDay(iDate(p.start))}–${iDay(iDate(p.end))}</small></div>
        <div class="ih-row"><span><b>${cu(p.acc)}</b>accepted</span><span><b>${cu(iPct(p.acc, p.n), "%")}</b>acceptance</span><span><b>${cu(p.d50)}</b>${p.d50 === 1 ? "day" : "days"} to half</span><span><b>${cu(iPct(p.mid, p.n), "%")}</b>IMechE ID</span></div></div>
      <div class="ih-r">${insRing(p.acc / p.n, 132, lt, `<text x="66" y="64" class="ir-big">${p.acc}/${p.n}</text><text x="66" y="84" class="ir-sm">accepted</text>`, 12)}${insSpark(p.daily, lt, 54)}</div>
    </div>
    <div class="pv-sec"><h4><span>From form to place</span></h4>
      <div class="ifun">${[["Filled in the form", p.n], ["Gave an IMechE ID", p.mid], ["Accepted", p.acc]].map(([t, v], i) => `<div class="ifun-r" style="--i:${i}"><span class="ifun-b" style="width:${Math.max(8, v / p.n * 100)}%;background:${col};opacity:${1 - i * .22}"><b>${v}</b></span><span class="ifun-t">${t}<small>${iPct(v, p.n)}%</small></span></div>`).join("")}</div></div>
    <div class="pv-sec"><h4><span>Day by day</span><span class="legend2">tap a day</span></h4>${insTimeline(p, col, id)}</div>`;
  if (tab === "who") body = `
    <div class="pv-sec ig2"><div><h4><span>Field of study</span><span class="legend2">tap a field to see who</span></h4>${insDonut(p.field, id + "-f")}<div class="iwho" data-whobox="field" hidden></div></div>
      <div><h4><span>Year of study</span><span class="legend2">tap a column</span></h4>${insCols(p.year, col, k => YLAB[k])}<div class="ikey"><span><i style="background:${col}40"></i>applied</span><span><i style="background:${col}"></i>accepted</span></div><div class="iwho" data-whobox="year" hidden></div></div></div>
    <div class="pv-sec"><h4><span>University</span><span class="legend2">tap a university to see who · light bar applied, solid bar accepted</span></h4>${insHBars(p.uni, col, { who: "uni" })}<div class="iwho" data-whobox="uni" hidden></div></div>`;
  if (tab === "when") body = `
    <div class="pv-sec"><h4><span>Day by day</span><span class="legend2">tap a day</span></h4>${insTimeline(p, col, id)}</div>
    <div class="pv-sec ig2"><div><h4><span>Hour of the day</span></h4><div class="ick-w">${insClock(p.hours, col)}</div></div>
      <div><h4><span>Day of the week</span></h4>${insWeek(p.wd, col)}<p class="note" style="margin-top:12px">Registration opened ${iDay(iDate(p.start))} and the last form came in ${iDay(iDate(p.end))}. Half had applied after ${p.d50} day${p.d50 > 1 ? "s" : ""}, 90% after ${p.d90}.</p></div></div>`;
  if (tab === "people") body = `<div class="pv-sec ipeople"><div class="ip-top"><label class="ip-s"><svg class="ic" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg><input id="ip-q" type="search" placeholder="Search a name, university or field" value="${esc(insUi.q || "")}" autocomplete="off"></label>
      <span class="ip-sum"><b>${p.n}</b> registered · <b>${p.acc}</b> accepted</span></div><div id="ip-list">${insPeopleList()}</div></div>`;
  if (tab === "take") body = `<div class="pv-sec"><h4><span>What the numbers say</span><span class="legend2">for planning the next registration</span></h4>
    <div class="itake">${insTakeaways(id).map(([ic, a, b], i) => `<div class="it" style="--i:${i}"><span class="it-i">${ic}</span><span><b>${esc(a)}</b><small>${esc(b)}</small></span></div>`).join("")}</div></div>`;
  $("iv-body").innerHTML = insTabsNav(id, tab) + body + `<p class="note ins-src">Source: the registration form, from the IMechE Student Chapter Activity Database 2026, copied on ${iDay(iDate(p.asof || INS.asof))}.${id === "agents" ? " Accepted means highlighted green in the form sheet by the team." : ""} Names are shown; emails, phone numbers and membership IDs are never kept in the hub.</p>`;
}
function insPeopleList() {
  const id = insCur(), q = (insUi.q || "").trim().toLowerCase(), all = iP(id).people;
  const hit = r => !q || [r[0], r[2], r[1], r[4], YLAB[r[3]] || ""].some(v => v.toLowerCase().includes(q));
  const row = r => `<div class="ipl-r ${r[5] ? "in" : ""}"><i class="ipl-a" style="background:${UCOL[r[1]] || "#94a3b8"}">${esc(iInit(r[0]))}</i>
      <span class="ipl-n"><b>${esc(r[0])}</b><small>${esc(r[2])}</small></span><span class="ipl-m">${YLAB[r[3]] || r[3]}<small>${esc(r[4])}</small></span>
      <span class="ipl-d">${iDay(iDate(iP(id).start, r[6]))}<small>${hr2(r[7])}</small></span><span class="pill ${r[5] ? "ok" : "no"}">${r[5] ? "Accepted" : "Not accepted"}</span></div>`;
  return [[1, "acc", "Accepted"], [0, "rej", "Not accepted"]].map(([a, k, t]) => {
    const l = all.filter(r => r[5] === a && hit(r)).sort((x, y) => x[0].localeCompare(y[0])), open = q ? l.length > 0 : (insUi.open[k] ?? a === 1);
    return `<section class="mnet ${open ? "open" : ""}"><button class="mnet-h" data-iptog="${k}" aria-expanded="${open}"><span class="mnet-who"><b>${t} · ${l.length}</b><small>${a ? "got a place in the " + INS_WHAT[id] : "registered but did not get a place"}</small></span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>${open ? `<div class="mnet-b ipl">${l.map(row).join("") || `<p class="note">No one matches.</p>`}</div>` : ""}</section>`;
  }).join("");
}
function renderIns() {
  renderInsProject(insRoute.id, insRoute.tab || "overview");
  insCount($("iv-body"));
}
function routeInsights() {
  const m = location.hash.match(/^#insights(?:\/([\w-]+))?(?:\/([\w-]+))?$/);
  if (!m) { if (!$("insight-view").hidden) { $("insight-view").hidden = true; insFocus?.focus?.(); } return; }
  /* our projects live here: #insights opens the newest; #insights/agents/who or #insights/robotics/when pick one */
  const tab = [m[2], m[1]].find(k => INS_TABS.some(([t]) => t === k)) || "overview";
  const id = INS.projects[m[1]] ? m[1] : (insRoute?.id || INS_OURS);
  if (insRoute?.id !== id) { insUi.q = ""; insUi.open = {}; }
  insRoute = { id, tab };
  if ($("insight-view").hidden) { insFocus = document.activeElement; $("insight-view").hidden = false; }
  renderIns(); $("iv-body").scrollTop = 0;
}
/* scrub the timeline: hover on a computer, tap or drag on a phone */
function insTip(wrap, i) {
  const d = wrap.dataset.daily.split(",").map(Number), a = wrap.dataset.dacc.split(",").map(Number), tip = wrap.querySelector(".itl-tip"), cur = wrap.querySelector(".itl-cur"), hit = wrap.querySelector(`[data-tli="${i}"]`);
  if (!hit) return; const sum = d.slice(0, +i + 1).reduce((s, v) => s + v, 0);
  const x = +hit.getAttribute("x") + +hit.getAttribute("width") / 2; cur.setAttribute("x1", x); cur.setAttribute("x2", x); cur.style.opacity = 1;
  tip.hidden = false; tip.innerHTML = `<b>${iDay(iDate(wrap.dataset.start, +i))}</b><span>${d[i]} registered${a[i] ? ` · ${a[i]} later accepted` : ""}</span><small>${sum} of ${wrap.dataset.n} so far</small>`;
  const svg = wrap.querySelector("svg"), vb = svg.viewBox.baseVal, px = x / vb.width * svg.clientWidth;
  tip.style.left = Math.min(Math.max(px, 70), svg.clientWidth - 70) + "px";
  wrap.querySelectorAll(".itl-b").forEach(b => b.classList.toggle("dim", +b.style.getPropertyValue("--i") !== +i));
}
function insTipOff(wrap) { const t = wrap.querySelector(".itl-tip"); if (t) t.hidden = true; const c = wrap.querySelector(".itl-cur"); if (c) c.style.opacity = 0; wrap.querySelectorAll(".itl-b.dim").forEach(b => b.classList.remove("dim")); }
/* home card */
function renderInsHome() {
  $("ins-home").innerHTML = INS.order.map(k => { const o = iP(k); return `<button class="ihome ${k === "agents" ? "vi" : ""}" data-igo="#insights/${k}" style="--pc:${iCol(k)}">
      <span class="ihm-l"><span class="eyebrow">${k === INS_OURS ? "Newest project" : "Our project"}</span><b>${esc(INS_NAME[k])}</b><span class="note">${o.n} applied · ${o.acc} accepted · ${iPct(o.acc, o.n)}%</span></span>
      ${insSpark(o.daily, k === "agents" ? "#e9d5ff" : "#d9f99d", 40)}</button>`; }).join("");
}
function insights(S) {
  const out = [], P = S.P;
  if (!S.h) return [["→", "Nothing recorded yet. Insights appear after the first session."]];
  const held = S.per.slice(0, S.h), lo = held.reduce((a, b) => (b.A < a.A ? b : a)), hi = held.reduce((a, b) => (b.A > a.A ? b : a));
  out.push(["↓", `Lowest turnout was <b>${lo.label}</b> on ${sessDate(lo.date)}: ${lo.A} attended, ${lo.X} absent${lo.E ? `, ${lo.E} excused` : ""}.`]);
  if (hi.i !== lo.i) out.push(["↑", `Highest turnout was <b>${hi.label}</b> on ${sessDate(hi.date)} with ${hi.A} of ${P.people.length}.`]);
  const exc = held.reduce((a, s) => a + s.E, 0);
  if (exc) out.push(["E", `${exc} excused absences in total. Under the current rule they ${S.rule.mode === "credit" ? "count as attendance" : S.rule.mode === "neutral" ? "are left out of the calculation" : "count as absences"}.`]);
  const grp = [...new Set(P.people.map(p => p.group))];
  if (grp.length > 1) out.push(["◎", grp.map(g => { const ps = P.people.filter(p => p.group === g); const a = ps.reduce((t, p) => t + [...p.marks.slice(0, S.h)].filter(m => m === "A").length, 0); return `${g}s attended ${Math.round(a / (ps.length * S.h) * 100)}%`; }).join(", ") + " of their sessions."]);
  const none = S.st.filter(x => ![...x.p.marks.slice(0, S.h)].includes("A"));
  if (none.length) out.push(["!", `${none.length} registered ${none.length === 1 ? "person never attended" : "people never attended"}: ${none.map(x => esc(x.p.name)).join(", ")}.`]);
  const risk = S.st.filter(x => x.now === "risk");
  if (risk.length) out.push(["⚠", `${risk.length} at risk: they still can earn the certificate but cannot miss another session.`]);
  if (S.missed && S.full !== undefined && ATT_KIND[Object.keys(ATT).find(k => ATT[k] === P)] === "contest") out.push(["✕", `${S.missed} missed a session; ${S.full} attended every session so far.`]);
  return out;
}
