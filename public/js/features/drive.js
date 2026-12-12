// AI & Mechatronics Hub — functions: drive
// Classic script: shares global scope with the other files; load order is set in index.html.

function crumbs(folderId, tail) {
  const chain = []; let f = dFolderById(folderId);
  while (f) { chain.unshift(f); f = dFolderById(f.parent); }
  return `<nav class="dcrumb" aria-label="Folder path">${chain.map((c, i) => i === chain.length - 1 && !tail ? `<span>${esc(c.title)}</span>` : `<a data-go="#files${c.key ? "/" + c.key : ""}">${esc(c.title)}</a>`).join(`<i>/</i>`)}${tail ? `<i>/</i><span>${esc(tail)}</span>` : ""}</nav>`;
}
function folderTile(f) {
  const n = dDeep(f.id), kids = dKids(f.id), files = dFilesIn(f.id).filter(x => !x.dupOf);
  const peek = [...kids.map(k => k.title), ...files.map(x => x.prop ? propOf(x.prop)?.title || x.name : x.name)].slice(0, 3);
  return `<button class="dtile ${n ? "" : "empty"}" data-go="#files/${f.key}">
    <span class="dt-ic">${DICON.folder}</span>
    <span class="dt-t"><b>${esc(f.title)}</b><small>${n ? `${n} item${n === 1 ? "" : "s"}` : "Empty"}${kids.length ? ` · ${kids.length} folders` : ""}</small></span>
    ${peek.length ? `<span class="dt-peek">${peek.map(p => `<span>${esc(p)}</span>`).join("")}</span>` : `<span class="dt-peek dim"><span>${esc(f.blurb)}</span></span>`}
  </button>`;
}
function fileRow(f, showStage = false) {
  const p = f.prop && propOf(f.prop), pd = PROPDOCS[f.id];
  return `<button class="drow ${f.dupOf ? "dup" : ""}" data-go="#files/doc/${f.id}">
    <span class="dr-ic k-${f.ext}">${DICON[f.ext] || DICON.file}</span>
    <span class="dr-n"><b>${esc(p ? p.title : f.name)}</b><small>${esc(f.name)}</small></span>
    <span class="dr-tags">${f.dupOf ? `<span class="pill risk">Duplicate</span>` : ""}${pd?.sessions ? `<span class="tag">${pd.sessions} sessions</span>` : ""}${f.project ? `<span class="tag">${f.project === "agents" ? "AI Agents" : "Bootcamp"}</span>` : ""}${p && showStage === true ? `<span class="pill ok">${STAGES.find(s => s[0] === stageOf(f.prop))[1]}</span>` : ""}</span>
    <span class="dr-m">${dSize(f.size)} · ${dDate(f.modified)}</span>
  </button>`;
}
function upRow(u) {
  const ed = isOwner && !!db, k = upKind(u);
  return `<div class="drow up">
    <span class="dr-ic k-${k}">${DICON[k]}</span>
    <span class="dr-n"><a href="${esc(u.url)}" target="_blank" rel="noopener"><b>${esc(u.name)} ↗</b></a><small>${u.kind === "link" ? "Link" : esc(u.type || "file")}${u.note ? " · " + esc(u.note) : ""}</small></span>
    <span class="dr-tags"><span class="pill track">Added in hub</span></span>
    <span class="dr-m">${u.size ? dSize(u.size) + " · " : ""}${dDate(new Date(u.at).toISOString().slice(0, 10))}${ed ? ` <button class="ib" data-dunup="${esc(u.id)}" title="Remove from hub" aria-label="Remove ${esc(u.name)}">✕</button>` : ""}</span>
  </div>`;
}
function addBox(folderId) {
  if (!(isOwner && db)) return "";
  return `<div class="dadd">
    <label class="btn ghost sm"><input type="file" data-dupload="${folderId}" accept="application/pdf,image/*,video/*,text/plain,text/csv,text/markdown,application/json" hidden>⤒ Upload file</label>
    <button class="btn ghost sm" data-dlink="${folderId}">+ Add link</button>
    <span class="note" id="dup-msg">PDF, image, video or text. Word files: send them to Claude, or save as PDF first.</span>
    <div class="dlinkf" id="dlinkf-${folderId}" hidden><input placeholder="Name" maxlength="120" data-dln><input placeholder="https://…" maxlength="500" data-dlu><button class="btn sm" data-dlsave="${folderId}">Save</button></div>
  </div>`;
}
function pipelineHTML() {
  const ps = [propOf("bootcamp"), ...PROPOSALS, propOf("agents")].filter(p => DFILES.some(f => f.prop === p.id));
  return `<div class="dpipe">${STAGES.map(([k, t], i) => {
    /* a minute sheet stays in the round where it was proposed, and an approved one also shows under Approved (as in Google Drive) */
    const round = p => { const f = DFILES.find(x => x.prop === p.id && !x.dupOf); return f && f.parent === "1xmFZ156gX1qImJ3eOlHrD9HeKcJ3HeW3" ? "2nd" : "1st"; };
    const list = ps.filter(p => k === "approved" ? stageOf(p.id) === "approved" : round(p) === k && (stageOf(p.id) === k || stageOf(p.id) === "approved"));
    return `<div class="dps ${list.length ? "" : "z"}"><div class="dps-h"><span class="mk s-${list.length ? "A" : "N"}">${i + 1}</span><b>${t}</b><span class="note">${list.length}</span></div>
      ${list.map(p => { const f = DFILES.find(x => x.prop === p.id && !x.dupOf); return `<button class="dps-c" data-go="#files/doc/${f.id}">${esc(p.title)}${k !== "approved" && stageOf(p.id) === "approved" ? ` <span class="dps-ok">✓ Approved</span>` : ""}</button>`; }).join("") || `<span class="note">Nothing here yet</span>`}</div>`;
  }).join(`<span class="dps-ar" aria-hidden="true">→</span>`)}</div>`;
}
function compareHTML() {
  const rows = PROPOSALS.map(p => ({ p, f: DFILES.find(x => x.prop === p.id && !x.dupOf) })).filter(x => x.f);
  return `<div class="mx-wrap"><table class="mx dcmp"><thead><tr><th class="nm">Proposal</th><th>Sessions</th><th>Duration</th><th>Budget</th><th>Stage</th><th></th></tr></thead><tbody>
    ${rows.map(({ p, f }) => { const d = PROPDOCS[f.id] || {}; return `<tr><td class="nm"><button data-go="#files/doc/${f.id}"><span>${esc(p.title)}</span></button></td><td>${d.sessions ?? "—"}</td><td>${esc((d.duration || "—").replace(/\s*\(.*\)/, ""))}</td><td>${d.budget != null ? (d.cur || "£") + d.budget : `<span class="note">not filled</span>`}</td><td>${STAGES.find(s => s[0] === stageOf(p.id))[1]}</td><td><a class="lnk" data-go="#mentors/${p.id}">Mentors ›</a></td></tr>`; }).join("")}
  </tbody></table></div>`;
}
function renderFolder(key) {
  const f = dFolder(key) || dFolder(""), kids = dKids(f.id), files = dFilesIn(f.id), ups = dUploads(f.id);
  const isRoot = !f.parent, all = DFILES.length + D_META.uploads.length;
  const nProps = new Set(DFILES.filter(x => x.prop).map(x => x.prop)).size;
  $("dv-h").textContent = f.title;
  $("dv-body").innerHTML = `
    <div class="pv-sec dhead">${crumbs(f.id)}
      <div class="dh-row"><div><p class="note">${esc(f.blurb)} · owner ${esc(f.owner)} · changed ${dDate(f.modified)}</p></div>
        <a class="btn ghost sm" href="${dFolderUrl(f.id)}" target="_blank" rel="noopener">Open in Drive ↗</a></div>
      <details class="d-live"><summary>Live view from Google Drive <span class="note">· always current, read-only</span></summary><iframe title="Google Drive folder ${esc(f.title)}" loading="lazy" src="https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(f.id)}#list"></iframe></details>
      ${isRoot ? `<div class="at-top" style="margin-top:14px">
        <div class="at-kpi hl"><div class="k">Files</div><div class="v">${all}</div><div class="d">${DFOLDERS.length - 1} folders · ${D_META.uploads.length} added in hub</div></div>
        <div class="at-kpi"><div class="k">Proposals</div><div class="v">${nProps}</div><div class="d">minute sheets · 1 duplicate flagged</div></div>
        <div class="at-kpi"><div class="k">Approved</div><div class="v">${[propOf("bootcamp"), ...PROPOSALS, propOf("agents")].filter(p => stageOf(p.id) === "approved").length}</div><div class="d">marked in the hub</div></div>
        <div class="at-kpi"><div class="k">Snapshot</div><div class="v" style="font-size:18px">${DRIVE_SYNC.split(",")[0]}</div><div class="d">copied from Drive by Claude</div></div>
      </div>` : ""}
    </div>
    ${isRoot ? `<div class="pv-sec"><h4><span>Proposal pipeline</span><span class="legend2">where each minute sheet stands</span></h4>${pipelineHTML()}</div>` : ""}
    ${kids.length ? `<div class="pv-sec"><h4><span>Folders</span></h4><div class="dgrid">${kids.map(folderTile).join("")}</div></div>` : ""}
    ${key === "proposed/1st" ? `<div class="pv-sec"><h4><span>Compare proposals</span><span class="legend2">from the minute sheets</span></h4>${compareHTML()}</div>` : ""}
    ${files.length || ups.length || !kids.length ? `<div class="pv-sec"><h4><span>Files</span><span class="legend2">${files.length + ups.length}</span></h4>
      ${files.length || ups.length ? `<div class="dlist">${files.map(x => fileRow(x, key === "approved")).join("")}${ups.map(upRow).join("")}</div>` : `<div class="at-empty dempty">${DICON.folder}<b>This folder is empty in Drive</b><span>${key === "approved" ? "When a proposal is approved, mark it on its page; it shows up here and in the pipeline." : "Files you add here are kept in the hub."}</span></div>`}
      ${addBox(f.id)}</div>` : ""}
`;
}
function approvedHTML() {
  const list = PROPOSALS.filter(p => stageOf(p.id) === "approved");
  if (!list.length) return "";
  return `<div class="pv-sec"><h4><span>Approved in the hub</span><span class="legend2">Drive is not changed</span></h4><div class="dlist">${list.map(p => fileRow(DFILES.find(x => x.prop === p.id && !x.dupOf))).join("")}</div></div>`;
}
function renderDoc(id, tab) {
  const f = dFile(id); if (!f) return renderFolder("");
  const pd = PROPDOCS[f.id], p = f.prop && propOf(f.prop), ed = isOwner && !!db;
  const tabs = pd ? DTABS : [["original", f.ext === "sheet" ? "Live sheet" : "Original PDF", []]];
  tab = tabs.some(t => t[0] === tab) ? tab : tabs[0][0];
  $("dv-h").textContent = p ? p.title : f.name;
  const sec = n => { const s = pd.secs[n]; if (!s) return ""; return `<section class="dsec"><h5>${typeof n === "number" ? n + ". " : ""}${esc(s.t)}</h5>${s.h || `<p class="note">Left empty in the minute sheet.</p>`}</section>`; };
  const body = tab === "original"
    ? (f.ext === "sheet"
      ? `<div class="pv-sec"><div class="szbar" role="toolbar" aria-label="Sheet zoom"><button class="btn ghost sm" data-szoom="-1" aria-label="Zoom out">−</button><span class="szv" id="szv">${Math.round(dSheetZoom * 100)}%</span><button class="btn ghost sm" data-szoom="1" aria-label="Zoom in">+</button><button class="btn ghost sm" data-szoom="0">Fit</button><button class="btn ghost sm" data-sfull>⛶ Full screen</button></div><div class="dpdf dsheet" id="dsheet" style="--sz:${dSheetZoom}"><iframe src="https://docs.google.com/spreadsheets/d/${encodeURIComponent(f.id)}/edit?rm=minimal" title="${esc(f.name)}" allow="clipboard-write"></iframe></div>
        <p class="note" style="margin-top:8px">The live Google Sheet. Signed in to Google with edit access, you can edit it right here; everyone else sees it read-only. <a class="lnk" href="${dDriveUrl(f)}" target="_blank" rel="noopener">Open full screen ↗</a></p></div>`
      : `<div class="pv-sec"><div class="dpdf"><iframe src="d/${f.id}.pdf" title="${esc(f.name)}"></iframe></div>
        <p class="note" style="margin-top:8px">${f.ext === "pdf" ? "The PDF stored in Google Drive." : "PDF copy of the Word file."} <a class="lnk" href="d/${f.id}.pdf" target="_blank" rel="noopener">Open full screen ↗</a></p></div>`)
    : `<div class="pv-sec dread">${DTABS.find(t => t[0] === tab)[2].map(sec).join("")}</div>`;
  $("dv-body").innerHTML = `
    <nav class="ptabs" aria-label="Document sections"><button class="back" data-go="#files/${dFolderById(f.parent).key}">‹ ${esc(dFolderById(f.parent).title)}</button>${tabs.map(([k, t]) => `<button class="${k === tab ? "on" : ""}" data-go="#files/doc/${f.id}/${k}">${t}</button>`).join("")}</nav>
    <div class="pv-sec dhead">${crumbs(f.parent, p ? p.title : f.name)}
      <div class="dh-row"><div class="dh-file"><span class="dr-ic k-${f.ext}">${DICON[f.ext]}</span><div><b>${esc(f.name)}</b><p class="note">${f.ext === "sheet" ? "Google Sheet" : f.ext === "pdf" ? "PDF document" : "Word document"} · ${dSize(f.size)} · changed ${dDate(f.modified)}</p></div></div>
        <div class="dh-act">${f.local ? `<span class="pill track">Added in hub · not in Drive yet</span>` : `<a class="btn ghost sm" href="${dDriveUrl(f)}" target="_blank" rel="noopener">Open in Drive ↗</a>`}<a class="btn ghost sm" href="${f.ext === "sheet" ? `https://docs.google.com/spreadsheets/d/${encodeURIComponent(f.id)}/export?format=pdf` : `d/${f.id}.pdf`}" download="${esc(f.name.replace(/\.\w+$/, ""))}.pdf">PDF ⤓</a></div></div>
      ${f.dupOf ? `<div class="dwarn"><b>Duplicate.</b> ${esc(f.dupNote)} <a class="lnk" data-go="#files/doc/${f.dupOf}">Open the other copy ›</a></div>` : ""}
      ${pd ? `<div class="dfacts">
        <div><span>Sessions</span><b>${pd.sessions ?? "—"}</b></div><div><span>Duration</span><b>${esc((pd.duration || "—").replace(/\s*\(.*\)/, ""))}</b></div>
        <div><span>Budget</span><b>${pd.budget != null ? (pd.cur || "£") + pd.budget + (pd.budget === 0 ? " · free tools" : "") : "not filled"}</b></div>
        <div><span>Stage</span><b>${STAGES.find(s => s[0] === stageOf(f.prop))[1]}</b>${ed ? `<select data-dstage="${f.prop}" aria-label="Move proposal">${STAGES.map(([k, t]) => `<option value="${k}" ${stageOf(f.prop) === k ? "selected" : ""}>${t}</option>`).join("")}</select>` : ""}</div>
      </div>
      <div class="dlinks"><a class="lnk" data-go="#mentors/${f.prop}">Mentor search for this project ›</a>${["agents", "bootcamp"].includes(f.prop) ? "" : `<a class="lnk" data-go="#recs/${f.prop}">Recommendation ›</a>`}</div>` : ""}
      ${f.hubLink ? `<div class="dlinks"><a class="lnk" data-go="${f.hubLink}">Open the live attendance tracker in the hub ›</a></div>` : ""}
    </div>${body}`;
}
function renderDrive() { dRoute.kind === "doc" ? renderDoc(dRoute.id, dRoute.tab) : renderFolder(dRoute.key); }
function openDrive() {
  dFocus = document.activeElement; $("drive-view").hidden = false;
  ["nav-home", "nav-team", "nav-proj", "nav-mentors"].forEach(id => $(id).classList.remove("on")); $("nav-files").classList.add("on");
  renderDrive(); $("close-drive").focus();
}
function closeDrive(keepHash) {
  if ($("drive-view").hidden) return;
  $("drive-view").hidden = true; $("nav-files").classList.remove("on"); $("nav-home").classList.add("on");
  if (!keepHash && location.hash.startsWith("#files")) history.replaceState(null, "", location.pathname + location.search);
  dFocus?.focus?.();
}
function routeDrive() {
  const h = location.hash;
  if (!h.startsWith("#files")) return closeDrive(true);
  const m = h.match(/^#files\/doc\/([\w-]+)(?:\/(\w+))?$/);
  const prev = JSON.stringify(dRoute);
  dRoute = m ? { kind: "doc", id: m[1], tab: m[2] || "" } : { kind: "folder", key: decodeURIComponent(h.replace(/^#files\/?/, "")) };
  if ($("drive-view").hidden) openDrive(); else { renderDrive(); if (prev !== JSON.stringify(dRoute)) $("dv-body").scrollTop = 0; }
}
function subscribeDrive() {
  db.doc("files/meta").onSnapshot(snap => {
    const v = snap.data(); D_META.stage = v?.stage || {}; D_META.uploads = v?.uploads || [];
    renderDriveHome(); renderRecHome(); if (!$("rec-view").hidden) renderRecs(); if (!$("drive-view").hidden && !document.activeElement?.matches?.("#drive-view input, #drive-view select")) renderDrive();
  }, () => {});
}
function renderDriveHome() {
  const top = dKids(DRIVE_ROOT);
  $("drive-home").innerHTML = `<div class="dgrid sm">${top.map(folderTile).join("")}</div>`;
}

/* Sheet zoom inside the hub: scales only the embedded Google Sheet, never the hub itself */
let dSheetZoom = 1;
document.addEventListener("click", e => {
  const z = e.target.closest("[data-szoom]");
  if (z) { const d = +z.dataset.szoom; dSheetZoom = d === 0 ? 1 : Math.min(2, Math.max(0.5, Math.round((dSheetZoom + d * 0.1) * 10) / 10));
    $("dsheet")?.style.setProperty("--sz", dSheetZoom); const v = $("szv"); if (v) v.textContent = Math.round(dSheetZoom * 100) + "%"; return; }
  if (e.target.closest("[data-sfull]")) { const w = $("dsheet"); if (!w) return; if (document.fullscreenElement) document.exitFullscreen(); else w.requestFullscreen?.().catch(() => window.open(w.querySelector("iframe").src.replace("rm=minimal", ""), "_blank")); }
});
