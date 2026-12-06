# الاستعمال: ZA_BLEND=.../Z-Anatomy/Startup.blend OUT=... python3.11 za_export.py [-- full]
import bpy, bmesh, mathutils, sys, os
OUT = os.environ.get('OUT', '.')
bpy.ops.wm.open_mainfile(filepath=os.environ['ZA_BLEND'], load_ui=False)
dg=bpy.context.evaluated_depsgraph_get()
# Z-Anatomy (Z-up, front -Y) -> OA3D male (Y-up, front +Z): translation fitted on liver+stomach bboxes,
# +1 cm forward so the omentum lies in front of the OA3D intestines (anterior to them, as in anatomy)
T=mathutils.Matrix(((1,0,0,0),(0,0,1,0.0096),(0,-1,0,0.012),(0,0,0,1)))
SYS={'1: Skeletal system':'skeleton','4: Muscular system':'muscles','8: Visceral systems':'organs'}
def grab(o):
    e=o.evaluated_get(dg); me=bpy.data.meshes.new_from_object(e)
    me.transform(T@o.matrix_world); return me
def build(target, names_by_sys, ratio, out):
    sc=bpy.data.scenes.new('X'); 
    for sysname, objs in names_by_sys.items():
        root=bpy.data.objects.new(sysname,None); sc.collection.objects.link(root)
        for o in objs:
            me=grab(o)
            if len(me.polygons)<8: continue
            if ratio<1:
                bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
            no=bpy.data.objects.new(sysname+'|'+o.name,me); no.parent=root; sc.collection.objects.link(no)
            if ratio<1 and len(me.polygons)>300:
                m=no.modifiers.new('d','DECIMATE'); m.ratio=ratio
    with bpy.context.temp_override(scene=sc):
        bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_active_scene=True, export_apply=True, export_materials='NONE', export_normals=True, export_texcoords=False, export_yup=False)
    print('wrote',out)
om=bpy.data.objects['Greater omentum']; lom=bpy.data.objects['Lesser omentum']
build(None,{'fat':[om,lom]},1.0,os.path.join(OUT, 'za_omentum_raw.glb'))
if len(sys.argv)>1 and sys.argv[-1]=='full':
    by={}
    for cname,key in SYS.items():
        seen=set(); L=[]
        for o in bpy.data.collections[cname].all_objects:
            if o.type!='MESH' or o.name in seen or o.name[-2:] in ('.j','.i','.t'): continue
            seen.add(o.name); L.append(o)
        by[key]=L
        print(key,len(L))
    build(None,by,0.12,os.path.join(OUT, 'za_compare_raw.glb'))
