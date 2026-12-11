// AI & Mechatronics Hub — functions: calendar
// Classic script: shares global scope with the other files; load order is set in index.html.

function calBuiltIn() {
  const ev = [];
  /* sessions ran 11:00–13:00 at UFAZ; Session 4 moved to 31 Oct at 14:00 because the mentor had an exam on the 25th */
  const BT = { 4: "14:00–16:00" };
  SESSIONS.forEach(s => ev.push({ id: "bs" + s.n, date: s.date, time: BT[s.n] || "11:00–13:00", kind: "session", proj: "bootcamp", sn: s.n, title: `Session ${s.n} · ${s.topic}`, note: s.n === 4 ? "Moved from 25 Oct to 31 Oct at 14:00, since the mentor had an exam that weekend." : s.n === 5 ? "Certificates were handed out at the end of the session." : "", sess: s, go: `#projects/bootcamp/s${s.n}`, builtin: true }));
  SESSIONS.filter(s => s.planned && s.planned !== s.date).forEach(s => ev.push({ id: "bp" + s.n, date: s.planned, kind: "note", proj: "bootcamp", title: `Session ${s.n} was planned for today`, note: `It moved to ${cFmt(s.date, { day: "numeric", month: "long" })} at 14:00: the mentor had an exam that weekend.`, builtin: true }));
  if (typeof INS !== "undefined") { const p = INS.projects.robotics; ev.push({ id: "breg", date: p.start, end: p.end, kind: "registration", proj: "bootcamp", title: "Bootcamp registration open", time: "until 13 Oct 23:59", note: `The form closed on 13 Oct at 23:59. ${p.n} registered, ${p.acc} accepted.`, go: "#insights/robotics", builtin: true });
    const a = INS.projects.agents; if (a) ev.push({ id: "areg", date: a.start, end: a.end, kind: "registration", proj: "agents", title: "AI Agents workshop registration open", time: "12–15 Nov", note: `${a.n} forms came in over ${a.daily.length} days (${a.daily[0]} on the first evening). ${a.acc} were accepted.`, go: "#insights/agents", builtin: true }); }
  ev.push({ id: "as1", date: AGENTS.s1.slice(0, 10), time: "11:00–14:00", kind: "session", proj: "agents", sn: 1, title: "Session 1 · Tools and frameworks for AI agents", go: "#projects/agents", at: AGENTS.s1, builtin: true });
  ev.push({ id: "as2", date: AGENTS.s2.slice(0, 10), time: "11:00–14:00", kind: "session", proj: "agents", sn: 2, title: "Session 2 · Live demos and judging", go: "#projects/agents", at: AGENTS.s2, builtin: true });
  return ev;
}
function calAll() {
  const own = Object.entries(CALDB).map(([id, v]) => ({ id, ...v, own: true })).filter(e => /^\d{4}-\d\d-\d\d$/.test(e.date || "") && e.title);
  return [...calBuiltIn(), ...own].filter(e => !calUi.hide[e.proj in CAL_PROJ ? e.proj : "other"]).sort((a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""));
}
/* events on a day (multi-day ones count on every day they cover) */
function calOn(iso, all = calAll()) { return all.filter(e => e.date === iso || (e.end && e.date <= iso && iso <= e.end)); }
function calNext(all = calAll()) { const now = new Date(); return all.filter(e => (e.at ? new Date(e.at) : cD(e.end || e.date)) >= now || (e.end || e.date) >= cToday()).sort((a, b) => a.date.localeCompare(b.date))[0]; }
function cIn(e) {
  const d = Math.round((cD(e.date) - cD(cToday())) / 864e5);
  return d === 0 ? "today" : d === 1 ? "tomorrow" : d > 1 ? `in ${d} days` : d === -1 ? "yesterday" : `${-d} days ago`;
}
/* ---------- month grid ---------- */
function calMonth() {
  const all = calAll(), first = new Date(calUi.y, calUi.m, 1, 12), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const today = cToday(), cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const iso = cIso(d), out = d.getMonth() !== calUi.m;
    if (i >= 35 && out && cells.length >= 35) break;
    const evs = calOn(iso, all), ses = evs.find(e => e.kind === "session"), ph = ses?.sess?.photos?.[0]?.[0];
    const cls = ["cd", out ? "out" : "", iso === today ? "today" : "", ses ? "ses" : "", ses && iso < today ? "past" : "", iso === calUi.day ? "sel" : "", evs.some(e => e.kind === "deadline") ? "dl" : ""].filter(Boolean).join(" ");
    const style = ses ? `--pc:${cCol(ses)};${ph ? `--ph:url('${thumb(ph)}')` : ""}` : "";
    cells.push(`<button class="${cls}" data-cday="${iso}" style="${style}" aria-label="${cFmt(iso)}${evs.length ? ", " + evs.length + " event" + (evs.length > 1 ? "s" : "") : ""}">
      ${ses ? `<span class="cd-glow"></span>${ph ? `<span class="cd-ph"></span>` : ""}<span class="cd-sn">S${ses.sn}</span>` : ""}
      <span class="cd-n">${d.getDate()}</span>
      <span class="cd-ev">${evs.slice(0, ses ? 1 : 2).map(e => `<i style="--ec:${cCol(e)}" class="k-${e.kind}">${esc(e.kind === "session" ? (CAL_PROJ[e.proj]?.s || "") : e.title)}</i>`).join("")}${evs.length > (ses ? 1 : 2) ? `<b>+${evs.length - (ses ? 1 : 2)}</b>` : ""}</span>
      ${evs.length && !ses ? `<span class="cd-dots">${evs.slice(0, 4).map(e => `<i style="background:${cCol(e)}"></i>`).join("")}</span>` : ""}</button>`);
  }
  return `<div class="cgrid"><div class="cwd">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(w => `<span>${w}</span>`).join("")}</div><div class="cdays">${cells.join("")}</div></div>`;
}
/* ---------- agenda: one toggle per month ---------- */
function calAgenda() {
  const all = calAll(), by = {};
  all.forEach(e => (by[e.date.slice(0, 7)] ||= []).push(e));
  const nowM = cToday().slice(0, 7);
  const ks = Object.keys(by), keys = [...ks.filter(k => k >= nowM).sort(), ...ks.filter(k => k < nowM).sort().reverse()];
  return keys.map(k => {
    const open = calUi.open[k] ?? k >= nowM, d = new Date(k + "-15T12:00:00");
    return `<section class="mnet ${open ? "open" : ""}"><button class="mnet-h" data-ctog="${k}" aria-expanded="${open}"><span class="mnet-who"><b>${d.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b><small>${by[k].length} event${by[k].length > 1 ? "s" : ""}${k < nowM ? " · memories" : k === nowM ? " · this month" : ""}</small></span><svg class="ic chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
      ${open ? `<div class="mnet-b cag">${by[k].map(e => `<button class="cag-r ${e.kind === "session" ? "ses" : ""}" data-cday="${e.date}" style="--pc:${cCol(e)}"><span class="cag-d"><b>${cD(e.date).getDate()}</b><small>${cD(e.date).toLocaleDateString("en-GB", { weekday: "short" })}</small></span><span class="cag-t"><b>${CAL_ICON[e.kind] || "•"} ${esc(e.title)}</b><small>${esc(CAL_PROJ[e.proj]?.l || "Other")}${e.time ? " · " + esc(e.time) : ""}${e.end ? " · until " + cFmt(e.end, { day: "numeric", month: "short" }) : ""}</small></span><span class="cag-in">${cIn(e)}</span></button>`).join("")}</div>` : ""}</section>`;
  }).join("") || `<p class="note">Nothing in the calendar yet.</p>`;
}
/* ---------- the day panel ---------- */
function calEventCard(e) {
  const s = e.sess, col = cCol(e);
  const faces = s?.mentors?.length ? `<span class="ce-m">${s.mentors.map(m => m.ph ? `<img src="${m.ph}" alt="">` : "").join("")}<span><small>Mentor${s.mentors.length > 1 ? "s" : ""}</small><b>${esc(s.speaker)}</b></span></span>` : "";
  const stats = s && s.att != null ? `<span class="ce-st"><span><b>${s.att}</b>attended</span>${s.exc != null ? `<span><b>${s.exc}</b>excused</span>` : ""}${s.abs != null ? `<span><b>${s.abs}</b>absent</span>` : ""}${s.photos?.length ? `<span><b>${s.photos.length}</b>photos</span>` : ""}</span>` : "";
  const strip = s?.photos?.length ? `<span class="ce-ph">${s.photos.slice(0, 6).map(p => `<img src="${thumb(p[0])}" alt="" loading="lazy">`).join("")}</span>` : "";
  return `<article class="ce ${e.kind === "session" ? "ses" : ""}" style="--pc:${col}">
    <div class="ce-h"><span class="ce-k">${CAL_ICON[e.kind] || "•"} ${CAL_KIND[e.kind] || "Event"}${e.sn ? " " + e.sn : ""}</span><span class="ce-p"><i style="background:${col}"></i>${esc(CAL_PROJ[e.proj]?.l || "Other")}</span></div>
    <h4>${esc(e.title)}</h4>
    ${e.time || e.end ? `<p class="ce-w">${e.time ? "🕒 " + esc(e.time) : ""}${e.end ? `${e.time ? " · " : ""}${cFmt(e.date, { day: "numeric", month: "short" })} – ${cFmt(e.end, { day: "numeric", month: "short" })}` : ""}</p>` : ""}
    ${e.note ? `<p class="ce-n">${esc(e.note)}</p>` : ""}${faces}${stats}${strip}
    <div class="ce-a">${e.go ? `<button class="btn sm" data-cgo="${e.go}">Open ›</button>` : ""}${e.link ? `<a class="btn sm ghost" href="${esc(e.link)}" target="_blank" rel="noopener">Link ↗</a>` : ""}
      ${e.own && isOwner ? `<button class="btn sm ghost" data-cedit="${e.id}">Edit</button><button class="btn sm ghost danger" data-cdel="${e.id}">Delete</button>` : ""}</div></article>`;
}
function calForm(iso, e = {}) {
  const opt = (o, v) => Object.entries(o).map(([k, x]) => `<option value="${k}" ${k === v ? "selected" : ""}>${esc(typeof x === "string" ? x : x.l)}</option>`).join("");
  return `<form class="cform" id="cform" data-id="${e.id || ""}">
    <h4>${e.id ? "Change this event" : "Add to " + cFmt(iso, { day: "numeric", month: "long" })}</h4>
    <label>What happened or is planned<input name="title" required maxlength="90" value="${esc(e.title || "")}" placeholder="e.g. Team meeting about the AI Agents workshop"></label>
    <div class="cf2"><label>Kind<select name="kind">${opt(CAL_KIND, e.kind || "event")}</select></label><label>Project<select name="proj">${opt(CAL_PROJ, e.proj || "team")}</select></label></div>
    <div class="cf2"><label>Date<input type="date" name="date" required value="${e.date || iso}"></label><label>Until (optional)<input type="date" name="end" value="${e.end || ""}"></label></div>
    <label>Time (optional)<input name="time" maxlength="30" value="${esc(e.time || "")}" placeholder="e.g. 18:00 or 11:00–14:00"></label>
    <label>Notes<textarea name="note" rows="3" maxlength="600" placeholder="What was decided, who came, what to remember">${esc(e.note || "")}</textarea></label>
    <label>Link (optional)<input name="link" type="url" maxlength="300" value="${esc(e.link || "")}" placeholder="https://"></label>
    <div class="ce-a"><button class="btn" type="submit">${e.id ? "Save" : "Add to the calendar"}</button><button class="btn ghost" type="button" data-ccancel>Cancel</button></div></form>`;
}
function calDayPanel() {
  const iso = calUi.day; if (!iso) return "";
  const evs = calOn(iso), t = cToday(), rel = iso === t ? "Today" : iso < t ? "A day to remember" : "Coming up";
  const ses = evs.find(e => e.kind === "session");
  return `<aside class="kday ${ses ? "ses" : ""}" style="${ses ? `--pc:${cCol(ses)}` : ""}" role="region" aria-label="${cFmt(iso)}">
    <div class="kday-h"><div><span class="eyebrow">${rel}</span><h3>${cFmt(iso, { weekday: "long", day: "numeric", month: "long" })}</h3><small>${cD(iso).getFullYear()}</small></div><button class="x" data-cclose aria-label="Close the day"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="kday-b">${calUi.edit ? calForm(iso, calUi.edit === "new" ? {} : { id: calUi.edit, ...CALDB[calUi.edit] }) : (evs.map(calEventCard).join("") || `<p class="note kempty">Nothing written for this day yet.${isOwner ? " Add what happened or what is planned, and the calendar remembers it." : ""}</p>`)}
      ${!calUi.edit && isOwner && db ? `<button class="btn cadd" data-cnew>＋ Add to this day</button>` : ""}</div></aside>`;
}
function renderCalendar() {
  const all = calAll(), nx = calNext(all), title = new Date(calUi.y, calUi.m, 15).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const cnt = k => all.filter(e => e.proj === k).length + (calUi.hide[k] ? 0 : 0);
  $("cv-body").innerHTML = `
    ${nx ? `<button class="cnext" data-cday="${nx.date}" style="--pc:${cCol(nx)}"><span class="cn-in"><b>${cIn(nx)}</b><small>${cFmt(nx.date, { weekday: "short", day: "numeric", month: "short" })}${nx.time ? " · " + esc(nx.time) : ""}</small></span><span class="cn-t"><span class="eyebrow">Next up · ${esc(CAL_PROJ[nx.proj]?.s || "")}</span><b>${CAL_ICON[nx.kind] || ""} ${esc(nx.title)}</b></span><span class="lnk">Open ›</span></button>` : ""}
    <div class="ctool"><div class="cnav"><button class="x" data-cmon="-1" aria-label="Previous month">‹</button><h3>${title}</h3><button class="x" data-cmon="1" aria-label="Next month">›</button><button class="btn sm ghost" data-ctoday>Today</button></div>
      <div class="cseg"><button class="${calUi.view === "month" ? "on" : ""}" data-cview="month">Month</button><button class="${calUi.view === "agenda" ? "on" : ""}" data-cview="agenda">Agenda</button></div></div>
    <div class="cchips">${Object.entries(CAL_PROJ).filter(([k]) => calBuiltIn().some(e => e.proj === k) || Object.values(CALDB).some(e => (e.proj || "other") === k)).map(([k, p]) => `<button class="${calUi.hide[k] ? "off" : ""}" data-cproj="${k}" style="--pc:${p.c}"><i></i>${esc(p.s)}</button>`).join("")}</div>
    <div class="cwrap ${calUi.day ? "has-day" : ""}"><div class="cmain">${calUi.view === "month" ? calMonth() : calAgenda()}</div>${calDayPanel()}</div>
    <p class="note ins-src">Session days glow with a photo from the day. Tap any day to open it.${isOwner ? " As the owner you can add, change or delete events; tell Claude the dates too and they are written in." : " Only the hub owner adds events."}</p>`;
  $("cv-body").querySelectorAll(".cdays .cd").forEach((c, i) => c.style.setProperty("--i", i));
}
function routeCalendar() {
  const m = location.hash.match(/^#calendar(?:\/(\d{4}-\d\d-\d\d|\d{4}-\d\d))?$/);
  if (!m) { if (!$("cal-view").hidden) $("cal-view").hidden = true; return; }
  if (m[1]) { const [y, mo] = m[1].split("-").map(Number); calUi.y = y; calUi.m = mo - 1; calUi.day = m[1].length === 10 ? m[1] : null; } else calUi.day = null;
  calUi.edit = null;
  const was = $("cal-view").hidden; $("cal-view").hidden = false; renderCalendar(); if (was) $("cv-body").scrollTop = 0;
  if (calUi.day && matchMedia("(max-width: 760px)").matches) requestAnimationFrame(() => $("cv-body").querySelector(".kday")?.scrollIntoView({ behavior: "smooth", block: "start" }));
}
function calSetDay(iso) { const h = iso ? "#calendar/" + iso : `#calendar/${calUi.y}-${String(calUi.m + 1).padStart(2, "0")}`; if (location.hash !== h) location.hash = h; else routeCalendar(); }
function subscribeCal() {
  try { db.collection("events").onSnapshot(qs => {
    Object.keys(CALDB).forEach(k => delete CALDB[k]);
    qs.docs.forEach(d => { const v = d.data(); if (v && v.title && v.date) CALDB[d.id] = { title: String(v.title).slice(0, 90), date: String(v.date).slice(0, 10), end: String(v.end || "").slice(0, 10), time: String(v.time || "").slice(0, 30), kind: CAL_KIND[v.kind] ? v.kind : "event", proj: CAL_PROJ[v.proj] ? v.proj : "other", note: String(v.note || "").slice(0, 600), link: /^https?:\/\//i.test(v.link || "") ? String(v.link).slice(0, 300) : "" }; });
    renderCalHome(); if (!$("cal-view").hidden && !calUi.edit) renderCalendar();
  }, () => {}); } catch (e) {}
}
/* home card: the next three things and this week */
function renderCalHome() {
  const all = calAll(), t = cToday(), up = all.filter(e => (e.end || e.date) >= t).slice(0, 3);
  const mon = cAdd(t, -((cD(t).getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => cAdd(mon, i));
  $("cal-home").innerHTML = `<div class="chw">${week.map(d => { const ev = calOn(d, all), s = ev.find(e => e.kind === "session"); return `<button data-chgo="${d}" class="${d === t ? "today" : ""} ${s ? "ses" : ""}" style="${s ? `--pc:${cCol(s)}` : ""}"><small>${cD(d).toLocaleDateString("en-GB", { weekday: "short" })}</small><b>${cD(d).getDate()}</b><span>${ev.slice(0, 3).map(e => `<i style="background:${cCol(e)}"></i>`).join("")}</span></button>`; }).join("")}</div>
    <div class="chup">${up.map(e => `<button data-chgo="${e.date}" style="--pc:${cCol(e)}"><span class="cag-d"><b>${cD(e.date).getDate()}</b><small>${cD(e.date).toLocaleDateString("en-GB", { month: "short" })}</small></span><span><b>${CAL_ICON[e.kind] || ""} ${esc(e.title)}</b><small>${esc(CAL_PROJ[e.proj]?.s || "")}${e.time ? " · " + esc(e.time) : ""} · ${cIn(e)}</small></span></button>`).join("") || `<p class="note">Nothing coming up yet.</p>`}</div>`;
}
