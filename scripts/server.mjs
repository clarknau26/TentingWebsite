import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {update} from './refresh.mjs';
const root=fileURLToPath(new URL('../public/',import.meta.url));
let running,last=null,lastAt=0;
function requestUpdate(){
 if(!running&&Date.now()-lastAt>60000)running=update().then(d=>{last=d;lastAt=Date.now();return d;}).finally(()=>{running=null;});
 return running||Promise.resolve(last);
}
const timer=setInterval(()=>requestUpdate().catch(e=>console.error('Scheduled refresh failed:',e.message)),6*60*60*1000);
timer.unref();
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return;}
  if(pathname==='/api/refresh'){
   const data=await requestUpdate();if(!data){res.writeHead(503);res.end('No snapshot');return;}
   res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(req.method==='HEAD'?'':JSON.stringify(data));return;
  }
  const file=pathname==='/data/latest.json'?fileURLToPath(new URL('../data/latest.json',import.meta.url)):path.resolve(root,'.'+decodeURIComponent(pathname==='/'?'/index.html':pathname));
  if(pathname!=='/data/latest.json'&&!file.startsWith(root)){res.writeHead(403);res.end();return;}
  const body=await fs.readFile(file),ext=path.extname(file);
  const mime={'.html':'text/html; charset=utf-8','.json':'application/json','.js':'text/javascript','.css':'text/css'}[ext]||'application/octet-stream';
  res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?'':body);
 }catch{res.writeHead(404);res.end('Not found');}
});
server.listen(Number(process.env.PORT||8765),'0.0.0.0',()=>console.log('Study site on http://localhost:'+server.address().port));
