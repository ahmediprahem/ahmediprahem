// Zenha Body lab: offline GLB preflight, not a renderer or clinical engine.
export const layers = Object.freeze(["clothed_body","muscles","subcutaneous_fat","visceral_fat","organs","skeleton"]);
export function inspectGLB(buffer, approvedNodes) {
  if (!(buffer instanceof ArrayBuffer) || buffer.byteLength < 20) throw new Error("Invalid GLB");
  const v = new DataView(buffer);
  if (v.getUint32(0,true)!==0x46546c67 || v.getUint32(4,true)!==2 || v.getUint32(8,true)!==buffer.byteLength) throw new Error("Invalid GLB header");
  const n=v.getUint32(12,true);
  if(n%4 || n>buffer.byteLength-20 || v.getUint32(16,true)!==0x4e4f534a) throw new Error("Invalid JSON chunk");
  const doc=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(new Uint8Array(buffer,20,n)));
  if(doc.asset?.version!=="2.0") throw new Error("Unsupported asset version");
  // No external buffers or textures, including data URIs in this lab.
  for(const item of [...(doc.buffers||[]),...(doc.images||[])]) if("uri" in item) throw new Error("External resource forbidden");
  if((doc.extensionsUsed||[]).length || (doc.extensionsRequired||[]).length) throw new Error("Extensions require review");
  if(!Array.isArray(approvedNodes) || !approvedNodes.length) throw new Error("Reviewed node allowlist required");
  const allowed=new Set(approvedNodes);
  const names=(doc.nodes||[]).map(x=>x.name);
  if(!names.length || new Set(names).size!==names.length || names.some(x=>typeof x!=="string" || !allowed.has(x))) throw new Error("Unreviewed or duplicate node");
  return {bytes:buffer.byteLength,nodes:names,meshCount:(doc.meshes||[]).length};
}
// Node names cannot establish modesty: every mesh and morph extreme needs
// visual review before release. This module performs no network requests.
export function visibleLayers(role, requested=[]) {
  const permitted=role==="specialist"?layers:role==="client"?layers.filter(x=>x!=="organs"&&x!=="skeleton"):["clothed_body"];
  return [...new Set(["clothed_body",...requested.filter(x=>permitted.includes(x))])];
}
