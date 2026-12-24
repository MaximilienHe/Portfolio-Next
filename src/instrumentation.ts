/** Appelée une fois par Next au démarrage du serveur. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { demarrerSynchro } = await import("./lib/articles/synchro");
    demarrerSynchro();
  }
}
