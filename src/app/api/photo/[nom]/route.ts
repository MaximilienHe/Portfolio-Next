import { readFile } from "node:fs/promises";
import path from "node:path";
import { dossierArticles } from "@/lib/articles/magasin";

export const dynamic = "force-dynamic";

/** Sert la copie d'une photo d'article, enregistrée par la synchronisation. */
export async function GET(_requete: Request, { params }: { params: { nom: string } }) {
  if (!/^[a-f0-9]{16}$/.test(params.nom)) return new Response(null, { status: 404 });
  try {
    const photo = await readFile(path.join(dossierArticles(), "photos", `${params.nom}.webp`));
    return new Response(new Uint8Array(photo), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
