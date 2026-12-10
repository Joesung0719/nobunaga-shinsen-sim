// 政宗隊（Joe 2026-12-10 實戰數值）換戰法比較：風采疊滿、大將技、總傷害、勝率。用法：node tools/date-compare.mjs [場數]
import {FAC_FULL} from '../slg/rules.js';
import fs from 'node:fs';
import * as L from './recommend-lib.mjs';
import {makeKit} from '../slg/teamlib.js';
import {battle} from '../slg/engine.js';
import {compile} from '../slg/bingaku.js';
const {D}=L,J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const kit=makeKit(D,{power:J('skillpower.json'),field:J('field.json'),official:J('official.json').map(t=>({...t,gens:[]}))});
const N=+process.argv[2]||1500;
const FOES=[['德川家康','本多忠勝','本多正信','槍'],['武田信玄','山本勘助','馬場信春','騎'],['今川義元','壽桂尼','長宗我部元親','弓'],['上杉謙信','宇佐美定滿','柿崎景家','騎'],['豐臣秀吉','寧寧','黑田官兵衛','弓']]
  .map(([a,b,c,arm])=>{const n=[a,b,c],st=L.teamStats(n,arm,50,5,FAC_FULL),pl=kit.pick(n.map((x,i)=>({n:x,red:5,st:st[i]})),null,{},{arm});const t=L.myTeam(n,arm,st,pl.sel,10000,null,5);t.side=1;return t});
const names=['伊達政宗','龍造寺隆信','島津義久'],SPD=[145,103,142];
// Joe 截圖的兵學（2026-12-10）：BG=0 不套
const BGSEL=[{d:'陣立',q:'反討之計',z:{兵心:1,亂戰:1,逆境:1}},{d:'陣立',q:'先陣誘敵',z:{逆境:1,不敵:1,亂戰:1}},{d:'臨戰',q:'鼓舞奮迅',z:{仁愛:2,天時:1}}];
const USEBG=process.env.BG!=='0';
function run(sk,seed=5){const R=L.rng(seed),st=L.teamStats(names,'鐵炮',50,5,FAC_FULL);st.forEach((s,i)=>s.速度=SPD[i]);const wz=(process.env.WZ||'272,257').split(',').map(Number);st[0].武勇=wz[0];st[0].智略=wz[1];
  let full=0,boss=0,win=0,lose=0,dmg=0,mDmg=0,fr=0;
  for(let k=0;k<N;k++){const A=L.myTeam(names,'鐵炮',st,sk,10000,null,5);if(USEBG)A.gens.forEach((g,i)=>{g.bg=compile(BGSEL[i],5,5,names[i])});const B=L.clone(FOES[k%FOES.length]),r=battle(A,B,R),Dd=A.gens[0].dateS;
    if(Dd.st===4){full++;fr+=Dd.fullR}if(Dd.bossR)boss++;if(r.res==='W')win++;if(r.res==='L')lose++;
    for(const e of r.log)if(e.side===0&&e.tg)for(const t of e.tg)if(t.side===1&&t.v>0){dmg+=t.v;if(e.i===0)mDmg+=t.v}}
  return [(full/N*100).toFixed(0)+'%',full?(fr/full).toFixed(1):'-',(boss/N*100).toFixed(0)+'%',Math.round(dmg/N),Math.round(mDmg/N),(win/N*100).toFixed(0)+'%',(lose/N*100).toFixed(0)+'%'].join('\t')}
const S=(m,sh,ry)=>[[m,'龍騎兵'],ry,sh],SH=['深謀遠慮','回天轉運'],RY=['戮力同心','堅忍不拔'];   // Joe 實際配置 2026-12-10 截圖
const CASES={
 '攻其不備（現況）':S('攻其不備',SH,RY),'亂世戰華':S('亂世戰華',SH,RY),'風聲鶴唳':S('風聲鶴唳',SH,RY),'生死一顧':S('生死一顧',SH,RY),
 '亂世＋龍造寺前後(換堅忍)':S('亂世戰華',SH,['戮力同心','前後夾擊']),'亂世＋島津前後(換深謀)':S('亂世戰華',['前後夾擊','回天轉運'],RY),
 '風聲＋龍造寺前後(換堅忍)':S('風聲鶴唳',SH,['戮力同心','前後夾擊']),'攻其＋龍造寺前後(換堅忍)':S('攻其不備',SH,['戮力同心','前後夾擊']),
};
console.log('配置\t疊滿\t平均回合\t大將技\t全隊每場傷害\t政宗傷害\t勝\t敗');
for(const[k,v]of Object.entries(CASES))console.log(k+'\t'+run(v));
