#!/usr/bin/env bash
# تجهيز بيئة اختبار محلية لفيديو «نيوترشن كوفي» (2.70 و2.71) من غير أي مفتاح حقيقي.
# الاستخدام (من جذر المستودع، بعد python3 build_web.py):  bash tests/nc-video/setup.sh /tmp/nct
# بعدها:  cd /tmp/nct && npx wrangler dev --port 8799 --test-scheduled   ثم في نافذة تانية:  node upl.js ; node sync.js ; node yt.js
# محتاج: node 20 وffmpeg وPlaywright (Chromium). R2 والـDurable Objects بيشتغلوا محلياً (miniflare).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; D="${1:-/tmp/nct}"
test -s "$ROOT/worker/site/public/nc/app.js" || { echo "شغّل python3 build_web.py الأول"; exit 1; }
mkdir -p "$D/public" "$D/vids"
cp "$ROOT/worker/site/index.mjs" "$ROOT/worker/site/nc_do.mjs" "$ROOT/worker/site/bill_site.mjs" "$D/"
cp -r "$ROOT/worker/site/public/." "$D/public/"
cp "$ROOT"/tests/nc-video/{cookie.js,sync.js,yt.js,upl.js,tr.js,st.js,ytref.js} "$D/"
# الإعدادات: نسخة من المعاينة + وضع التجربة (ملفات /nc/test مسموحة، ومهلة الحذف ٥ ثواني، والكنس لأي ملف أقدم من ٢٠ ثانية)
sed -e 's/^\[vars\]$/[vars]\nNC_DEV = "1"\nNC_VID_IDLE_MS = "5000"\nNC_VID_KEEP_MS = "20000"/' "$ROOT/worker/site/wrangler.preview.toml" > "$D/wrangler.toml"
# مفتاح جلسة للتجربة بس (cookie.js بيوقّع بيه). مفيش مفاتيح صوت: الاختبارات بتعمل route لـ /av.
printf 'SESSION_KEY=localtestkey\n' > "$D/.dev.vars"
mkdir -p "$D/public/nc/test"
[ -s "$D/public/nc/test/clip.webm" ] || ffmpeg -loglevel error -y -f lavfi -i "testsrc2=size=640x360:rate=25" -f lavfi -i "sine=frequency=330" -t 120 \
  -vf "drawtext=text='%{pts\:hms}':fontsize=60:fontcolor=white:box=1:boxcolor=black:x=20:y=20" -c:v libvpx-vp9 -b:v 300k -deadline realtime -cpu-used 8 -c:a libopus "$D/public/nc/test/clip.webm"
[ -s "$D/vids/big.webm" ] || ffmpeg -loglevel error -y -f lavfi -i "testsrc2=size=1280x720:rate=25,noise=alls=40:allf=t" -f lavfi -i "sine=frequency=440" -t 60 \
  -vf "drawtext=text='%{pts\:hms}':fontsize=90:fontcolor=white:box=1:boxcolor=black:x=40:y=40" -c:v libvpx-vp9 -b:v 2800k -deadline realtime -cpu-used 8 -c:a libopus "$D/vids/big.webm"
echo "جاهز في $D"
