from pathlib import Path
import json,base64,gzip
src=Path(__file__).resolve().parents[2]/'src'
g=src/'grams3'
def read(p):return p.read_text(encoding='utf8')
def js(obj):return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
def admin():
    data=json.loads(gzip.decompress(base64.b64decode(read(g/'catalog.b64'))))
    data['orig']={f['id']:f for f in json.loads(read(src/'athlete.json'))['foods']}
    return 'window.G3CAT='+js(data)+';\n'+read(g/'admin.js')+'\n'
def render(css,icon):
    d=json.loads(read(src/'athlete.json'))
    d['activity']=json.loads(read(src/'data.json'))['settings']['activity']
    eng=read(src/'athlete.js')+'\n'+read(src/'icons_lucide.js')+'\nconst D='+js(d)+';\n'
    code='/*G3BOOT*/\n'+read(g/'tools.js')+'\n'+read(g/'kitchen.js')+'\n'+read(g/'paper.js')      # 3.06: مطبخ الورقة V8.1 بين الأدوات والورقة
    code=code.replace('SCREEN_DATA','['+','.join('"data:image/webp;base64,'+read(g/('screen%d.b64'%j)).strip()+'"' for j in range(10))+']')
    return read(g/'index.tpl').replace('</style>',read(g/'kitchen.css')+'</style>',1).replace('FONTS_HERE',css).replace('LOGO_HERE','data:image/png;base64,'+base64.b64encode(icon).decode()).replace('ENGINE_HERE',eng).replace('JS_HERE',code)
