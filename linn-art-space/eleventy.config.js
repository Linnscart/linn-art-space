// Site build settings. Linn never needs to touch this file.
export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/uploads");

  const byDateDesc = (a, b) => b.date - a.date;
  for (const name of ["zines", "essays", "art", "shop"]) {
    eleventyConfig.addCollection(name, (api) =>
      api.getFilteredByGlob(`src/${name}/*.md`).filter((i) => !i.data.hidden).sort(byDateDesc)
    );
  }
  // Events run soonest first
  eleventyConfig.addCollection("events", (api) =>
    api.getFilteredByGlob("src/events/*.md").filter((i) => !i.data.hidden).sort((a, b) => a.date - b.date)
  );
  // Calls for artists, soonest deadline first
  eleventyConfig.addCollection("calls", (api) =>
    api.getFilteredByGlob("src/calls/*.md").filter((i) => !i.data.hidden)
      .sort((a, b) => new Date(a.data.deadline || a.data.market_date || 0) - new Date(b.data.deadline || b.data.market_date || 0))
  );
  // Everything Linn has made, newest first, for the Work grid
  eleventyConfig.addCollection("work", (api) =>
    api
      .getFilteredByGlob(["src/zines/*.md", "src/essays/*.md", "src/art/*.md"])
      .filter((i) => !i.data.hidden)
      .sort(byDateDesc)
  );

  // Causes in the order Linn sets
  eleventyConfig.addCollection("causes", (api) =>
    api.getFilteredByGlob("src/causes/*.md").filter((i) => !i.data.hidden).sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99))
  );
  // Sketchbook feed, newest first
  eleventyConfig.addCollection("sketchbook", (api) =>
    api.getFilteredByGlob("src/sketchbook/*.md").filter((i) => !i.data.hidden).sort(byDateDesc)
  );

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  eleventyConfig.addFilter("dayMonth", (d) => `${d.getUTCDate()} ${months[d.getUTCMonth()]}`);
  eleventyConfig.addFilter("monthYear", (d) => `${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`);
  eleventyConfig.addFilter("weekday", (d) => days[d.getUTCDay()]);
  eleventyConfig.addFilter("fullDate", (v) => { const d = new Date(v); return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`; });
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  // Shop: how many items sit under the text on the left page (two per row), so both pages end about level
  eleventyConfig.addFilter("leftPage", (items) => {
    const n = (items || []).length, tall = (l) => Math.max(0.7 + l / 2, Math.ceil((n - l) / 2));
    let best = 0; for (let l = 2; l <= n; l += 2) if (tall(l) < tall(best)) best = l;
    return best;
  });
  eleventyConfig.addFilter("kindLabel", (k) => ({ zines: "Zine", essays: "Essay", art: "Art" })[k] || k);
  eleventyConfig.addFilter("excerpt", (s, n = 140) => {
    const t = String(s || "").replace(/<[^>]+>/g, " ").replace(/[#*_>\[\]]/g, "").replace(/\s+/g, " ").trim();
    return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t;
  });

  // Shop pages: the address comes from the product name; two products with one name still get separate pages
  const slug = (t) => String(t || "").normalize("NFKD").toLowerCase().replace(/ø/g, "o").replace(/æ/g, "ae").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  eleventyConfig.addFilter("shopSlug", (p, all) => {
    const s = slug(p.data.title);
    const same = (all || []).filter((o) => slug(o.data.title) === s).length;
    return s && same < 2 ? s : [s, slug(p.fileSlug)].filter(Boolean).join("-");
  });
  // Finds the shop item that belongs to a zine, by name ("Postscriptum" matches "Postscriptum: Letters to...")
  eleventyConfig.addFilter("shopMatch", (title, all) => {
    const z = slug(title);
    const items = (all || []).filter((p) => p.data.category !== "print" || slug(p.data.title) === z);
    return items.find((p) => slug(p.data.title) === z) || items.find((p) => { const s = slug(p.data.title); return s.length >= 10 && z.includes(s); });
  });
  eleventyConfig.addFilter("paragraphs", (t) => String(t || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean));
  // Accepts "paypal.me/name", a full link, or just the name
  eleventyConfig.addFilter("paypalName", (v) => String(v || "").trim().replace(/^(https?:\/\/)?(www\.)?paypal\.(me|com\/paypalme)\//i, "").replace(/^@/, "").split(/[/?#]/)[0]);

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
