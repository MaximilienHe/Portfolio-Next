import assert from "node:assert/strict";
import { test } from "node:test";
import { getAllLatestArticles } from "./fetchArticles";
import { getAuthorArchiveArticles, parseAuthorArchive } from "./wpAuthorArchive";

function droidsoftArchive(start = 0, count = 10) {
  return `<body class="author-micmac"><aside class="p-wrap"><a>Unrelated sidebar post</a></aside>
    <div class="archive-content"><div id="main"><div class="content-inner">${Array.from({ length: count }, (_, i) => `
      <div class="p-wrap"><h3 class="entry-title"><a href="/2026/10/01/post-${start + i}/">Test &amp; détails ${start + i}</a></h3>
      <abbr class="published" title="2026-10-01T10:00:00+02:00"></abbr>
      <img src="data:image/svg+xml,placeholder" data-lazy-src="/cover.jpg">
      <p class="entry-summary">Un <b>extrait</b> &amp; sa suite.</p></div>`).join("")}</div></div></div></body>`;
}

test("DroidSoft archive excludes sidebar, decodes HTML, reads date and lazy cover", () => {
  const articles = parseAuthorArchive(droidsoftArchive(), "https://droidsoft.fr", "micmac", "DroidSoft");
  assert.equal(articles.length, 10);
  assert.equal(articles[0].title, "Test & détails 0");
  assert.equal(articles[0].date, "2026-10-01T08:00:00.000Z");
  assert.equal(articles[0].cover, "https://droidsoft.fr/cover.jpg");
  assert.equal(articles[0].excerpt, "Un extrait & sa suite.");
});

test("LCDG timeline inherits year and handles year/month changes", () => {
  const card = (day: string, year = "") => `<li class="post-item">${year ? `<div class="year-month"><em>- ${year} -</em></div>` : ""}
    <div class="day-month">${day}</div><h2 class="post-title"><a href="/post-${day.replace(/ /g, "-")}/">Article</a></h2></li>`;
  const html = `<body class="author-maximilien"><ul id="posts-container">${card("2 janvier", "2026")}${card("1 janvier")}${card("31 décembre", "2025")}${card("30 décembre")}</ul></body>`;
  const articles = parseAuthorArchive(html, "https://lecafedugeek.fr", "maximilien", "Le Café du Geek");
  assert.deepEqual(articles.map((a) => a.date.slice(0, 10)), ["2026-01-02", "2026-01-01", "2025-12-31", "2025-12-30"]);
  assert.throws(() => parseAuthorArchive(html.replace("author-maximilien", "author-other"), "https://lecafedugeek.fr", "maximilien", "Le Café du Geek"));
});

test("archive pagination translates API offsets across different batch sizes", async () => {
  for (const size of [10, 30]) {
    const fetchPage = async (url: string) => {
      const page = Number(url.match(/page\/(\d+)/)?.[1] || 1);
      return page > 6 ? new Response("", { status: 404 }) : new Response(droidsoftArchive((page - 1) * size, size));
    };
    for (const perPage of [2, 10, 12, 30]) {
      const first = await getAuthorArchiveArticles("https://droidsoft.fr", "micmac", "DroidSoft", perPage, 1, fetchPage);
      const second = await getAuthorArchiveArticles("https://droidsoft.fr", "micmac", "DroidSoft", perPage, 2, fetchPage);
      assert.deepEqual([...first, ...second].map((a) => Number(a.url.match(/post-(\d+)/)?.[1])), Array.from({ length: perPage * 2 }, (_, i) => i));
    }
    assert.deepEqual(await getAuthorArchiveArticles("https://droidsoft.fr", "micmac", "DroidSoft", size, 7, fetchPage), []);
  }
});

test("403, HTML and incorrectly cached authors fall back; healthy WordPress stays on API", async () => {
  const originalFetch = globalThis.fetch;
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    for (const mode of ["403", "html", "wrong-author", "healthy"]) {
      let archiveRequests = 0;
      globalThis.fetch = async (input) => {
        const url = String(input);
        if (url.includes("frandroid")) return new Response("<rss></rss>");
        if (url.includes("/wp-json/")) {
          if (mode === "403") return new Response("Forbidden", { status: 403 });
          if (mode === "html") return new Response("<!doctype html><html></html>");
          const author = mode === "wrong-author" ? 999 : url.includes("droidsoft") ? 5262 : 269;
          return Response.json([{ id: 1, author, date_gmt: "2026-10-01T08:00:00", link: `${new URL(url).origin}/test/`, title: { rendered: "Test" } }]);
        }
        archiveRequests++;
        if (url.includes("droidsoft")) return new Response(droidsoftArchive());
        return new Response(`<body class="author-maximilien"><ul id="posts-container"><li class="post-item"><div class="year-month"><em>2026</em></div><div class="day-month">1 octobre</div><h2 class="post-title"><a href="/test/">Test LCDG</a></h2></li></ul></body>`);
      };
      const articles = await getAllLatestArticles({ perDroidsoft: 2, perLcdg: 1, page: 1 });
      assert.ok(articles.some((a) => a.source === "DroidSoft"));
      assert.ok(articles.some((a) => a.source === "Le Café du Geek"));
      assert.equal(archiveRequests, mode === "healthy" ? 0 : 2);
    }
  } finally {
    globalThis.fetch = originalFetch;
    console.warn = originalWarn;
  }
});
