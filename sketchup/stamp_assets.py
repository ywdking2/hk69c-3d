#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""给 index.html 里本地脚本的引用盖内容版本号：src="plan.js" → src="plan.js?v=<sha256 前 10 位>"。
用法：python3 -I sketchup/stamp_assets.py（改了任何 .js、重跑 export_web.py 或发布效果图之后、提交之前跑；可重复跑）。

为什么（2026-12-17）：GitHub Pages 让浏览器缓存 10 分钟，HTML 和 JS 各自过期，
刚看过网页的人会拿到「新 HTML + 旧 plan.js / app.js」，页面新旧混搭。版本号跟着文件内容变，
HTML 一换，脚本地址也换，就不会用到旧缓存。tests/validation.cjs 会核对版本号和文件内容一致。
"""
import hashlib, os, re

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
p = os.path.join(root, 'index.html')
html = open(p, encoding='utf-8').read()


def stamp(m):
    src = m.group(1)
    with open(os.path.join(root, src), 'rb') as f:
        v = hashlib.sha256(f.read()).hexdigest()[:10]
    return '<script src="%s?v=%s"></script>' % (src, v)


new, n = re.subn(r'<script src="([^":?]+\.js)(?:\?v=[0-9a-f]*)?"></script>', stamp, html)
if new != html:
    open(p, 'w', encoding='utf-8').write(new)
print('index.html：%d 个脚本，%s' % (n, '已更新版本号' if new != html else '版本号本来就对'))
