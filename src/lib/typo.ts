/** Espaces insécables avant « : ; ? ! » et entre un nombre et son unité. */
export function insecables(texte: string): string {
  return texte
    .replace(/ ([:;?!»€%])/g, "\u00a0$1")
    .replace(/« /g, "«\u00a0")
    .replace(/(\d) (To|Go|GHz|Hz|W|pouces|000|€)\b/g, "$1\u00a0$2");
}
