// AI & Mechatronics Hub — functions: people
// Classic script: shares global scope with the other files; load order is set in index.html.

function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem("hub-theme", t); } catch (e) {} $("theme-tip").textContent = t === "light" ? "Dark theme" : "Light theme"; document.querySelectorAll("[data-theme-set]").forEach(b => b.classList.toggle("on", b.dataset.themeSet === t)); if (!$("team-view").hidden) requestAnimationFrame(drawLinks); }
function personOf(name) { return TEAM.find(m => m.name === name) || CHAPTER.find(m => m.name === name); }
 /* declarations, so pages opened straight from a link can draw faces before this point runs */
function pAv(name, cls = "") { const t = personOf(name); return t ? `<span class="pav ${cls}" style="--c:${colorOf(t)}">${t.photo ? `<img src="${esc(t.photo)}" alt="">` : esc(initials(t))}</span>` : `<span class="pav ${cls} anon">${esc((name || "?").split(" ").map(w => w[0]).join("").slice(0, 2) || "?")}</span>`; }
function rosterHTML() {
  const online = onlineList().map(x => x.name).filter(Boolean);
  const row = n => { const c = PEOPLE.claims.filter(x => x.name === n).sort((a, b) => (b.seen || 0) - (a.seen || 0))[0], on = online.includes(n);
    return `<div class="op-r2 ${on ? "on" : c ? "seen" : ""}">${pAv(n)}<span>${esc(n.split(" ")[0])}</span><small>${on ? "online" : c ? ago(c.seen || c.at) : "—"}</small></div>`; };
  return `<div class="op-roster">${ROSTER_T.map(row).join("")}</div><div class="op-h op-sub ch"><b>Chapter Lead Team</b></div><div class="op-roster">${ROSTER_C.map(row).join("")}</div>`;
}
function manageHTML() {
  return `<details class="pmanage"><summary>Manage names · ${PEOPLE.claims.length} claimed</summary>
    ${PEOPLE.claims.length ? PEOPLE.claims.map(c => `<div class="pm-r"><span class="note">${esc(c.uid.slice(0, 6))}…</span><select data-pset="${esc(c.uid)}">${rosterOpts(c.name)}</select>${c.name === "Madina Jafarova" ? (PEOPLE.chairUid === c.uid ? `<span class="pm-chair">✓ Chair</span>` : `<button class="btn sm chapter" data-pchair="${esc(c.uid)}" title="Only this account will be able to write Chair feedback">Confirm as Chair</button>`) : ""}<button class="ib" data-pdel="${esc(c.uid)}" title="Remove this claim">✕</button></div>`).join("") : `<p class="note">Nobody has picked a name yet.</p>`}</details>`;
}
function showGreeting() {
  if (greeted || !$("greet-toast")) return; greeted = true;
  const me = PEOPLE.me, others = onlineList().filter(x => !x.isMe && x.name).map(x => x.name.split(" ")[0]);
  const h = new Date().getHours(), part = h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const ch = me && chapOf(me);
  const brief = ch ? (() => { const nx = PROJECTS.find(p => p.status === "soon" && p.start), days = nx ? Math.ceil((new Date(nx.start) - Date.now()) / 864e5) : null;
    const done = PROJECTS.filter(p => p.status === "done").length, rev = PROPOSALS.filter(p => stageOf(p.id) !== "approved").length;
    return `<div class="gt-brief"><span class="k">Chapter brief · AI &amp; Mechatronics</span>
      ${nx ? `<div><span>Next: ${esc(nx.title.replace(/ &.*/, ""))} · ${esc(fmtDate(nx.start.slice(0, 10), { day: "numeric", month: "short" }))}</span><b>${days > 0 ? "in " + days + " day" + (days > 1 ? "s" : "") : "now"}</b></div>` : ""}
      <div><span>Projects delivered</span><b>${done}</b></div><div><span>Proposals in review</span><b>${rev}</b></div>
      ${ch.id === "madina" ? (isChair() ? (() => { const aw = MENTORS.filter(awaitingChair).length; return `<div><span>New mentors awaiting your feedback</span><b>${aw}</b></div>${aw ? `<a class="lnk" data-chgo="#mentors" style="cursor:pointer">Review them ›</a>` : ""}`; })() : `<div><span style="color:var(--muted)">Feedback opens once Hüseyn confirms your account</span></div>`) : ""}</div>`; })() : "";
  const prev = PEOPLE.prevVisit, back = me && prev && Date.now() - prev > 20 * 60e3, newbie = me && !prev;
  const since = back ? [[NOTICES.filter(n => n.at > prev).length, "notification", "bell"], [MENTORS.filter(m => m.added > prev).length, "new mentor", "#mentors"], [CHAT.msgs.filter(m => m.at > prev && m.uid !== PEOPLE.uid && !m.sys && !m.del).length, "chat message", "chat"]].filter(x => x[0]) : [];
  const hello = back ? `Welcome back, ${esc(first(me))}` : newbie ? `Welcome to the hub, ${esc(first(me))}` : `${part}${me ? ", " + esc(first(me)) : ""}`;
  $("greet-toast").innerHTML = `<div class="gt-h"><span class="gt-av">${pAv(me || "Guest")}</span><div>${ch ? `<span class="gt-role">${esc(ch.role)} · IMechE ASOIU</span>` : ""}<b>${hello} <span class="wave">👋</span></b><small>${back ? `Last here ${esc(ago(prev))} · ` : ""}${others.length ? `Online now: ${esc(others.join(", "))}` : "Nobody else is in the hub right now"}</small></div><button class="x sm" data-gt-close aria-label="Close">✕</button></div>
    ${since.length ? `<div class="gt-since"><span class="k">Since your last visit</span>${since.map(([n, l, go]) => `<button data-gtgo="${go}"><b>${n}</b> ${l}${n > 1 ? "s" : ""} <i>›</i></button>`).join("")}</div>` : back ? `<div class="gt-since"><span class="k">Since your last visit</span><span class="note">Nothing new. You're up to date.</span></div>` : ""}
    ${brief}${rosterHTML()}${!gSeen.length ? `<a class="gt-tour" data-tour>New here? Take the tour of the hub ›</a>` : ""}`;
  /* one thing at a time: a "Start here" pointer already on screen steps back until this greeting is closed */
  const oc = document.querySelector(".coach"); if (oc) { oc._off?.(); oc.remove(); }
  $("greet-toast").hidden = false;
  clearTimeout(greetT); greetT = setTimeout(() => { if ($("greet-toast")) $("greet-toast").hidden = true; if (!gSeen.length) setTimeout(showCoach, 400); }, ch ? 14000 : 9000);
}
function renderPeopleHome() {
  const el = $("people-home"); if (!el) return;
  const online = onlineList().map(x => x.name).filter(Boolean);
  el.innerHTML = `<div class="pgrid">${ROSTER.map(n => {
    const c = PEOPLE.claims.filter(x => x.name === n).sort((a, b) => (b.seen || 0) - (a.seen || 0))[0], on = online.includes(n);
    return `<div class="pcell ${on ? "on" : c ? "seen" : ""}">${pAv(n)}<span><b>${esc(n)}</b><small>${on ? "Online now" : c ? "Last here " + ago(c.seen || c.at) : "Not joined yet"}</small></span><i class="st"></i></div>`;
  }).join("")}</div>
  ${isOwner && db ? `<details class="pmanage"><summary>Manage names · ${PEOPLE.claims.length} claimed</summary>
    ${PEOPLE.claims.length ? PEOPLE.claims.map(c => `<div class="pm-r"><span class="note">${esc(c.uid.slice(0, 8))}…</span><select data-pset="${esc(c.uid)}">${rosterOpts(c.name)}</select><span class="note">${c.seen ? "last " + ago(c.seen) : ""}</span><button class="ib" data-pdel="${esc(c.uid)}" title="Remove this claim">✕</button></div>`).join("") : `<p class="note">Nobody has picked a name yet.</p>`}
    <p class="note">People pick their own name the first time they open the hub. Only you can change or remove a pick. Send Claude more names for the list.</p></details>` : ""}`;
}
function openPicker() {
  if (PEOPLE.me || isOwner || !$("picker")) return;
  const taken = PEOPLE.claims.map(c => c.name);
  const pk = n => `<button class="pk" data-pick="${esc(n)}" ${taken.includes(n) ? "data-taken" : ""}>${pAv(n)}<span>${esc(n)}${chapOf(n) ? `<br><small style="margin:0;color:var(--chapter)">${esc(chapOf(n).role)}</small>` : ""}</span>${taken.includes(n) ? `<small>already picked</small>` : ""}</button>`;
  $("picker-list").innerHTML = `<p class="pk-sub">AI &amp; Mechatronics team</p>${ROSTER_T.filter(n => n !== OWNER_NAME || !window.claude).map(pk).join("")}<p class="pk-sub ch">Chapter Lead Team</p>${ROSTER_C.map(pk).join("")}`;
  $("picker").hidden = false;
}
async function pickName(n, viaPass) {
  if (n === OWNER_NAME && !isOwner && window.claude) return;
  PEOPLE.me = n; try { localStorage.setItem("hub-me", n); } catch (e) {}
  $("picker").hidden = true;
  if (db && PEOPLE.uid && !PREVIEW) { const ex = PEOPLE.claims.find(c => c.uid === PEOPLE.uid); (ex ? db.doc("people/" + PEOPLE.uid).update({ name: n, seen: Date.now(), ...(n === GUEST ? { guest: true } : {}) }) : db.doc("people/" + PEOPLE.uid).set({ name: n, at: Date.now(), seen: Date.now(), ...(n === GUEST ? { guest: true } : {}) })).catch(() => {}); }
  document.querySelector(".pv-banner")?.remove(); showPreviewBanner();
  myPresence().catch(() => {}); renderMeChip(); renderComposer(); renderFab();
  renderOnline(); greeted = false; setTimeout(showGreeting, 400);
}
async function sha256(t) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
function showPreviewBanner() {
  if (!PREVIEW || document.querySelector(".pv-banner")) return;
  const b = document.createElement("div"); b.className = "pv-banner"; b.innerHTML = `<span>👁 Visitor preview${PEOPLE.me ? " · " + esc(PEOPLE.me) : ""}</span><button type="button" data-pvexit>Exit</button>`;
  document.body.appendChild(b);
}
async function initPeople() {
  try { PEOPLE.user = await window.claude?.use?.("user"); PEOPLE.uid = await PEOPLE.user?.id?.() ?? null; } catch (e) {}
  try { PEOPLE.me = localStorage.getItem("hub-me"); } catch (e) {}
  await applyPersonalLink();
  PEOPLE.prevVisit = +lsGet("hub-last-visit", 0) || 0; lsSet("hub-last-visit", Date.now()); lsSet("hub-visits", (+lsGet("hub-visits", 0) || 0) + 1);
  if (!isOwner && window.claude && PEOPLE.me === OWNER_NAME) PEOPLE.me = null;
  if (isOwner) PEOPLE.me = TEAM.find(m => m.id === "huseyn")?.name || PEOPLE.me;
  if (db) {
    try { db.collection("people").onSnapshot(qs => {
      const all = qs.docs.map(d => ({ uid: d.id, ...d.data() }));
      PEOPLE.ownerUid = all.find(c => c.uid === "_owner")?.uid2 || null;
      PEOPLE.chairUid = all.find(c => c.uid === "_chair")?.uid2 || null;
      PEOPLE.claims = all.filter(c => !c.uid.startsWith("_") && c.name && trustName(c.uid, c.name));
      const chairDoc = PEOPLE.chairUid && all.find(c => c.uid === PEOPLE.chairUid);
      ADD_SRC.people = {}; all.forEach(c => { if (!c.uid.startsWith("_") && Array.isArray(c.madd) && c.madd.length) ADD_SRC.people[c.uid] = { name: trustName(c.uid, c.name) || "Someone", list: c.madd.slice(0, 50) }; });
      if (typeof applyAdded === "function") applyAdded();
      Object.keys(CHAIR_FB).forEach(k => delete CHAIR_FB[k]); if (chairDoc?.fb && typeof chairDoc.fb === "object") Object.entries(chairDoc.fb).forEach(([k, v]) => { if (Array.isArray(v)) CHAIR_FB[k] = v.filter(x => x && (x.t || x.v)).slice(0, 20); });
      if (typeof renderMentorHome === "function") { renderMentorHome(); renderChapter(); if (!$("mentor-view").hidden && !document.activeElement?.matches?.("#mentor-view select, #mentor-view input, #mentor-view textarea")) renderMentors(); }
      const mine = PEOPLE.claims.find(c => c.uid === PEOPLE.uid);
      if (mine && !isOwner && !PREVIEW) PEOPLE.me = mine.name;
      if (!isOwner && window.claude && PEOPLE.me === OWNER_NAME) { PEOPLE.me = null; try { localStorage.removeItem("hub-me"); } catch (e) {} }
      if (typeof renderMeChip === "function") { renderMeChip(); rebuildChat(); renderChat(true); }
      renderOnline();
      if (!PEOPLE.asked) { PEOPLE.asked = true; if (mine && PEOPLE.uid) db.doc("people/" + PEOPLE.uid).update({ seen: Date.now() }).catch(() => {}); if (!PEOPLE.me && !isOwner) setTimeout(openPicker, 1200); }
    }, () => {}); } catch (e) {}
    if (isOwner && PEOPLE.uid) { db.doc("people/" + PEOPLE.uid).set({ name: PEOPLE.me, at: Date.now(), seen: Date.now(), owner: true }).catch(() => {});
      db.doc("people/_owner").set({ uid2: PEOPLE.uid, at: Date.now() }).catch(() => {}); }
  } else if (!PEOPLE.me && !isOwner) setTimeout(openPicker, 1200);
  try { PEOPLE.room = await window.claude?.use?.("room"); } catch (e) { PEOPLE.room = null; }
  if (PEOPLE.room) {
    PEOPLE.room.presence({ name: PEOPLE.me || null, uid: PEOPLE.uid, view: VIEWNAME() }).catch(() => {});
    PEOPLE.room.onPeers(ch => { PEOPLE.peers = ch.peers; renderOnline(); }, () => { PEOPLE.room = null; renderOnline(); });
    setTimeout(showGreeting, 2500);
    window.addEventListener("hashchange", () => myPresence().catch(() => {}));
  }
  renderOnline(); renderPeopleHome(); showPreviewBanner();
  if (!PEOPLE.room) setTimeout(showGreeting, 1500);
}

/* Personal links: hub-url/?me=CODE recognises a member on any device (phone, laptop) without the picker.
   Only SHA-256 hashes of the codes are stored (data/people.js → ME_LINKS). */
async function applyPersonalLink() {
  let code = null; try { code = new URLSearchParams(location.search).get("me"); } catch (e) {}
  /* ?who=Name comes from an iPhone Home Screen app, whose storage is separate from Safari's (see push.js) */
  let who = null; try { who = new URLSearchParams(location.search).get("who"); } catch (e) {}
  if (who && !code) {
    const ok = [...TEAM, ...CHAPTER].some(m => m.name === who) || (typeof TEST_PEOPLE !== "undefined" && TEST_PEOPLE.includes(who));
    if (ok && !(window.claude && who === OWNER_NAME && !isOwner)) { PEOPLE.me = who; try { localStorage.setItem("hub-me", who); } catch (e) {} }
    try { const u = new URL(location.href); u.searchParams.delete("who"); history.replaceState(null, "", u.pathname + u.search + u.hash); } catch (e) {}
    return;
  }
  if (!code) return;
  try { const name = ME_LINKS[await sha256(code.trim())]; if (name && !(window.claude && name === OWNER_NAME && !isOwner)) { PEOPLE.me = name; localStorage.setItem("hub-me", name); } } catch (e) {}
  try { const u = new URL(location.href); u.searchParams.delete("me"); history.replaceState(null, "", u.pathname + u.search + u.hash); } catch (e) {}
}
