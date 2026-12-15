#!/bin/sh
# Runs on the server: replaces the demo with the image atelier:new, or puts the previous one back if it fails.
set -eu

start() {
  docker rm -f atelier >/dev/null 2>&1 || true
  docker run -d --name atelier --restart unless-stopped --network proxy --memory 256m --cpus 1 "$1" >/dev/null
}

healthy() {
  for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
    sleep 2
    if docker exec atelier wget -q --spider http://127.0.0.1:8080/api/health 2>/dev/null; then return 0; fi
  done
  return 1
}

if start atelier:new && healthy; then
  docker tag atelier:new atelier:current
  docker image prune -f >/dev/null
  echo "The new version is online."
  exit 0
fi

echo "The new version does not respond."
docker logs --tail 30 atelier || true
if docker image inspect atelier:current >/dev/null 2>&1; then
  start atelier:current
  echo "The previous version is back online."
fi
exit 1
