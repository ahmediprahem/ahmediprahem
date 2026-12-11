import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectGLB,visibleLayers} from './asset-policy.mjs';
function glb(doc){const json=new TextEncoder().encode(JSON.stringify(doc));const n=Math.ceil(json.length/4)*4;const b=new ArrayBuffer(20+n);const v=new DataView(b);v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,b.byteLength,true);v.setUint32(12,n,true);v.setUint32(16,0x4e4f534a,true);new Uint8Array(b,20).fill(32);new Uint8Array(b,20,json.length).set(json);return b;}
const base={asset:{version:'2.0'},nodes:[{name:'clothed_body'}]};
test('approved node',()=>assert.deepEqual(inspectGLB(glb(base),['clothed_body']).nodes,['clothed_body']));
test('external URI rejected',()=>assert.throws(()=>inspectGLB(glb({...base,images:[{uri:'https://example.invalid/a.png'}]}),['clothed_body'])));
test('unknown node rejected',()=>assert.throws(()=>inspectGLB(glb(base),['other'])));
test('client restrictions',()=>assert.deepEqual(visibleLayers('client',['organs','skeleton','muscles']),['clothed_body','muscles']));
test('unknown role fails closed',()=>assert.deepEqual(visibleLayers('unknown',['organs']),['clothed_body']));
