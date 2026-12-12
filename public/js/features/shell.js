// AI & Mechatronics Hub — functions: shell
// Classic script: shares global scope with the other files; load order is set in index.html.

function jumpTo(id) {
  const m = byId(id); if (!m) return;
  mUi2.open[m.scouts[0]] = true; mUi2.flash = id; mUi2.hub = m.scouts[0];
  renderMentorIndex();
  const el = document.getElementById("mr-" + id); el?.scrollIntoView({ behavior: "smooth", block: "center" });
  setTimeout(() => { mUi2.flash = null; el?.classList.remove("flash"); }, 2200);
}
function showRailTip(b) { const t = b?.querySelector(".tip")?.textContent; if (!t || isPhone()) return; const r = b.getBoundingClientRect(); railTip.textContent = t; railTip.style.left = (r.right + 10) + "px"; railTip.style.top = (r.top + r.height / 2) + "px"; railTip.hidden = false; }
function railPlace() {
  if (isPhone() && RAIL.parentElement !== document.body) document.body.appendChild(RAIL);
  else if (!isPhone() && RAIL.parentElement !== RAIL_HOME) RAIL_HOME.prepend(RAIL);
}
function railFit() {
  railPlace();
  RAIL.classList.remove("scrolls"); RAIL.style.maskImage = RAIL.style.webkitMaskImage = "";
  const need = isPhone() ? RAIL.scrollWidth > RAIL.clientWidth + 2 : RAIL.scrollHeight > innerHeight - 36;
  RAIL.classList.toggle("scrolls", need); railFade(); if (typeof meltLayout === "function") requestAnimationFrame(meltLayout);
}
function railFade() {
  if (!RAIL.classList.contains("scrolls")) { RAIL.style.maskImage = RAIL.style.webkitMaskImage = ""; return; }
  const h = isPhone(), pos = h ? RAIL.scrollLeft : RAIL.scrollTop, max = h ? RAIL.scrollWidth - RAIL.clientWidth : RAIL.scrollHeight - RAIL.clientHeight;
  const a = pos > 2 ? "28px" : "0px", z = pos < max - 2 ? "28px" : "0px";
  const m = `linear-gradient(${h ? "to right" : "to bottom"}, transparent 0, #000 ${a}, #000 calc(100% - ${z}), transparent 100%)`;
  RAIL.style.maskImage = RAIL.style.webkitMaskImage = m;
}
function railShowActive() {
  const on = RAIL.querySelector("button.on"); if (!on || !RAIL.classList.contains("scrolls")) return;
  if (isPhone()) { const l = on.offsetLeft - RAIL.clientWidth / 2 + on.offsetWidth / 2; RAIL.scrollTo({ left: l, behavior: "smooth" }); }
  else { const t = on.offsetTop - RAIL.clientHeight / 2 + on.offsetHeight / 2; RAIL.scrollTo({ top: t, behavior: "smooth" }); }
}
function meltBuild() {
  const btns = [...RAIL.querySelectorAll("button[data-c]")]; MELT.btns = btns;
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg"); svg.classList.add("melt-svg"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<defs><filter id="melt-goo" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter>
    <filter id="melt-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter></defs>
    <g filter="url(#melt-goo)"><rect class="bar"/>${btns.map(b => `<circle class="bump" data-for="${b.id}"/>`).join("")}</g>
    <g>${btns.map(b => `<circle class="drop glow" data-for="${b.id}" fill="${b.dataset.c}" filter="url(#melt-glow)" opacity="0"/><circle class="drop" data-for="${b.id}" fill="${b.dataset.c}"/>`).join("")}</g>`;
  RAIL.prepend(svg); MELT.svg = svg;
  const sh = document.createElement("span"); sh.className = "rail-shadow"; RAIL.prepend(sh);
  btns.forEach(b => b.style.setProperty("--bc", b.dataset.c));
  RAIL.classList.add("melt");
}
function meltLayout() {
  if (!MELT.svg) return;
  const h = isPhone(), W = h ? RAIL.scrollWidth : RAIL.offsetWidth, H = h ? RAIL.offsetHeight : RAIL.scrollHeight, top = h ? 24 : 0, barH = H - top;
  const svg = MELT.svg; svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const bar = svg.querySelector(".bar"); bar.setAttribute("x", 0); bar.setAttribute("y", top); bar.setAttribute("width", W); bar.setAttribute("height", barH); bar.setAttribute("rx", h ? 24 : 26);
  const R = h ? 22 : 21;
  MELT.btns.forEach(b => {
    const cx = b.offsetLeft + b.offsetWidth / 2, cy = h ? top + barH / 2 : b.offsetTop + b.offsetHeight / 2;
    svg.querySelectorAll(`[data-for="${b.id}"]`).forEach(c => { c.setAttribute("cx", cx); c.setAttribute("cy", cy); c.setAttribute("r", c.classList.contains("bump") ? R + (h ? 8 : 6) : c.classList.contains("glow") ? R + 2 : R); });
  });
  const rise = h ? -(barH / 2 - 1) : 0;
  svg.style.setProperty("--rise", rise + "px");
  RAIL.style.setProperty("--irise", (h ? rise + 1 : 0) + "px");
  meltActive();
}
function meltActive() {
  if (!MELT.svg) return;
  const on = MELT.btns.find(b => b.classList.contains("on")) || MELT.btns[0];
  MELT.svg.querySelectorAll(".bump, .drop").forEach(c => c.classList.toggle("up", c.dataset.for === on?.id));
  MELT.svg.querySelectorAll(".glow").forEach(c => c.setAttribute("opacity", c.dataset.for === on?.id ? ".55" : "0"));
  if (on) RAIL.style.setProperty("--nc", on.dataset.c);
}
function curSection() { const h = location.hash; const i = SECTIONS.findIndex(([, p], k) => k > 0 && (h === p || h.startsWith(p + "/"))); return i < 0 ? 0 : i; }
/* exactly one rail button is lit: the section the address points to (the views used to light Home when closing in the background) */
function syncNav() { const i = curSection(); SECTIONS.forEach(([id], k) => $(id)?.classList.toggle("on", k === i)); }
function swipePill(t, at) { document.querySelector(".swipe-pill")?.remove(); const d = document.createElement("div"); d.className = "swipe-pill"; if (at != null) d.style.setProperty("--sc", $(SECTIONS[at][0])?.dataset.c || "var(--accent)"); d.innerHTML = `<b>${esc(t)}</b>${at != null ? `<span class="dots">${SECTIONS.map((x, i) => `<i class="${i === at ? "on" : ""}"></i>`).join("")}</span><small>${at + 1} / ${SECTIONS.length}</small>` : ""}`; document.body.appendChild(d); setTimeout(() => d.remove(), 1900); }
function swipeBlocked() {
  const vis = id => $(id) && !$(id).hidden;
  return vis("lb") || vis("gz") || vis("madd") || vis("sky-max") || vis("chap-view") || vis("picker") || document.querySelector(".mpop:not([hidden])") || document.querySelector(".mkpick:not([hidden])")
    || $("drawer")?.classList.contains("open") || $("pdrawer")?.classList.contains("open") || $("online-pop") && !$("online-pop").hidden;
}
/* sideways-scrolling boxes under a point; a swipe that scrolls one of them is that box's, not a section change */
function xBoxes(el) {
  const out = [];
  for (let n = el; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) {
    if (n.matches("input, textarea, select, [contenteditable]")) return null;
    if (n.scrollWidth > n.clientWidth + 2) { const ox = getComputedStyle(n).overflowX; if (ox === "auto" || ox === "scroll") out.push(n); }
  }
  return out;
}
function swipe(dir) {
  if (!$("guide-view").hidden && gRoute.ch) {
    const c = G_ALL.find(x => x.id === gRoute.ch);
    if (c?.steps.length) { const i = gRoute.n + dir; if (i >= 0 && i < c.steps.length) { gRoute.n = i; history.replaceState(null, "", "#guide/" + c.id + "/" + (i + 1)); renderGuideChapter(); swipePill(`Step ${i + 1} of ${c.steps.length}`); } return; }
  }
  const j = curSection() + dir; if (j < 0 || j >= SECTIONS.length) { swipePill(dir > 0 ? "Last section" : "First section"); return; }
  const [id, h] = SECTIONS[j];
  if (!h) { $("nav-home").click(); if (location.hash) { history.replaceState(null, "", location.pathname + location.search); window.dispatchEvent(new HashChangeEvent("hashchange")); } }
  else $(id).click();
  swipePill(dir > 0 ? `${SEC_NAME(id)} ›` : `‹ ${SEC_NAME(id)}`, j);
}
/* ---------- first visit: after the greeting, point new people to the Hub Guide ---------- */
function coachDone() { try { return localStorage.getItem("hub-coach-done") === "1"; } catch (e) { return false; } }
function showCoach() {
  if (coachDone() || gSeen.length || document.querySelector(".coach") || !$("guide-view").hidden || location.hash) return;
  if (["picker", "madd", "chap-view", "lb", "greet-toast", "sky-max"].some(id => $(id) && !$(id).hidden)) return setTimeout(showCoach, 1500);
  const card = $("guide-card"); if (!card) return;
  card.scrollIntoView({ block: "center", behavior: "smooth" });
  const c = document.createElement("div"); c.className = "coach"; c.innerHTML = `<div class="ring"></div><div class="arrow" aria-hidden="true">⬆</div>
    <div class="bubble" role="dialog" aria-label="Start here"><b>Start here 👋</b><p>New to the hub? The Hub Guide walks you through every section in a few minutes: what is on each page and what you can do there.</p>
    <div class="row"><button class="btn ghost sm" data-coach="later">Later</button><button class="btn sm" data-coach="go">Take the tour ›</button></div></div>`;
  document.body.appendChild(c);
  const place = () => { const r = card.getBoundingClientRect(), ring = c.querySelector(".ring"), bub = c.querySelector(".bubble"), ar = c.querySelector(".arrow");
    Object.assign(ring.style, { left: r.left - 6 + "px", top: r.top - 6 + "px", width: r.width + 12 + "px", height: r.height + 12 + "px" });
    const bw = bub.offsetWidth, bx = Math.min(Math.max(16, r.left + r.width / 2 - bw / 2), innerWidth - bw - 16), by = r.bottom + 54;
    Object.assign(bub.style, { left: bx + "px", top: Math.min(by, innerHeight - bub.offsetHeight - 16) + "px" });
    Object.assign(ar.style, { left: r.left + r.width / 2 - 14 + "px", top: r.bottom + 10 + "px" }); };
  setTimeout(place, 450); window.addEventListener("resize", place); window.addEventListener("scroll", place, { passive: true });
  c._off = () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place); };
}
function closeCoach(go) { const c = document.querySelector(".coach"); if (!c) return; c._off?.(); c.remove(); try { localStorage.setItem("hub-coach-done", "1"); } catch (e) {} if (go) location.hash = "#guide"; }
function closeExtras() {
  try { closeProfile(); } catch (e) {}
  skyMaxClose();
  ["lb", "gz"].forEach(id => { if ($(id) && !$(id).hidden) $(id).hidden = true; });
  if ($("chap-view") && !$("chap-view").hidden) $("chap-view").hidden = true;
  document.querySelectorAll(".mpop:not([hidden])").forEach(p => (p.hidden = true));
  if ($("greet-toast") && !$("greet-toast").hidden) { $("greet-toast").hidden = true; }
}
function navSection(id) {
  const sec = SECTIONS.find(([x]) => x === id); if (!sec) return;
  const h = sec[1], keep = VIEW_OF[id] || null;
  closeExtras();
  if (h) { if (location.hash === h) window.dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = h; }
  else { if (location.hash) history.replaceState(null, "", location.pathname + location.search); window.dispatchEvent(new HashChangeEvent("hashchange")); }
  setTimeout(() => {
    Object.values(VIEW_OF).forEach(v => { if (v !== keep && $(v) && !$(v).hidden) VIEW_CLOSE[v]?.(); });
    if (keep && $(keep)?.hidden) id === "nav-team" ? openTeam() : window.dispatchEvent(new HashChangeEvent("hashchange"));
    if (!h) window.scrollTo({ top: 0, behavior: "smooth" });
    syncNav();
  }, 0);
}

/* Page mode: while a section page is open, the header controls (online, bell, profile, theme) float above it */
(function floatTopRow() {
  const row = document.querySelector(".top-row"), home = row?.parentElement; if (!row) return;
  const views = ["team-view", "proj-view", "mentor-view", "drive-view", "rec-view", "insight-view", "cal-view", "guide-view"].map(id => document.getElementById(id)).filter(Boolean);
  const sync = () => {
    const open = window.matchMedia("(min-width: 721px)").matches && views.some(v => !v.hidden);
    if (open && row.parentElement !== document.body) { document.body.appendChild(row); row.classList.add("floating"); }
    if (!open && row.parentElement !== home) { home.prepend(row); row.classList.remove("floating"); }
  };
  const mo = new MutationObserver(sync); views.forEach(v => mo.observe(v, { attributes: true, attributeFilter: ["hidden"] }));
  window.addEventListener("resize", sync);
})();
