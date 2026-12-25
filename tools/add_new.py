# 新上線武將（tools/new_generals.txt，遊戲內畫面收集）併入 land.json 與 generals_extra.json：python3 tools/add_new.py .
# 可以重複執行（每次覆蓋同名資料）。和 add_preview.py 一樣不重跑 build_land.py；build_land.py 重建後會自動呼叫這支。
import json, sys
repo = sys.argv[1] if len(sys.argv) > 1 else '.'
P, PX = f'{repo}/land.json', f'{repo}/generals_extra.json'
D = json.load(open(P, encoding='utf-8'))
X = json.load(open(PX, encoding='utf-8'))
STAT_KEYS = ['武勇', '智略', '統率', '速度', '政務', '魅力']
KIND = {'主': '主動', '突': '突擊', '指': '指揮', '被': '被動'}
src = {}
for raw in open(f'{repo}/tools/new_generals.txt', encoding='utf-8'):
    line = raw.rstrip('\n')
    if not line.strip() or line.startswith('#'): continue
    f = line.split('|'); tag = f[0]
    if tag == 'S':
        n, cost, fac, house, season, lv, *rest = f[1:]
        vals, (inn, kind, tags, traits) = rest[:6], rest[6:]
        st = {}
        for k, v in zip(STAT_KEYS, vals):
            a, b = map(float, v.split()); st[k] = [round(a - b * (int(lv) - 1), 2), b]
        D['stats'][n] = dict(r=5, c=int(cost), f=fac, st=st, inn=inn, kind=kind, tags=tags.split(','), traits=traits.split(','), season=season)
        D['innate'][n] = inn
        D['kind'][inn] = KIND[kind]
        X.setdefault(n, {})['house'] = house
    elif tag == 'T':
        D['traitText'].setdefault(f[1], {})[f[2]] = f[3]
    elif tag == 'K':
        s, g, kind, tags, target, rate, text, boss = f[1:9]
        t = dict(g=g, kind=kind, tags=tags, target=target, rate=rate, text=text)
        if boss: t['boss'] = boss
        D['skillText'][s] = t; D['skills'][s] = g; D['kind'][s] = kind
    elif tag == 'R':
        D['skillText'][f[1]]['arm'] = f[2]
    elif tag == 'G':
        D['teach'][f[1]] = f[2]
        D['skills'].setdefault(f[2], 'S')
    elif tag == 'X':
        n, tags, cv, heijo = f[1:5]
        x = X.setdefault(n, {})
        x.update(tags=tags.split(',') if tags else [], hg=bool(heijo), cv=cv)
        if heijo: x['heijo'] = dict(name=heijo, cat='', text='')
        else: x.pop('heijo', None)
    elif tag == 'B':
        X.setdefault(f[1], {})['story'] = f[2]
    elif tag == 'V':
        src[f[1]] = f[2]
    else:
        raise SystemExit(f'不認得的行：{line}')
for n, s in src.items():
    X.setdefault(n, {}).update(src=s, q='能力、特性、戰法、傳授、兵學、標籤、傳記皆為遊戲內畫面確認')
json.dump(D, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(X, open(PX, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('new generals:', ', '.join(src) or '-')
