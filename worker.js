export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(path!='/room'){
 let asset=assets[path==='/'?'/index.html':path]
 if(!asset)return new Response('Missing',{status:404})
 return new Response(Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0)),{headers:{'Content-Type':asset[0]}})
 }
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return new Response(null,{status:400})
 let {room,id,name,goal,state,rev}=await req.json(),now=Date.now()
 if(![room,id].every(v=>/^[a-f0-9-]{36}$/.test(v))||typeof name!='string'||typeof goal!='string'||name.length>64||goal.length>64||state&&(![0,1,2].includes(state.m)||!Number.isInteger(state.left)||state.left<0||state.left>7200||state.end&&(!Number.isFinite(state.end)||state.end>now+7210000)||state.id&&(!Number.isInteger(state.min)||state.min<1||state.min>120)))return new Response(null,{status:400})
 const q=(sql,...args)=>args.length?env.DB.prepare(sql).bind(...args):env.DB.prepare(sql)
 let ops=[q('CREATE TABLE IF NOT EXISTS rooms (key TEXT PRIMARY KEY, timer TEXT, rev INTEGER)'),q('CREATE TABLE IF NOT EXISTS members (room TEXT,id TEXT,name TEXT,goal TEXT,seen INTEGER, PRIMARY KEY(room,id))'),q('INSERT OR IGNORE INTO rooms VALUES (?, ?,0)',room,'{"m":0,"left":1500}'),q('INSERT OR REPLACE INTO members VALUES(?,?,?,?,?)',room,id,name,goal,now)]
 if(state)ops.push(q('UPDATE rooms SET timer=?, rev=rev+1 WHERE key=? AND rev=?',JSON.stringify(state),room,rev))
 ops.push(q('DELETE FROM members WHERE seen<?',now-16000),q('SELECT name,goal FROM members WHERE room=? LIMIT 50',room),q('SELECT * FROM rooms WHERE key=?',room))
 let rows=await env.DB.batch(ops),r=rows.pop().results[0]
 return Response.json({timer:JSON.parse(r.timer),rev:r.rev,people:rows.pop().results,now})
}}
