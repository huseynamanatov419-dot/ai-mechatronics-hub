// AI & Mechatronics Hub — functions: core
// Classic script: shares global scope with the other files; load order is set in index.html.

function openChap(id) {
  const c = chapOf(id); if (!c) return;
  const v = chapSeen(c), tps = chapTouch(c);
  $("chap-box").innerHTML = `<button class="x sm" data-chclose aria-label="Close">✕</button>
    <span class="ph"><img src="${c.photo}" alt=""></span><span class="rib" id="ch-name">${esc(c.name)}</span><span class="rl">${esc(c.role)} · IMechE ASOIU</span>
    <p class="about">${esc(c.about)}</p>
    ${tps.length ? `<div class="tps"><h4>With AI &amp; Mechatronics</h4>${tps.map(x => `<div class="tp-r"><span class="ic2">${x.i}</span><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span>${x.go ? `<a data-chgo="${x.go}">Open ›</a>` : ""}</div>`).join("")}</div>` : ""}
    <span class="seen">${v.on ? "● Online in the hub now" : v.txt ? "Last in the hub " + esc(v.txt.replace("here ", "")) : "Chapter Lead Team · separate from the AI & Mechatronics roster"}</span>`;
  $("chap-view").hidden = false;
  $("chap-box").querySelector("[data-chclose]").focus();
}
function renderMGrid() { const el = $("mnets"); if (!el) return; const r = mRoute && MROUNDS.find(x => x.id === mRoute);
  el.innerHTML = r ? netsHTML({ only: m => r.tags.some(t => m.tags.includes(t)), pre: r.id + "-", row: { round: r.id }, why: m => fitWhy(m, r.tags), sort: (a, b) => b.tags.filter(t => r.tags.includes(t)).length - a.tags.filter(t => r.tags.includes(t)).length || mSort(a, b) }) : netsHTML(); }
function openNotify(kind = "custom", key) {
  if (!(isOwner && db) || PREVIEW) return;
  NT.kind = kind; NT.key = key || (kind === "attendance" ? (ATT_DIRTY?.key || "bootcamp") : null);
  const d = noticeDraft(kind, NT.key);
  $("notify-form").innerHTML = `<button type="button" class="x sm" data-nclose aria-label="Close">✕</button>
    <div><div class="eyebrow">Notifications</div><h2 id="notify-h">Notify everyone</h2></div>
    <p class="note" style="margin:-6px 0 0">It pops up for everyone who has the hub open and waits under 🔔 for the others the next time they come in.</p>
    <div class="tchips">${Object.entries(NKIND).map(([k, [i, l]]) => `<button type="button" class="${k === kind ? "on" : ""}" data-nkind="${k}">${i} ${l}</button>`).join("")}</div>
    ${kind === "attendance" ? `<label class="fl">Project<select name="key">${["bootcamp", "agents"].map(k => `<option value="${k}" ${k === NT.key ? "selected" : ""}>${k === "agents" ? "AI Agents workshop" : "Bootcamp"}</option>`).join("")}</select></label>` : ""}
    <label class="fl">Title<input name="title" maxlength="90" required value="${esc(d.title)}" placeholder="e.g. Attendance for S3 is updated"></label>
    <label class="fl">Message<textarea name="body" class="fb-ta" maxlength="400" placeholder="A line or two for everyone">${esc(d.body)}</textarea></label>
    <label class="fl">Opens<select name="link">${LINKS.map(([v, l]) => `<option value="${v}" ${v === d.link ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
    
    <div class="madd-err" id="notify-err"></div>
    <div class="madd-act"><button type="button" class="btn ghost" data-ncopy>Copy for WhatsApp</button><button type="submit" class="btn">📣 Send to everyone</button></div>`;
  $("notify").hidden = false; $("notify-form").querySelector("input[name=title]").focus();
}
function autoGrow() { const ta = $("chat-in"); ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; }
function showActs(id, anchor) {
  const m = CHAT.msgs.find(x => x.id === id); if (!m) return;
  const a = $("chat-act"), mine = m.uid === PEOPLE.uid, my = CHAT.docs[PEOPLE.uid]?.react?.[id];
  CHAT.actFor = id;
  a.innerHTML = `<div class="ra">${REACTS.map(e => `<button data-creact="${esc(id)}|${e}" class="${my === e ? "on" : ""}">${e}</button>`).join("")}</div>
    <button data-creply="${esc(id)}">↩ Reply</button><button data-ccopy="${esc(id)}">⧉ Copy text</button>${mine || (isOwner && db && !m.sys) ? `<button data-cdel="${esc(id)}" class="danger">🗑 Delete for everyone${mine ? "" : " (moderate)"}</button>` : ""}`;
  a.hidden = false;
  const r = anchor.getBoundingClientRect(), pr = $("chat").getBoundingClientRect();
  a.style.top = Math.min(Math.max(r.top - pr.top - 10, 60), pr.height - a.offsetHeight - 80) + "px";
  a.style.left = mine ? "auto" : Math.min(r.left - pr.left, pr.width - a.offsetWidth - 10) + "px"; a.style.right = mine ? "12px" : "auto";
}
function saveDMeta() { if (isOwner && db) db.doc("files/meta").set({ stage: { ...D_META.stage }, uploads: D_META.uploads, at: Date.now() }).catch(() => {}); }
function openMpop(el) {
  const d = mpopData(el.dataset.mpop); if (!d) return;
  MPOP.innerHTML = mpopHTML(d); MPOP.hidden = false;
  const r = el.getBoundingClientRect(), w = Math.min(340, innerWidth - 24);
  MPOP.style.width = w + "px";
  const h = MPOP.offsetHeight;
  let x = Math.min(Math.max(12, r.left), innerWidth - w - 12), y = r.bottom + 8;
  if (y + h > innerHeight - 12) y = Math.max(12, r.top - h - 8);
  MPOP.style.left = x + "px"; MPOP.style.top = y + "px";
  MPOP.querySelector("[data-mpclose]").focus();
}
function saveAtt(key) {
  if (!canEditAtt()) return;
  ATT_UI.saving = "Saving…"; const ss = $("savestate"); if (ss) ss.textContent = ATT_UI.saving;
  clearTimeout(attT);
  attT = setTimeout(() => {
    db.doc("attendance/" + key).set({ ...ATT[key], at: Date.now() })
      .then(() => { ATT_UI.saving = "Saved"; const s = $("savestate"); if (s) s.textContent = "Saved · " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); })
      .catch(() => { ATT_UI.saving = "Could not save"; const s = $("savestate"); if (s) s.textContent = "Could not save"; });
  }, 500);
}
function subscribeAtt() {
  ["bootcamp", "agents"].forEach(key => db.doc("attendance/" + key).onSnapshot(snap => {
    const v = snap.data();
    if (v && Array.isArray(v.people)) ATT[key] = { sessions: v.sessions || ATT_BASE[key].sessions, rule: v.rule || ATT_BASE[key].rule, flags: v.flags || ATT_BASE[key].flags, people: v.people };
    const typing = document.activeElement?.matches?.("#pv-body input, #pv-body textarea, #pdrawer input, #pdrawer textarea");
    if (curView === key + "/attendance" && !typing) { renderAttendance(key); if (ATT_UI.person) $("pdrawer-body").innerHTML = personHTML(key, ATT_UI.person); }
  }, () => {}));
}
