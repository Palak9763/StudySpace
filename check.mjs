import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import worker from './dist/server/index.js'
const db=new DatabaseSync(':memory:')
const DB={prepare(sql){return {sql,bind(...args){return {sql,args}}}},batch(ops){return ops.map(({sql,args=[]})=>({results:db.prepare(sql).all(...args)}))}}
let room=crypto.randomUUID()
for(let i=0;i<2;i++){
let r=await worker.fetch(new Request('https://localhost/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room,id:crypto.randomUUID(),name:'test',goal:'read',rev:0,state:i?undefined:{m:1,left:300}})}),{DB})
console.log(await r.text())}
