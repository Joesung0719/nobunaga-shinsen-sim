// 2026-11-29 補建模戰法的煙霧測試：乘虛而入、同盟姻親、大器之蘊、一上一下（四星可傳授固有）各裝在一位武將身上打 Lv10 守軍，
// 確認有發動、沒有例外、沒有 NaN。用法：node tools/skill-gap-test.mjs
import {FAC_FULL} from '../slg/rules.js';
import * as L from './recommend-lib.mjs';
import {battle} from '../slg/engine.js';
const {D}=L,R=L.rng(7);
const CASES=[['淺井長政','阿市','柴田勝家','同盟姻親'],['織田信長','前田慶次','豐臣秀吉','大器之蘊'],['前田慶次','織田信長','豐臣秀吉','乘虛而入'],['佐竹義重','長野業正','石川數正','一上一下']];
let bad=0;
for(const [a,b,c,s] of CASES){
  const team=[a,b,c].filter(n=>D.stats[n]);if(team.length<3){console.log('略過（缺武將）',a,b,c);continue}
  const st=L.teamStats(team,'騎',50,5,FAC_FULL);
  const sel=[[s,''],['',''],['','']].map(x=>x.filter(Boolean));
  const my=L.myTeam(team,'騎',st,sel,10000);
  let fired=0,n=0,err=null,extra=new Set();
  for(let k=0;k<40;k++){try{const r=battle(L.clone(my),L.garrison('l10a',10),R);n++;
    for(const e of r.log){if(e.skill===s)fired++;if(e.skill===s)for(const x of e.tg||[]){if(x&&(Number.isNaN(x.v)||Number.isNaN(x.left)))err='NaN';if(x?.status)extra.add(x.status.replace(/[\d.]+/g,'#'))}}}catch(e){err=e.stack.split('\n').slice(0,2).join(' | ');break}}
  const passive=s==='一上一下';   // 被動增益開場就套用，戰報不會有發動紀錄，只檢查不出錯
  if(err||(!fired&&!passive))bad++;
  console.log(`${err||(!fired&&!passive)?'✗':'✓'} ${s}（${a}）${n} 場${passive?'（被動，開場生效）':`發動 ${fired} 次`}${extra.size?'；狀態：'+[...extra].slice(0,4).join('／'):''}${err?'；錯誤 '+err:''}`);
}
process.exit(bad?1:0);
