#!/usr/bin/env bash
# تجهيز بيئة اختبار محلية لـ«وضع الجلسة» (2.72) من غير أي مفتاح حقيقي.
# الاستخدام (من جذر المستودع، بعد python3 build_web.py):  bash tests/nc-session/setup.sh /tmp/nst
# بعدها:  cd /tmp/nst && npx wrangler dev --port 8798   ثم في نافذة تانية:  node flow.js
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; D="${1:-/tmp/nst}"
test -s "$ROOT/worker/site/public/nc/app.js" || { echo "شغّل python3 build_web.py الأول"; exit 1; }
mkdir -p "$D/public"
cp "$ROOT/worker/site/index.mjs" "$ROOT/worker/site/nc_do.mjs" "$ROOT/worker/site/nc_ses.mjs" "$D/"
cp -r "$ROOT/worker/site/public/." "$D/public/"
cp "$ROOT"/tests/nc-video/cookie.js "$D/"; cp "$ROOT"/tests/nc-session/*.js "$D/"
sed -e 's/^\[vars\]$/[vars]\nNC_DEV = "1"/' "$ROOT/worker/site/wrangler.preview.toml" > "$D/wrangler.toml"
printf 'SESSION_KEY=localtestkey\n' > "$D/.dev.vars"      # مفتاح تجربة بس
echo "جاهز في $D"
