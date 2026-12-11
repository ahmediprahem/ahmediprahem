"""Run: blender -b reviewed.blend -P prepare_assets.py -- output.glb
Input must contain one visually reviewed, clothed mesh named clothed_body.
No network, no clinical calculations. Requires Blender only at build time.
"""
import bpy
import sys
from pathlib import Path

args = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
if len(args) != 1:
    raise SystemExit("Provide output GLB path")
out = Path(args[0]).resolve()
if out.suffix.lower() != ".glb":
    raise ValueError("GLB required")
obj = bpy.data.objects.get("clothed_body")
if obj is None or obj.type != "MESH" or obj.parent or obj.modifiers:
    raise ValueError("Provide a standalone baked clothed_body mesh")
from mathutils import Matrix
if any(abs(obj.matrix_world[i][j]-Matrix.Identity(4)[i][j])>1e-6 for i in range(4) for j in range(4)):
    raise ValueError("Apply transforms before export")
if obj.data.shape_keys and not obj.data.shape_keys.use_relative:
    raise ValueError("Relative shape keys required")
bpy.ops.object.select_all(action="DESELECT")
obj.hide_set(False)
obj.select_set(True)
bpy.context.view_layer.objects.active = obj
bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", use_selection=True, export_materials="NONE", export_morph=True, export_morph_normal=False, export_animations=False, export_skins=False, export_yup=True)
if out.stat().st_size > 25*1024*1024:
    out.unlink()
    raise ValueError("Asset exceeds lab size budget")
print("Exported candidate; visual and license review still required:", out)
