// AI & Mechatronics Hub — features: entry screen
// Classic script. Drag the plug along the wire into the socket (or press Enter / → on it): the circuit closes,
// the logo powers up and the hub opens. Shown once per browser session; skipped for deep links (#...).
(function splash() {
  const sp = document.getElementById("splash"); if (!sp) return;
  const track = document.getElementById("sp-track"), plug = document.getElementById("sp-plug"), wire = document.getElementById("sp-wire");
  document.documentElement.classList.add("sp-lock");
  try { const n = localStorage.getItem("hub-me"); if (n) document.getElementById("sp-hi").textContent = `Welcome back, ${n.split(" ")[0]}`; } catch (e) {}
  let x = 0, max = 0, drag = false, start = 0, done = false;
  const measure = () => { max = track.clientWidth - plug.offsetWidth - 8; };
  const set = v => { x = Math.max(0, Math.min(max, v)); const k = max ? x / max : 0;
    plug.style.transform = `translateX(${x}px)`; wire.style.width = `${x + plug.offsetWidth / 2}px`; track.style.setProperty("--k", k.toFixed(3));
    plug.setAttribute("aria-valuenow", Math.round(k * 100)); };
  const finish = () => {
    if (done) return; done = true; set(max); sp.classList.add("on");
    document.getElementById("sp-hint").textContent = "Circuit closed · powering up";
    try { sessionStorage.setItem("hub-powered", "1"); } catch (e) {}
    setTimeout(() => sp.classList.add("out"), 900);
    setTimeout(() => { sp.remove(); document.documentElement.classList.remove("sp-lock"); }, 1650);
  };
  const back = () => { if (done) return; track.classList.add("snap"); set(0); setTimeout(() => track.classList.remove("snap"), 350); };
  measure(); window.addEventListener("resize", () => { measure(); if (!done) set(Math.min(x, max)); });
  plug.addEventListener("pointerdown", e => { if (done) return; drag = true; start = e.clientX - x; plug.setPointerCapture(e.pointerId); track.classList.add("live"); });
  plug.addEventListener("pointermove", e => { if (drag) set(e.clientX - start); });
  const up = () => { if (!drag) return; drag = false; track.classList.remove("live"); x >= max * .9 ? finish() : back(); };
  plug.addEventListener("pointerup", up); plug.addEventListener("pointercancel", up);
  plug.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " " || e.key === "End") { e.preventDefault(); finish(); }
    if (e.key === "ArrowRight") { e.preventDefault(); set(x + max / 6); if (x >= max * .98) finish(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); set(x - max / 6); }
  });
  sp.querySelector(".sp-sock").addEventListener("click", finish);
  setTimeout(() => plug.focus({ preventScroll: true }), 300);
})();
