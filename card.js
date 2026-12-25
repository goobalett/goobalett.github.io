(() => {
  const C = window.CARD, card = document.getElementById("card"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const picture = p => {
    const box = el("div", "pic"), img = el("img"); img.alt = p.alt;
    img.onerror = () => img.replaceWith(el("div", "missing", "Picture goes here: " + p.image));
    img.src = p.image; box.append(img); return box;
  };
  const pages = [];
  const add = (cls, ...kids) => { const s = el("section", "page " + cls); s.append(...kids); card.append(s); pages.push(s); return s; };

  const open = el("button", "", C.cover.hint); open.onclick = () => go(1);
  add("cover", el("h1", "", C.cover.title), el("p", "", C.cover.line), open);
  for (const p of C.pages) { const w = el("div", "words"); if (p.title) w.append(el("h2", "", p.title)); w.append(el("p", "", p.text)); add("memory", picture(p), w); }
  const foot = el("footer"), save = el("a", "", C.finale.download);
  save.href = C.finale.image; save.download = "goobalettas-christmas" + C.finale.image.slice(C.finale.image.lastIndexOf("."));
  foot.append(el("p", "", C.finale.note), save);
  const last = add("finale", picture(C.finale), foot);

  // string lights around the last page
  const colours = ["#ff5a4a", "#ffc04a", "#57d977", "#5aa2ff", "#ff7fb0"], inset = "clamp(9px,1.3vw,15px)";
  let n = 0;
  const bulb = (x, y) => { const b = el("i", "bulb"); b.style.cssText = `left:${x};top:${y};--c:${colours[n % 5]};--d:${-(n++ % 7) * .6}s`; last.append(b); };
  for (let k = 0; k <= 16; k++) { bulb(k * 6 + 2 + "%", inset); bulb(k * 6 + 2 + "%", `calc(100% - ${inset})`); }
  for (let k = 1; k < 10; k++) { bulb(inset, k * 10 + "%"); bulb(`calc(100% - ${inset})`, k * 10 + "%"); }

  const prev = document.getElementById("prev"), next = document.getElementById("next"), where = document.getElementById("where");
  let at = 0;
  pages.forEach((p, i) => p.style.zIndex = pages.length - i);
  function go(to) {
    const from = at; at = Math.max(0, Math.min(pages.length - 1, to));
    pages.forEach((p, i) => { p.classList.toggle("turned", i < at); p.classList.toggle("on", i === at); p.classList.toggle("under", i === from && i !== at); p.inert = i !== at; });
    prev.disabled = at === 0; next.disabled = at === pages.length - 1; where.textContent = `${at + 1} of ${pages.length}`;
    history.replaceState(null, "", at ? "#" + (at + 1) : location.pathname + location.search);
  }
  prev.onclick = () => go(at - 1); next.onclick = () => go(at + 1);
  addEventListener("keydown", e => { if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); });
  let x0 = 0, y0 = 0;
  card.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  card.addEventListener("touchend", e => { const t = e.changedTouches[0], dx = t.clientX - x0; if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(t.clientY - y0)) go(at + (dx < 0 ? 1 : -1)); });
  go((parseInt(location.hash.slice(1)) || 1) - 1);

  // square snowflakes
  const cv = document.getElementById("snow"), g = cv.getContext("2d"); let flakes = [];
  const draw = dt => { g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = "#ffffffb0"; for (const f of flakes) { f.y += f.v * dt; if (f.y > cv.height) f.y = -6; g.fillRect(f.x + Math.sin(f.y / 60) * 10, f.y, f.s, f.s); } };
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; flakes = Array.from({ length: Math.min(110, innerWidth / 10) }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, s: 2 + Math.floor(Math.random() * 4), v: 14 + Math.random() * 26 })); draw(0); };
  addEventListener("resize", size); size();
  if (!calm) { let t = performance.now(); const tick = now => { draw(Math.min(.05, (now - t) / 1000)); t = now; requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
})();
