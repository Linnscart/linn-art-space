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
  eleventyConfig.addFilter("fullDate", (d) => `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`);
  eleventyConfig.addFilter("isoDate", (d) => d.toISOString().slice(0, 10));
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("kindLabel", (k) => ({ zines: "Zine", essays: "Essay", art: "Art" })[k] || k);
  eleventyConfig.addFilter("excerpt", (s, n = 140) => {
    const t = String(s || "").replace(/<[^>]+>/g, " ").replace(/[#*_>\[\]]/g, "").replace(/\s+/g, " ").trim();
    return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t;
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
