import { neon } from '@neondatabase/serverless'
import { init, valid, sync } from '../lib/rooms.js'

let ready
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store')
  if (req.method !== 'POST') return res.status(405).end()
  if (!req.headers['content-type']?.startsWith('application/json') || !valid(req.body||{})) return res.status(400).end()
  if (!process.env.DATABASE_URL) return res.status(503).json({error:'Connect Neon and set DATABASE_URL'})
  try {
    const db = neon(process.env.DATABASE_URL)
    const sql = (query,params=[]) => db.query(query,params)
    ready ??= init(sql).catch(err => {ready=undefined; throw err})
    await ready
    return res.json(await sync(sql,req.body))
  } catch (err) {
    console.error('Room synchronization failed',err.code)
    return res.status(503).json({error:'Room unavailable'})
  }
}
