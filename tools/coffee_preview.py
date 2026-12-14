"""Build an offline Coffee review page from the same modules as Zenha Pro."""
import ast
import base64
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
def R(p):
    return (root / 'src' / p).read_text(encoding='utf-8')

tree = ast.parse((root / 'build_web.py').read_text(encoding='utf-8'))
for part in tree.body:
    if isinstance(part, ast.Assign) and getattr(part.targets[0], 'id', '') in ('NC_JS','RANGES'):
        globals()[part.targets[0].id] = ast.literal_eval(part.value)
    if isinstance(part, ast.FunctionDef) and part.name=='nc_scope':
        exec(compile(ast.Module(body=[part],type_ignores=[]),'build_web.py','exec'))

files = NC_JS + ('nc_articles.js','nc_library.js','nc_sources.js','nc_training.js','nc_studio.js')
js = 'window.DATA='+R('data.json')+';window.ATHLETE='+R('athlete.json')+';\n'+'\n'.join(R(f) for f in ('engine.js','athlete.js')+files)
css = nc_scope(R('nc.css')+R('nc_kit.css'))+nc_scope(R('nc_library.css')+R('nc_studio.css'))
css += '#nc .ncwrap{max-width:1160px;width:94%}#nc .ncscroll{height:100%;overflow:auto}#nc .ncbrand{min-width:0}'
for lang,chars in RANGES.items():
    data=(root/'assets'/'fonts'/('nc-alexandria-'+lang+'-wght.woff2')).read_bytes()
    css+="@font-face{font-family:'NC Alexandria';font-weight:100 900;src:url(data:font/woff2;base64,"+base64.b64encode(data).decode()+");unicode-range:"+chars+"}"
fake="""
NCX.preview=true;
ncApi=function(m,p,b){
 if(p==='/rooms'&&m==='GET')return Promise.resolve({rooms:[]});
 return Promise.reject(Error('المعاينة محلية. الغرف المباشرة متاحة من داخل زنها.'));
};
ncGo=function(h){ncOpen(h);};
NCA.close=function(){ncGo('#nc');};
NCA.link=function(){ncToast('روابط الدعوة متاحة في التطبيق المتصل');};
NCA.cwGo=function(){ncToast('المعاينة محلية. لم يتم إنشاء غرفة');};
ncOpen('#nc');
"""
html = """<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; object-src 'none'; frame-src 'none'; img-src data: blob:; media-src blob:; font-src data:">
<title>Zenha Coffee 2</title><style>body{margin:0}#nc{left:0;right:0;top:0;bottom:0}"""+css+'</style><body><script>'+js+'\n'+fake
Path('Zenha-Coffee-2.html').write_text(html+'</script></body></html>',encoding='utf-8')
