// Small touches: work filter, past/upcoming events, zine page flipping.
(() => {
  const tabs = document.getElementById("tabs");
  if (tabs) tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    document.querySelectorAll("#workGrid .card").forEach((c) => { c.hidden = b.dataset.k !== "all" && c.dataset.k !== b.dataset.k; });
  });

  const n = new Date();
  const today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  const list = document.getElementById("evList");
  if (list) {
    const evs = [...list.querySelectorAll(".ev")];
    const past = evs.filter((e) => e.dataset.date < today).reverse();
    const pastBox = document.getElementById("evPast");
    past.forEach((e) => { e.classList.add("past"); e.querySelector(".upcoming-only")?.remove(); pastBox.appendChild(e); });
    pastBox.hidden = !past.length;
    const next = evs.find((e) => e.dataset.date >= today && e.dataset.kind === "organiser");
    const st = document.getElementById("nextSticker");
    if (next && st) { st.textContent = "Next market " + next.querySelector(".date").firstChild.textContent.trim().replace(" ", "\u00a0"); st.hidden = false; }
  }

  // Calls for artists: close after the deadline, take away after the market
  const calls = document.getElementById("calls");
  if (calls) {
    calls.querySelectorAll(".call").forEach((c) => {
      const { deadline, date } = c.dataset;
      if ((date || deadline) && (date || deadline) < today) { c.remove(); return; }
      if (deadline && deadline < today) { c.querySelectorAll(".apply").forEach((x) => x.remove()); c.querySelector(".closed").hidden = false; }
    });
    if (!calls.querySelector(".call")) {
      calls.remove(); document.getElementById("callsLink")?.remove();
      document.getElementById("stallCallout").hidden = false;
    }
  }

  // "In this issue" on the cover: one line per page
  const cover = document.querySelector(".hero > .wrap");
  if (cover) {
    const bands = [...cover.closest(".hero").parentElement.children].filter((b) => b.classList.contains("band"));
    const box = document.createElement("div"); box.className = "contents";
    const t = document.createElement("b"); t.textContent = "In this issue"; box.append(t);
    bands.forEach((b, i) => {
      const h = b.querySelector("h2"); if (!i || !b.id || !h) return;
      const a = document.createElement("a"); a.href = "#" + b.id;
      a.append(h.textContent, document.createElement("span"), String(i + 1)); box.append(a);
    });
    cover.append(box);
  }
  // Headings: every letter sits a little crooked, like handwriting
  document.querySelectorAll("main h2:not(.prose h2)").forEach((h) => {
    const s = h.textContent.trim(); h.setAttribute("aria-label", s);
    h.replaceChildren(...s.split(/\s+/).flatMap((w, i) => {
      const o = document.createElement("span"); o.className = "rw"; o.setAttribute("aria-hidden", "true");
      for (const ch of w) { const l = document.createElement("span"); l.className = "rl"; l.textContent = ch; o.append(l); }
      return i ? [" ", o] : [o];
    }));
  });

  // Posters and photos open large
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-zoom]"); if (!a) return;
    e.preventDefault();
    const set = [...a.parentElement.querySelectorAll(":scope > a[data-zoom]")];
    let i = set.indexOf(a);
    const box = document.createElement("dialog"); box.className = "zoom";
    const img = new Image();
    const show = (d) => { i = (i + d + set.length) % set.length; img.src = set[i].href; img.alt = set[i].querySelector("img").alt; };
    const btn = (t, label, f) => { const b = document.createElement("button"); b.className = "btn"; b.textContent = t; b.setAttribute("aria-label", label); b.onclick = f; return b; };
    const bar = document.createElement("div"); bar.className = "zoombar";
    if (set.length > 1) bar.append(btn("←", "Previous photo", () => show(-1)), btn("→", "Next photo", () => show(1)));
    bar.append(btn("Close", "Close", () => box.close()));
    box.append(img, bar); show(0);
    box.addEventListener("click", (ev) => { if (ev.target === box) box.close(); });
    box.addEventListener("keydown", (ev) => { if (set.length > 1 && ev.key === "ArrowRight") show(1); if (set.length > 1 && ev.key === "ArrowLeft") show(-1); });
    box.addEventListener("close", () => { box.remove(); a.focus(); });
    document.body.append(box); box.showModal();
  });

  // Order form
  document.querySelectorAll("form.order").forEach((f) => {
    const d = f.dataset, el = f.elements, pay = f.nextElementSibling;
    const out = (k, t) => { f.querySelector(`[data-s=${k}]`).textContent = t; };
    const kr = (n) => `${Math.round(n * 100) / 100} kr`;
    const calc = () => {
      const pdf = el.format.value === "pdf";
      const o = el.zone.selectedOptions[0];
      const qty = pdf ? 1 : Math.max(1, Math.floor(+el.qty.value) || 1);
      const goods = qty * +(pdf ? d.pdfPrice : d.price);
      const known = pdf || (o.value && o.dataset.postage !== "");
      const postage = pdf ? 0 : known ? +o.dataset.postage + +d.extra : null;
      return { pdf, qty, goods, postage, zone: o.value, vippsZone: pdf || !!o.dataset.vipps, total: known ? goods + postage : null };
    };
    const draw = () => {
      const c = calc();
      f.querySelectorAll(".post-only").forEach((x) => {
        const off = c.pdf || (x.classList.contains("country") && (!c.zone || c.vippsZone));
        x.hidden = off; x.querySelectorAll("input,select").forEach((i) => { i.disabled = off; });
      });
      out("item", `${c.qty > 1 ? c.qty + " × " : ""}${d.title}${c.pdf ? " (PDF)" : ""}`);
      out("price", kr(c.goods));
      out("postage", !c.zone ? "Choose where first" : c.postage === null ? "Confirmed by email" : kr(c.postage));
      out("total", c.total === null ? `${kr(c.goods)} + postage` : kr(c.total));
      f.querySelector("[type=submit]").textContent = c.pdf || !c.zone || c.total !== null ? "Continue to payment" : "Send order";
    };
    f.addEventListener("input", draw); draw();

    const tag = (n, t, cls) => { const x = document.createElement(n); if (t) x.textContent = t; if (cls) x.className = cls; return x; };
    const link = (t, href, cls) => { const a = tag("a", t, cls); a.href = href; return a; };
    let ref = "";
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const c = calc(), b = f.querySelector("[type=submit]");
      ref = ref || "LINN-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      const order = {
        Order: ref, Item: `${c.qty} × ${d.title}${c.pdf ? " (PDF by email)" : ""}`,
        Name: el.name.value, Email: el.email.value,
        ...(c.pdf ? {} : { "Send to": [el.street.value, `${el.postcode.value} ${el.city.value}`, c.vippsZone ? c.zone : el.country.value].join(", "), "Postage zone": c.zone }),
        Postage: c.pdf ? "none" : c.postage === null ? "to be confirmed" : kr(c.postage),
        Total: c.total === null ? `${kr(c.goods)} + postage` : kr(c.total),
        ...(el.note.value ? { Note: el.note.value } : {}),
      };
      let sent = false;
      if (d.key) {
        b.disabled = true; b.textContent = "Sending…";
        try {
          const r = await fetch("https://api.web3forms.com/submit", {
            method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ access_key: d.key, subject: `New order ${ref}: ${d.title}`, from_name: "Shop order", replyto: el.email.value, ...order }),
          });
          sent = r.ok && (await r.json()).success === true;
        } catch { /* the email button below takes over */ }
        b.disabled = false; draw();
      }

      pay.replaceChildren();
      pay.append(tag("h2", sent ? "Order sent!" : "Almost there"));
      if (!sent) {
        const text = Object.entries(order).map(([k, v]) => `${k}: ${v}`).join("\n");
        pay.append(tag("p", "First, send me your order so I know where to post it."));
        pay.append(link("Email the order", `mailto:${d.email}?subject=${encodeURIComponent(`Order ${ref}: ${d.title}`)}&body=${encodeURIComponent(text)}`, "btn solid"));
        pay.append(tag("p", `Button not working? Copy this to ${d.email}:`, "meta"), tag("pre", text));
      }
      if (c.total === null) pay.append(tag("p", "I'll email you the total with postage and how to pay."));
      else {
        const ways = [];
        if (d.vipps && c.vippsZone) {
          const w = tag("div", "", "way"); w.append(tag("h3", "Vipps"), tag("p", `Send ${kr(c.total)} to`), tag("p", `#${d.vipps}`, "disp big"), tag("p", `Write ${ref} in the message.`)); ways.push(w);
        }
        if (d.paypal) {
          const w = tag("div", "", "way"); w.append(tag("h3", "PayPal"), link(`Pay ${kr(c.total)} with PayPal`, `https://paypal.me/${encodeURIComponent(d.paypal)}/${Math.round(c.total * 100) / 100}NOK`, "btn red"), tag("p", `Write ${ref} in the note.`)); ways.push(w);
        }
        if (ways.length) { pay.append(tag("p", `${sent ? "Now" : "Then"} pay ${kr(c.total)}${ways.length > 1 ? ", whichever way suits you" : ""}:`)); const g = tag("div", "", "ways"); g.append(...ways); pay.append(g); }
        else pay.append(tag("p", `The total is ${kr(c.total)}. I'll email you how to pay.`));
        pay.append(tag("p", c.pdf ? `Once the payment is in, I'll email the PDF to ${el.email.value}.` : "Once the payment is in, I'll pack it and post it."));
      }
      const back = tag("button", "← Change the order", "btn"); back.type = "button";
      back.onclick = () => { pay.hidden = true; f.hidden = false; };
      if (!sent) pay.append(back);
      f.hidden = true; pay.hidden = false; pay.focus(); pay.scrollIntoView({ block: "center" });
    });
  });

  const pages = document.getElementById("pages");
  if (pages) {
    const step = (d) => {
      const kids = [...pages.children], x = pages.scrollLeft + pages.clientWidth / 2;
      let i = kids.findIndex((k) => k.offsetLeft - pages.offsetLeft + k.offsetWidth / 2 >= x - 5);
      i = Math.min(kids.length - 1, Math.max(0, (i < 0 ? kids.length - 1 : i) + d));
      kids[i].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    };
    document.querySelectorAll("[data-pages]").forEach((b) => b.addEventListener("click", () => step(+b.dataset.pages)));
    document.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  }
})();

