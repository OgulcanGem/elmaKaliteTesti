import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {deflateRawSync} from 'node:zlib';
const files=['.gitignore','.github/workflows/ci.yml','README.md','package.json','train.py','requirements.txt','frontend/index.html','frontend/apple.jpg','backend/inference.js','model/model.json','model/checks.json','data/apple_quality.csv','worker/index.js','scripts/build.mjs','scripts/local-server.mjs','scripts/test.mjs'];
function crc32(buf){let c=0xffffffff;for(const b of buf){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
async function sourceZip(){
  const parts=[],central=[];let offset=0;
  for(const file of files){
    const name=Buffer.from('pomalab/'+file),data=await readFile(file),compressed=deflateRawSync(data),crc=crc32(data);
    const l=Buffer.alloc(30);
    l.writeUInt32LE(0x04034b50); l.writeUInt16LE(20,4);l.writeUInt16LE(8,8);l.writeUInt16LE(0x21,12);l.writeUInt32LE(crc,14);l.writeUInt32LE(compressed.length,18);l.writeUInt32LE(data.length,22);l.writeUInt16LE(name.length,26);
    parts.push(l,name,compressed);
    const c=Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(8,10);c.writeUInt16LE(0x21,14);c.writeUInt32LE(crc,16);c.writeUInt32LE(compressed.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(name.length,28);c.writeUInt32LE(offset,42);
    central.push(c,name);offset+=l.length+name.length+compressed.length;
  }
  const dir=Buffer.concat(central),end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(dir.length,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...parts,dir,end]);
}
let source=await readFile('worker/index.js','utf8');
const inf=(await readFile('backend/inference.js','utf8')).replaceAll('export function ','function ');
const model=await readFile('model/model.json','utf8');
const html=await readFile('frontend/index.html','utf8'),img=await readFile('frontend/apple.jpg');
const zip=await sourceZip();
source=source.replace(/^import .*inference.*;$/m,()=>inf).replace(/^import MODEL .*;$/m,()=> 'const MODEL = '+model+';');
source=source.replace("'__FRONTEND_HTML__'",()=>JSON.stringify(html)).replace("'__APPLE_IMAGE__'",()=>JSON.stringify(img.toString('base64'))).replace("'__PROJECT_DOWNLOAD__'",()=>JSON.stringify(zip.toString('base64')));
await rm('dist',{recursive:true,force:true});
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',source);
try { const manifest=await readFile('.openai/hosting.json');await mkdir('dist/.openai',{recursive:true});await writeFile('dist/.openai/hosting.json',manifest); } catch(e){if(e.code!=='ENOENT')throw e;}
console.log('Built server and source archive');
