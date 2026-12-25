import { NextResponse } from "next/server";
import { tousLesArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

/** La liste complète, chargée par la page Articles quand on cherche ou qu'on filtre. */
export async function GET() {
  return NextResponse.json(await tousLesArticles(), {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" },
  });
}
