// 對手：龍造寺隆信(大將)＋大祝鶴＋德川家康（足輕、三河武士），Joe 2026-12-19 戰報截圖。戰法全 Lv10。
import fs from 'node:fs';
import * as L from './recommend-lib.mjs';
import {makeKit} from '../slg/teamlib.js';
import {makeAI,aiSearch,allowedArms} from '../slg/aisearch.js';
import {compile} from '../slg/bingaku.js';
import {innateOf} from '../slg/engine.js';
const {D}=L,J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const KIT=makeKit(D,{power:J('skillpower.json'),field:J('field.json'),official:J('official.json')});
const CARDS=J('data.json');const rmap=Object.fromEntries(CARDS.map(c=>[c.n,D.stats?.[c.n]?.r||c.r]));const rOf=n=>rmap[n]??D.stats[n]?.r??5;
export const AI=makeAI(D,KIT,{rOf});
const FN=['龍造寺隆信','大祝鶴','德川家康'];
// 截圖上的屬性（回合一 基礎屬性）
// 截圖值已含軍學修習(+5)與三河武士(+16)統率，引擎會再加一次，先扣掉
const FST=[{武勇:216,智略:148,統率:367,速度:95},{武勇:341,智略:175,統率:207,速度:104},{武勇:194,智略:209,統率:403,速度:73}];
const FSK=[['立身之志','御旗盾無'],['電光石火','鬼玄番'],['戮力同心','三河武士']];
const FBG=[{d:'陣立',q:'挫其銳氣',z:{才氣:2,亂戰:2,恩顧:1}},{d:'陣立',q:'勇猛果敢',z:{亂戰:2,才氣:2,恩顧:1}},{d:'臨戰',q:'救援心得',z:{協同:1,天時:2,不惑:2}}];
export function foe(tr=8800){const t=L.myTeam(FN,'槍',FST,FSK,tr,10,5);t.side=1;t.gens.forEach((g,i)=>{g.st={...FST[i]};g.bg=compile(FBG[i],5,5,FN[i])});return t}
export function evalTeam(me,N=400,seed=1){const R=L.rng(seed);let w=0,d=0,l=0,kill=0,lost=0;const per=[0,0,0],src={},mine={};
  for(let k=0;k<N;k++){const A=L.clone(me),B=foe(),b0=B.gens.reduce((a,g)=>a+g.troops,0),a0=A.gens.reduce((a,g)=>a+g.troops,0);const r=L.battle(A,B,R);
    if(r.res==='W')w++;else if(r.res==='L')l++;else d++;
    kill+=b0-B.gens.reduce((a,g)=>a+Math.max(0,g.troops),0);lost+=a0-A.gens.reduce((a,g)=>a+Math.max(0,g.troops),0);
    for(const e of r.log||[])if(e.tg)for(const t of e.tg)if(t.v>0&&t.side!==e.side){if(e.side===0){per[e.i]+=t.v;const k2=me.gens[e.i].n+'·'+(e.skill||e.cause||e.type);mine[k2]=(mine[k2]||0)+t.v}else{const key=FN[e.i]+'·'+(e.skill||e.cause||e.type);src[key]=(src[key]||0)+t.v}}}
  return{w:+(w/N*100).toFixed(1),d:+(d/N*100).toFixed(1),l:+(l/N*100).toFixed(1),kill:Math.round(kill/N),lost:Math.round(lost/N),per:per.map(x=>Math.round(x/N)),src:Object.entries(src).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>k+':'+Math.round(v/N)),mine:Object.entries(mine).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>k+':'+Math.round(v/N))}}
// 我方隊：skills 省略時用 AI 組隊建議（Lv50、5紅、戰法 Lv10、兵學建議）
export function team(names,arm,skills){if(!skills){const t=AI.buildMe(names,arm,5);return t&&{...t,side:0}}
  const rd=Object.fromEntries(names.map(n=>[n,5]));const st=L.teamStats(names,arm,50,rd,(await_fac));return L.myTeam(names,arm,st,skills,10000,10,5)}
import {FAC_FULL} from '../slg/rules.js';const await_fac=FAC_FULL;
// 指定紅度／等級／戰法／士氣的我方隊（兵學用建議配點）
import {adviseBingaku} from '../slg/advisor.js';
import {traitBattle,fullRedStats as FRS} from '../slg/engine.js';
export function teamX(names,arm,skills,{lv=50,red={},tr=10000,morale=100,bg=true,ss={}}={}){   // ss：時勢武英強化 {武將:[強化名…]}
  const rd=Object.fromEntries(names.map(n=>[n,red[n]??5]));const st=names.map(n=>FRS(D,n,names,arm,lv,rd,FAC_FULL));
  const t=L.myTeam(names,arm,st,skills,tr,10,rd);t.morale=morale;t.gens.forEach(g=>{if(ss[g.n])g.ss=ss[g.n]});
  const so=Object.fromEntries(names.map((n,i)=>[n,t.gens[i].skills.map(s=>s.name)]));
  if(bg)t.gens.forEach((g,i)=>{try{const b=adviseBingaku(KIT,D,g.n,rOf(g.n),so[g.n],st[i],{names,skillsOf:so});g.bg=b?compile(b.sel,rOf(g.n),rd[g.n],g.n):null}catch{}});
  return t}
