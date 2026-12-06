# زنها بودي 3D — نموذج أولي مستقل

مقارنة مصادر التشريح المفتوحة (Open Anatomy 3D، Écorché، Z-Anatomy) بعارض Three.js + GLB. ليس جزءاً من النظام الحالي.
الدراسة والاختيار: `docs/body3d_sources_AR.md` · التراخيص: `models/LICENSES.md`.

```bash
./fetch_models.sh            # ينزّل النماذج الكبيرة ويولّد نسخ الهاتف
npx http-server -p 8765 .    # أي خادم ملفات ثابتة، ثم افتح http://localhost:8765
node ../../tests/e2e_body3d.js
```

- `za_compare.glb` (مقارنة فقط) و`za_omentum.glb`: `tools/za_export.py` يحتاج `bpy` (Python 3.11) و`Startup.blend` من Z-Anatomy.
- `?mobile=1` يفرض الوضع الخفيف؛ `?src=ec` يبدأ بمصدر معيّن.
