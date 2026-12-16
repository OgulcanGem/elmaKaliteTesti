import { predict, publicInfo, validate } from '../backend/inference.js';
import MODEL from '../model/model.json' with { type: 'json' };
// These assets are embedded by scripts/build.mjs.
const HTML = '__FRONTEND_HTML__';
const IMAGE = '__APPLE_IMAGE__';
const DOWNLOAD = '__PROJECT_DOWNLOAD__';
const json = (payload,status=200)=>new Response(JSON.stringify(payload),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const bytes = base64=>Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
export default {
  async fetch(request) {
    const {pathname}=new URL(request.url);
    if(request.method==='GET'){
      if(pathname==='/') return new Response(HTML,{headers:{'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff'}});
      if(pathname==='/apple.jpg') return new Response(bytes(IMAGE),{headers:{'Content-Type':'image/jpeg','Cache-Control':'public,max-age=86400'}});
      if(pathname==='/pomalab-proje.zip') return new Response(bytes(DOWNLOAD),{headers:{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="pomalab-proje.zip"'}});
      if(pathname==='/api/health') return json({status:'ok',model:'RBF SVC'});
      if(pathname==='/api/model') return json(publicInfo(MODEL));
    }
    if(pathname==='/api/predict'){
      if(request.method!=='POST') return json({error:'POST metodu kullanın.'},405);
      if(!request.headers.get('content-type')?.includes('application/json')) return json({error:'Content-Type application/json olmalı.'},415);
      let data;
      try{
        const raw=await request.text();
        if(raw.length>10000)return json({error:'İstek çok büyük.'},413);
        data=JSON.parse(raw);
      }catch{return json({error:'Geçersiz JSON.'},400);}
      const invalid=validate(MODEL,data);
      if(invalid) return json(invalid,400);
      return json(predict(MODEL,data));
    }
    return json({error:'Sayfa bulunamadı.'},404);
  }
};
