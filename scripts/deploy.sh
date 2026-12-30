#!/usr/bin/env bash
set -euo pipefail

# Builds the site and publishes dist/ to the gh-pages branch,
# which is the branch GitHub Pages serves the site from.

BRANCH=gh-pages
npm run build
cp dist/index.html dist/404.html

# A real file for each project page, so a shared link answers 200 instead of
# falling back to 404.html (which works in a browser but breaks link previews).
node -p 'const c = require("./src/content.json"); [...c.projects, ...c.universityProjects].map((p) => p.id).join("\n")' |
  while read -r id; do
    mkdir -p "dist/projects/$id"
    cp dist/index.html "dist/projects/$id/index.html"
  done
cp dist/index.html dist/projects/index.html
# the same for each published blog post (src/blog/drafts/ is never published),
# with its own title and description for search engines and link previews
for post in src/blog/*.md; do
  [ -e "$post" ] || continue
  mkdir -p "dist/blog/$(basename "$post" .md)"
  node scripts/post-page.mjs "$post" > "dist/blog/$(basename "$post" .md)/index.html"
done

WORKTREE="$(mktemp -d)"
cleanup() {
  git worktree remove --force "$WORKTREE" 2>/dev/null || true
}
trap cleanup EXIT

git fetch origin "$BRANCH"
git worktree prune
git worktree add --force "$WORKTREE" "$BRANCH"

find "$WORKTREE" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R dist/. "$WORKTREE"/

git -C "$WORKTREE" add -A
if git -C "$WORKTREE" diff --cached --quiet; then
  echo "Nothing new to publish."
  exit 0
fi

git -C "$WORKTREE" commit -m "deploy: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
git -C "$WORKTREE" push origin "$BRANCH"
echo "Published to the $BRANCH branch."
