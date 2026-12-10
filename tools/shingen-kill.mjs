// 武田信玄隊（Joe 2026-12-10 截圖）提高殺敵數：換戰法／配點比較。
// 用法：node tools/shingen-kill.mjs <json 配置清單檔> <場數> → 每行輸出 JSON 結果
import fs from 'node:fs';
import * as L from './recommend-lib.mjs';
import {makeKit} from '../slg/teamlib.js';
import {battle,statsAt,fullRedStats} from '../slg/engine.js';
import {compile} from '../slg/bingaku.js';
import {FAC_FULL} from '../slg/rules.js';
const {D}=L,J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const kit=makeKit(D,{power:J('skillpower.json'),field:J('field.json'),official:J('official.json').map(t=>({...t,gens:[]}))});
export const NAMES=['武田信玄','山本勘助','飯富虎昌'],RED={武田信玄:1,山本勘助:2,飯富虎昌:3},LV=46,TROOPS=9703;
const FAC={...FAC_FULL,same:true};   // 截圖有「家門」加成：三人都武田
// 敵：常見玩家隊，Lv50、5紅、戰法照組隊建議、1萬兵
export const FOES=[['德川家康','本多忠勝','本多正信','槍'],['武田信玄','山本勘助','馬場信春','騎'],['今川義元','壽桂尼','長宗我部元親','弓'],['上杉謙信','宇佐美定滿','柿崎景家','騎'],['豐臣秀吉','寧寧','黑田官兵衛','弓'],['織田信長','明智光秀','柴田勝家','鐵炮']]
  .map(([a,b,c,arm])=>{const n=[a,b,c],st=L.teamStats(n,arm,50,5,FAC_FULL),pl=kit.pick(n.map((x,i)=>({n:x,red:5,st:st[i]})),null,{},{arm});const t=L.myTeam(n,arm,st,pl.sel,10000,null,5);t.side=1;return t});
// 配點：alloc = 每人 {武勇,智略,統率,速度} 自由點分配（總數 = 4×10 + 10×紅度）
const FREE=n=>Math.floor(LV/10)*10+10*RED[n];
export function statsWith(alloc){return NAMES.map((n,i)=>{const R=fullRedStats(D,n,NAMES,'騎',LV,RED,FAC),b=statsAt(D,n,LV,D.stats[n].r),k=b.武勇>=b.智略?'武勇':'智略',o={};
  for(const x of ['武勇','智略','統率','速度']){const base=b[x]+(x===k?FREE(n):0),m=R[x]/base;o[x]=Math.round((b[x]+(alloc[i][x]||0))*m*10)/10}return o})}
export const ALLOC0=[{武勇:22,智略:28},{智略:50,速度:10},{武勇:60,速度:10}];   // Joe：信玄武勇略低於智略約5:5、山本智略全點速度10、飯富武勇全點速度10
export const BG0=[{d:'武略',q:'虛實自在',z:{活路:2,膽力:1}},{d:'機略',q:'軍律擾亂',z:{早驅:2,神算:1}},{d:'機略',q:'軍律擾亂',z:{早驅:2,神算:1}}];
export const SK0=[['百戰磨煉','亂世戰華'],['一行三昧','振旅凱歌'],['越後先手組','千軍辟易']];
export function run(cfg,N,seed=7){const R=L.rng(seed),st=statsWith(cfg.alloc||ALLOC0),bgs=cfg.bg||BG0;
  let win=0,lose=0,kill=0,lost=0,per=[0,0,0];
  for(let k=0;k<N;k++){const A=L.myTeam(NAMES,'騎',st,cfg.sk,TROOPS,null,RED);A.gens.forEach((g,i)=>{g.bg=compile(bgs[i],5,RED[NAMES[i]],NAMES[i])});
    const B=L.clone(FOES[k%FOES.length]),b0=B.gens.reduce((a,g)=>a+g.troops,0),a0=A.gens.reduce((a,g)=>a+g.troops,0),r=battle(A,B,R);
    if(r.res==='W')win++;if(r.res==='L')lose++;
    kill+=b0-B.gens.reduce((a,g)=>a+Math.max(0,g.troops),0);lost+=a0-A.gens.reduce((a,g)=>a+Math.max(0,g.troops),0);
    for(const e of r.log)if(e.side===0&&e.tg)for(const t of e.tg)if(t.side===1&&t.v>0)per[e.i]+=t.v}
  return{kill:Math.round(kill/N),lost:Math.round(lost/N),win:+(win/N*100).toFixed(1),lose:+(lose/N*100).toFixed(1),per:per.map(x=>Math.round(x/N))}}
if((process.argv[1]||'').endsWith('shingen-kill.mjs')){const cfgs=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),N=+process.argv[3]||400;
  for(const c of cfgs){let r;try{r=run(c,N)}catch(e){r={err:String(e.message).slice(0,120)}}console.log(JSON.stringify({...c,...r}))}}
