import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from './serve.mjs';
const faces=['MMLLBY','VFGKPP','HHNNRR','DFRLLW','RRDLGG','XKBSZN','WHHTTP','CCBTJD','CCMTTS','OIINNY','AEIOUU','AAEEOO'];
const board=faces.map((f,id)=>({id,letter:f[0],x:(id%4)*60,y:Math.floor(id/4)*60}));
test('rooms work behind an HTTPS proxy and still reject other sites',async t=>{
 const app=createApp();
 await new Promise(done=>app.listen(0,'127.0.0.1',done));
 t.after(()=>app.close());
 const host='127.0.0.1:'+app.address().port;
 const post=(body,origin)=>fetch('http://'+host+'/api/room',{method:'POST',headers:{'Content-Type':'application/json','X-Forwarded-Proto':'https',Origin:origin},body:JSON.stringify(body)});
 const created=await post({op:'create',name:'A',board},'https://'+host);
 assert.equal(created.status,200);
 const {code}=await created.json();
 const joined=await post({op:'join',name:'B',code},'https://'+host);
 assert.equal(joined.status,200);
 assert.equal((await joined.json()).peers.length,2);
 assert.equal((await post({op:'create',name:'A',board},'https://example.com')).status,403);
});
