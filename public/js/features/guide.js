// AI & Mechatronics Hub — functions: guide
// Classic script: shares global scope with the other files; load order is set in index.html.

function renderGuideHome() {
  const el = $("guide-home"); if (!el) return;
  el.innerHTML = `<div class="gc-strip">${GUIDE.slice(0, 6).map(c => `<img src="${gImg(gThumb(c))}" alt="${esc(c.title)}" loading="lazy">`).join("")}</div>
    <span class="note">${G_ALL.length} chapters · ${GUIDE.reduce((a, c) => a + c.steps.length, 0)} steps${gSeen.length ? ` · ${gSeen.filter(x => G_ALL.some(c => c.id === x)).length} read` : ""}</span>`;
}
function renderGuideIndex() {
  $("gv-eb").textContent = "Hub Guide"; $("gv-h").textContent = "How the hub works";
  const read = gSeen.filter(x => G_ALL.some(c => c.id === x)).length;
  $("gv-body").innerHTML = `<div class="gd-hero"><div><h3>Everything in the hub, in the order you meet it</h3>
      <p>Each chapter is one part of the hub. Open it to go step by step through its screens: what you see, what you can do, and who is allowed to do it.</p>
      <p class="gd-ver">📸 Screens from version ${GUIDE_SHOTS.ver} · ${GUIDE_SHOTS.date}</p></div>
      <div style="display:grid;gap:10px;justify-items:end"><span class="gd-prog">${read} of ${G_ALL.length} read <i><b style="width:${read / G_ALL.length * 100}%"></b></i></span>
      <button class="btn" data-gch="${G_ALL.find(c => !gSeen.includes(c.id))?.id || "start"}">${read ? (read === G_ALL.length ? "Start again" : "Continue the tour ›") : "Start the tour ›"}</button></div></div>
    <div class="gd-grid">${G_ALL.map((c, i) => `<button class="gd-card" data-gch="${c.id}" aria-label="Chapter ${i + 1}: ${esc(c.title)}">
      ${c.id === "roles" ? `<span class="gd-thumb roles"><span class="no">${i + 1}</span><span>✓ ✕</span></span>` : `<span class="gd-thumb"><img src="${gImg(gThumb(c))}" alt="" loading="lazy"><span class="no">${i + 1}</span>${gSeen.includes(c.id) ? `<span class="seen">✓ Read</span>` : ""}</span>`}
      <span class="gd-cb"><b>${esc(c.title)}${G_NEW.includes(c.id) ? ` <em class="gnew">New</em>` : ""}</b><p>${esc(c.blurb)}</p><small>${c.steps.length ? c.steps.length + " steps" : GUIDE_ROLES.length + " actions"}</small></span></button>`).join("")}</div>`;
}
function stepVis(st) {
  if (st.img) return `<figure class="gd-shot" data-gzoom="${gImg(st.img)}" style="margin:0"><img src="${gImg(st.img)}" alt="Screenshot: ${esc(st.t)}">${st.ex ? `<span class="ex">Example data</span>` : ""}<span class="zoom">⤢ Enlarge</span></figure>`;
  if (st.routes) return `<div class="gd-vis">${st.routes.map(([r, l]) => `<div class="r"><code>${esc(r)}</code><span>${esc(l)}</span></div>`).join("")}</div>`;
  if (st.keys) return `<div class="gd-vis">${st.keys.map(([k, l]) => `<div class="r"><kbd>${esc(k)}</kbd><span>${esc(l)}</span></div>`).join("")}</div>`;
  return "";
}
function renderGuideChapter() {
  const ci = G_ALL.findIndex(c => c.id === gRoute.ch), c = G_ALL[ci];
  if (!c) { gRoute.ch = null; return renderGuideIndex(); }
  gMarkSeen(c.id);
  $("gv-eb").textContent = `Hub Guide · Chapter ${ci + 1} of ${G_ALL.length}`; $("gv-h").textContent = c.title;
  const nx = G_ALL[ci + 1];
  const nextCard = nx ? `<button class="gd-next" data-gch="${nx.id}">${nx.id !== "roles" ? `<img src="${gImg(gThumb(nx))}" alt="">` : ""}<span><small>Next chapter · ${ci + 2}</small><b>${esc(nx.title)}</b><span class="note">${esc(nx.blurb)}</span></span></button>`
    : `<button class="gd-next" data-gch="__index"><span><small>Done</small><b>Back to all chapters</b><span class="note">You have seen the whole hub.</span></span></button>`;
  const top = `<div class="gd-top"><button class="btn ghost sm" data-gch="__index">‹ All chapters</button>${c.go !== null && c.go !== undefined ? `<button class="btn sm" data-ggo="${esc(c.go)}">Open ${esc(c.id === "start" || c.id === "people" || c.id === "chapter" ? "the home screen" : c.title)} ›</button>` : ""}</div>
    <div class="gd-head"><span class="no">${ci + 1}</span><div><h3>${esc(c.title)}</h3><p>${esc(c.blurb)}</p></div></div>`;
  if (c.id === "roles") {
    $("gv-body").innerHTML = top + `<div class="gd-roles"><table><thead><tr><th>What</th><th class="c">Hüseyn</th><th class="c">The Chair</th><th class="c">Everyone else</th></tr></thead><tbody>
      ${GUIDE_ROLES.map(([w, a, b2, c2]) => `<tr><td>${esc(w)}</td>${[a, b2, c2].map(v => `<td class="c">${v ? "<b>✓</b>" : "<i>—</i>"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="note" style="margin:12px 26px 0">Writing anything (a name, a mentor, Chair feedback) needs an invitation that lets the person contribute, not just view.</p>
      <p class="note" style="margin:12px 26px 0">Hüseyn is recognised by his claude.ai account. The Chair can write feedback only after Hüseyn confirms her account in Manage names, and only if her invitation lets her contribute, not just view. Chapter leads and team members can read everything.</p>${nextCard}`;
    return;
  }
  const n = Math.min(Math.max(gRoute.n, 0), c.steps.length - 1), st = c.steps[n];
  $("gv-body").innerHTML = top + `
    <div class="gd-strip" role="tablist" aria-label="Steps">${c.steps.map((x, i) => `<button role="tab" aria-selected="${i === n}" class="${i === n ? "on" : ""}" data-gst="${i}"><span class="t">${x.img ? `<img src="${gImg(x.img)}" alt="" loading="lazy">` : (x.routes ? "#" : "⌨")}</span><span class="c"><i>${i + 1}</i>${esc(x.t)}</span></button>`).join("")}</div>
    <div class="gd-step">${stepVis(st)}
      <div class="gd-txt"><span class="k">Step ${n + 1} of ${c.steps.length}</span><h4>${esc(st.t)}</h4><p>${esc(st.d)}</p>
        ${st.modes ? `<div class="gd-modes">${st.modes.map(([a, b2]) => `<div><b>${esc(a)}</b><span>${esc(b2)}</span></div>`).join("")}</div>` : ""}
        ${st.can?.length ? `<span class="k">What you can do</span><ul class="gd-can">${st.can.map(x => `<li><span>${esc(x)}</span></li>`).join("")}</ul>` : ""}
        <span class="gwho ${st.who}">${st.who === "all" ? "●" : st.who === "owner" ? "🔒" : "★"} ${WHO[st.who]}</span>
      </div></div>
    <div class="gd-nav"><button class="btn ghost sm" data-gst="${n - 1}" ${n === 0 ? "disabled" : ""}>‹ Previous</button><span class="cnt">← → keys to move</span><button class="btn sm" data-gst="${n + 1}" ${n === c.steps.length - 1 ? "disabled" : ""}>Next step ›</button></div>
    <details class="gd-all"><summary><span>Everything in this chapter · ${c.steps.length} steps</span><span>▾</span></summary><div class="gd-list">
      ${c.steps.map((x, i) => `<button data-gst="${i}"><span class="n">${i + 1}</span><span><b>${esc(x.t)}</b>${(x.can || []).map(y => `<small>→ ${esc(y)}</small>`).join("")}</span><span class="gwho ${x.who}">${WHO[x.who]}</span></button>`).join("")}</div></details>
    ${nextCard}`;
  $("gv-body").querySelector(".gd-strip .on")?.scrollIntoView({ block: "nearest", inline: "center" });
}
function routeGuide() {
  const m = location.hash.match(/^#guide(?:\/([\w-]+))?(?:\/(\d+))?$/);
  if (!m) { if (!$("guide-view").hidden) { $("guide-view").hidden = true; $("gz").hidden = true; $("nav-guide").classList.remove("on"); $("nav-home").classList.add("on"); gFocus?.focus?.(); renderGuideHome(); } return; }
  const prevCh = gRoute.ch;
  gRoute = { ch: m[1] || null, n: m[2] ? +m[2] - 1 : 0 };
  if ($("guide-view").hidden) { gFocus = document.activeElement; $("guide-view").hidden = false; ["nav-home", "nav-team", "nav-proj", "nav-mentors", "nav-files", "nav-recs"].forEach(id => $(id)?.classList.remove("on")); $("nav-guide").classList.add("on"); }
  gRoute.ch ? renderGuideChapter() : renderGuideIndex();
  if (prevCh !== gRoute.ch) $("gv-body").scrollTop = 0;
}
