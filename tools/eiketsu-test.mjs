// 英傑主義逐項檢查（2026-12-24）：71 位 × 10 個主義，每個主義單獨裝在該武將身上（隊友照官方編制，沒有就用預設），
// 同一組亂數種子打 40 場「有裝／沒裝」，比較勝場、殘兵、殺敵；也檢查有沒有丟錯。⚠＝完全沒差別（多半是條件沒觸發），要逐一看原因。
// 用法：node tools/eiketsu-test.mjs [武將名…]   （不給名字就全跑；--cond 只跑條件型）
import {FAC_FULL} from '../slg/rules.js';
import fs from 'node:fs';
import * as L from './recommend-lib.mjs';
import {makeKit} from '../slg/teamlib.js';
import {battle} from '../slg/engine.js';
import {EK,nodesOf,compile} from '../slg/eiketsu.js';
const {D}=L,J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const OFF=J('official.json');const kit=makeKit(D,{power:J('skillpower.json'),field:J('field.json'),official:OFF.map(t=>({...t,gens:[]}))});
const args=process.argv.slice(2).filter(a=>!a.startsWith('--')),onlyCond=process.argv.includes('--cond'),N=+(process.argv.find(a=>a.startsWith('--n='))?.slice(4)||40);
const ARM={騎兵:'騎',弓兵:'弓',足輕:'槍',鐵炮:'鐵炮',器械:'器械'};
const teamOf=n=>{const t=OFF.find(t=>t.gens.length===3&&t.gens.some(g=>g.n===n)&&t.gens.every(g=>D.stats[g.n]));
  if(t){const ns=t.gens.map(g=>g.n);return[ns,ARM[t.arm]||t.arm||'騎']}
  const fill=['山本勘助','飯富虎昌','直江兼續','宇佐美定滿'].filter(x=>x!==n);return[[n,fill[0],fill[1]],'騎']};
const FOES=[[['武田信玄','山本勘助','飯富虎昌'],'騎'],[['宇佐美定滿','上杉謙信','直江兼續'],'弓']];
const build=(names,arm,ek)=>{const st=L.teamStats(names,arm,50,5,FAC_FULL),pl=kit.pick(names.map((x,i)=>({n:x,red:5,st:st[i]})),null,{},{arm});
  return()=>{const t=L.myTeam(names,arm,st,pl.sel,10000,null,5);if(ek){const c=compile(names,names.map(n=>n===ek.who?{on:ek.on,n:10}:null),names.map(()=>50));
    t.gens.forEach((g,i)=>{const x=c[i];for(const k in x.st)if(g.st[k]!=null)g.st[k]*=1+x.st[k]/100;g.tr={...(g.tr||{})};for(const k in x.tr)g.tr[k]=(g.tr[k]||0)+x.tr[k];g.trTm=[...(g.trTm||[]),...x.tm];g.tcIn={...(g.tcIn||{}),...x.tc}})}return t}};
const out=[];let err=0,flat=0,tot=0;
for(const who of Object.keys(EK)){if(args.length&&!args.includes(who))continue;if(!D.stats[who]){out.push(`${who}：武將資料沒有，跳過`);continue}
  const[names,arm]=teamOf(who),[fn,fa]=FOES.find(f=>!f[0].includes(who)&&!f[0].some(x=>names.includes(x)))||FOES[1];
  const foe=build(fn,fa),base=build(names,arm);
  for(const x of nodesOf(who)){if(!x.fx)continue;if(onlyCond&&!x.fx.tc?.ek)continue;tot++;const mine=build(names,arm,{who,on:x.n});
    let w0=0,w1=0,l0=0,l1=0,k0=0,k1=0,e=null;
    for(let k=0;k<N;k++)for(const on of[0,1]){const R=L.rng(7000+k),my=(on?mine:base)(),f=foe();f.side=1;let r;
      try{r=battle(my,f,R)}catch(ex){e=ex;break}
      const left=my.gens.reduce((s,g)=>s+g.troops,0),kill=f.gens.reduce((s,g)=>s+g.max-g.troops,0);
      if(on){w1+=r.res==='W';l1+=left;k1+=kill}else{w0+=r.res==='W';l0+=left;k0+=kill}}
    if(e){err++;out.push(`✗ ${who}【${x.n}】丟錯：${e.stack.split('\n').slice(0,3).join(' | ')}`);continue}
    const same=l0===l1&&k0===k1;if(same)flat++;
    out.push(`${same?'⚠':' '} ${who}【${x.g}】${x.n}${x.fx.tc?.ek?'（條件）':''}${x.fx.part?'（部分）':''}：勝 ${w0}→${w1}／殘兵 ${Math.round(l0/N)}→${Math.round(l1/N)}／殺敵 ${Math.round(k0/N)}→${Math.round(k1/N)}`)}}
console.log(out.join('\n'));console.log(`\n共 ${tot} 個主義：丟錯 ${err}、完全沒差別 ${flat}`);
process.exit(err?1:0);
