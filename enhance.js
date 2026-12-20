// enhance.js — 畫面與配樂加強層（2026-12-16，v2：BGM 自動切歌／跨頁續播、5★ 登用演出）
// 1) 紅葉微塵粒子（低功耗、尊重 reduced-motion、分頁隱藏時暫停）
// 2) 全站 BGM 浮動控制：用既有 assets/bgm 曲目 + 新增 opening（AI 出陣吟唱），
//    淡入淡出、循環交叉淡化、音量與曲目記憶。Q版戰棋頁已有自己的音訊系統，跳過 BGM 只做粒子。
(() => {
  const page = document.currentScript?.dataset.page || '';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 紅葉微塵 ---------- */
  if (!reduced) {
    const cv = document.createElement('canvas');
    cv.id = 'enhParticles'; cv.setAttribute('aria-hidden', 'true');
    document.body.prepend(cv);
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, parts = [], raf = null;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = cv.width = Math.floor(innerWidth * dpr);
      h = cv.height = Math.floor(innerHeight * dpr);
      const n = Math.min(42, Math.floor(innerWidth / 34));
      parts = Array.from({ length: n }, () => spawn(true));
    };
    const spawn = init => ({
      x: Math.random() * w,
      y: init ? Math.random() * h : -20,
      s: 2.2 + Math.random() * 4.6,           // 大小
      vy: .25 + Math.random() * .55,          // 下落
      vx: -.18 + Math.random() * .36,
      rot: Math.random() * Math.PI * 2,
      vr: -.01 + Math.random() * .02,
      leaf: Math.random() < .42,              // 紅葉 vs 金塵
      a: .25 + Math.random() * .5,
      ph: Math.random() * Math.PI * 2,
    });
    const frame = t => {
      raf = requestAnimationFrame(frame);
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.y += p.vy; p.x += p.vx + Math.sin(t / 1600 + p.ph) * .22; p.rot += p.vr;
        if (p.y > h + 24 || p.x < -30 || p.x > w + 30) parts[i] = spawn(false);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        if (p.leaf) {
          ctx.fillStyle = `rgba(200,68,44,${p.a * .75})`;
          ctx.beginPath();
          ctx.moveTo(0, -p.s); ctx.quadraticCurveTo(p.s, -p.s * .2, 0, p.s);
          ctx.quadraticCurveTo(-p.s, -p.s * .2, 0, -p.s); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(227,183,90,${p.a * .55})`;
          ctx.beginPath(); ctx.arc(0, 0, p.s * .32, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    };
    resize(); addEventListener('resize', resize);
    raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = null; }
      else if (!raf) raf = requestAnimationFrame(frame);
    });
  }

  /* ---------- 全站 BGM（戰棋頁跳過，避免與 slg/audio.js 雙重播放） ---------- */
  if (page === 'slg') return;
  const TRACKS = [
    ['opening', '出陣吟唱', 'assets/bgm/opening.mp3'],
    ['title', '標題', 'assets/bgm/title.mp3'],
    ['map', '地圖', 'assets/bgm/map.mp3'],
    ['battle', '戰鬥', 'assets/bgm/battle.mp3'],
  ];
  const DEFAULT = { gacha: 'opening', land: 'map', generals: 'title', zodiac: 'map', tarot: 'opening' };
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('enhBgm') || '{}'); } catch (e) {}
  let auto = saved.auto !== false; // 預設自動：依頁面選曲（登用=出陣吟唱、組隊=地圖、武將=標題、星座=地圖、塔羅=出陣吟唱）
  let idx = Math.max(0, TRACKS.findIndex(t => t[0] === ((auto ? DEFAULT[page] : saved.track) || DEFAULT[page] || 'title')));
  let vol = typeof saved.vol === 'number' ? saved.vol : .55;
  let playing = false, fadeTimer = null;

  const bar = document.createElement('div');
  bar.id = 'enhBgm';
  bar.innerHTML = `<span class="t" id="enhTrack"></span>
    <button type="button" id="enhPlay" aria-label="播放或暫停配樂">♪ 播放</button>
    <button type="button" id="enhNext" aria-label="下一首">⏭</button>
    <button type="button" id="enhAuto" aria-label="切換自動依頁面選曲"></button>
    <input type="range" id="enhVol" min="0" max="100" aria-label="配樂音量">`;
  document.body.append(bar);
  const $ = id => bar.querySelector('#' + id);
  const label = () => {
    $('enhTrack').textContent = '配樂・' + TRACKS[idx][1];
    const ab = $('enhAuto');
    ab.textContent = auto ? '自動' : '手動';
    ab.setAttribute('aria-pressed', String(auto));
    ab.title = auto ? '依頁面自動選曲中，點一下改手動' : '手動選曲中，點一下改依頁面自動';
  };
  $('enhVol').value = Math.round(vol * 100);
  label();

  const au = new Audio(); au.preload = 'none'; au.loop = true;
  const persist = () => { try { localStorage.setItem('enhBgm', JSON.stringify({ track: TRACKS[idx][0], vol, auto, playing })); } catch (e) {} };
  const fadeTo = (target, done) => {
    clearInterval(fadeTimer);
    fadeTimer = setInterval(() => {
      const d = target - au.volume;
      if (Math.abs(d) < .03) { au.volume = target; clearInterval(fadeTimer); done && done(); }
      else au.volume = Math.max(0, Math.min(1, au.volume + Math.sign(d) * .03));
    }, 50);
  };
  const load = () => { au.src = TRACKS[idx][2]; label(); persist(); };
  load();

  const setPlay = on => {
    playing = on; persist();
    $('enhPlay').textContent = on ? '❚❚ 暫停' : '♪ 播放';
    if (on) { au.volume = 0; au.play().then(() => fadeTo(vol)).catch(() => { playing = false; $('enhPlay').textContent = '♪ 播放'; }); }
    else fadeTo(0, () => au.pause());
  };
  $('enhPlay').addEventListener('click', () => setPlay(!playing));
  const switchTo = i => {
    idx = i;
    if (playing) fadeTo(0, () => { load(); au.volume = 0; au.play().then(() => fadeTo(vol)).catch(() => {}); });
    else load();
  };
  $('enhNext').addEventListener('click', () => { auto = false; switchTo((idx + 1) % TRACKS.length); });
  $('enhAuto').addEventListener('click', () => {
    auto = !auto;
    if (auto) switchTo(Math.max(0, TRACKS.findIndex(t => t[0] === (DEFAULT[page] || 'title'))));
    else { label(); persist(); }
  });
  // 跨頁續播：上一頁在播的話，這頁第一次點擊／觸摸就自動接著播（瀏覽器不允許無互動自動出聲）
  if (saved.playing) {
    const resume = () => { document.removeEventListener('pointerdown', resume, true); if (!playing) setPlay(true); };
    document.addEventListener('pointerdown', resume, true);
    $('enhPlay').textContent = '♪ 續播';
  }
  $('enhVol').addEventListener('input', e => {
    vol = e.target.value / 100; persist();
    if (playing) { clearInterval(fadeTimer); au.volume = vol; }
  });
  // 循環接縫交叉淡化：曲末 2.5 秒淡出、重播淡入（loop 已開，這裡只做音量包絡）
  au.addEventListener('timeupdate', () => {
    if (!playing || !isFinite(au.duration) || au.duration < 8) return;
    const remain = au.duration - au.currentTime;
    if (remain < 2.5) au.volume = Math.max(0, vol * remain / 2.5);
    else if (au.currentTime < 2.5) au.volume = Math.min(vol, vol * au.currentTime / 2.5 + .02);
  });
  document.addEventListener('visibilitychange', () => {
    if (!playing) return;
    if (document.hidden) au.pause();
    else au.play().catch(() => {});
  });

  /* ---------- 5★ 登用演出（登用頁）：卡片翻開瞬間金箔爆發＋「名將登用」橫幅＋太鼓銅鑼 ----------
     只觀察既有卡片的 flipped class，不動抽卡邏輯；reduced-motion 時只留橫幅、不放粒子。 */
  if (page === 'gacha') {
    let actx = null;
    const drumBell = () => {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended') actx.resume();
        const t = actx.currentTime;
        // 太鼓：低頻正弦快速衰減
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(150, t);
        o.frequency.exponentialRampToValueAtTime(52, t + .45);
        g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .55);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .6);
        // 銅鑼／鈴：非諧和泛音緩衰減
        [523.25, 783.99, 1244.5].forEach((f, i) => {
          const o2 = actx.createOscillator(), g2 = actx.createGain();
          o2.type = 'sine'; o2.frequency.value = f;
          g2.gain.setValueAtTime(.12 / (i + 1), t + .05);
          g2.gain.exponentialRampToValueAtTime(.0008, t + 2.2);
          o2.connect(g2).connect(actx.destination); o2.start(t + .05); o2.stop(t + 2.3);
        });
      } catch (e) {}
    };
    const burst = card => {
      const r = card.getBoundingClientRect();
      const banner = document.createElement('div');
      banner.className = 'enh-five-banner'; banner.textContent = '名 將 登 用';
      document.body.append(banner);
      setTimeout(() => banner.classList.add('show'), 20);
      setTimeout(() => { banner.classList.remove('show'); setTimeout(() => banner.remove(), 600); }, 2100);
      drumBell();
      if (reduced) return;
      const cv = document.createElement('canvas');
      cv.className = 'enh-five-canvas'; cv.setAttribute('aria-hidden', 'true');
      cv.width = innerWidth; cv.height = innerHeight;
      document.body.append(cv);
      const c = cv.getContext('2d');
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const ps = Array.from({ length: 130 }, () => {
        const a = Math.random() * Math.PI * 2, v = 1.2 + Math.random() * 5.2;
        return { x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6,
                 s: 1.6 + Math.random() * 3.6, rot: Math.random() * 6.28, vr: -.12 + Math.random() * .24,
                 leaf: Math.random() < .3, life: 1, decay: .008 + Math.random() * .01 };
      });
      const t0 = performance.now();
      const frame = now => {
        c.clearRect(0, 0, cv.width, cv.height);
        let alive = false;
        for (const p of ps) {
          if (p.life <= 0) continue; alive = true;
          p.x += p.vx; p.y += p.vy; p.vy += .045; p.vx *= .985; p.rot += p.vr; p.life -= p.decay;
          c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
          c.fillStyle = p.leaf ? `rgba(200,68,44,${p.life * .9})` : `rgba(240,199,102,${p.life})`;
          c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
          c.restore();
        }
        if (alive && now - t0 < 3400) requestAnimationFrame(frame); else cv.remove();
      };
      requestAnimationFrame(frame);
    };
    const seen = new WeakSet();
    new MutationObserver(muts => {
      for (const m of muts) {
        const el = m.target;
        if (el.classList?.contains('card') && el.classList.contains('r5') &&
            el.classList.contains('flipped') && !seen.has(el)) {
          seen.add(el); burst(el);
        }
      }
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }
})();

/* 戰棋背景切換（v3）：紅葉平原／豪雨河川／雪夜城下／無背景，記憶選擇 */
(() => {
  if (document.currentScript?.dataset.page !== 'slg') return;
  const BGS = [['village','SRPG村莊'],['maple','紅葉平原'],['rain','豪雨河川'],['snow','雪夜城下'],['none','無背景']];
  let cur = 'maple';
  try { cur = localStorage.getItem('enhBoardBg') || 'maple'; } catch (e) {}
  const apply = () => {
    const board = document.getElementById('board');
    if (!board) return;
    board.classList.toggle('enh-nobg', cur === 'none');
    if (cur !== 'none') board.style.setProperty('--enhBg', `url('assets/bg/${cur}.webp')`);
    bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bg === cur)));
  };
  const bar = document.createElement('div');
  bar.className = 'enh-bgbar';
  bar.innerHTML = '<span>戰場背景</span>' + BGS.map(([k, l]) =>
    `<button type="button" data-bg="${k}" aria-pressed="false">${l}</button>`).join('');
  bar.addEventListener('click', e => {
    const b = e.target.closest('button[data-bg]'); if (!b) return;
    cur = b.dataset.bg;
    try { localStorage.setItem('enhBoardBg', cur); } catch (err) {}
    apply();
  });
  const mount = () => {
    const wrap = document.querySelector('.boardwrap');
    if (wrap && !bar.isConnected) { wrap.before(bar); apply(); }
  };
  mount();
  new MutationObserver(mount).observe(document.body, { childList: true, subtree: true });
})();
