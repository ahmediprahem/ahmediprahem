import {inspectGLB} from './asset-policy.mjs';
// Deliberately restricted GLB 2.0 subset: embedded, tightly packed accessors.
export function decodeGeometry(buffer, approvedNodes){
 inspectGLB(buffer,approvedNodes);
 const v=new DataView(buffer), n=v.getUint32(12,true), offset=20+n;
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n)));
 if(offset+8>buffer.byteLength || v.getUint32(offset+4,true)!==0x004e4942) throw Error('Embedded BIN required');
 const size=v.getUint32(offset,true), start=offset+8;
 if(start+size!==buffer.byteLength || size%4 || doc.buffers?.length!==1 || !Number.isSafeInteger(doc.buffers[0].byteLength) || doc.buffers[0].byteLength<0 || doc.buffers[0].byteLength>size || size-doc.buffers[0].byteLength>3) throw Error('Invalid BIN');
 function read(i,type,allowed){
  const a=doc.accessors?.[i], b=doc.bufferViews?.[a?.bufferView];
  if(!a||!b||a.type!==type||!allowed.includes(a.componentType)||a.sparse||a.normalized||b.buffer!==0||b.byteStride!==undefined) throw Error('Unsupported accessor');
  const C={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType], width=type==='VEC3'?3:1;
  const x=b.byteOffset??0,y=a.byteOffset??0, count=a.count, bytes=count*width*C.BYTES_PER_ELEMENT;
  if(![x,y,count,b.byteLength,bytes].every(z=>Number.isSafeInteger(z)&&z>=0)||count===0||y+bytes>b.byteLength||x+b.byteLength>doc.buffers[0].byteLength||(start+x+y)%C.BYTES_PER_ELEMENT) throw Error('Accessor bounds');
  const out=new C(buffer,start+x+y,count*width).slice();
  if(out instanceof Float32Array && !out.every(Number.isFinite)) throw Error('Nonfinite geometry');
  return out;
 }
 return (doc.nodes||[]).filter(node=>node.mesh!==undefined).map(node=>{
  if(node.skin!==undefined||node.matrix||node.translation||node.rotation||node.scale||node.children?.length) throw Error('Only baked flat meshes supported');
  const mesh=doc.meshes?.[node.mesh];if(!mesh)throw Error('Missing mesh');
  return {name:node.name,primitives:mesh.primitives.map(p=>{
   if((p.mode??4)!==4)throw Error('Triangles required');
   const positions=read(p.attributes.POSITION,'VEC3',[5126]);
   const normals=p.attributes.NORMAL===undefined?null:read(p.attributes.NORMAL,'VEC3',[5126]);
   const indices=p.indices===undefined?null:read(p.indices,'SCALAR',[5121,5123,5125]);
   if(normals&&normals.length!==positions.length||indices&&(!indices.every(i=>i<positions.length/3)||indices.length%3)||!indices&&positions.length%9)throw Error('Invalid triangles');
   const morphs=(p.targets||[]).map(t=>{const delta=read(t.POSITION,'VEC3',[5126]);if(delta.length!==positions.length)throw Error('Morph size mismatch');return delta;});
   return {positions,normals,indices,morphs};
  })};
 });
}
export function blendPositions(primitive,weights){
 if(weights.length!==primitive.morphs.length||!weights.every(w=>Number.isFinite(w)&&w>=0&&w<=1))throw Error('Invalid visual weights');
 const out=primitive.positions.slice();
 for(let j=0;j<weights.length;j++)for(let i=0;i<out.length;i++)out[i]+=primitive.morphs[j][i]*weights[j];
 if(!out.every(Number.isFinite))throw Error('Invalid blended geometry');
 return out;
}
