// "Make your own zine": put scraps on eight small pages, then print them on one A4 sheet.
// Everything happens in the visitor's browser. Nothing is sent anywhere.
(() => {
  const root = document.getElementById("make"); if (!root) return;
  const $ = (id) => document.getElementById(id);
  const page = $("mkPage"), tray = $("mkTray"), dots = $("mkDots"), tools = $("mkTools"), note = $("mkNote"), hint = page.querySelector(".mk-hint");
  const RATIO = 105 / 74.25, KEY = "linn-zine-1";
  const COLOURS = [["#fffdf7", "White"], ["#f7a072", "Orange"], ["#ffe98a", "Yellow"], ["#bfe0d8", "Mint"], ["#b1b7dc", "Lilac"], ["#f4c9b4", "Pink"], ["#17605c", "Teal"], ["#1c1a19", "Black"]];
  const NAMES = ["Front cover", "Page 2", "Page 3", "Page 4", "Page 5", "Page 6", "Page 7", "Back cover"];
  const blank = () => NAMES.map((_, i) => ({ bg: i === 0 ? "#f7a072" : "#fffdf7", items: [] }));
  // An item: s = scrap id, or t = text with st = style. x, y = middle and w = width, in % of the page width.
  let zine = blank(), at = 0, picked = null, last = null;
  const pics = new Map(); // key -> { url, ratio, img }

  /* ---------- pictures ---------- */
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1;
  // Photos added in the editor get torn edges. Pictures that already are cut out stay as they are.
  const tear = (img, id) => {
    const k = Math.min(1, 700 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
    const clear = [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]].some(([x, y]) => g.getImageData(x, y, 1, 1).data[3] < 40);
    if (!clear) {
      const r = rng(hash(id)), edge = (inset, amp) => {
        const p = [], run = (n, f) => { let o = 0; for (let i = 0; i <= n; i++) { o += (r() - 0.5) * amp; o *= 0.9; p.push(f(i / n, inset + o + r() * amp * 0.4)); } };
        const nx = Math.ceil(w / 9), ny = Math.ceil(h / 9);
        run(nx, (t, d) => [t * w, d]); run(ny, (t, d) => [w - d, t * h]); run(nx, (t, d) => [w - t * w, h - d]); run(ny, (t, d) => [d, h - t * h]); return p;
      };
      const path = (p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
      g.globalCompositeOperation = "destination-in"; path(edge(15, 5)); g.fill();
      g.globalCompositeOperation = "destination-over"; g.fillStyle = "#fbf8f1"; path(edge(6, 4)); g.fill();
    }
    return c;
  };
  const drawText = (t, st) => {
    const c = document.createElement("canvas"), g = c.getContext("2d"), S = 72, r = rng(hash(t + st));
    if (st === "cut") {
      const fonts = ['"Dela Gothic One"', "Georgia,serif", '"Courier New",monospace', '"Permanent Marker"', '"Arial Black",sans-serif'], inks = [["#1c1a19", "#fffdf7"], ["#fffdf7", "#1c1a19"], ["#1c1a19", "#f7a072"], ["#1c1a19", "#ffe98a"], ["#fffdf7", "#17605c"], ["#1c1a19", "#b1b7dc"]];
      const L = [...t].map((ch) => { if (ch === " ") return { sp: 1, w: S * 0.4 }; const f = `${r() < 0.5 ? 700 : 400} ${S * (0.8 + r() * 0.35)}px ${fonts[Math.floor(r() * fonts.length)]}`, x = r() < 0.4 ? ch.toLowerCase() : ch.toUpperCase(); g.font = f; return { ch: x, f, ink: inks[Math.floor(r() * inks.length)], w: g.measureText(x).width + 22, h: S * (1.15 + r() * 0.25), a: (r() - 0.5) * 0.2, y: (r() - 0.5) * 12 }; });
      const lines = [[]]; let x = 0, max = 0;
      // Break between words once a line is long
      let word = []; const put = () => { const w = word.reduce((a, l) => a + l.w, 0); if (x && x + w > 760) { lines.push([]); x = 0; } word.forEach((l) => lines.at(-1).push(l)); x += w; max = Math.max(max, x); word = []; };
      L.forEach((l) => { word.push(l); if (l.sp) put(); }); put();
      c.width = max + 40; c.height = lines.length * S * 1.45 + 24;
      lines.forEach((ln, i) => { let px = 16; ln.forEach((l) => { if (!l.sp) { g.save(); g.translate(px + l.w / 2, 12 + S * 0.725 + i * S * 1.45 + l.y); g.rotate(l.a); g.fillStyle = l.ink[1]; g.fillRect(-l.w / 2 + 1, -l.h / 2, l.w - 2, l.h); g.fillStyle = l.ink[0]; g.font = l.f; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(l.ch, 0, 4); g.restore(); } px += l.w; }); });
    } else {
      const f = st === "type" ? `700 ${S * 0.7}px "Courier New",monospace` : `400 ${S}px "Permanent Marker",cursive`; g.font = f;
      const lines = [""]; t.split(/\s+/).forEach((w) => { const n = (lines.at(-1) + " " + w).trim(); if (lines.at(-1) && g.measureText(n).width > 620) lines.push(w); else lines[lines.length - 1] = n; });
      const lh = S * (st === "type" ? 0.95 : 1.2), pad = st === "type" ? 22 : 12; c.width = Math.max(...lines.map((l) => g.measureText(l).width)) + pad * 2; c.height = lh * lines.length + pad * 2;
      if (st === "type") { g.fillStyle = "#fffdf7"; g.fillRect(0, 0, c.width, c.height); }
      g.font = f; g.textBaseline = "middle"; g.fillStyle = "#1c1a19";
      if (st !== "type") { g.strokeStyle = "#fffdf7"; g.lineWidth = 11; g.lineJoin = "round"; lines.forEach((l, i) => g.strokeText(l, pad, pad + lh * (i + 0.5))); }
      lines.forEach((l, i) => g.fillText(l, pad, pad + lh * (i + 0.5)));
    }
    return c;
  };
  const keyOf = (i) => (i.t ? "t:" + i.st + ":" + i.t : i.s);
  const pic = async (i) => {
    const k = keyOf(i); if (pics.has(k)) return pics.get(k);
    const job = (async () => {
      if (i.t) { try { await Promise.all([document.fonts.load('72px "Permanent Marker"', i.t), document.fonts.load('72px "Dela Gothic One"', i.t)]); } catch { /* the usual fonts will do */ } const c = drawText(i.t, i.st); return { img: c, url: c.toDataURL(), ratio: c.height / c.width }; }
      const b = [...tray.children].find((x) => x.dataset.id === i.s); if (!b) throw new Error("gone");
      const el = b.querySelector("img"), img = await load(b.dataset.full || el.src);
      return { img, url: img.src, ratio: img.naturalHeight / img.naturalWidth };
    })();
    pics.set(k, job); job.catch(() => pics.delete(k)); return job;
  };
  tray.querySelectorAll(".extra").forEach((b) => { const el = b.querySelector("img"); const src = el.src || el.getAttribute("src"); load(src).then((i) => { const c = tear(i, src); b.dataset.full = c.toDataURL("image/png"); el.src = b.dataset.full; }).catch(() => b.remove()); });

  /* ---------- keep it in this browser ---------- */
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(zine)); } catch { /* private window */ } };
  try { const z = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(z) && z.length === 8 && z.every((p) => Array.isArray(p.items))) zine = z; } catch { /* start fresh */ }

  /* ---------- the page ---------- */
  const place = (el, i) => { el.style.left = i.x + "%"; el.style.top = i.y / RATIO + "%"; el.style.width = i.w + "%"; el.style.transform = `translate(-50%,-50%) rotate(${i.r}deg)`; el.firstChild.style.transform = i.f ? "scaleX(-1)" : ""; };
  const els = new Map();
  const pick = (i) => { picked = i; page.querySelectorAll(".mk-item").forEach((e) => e.classList.toggle("on", e === els.get(i))); tools.classList.toggle("on", !!i); };
  const make = (i) => {
    const el = document.createElement("div"); el.className = "mk-item"; el.tabIndex = 0; el.setAttribute("role", "img");
    const b = [...tray.children].find((x) => x.dataset.id === i.s); el.setAttribute("aria-label", i.t || b?.title || "Scrap");
    const img = document.createElement("img"); img.alt = ""; img.draggable = false; el.append(img);
    const h = document.createElement("span"); h.className = "mk-handle"; h.title = "Pull to turn and resize"; el.append(h);
    els.set(i, el); place(el, i); el.addEventListener("focus", () => pick(i));
    pic(i).then((p) => { img.src = p.url; }).catch(() => { el.remove(); const k = zine.find((p) => p.items.includes(i)); if (k) k.items.splice(k.items.indexOf(i), 1); });
    el.addEventListener("pointerdown", (e) => grab(e, i, el));
    el.addEventListener("keydown", (e) => {
      const m = { ArrowLeft: ["x", -2], ArrowRight: ["x", 2], ArrowUp: ["y", -2], ArrowDown: ["y", 2] }[e.key];
      if (m) i[m[0]] += m[1]; else if (e.key === "Delete" || e.key === "Backspace") return void (e.preventDefault(), act("bin")); else if (e.key === "+" || e.key === "=") return void act("more"); else if (e.key === "-") return void act("less"); else if (e.key === "r") return void act("right"); else return;
      e.preventDefault(); keepIn(i); place(el, i); save();
    });
    return el;
  };
  const show = () => {
    els.clear(); page.querySelectorAll(".mk-item").forEach((e) => e.remove());
    const p = zine[at]; page.style.backgroundColor = p.bg; p.items.forEach((i) => page.append(make(i)));
    hint.hidden = p.items.length > 0; hint.style.color = ["#17605c", "#1c1a19"].includes(p.bg) ? "#fff" : "#1c1a19";
    page.setAttribute("aria-label", NAMES[at]); pick(null);
    dots.querySelectorAll("button").forEach((b, n) => { b.setAttribute("aria-pressed", n === at); b.classList.toggle("full", zine[n].items.length > 0); });
    dots.querySelector("span").textContent = NAMES[at];
    $("mkPapers").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === p.bg));
    root.querySelector('[data-act="prev"]').disabled = at === 0; root.querySelector('[data-act="next"]').disabled = at === 7;
  };
  const keepIn = (i) => { i.x = Math.max(-5, Math.min(105, i.x)); i.y = Math.max(-5, Math.min(100 * RATIO + 5, i.y)); i.w = Math.max(6, Math.min(190, i.w)); };
  const add = (i, quiet) => { zine[at].items.push(i); const el = make(i); page.append(el); hint.hidden = true; dots.querySelectorAll("button")[at].classList.add("full"); if (!quiet) save(); pick(i); return el; };
  const fresh = (id) => {
    const im = [...tray.children].find((x) => x.dataset.id === id).querySelector("img"), q = (im.naturalHeight || +im.getAttribute("height") || 1) / (im.naturalWidth || +im.getAttribute("width") || 1);
    return { s: id, x: 50 + (Math.random() - 0.5) * 24, y: 70 + (Math.random() - 0.5) * 40, w: Math.min(q < 0.4 ? 62 : 46, 60 / q), r: Math.round((Math.random() - 0.5) * 16), f: 0 };
  };

  /* ---------- drag, turn, resize ---------- */
  const spot = (e) => { const r = page.getBoundingClientRect(), k = 100 / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  const fingers = new Map();
  const grab = (e, i, el) => {
    if (e.button) return; e.preventDefault(); el.focus({ preventScroll: true }); pick(i);
    try { el.setPointerCapture(e.pointerId); } catch { /* already let go */ }
    fingers.set(e.pointerId, spot(e));
    if (el.moving) { if (fingers.size === 2) el.regrab(); return; }
    const handle = e.target.classList?.contains("mk-handle");
    let from, base;
    const start = () => { base = { ...i }; const f = [...fingers.values()]; from = f.length > 1 ? { mid: [(f[0][0] + f[1][0]) / 2, (f[0][1] + f[1][1]) / 2], d: Math.hypot(f[1][0] - f[0][0], f[1][1] - f[0][1]) || 1, a: Math.atan2(f[1][1] - f[0][1], f[1][0] - f[0][0]) } : { mid: f[0], d: Math.hypot(f[0][0] - i.x, f[0][1] - i.y) || 1, a: Math.atan2(f[0][1] - i.y, f[0][0] - i.x) }; };
    start(); el.regrab = start; el.moving = true;
    const move = (ev) => {
      if (!fingers.has(ev.pointerId)) return; fingers.set(ev.pointerId, spot(ev)); const f = [...fingers.values()];
      if (f.length > 1) {
        const mid = [(f[0][0] + f[1][0]) / 2, (f[0][1] + f[1][1]) / 2], d = Math.hypot(f[1][0] - f[0][0], f[1][1] - f[0][1]), a = Math.atan2(f[1][1] - f[0][1], f[1][0] - f[0][0]);
        i.x = base.x + mid[0] - from.mid[0]; i.y = base.y + mid[1] - from.mid[1]; i.w = base.w * d / from.d; i.r = base.r + (a - from.a) * 180 / Math.PI;
      } else if (handle) {
        i.w = base.w * Math.hypot(f[0][0] - base.x, f[0][1] - base.y) / from.d; i.r = base.r + (Math.atan2(f[0][1] - base.y, f[0][0] - base.x) - from.a) * 180 / Math.PI;
      } else { i.x = base.x + f[0][0] - from.mid[0]; i.y = base.y + f[0][1] - from.mid[1]; }
      const [ox, oy] = f[0]; el.classList.toggle("off", !handle && f.length === 1 && (ox < -8 || ox > 108 || oy < -8 || oy > 100 * RATIO + 8));
      if (!el.classList.contains("off")) keepIn(i); place(el, i);
    };
    const up = (ev) => {
      if (!fingers.delete(ev.pointerId)) return;
      if (fingers.size) { el.regrab(); return; }
      el.moving = false; removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      if (el.classList.contains("off")) act("bin"); else { keepIn(i); place(el, i); save(); }
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  page.addEventListener("pointerdown", (e) => { if (e.target === page || e.target === hint) pick(null); });

  // From the tray: tap to add, or drag with a mouse
  tray.addEventListener("click", (e) => { const b = e.target.closest(".mk-scrap"); if (!b || b.dragged) { if (b) b.dragged = false; return; } add(fresh(b.dataset.id)); });
  tray.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".mk-scrap"); if (!b || e.button || e.pointerType === "touch") return; b.dragged = false;
    const x = e.clientX, y = e.clientY, img = b.querySelector("img"); let ghost = null;
    const move = (ev) => {
      if (!ghost && Math.hypot(ev.clientX - x, ev.clientY - y) > 6) { ghost = img.cloneNode(); ghost.className = "mk-ghost"; ghost.style.width = img.clientWidth * 1.3 + "px"; document.body.append(ghost); b.dragged = true; }
      if (ghost) { ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px"; }
    };
    const up = (ev) => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      if (!ghost) return; ghost.remove(); setTimeout(() => { b.dragged = false; }, 0);
      const [px, py] = spot(ev); if (ev.type === "pointerup" && px > -4 && px < 104 && py > -4 && py < 100 * RATIO + 4) { const i = fresh(b.dataset.id); i.x = px; i.y = py; add(i); }
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  });

  /* ---------- print ---------- */
  const paint = async (g, p, w) => {
    const h = w * RATIO; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = p.bg; g.fillRect(0, 0, w, h);
    for (const i of p.items) {
      let q; try { q = await pic(i); } catch { continue; }
      const iw = i.w / 100 * w, ih = iw * q.ratio; g.save(); g.translate(i.x / 100 * w, i.y / 100 * w); g.rotate(i.r * Math.PI / 180); if (i.f) g.scale(-1, 1);
      g.shadowColor = "#0005"; g.shadowBlur = w * 0.008; g.shadowOffsetX = w * 0.002; g.shadowOffsetY = w * 0.004; g.drawImage(q.img, -iw / 2, -ih / 2, iw, ih); g.restore();
    }
    g.restore();
  };
  const blob = (c, type, q) => new Promise((ok) => c.toBlob(ok, type, q));
  // One A4 page with one picture on it, as a PDF
  const pdf = async (c) => {
    const jpg = new Uint8Array(await (await blob(c, "image/jpeg", 0.92)).arrayBuffer()), enc = new TextEncoder(), parts = [], at = []; let n = 0;
    const put = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); n += b.length; }, obj = (x) => { at.push(n); put(`${at.length} 0 obj\n${x}`); };
    const draw = "q 841.89 0 0 595.28 0 0 cm /I Do Q";
    put("%PDF-1.4\n"); obj("<</Type/Catalog/Pages 2 0 R>>\nendobj\n"); obj("<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n");
    obj("<</Type/Page/Parent 2 0 R/MediaBox[0 0 841.89 595.28]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>\nendobj\n");
    obj(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`); put(jpg); put("\nendstream\nendobj\n");
    obj(`<</Length ${draw.length}>>\nstream\n${draw}\nendstream\nendobj\n`);
    const x = n; put(`xref\n0 6\n0000000000 65535 f \n${at.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(parts, { type: "application/pdf" });
  };
  const give = async (b, name) => {
    if (window.zineSave) return window.zineSave(b, name);
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return true;
  };
  const sheet = async () => {
    const W = 3508, H = 2480, w = W / 4, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    for (const [n, k] of [5, 4, 3, 2].entries()) { g.save(); g.translate((n + 1) * w, H / 2); g.rotate(Math.PI); await paint(g, zine[k - 1], w); g.restore(); }
    for (const [n, k] of [6, 7, 8, 1].entries()) { g.save(); g.translate(n * w, H / 2); await paint(g, zine[k - 1], w); g.restore(); }
    g.setLineDash([22, 18]); g.lineWidth = 4; g.strokeStyle = "#8886"; g.beginPath(); g.moveTo(w, H / 2); g.lineTo(3 * w, H / 2); g.stroke();
    return c;
  };

  /* ---------- buttons ---------- */
  let sure = 0;
  const act = async (a) => {
    const p = zine[at], i = picked, k = p.items.indexOf(i), el = els.get(i);
    if (a === "prev" || a === "next") { at = Math.max(0, Math.min(7, at + (a === "next" ? 1 : -1))); page.classList.remove("turn"); void page.offsetWidth; page.classList.add("turn"); return show(); }
    if (a === "reset") {
      if (Date.now() - sure > 4000) { sure = Date.now(); note.textContent = "This empties all eight pages. Press Start over once more if you're sure."; return; }
      sure = 0; zine = blank(); at = 0; save(); show(); note.textContent = "A fresh zine. Have fun!"; return;
    }
    if (a === "print" || a === "picture") {
      if (!zine.some((q) => q.items.length)) { note.textContent = "Your zine is still empty. Put a scrap on a page first."; return; }
      note.textContent = "Making it…";
      try {
        let ok;
        if (a === "print") ok = await give(await pdf(await sheet()), "my-zine.pdf");
        else { const c = document.createElement("canvas"); c.width = 1080; c.height = Math.round(1080 * RATIO); await paint(c.getContext("2d"), p, 1080); ok = await give(await blob(c, "image/png"), `my-zine-${at + 1}.png`); }
        note.textContent = ok === false ? "It wasn't saved. You can try again." : a === "print" ? "Your zine is saved as a PDF. Print it on one side of an A4 sheet, then fold it." : "Saved! Look in your downloads.";
        if (a === "print" && ok !== false) root.querySelector(".mk-fold").open = true;
      } catch { note.textContent = "That didn't work. Please try once more."; }
      return;
    }
    if (!i || k < 0) return;
    if (a === "left") i.r -= 10; if (a === "right") i.r += 10; if (a === "less") i.w /= 1.12; if (a === "more") i.w *= 1.12; if (a === "flip") i.f = i.f ? 0 : 1;
    if (a === "up") { p.items.push(p.items.splice(k, 1)[0]); page.append(el); }
    if (a === "down") { p.items.unshift(p.items.splice(k, 1)[0]); page.insertBefore(el, page.querySelector(".mk-item")); }
    if (a === "copy") return void add({ ...i, x: i.x + 7, y: i.y + 7 });
    if (a === "bin") { p.items.splice(k, 1); el.remove(); els.delete(i); pick(null); hint.hidden = p.items.length > 0; dots.querySelectorAll("button")[at].classList.toggle("full", p.items.length > 0); return save(); }
    keepIn(i); place(el, i); save(); pick(i);
  };
  root.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b) act(b.dataset.act); });
  root.querySelector(".mk-tabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; root.querySelectorAll(".mk-tabs button").forEach((x) => x.setAttribute("aria-pressed", x === b)); tray.querySelectorAll(".mk-scrap").forEach((s) => { s.hidden = s.dataset.tab !== b.dataset.tab; }); tray.scrollTop = 0; });
  $("mkWrite").addEventListener("submit", (e) => { e.preventDefault(); const t = $("mkText").value.trim(); if (!t) return $("mkText").focus(); const st = e.target.elements.mkStyle.value; add({ t, st, x: 50, y: 30 + Math.random() * 20, w: Math.min(88, 18 + t.length * (st === "cut" ? 6 : 4.5)), r: Math.round((Math.random() - 0.5) * 8), f: 0 }); $("mkText").value = ""; });
  COLOURS.forEach(([c, n]) => { const b = document.createElement("button"); b.type = "button"; b.dataset.c = c; b.style.background = c; b.title = n; b.setAttribute("aria-label", n); b.onclick = () => { zine[at].bg = c; save(); show(); }; $("mkPapers").append(b); });
  NAMES.forEach((n, k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = k + 1; b.setAttribute("aria-label", n); b.onclick = () => { at = k; show(); }; dots.append(b); }); dots.append(document.createElement("span"));
  show();
})();
