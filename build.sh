#!/usr/bin/env bash
# Builds the private site (with the letter books, see private/scripts/encrypt-books.mjs),
# encrypts it into public/static/vault.json,
# then builds the public site into docs/ (what GitHub Pages serves).
set -euo pipefail
cd "$(dirname "$0")"

if [[ -z "${MUZZY_PASSWORD:-}" ]]; then
	read -rsp "Password: " MUZZY_PASSWORD; echo
	read -rsp "Repeat password: " confirm; echo
	[[ "$MUZZY_PASSWORD" == "$confirm" ]] || { echo "Passwords don't match" >&2; exit 1; }
fi
export MUZZY_PASSWORD

for app in private public; do
	[[ -d "$app/node_modules" ]] || npm --prefix "$app" install
done

echo "==> Building private"
npm --prefix private run books   # the letter books: encrypted PDFs + their keys (src/books.js)
npm --prefix private run songs   # the songs list (src/songs.js), from what slowly/download-links.mjs saved
npm --prefix private run build
npm --prefix private run encrypt

echo "==> Building public"
npm --prefix public run build
