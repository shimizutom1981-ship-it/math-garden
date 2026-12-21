import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {extname,resolve,sep} from 'node:path';

export const root=fileURLToPath(new URL('../',import.meta.url));
const types={'.html':'text/html;charset=utf-8','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript',
  '.glb':'model/gltf-binary','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png',
  '.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4','.md':'text/plain;charset=utf-8'};

export function serve(port=0,host='127.0.0.1'){
  const server = http.createServer(async (req,res)=>{
    try{
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const file=resolve(root,'.'+(path==='/'?'/index.html':path));
      if (!file.startsWith(root) || file.split(sep).some(p=>p.startsWith('.')) || !types[extname(file)] ||
        !['GET','HEAD'].includes(req.method)) throw Error('Invalid request');
      const info=await stat(file);
      if(!info.isFile()) throw Error('File expected');
      res.writeHead(200,{'Content-Type':types[extname(file)],'Content-Length':info.size,'Cache-Control':'no-cache'});
      if(req.method==='HEAD') res.end();
      else createReadStream(file).pipe(res);
    } catch { res.writeHead(404).end('Not found'); }
  });
  return new Promise((ok,fail)=>server.once('error',fail).listen(port,host,()=>ok(server)));
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const server=await serve(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1');
  console.log('Niwatchi at http://'+server.address().address+':'+server.address().port);
}
