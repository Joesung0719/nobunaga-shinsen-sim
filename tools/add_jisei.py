# 時勢武英（PK3 功鎮四國，tools/jisei.txt）併入 land.json：python3 tools/add_jisei.py .   可重複執行
import json, sys
repo = sys.argv[1] if len(sys.argv) > 1 else '.'
P = f'{repo}/land.json'
D = json.load(open(P, encoding='utf-8'))
SEASON = 'PK3 功鎮四國'
# 引擎未模擬（或近似）的強化，畫面上標出來
TODO = {'雙騎': '未模擬', '順勢': '未模擬', '並進': '自身為大將時「目標改友軍群體」未模擬',
        '迅猛': '「受速度影響」係數未知，先用 +10', '練兵·騎兵': '近似：全隊全屬性 +2%，沒檢查等級上限', '練兵·足輕': '近似：全隊全屬性 +2%，沒檢查等級上限',
        '提格': 'COST+1 不影響戰鬥'}
J = {'season': SEASON, 'name': '時勢武英',
     'rule': '以玩家現有的武將複製一隻（紅度照原卡；沒有該武將就是白板 0 紅登場），加上特製戰法與特性，兵學點直接 5 點。特異強化 2 選 1、一般強化 4 選 2。',
     'src': 'Joe 2026-12-19 遊戲截圖 13 張', 'todo': TODO, 'gens': {}}
for raw in open(f'{repo}/tools/jisei.txt', encoding='utf-8'):
    line = raw.rstrip('\n')
    if not line.strip() or line.startswith('#'): continue
    f = line.split('|'); tag = f[0]
    if tag in 'PN':
        g = J['gens'].setdefault(f[1], {'sp': [], 'gen': []})
        g['sp' if tag == 'P' else 'gen'].append([f[2], f[3]])
    elif tag == 'K':
        s, base, who = f[1:4]
        t = dict(D['skillText'][base]); t.pop('pre', None); t.pop('ev', None)
        t.update(only=who, ev='時勢武英', season=SEASON, base=base)
        D['skillText'][s] = t; D['skills'][s] = D['skills'].get(base, t.get('g', 'S')); D['kind'][s] = t['kind']
    elif tag == 'D':
        J['gens'][f[1]]['def'] = {'sp': f[2], 'gen': f[3].split(',') if f[3] else []}
D['jisei'] = J
json.dump(D, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('jisei:', ', '.join(J['gens']))
