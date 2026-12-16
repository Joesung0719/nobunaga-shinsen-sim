// 好感度（隱藏要素）：每關有一位隱藏武將，累積好感度 ≥ FAV_NEED 就在該關結算時加入。
// 四種觸發：talk 開場對話選對的話（答錯只 +1，重打可累積）、spot 地圖上某個地點（我方任一隊走到）、
// win 打贏且達成條件、lose 打輸（吃了敗仗被他救下）。所有台詞原創。
export const FAV_NEED=3;
const L=(who,text)=>({who,text});
export const FAVS={
  okehazama:{n:'太田牛一',how:'talk',hint:'城下有位書記官在記錄今夜發生的事。',
    pre:[L('太田牛一','在下太田牛一，主公身邊記事的人。今夜的清洲城，我想把每一個走進城門的人都記下來。'),
      {fav:'太田牛一',choose:[
        {a:'智',text:'「不如把這一仗也寫下來。幾十年後的人，要知道你們是怎麼贏的。」',fav:3,reply:[L('太田牛一','……您說得對。這一戰，我一定寫得比誰都仔細。請讓我跟著您。')]},
        {a:'武',text:'「寫字有什麼用？跟著衝上去，才知道什麼叫戰場。」',fav:1,reply:[L('太田牛一','衝鋒的事交給別人。不過……我會記得您這句話。')]}]}],
    join:[L('太田牛一','{名}大人，這一戰我全寫在紙上了。往後的路，也請讓我跟在您身邊記下去。')]},
  kawanaka_u:{n:'宇佐美定滿',how:'spot',hint:'聽說有位老軍師隱居在戰場的一角。',
    say:[L('宇佐美定滿','……年輕人，能找到這裡，眼力不差。老夫宇佐美定滿，早已不問世事。'),L('宇佐美定滿','不過，看你帶兵的樣子，有幾分輕舉妄動，又有幾分懂得退。這一仗，老夫陪你走一段。')],
    join:[L('宇佐美定滿','{名}，這一戰你贏得不錯。老夫這把年紀，也想再看看天下會長成什麼樣子。')]},
  kawanaka_t:{n:'原虎胤',how:'spot',hint:'有位白髮武士獨自坐在戰場某處的草地上。',
    say:[L('原虎胤','哦？有人找上門來了。老夫原虎胤，人稱鬼美濃。你要是想拉攏我，先打贏這一仗再說。')],
    join:[L('原虎胤','{名}，你贏了。鬼美濃願意跟你走。')]},
  kanegasaki:{n:'阿市',how:'talk',hint:'撤退路上，有人託人送來一個奇怪的小禮物。',
    pre:[L('阿市','兄長要我帶話……這個兩頭紮緊的小袋子，您可知道是什麼意思？'),
      {fav:'阿市',choose:[
        {a:'智',text:'「前後都被堵住了。是淺井長政要告訴我們：不要被包圍。」',fav:3,reply:[L('阿市','您看得出來……我就知道，我可以相信您。')]},
        {a:'魅',text:'「別擔心，不管前後被堵，我都會帶兄長平安回去。」',fav:2,reply:[L('阿市','謝謝您。這句話，我記住了。')]},
        {a:'武',text:'「管他什麼意思，前後都砍開就是了。」',fav:1,reply:[L('阿市','……您真是個直率的人。')]}]}],
    join:[L('阿市','{名}大人，您護著兄長回到京都了。往後，請讓我也盡一份力。')]},
  anegawa:{n:'真柄直隆',how:'win',cond:st=>st.killDay>0&&st.killDay<=5,hint:'據說敵軍陣中有位揮舞大太刀的猛將，想看看是誰有膽量速戰速決。',text:'5 天內取勝',
    join:[L('真柄直隆','{名}，你比我想的更快、更狠。這一刀，我服了。若你不嫌我是敗軍之將，我願效命。')]},
  mikatagahara:{n:'高力清長',how:'lose',hint:'若是敗了，也許有人會留下來斷後。',
    rescue:[L('高力清長','主公！{名}大人！這裡由我高力清長斷後，請從那條小路撤回去！'),L('德川家康','清長……好，全軍，往撤退路線走！')],
    join:[L('高力清長','{名}大人，戰敗並不可恥，可恥的是不再起來。主公命我跟著您，再戰一次。')]},
  nagashino:{n:'津田算長',how:'talk',hint:'鐵炮隊裡有個老師傅，想看看新來的指揮官有沒有眼力。',
    pre:[L('津田算長','在下津田算長，鐵炮的事我最懂。指揮官，三段擊的要領是什麼，您說說看？'),
      {fav:'津田算長',choose:[
        {a:'智',text:'「射完就退，後排補上。讓敵人始終面對一排剛上好彈的槍口。」',fav:3,reply:[L('津田算長','一字不差！您是真懂鐵炮的人。')]},
        {a:'統',text:'「最重要的是柵欄和號令，讓每個射手在同一個節拍開火。」',fav:2,reply:[L('津田算長','有道理，只是還差一點火候。')]},
        {a:'武',text:'「管他怎麼射，先把敵騎打倒就行。」',fav:1,reply:[L('津田算長','……下次我再教您。')]}]}],
    join:[L('津田算長','{名}大人，這場鐵炮用得漂亮。往後，我的槍就是您的槍。')]},
  tedorigawa:{n:'河田長親',how:'spot',hint:'風雪的河畔有人還在為上杉守著一座舊哨站。',
    say:[L('河田長親','……別出聲，我在聽河水的聲音。這一帶，我熟得很。')],
    join:[L('河田長親','{名}，這一戰我看明白了。往後，換我替你探路。')]},
  honnoji:{n:'彌助',how:'spot',hint:'寺外的小巷裡，有位高大的異國侍從還在奮戰。',
    say:[L('彌助','……你也是信長公的人？我是彌助，殿下的侍從。殿下要我活下去，把刀帶出去。'),L('彌助','一起走吧。兩個人，總比一個人更容易殺出去。')],
    join:[L('彌助','{名}大人，殿下說過，要看到天下太平的那一天。這條命，就跟著你走下去吧。')]},
  yamazaki:{n:'池田輝政',how:'win',cond:st=>st.killDay>0&&st.killDay<=5,hint:'有位年輕武將想看看，誰能在最短時間內討伐逆賊。',text:'5 天內取勝',
    join:[L('池田輝政','{名}，你的速度讓我心服口服！從今天起，讓我跟著你。')]},
  shizugatake:{n:'仙石權兵衛',how:'lose',hint:'若是敗了，也許會有人冒死前來救援。',
    rescue:[L('仙石權兵衛','{名}！撐住！我帶人殺開了一條路，跟我往那邊撤！'),L('豐臣秀吉','權兵衛！好傢伙，全軍跟上，先撤，再說！')],
    join:[L('仙石權兵衛','{名}，不要放棄！我帶了人過來，這一次，讓我們一起重來。')]},
  komaki:{n:'堀直政',how:'spot',hint:'聽說對面陣中有位文武雙全的人，正在某處觀望局勢。',
    say:[L('堀直政','這場仗誰勝誰負還不好說，不過，你帶兵的氣勢我很喜歡。')],
    join:[L('堀直政','{名}，我押你贏，果然沒押錯。算我一個。')]},
  sekigahara:{n:'柳生宗嚴',how:'talk',hint:'開戰前夜，有位劍客來到營門口。',
    pre:[L('柳生宗嚴','柳生宗嚴，一介劍客。明日一戰，勝負在一念之間。您的劍，為何而揮？'),
      {fav:'柳生宗嚴',choose:[
        {a:'統',text:'「為了讓之後的世道不再有戰爭。」',fav:3,reply:[L('柳生宗嚴','……好。這是我聽過最像樣的答案。')]},
        {a:'武',text:'「為了贏。」',fav:2,reply:[L('柳生宗嚴','直接。不過劍，不只是為了贏。')]},
        {a:'魅',text:'「為了身邊的人。」',fav:2,reply:[L('柳生宗嚴','……這也是一種答案。')]}]}],
    join:[L('柳生宗嚴','{名}大人，天下已定，但劍還沒有停。請讓我隨您走下去。')]},
};
export const favOf=id=>FAVS[id]||null;
// 地圖上的隱藏地點（畫成小屋）：放在敵軍附近（離某隊敵軍 1～2 格），約四分之一的關卡改放在友軍附近；離主角至少 3 格。
// 各關固定（用關卡 id 當種子）。Joe 2026-11-01：原本 2～4 格太近，要冒點險才拿得到
export const spotTile=(id,T,units,hero)=>{
  const H=T.length,W=T[0].length;let s=0;for(const ch of id)s=(s*31+ch.charCodeAt(0))>>>0;
  const near=s%4===0?units.filter(u=>u.side===0&&u!==hero):units.filter(u=>u.side===1);
  const free=(x,y)=>T[y][x]!=='山'&&T[y][x]!=='水'&&!units.some(o=>o.x===x&&o.y===y),dh=(x,y)=>Math.abs(x-hero.x)+Math.abs(y-hero.y); // v13：小屋不能蓋在山上／河裡
  let c=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const d=Math.min(99,...near.map(o=>Math.abs(o.x-x)+Math.abs(o.y-y)));
    if(free(x,y)&&d>=1&&d<=2&&dh(x,y)>=3)c.push([x,y]);
  }
  if(!c.length)for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(free(x,y)&&dh(x,y)>=3&&dh(x,y)<=6)c.push([x,y]);
  return c.length?c[(s>>>3)%c.length]:null;
};
// 撤退點：地圖四個角落裡，離敵軍最遠的那一個（Joe 2026-11-01：撤退點要在敵軍後方或最遠的角落）
export const farCorner=(T,units,from)=>{
  const H=T.length,W=T[0].length,foes=units.filter(u=>u.side===1&&u.team.gens[0].troops>0);
  const sc=([x,y])=>Math.min(99,...foes.map(o=>Math.abs(o.x-x)+Math.abs(o.y-y)))*100-(from?Math.abs(from.x-x)+Math.abs(from.y-y):0);
  // v13：角落若是山／水（例如關原四角全是山），改用離該角最近的可通行格，撤退點才走得到
  const nearPass=([cx,cy])=>{let best=null;for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(T[y][x]==='山'||T[y][x]==='水')continue;
      const d=Math.abs(x-cx)+Math.abs(y-cy);if(!best||d<best[2])best=[x,y,d];}
    return[best[0],best[1]]};
  const[x,y]=[[0,0],[W-1,0],[0,H-1],[W-1,H-1]].map(nearPass).sort((a,b)=>sc(b)-sc(a))[0];
  return{x,y};
};
// 走到小屋上或旁邊一格就算拜訪
export const atSpot=(u,sp)=>Math.abs(u.x-sp.x)+Math.abs(u.y-sp.y)<=1;
export const dirText=(from,to)=>{
  const dx=to[0]-from.x,dy=to[1]-from.y;
  const v=Math.abs(dy)<=Math.abs(dx)/2?'':dy<0?'北':'南',h=Math.abs(dx)<=Math.abs(dy)/2?'':dx<0?'西':'東';
  return (h+v)||'附近';
};
