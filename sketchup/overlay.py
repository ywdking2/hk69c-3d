#!/usr/bin/env python3
"""把 hk69c_shell.json 的墙线叠到楼书第 49 页裁图上，输出 overlay.html 供目视核对。
用法：overlay.py <楼书裁图.png> <输出.html>   （裁图 = pdftoppm -r 600 -x 1700 -y 3950 -W 1500 -H 1550）"""
import json, base64, sys, os
here = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(here, 'hk69c_shell.json')))
png, out = sys.argv[1], sys.argv[2]
SX = 6900 / (350.51 - 220.28); SY = 5325 / (597.28 - 497.12)   # mm / pt，由楼书标注反算
def px(p): return ((p[0] / SX + 220.28 - 204) / 0.12, ((597.28 - p[1] / SY) - 474) / 0.12)
def poly(pts, **a):
    s = ' '.join('%.1f,%.1f' % px(p) for p in pts)
    return '<polygon points="%s" %s/>' % (s, ' '.join('%s="%s"' % (k.replace('_', '-'), v) for k, v in a.items()))
b64 = base64.b64encode(open(png, 'rb').read()).decode()
o = ['<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1550">',
     '<image href="data:image/png;base64,%s" width="1500" height="1550" opacity="0.55"/>' % b64]
for w in G['walls']:
    full = w['z'] == [0, G['H']]
    col = '#0a0' if w['k'] == 'S' else '#06f'
    o.append(poly(w['pts'], fill=col if full else 'none', fill_opacity=0.35, stroke=col, stroke_width=2,
                  stroke_dasharray='' if full else '6,4'))
for g in G['glass']: o.append(poly(g['pts'], fill='#f0f', stroke='#f0f', stroke_width=2))
for d in G['doors']:
    h = d['hinge']; e = [h[0] + d['open'][0] * d['w'], h[1] + d['open'][1] * d['w']]
    c = [h[0] + d['closed'][0] * d['w'], h[1] + d['closed'][1] * d['w']]
    (x1, y1), (x2, y2), (x3, y3) = px(h), px(e), px(c)
    r = d['w'] / SX / 0.12
    o.append('<path d="M%.1f,%.1f L%.1f,%.1f A%.1f,%.1f 0 0 %d %.1f,%.1f" fill="none" stroke="#f80" stroke-width="3"/>' % (
        x1, y1, x2, y2, r, r, 1 if (x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1) > 0 else 0, x3, y3))
for s in G['slabs'][1:]: o.append(poly(s['pts'], fill='none', stroke='#a0f', stroke_width=2, stroke_dasharray='10,5'))
for g in G['guides']:
    o.append('<polyline points="%s" fill="none" stroke="#a0f" stroke-width="2"/>' % ' '.join('%.1f,%.1f' % px(p) for p in g['pts']))
o.append('</svg></body></html>')
open(out, 'w').write('\n'.join(o))
