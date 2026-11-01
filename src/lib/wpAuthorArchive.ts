import { load } from "cheerio";
import type { Article } from "./fetchArticles";

type WpSource = Exclude<Article["source"], "Frandroid">;

const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

/** Only read the author's main list: sidebars contain other authors' posts. */
export function parseAuthorArchive(html: string, base: string, slug: string, source: WpSource): Article[] {
  const $ = load(html);
  if (!$(`body.author-${slug}`).length) {
    throw new Error(`Unexpected author archive for ${base}/author/${slug}/`);
  }
  const cards = source === "DroidSoft"
    ? $(".archive-content #main .content-inner .p-wrap")
    : $("#posts-container > .post-item");
  if (!cards.length) throw new Error(`Missing archive list for ${base}`);

  let year = "";
  return cards.toArray().map((element): Article => {
    const card = $(element);
    const link = card.find(".entry-title a, .post-title a").first();
    const url = new URL(link.attr("href") || "", base);
    const title = link.text().replace(/\s+/g, " ").trim();
    if (!title || url.origin !== new URL(base).origin || url.pathname === "/") {
      throw new Error(`Invalid archive article for ${base}`);
    }

    let date = card.find("time[datetime]").attr("datetime")
      || card.find("abbr.published[title]").attr("title");
    if (!date) {
      // LCDG's timeline groups posts by year; subsequent cards omit the year.
      year = card.find(".year-month em").text().match(/\d{4}/)?.[0] || year;
      const dayMonth = card.find(".day-month").text().trim().toLowerCase();
      const match = dayMonth.match(/^(\d{1,2})\s+(\S+)$/);
      const month = match ? MONTHS.indexOf(match[2]) + 1 : 0;
      if (!match || !month || !year) throw new Error(`Missing archive date for ${url}`);
      date = `${year}-${String(month).padStart(2, "0")}-${match[1].padStart(2, "0")}T00:00:00Z`;
    }

    const img = card.find("img").first();
    const rawCover = img.attr("data-lazy-src") || img.attr("data-src") || img.attr("src");
    const cover = rawCover && !rawCover.startsWith("data:") ? new URL(rawCover, base) : null;
    const excerpt = card.find(".entry-summary, .post-excerpt").first().text().replace(/\s+/g, " ").trim();
    return {
      source,
      id: `${source}-${url.href}`,
      title,
      url: url.href,
      date: new Date(date).toISOString(),
      cover: cover && /^https?:$/.test(cover.protocol) ? cover.href : null,
      excerpt: excerpt.length > 180 ? `${excerpt.slice(0, 177).trimEnd()}…` : excerpt || null,
    };
  });
}

/** Archive page sizes differ from API batches (DroidSoft: 10, LCDG: 30).
 * Translate offsets so changing perSource never skips or repeats posts. */
export async function getAuthorArchiveArticles(
  base: string, slug: string, source: WpSource, perPage: number, page: number,
  fetchPage: (url: string) => Promise<Response>,
): Promise<Article[]> {
  const archiveUrl = `${base}/author/${encodeURIComponent(slug)}/`;
  const readPage = async (archivePage: number) => {
    const url = archivePage === 1 ? archiveUrl : `${archiveUrl}page/${archivePage}/`;
    const response = await fetchPage(url);
    if (response.status === 404) return [];
    if (!response.ok) throw new Error(`${response.status} for ${url}`);
    return parseAuthorArchive(await response.text(), base, slug, source);
  };
  const first = await readPage(1);
  if (!first.length) return [];
  const size = first.length;
  const offset = (page - 1) * perPage;
  const firstPage = Math.floor(offset / size) + 1;
  const lastPage = Math.ceil((offset + perPage) / size);
  const batches = await Promise.all(Array.from({ length: lastPage - firstPage + 1 }, (_, i) => {
    const n = firstPage + i;
    return n === 1 ? Promise.resolve(first) : readPage(n);
  }));
  return batches.flat().slice(offset % size, offset % size + perPage);
}
