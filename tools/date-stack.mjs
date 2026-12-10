// 伊達風采疊滿機率：政宗大將，換第三戰法比較疊滿 4 層（觸發大將技）的機率與回合。用法：node tools/date-stack.mjs [場數]
import {FAC_FULL} from '../slg/rules.js';
import fs from 'node:fs';
import * as L from './recommend-lib.mjs';
import {makeKit} from '../slg/teamlib.js';
import {battle} from '../slg/engine.js';
const {D}=L,J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const kit=makeKit(D,{power:J('skillpower.json'),field:J('field.json'),official:J('official.json').map(t=>({...t,gens:[]}))});
const N=+process.argv[2]||2000,R=L.rng(11);
const SPD=[131,85,121];   // Joe 的速度：政宗／龍造寺／島津
const FOES=[['德川家康','本多忠勝','本多正信','槍'],['武田信玄','山本勘助','馬場信春','騎'],['今川義元','壽桂尼','長宗我部元親','弓'],['上杉謙信','宇佐美定滿','柿崎景家','騎'],['豐臣秀吉','寧寧','黑田官兵衛','弓']]
  .map(([a,b,c,arm])=>{const n=[a,b,c],st=L.teamStats(n,arm,50,5,FAC_FULL),pl=kit.pick(n.map((x,i)=>({n:x,red:5,st:st[i]})),null,{},{arm});const t=L.myTeam(n,arm,st,pl.sel,10000,null,5);t.side=1;return t});
const mates=[['龍造寺隆信',['戮力同心','誘敵深入']],['島津義久',['草木皆兵','瞬息萬變']]];
function run(third,{boss=true,second='龍騎兵',wz=null}={}){
  const names=['伊達政宗',...mates.map(m=>m[0])],arm='鐵炮',st=L.teamStats(names,arm,50,5,FAC_FULL);st.forEach((s,i)=>s.速度=SPD[i]);
  if(wz){st[0].武勇=wz[0];st[0].智略=wz[1]}   // 政宗武勇／智略（獨眼龍要兩者接近）
  const sk=[[second,third].filter(Boolean),...mates.map(m=>m[1])];
  let full=0,sumR=0,bossHit=0,st4=0,used=0,stacks=0,win=0;const byR={};
  for(let k=0;k<N;k++){const A=L.myTeam(names,arm,st,sk,10000,null,5);if(!boss)A.gens[0].noBoss=1;const B=L.clone(FOES[k%FOES.length]);
    const r=battle(A,B,R),Dd=A.gens[0].dateS;if(r.res==='W')win++;
    stacks+=Dd.st;used+=Dd.used;if(Dd.st===4){full++;sumR+=Dd.fullR;byR[Dd.fullR]=(byR[Dd.fullR]||0)+1}if(Dd.bossR)bossHit++}
  return{third:third||'（無）',full:full/N,avgR:full?sumR/full:null,boss:bossHit/N,stacks:stacks/N,used:used/N,win:win/N,byR};
}
const list=process.argv[3]?process.argv[3].split(','):['攻其不備','亂世戰華','岐阜侍從','瞬息萬變','奇策縱橫','鐵炮猛擊','七十二欺計','誘敵深入','文武雙全',null];
const MODES={'智略高(全點智略 238/368)':null,'智略略高(225/235)':[225,235],'武勇略高(235/225)':[235,225]};
for(const[mn,wz]of Object.entries(MODES).filter(([k])=>!process.env.MODE||k.startsWith(process.env.MODE))){console.log('\n== 政宗 '+mn+' ==\n第三戰法\t疊滿率\t平均疊滿回合\t大將技觸發\t平均層數\t風采用掉\t勝率\t疊滿回合分布');
for(const x of list){const o=run(x,{wz});console.log([o.third,(o.full*100).toFixed(1)+'%',o.avgR?.toFixed(1),(o.boss*100).toFixed(1)+'%',o.stacks.toFixed(2),o.used.toFixed(2),(o.win*100).toFixed(0)+'%',JSON.stringify(o.byR)].join('\t'))}}
