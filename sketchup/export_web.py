#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把模型数据打成网页用的 data.js（window.HK69C）。改了 gen_geometry.py / gen_furniture.py / budget.json 之后重跑。
用法：python3 -I sketchup/export_web.py"""
import json, os
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
shell = json.load(open(os.path.join(here, 'hk69c_shell.json'), encoding='utf-8'))
fur = json.load(open(os.path.join(here, 'hk69c_furniture.json'), encoding='utf-8'))
budget = json.load(open(os.path.join(root, 'budget.json'), encoding='utf-8'))
data = {'shell': shell, 'furniture': fur, 'budget': budget}
out = os.path.join(root, 'data.js')
open(out, 'w', encoding='utf-8').write('// 由 sketchup/export_web.py 生成，不要手改\nwindow.HK69C = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('data.js', os.path.getsize(out), 'bytes')
