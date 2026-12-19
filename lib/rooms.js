const uuid = value => typeof value === 'string' && /^[a-f0-9-]{36}$/.test(value)
const integer = (x,max) => Number.isInteger(x) && x >= 0 && x <= max

export function valid({room,id,name,goal,state:s,rev}) {
  if (!uuid(room) || !uuid(id) || ![name,goal].every(x => typeof x === 'string' && x.length <= 64)) return false
  if (s === undefined) return true
  return s && integer(rev,2147483646) && integer(s.m,2) && integer(s.left,7200)
    && (s.end === undefined || integer(s.end,Date.now()+7210000))
    && (!s.end && s.id === undefined || uuid(s.id) && integer(s.min,120) && s.min > 0)
}

export async function init(sql) {
  await sql('CREATE TABLE IF NOT EXISTS study_rooms (room uuid PRIMARY KEY, timer jsonb NOT NULL, rev integer NOT NULL DEFAULT 0)')
  await sql('CREATE TABLE IF NOT EXISTS study_members (room uuid, id uuid, name text, goal text, seen bigint, PRIMARY KEY(room,id))')
  await sql('CREATE INDEX IF NOT EXISTS study_seen ON study_members(seen)')
}

export async function sync(sql,{room,id,name,goal,state,rev}) {
  const now = Date.now()
  const timer = state ? JSON.stringify({m:state.m,left:state.left,end:state.end,id:state.id,min:state.min}) : null
  const [row] = await sql(`
    WITH presence AS (
      INSERT INTO study_members VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT(room,id) DO UPDATE SET name=excluded.name,goal=excluded.goal,seen=excluded.seen
    ), changed AS (
      INSERT INTO study_rooms VALUES ($1, COALESCE($6::jsonb,'{"m":0,"left":1500}'::jsonb), CASE WHEN $6 IS NULL THEN 0 ELSE 1 END)
      ON CONFLICT(room) DO UPDATE SET timer=excluded.timer,rev=study_rooms.rev+1
      WHERE $6 IS NOT NULL AND study_rooms.rev=$7
      RETURNING timer,rev
    ), others AS (
      SELECT name,goal FROM study_members WHERE room=$1 AND id<>$2 AND seen >= $5::bigint-16000 LIMIT 49
    )
    SELECT timer,rev,(SELECT json_agg(others) FROM others) AS people
    FROM (SELECT * FROM changed UNION ALL SELECT timer,rev FROM study_rooms WHERE room=$1) r LIMIT 1
  `,[room,id,name,goal,now,timer,rev??0])
  if (Math.random()<0.02) await sql('DELETE FROM study_members WHERE seen < $1',[now-16000])
  if (!row) throw Error('Retry concurrent room creation')
  return {...row,people:[{name,goal},...(row.people||[])],now:Date.now()}
}
