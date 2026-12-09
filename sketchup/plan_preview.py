#!/usr/bin/env python3
"""由 hk69c_shell.json 画一张平面预览（HTML/SVG），不依赖 SketchUp。用法：plan_preview.py <输出.html>"""
import json, sys, os
here = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(here, 'hk69c_shell.json')))
K = 0.12; X0, Y0 = -900, 7200           # px/mm；视口左上角对应的 mm
W, Hh = int((7600 + 900) * K), int((7200 + 2200) * K)
def P(p): return ((p[0] - X0) * K, (Y0 - p[1]) * K)
def poly(pts, **a):
    return '<polygon points="%s" %s/>' % (' '.join('%.1f,%.1f' % P(p) for p in pts),
                                          ' '.join('%s="%s"' % (k.replace('_', '-'), v) for k, v in a.items()))
o = ['<html><head><meta charset="utf-8"></head><body style="margin:0;background:#fff">',
     '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" font-family="PingFang SC, Helvetica, sans-serif">' % (W, Hh)]
col = {'floor': '#f3ecdf', 'balcony': '#dfe6ea', 'acp': '#ececf0'}
for s in G['slabs']: o.append(poly(s['pts'], fill=col[s['k']], stroke='#bbb', stroke_width=1))
for w in G['walls']:
    if w['z'][0] != 0: continue
    full = w['z'][1] == G['H']
    c = '#555' if w['k'] == 'S' else '#d98a2b'
    o.append(poly(w['pts'], fill=c if full else '#c9c9c9', stroke=c, stroke_width=1))
for g in G['glass']: o.append(poly(g['pts'], fill='#2b8fd9', stroke='#2b8fd9', stroke_width=2))
for d in G['doors']:
    h = d['hinge']; e = [h[0] + d['open'][0] * d['w'], h[1] + d['open'][1] * d['w']]
    c = [h[0] + d['closed'][0] * d['w'], h[1] + d['closed'][1] * d['w']]
    (x1, y1), (x2, y2), (x3, y3) = P(h), P(e), P(c); r = d['w'] * K
    sw = 1 if (x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1) > 0 else 0
    o.append('<path d="M%.1f,%.1f L%.1f,%.1f" stroke="#7a4a22" stroke-width="4"/>' % (x1, y1, x2, y2))
    o.append('<path d="M%.1f,%.1f A%.1f,%.1f 0 0 %d %.1f,%.1f" fill="none" stroke="#7a4a22" stroke-width="1" stroke-dasharray="4,3"/>' % (x2, y2, r, r, sw, x3, y3))
for g in G['guides']:
    o.append('<polyline points="%s" fill="none" stroke="#888" stroke-width="1.2" stroke-dasharray="10,4,2,4"/>' % ' '.join('%.1f,%.1f' % P(p) for p in g['pts']))
for dm in G['dims']:
    a = [dm['a'][0] + dm['off'][0], dm['a'][1] + dm['off'][1]]; b = [dm['b'][0] + dm['off'][0], dm['b'][1] + dm['off'][1]]
    (x1, y1), (x2, y2) = P(a), P(b); mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#c0392b" stroke-width="1"/>' % (x1, y1, x2, y2))
    for (x, y) in ((x1, y1), (x2, y2)): o.append('<circle cx="%.1f" cy="%.1f" r="2.5" fill="#c0392b"/>' % (x, y))
    vert = abs(x1 - x2) < 1
    o.append('<text x="%.1f" y="%.1f" font-size="13" fill="#c0392b" text-anchor="middle" %s>%d</text>' % (
        mx - (5 if vert else 0), my - (0 if vert else 5), 'transform="rotate(-90 %.1f %.1f)"' % (mx - 5, my) if vert else '', dm['v']))
for l in G['labels']:
    x, y = P(l['at']); lines = l['text'].split('\n'); small = 'area' not in l
    for i, t in enumerate(lines):
        o.append('<text x="%.1f" y="%.1f" font-size="%d" font-weight="%s" fill="#222" text-anchor="middle">%s</text>' % (
            x, y + i * 19, 12 if small else (15 if i == 0 else 13), 'normal' if (small or i) else '600', t))
lg = [('#555', '厚墙 ≥150（按结构墙处理）'), ('#d98a2b', '薄墙 75/100（推定非结构间隔墙）'), ('#2b8fd9', '玻璃：窗 / 趟门 / 栏河'), ('#c9c9c9', '窗台墙（窗下）')]
for i, (c, t) in enumerate(lg):
    o.append('<rect x="24" y="%d" width="26" height="12" fill="%s"/><text x="58" y="%d" font-size="13" fill="#333">%s</text>' % (Hh - 150 + i * 22, c, Hh - 139 + i * 22, t))
o.append('<text x="24" y="30" font-size="18" font-weight="600" fill="#222">海瑅灣 I · 2A 座 69 樓 C 室 · 毛坯户型（楼书结构尺寸，mm）</text>')
o.append('<text x="24" y="52" font-size="12" fill="#666">来源：售樓說明書 2026-02-26 版 PDF 第 49 页。睡房窗台约 380、窗顶约 2500（立面图量得 ±100）；门洞高、浴室窗、客厅左段玻璃形式为假设。净高 3000（层高 3150 − 楼板 150）。</text>')
o.append('</svg></body></html>')
open(sys.argv[1], 'w').write('\n'.join(o)); print(W, Hh)
