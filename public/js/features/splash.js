// AI & Mechatronics Hub — features: entry screen
// Classic script. A 3-second loading screen: the plug travels along the wire into the socket, the circuit closes,
// the logo powers up and the hub opens. Shown once per browser session; skipped for deep links (#...).
(function splash() {
  const sp = document.getElementById("splash"); if (!sp) return;
  const track = document.getElementById("sp-track"), plug = document.getElementById("sp-plug"), wire = document.getElementById("sp-wire");
  document.documentElement.classList.add("sp-lock");
  try { const n = localStorage.getItem("hub-me"); if (n) document.getElementById("sp-hi").textContent = `Welcome back, ${n.split(" ")[0]}`; } catch (e) {}
  let x = 0, max = 0, done = false;
  const measure = () => { max = track.clientWidth - plug.offsetWidth - 8; };
  const set = v => { x = Math.max(0, Math.min(max, v)); const k = max ? x / max : 0;
    plug.style.transform = `translateX(${x}px)`; wire.style.width = `${x + plug.offsetWidth / 2}px`; track.style.setProperty("--k", k.toFixed(3)); };
  const hint = document.getElementById("sp-hint");
  const finish = () => {
    if (done) return; done = true; set(max); sp.classList.add("on"); hint.textContent = "Circuit closed · welcome";
    try { sessionStorage.setItem("hub-powered", "1"); } catch (e) {}
    setTimeout(() => sp.classList.add("out"), 700);
    setTimeout(() => { sp.remove(); document.documentElement.classList.remove("sp-lock"); }, 1400);
  };
  /* 3-second loading: the plug travels along the wire into the socket by itself */
  measure(); window.addEventListener("resize", measure);
  const DUR = 3000, t0 = performance.now();
  const tick = t => { const k = Math.min(1, (t - t0) / DUR), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    set(e * max); hint.textContent = `Powering up · ${Math.round(e * 100)}%`; k < 1 ? requestAnimationFrame(tick) : finish(); };
  requestAnimationFrame(tick);
})();
