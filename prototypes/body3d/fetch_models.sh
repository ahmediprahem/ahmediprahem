#!/usr/bin/env bash
# ينزّل نماذج GLB الكبيرة (لا تُحفظ في المستودع) من مصادرها الأصلية بإصدارات مثبّتة.
# Open Anatomy 3D (CC BY 4.0) — commit c050aa7b ؛ Écorché (CC BY-SA 4.0) — commit 320805e0
# Z-Anatomy للمقارنة فقط: يُولَّد بـ tools/za_export.py من Startup.blend (CC BY-SA 4.0) ولا يُستعمل في المنتج.
set -euo pipefail
cd "$(dirname "$0")/models"
OA=https://raw.githubusercontent.com/MervinR07/open-anatomy-3d/c050aa7b1bc56ceed668199b01ea017341928d7b/packages/open-anatomy-3d/models
EC=https://raw.githubusercontent.com/Charleeh/ecorche/320805e06aee51e2e6f6b22533eb2a59d43f2d4d/model
curl -fsSL -o anatomy-male.glb   "$OA/anatomy-male.glb"
curl -fsSL -o anatomy-female.glb "$OA/anatomy-female.glb"
curl -fsSL -o ecorche.meshopt.glb "$EC/ecorche.meshopt.glb"
# نسخ الهاتف الخفيفة (meshoptimizer simplify بحد خطأ 0.6% نسبي ثم ضغط meshopt)
for f in anatomy-male anatomy-female; do
  npx --yes @gltf-transform/cli@4.1.1 simplify $f.glb $f.tmp.glb --ratio 0.25 --error 0.006
  npx --yes @gltf-transform/cli@4.1.1 meshopt $f.tmp.glb $f.lite.glb && rm $f.tmp.glb
done
ls -la
