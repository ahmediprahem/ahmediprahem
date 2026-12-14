# إدارة مراجعِي زنها كوفي

لوحة المالك ← المنتج ← مراجعو المكتبة، أو /console/#rv. للمالك والمدير. ابحث بالاسم أو البريد، طابق الحساب، واختر المكتبة فقط أو المكتبة والمجتمع. راجع سجل التدقيق. سحب الصلاحية لا يحذف المساهمات ويُطبّق على الطلب التالي. افتح المكتبة مجددًا لتحديث التبويب. لا يمنح التعيين حق دخول الإدارة. يوقف انتهاء الترخيص الوصول حتى التجديد. حذف الحساب يلغي التعيين. قاعدة المراجعين مستقلة عن نسخ إعدادات الإدارة.

## Release after approval only
Use a clean worktree of feature/coffee-reviewers. Stop if production has advanced beyond effeff4 or the admin service has newer changes. Confirm Cloudflare Access still covers zenha-admin. This installation reported NC_LIBRARY_REVIEWERS unset. If a legacy list exists, reconcile it before rollout. Legacy emails with no database row retain both scopes and are absent from the console counters. A revoked row overrides that list.

Run with Node 24 and existing build dependencies
```sh
set -eu
bash tools/coffee_release.sh --local
node tests/test_admin.js
node tests/test_coffee_reviewers.mjs
python3 build_web.py
grep -q 'coffee-reviewers' worker/admin/public/console/index.html
test ! -e worker/site/public/admin.html
if grep -q 'coffee-reviewers' worker/site/public/index.html; then exit 1; fi
(cd worker/site && npx wrangler@4 deployments list && npx wrangler@4 d1 execute zenha_admin --remote --file=nc_library.sql --yes && npx wrangler@4 deploy --keep-vars)
(cd worker/admin && npx wrangler@4 deployments list && npx wrangler@4 deploy --keep-vars)
```
Record both prior version IDs. Verify health and the console behind Access. No automatic assignment. Roll back both Workers to their previous versions if needed, keep the additive table, and ensure the old environment list is empty. Do not run coffee_release.sh --deploy here, it targets the earlier branch.

## QA 
- Live public entry and incomplete guest invitation rendered. No authenticated production session. No live calls or paid inference.
- Isolated UI preview before reviewer changes passed coffee2_ui (37 checks per width at 390 and 1280), coffee2_room (13 with a mocked transport), nc_library_browser (14 at 390).
- Local console with fictional accounts at 390 and 1280 exercised search, assignment, upgrade and revoke. Database tests cover permissions, optimistic update, stale role, ineligible accounts, scoped access, audit and deletion. Full build required on deployment checkout.
- Remaining live acceptance with authorized test accounts: submit a link, verify only reviewer sees it, approve, verify second specialist sees published link, revoke, retry with open page. Verify voice, shared PDF page, annotations, whiteboard, reconnect and AI in a two-device session.
- Priorities: paginate pending community posts independently of the newest 250 posts. Give contributors a reason for rejection and a revision path. Show the latest successful backup and recovery status. Make the guest invitation message distinguish a missing invitation from the specialist entrance.
