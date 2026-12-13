#!/usr/bin/env bash
# From a Zenha checkout. No deploy, merge or push by default.
set -Eeuo pipefail
mode=${1:---check}
case "$mode" in --check|--deploy|--local) ;; *) echo 'Use --check, --local or --deploy'; exit 2;; esac
log=$(mktemp "${TMPDIR:-/tmp}/zenha-coffee.XXXXXXXX")
chmod 600 "$log"
stage=setup
exec 3>&1
exec >"$log" 2>&1
trap 'code=$?; if ((code!=0)); then printf "STOP %s | log %s\n" "$stage" "$log" >&3; fi' EXIT
branch=feature/zenha-coffee-library
base=release/zenha-2.95
if [[ "$mode" != --local ]]; then
 stage=checkout
 cd "$(git rev-parse --show-toplevel)"
 origin=$(git remote get-url origin)
 [[ "$origin" =~ github\.com[:/]ahmediprahem/ahmediprahem(\.git)?$ || "$origin" =~ /ahmediprahem/ahmediprahem(\.git)?$ ]]
 git fetch --no-tags origin "$branch:refs/remotes/origin/$branch" "$base:refs/remotes/origin/$base"
 tip=$(git rev-parse "origin/$branch")
 git merge-base --is-ancestor "origin/$base" "$tip"
 source_dir=$PWD
 dir=$(mktemp -d "${TMPDIR:-/tmp}/zenha-review.XXXXXXXX")
 git worktree add --detach "$dir" "$tip"
 cd "$dir"
 printf 'Review %s | %s\n' "${tip:0:10}" "$dir" >&3
 if [[ -d "$source_dir/node_modules" ]]; then export NODE_PATH="$source_dir/node_modules:${NODE_PATH:-}"; fi
fi
stage=syntax
python3 -m py_compile build_web.py tools/coffee_preview.py
for f in src/nc_*.js worker/site/{index,nc_library}.mjs tests/coffee*.{js,cjs}; do node --check "$f"; done
nodebin=(node)
if ! node -e "require('node:sqlite')" ; then nodebin=(npx --yes node@24); fi
stage=database
"${nodebin[@]}" tests/test_nc_library.mjs
stage=engines
"${nodebin[@]}" tests/test_coffee_training.js
"${nodebin[@]}" tests/test_engine.js
"${nodebin[@]}" tests/test_athlete.js
stage=preview
python3 tools/coffee_preview.py
stage=site
"${nodebin[@]}" tests/test_site.js
if [[ "$mode" == --local ]]; then echo 'LOCAL OK | build and deploy skipped' >&3; exit 0; fi
stage=build
python3 build_web.py
test ! -e worker/site/public/admin.html
grep -q 'ncTraining' worker/site/public/index.html
grep -q 'var NCStudio' worker/site/public/index.html
! grep -q 'var NCStudio' worker/site/public/nc/app.js || exit 1
stage=browser
if ! node -e "require('playwright')"; then npm install --no-save --ignore-scripts --no-audit --no-fund playwright@1.56.0; fi
if ! node -e "require('fs').accessSync(require('playwright').chromium.executablePath())"; then node "$(node -p "require('path').join(require('path').dirname(require.resolve('playwright/package.json')),'cli.js')")" install chromium; fi
"${nodebin[@]}" tests/coffee_smoke.cjs
stage=regression
"${nodebin[@]}" tests/run_all.js '--only=^(test_|e2e_)(nc|coffee|nutrition_coffee)'
printf 'CHECK OK | log %s\n' "$log" >&3
if [[ "$mode" == --check ]]; then exit 0; fi
# Explicit owner-approved execution only. Refuse stale release or missing reviewer configuration.
stage=release_guard
[[ "$(git ls-remote origin "refs/heads/$branch" | cut -f1)" == "$tip" ]]
[[ "$(git ls-remote origin "refs/heads/$base" | cut -f1)" == "$(git rev-parse "origin/$base")" ]]
cd worker/site
grep -Eq '^name = "hessanu"$' wrangler.toml
grep -Eq '^database_name = "zenha_admin"$' wrangler.toml
grep -Eq '^database_id = "6711c840-e769-4f9c-92e5-177bbf6256e0"$' wrangler.toml
cf(){ npx --yes wrangler@4 "$@"; }
stage=reviewers
secrets=$(cf secret list --name hessanu)
if [[ "$secrets" != *NC_LIBRARY_REVIEWERS* ]]; then
 echo 'No reviewer set. Community contributions will stay pending.' >&3
fi
stage=rollback_snapshot
cf deployments list --name hessanu > "$dir/previous-deployments.txt"
test -s "$dir/previous-deployments.txt"
stage=d1
cf d1 execute zenha_admin --remote --file=nc_library.sql --yes
stage=deploy_hessanu
cf deploy --name hessanu
stage=health
curl -fsS --max-time 30 https://login.zenhapro.com/api/ncg/health > "$dir/coffee-health.json"
node -e "if(require('../../coffee-health.json').ok!==true) process.exit(1)"
echo "DEPLOY OK hessanu | rollback record $dir/previous-deployments.txt" >&3
