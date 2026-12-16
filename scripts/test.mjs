import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import worker from '../dist/server/index.js';
const tests=JSON.parse(await readFile('model/checks.json','utf8'));
const req=(path,data)=>worker.fetch(new Request('https://test.local'+path,data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}));
const model=await (await req('/api/model')).json();
assert.equal(model.samples,4000);
for(const t of tests){const res=await req('/api/predict',t.inputs);assert.equal(res.status,200);const data=await res.json();assert.equal(data.quality,t.quality);assert.ok(Math.abs(data.probabilities.bad-t.p_bad)<1e-9);}
assert.equal((await req('/api/predict',{})).status,400);
assert.equal((await req('/api/predict',{...model.examples.good,Size:999})).status,400);
assert.equal((await req('/api/predict',{...model.examples.good,Weight:'1'})).status,400);
for (const key of ['good','bad']) assert.equal((await (await req('/api/predict',model.examples[key])).json()).quality,key);
assert.equal((await req('/')).status,200);
assert.equal((await req('/apple.jpg')).status,200);
const zip=await req('/pomalab-proje.zip');assert.equal(zip.status,200);assert.equal(new Uint8Array(await zip.arrayBuffer())[0],0x50);
console.log('Passed: 10 Python parity checks, good/bad examples, input validation, home, photo and ZIP download.');
