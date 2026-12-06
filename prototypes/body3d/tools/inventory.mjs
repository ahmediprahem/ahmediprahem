import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
for (const f of process.argv.slice(2)) {
  const doc = await io.read(f); const root = doc.getRoot();
  const tri = (m) => m.listPrimitives().reduce((s, p) => s + (p.getIndices() ? p.getIndices().getCount() / 3 : p.getAttribute('POSITION').getCount() / 3), 0);
  const per = {};
  const walk = (n, top) => { const m = n.getMesh(); if (m) { per[top] = per[top] || { n: 0, t: 0 }; per[top].n++; per[top].t += tri(m); } n.listChildren().forEach((c) => walk(c, top)); };
  const scene = root.listScenes()[0];
  for (const r of scene.listChildren()) for (const c of r.listChildren()) walk(c, c.getName());
  let T = 0; for (const k in per) T += per[k].t;
  console.log('==', f.split('/').pop(), 'tris', Math.round(T), JSON.stringify(Object.fromEntries(Object.entries(per).map(([k, v]) => [k, v.n + ' / ' + Math.round(v.t)]))));
}
