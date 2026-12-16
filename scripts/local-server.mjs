import http from 'node:http';
import worker from '../dist/server/index.js';
const port=Number(process.env.PORT||3000);
const host=process.env.HOST||'127.0.0.1';
http.createServer(async(req,res)=>{
  try{
    const body = req.method==='GET'||req.method==='HEAD'?undefined:await new Promise((resolve,reject)=>{const chunks=[];let size=0;req.on('data',c=>{size+=c.length;if(size<=10000)chunks.push(c);});req.on('end',()=>resolve(size>10000?' '.repeat(10001):Buffer.concat(chunks)));req.on('error',reject);});
    const request=new Request('http://localhost:'+port+req.url,{method:req.method,headers:req.headers,...(body!==undefined?{body}:{})});
    const response=await worker.fetch(request);
    res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
  }catch(error){console.error(error);res.writeHead(500);res.end('Internal server error');}
}).listen(port,host,()=>console.log('PomaLab: http://localhost:'+port));
