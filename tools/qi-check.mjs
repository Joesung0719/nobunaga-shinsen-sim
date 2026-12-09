// 兵學奇節點檢查：首位武將換各個奇節點，跑 N 場比勝率／殺敵／損兵、統計觸發事件，確認不報錯。用法：node tools/qi-check.mjs [場數]
import {FAC_FULL} from '../slg/rules.js';
import fs from 'node:fs';
import * as L from './recommend-lib.mjs';
import {makeKit} from '../slg/teamlib.js';
import {battle} from '../slg/engine.js';
const J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const kit=makeKit(L.D,{power:J('skillpower.json'),field:J('field.json'),official:J('official.json').map(t=>({...t,gens:[]}))});
const N=+process.argv[2]||300;
const foe=(()=>{const n=['德川家康','本多忠勝','本多正信'],st=L.teamStats(n,'槍',50,5,FAC_FULL),pl=kit.pick(n.map((x,i)=>({n:x,red:5,st:st[i]})),null,{},{arm:'槍'});const t=L.myTeam(n,'槍',st,pl.sel,10000,null,5);t.side=1;return t})();
const foe2=(()=>{const n=['尼子晴久','北條綱成','武田信玄'],st=L.teamStats(n,'騎',50,5,FAC_FULL);const t=L.myTeam(n,'騎',st,[['千軍辟易','先陣之勇'],['啄木鳥','千軍辟易'],['先陣之勇','啄木鳥']],10000,null,5);t.side=1;return t})();   // 會威壓的對手（測七轉八起）
const TEAMS={rush:[['前田慶次','酒井忠次','立花道雪'],[['理非曲直','亂世戰華'],['千軍辟易','鬼玄番'],['草木皆兵','瞬息萬變']]],
  prep:[['竹中半兵衛','山本勘助','馬場信春'],[['瞬息萬變','啄木鳥'],['誘敵深入','千軍辟易'],['理非曲直','千軍辟易']],foe2],
  dot:[['穴山信君','本願寺教如','松永久秀'],[['火計','瞬息萬變'],['草木皆兵','啄木鳥'],['千軍辟易','理非曲直']]],
  heal:[['寧寧','豐臣秀吉','黑田官兵衛'],[['草木皆兵','瞬息萬變'],['千軍辟易','理非曲直'],['亂世戰華','啄木鳥']]]};
const CASES=[['rush',null],['rush','佯動之策'],['rush','先陣誘敵'],['rush','兵勢連鎖'],['rush','勇猛果敢'],['rush','動如脫兔'],['rush','心頭滅卻'],['rush','智勇兼備'],['rush','殿軍援護'],['rush','氣勢崩摧'],['rush','舟中敵國'],
  ['prep',null],['prep','七轉八起'],['dot',null],['dot','詭計百出'],['heal',null],['heal','鼓舞奮迅']];
for(const[key,q]of CASES){const[names,sk,F]=TEAMS[key],st=L.teamStats(names,'騎',50,5,FAC_FULL),R=L.rng(3);
  let win=0,dealt=0,lost=0,evs=0,hitIn=0,err=0,intr=0,skIn=0;
  for(let k=0;k<N;k++){try{const A=L.myTeam(names,'騎',st,sk,10000,null,5);if(q)A.gens[0].bg={q,fx:{}};const B=L.clone(F||foe);const r=battle(A,B,R);
    if(r.res==='W')win++;dealt+=B.gens.reduce((a,g)=>a+10000-Math.max(0,g.troops),0);lost+=10000-Math.max(0,A.gens[0].troops);
    for(const e of r.log||[]){if(e.skill===q)evs++;if(e.skill==='準備被打斷'&&e.side===0&&e.i===0)intr++;if(e.side===1&&e.tg?.some(x=>x.side===0&&x.i===0&&x.v!=null)){if(e.type==='atk')hitIn++;else skIn++}}}catch(x){err++;if(err<2)console.error(q,x.stack.split('\n').slice(0,3).join(' | '))}}
  console.log([key,q||'（無）','勝率'+(win/N*100).toFixed(0)+'%','殺敵'+Math.round(dealt/N),'首位損兵'+Math.round(lost/N),'首位被普攻'+(hitIn/N).toFixed(1),'首位被戰法'+(skIn/N).toFixed(1),'準備被打斷'+(intr/N).toFixed(2),'事件'+(evs/N).toFixed(2),'錯誤'+err].join('\t'))}
