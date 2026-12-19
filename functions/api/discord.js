import{J,db,okPw}from'./_util.js';
// Kết quả điểm danh do bot Discord gửi lên, lưu riêng theo tab (war / scrim)
const TABS=['war','scrim'];
let ready=false;
async function table(env){
  const D=await db(env);
  if(!ready){await D.prepare('CREATE TABLE IF NOT EXISTS discord(tab TEXT PRIMARY KEY, ts INTEGER NOT NULL, json TEXT NOT NULL)').run();ready=true}
  return D;
}
function okKey(env,k){
  const a=String(k||''),b=String(env.BOT_SYNC_KEY||'');
  if(b.length<16||a.length!==b.length)return false;
  let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);
  return d===0;
}
const nz=s=>String(s||'').normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
const lz=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().replace(/[^a-z0-9]/g,'');
// Giống nút "Lấy điểm danh từ Discord": có đi / không đi theo Discord, người không bấm = Chưa điểm danh
async function applyToBoard(D,tab,data){
  const row=await D.prepare('SELECT ts,json FROM board WHERE tab=?').bind(tab).first();
  if(!row)return null;
  const S=JSON.parse(row.json);if(!Array.isArray(S.mem))return null;
  const PH=Array.isArray(S.ph)?S.ph:[];const phName=m=>(PH[m.p]||[''])[0];
  const cand=raw=>{const n=nz(raw),l=lz(raw);let c=S.mem.filter(m=>nz(m.n)===n);if(!c.length&&l)c=S.mem.filter(m=>lz(m.n)===l);return c};
  const st={},miss=[];
  for(const x of data.yes){const c=cand(x.name);if(!c.length){miss.push(x.name);continue}
    let pick=c.length==1?c[0]:null;if(x.faction){const f=c.filter(m=>lz(phName(m))===lz(x.faction));if(f.length==1)pick=f[0]}
    if(!pick)pick=c[0];c.forEach(m=>st[m.id]=m===pick?'y':'n')}
  for(const n of data.no){const c=cand(n);if(!c.length)miss.push(n);else c.forEach(m=>st[m.id]='n')}
  S.mem.forEach(m=>{m.a=st[m.id]||''});
  const ts=Math.max(Date.now(),row.ts+1);
  await D.prepare('UPDATE board SET ts=?,json=? WHERE tab=?').bind(ts,JSON.stringify(S),tab).run();
  return{miss}
}
// POST /api/discord  header x-bot-key, body {tab, data:{...}}  (bot gọi)
export async function onRequestPost({request,env}){
  try{
    if(!okKey(env,request.headers.get('x-bot-key')))return J({error:'auth'},401);
    const raw=await request.text();
    if(raw.length>300000)return J({error:'too big'},413);
    let b;try{b=JSON.parse(raw)}catch(e){return J({error:'bad data'},400)}
    if(!TABS.includes(b.tab)||!b.data||!Array.isArray(b.data.yes)||!Array.isArray(b.data.no))return J({error:'bad data'},400);
    const D=await table(env),ts=Date.now();
    await D.prepare('INSERT INTO discord(tab,ts,json) VALUES(?,?,?) ON CONFLICT(tab) DO UPDATE SET ts=excluded.ts,json=excluded.json').bind(b.tab,ts,JSON.stringify(b.data)).run();
    // Buổi điểm danh đã đóng: tự áp kết quả vào danh sách thành viên của tab (để "Chốt tuần" ở tab Sẹo tính đúng)
    let applied=null;
    if(b.data.status==='closed'&&!b.data.noApply)applied=await applyToBoard(D,b.tab,b.data);
    return J({ok:true,ts,applied});
  }catch(e){return J({error:String(e.message||e)},500)}
}
// GET /api/discord?tab=war  header x-admin-password  (quản trị bấm nút trên web)
export async function onRequestGet({request,env}){
  try{
    if(!okPw(env,request.headers.get('x-admin-password')))return J({error:'auth'},401);
    const tab=new URL(request.url).searchParams.get('tab');
    if(!TABS.includes(tab))return J({error:'tab'},400);
    const r=await(await table(env)).prepare('SELECT ts,json FROM discord WHERE tab=?').bind(tab).first();
    return J(r?{ts:r.ts,data:JSON.parse(r.json)}:{empty:true});
  }catch(e){return J({error:String(e.message||e)},500)}
}
