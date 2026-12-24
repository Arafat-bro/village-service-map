const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json'}});
const auth=(req,env)=>req.headers.get('x-admin-token')===env.ADMIN_TOKEN;
export async function onRequest({request,env,params}){
 const path=(params.path||[]).join('/'),method=request.method;
 if(!env.DB)return json({error:'D1 binding DB missing'},500);
 if(method==='GET'&&path==='places'){const {results}=await env.DB.prepare("SELECT * FROM places WHERE status='approved' ORDER BY featured DESC,id DESC").all();return json(results)}
 if(method==='POST'&&(path==='places'||path==='businesses'||path==='takedown')){const b=await request.json();const table=path==='places'?'places':path;await env.DB.prepare(`INSERT INTO ${table}(name,category,area,phone,lat,lng,note,status) VALUES(?,?,?,?,?,?,?,'pending')`).bind(b.name||'',b.category||b.plan||'',b.area||'',b.phone||'',+b.lat||null,+b.lng||null,b.note||b.owner||'').run();return json({ok:true},201)}
 if(!auth(request,env))return json({error:'unauthorized'},401);
 if(method==='GET'&&path==='admin'){const out={};for(const t of['places','businesses','payments','notices','prices'])out[t]=(await env.DB.prepare(`SELECT * FROM ${t} ORDER BY id DESC`).all()).results;return json(out)}
 if(method==='POST'&&path==='admin/update'){const b=await request.json();await env.DB.prepare(`UPDATE ${b.table} SET status=?,featured=? WHERE id=?`).bind(b.status,b.featured?1:0,b.id).run();return json({ok:true})}
 if(method==='POST'&&path==='admin/delete'){const b=await request.json();await env.DB.prepare(`DELETE FROM ${b.table} WHERE id=?`).bind(b.id).run();return json({ok:true})}
 if(method==='POST'&&path==='admin/payment'){const b=await request.json();await env.DB.prepare("INSERT INTO payments(business,amount,method,trx,status) VALUES(?,?,?,?,?)").bind(b.business,+b.amount,b.method,b.trx,b.status||'paid').run();return json({ok:true},201)}
 if(method==='GET'&&path.startsWith('export/')){const table=path.split('/')[1],format=path.split('/')[2];const {results}=await env.DB.prepare(`SELECT * FROM ${table}`).all();if(format==='json')return json(results);const keys=Object.keys(results[0]||{id:''});const csv=[keys.join(','),...results.map(r=>keys.map(k=>`"${String(r[k]??'').replaceAll('"','""')}"`).join(','))].join('\n');return new Response(csv,{headers:{'content-type':'text/csv','content-disposition':`attachment; filename=${table}.csv`}})}
 return json({error:'not found'},404)
}
