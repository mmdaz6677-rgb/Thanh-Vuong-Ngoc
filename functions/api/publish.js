import{J,db,okPw}from'./_util.js';
// Hàng chờ "gửi bảng xếp team vào Discord": web (quản trị) tạo yêu cầu, bot lấy về đăng rồi báo xong
const TABS=['war','scrim'];
let ready=false;
async function table(env){
  const D=await db(env);
  if(!ready){await D.prepare('CREATE TABLE IF NOT EXISTS publish(id INTEGER PRIMARY KEY AUTOINCREMENT, tab TEXT NOT NULL, ts INTEGER NOT NULL, status TEXT NOT NULL, json TEXT NOT NULL, img TEXT NOT NULL, result TEXT)').run();ready=true}
  return D;
}
function okKey(env,k){
  const a=String(k||''),b=String(env.BOT_SYNC_KEY||'');
  if(b.length<16||a.length!==b.length)return false;
  let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);
  return d===0;
}
const EXPIRE=30*60*1000; // yêu cầu quá 30 phút mà bot chưa lấy thì bỏ (tránh gửi bảng cũ khi bot vừa bật lại)

// GET: bot lấy yêu cầu đang chờ (x-bot-key) | quản trị xem trạng thái ?id= (x-admin-password)
export async function onRequestGet({request,env}){
  try{
    const D=await table(env),u=new URL(request.url);
    if(okKey(env,request.headers.get('x-bot-key'))){
      await D.prepare("UPDATE publish SET status='expired', img='' WHERE status='pending' AND ts<?").bind(Date.now()-EXPIRE).run();
      const r=await D.prepare("SELECT id,tab,ts,json,img FROM publish WHERE status='pending' ORDER BY id LIMIT 1").first();
      return J(r?{job:{id:r.id,tab:r.tab,ts:r.ts,board:JSON.parse(r.json),img:r.img}}:{job:null});
    }
    if(okPw(env,request.headers.get('x-admin-password'))){
      const r=await D.prepare('SELECT id,status,result FROM publish WHERE id=?').bind(Number(u.searchParams.get('id'))).first();
      return J(r?{id:r.id,status:r.status,result:r.result?JSON.parse(r.result):null}:{error:'not found'},r?200:404);
    }
    return J({error:'auth'},401);
  }catch(e){return J({error:String(e.message||e)},500)}
}

// POST: quản trị gửi yêu cầu {tab, board, img} | bot báo kết quả {done:id, ok, link?, error?}
export async function onRequestPost({request,env}){
  try{
    const D=await table(env),raw=await request.text();
    if(okKey(env,request.headers.get('x-bot-key'))){
      const b=JSON.parse(raw);
      await D.prepare("UPDATE publish SET status=?, img='', result=? WHERE id=?").bind(b.ok?'done':'failed',JSON.stringify({link:b.link||null,error:b.error||null,tagged:b.tagged||0,missing:b.missing||[]}),Number(b.done)).run();
      return J({ok:true});
    }
    if(!okPw(env,request.headers.get('x-admin-password')))return J({error:'auth'},401);
    if(raw.length>1900000)return J({error:'Ảnh quá lớn'},413);
    let b;try{b=JSON.parse(raw)}catch(e){return J({error:'bad data'},400)}
    if(!TABS.includes(b.tab)||!b.board||!Array.isArray(b.board.dv)||!/^data:image\/(jpeg|png);base64,/.test(b.img||''))return J({error:'bad data'},400);
    // Mỗi tab chỉ giữ 1 yêu cầu đang chờ: yêu cầu mới thay yêu cầu cũ
    await D.prepare("UPDATE publish SET status='replaced', img='' WHERE status='pending' AND tab=?").bind(b.tab).run();
    await D.prepare('DELETE FROM publish WHERE ts<?').bind(Date.now()-7*86400000).run();
    const r=await D.prepare("INSERT INTO publish(tab,ts,status,json,img) VALUES(?,?,'pending',?,?) RETURNING id").bind(b.tab,Date.now(),JSON.stringify(b.board),b.img).first();
    return J({id:r.id});
  }catch(e){return J({error:String(e.message||e)},500)}
}
