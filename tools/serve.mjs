// Production server for a plain Node host such as Render.
import {createServer} from 'node:http';
import {Readable} from 'node:stream';
import {pathToFileURL} from 'node:url';
import {localDB} from './local-db.mjs';
import worker from '../dist/server/index.js';

export function createApp(DB=localDB()){
 return createServer(async(req,res)=>{
  try{
   // Render ends HTTPS before the request gets here. Rebuild the public origin
   // so the room API's same-origin check matches what the browser sent.
   const proto=String(req.headers['x-forwarded-proto']??'http').split(',')[0].trim()==='https'?'https':'http';
   const href=proto+'://'+req.headers.host+req.url;
   const hasBody=req.method!=='GET'&&req.method!=='HEAD';
   const reply=await worker.fetch(new Request(href,{method:req.method,headers:req.headers,...(hasBody?{body:Readable.toWeb(req),duplex:'half'}:{})}),{DB});
   res.writeHead(reply.status,Object.fromEntries(reply.headers));
   res.end(Buffer.from(await reply.arrayBuffer()));
  }catch(e){
   console.error('Q-less server:',e.message);
   if(!res.headersSent)res.writeHead(500);
   res.end();
  }
 });
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.PORT)||4173;
 createApp().listen(port,'0.0.0.0',()=>console.log('Q-Less listening on port '+port));
}
