// 淺井長政「信義貫徹」離反檢查：當大將 vs 不當大將，統計自身與隊友的離反吸血。用法：node tools/asai-rihan.mjs [場數]
import {FAC_FULL} from '../slg/rules.js';
import fs from 'node:fs';
import * as L from './recommend-lib.mjs';
import {makeKit} from '../slg/teamlib.js';
import {battle} from '../slg/engine.js';
const {D}=L,J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const kit=makeKit(D,{power:J('skillpower.json'),field:J('field.json'),official:J('official.json').map(t=>({...t,gens:[]}))});
const N=+process.argv[2]||300,R=L.rng(7);
const foe=(()=>{const n=['德川家康','本多忠勝','本多正信'],st=L.teamStats(n,'槍',50,5,FAC_FULL),pl=kit.pick(n.map((x,i)=>({n:x,red:5,st:st[i]})),null,{},{arm:'槍'});const t=L.myTeam(n,'槍',st,pl.sel,10000,null,5);t.side=1;return t})();
function run(boss){
  const names=['淺井長政','前田慶次','立花道雪'],arm='騎',st=L.teamStats(names,arm,50,5,FAC_FULL);
  const sk=[['千軍辟易','理非曲直'],['勇猛無比','一騎當千'],['草木皆兵','瞬息萬變']];
  const heal={},casts={n:0};
  for(let k=0;k<N;k++){const A=L.myTeam(names,arm,st,sk,10000,null,5);if(!boss)A.gens[0].noBoss=1;const B=L.clone(foe);
    const r=battle(A,B,R);
    for(const e of r.log||r.events||[]){if(e.type==='skill'&&e.skill==='信義貫徹'&&e.side===A.side)casts.n++;
      const x=e.tg?.[0];if(e.skill==='離反'&&x&&x.side===A.side)heal[x.i]=(heal[x.i]||0)+x.heal}}
  return {casts:casts.n/N,heal:Object.fromEntries(Object.entries(heal).map(([i,v])=>[names[i],Math.round(v/N)]))};
}
console.log('淺井大將',JSON.stringify(run(true)));
console.log('淺井不當大將(noBoss)',JSON.stringify(run(false)));
