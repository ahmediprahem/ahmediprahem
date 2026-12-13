"""2.95 مقارنة لقطات المرجع بالتنفيذ: صورة واحدة (المرجع | التنفيذ | الاختلاف) ونسبة البكسلات المختلفة.
الاستعمال: python3 tools/diff_shots.py <مجلد اللقطات>  — يقرأ *_ref.png و*_impl.png ويكتب *_cmp.png وdiff.json"""
import sys, os, json, glob
from PIL import Image, ImageChops, ImageDraw

d = sys.argv[1]; out = {}
for ref in sorted(glob.glob(os.path.join(d, '*_ref.png'))):
    imp = ref.replace('_ref.png', '_impl.png')
    if not os.path.exists(imp):
        continue
    a, b = Image.open(ref).convert('RGB'), Image.open(imp).convert('RGB')
    w, h = max(a.width, b.width), max(a.height, b.height)
    A = Image.new('RGB', (w, h), 'white'); A.paste(a, (0, 0))
    B = Image.new('RGB', (w, h), 'white'); B.paste(b, (0, 0))
    diff = ImageChops.difference(A, B).convert('L').point(lambda v: 255 if v > 24 else 0)
    pct = round(100.0 * sum(1 for v in diff.getdata() if v) / (w * h), 2)
    red = Image.new('RGB', (w, h), (230, 40, 60)); mix = Image.blend(B, Image.new('RGB', (w, h), 'white'), 0.6); mix.paste(red, (0, 0), diff)
    pad, top = 16, 40
    C = Image.new('RGB', (w * 3 + pad * 4, h + top + pad), (245, 246, 248)); dr = ImageDraw.Draw(C)
    for i, (img, t) in enumerate([(A, 'reference'), (B, 'implementation'), (mix, 'diff %.2f%%' % pct)]):
        x = pad + i * (w + pad); C.paste(img, (x, top)); dr.text((x, 12), t, fill=(20, 30, 60))
    name = os.path.basename(ref).replace('_ref.png', '')
    C.save(os.path.join(d, name + '_cmp.png'), optimize=True); out[name] = pct
json.dump(out, open(os.path.join(d, 'diff.json'), 'w'), indent=1)
for k, v in out.items():
    print('%-22s %6.2f%%' % (k, v))
