import{J,db,okPw,TABS}from'./_util.js';
// GET /api/state?war=<ts>&scrim=<ts>  -> chỉ trả về tab nào đã đổi so với ts client đang có
export async function onRequestGet({request,env}){
  try{
    const D=await db(env),u=new URL(request.url),out={};
    const rows=(await D.prepare('SELECT tab,ts FROM board').all()).results||[];
    const have={};rows.forEach(r=>have[r.tab]=r.ts);
    for(const t of TABS){
      if(!(t in have)){out[t]={empty:true};continue}
      if(String(have[t])===u.searchParams.get(t))continue;
      const r=await D.prepare('SELECT ts,json FROM board WHERE tab=?').bind(t).first();
      if(r)out[t]={ts:r.ts,json:r.json};
    }
    return J(out);
  }catch(e){return J({error:String(e.message||e)},500)}
}
// PUT /api/state?tab=war  header x-admin-password, body {json:"..."}
export async function onRequestPut({request,env}){
  try{
    if(!okPw(env,request.headers.get('x-admin-password')))return J({error:'auth'},401);
    const tab=new URL(request.url).searchParams.get('tab');
    if(!TABS.includes(tab))return J({error:'tab'},400);
    const raw=await request.text();
    if(raw.length>800000)return J({error:'too big'},413);
    let b;try{b=JSON.parse(raw);const s=JSON.parse(b.json);if(!s||(tab==='gacha'?!Array.isArray(s.res):tab==='seo'?!Array.isArray(s.weeks):!Array.isArray(s.mem)))throw 0}catch(e){return J({error:'bad data'},400)}
    const D=await db(env);
    const old=await D.prepare('SELECT ts FROM board WHERE tab=?').bind(tab).first();
    const ts=Math.max(Date.now(),(old?old.ts:0)+1);
    await D.prepare('INSERT INTO board(tab,ts,json) VALUES(?,?,?) ON CONFLICT(tab) DO UPDATE SET ts=excluded.ts,json=excluded.json').bind(tab,ts,b.json).run();
    return J({ts});
  }catch(e){return J({error:String(e.message||e)},500)}
}
