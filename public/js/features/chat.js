// AI & Mechatronics Hub — functions: chat
// Classic script: shares global scope with the other files; load order is set in index.html.

function richText(t) {
  let h = esc(t);
  h = h.replace(/(https?:\/\/[^\s<]+)/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
  h = h.replace(/(#(?:projects|mentors|files|recs|guide|team)[\w/-]*)/g, u => `<a data-chgo="${u}">${u}</a>`);
  const names = [...TEAM, ...CHAPTER].map(m => first(m.name)).concat(["Guest", "everyone"]);
  h = h.replace(/@([A-Za-zÀ-ÿƏəÜüÖöĞğŞşÇçİı]+)/g, (m, n) => names.some(x => x.toLowerCase() === n.toLowerCase()) ? `<span class="men ${n.toLowerCase() === first(myName()).toLowerCase() || n.toLowerCase() === "everyone" ? "me" : ""}">@${esc(n)}</span>` : m);
  return h;
}
/* ---------- my role and what it allows ---------- */
function myRole() {
  const n = myName();
  if (isOwner) return { key: "owner", title: "Hub owner", sub: "Team Coordinator · AI & Mechatronics", level: "Owner" };
  if (!n) return { key: "anon", title: "Visitor", sub: "No name picked yet", level: "Viewer" };
  if (n === GUEST) return { key: "guest", title: "Guest", sub: "Testing account", level: "Guest" };
  if (typeof TEST_PEOPLE !== "undefined" && TEST_PEOPLE.includes(n)) return { key: "guest", title: "Test account", sub: "For checking notifications", level: "Tester" };
  const c = chapOf(n); if (c) return { key: isChair() ? "chair" : "chapter", title: c.role, sub: "Chapter Lead Team · IMechE ASOIU", level: isChair() ? "Chair" : "Chapter lead" };
  const t = TEAM.find(x => x.name === n); if (t) return { key: "team", title: t.role, sub: "AI & Mechatronics team", level: "Team member" };
  return { key: "anon", title: "Visitor", sub: "", level: "Viewer" };
}
function canWrite() { try { const v = PEOPLE.user?.can?.("data.write"); return v === undefined ? null : v; } catch (e) { return null; } }
function badges() {
  const r = myRole(), uid = PEOPLE.uid;
  const mine = MENTORS.filter(m => m.added && (m.src === uid || (isOwner && m.src === "owner"))).length;
  const sent = (CHAT.docs[uid]?.msgs || []).filter(m => !m.del).length;
  const fb = r.key === "chair" ? Object.values(CHAIR_FB).reduce((a, l) => a + l.length, 0) : 0;
  const read = gSeen.filter(x => G_ALL.some(c => c.id === x)).length;
  return [
    ["🧭", "Explorer", "Read every guide chapter", read, G_ALL.length],
    ["🤝", "Scout", "Add 3 mentors", mine, 3],
    ["💬", "Voice", "Send 10 messages", sent, 10],
    ...(r.key === "chair" ? [["⭐", "Chair's eye", "Give feedback on 5 mentors", fb, 5]] : []),
    ...(r.key === "owner" ? [["🛠", "Builder", "Runs the hub", 1, 1]] : []),
  ];
}
/* ---------- header: bell + my profile chip ---------- */
function renderMeChip() {
  const el = $("me-chip"); if (!el) return;
  const n = myName(), r = myRole();
  el.hidden = false;
  el.innerHTML = n ? `${pAv(n)}<span class="mc-t"><b>${esc(first(n))}</b><small>${esc(r.level)}</small></span>` : `<span class="pav anon">?</span><span class="mc-t"><b>Who are you?</b><small>Pick your name</small></span>`;
  el.title = n ? `${n} · your profile` : "Pick your name";
}
function forMe(n) { return !n.to || n.to.includes(myName()); }
function addHubNotices() { (typeof HUB_NOTICES === "undefined" ? [] : HUB_NOTICES).forEach(n => { if (!NOTICES.some(x => x.id === n.id)) NOTICES.push({ chat: false, body: "", link: "", ...n }); }); }
function unreadNotices() { const r = +lsGet("hub-nread", 0); return NOTICES.filter(n => forMe(n) && n.at > r).length; }
function renderBell() {
  const b = $("bell"); if (!b) return;
  b.hidden = !db; const u = unreadNotices();
  b.querySelector(".bdg").textContent = u > 9 ? "9+" : u; b.querySelector(".bdg").hidden = !u;
  b.classList.toggle("ring", !!u);
  document.title = (u ? `(${u}) ` : "") + document.title.replace(/^\(\d+\+?\) /, "");
  if (!$("bell-pop").hidden) $("bell-pop").innerHTML = bellHTML();
}
function bellHTML() {
  const r = +lsGet("hub-nread", 0);
  const list = NOTICES.filter(forMe).sort((a, b) => b.at - a.at).slice(0, 30);
  return `<div class="op-h"><b>Notifications</b><span class="note">${list.length ? list.length + " total" : ""}</span></div>
    <button class="btn ghost sm" data-popen style="justify-self:stretch;justify-content:center">📲 Get notifications on this device</button>
    ${isOwner && db && !PREVIEW ? `<button class="btn sm" data-ncompose style="justify-self:stretch;justify-content:center">📣 Notify everyone</button>` : ""}
    ${list.length ? `<div class="nlist">${list.map(n => `<div class="nrow ${n.at > r ? "new" : ""}"><span class="ni">${(NKIND[n.kind] || NKIND.custom)[0]}</span><span><b>${esc(n.title)}</b>${n.body ? `<small>${esc(n.body)}</small>` : ""}<i>${esc(ago(n.at))}</i></span>${n.link ? `<a class="lnk" data-chgo="${esc(n.link)}">Open ›</a>` : "<span></span>"}${isOwner && db && !PREVIEW ? `<button class="ib" data-ndel="${esc(n.id)}" title="Delete for everyone" aria-label="Delete notification">✕</button>` : ""}</div>`).join("")}</div>`
      : `<p class="note" style="margin:0">Nothing yet. When Hüseyn updates attendance or posts news, it appears here${db ? " and pops up for everyone in the hub" : ""}.</p>`}`;
}
/* ---------- my profile panel ---------- */
function openMe() {
  if (!myName() && !isOwner) { openPicker(); return; }
  $("me-view").hidden = false; renderMe(); $("me-view").querySelector("[data-meclose]")?.focus();
}
function renderMe() {
  const n = myName(), r = myRole(), t = TEAM.find(x => x.name === n), c = chapOf(n || ""), w = canWrite();
  const cl = PEOPLE.claims.find(x => x.uid === PEOPLE.uid);
  const visits = +lsGet("hub-visits", 1), prev = PEOPLE.prevVisit;
  const ph = (t || c)?.photo;
  const can = ACCESS.filter(a => a[2].includes(r.key)), cant = ACCESS.filter(a => !a[2].includes(r.key));
  $("me-box").innerHTML = `<button class="x sm" data-meclose aria-label="Close">✕</button>
    <div class="me-hero me-${r.key}">
      <span class="me-av">${ph ? `<img src="${ph}" alt="">` : `<i>${esc((n || "?").split(" ").map(w => w[0]).join("").slice(0, 2))}</i>`}</span>
      <h3>${esc(n || "Visitor")}</h3><p>${esc(r.title)}${r.sub ? ` · ${esc(r.sub)}` : ""}</p>
      <span class="me-level">${r.key === "owner" ? "🔑" : r.key === "chair" ? "⭐" : r.key === "chapter" ? "🎗" : r.key === "guest" ? "🧪" : "👤"} ${esc(r.level)}</span>
    </div>
    <div class="me-stats">
      <div><b>${visits}</b><span>visit${visits === 1 ? "" : "s"} on this device</span></div>
      <div><b>${prev ? esc(ago(prev)) : "Today"}</b><span>${prev ? "previous visit" : "first visit"}</span></div>
      <div><b>${cl?.at ? esc(fmtDate(new Date(cl.at).toISOString().slice(0, 10), { day: "numeric", month: "short" })) : isOwner ? "Day one" : "—"}</b><span>member of the hub since</span></div>
    </div>
    <section class="me-sec"><details class="acc-t"><summary><span><b>Your access</b><small>${can.length} things you can do${cant.length ? ` · ${cant.length} only others can` : ""}</small></span><span class="me-wdot ${w === false ? "no" : w ? "ok" : ""}" title="${w === false ? "View-only invitation" : w ? "Can save to the hub" : "Saving: not known yet"}"></span><i>▾</i></summary>
      <div class="acc"><div class="can">${can.map(a => `<span>✓ ${esc(a[1])}</span>`).join("")}</div>
      ${cant.length ? `<details class="cant"><summary>Things only others can do · ${cant.length}</summary>${cant.map(a => `<span>✕ ${esc(a[1])} <em>${a[2].includes("chair") && a[2].length === 1 ? "the Chair" : "Hüseyn"}</em></span>`).join("")}</details>` : ""}</div>
      <p class="me-w ${w === false ? "no" : w ? "ok" : ""}">${w === false ? "Your invitation is view-only, so nothing you write is saved yet. Ask Hüseyn to let you contribute." : w ? "Your invitation lets you save to the hub." : "Saving works if your invitation lets you contribute; the hub will tell you if it doesn't."}</p>
    </details></section>
    <section class="me-sec"><h4>Badges</h4><div class="bdgs">${badges().map(([i, l, d, v, max]) => `<div class="bd ${v >= max ? "done" : ""}"><span class="bi">${i}</span><span><b>${esc(l)}</b><small>${esc(d)}</small><i><b style="width:${Math.min(100, v / max * 100)}%"></b></i></span><em>${Math.min(v, max)}/${max}</em></div>`).join("")}</div></section>
    <section class="me-sec"><h4>Shortcuts</h4><div class="me-acts">
      ${t ? `<button class="btn ghost sm" data-meact="team">My team profile</button>` : ""}${c ? `<button class="btn ghost sm" data-meact="chap">My chapter card</button>` : ""}
      <button class="btn ghost sm" data-meact="guide">📖 Hub Guide</button>
      <button class="btn ghost sm" data-meact="theme">${document.documentElement.dataset.theme === "dark" ? "☀ Light" : "☾ Dark"} theme</button>
      <button class="btn ghost sm" data-meact="toasts">${lsGet("hub-toasts", "1") === "1" ? "🔔 Pop-ups on" : "🔕 Pop-ups off"}</button>
    </div>${!isOwner ? `<p class="note" style="margin:10px 0 0">Wrong name? Only Hüseyn can change a pick, from Manage names.</p>` : ""}</section>`;
}
function noticeDraft(kind, key) {
  const P = key ? ATT[key] : null, held = key ? heldCount(key) : 0, s = P && held ? P.sessions[held - 1] : null;
  const proj = key === "agents" ? "AI Agents workshop" : "Bootcamp";
  return {
    attendance: { title: `Attendance updated${s ? ` · ${proj} ${s.label || "S" + held}` : ""}`, body: `The attendance for ${s ? `${s.label || "session " + held} (${fmtDate(s.date, { day: "numeric", month: "short" })})` : "the latest session"} is in the hub. Check your record and certificate status.`, link: `#projects/${key || "bootcamp"}/attendance` },
    photos: { title: "New photos in the hub", body: "Photos from the latest session are up. Have a look.", link: "#projects/bootcamp" },
    session: { title: "Session update", body: "", link: "#projects/agents" },
    mentor: { title: "Mentor news", body: "", link: "#mentors" },
    reminder: { title: "Reminder", body: "", link: "" },
    custom: { title: "", body: "", link: "" },
  }[kind];
}
function toast(n) {
  if (lsGet("hub-toasts", "1") !== "1") return;
  const w = $("ntoasts"), d = document.createElement("div"); d.className = "ntoast";
  d.innerHTML = `<span class="ni">${(NKIND[n.kind] || NKIND.custom)[0]}</span><span><b>${esc(n.title)}</b>${n.body ? `<small>${esc(n.body)}</small>` : ""}</span>${n.link ? `<a class="lnk" data-chgo="${esc(n.link)}">Open ›</a>` : ""}<button class="x sm" aria-label="Dismiss">✕</button>`;
  d.querySelector(".x").onclick = () => d.remove();
  w.prepend(d); setTimeout(() => d.classList.add("out"), 9000); setTimeout(() => d.remove(), 9600);
}
/* ---------- team chat ---------- */
function rebuildChat() {
  const all = [];
  Object.entries(CHAT.docs).forEach(([uid, d]) => (d.msgs || []).forEach(m => { if (m && m.id && m.at) all.push({ ...m, uid }); }));
  NOTICES.filter(n => n.chat).forEach(n => all.push({ id: "n:" + n.id, sys: n, at: n.at, uid: "_sys" }));
  all.sort((a, b) => a.at - b.at);
  CHAT.msgs = all;
}
function unreadChat() { const r = myRead(); return CHAT.msgs.filter(m => m.at > r && m.uid !== PEOPLE.uid && !m.del); }
function reactionsOf(id) { const out = {}; Object.entries(CHAT.docs).forEach(([uid, d]) => { const e = d.react?.[id]; if (e) (out[e] = out[e] || []).push(uid); }); return out; }
function onlineNames() { return onlineList().filter(x => !x.isMe && x.name).map(x => x.name); }
function typingNames() { const now = Date.now(); return PEOPLE.peers.filter(p => !p.isMe && p.presence?.typing && now - p.presence.typing < 6000).map(p => first(nameOfUid(p.by) || p.presence?.name)).filter(Boolean); }
function renderFab() {
  const f = $("chat-fab"); if (!f) return;
  f.hidden = true;   /* team chat removed on 22 Nov */
  const un = unreadChat(), mention = un.some(m => new RegExp("@(" + first(myName() || "~") + "|everyone)\\b", "i").test(m.t || ""));
  const on = onlineNames();
  f.querySelector(".bdg").textContent = un.length > 99 ? "99+" : un.length; f.querySelector(".bdg").hidden = !un.length;
  f.classList.toggle("mention", mention);
  f.querySelector(".fab-on").innerHTML = on.length ? `${on.slice(0, 3).map(n => pAv(n)).join("")}<em>${on.length >= 2 ? on.length + " online · say hi" : first(on[0]) + " is online"}</em>` : "";
  f.classList.toggle("lively", on.length >= 2);
}
function chatHead() {
  const on = onlineNames(), ty = typingNames();
  return ty.length ? `<span class="typing">${esc(ty.join(", "))} ${ty.length > 1 ? "are" : "is"} typing<i></i><i></i><i></i></span>`
    : on.length ? `<span><b class="dotg"></b>${esc(on.map(first).join(", "))} online</span>` : `<span>${Object.keys(CHAT.docs).length ? Object.keys(CHAT.docs).length + " people have written here" : "Say hi to the team"}</span>`;
}
function renderChat(keepScroll) {
  if ($("chat").hidden) return;
  const box = $("chat-list"), atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
  $("chat-sub").innerHTML = chatHead();
  const me = PEOPLE.uid;
  let html = "", lastDay = "", lastUid = "", firstNew = true;
  const othersRead = Object.entries(CHAT.docs).filter(([u]) => u !== me).map(([u, d]) => [u, d.read || 0]);
  const myLast = [...CHAT.msgs].reverse().find(m => m.uid === me && !m.del);
  CHAT.msgs.forEach((m, i) => {
    const dk = dayKey(m.at); if (dk !== lastDay) { html += `<div class="cday"><span>${esc(dayLabel(m.at))}</span></div>`; lastDay = dk; lastUid = ""; }
    if (firstNew && CHAT.openRead && m.at > CHAT.openRead && m.uid !== me) { if (i) html += `<div class="cnew"><span>New messages</span></div>`; firstNew = false; }
    if (m.sys) { const n = m.sys; html += `<div class="csys"><span>${(NKIND[n.kind] || NKIND.custom)[0]} <b>${esc(n.title)}</b>${n.body ? ` · ${esc(n.body)}` : ""}${n.link ? ` <a data-chgo="${esc(n.link)}">Open ›</a>` : ""}</span></div>`; lastUid = ""; return; }
    const mine = m.uid === me, nm = nameOfUid(m.uid) || CHAT.docs[m.uid]?.name || "Someone", next = CHAT.msgs[i + 1];
    const tail = !next || next.uid !== m.uid || dayKey(next.at) !== dk || next.sys;
    const head = lastUid !== m.uid; lastUid = m.uid;
    const re = m.re && CHAT.msgs.find(x => x.id === m.re && !x.sys);
    const rx = reactionsOf(m.id);
    const ment = !mine && new RegExp("@(" + first(myName() || "~") + "|everyone)\\b", "i").test(m.t || "");
    html += `<div class="cm ${mine ? "mine" : ""} ${head ? "head" : ""} ${tail ? "tail" : ""}" data-cm="${esc(m.id)}">
      ${!mine ? `<span class="cav">${tail ? pAv(nm) : ""}</span>` : ""}
      <div class="cb ${ment ? "ment" : ""} ${m.del ? "del" : ""}" style="--pc:${colOf(nm)}">
        ${!mine && head ? `<b class="cn">${esc(nm)}</b>` : ""}
        ${re ? `<button class="cre" data-cjump="${esc(re.id)}"><b>${esc(first(nameOfUid(re.uid) || CHAT.docs[re.uid]?.name))}</b><span>${esc(re.del ? "Deleted message" : (re.t || "").slice(0, 90))}</span></button>` : ""}
        <span class="ct">${m.del ? "🚫 Message deleted" : richText(m.t || "")}</span>
        <span class="cmeta">${tShort(m.at)}${mine && !m.del ? ` <i class="tick ${othersRead.length && othersRead.every(([, t]) => t >= m.at) ? "all" : othersRead.some(([, t]) => t >= m.at) ? "some" : ""}">✓✓</i>` : ""}</span>
        ${Object.keys(rx).length ? `<span class="crx">${Object.entries(rx).map(([e, us]) => `<button data-creact="${esc(m.id)}|${e}" class="${us.includes(me) ? "on" : ""}" title="${esc(us.map(u => first(nameOfUid(u) || CHAT.docs[u]?.name)).join(", "))}">${e}${us.length > 1 ? " " + us.length : ""}</button>`).join("")}</span>` : ""}
      </div>
      ${!m.del ? `<button class="cdots" data-cact="${esc(m.id)}" aria-label="Message actions">⋯</button>` : ""}
    </div>`;
    if (mine && m === myLast) { const seen = othersRead.filter(([, t]) => t >= m.at).map(([u]) => nameOfUid(u) || CHAT.docs[u]?.name).filter(Boolean); if (seen.length) html += `<div class="cseen">Seen by ${seen.slice(0, 4).map(n => pAv(n)).join("")}${seen.length > 4 ? ` +${seen.length - 4}` : ""}</div>`; }
  });
  box.innerHTML = html || `<div class="cempty"><span>💬</span><b>The team chat starts here</b><p>For the AI &amp; Mechatronics team and the Chapter Lead Team: Madina, Aytaj and Rail too. Messages stay in the hub, so people who come in later can read back. Tag someone with @, or everyone with @everyone.</p></div>`;
  if (!keepScroll || atBottom) box.scrollTop = box.scrollHeight;
  $("chat-jump").hidden = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  renderComposer();
}
function renderComposer() {
  const c = $("chat-comp"), named = !!myName(), canSend = db && named && !PREVIEW;
  c.classList.toggle("off", !canSend);
  $("chat-off").hidden = canSend;
  $("chat-off").innerHTML = PREVIEW ? "Visitor preview is read-only." : !named ? `<button class="btn sm" data-pick-open>Pick your name to chat</button>` : "";
  const rp = CHAT.reply && CHAT.msgs.find(x => x.id === CHAT.reply);
  $("chat-reply").hidden = !rp;
  if (rp) $("chat-reply").innerHTML = `<span><b>Replying to ${esc(first(nameOfUid(rp.uid) || CHAT.docs[rp.uid]?.name))}</b><small>${esc((rp.t || "").slice(0, 120))}</small></span><button class="x sm" data-cnoreply aria-label="Cancel reply">✕</button>`;
  $("chat-err").textContent = CHAT.err; $("chat-err").hidden = !CHAT.err;
}
function markChatRead() {
  if ($("chat").hidden || document.hidden) return;
  const last = CHAT.msgs[CHAT.msgs.length - 1]; if (!last) return;
  const now = Math.max(last.at, Date.now()); lsSet("hub-chatread", now);
  const mine = CHAT.docs[PEOPLE.uid];
  if (db && PEOPLE.uid && myName() && !PREVIEW && (!mine || (mine.read || 0) < last.at) && Date.now() - (CHAT.lastReadWrite || 0) > 3000) {
    CHAT.lastReadWrite = Date.now(); writeMyChat({ read: now }).catch(() => {});
  }
  renderFab();
}
async function writeMyChat(patch) {
  const uid = PEOPLE.uid, cur = CHAT.docs[uid];
  const doc = { name: myName(), msgs: cur?.msgs || [], react: cur?.react || {}, read: cur?.read || 0, ...patch, at: Date.now() };
  doc.msgs = doc.msgs.slice(-300);
  await db.doc("chat/" + uid).set(JSON.parse(JSON.stringify(doc)));
  CHAT.docs[uid] = doc; rebuildChat();
}
async function sendChat() {
  const ta = $("chat-in"), t = ta.value.trim(); if (!t || !db || !myName() || PREVIEW) return;
  if (t.length > 1000) { CHAT.err = "Keep it under 1000 characters."; return renderComposer(); }
  const m = { id: (PEOPLE.uid || "x").slice(-5) + Date.now().toString(36), t, at: Date.now(), ...(CHAT.reply ? { re: CHAT.reply } : {}) };
  const msgs = [...(CHAT.docs[PEOPLE.uid]?.msgs || []), m];
  ta.value = ""; autoGrow(); CHAT.err = ""; const rp = CHAT.reply; CHAT.reply = null;
  try { await writeMyChat({ msgs, read: m.at }); myPresence({ typing: 0 }).catch(() => {}); renderChat(); }
  catch (e) { ta.value = t; CHAT.reply = rp; CHAT.err = "Couldn't send. Your invitation may be view-only. Ask Hüseyn for contributor access."; renderComposer(); }
}
function openChat() { return;   /* team chat removed */
  if (!db) return; CHAT.openRead = myRead(); $("chat").hidden = false; CHAT.open = true; renderChat(); renderChatFaces(); setTimeout(() => { $("chat-list").scrollTop = $("chat-list").scrollHeight; markChatRead(); if (!matchMedia("(max-width: 720px)").matches) $("chat-in").focus(); }, 60); renderFab(); }
function closeChat() { $("chat").hidden = true; CHAT.open = false; CHAT.actFor = null; $("chat-act").hidden = true; $("chat-mention").hidden = true; renderFab(); }
function mentionList(q) {
  const names = [...TEAM, ...CHAPTER].map(m => m.name).filter(n => n !== myName());
  const l = [["everyone", "Everyone in the chat"], ...names.map(n => [first(n), n])].filter(([k, n]) => !q || k.toLowerCase().startsWith(q.toLowerCase()) || n.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  const box = $("chat-mention"); if (!l.length) { box.hidden = true; return; }
  box.innerHTML = l.map(([k, n], i) => `<button data-cment="${esc(k)}" class="${i === 0 ? "on" : ""}">${k === "everyone" ? `<span class="pav anon">@</span>` : pAv(n)}<span><b>@${esc(k)}</b><small>${esc(n)}</small></span></button>`).join("");
  box.hidden = false;
}
/* everyone who belongs in the team chat: the AI & Mechatronics team and the Chapter Lead Team */
function chatMembers() {
  const on = onlineList().map(x => x.name).filter(Boolean);
  const row = m => { const c = PEOPLE.claims.filter(x => x.name === m.name).sort((a, b) => (b.seen || 0) - (a.seen || 0))[0], o = on.includes(m.name) || (m.name === myName());
    const wrote = Object.entries(CHAT.docs).some(([u, d]) => (nameOfUid(u) || d.name) === m.name && (d.msgs || []).length);
    return `<div class="cmem ${o ? "on" : ""}">${pAv(m.name)}<span><b>${esc(m.name)}${m.name === myName() ? " <em class='note'>you</em>" : ""}</b><small class="${o ? "on" : ""}">${esc(m.role)} · ${o ? "online" : c ? "last here " + esc(ago(c.seen || c.at)) : "hasn't opened the hub yet"}${wrote ? " · 💬" : ""}</small></span>${m.name !== myName() ? `<button class="ib" data-cmtag="${esc(first(m.name))}" title="Tag ${esc(first(m.name))}">@</button>` : "<span></span>"}</div>`; };
  return `<h5>AI &amp; Mechatronics · ${TEAM.length}</h5>${TEAM.map(row).join("")}<h5 class="ch">Chapter Lead Team · ${CHAPTER.length}</h5>${CHAPTER.map(row).join("")}
    <p class="note">Everyone here can read and write once they open the hub, pick their name and have an invitation that lets them contribute.</p>`;
}
function renderChatFaces() {
  const el = $("chat-faces"); if (!el) return;
  const on = onlineList().map(x => x.name).filter(Boolean), all = [...TEAM, ...CHAPTER];
  el.innerHTML = [...all].sort((a, b) => on.includes(b.name) - on.includes(a.name)).map(m => pAv(m.name, on.includes(m.name) ? "on" : "")).join("") + `<em>${all.length}</em>`;
  if (!$("chat-members").hidden) $("chat-members").innerHTML = chatMembers();
}
/* ---------- wiring ---------- */
function subscribeV26() {
  addHubNotices(); renderBell(); renderFab(); renderMeChip();
  let firstSnap = true;
  try { db.collection("notices").onSnapshot(qs => {
    const before = new Set(NOTICES.map(n => n.id));
    NOTICES.length = 0; qs.docs.forEach(d => { const v = d.data(); if (v?.title && v.at) NOTICES.push({ id: d.id, kind: NKIND[v.kind] ? v.kind : "custom", title: String(v.title).slice(0, 90), body: String(v.body || "").slice(0, 400), link: /^#[\w/-]*$/.test(v.link || "") ? v.link : "", chat: !!v.chat, at: +v.at }); });
    addHubNotices();
    if (!firstSnap) NOTICES.filter(n => !before.has(n.id) && n.at > LOAD_AT - 60000).forEach(toast);
    firstSnap = false; rebuildChat(); renderBell(); renderFab(); renderChat(true);
  }, () => {}); } catch (e) {}
  if (false) try { db.collection("chat").onSnapshot(qs => {   /* team chat removed */
    const prev = CHAT.msgs.length;
    CHAT.docs = {}; qs.docs.forEach(d => { const v = d.data(); if (v && Array.isArray(v.msgs)) CHAT.docs[d.id] = { name: String(v.name || "").slice(0, 60), msgs: v.msgs.filter(m => m && typeof m.t === "string").slice(-300), react: v.react && typeof v.react === "object" ? v.react : {}, read: +v.read || 0 }; });
    rebuildChat(); renderFab(); renderChat(true); if (CHAT.msgs.length !== prev) markChatRead();
  }, () => {}); } catch (e) {}
}
 /* chapter cards need SESSIONS, MENTORS, PROPOSALS and PEOPLE, all defined above */
function onlineList() {
  const seen = new Map();
  PEOPLE.peers.filter(p => p.kind === "viewer").forEach(p => { const k = p.by || p.peer; const prev = seen.get(k); if (!prev || p.isMe) seen.set(k, p); });
  return [...seen.values()].map(p => { const cl = PEOPLE.claims.find(c => c.uid === p.by), pn = p.presence?.name;
    const other = pn && PEOPLE.claims.some(c => c.name === pn && c.uid !== p.by);
    const name = p.isMe ? PEOPLE.me : cl ? cl.name : other ? null : trustName(p.by, pn);
    return { name: name || null, view: p.presence?.view || "", isMe: p.isMe, guest: p.guest, by: p.by }; });
}
function renderOnline() {
  const list = onlineList(), el = $("online");
  if (!el) return;
  if (!PEOPLE.room) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<span class="on-dot"></span><span class="on-n">${list.length || 1} online</span><span class="on-avs">${list.slice(0, 5).map(x => pAv(x.name || "Guest", x.isMe ? "me" : "")).join("")}</span>`;
  el.title = list.map(x => `${x.name || "Someone"}${x.isMe ? " (you)" : ""}${x.view ? " · " + x.view : ""}`).join("\n");
  const pop = $("online-pop");
  if (pop && !pop.hidden) pop.innerHTML = onlinePopHTML(list);
  renderPeopleHome(); renderChapter();
  if (typeof renderFab === "function") { renderFab(); renderMeChip(); if (!$("chat").hidden) { $("chat-sub").innerHTML = chatHead(); renderChatFaces(); } }
}
function onlinePopHTML(list) {
  return `<div class="op-h"><b>In the hub now</b><span class="note">${list.length} ${list.length === 1 ? "person" : "people"}</span></div>
    ${list.map(x => `<div class="op-r">${pAv(x.name || "Guest")}<span><b>${esc(x.name || "Someone")}${x.isMe ? " <em>you</em>" : ""}${x.guest ? " <em>guest</em>" : ""}</b><small>${x.view ? "Looking at " + esc(x.view) : ""}</small></span><i class="live"></i></div>`).join("")}
    <div class="op-h op-sub"><b>Team</b><span class="note">last visit</span></div>
    ${rosterHTML()}
    ${!PEOPLE.me && !isOwner ? `<button class="btn sm" data-pick-open>Tell the hub who you are</button>` : ""}
    ${isOwner && db ? manageHTML() : ""}
    ${isOwner ? `<button class="btn ghost sm" data-pvstart title="See the hub the way others see it, read-only, with the name picker">👁 Preview as a visitor</button>` : ""}`;
}
