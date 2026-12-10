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
    past.forEach((e, i) => { e.classList.add("past"); e.querySelector(".upcoming-only")?.remove(); if (i >= 3) e.remove(); else list.appendChild(e); });
    const next = evs.find((e) => e.dataset.date >= today && e.dataset.kind === "organiser");
    const st = document.getElementById("nextSticker");
    if (next && st) { st.textContent = "Next market " + next.querySelector(".date").firstChild.textContent.trim(); st.hidden = false; }
  }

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
