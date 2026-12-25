// Ancienne adresse, gardée pour ce qui l'utilise encore. Elle lit la liste
// enregistrée : plus aucune requête vers les médias ne part d'ici.
import { NextResponse, type NextRequest } from "next/server";
import { tousLesArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

function borner(valeur: string | null, min: number, max: number, defaut: number): number {
  const n = Number.parseInt(valeur ?? "", 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : defaut;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = borner(searchParams.get("page"), 1, 100, 1);
  const perSource = borner(searchParams.get("perSource"), 1, 30, 10);
  const taille = perSource * 3;
  const tous = await tousLesArticles();
  const articles = tous.slice((page - 1) * taille, page * taille).map((a) => ({
    source: a.media,
    id: `${a.media}-${a.url}`,
    title: a.titre,
    url: a.url,
    date: `${a.date}T00:00:00.000Z`,
    cover: a.image ?? null,
    excerpt: null,
  }));
  return NextResponse.json(
    { articles, page, perSource, hasMore: tous.length > page * taille },
    { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=60" } },
  );
}
