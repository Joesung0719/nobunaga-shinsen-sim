// 真戰模擬器 短網址 Worker（Cloudflare Workers + KV）
// POST /api/s  {"h":"r=…"} → {"code":"Ab3dE9x"}；同一份內容永遠得到同一個短碼
// GET  /s/<code> → 302 轉到 GitHub Pages 的 land.html#r=…（對方點開就看到同一場戰報）
const SITE='https://joesung0719.github.io/nobunaga-shinsen-sim/land.html';
const ORIGINS=['https://joesung0719.github.io','http://localhost:8765'];
const B62='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
async function codeOf(h){
  const d=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(h)));
  let n=0n;for(const b of d.slice(0,8))n=n*256n+BigInt(b);
  let s='';for(let i=0;i<7;i++){s+=B62[Number(n%62n)];n/=62n}return s;
}
const cors=o=>({'Access-Control-Allow-Origin':ORIGINS.includes(o)?o:ORIGINS[0],'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'});
const json=(o,st,h)=>new Response(JSON.stringify(o),{status:st,headers:{'Content-Type':'application/json',...h}});
export default {
  async fetch(req,env){
    const url=new URL(req.url),o=req.headers.get('Origin')||'';
    if(url.pathname==='/api/s'){
      if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors(o)});
      if(req.method!=='POST')return json({error:'method'},405,cors(o));
      let h;try{h=(await req.json()).h}catch{return json({error:'json'},400,cors(o))}
      if(typeof h!=='string'||!/^[rs]=[\w-]{10,6000}$/.test(h))return json({error:'bad'},400,cors(o));   // 只收本站的分享內容
      const code=await codeOf(h),old=await env.SHARE.get(code);
      if(old&&old!==h)return json({error:'collision'},409,cors(o));
      if(!old)await env.SHARE.put(code,h);
      return json({code,url:`${url.origin}/s/${code}`},200,cors(o));
    }
    const m=url.pathname.match(/^\/s\/([0-9A-Za-z]{7})$/);
    if(m){const h=await env.SHARE.get(m[1]);
      if(!h)return new Response('這個分享連結不存在或已失效',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      return Response.redirect(`${SITE}#${h}`,302)}
    if(url.pathname==='/')return Response.redirect(SITE,302);
    return new Response('not found',{status:404});
  }
};
