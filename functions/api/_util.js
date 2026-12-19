export const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store'}});
let ready=false;
export async function db(env){
  if(!env.DB)throw new Error('Chưa gắn D1 (biến DB)');
  if(!ready){await env.DB.prepare('CREATE TABLE IF NOT EXISTS board(tab TEXT PRIMARY KEY, ts INTEGER NOT NULL, json TEXT NOT NULL)').run();ready=true}
  return env.DB;
}
export function okPw(env,pw){
  const a=String(pw||''),b=String(env.ADMIN_PASSWORD||'');
  if(!b||a.length!==b.length)return false;
  let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);
  return d===0;
}
export const TABS=['war','scrim','gacha','seo'];
