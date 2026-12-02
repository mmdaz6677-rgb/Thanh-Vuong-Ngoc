import{J,okPw}from'./_util.js';
export async function onRequestPost({request,env}){
  let b={};try{b=await request.json()}catch(e){}
  if(okPw(env,b.password))return J({ok:true});
  await new Promise(r=>setTimeout(r,800));
  return J({ok:false},401);
}
