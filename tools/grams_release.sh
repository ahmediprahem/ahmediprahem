#!/usr/bin/env bash
# From a Zenha checkout. No deploy, merge or push by default.
set -Eeuo pipefail
mode=${1:---check}
case "$mode" in --check|--deploy|--local) ;; *) echo 'Use --check, --local or --deploy'; exit 2;; esac
log=$(mktemp "${TMPDIR:-/tmp}/zenha-grams.XXXXXXXX")
chmod 600 "$log"
stage=setup
exec 3>&1
exec >"$log" 2>&1
trap 'code=$?; if ((code!=0)); then printf "STOP %s | log %s\n" "$stage" "$log" >&3; fi' EXIT
branch=feature/zenha-grams-v3
base=feature/coffee-reviewers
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
python3 -m py_compile build_web.py tools/grams3/*.py
for f in src/grams3/*.js src/gstudio.js src/admin_console/console.js worker/{admin,site}/index.mjs tests/grams3*;do node --check "$f";done
nodebin=(node)
if ! node -e "require('node:sqlite')";then nodebin=(npx --yes node@24);fi
for f in test_grams3.mjs grams3_host.cjs test_site.js test_admin.js test_coffee_reviewers.mjs test_athlete.js test_engine.js grams3_sim.cjs;do
 stage="$f"
 "${nodebin[@]}" "tests/$f"
done
if [[ "$mode" == --local ]];then echo "LOCAL OK | $log" >&3;exit 0;fi
stage=build
python3 build_web.py
test ! -e worker/site/public/admin.html
grep -q 'gsPaper3' worker/site/public/index.html
grep -q 'G3Admin' worker/admin/public/console/index.html
grep -q 'G3BOOT' worker/site/public/grams-v3.html
stage=browser
if ! node -e "require('playwright')"; then npm install --no-save --ignore-scripts --no-audit --no-fund playwright@1.56.0; fi
if ! node -e "require('fs').accessSync(require('playwright').chromium.executablePath())";then npx playwright install chromium;fi
for f in grams3_browser.cjs e2e_gstudio.js e2e_gstudio_v2.js e2e_exchange_v4.js;do
 stage="$f";"${nodebin[@]}" "tests/$f"
done
echo "CHECK OK | $tip | $log" >&3
if [[ "$mode" == --check ]];then exit 0;fi
stage=approved_commit
[[ "${2:-}" == "$tip" ]]
[[ "$(git ls-remote origin "refs/heads/$branch"|cut -f1)" == "$tip" ]]
[[ "$(git ls-remote origin "refs/heads/$base"|cut -f1)" == "$(git rev-parse "origin/$base")" ]]
git diff --exit-code -- src tools worker/admin/index.mjs worker/site/index.mjs
cf(){ npx --yes wrangler@4 "$@"; }
stage=snapshot
for part in admin site;do
 name=zenha-admin; if [[ "$part" == site ]];then name=hessanu;fi
 (cd "worker/$part"
 grep -Fx "name = \"$name\"" wrangler.toml
 grep -Fx 'database_id = "6711c840-e769-4f9c-92e5-177bbf6256e0"' wrangler.toml
 cf deployments list --name "$name" > "$dir/previous-$name.txt"
 test -s "$dir/previous-$name.txt"
 cf deploy --dry-run --name "$name" --keep-vars)
done
stage=additive_schema
(cd worker/admin && cf d1 execute zenha_admin --remote --file=grams.sql --yes)
stage=zenha-admin
(cd worker/admin && cf deploy --name zenha-admin --keep-vars)
stage=hessanu
(cd worker/site && cf deploy --name hessanu --keep-vars)
stage=smoke
curl -fsS --max-time 30 https://login.zenhapro.com/grams-v3.html > "$dir/served.html"
cmp worker/site/public/grams-v3.html "$dir/served.html"
echo "DEPLOY OK | $tip | snapshots $dir" >&3
