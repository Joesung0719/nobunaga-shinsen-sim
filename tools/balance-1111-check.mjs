// 2026-11-11 官方平衡調整（新生／天下御免／武田之赤備／智者樂水／深謀遠慮）煙霧測試：確認新效果有觸發。用法：node tools/balance-1111-check.mjs
import fs from 'node:fs';
import * as L from './recommend-lib.mjs';
import {makeKit} from '../slg/teamlib.js';
import {battle} from '../slg/engine.js';
import {FAC_FULL} from '../slg/rules.js';
const {D}=L,J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const kit=makeKit(D,{power:J('skillpower.json'),field:J('field.json'),official:[]});
const R=L.rng(7);
for(const team of [['織田信長','前田慶次','佐佐成政'],['前田慶次','織田信長','佐佐成政'],['山縣昌景','武田信玄','馬場信春']]){
  const arm='騎',st=L.teamStats(team,arm,50,5,FAC_FULL),pl=kit.pick(team.map((n,i)=>({n,red:5,st:st[i]})),null,{},{arm});
  const cnt={};let w=0,N=200;
  for(let k=0;k<N;k++){const r=battle(L.clone(L.myTeam(team,arm,st,pl.sel,10000)),L.garrison('l10a',10),R);if(r.res==='W')w++;
    for(const e of r.log)if(e.type==='skill'&&e.side===0&&['新生','天下御免','武田之赤備'].includes(e.skill))for(const x of e.tg||[]){const key=e.skill+':'+(x.heal!=null?'治療':x.status?x.status.replace(/\d+/g,'#'):'傷害');cnt[key]=(cnt[key]||0)+1}}
  console.log(team.join('/'),'勝',Math.round(w/N*100)+'%',JSON.stringify(cnt));
}
