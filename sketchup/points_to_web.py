#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""点位表网页版：把 build_elev.rb 里的 POINTS 生成 drawings/points.html。
用法：python3 -I sketchup/points_to_web.py（改了 build_elev.rb 的 POINTS 之后、提交之前跑；可重复跑）。

为什么（2026-12-17）：立面交底图 PDF 要在 SketchUp 里出（build_elev.rb → LayOut），SketchUp 试用期 12-17 到期后出不了；
用户当天定了几项点位（客厅摄像头、书房独立回路、扫地机位、床头投影供电、露台防水插座），PDF 里的点位表还停在 12-15 版。
网页版直接从同一份 POINTS 生成，不用 SketchUp，改了就能上线。页面里写着 POINTS 那一段的 sha256，测试核对两边一致。
读 POINTS 用系统自带的 ruby 求值（只求值本仓库这一段数组字面量）。
"""
import hashlib, html, json, os, re, subprocess

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
src = open(os.path.join(here, 'build_elev.rb'), encoding='utf-8').read()
m = re.search(r'POINTS = (\[.*?\n  \])\.freeze', src, re.S)
assert m, 'build_elev.rb 里找不到 POINTS'
block = m.group(1)
digest = hashlib.sha256(block.encode('utf-8')).hexdigest()[:12]
rows = json.loads(subprocess.run(
    ['/usr/bin/ruby', '-Eutf-8:utf-8', '-rjson', '-e', 'puts eval(STDIN.read).to_json'],
    input=block, capture_output=True, text=True, check=True).stdout)

def esc(s): return html.escape(str(s), quote=True)

def status_class(s):
    if s.startswith('取消') or s.startswith('不用'): return 'off'
    if '待' in s[:6] or '建议' in s[:6] or '可选' in s[:4]: return 'todo'
    if '收楼' in s[:6]: return 'site'
    return 'ok'

n_items = sum(1 for r in rows if r[0] != 'sec')
counts = {'ok': 0, 'todo': 0, 'site': 0, 'off': 0}
body = []
for r in rows:
    if r[0] == 'sec':
        body.append('<tr class="sec"><th colspan="6" scope="rowgroup">%s</th></tr>' % esc(r[1]))
        continue
    no, fig, where, what, pos, st = r
    k = status_class(st); counts[k] += 1
    new = '12-17' in ''.join(r)
    body.append(
        '<tr%s><td class="no">%s</td><td class="fig">%s</td><td class="where">%s%s</td><td class="what">%s</td><td class="pos">%s</td>'
        '<td class="st"><span class="pill %s">%s</span></td></tr>' % (
            ' class="new"' if new else '', esc(no), esc(fig), esc(where),
            '<span class="tag">12-17 改</span>' if new else '', esc(what), esc(pos), k, esc(st)))

page = '''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="points-sha256" content="%(digest)s">
<title>点位表 · V8（网页版）</title>
<style>
:root{--bg:#f7f4ed;--panel:#eae4d8;--line:#d6cec0;--ink:#202227;--ink-2:#4b4d52;--mute:#6f6a62;--accent:#a4601a;--sky:#3f6f8c;--ok:#2f6b3a;--todo:#8a5a00;--site:#3f6f8c}
@media (prefers-color-scheme: dark){:root{--bg:#15181d;--panel:#252a31;--line:#343a43;--ink:#e9e5dd;--ink-2:#c5c0b6;--mute:#a09a90;--accent:#e0a45c;--sky:#86b6d0;--ok:#7dbb8a;--todo:#e0b45c;--site:#86b6d0}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.55 -apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}
main{max-width:1180px;margin:0 auto;padding:24px 20px 48px}
h1{font-size:20px;margin:0 0 6px;font-weight:600}
p{margin:0 0 8px;color:var(--ink-2)}
a{color:var(--sky)}
.sum{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 18px}
.pill{display:inline-block;border-radius:999px;padding:1px 9px;font-size:12px;border:1px solid currentColor;white-space:nowrap}
.pill.ok{color:var(--ok)}.pill.todo{color:var(--todo)}.pill.site{color:var(--site)}.pill.off{color:var(--mute)}
table{width:100%%;border-collapse:collapse}
th,td{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid var(--line)}
thead th{font-size:12px;color:var(--mute);font-weight:600;position:sticky;top:0;background:var(--bg)}
tr.sec th{background:var(--panel);font-size:14px;color:var(--ink);padding:7px 10px}
td.no{font-weight:600;width:3em}
td.fig{color:var(--mute);font-size:12px;width:7em}
td.where{width:15%%}
td.pos{width:24%%;color:var(--ink-2)}
td.st{width:9em}
.tag{display:inline-block;margin-left:6px;font-size:12px;color:var(--accent);font-weight:600}
tr.new td.no{color:var(--accent)}
@media (max-width:720px){
  main{padding:16px 14px 40px}
  thead{display:none}
  table,tbody,tr,td,th{display:block;width:auto!important}
  tr{border-bottom:1px solid var(--line);padding:8px 0}
  tr.sec{border:0;padding:0;margin-top:14px}
  td{border:0;padding:2px 0}
  td.no,td.fig,td.st{display:inline-block;margin-right:8px}
  td.where{font-weight:600}
  td.pos::before{content:"定位：";color:var(--mute)}
}
</style>
</head>
<body>
<main>
<h1>点位表 · V8（网页版）</h1>
<p>插座、出线、网线、电源位共 %(n)d 项，从立面交底图用的同一份数据生成。<b>以本页为准</b>：立面交底图 PDF 里的点位表还是 12-15 版，标「12-17 改」的几项以本页为准。</p>
<p>「图上」是立面图编号（如 E2-⑥ 是入户墙立面第 ⑥ 条图注），「—」是立面图上没画的。标「待定」的收楼后对图再定，水电进场前不要按示意位置直接开孔。<a href="../">← 回到 3D 方案</a> · <a href="elev-v8.pdf">立面交底图 PDF</a></p>
<div class="sum"><span class="pill ok">已定 %(ok)d</span><span class="pill todo">待定 / 建议 %(todo)d</span><span class="pill site">收楼确认 %(site)d</span><span class="pill off">取消 / 不用 %(off)d</span></div>
<table>
<thead><tr><th>#</th><th>图上</th><th>位置</th><th>内容</th><th>定位 / 高度</th><th>状态</th></tr></thead>
<tbody>
%(body)s
</tbody>
</table>
</main>
</body>
</html>
''' % dict(digest=digest, n=n_items, body='\n'.join(body), **counts)

out = os.path.join(root, 'drawings', 'points.html')
old = open(out, encoding='utf-8').read() if os.path.exists(out) else None
if old != page:
    open(out, 'w', encoding='utf-8').write(page)
print('drawings/points.html：%d 项（已定 %d、待定/建议 %d、收楼 %d、取消 %d），%s' % (
    n_items, counts['ok'], counts['todo'], counts['site'], counts['off'], '已更新' if old != page else '本来就是最新'))
