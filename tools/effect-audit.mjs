// 效果覆蓋盤點（2026-12-09）：把每個戰法／大將技／兵學／特性／裝備特技的說明拆成「效果關鍵字」，對引擎實作逐項比對。
// 用法：node tools/effect-audit.mjs [輸出.json]
import fs from 'node:fs';
import {parseSkill,BOSSFX,TRAIT_TODO,innateOf} from '../slg/engine.js';
import {TREES} from '../slg/bingaku.js';
const J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=J('land.json'),SRC=fs.readFileSync(new URL('../slg/engine.js',import.meta.url),'utf8');
const block=(start)=>{const i=SRC.indexOf(start);let d=0,j=SRC.indexOf('{',i);for(let k=j;k<SRC.length;k++){if(SRC[k]==='{')d++;else if(SRC[k]==='}'&&--d===0)return SRC.slice(j,k+1)}return''};
const keysOf=b=>new Set([...b.matchAll(/^\s*([^\s:/'"{}()]+):/gm)].map(m=>m[1]));
const EQ=fs.readFileSync(new URL('../slg/equipment.js',import.meta.url),'utf8');
const SKFXK=new Set([...keysOf(block('const SKFX=')),...keysOf(block('const CASTX='))]),INNFIXK=keysOf(block('const INNFIX=')),BOSSB=block('export const BOSSFX=');
// 效果類別：關鍵字 → 引擎是否涵蓋的判斷
const CTRL=['威壓','麻痺','混亂','無策','封擊'],DOT=['火傷','水攻','中毒','潰走','消沉'];
const FUNC=['離反','攻心','連擊','規避','鐵壁','洞察','先攻','必中','破陣','亂舞','反擊','援護','分擔','免疫','挑釁','牽制','疲弊','禁療','淨化','休養','回生','叛逃','驅散','解除','蓄勢','傭兵','密報'];
function effects(x){const e=new Set();
  if(/傷害率|造成[\d.%→]*(兵刃|謀略)傷害/.test(x))e.add('傷害');
  if(/治療|恢復[^，。]{0,6}兵力/.test(x))e.add('治療');
  for(const k of CTRL)if(x.includes(k))e.add(k);for(const k of DOT)if(x.includes(k))e.add(k);
  for(const k of FUNC)if(x.includes(k))e.add(k);
  if(/(武勇|智略|統率|速度)[^，。]{0,8}(增加|提高|提升|降低|減少)/.test(x))e.add('屬性');
  if(/造成[^，。]{0,10}傷害(提高|提升|增加|降低)|受到[^，。]{0,10}傷害(降低|減少|提高|增加)/.test(x))e.add('增減傷');
  if(/會心|奇謀/.test(x))e.add('會心奇謀');
  if(/發動機率(增加|提高|提升|降低)/.test(x))e.add('發動率');
  return e}
function covered(sk){const c=new Set();
  if(sk.dmg||sk.dot||sk.each)c.add('傷害');if(sk.heal||sk.regen)c.add('治療');if(sk.regen)c.add('休養');
  for(const k of sk.status?.k||[])c.add(k);if(sk.dot?.kd)c.add(sk.dot.kd);
  if(sk.self||sk.sm||sk.buf?.some(b=>b.k.startsWith('stat:')))c.add('屬性');
  if(sk.wk||sk.buf?.some(b=>/dmg|taken|weak/.test(b.k)))c.add('增減傷');
  if(sk.buf?.some(b=>/crit/.test(b.k)))c.add('會心奇謀');if(sk.buf?.some(b=>/rate/i.test(b.k)))c.add('發動率');
  if(sk.buf?.some(b=>b.k==='healIn'))c.add('治療');
  return c}
const out={戰法:[],大將技:[],兵學奇:[],兵學正:[],特性:[],裝備特技:[]};
const INN=new Set(Object.keys(D.stats).map(n=>innateOf(D,n)).filter(Boolean)),TEACH=new Set(Object.values(D.teach||{}));
let nSk=0;
for(const[name,t]of Object.entries(D.skillText)){if(t.kind==='內政'||t.kind==='兵種')continue;nSk++;
  const src=INN.has(name)?'固有':TEACH.has(name)?'傳授':'其他/事件';
  const hand=SKFXK.has(name)||INNFIXK.has(name);const named=!hand&&(SRC.split(`'${name}'`).length>1);
  const sk=parseSkill(name,D,10),need=effects(t.text),have=covered(sk);
  const miss=hand?[]:[...need].filter(k=>!have.has(k));
  const st=sk.modeled!=='text'&&!named?'未實作':hand?'手工建模':miss.length?(named?'漏效果（部分有專門程式碼，待人工確認）':'漏效果'):'自動解析完整';
  out.戰法.push({name,src,kind:t.kind,st,miss,text:t.text});
  if(t.boss){const b=BOSSFX[name]?(BOSSB.match(new RegExp('\\n\\s*'+name+':s=>\\{([^\\n]*)'))?.[1]||''):null;
    const st2=!b?'未實作':/^s\.dmg\*=[\d.+\/]+\},?\s*\/\//.test(b.trim())||/^(s\.dmg\*=|if\(s\.heal\)s\.heal\*=|s\.rate=Math\.min|s\.fx\.open\.(v|p)\*?=)/.test(b.trim())&&!/bossTm|ally|boss=/.test(b)?'粗估（只乘倍率）':'有建模';
    out.大將技.push({name,st:st2,boss:t.boss,impl:b?.slice(0,120)})}}
// 兵學奇
const qi=new Map();for(const n in TREES)for(const d in TREES[n])for(const q of TREES[n][d].qi||[])qi.set(q.n,q.t);
for(const[n,t]of qi){const used=new RegExp(`q===?'${n}'|'${n}'|\\n\\s*${n}:g=>`).test(SRC);out.兵學奇.push({name:n,st:used?'有實作':'未實作',text:t})}
// 兵學正：fx 鍵有沒有被引擎讀
const zk=new Map();for(const n in TREES)for(const d in TREES[n])for(const z of TREES[n][d].zheng||[])for(const f of z.fx||[])for(const k in f){if(!zk.has(k))zk.set(k,z.n)}
for(const[k,n]of zk){const used=new RegExp(`['"]${k}['"]|bx\\.${k}\\b|bx\\[['"]${k}`).test(SRC);out.兵學正.push({key:k,example:n,st:used?'有讀取':'引擎沒讀這個值'})}
const BG=fs.readFileSync(new URL('../slg/bingaku.js',import.meta.url),'utf8');for(const m of new Set([...BG.matchAll(/z\('([^']+)','([^']*)'[^\n]*sim:false/g)].map(m=>m[1]+'｜'+m[2])))out.兵學正.push({key:m.split('｜')[0],example:m.split('｜')[1],st:'標記為未模擬（sim:false）'});
// 特性
const TT=TRAIT_TODO(D);const tset=new Map();for(const n in D.traitText)for(const t in D.traitText[n])tset.set(t,D.traitText[n][t]);
for(const[t,x]of tset)out.特性.push({name:t,st:TT[t]?'未實作':'有實作（或屬性型）',text:x});
// 裝備特技
try{const eq=JSON.parse(fs.readFileSync('/mnt/project-files/equipment/equipment.json','utf8'));const names=new Map();const walk=(o,k)=>{if(!o||typeof o!=='object')return;for(const[kk,v]of Object.entries(o)){if(/特技/.test(kk)&&v&&typeof v==='object'&&!Array.isArray(v)){for(const[n,t]of Object.entries(v))if(typeof t==='string')names.set(n,t)}else walk(v,kk)}};walk(eq);
  const all=new Set([...SRC.matchAll(/GP\(\w+,'([^']+)'/g)].map(m=>m[1]));
  for(const[n,t]of names)out.裝備特技.push({name:n,st:/政務|魅力|經驗|行軍/.test(t)?'非戰鬥':all.has(n)||new RegExp(`'${n}'`).test(SRC+EQ)?'有實作':'未實作',text:t});out.裝備特技名單來源='equipment.json'}catch(e){out.裝備特技錯誤=String(e)}
const cnt=a=>a.reduce((o,x)=>(o[x.st]=(o[x.st]||0)+1,o),{});
const sum={};for(const k of['戰法','大將技','兵學奇','兵學正','特性','裝備特技'])sum[k]={總數:out[k].length,...cnt(out[k])};
const miss={};for(const x of out.戰法)for(const k of x.miss)miss[k]=(miss[k]||0)+1;sum.戰法漏掉的效果類別=miss;
console.log(JSON.stringify(sum,null,1));
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({sum,...out},null,1));
