// 足利義輝（2026-12-25）引擎檢查：劍壓消耗／阻止普攻、大將技、天下靜謐、武門棟梁徵收武器、劍豪將軍。用法：node tools/yoshiteru-test.mjs [場數]
import {FAC_FULL} from '../slg/rules.js';
import fs from 'node:fs';
import * as L from './recommend-lib.mjs';
import {makeKit} from '../slg/teamlib.js';
import {battle,parseSkill} from '../slg/engine.js';
import {gearBonus} from '../slg/equipment.js';
const {D}=L,J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const kit=makeKit(D,{power:J('skillpower.json'),field:J('field.json'),official:J('official.json').map(t=>({...t,gens:[]}))});
const N=+process.argv[2]||300,R=L.rng(11);
for(const s of['公方之太刀','天下靜謐']){const k=parseSkill(s,D,10);console.log(s,k.modeled,JSON.stringify(k.fx||{heal:k.heal,healN:k.healN,healStat:k.healStat,rate:k.rate}))}
const foeN=['德川家康','本多忠勝','本多正信'];
const foe=(gear)=>{const st=L.teamStats(foeN,'槍',50,5,FAC_FULL),pl=kit.pick(foeN.map((x,i)=>({n:x,red:5,st:st[i]})),null,{},{arm:'槍'});const t=L.myTeam(foeN,'槍',st,pl.sel,10000,null,5);t.side=1;
  if(gear)t.gens.forEach(g=>{g.gear=gearBonus([{slot:'武器',name:'蜻蛉切',attrs:{武勇:10},trait:{n:'光炎',v:8}}],g.n)});return t};
function run(boss,gear){
  const names=boss?['足利義輝','織田信長','前田慶次']:['織田信長','足利義輝','前田慶次'],arm='槍',st=L.teamStats(names,arm,50,5,FAC_FULL);
  const sk=names.map(n=>n==='足利義輝'?['天下靜謐','勇猛無比']:n==='織田信長'?['戮力同心','御旗盾無']:['一騎當千','理非曲直']);
  const c={W:0,D:0,L:0,ken:0,blk:0,boss:0,heal:0,tenka:0,lost:0};
  for(let k=0;k<N;k++){const A=L.myTeam(names,arm,st,sk,10000,null,5);const B=foe(gear);
    const r=battle(A,B,R);c[r.res]++;
    for(const e of r.log||r.events||[]){if(e.skill==='公方之太刀'&&e.side===A.side){c.ken++;for(const x of e.tg||[]){if(/阻止/.test(x.status||''))c.blk++;if(/大將技/.test(x.status||''))c.boss++}}
      if(e.skill==='天下靜謐'&&e.side===A.side){c.tenka++;for(const x of e.tg||[])if(x.heal)c.heal+=x.heal}}
    if(gear)c.lost+=B.gens.filter(g=>g.wpnLost).length}
  for(const k in c)c[k]=+(c[k]/N).toFixed(2);return c}
console.log('義輝大將',JSON.stringify(run(true)));
console.log('義輝副將',JSON.stringify(run(false)));
console.log('義輝大將（敵帶武器）',JSON.stringify(run(true,true)));
