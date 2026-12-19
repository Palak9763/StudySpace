import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import worker from './dist/server/index.js'
const db=new DatabaseSync(':memory:')
const DB={prepare(sql){return {sql,bind(...args){return {sql,args}}}},batch(ops){return ops.map(({sql,args=[]})=>({results:db.prepare(sql).all(...args)}))}}
createServer(async(req,res)=>{try{
let body='';for await(const c of req)body+=c
let r=await worker.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:body||undefined}),{DB})
res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))
}catch(e){console.error(e);res.writeHead(500);res.end()}}).listen(+process.argv[process.argv.indexOf('--port')+1]||+process.env.PORT||3000,'0.0.0.0')
