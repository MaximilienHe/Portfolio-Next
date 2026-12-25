#!/bin/sh
set -eu
PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
export PATH
revision="${1:?Full revision required}"
case "$revision" in *[!0-9a-f]*|'') exit 1;; esac
[ "${#revision}" = 40 ] || exit 1
repository=ghcr.io/maximilienhe/portfolio-next
image="$repository:sha-$(printf %.7s "$revision")"
docker_bin="$(command -v docker)"
if ! "$docker_bin" info >/dev/null 2>&1; then
  docker() { printf '%s\n' "$PORTFOLIO_SUDO_PASSWORD" | sudo -S -p '' "$docker_bin" "$@"; }
fi

# Discover only the running portfolio service, using Compose's own labels.
containers="$(docker ps --format '{{.ID}} {{.Image}}' | awk -v repo="$repository" '$2 == repo || index($2, repo ":") == 1 || index($2, repo "@") == 1 {print $1}')"
[ "$(printf '%s\n' "$containers" | sed '/^$/d' | wc -l | tr -d ' ')" = 1 ] || {
  echo 'Expected exactly one running portfolio container.' >&2; exit 1;
}
service="$(docker inspect --format '{{index .Config.Labels "com.docker.compose.service"}}' "$containers")"
project="$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project"}}' "$containers")"
configs="$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project.config_files"}}' "$containers")"
directory="$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project.working_dir"}}' "$containers")"
case "$directory" in /volume[0-9]*/docker/*) ;; *) echo 'Unexpected Compose directory.' >&2; exit 1;; esac
[ -n "$service" ] && [ -n "$project" ] && [ -n "$configs" ]
cd "$directory"
[ "$(pwd -P)" = "$directory" ] || exit 1
previous_image="$(docker inspect --format '{{.Image}}' "$containers")"
rollback_image="$repository:rollback-$(printf '%s' "$previous_image" | cut -c8-19)"
override="$directory/portfolio-release.override.yml"
set -- --project-directory "$directory" -p "$project"
saved_ifs="$IFS"; IFS=,
for config in $configs; do
  [ "$config" = "$override" ] && continue
  [ -f "$config" ] || { echo "Missing Compose config: $config" >&2; exit 1; }
  set -- "$@" -f "$config"
done
IFS="$saved_ifs"
set -- "$@" -f "$override"
echo "Portfolio service: $project/$service in $directory"
docker pull "$image"
[ "$(docker image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$image")" = "$revision" ] || {
  echo 'Image revision mismatch.' >&2; exit 1;
}
expected_image="$(docker image inspect --format '{{.Id}}' "$image")"
docker image tag "$previous_image" "$rollback_image"

# The extra Compose file pins this service only; retain it for future releases.
# The named volume keeps the article list and photos from one release to the next.
write_override() {
  cat > "$override" <<EOF
services:
  $service:
    image: "$1"
    volumes:
      - donnees:/donnees
volumes:
  donnees:
EOF
}
deployed=0
rollback() {
  code=$?
  trap - EXIT
  if [ "$code" != 0 ] && [ "$deployed" = 1 ]; then
    echo 'Verification failed; restoring previous portfolio image.' >&2
    write_override "$rollback_image"
    docker compose "$@" up -d --no-deps --pull never "$service" || true
  fi
  exit "$code"
}
# Store the validated Compose arguments in a function for the exit trap.
run_release() {
  trap 'rollback "$@"' EXIT
  write_override "$image"
  deployed=1
  docker compose "$@" up -d --no-deps --pull never "$service"
  container="$(docker compose "$@" ps -q "$service")"
  [ -n "$container" ]
  [ "$(docker inspect --format '{{.Image}}' "$container")" = "$expected_image" ]
  attempt=0
  until docker exec "$container" node -e '
    const site = "http://127.0.0.1:3000";
    const lire = async (chemin) => {
      const r = await fetch(site + chemin, { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`${chemin}: ${r.status}`);
      return r;
    };
    (async () => {
      // Every public page listed in the sitemap must answer.
      const plan = await (await lire("/sitemap.xml")).text();
      const pages = [...plan.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
      if (pages.length < 20) throw new Error(`Only ${pages.length} pages in the sitemap`);
      for (const page of pages) await lire(page);
      console.log(`${pages.length} pages answer`);
      // The article list must hold every outlet he writes for.
      const articles = await (await lire("/api/articles")).json();
      for (const media of ["DroidSoft", "Le Café du Geek", "Frandroid"]) {
        const nombre = articles.filter((a) => a.media === media).length;
        if (nombre < 10) throw new Error(`${media}: ${nombre} articles`);
        console.log(`${media}: ${nombre} articles`);
      }
    })().catch((error) => { console.error(error.message); process.exit(1); });
  '; do
    attempt=$((attempt + 1))
    [ "$attempt" -lt 6 ] || return 1
    sleep 5
  done
  echo "Portfolio deployed and verified: $revision"
}
run_release "$@"
