// 各離反來源檢查：統計每場「離反」吸血量與狀態事件。用法：node tools/rihan-check.mjs [場數]
import {FAC_FULL} from '../slg/rules.js';
import fs from 'node:fs';
import * as L from './recommend-lib.mjs';
import {makeKit} from '../slg/teamlib.js';
import {battle} from '../slg/engine.js';
const J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const kit=makeKit(L.D,{power:J('skillpower.json'),field:J('field.json'),official:J('official.json').map(t=>({...t,gens:[]}))});
const N=+process.argv[2]||200,R=L.rng(5);
const foe=(()=>{const n=['德川家康','本多忠勝','本多正信'],st=L.teamStats(n,'槍',50,5,FAC_FULL),pl=kit.pick(n.map((x,i)=>({n:x,red:5,st:st[i]})),null,{},{arm:'槍'});const t=L.myTeam(n,'槍',st,pl.sel,10000,null,5);t.side=1;return t})();
function run(label,names,sk,q){
  const st=L.teamStats(names,'騎',50,5,FAC_FULL);let heal=0,stat=0;
  for(let k=0;k<N;k++){const A=L.myTeam(names,'騎',st,sk,10000,null,5);if(q)A.gens[0].bg={q,fx:{}};const r=battle(A,L.clone(foe),R);
    for(const e of r.log||[]){const x=e.tg?.[0];if(e.skill==='離反'&&x?.side===A.side&&x.i===0)heal+=x.heal;if(e.side===A.side&&e.i===0)for(const y of e.tg||[])if(/離反/.test(y.status||''))stat++}}
  console.log(label,'首位每場離反回兵',Math.round(heal/N),'離反狀態次數',(stat/N).toFixed(2));
}
run('勇志不移（松平信康）',['松平信康','前田慶次','立花道雪'],[['千軍辟易','理非曲直'],['勇猛無比','一騎當千'],['草木皆兵','瞬息萬變']]);
run('鬼玄番（酒井忠次）',['酒井忠次','前田慶次','立花道雪'],[['鬼玄番','理非曲直'],['勇猛無比','一騎當千'],['草木皆兵','瞬息萬變']]);
run('舟中敵國（前田慶次）',['前田慶次','酒井忠次','立花道雪'],[['勇猛無比','一騎當千'],['千軍辟易','理非曲直'],['草木皆兵','瞬息萬變']],'舟中敵國');