// Tools on the cutting mat: nudge them with the mouse. The thread hangs on to the spool and the needle.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  const desks = [...document.querySelectorAll(".desk")].map((el) => {
    const its = [...el.querySelectorAll(".it")].map((e) => {
      const c = (k) => parseFloat(e.style.getPropertyValue("--" + k)), scrap = e.classList.contains("scrap");
      return { e, k: e.dataset.k, x: c("x"), y: c("y"), w: c("w"), r: c("r"), dx: 0, dy: 0, dr: 0, vx: 0, vy: 0, vr: 0, lx: scrap ? 90 : 60, ly: scrap ? 45 : 30, lr: scrap ? 80 : 13, push: scrap ? 0.3 : 0.16 };
    });
    return { el, its, rope: null, svg: el.querySelector(".rope"), last: null, on: false };
  });
  // A spot on a tool, wherever the tool is now
  const spot = (i, ox, oy) => { const a = (i.r + i.dr) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [i.x + i.dx + ox * c - oy * s, i.y + i.dy + ox * s + oy * c]; };
  const pins = (d) => [spot(d.its.find((i) => i.k === "spool"), 57, 46), spot(d.its.find((i) => i.k === "needle"), 73, 0)];
  const draw = (d) => {
    const p = d.rope.p; let s = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
    for (let i = 1; i < p.length - 1; i++) s += `Q${p[i].x.toFixed(1)} ${p[i].y.toFixed(1)} ${((p[i].x + p[i + 1].x) / 2).toFixed(1)} ${((p[i].y + p[i + 1].y) / 2).toFixed(1)}`;
    d.svg.querySelectorAll("path").forEach((x) => x.setAttribute("d", s));
  };
  desks.filter((d) => d.svg).forEach((d) => {
    const g = d.svg.querySelector("path"), [a, b] = pins(d);
    g.setAttribute("d", `M${a}C310 205 370 40 450 78S520 180 590 150 560 40 650 52 730 165 820 132 910 60 ${b}c20 13 38 32 56 20`);
    const L = g.getTotalLength(), n = 80, p = [];
    for (let i = 0; i < n; i++) { const q = g.getPointAtLength(L * i / (n - 1)); p.push({ x: q.x, y: q.y, vx: 0, vy: 0 }); }
    let eye = 0; p.forEach((q, i) => { if (Math.hypot(q.x - b[0], q.y - b[1]) < Math.hypot(p[eye].x - b[0], p[eye].y - b[1])) eye = i; });
    d.rope = { p, eye, seg: L / (n - 1) }; draw(d);
  });
  if (still) return;

  const step = (d) => {
    let busy = false;
    d.its.forEach((i) => {
      if (Math.abs(i.vx) + Math.abs(i.vy) + Math.abs(i.vr) < 0.02) return;
      busy = true;
      for (const [q, v, l] of [["dx", "vx", i.lx], ["dy", "vy", i.ly], ["dr", "vr", i.lr]]) {
        i[q] += i[v]; i[v] *= 0.88;
        const over = i[q] - clamp(i[q], l); if (over) { i[q] -= over * 0.25; i[v] *= 0.7; }
        i.e.style.setProperty("--" + q, i[q].toFixed(2));
      }
    });
    if (d.rope) {
      const { p, eye, seg } = d.rope, [a, b] = pins(d);
      const old = p.map((q) => [q.x, q.y]);
      p.forEach((q) => { q.x += q.vx; q.y += q.vy; });
      for (let k = 0; k < 14; k++) {
        [p[0].x, p[0].y] = a; [p[eye].x, p[eye].y] = b;
        for (let i = 1; i < p.length; i++) {
          const m = p[i - 1], q = p[i], x = q.x - m.x, y = q.y - m.y, l = Math.hypot(x, y) || 1, f = (l - seg) / l / 2;
          m.x += x * f; m.y += y * f; q.x -= x * f; q.y -= y * f;
        }
      }
      [p[0].x, p[0].y] = a; [p[eye].x, p[eye].y] = b;
      p.forEach((q, i) => { q.vx = (q.x - old[i][0]) * 0.8; q.vy = (q.y - old[i][1]) * 0.8; if (Math.abs(q.vx) + Math.abs(q.vy) > 0.05) busy = true; });
      draw(d);
    }
    if (busy) requestAnimationFrame(() => step(d)); else d.on = false;
  };
  const wake = (d) => { if (!d.on) { d.on = true; requestAnimationFrame(() => step(d)); } };
  const snip = (i) => { if (i.k !== "scissors" || i.e.classList.contains("snip")) return; i.e.classList.add("snip"); setTimeout(() => i.e.classList.remove("snip"), 870); };

  document.addEventListener("pointermove", (ev) => {
    if (ev.pointerType === "touch") return;
    desks.forEach((d) => {
      const r = d.el.getBoundingClientRect(), u = r.width / 1200;
      if (!u || ev.clientY < r.top - 80 || ev.clientY > r.bottom + 80) { d.last = null; return; }
      const x = (ev.clientX - r.left) / u, y = (ev.clientY - r.top) / u, o = d.last; d.last = [x, y];
      if (!o) return;
      const mx = clamp(x - o[0], 40), my = clamp(y - o[1], 40);
      const i = d.its.find((q) => q.e.contains(ev.target));
      if (i) {
        i.vx += mx * i.push; i.vy += my * i.push;
        const ax = x - i.x - i.dx, ay = y - i.y - i.dy;
        i.vr += clamp((ax * my - ay * mx) / (i.w * i.w) * 14 * i.push, 4);
        if (d.over !== i) snip(i);
        wake(d);
      }
      d.over = i;
      if (d.rope) d.rope.p.forEach((q) => { const l = Math.hypot(q.x - x, q.y - y); if (l < 26) { const f = (1 - l / 26) * 0.6; q.vx += mx * f; q.vy += my * f; wake(d); } });
    });
  });
  // On a phone: tap one
  desks.forEach((d) => d.el.addEventListener("click", (ev) => {
    const i = d.its.find((q) => q.e.contains(ev.target)); if (!i) return;
    i.vx += (Math.random() - 0.5) * 9; i.vy += (Math.random() - 0.5) * 6; i.vr += (Math.random() - 0.5) * 4; snip(i); wake(d);
  }));
})();
