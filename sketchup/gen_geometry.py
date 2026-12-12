#!/usr/bin/env python3
"""海瑅灣 I 2A座 69樓 C室 —— 毛坯户型几何（单位 mm）。
来源：售樓說明書 2026-02-26 版 PDF 第 49 页（印刷 46 页），结构尺寸。
坐标：原点 = 主人房左墙内侧 × 窗线内侧；x 向右（客厅方向），y 向入户门方向，z 向上。
输出 hk69c_shell.json，供 build_shell.rb（SketchUp）和 overlay.py（核对图）共用。"""
import json, os
H = 3000          # 层高 3150 − 楼板 150（楼书第 48 页）
DOOR_H = 2100     # 假设：楼书不给室内门洞高
# 书房窗（楼书叫睡房，12-12 起一律叫书房）：由楼书第 247 页立面图（矢量，1:1000，层距 8.944pt = 3150 ⇒ 352mm/pt）量得：
#   楼面基准取露台板边白带的上沿（y=509.23）；露台扶手上沿落在 +1100~+1185，与法定最低 1100 吻合，可作旁证。
#   观景玻璃底 +380、顶 +2494（玻璃高约 2115）；可开扇下沿约 +890，其下是固定扇。
#   图面栅格 0.12pt ≈ 42mm，基准线本身有 ±1~2 格的不确定，整体按 ±100 计，交楼实测为准。
SILL, HEAD = 380, 2500
BATH_SILL, BATH_HEAD = 900, 2400   # 假设：浴室窗在凹位，立面图上量不到
GLZ_HEAD = 2400   # 客厅玻璃 / 趟门顶：立面图量得可见玻璃顶 ≈ 2370、上层露台底 ≈ 2455
RAIL_H = 1150     # 露台扶手：立面图量得 1100~1185
walls, glass, doors, slabs, guides, labels, dims = [], [], [], [], [], [], []
def R(x0, y0, x1, y1): return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
def wall(k, pts, z0=0, z1=H, name=''): walls.append(dict(k=k, pts=pts, z=[z0, z1], name=name))
def door_gap(k, pts, name): wall(k, pts, DOOR_H, H, name + ' 门楣')
def window(k, x0, x1, name, sill=SILL, head=HEAD, y0=-300, y1=0):
    if sill > 0: wall(k, R(x0, y0, x1, y1), 0, sill, name + ' 窗台墙')
    wall(k, R(x0, y0, x1, y1), head, H, name + ' 窗楣')
    glass.append(dict(pts=R(x0, -210, x1, -190), z=[sill, head], name=name))

# ---------- 厚墙（≥150，按结构墙处理） ----------
S = 'S'
wall(S, [[0, 0], [0, 3600], [-250, 3600], [-250, 3400], [-133, 3376], [-457, 0]], name='主人房左墙（外侧斜面）')
wall(S, R(-457, -300, 0, 0), name='左下转角（外立面细部已简化）')
wall(S, R(-250, 3600, 2075, 3900), name='主人房顶墙 300')
wall(S, R(1925, 3900, 2075, 4625), name='浴室外墙 150')
wall(S, R(1925, 4625, 2075, 5225), 0, BATH_SILL, '浴室窗 窗台墙')
wall(S, R(1925, 4625, 2075, 5225), BATH_HEAD, H, '浴室窗 窗楣')
glass.append(dict(pts=R(1990, 4625, 2010, 5225), z=[BATH_SILL, BATH_HEAD], name='浴室窗 600（高度假设）'))
wall(S, R(1925, 5225, 3300, 5525), name='浴室顶墙 300')
wall(S, R(3300, 5225, 3625, 5625), name='浴室/厨房顶墙交接')
wall(S, R(3625, 5325, 7145, 5625), name='厨房/玄关顶墙 300')
wall(S, R(6900, 0, 7145, 4225), name='客厅右墙 245')
door_gap(S, R(6900, 4225, 7145, 5325), '入户门 1100')
wall(S, R(6620, -1270, 7145, 0), name='露台右侧墙 523')
wall(S, R(6375, -1270, 6620, -1145), name='露台右侧墙垛')
wall(S, R(6375, -1695, 6495, -1270), name='露台右侧墙垛')
wall(S, R(3525, -300, 4250, 0), name='书房窗边实墙 645+75（冷气机平台后，凹位已简化）')
# 窗墙（外墙带 300 = 100 + 200）
window(S, 0, 2050, '主人房窗')
wall(S, R(2050, -300, 2125, 0), name='两房之间窗中梃')
window(S, 2125, 3525, '书房窗')
window(S, 4250, 5440, '客厅固定玻璃（推定落地，待核实）', sill=0, head=GLZ_HEAD)
window(S, 5440, 6620, '客厅趟门', sill=0, head=GLZ_HEAD)

# ---------- 薄墙（75 / 100，推定非结构间隔墙，拆改前须核实） ----------
P = 'P'
wall(P, R(2050, 0, 2125, 2050), name='主人房/书房 间隔 75')
wall(P, R(2050, 2050, 3320, 2125), name='书房顶墙 75')
door_gap(P, R(3320, 2050, 4175, 2125), '书房门 855')
wall(P, R(4175, 0, 4250, 2125), name='书房/客厅 间隔 75')
wall(P, R(2000, 3000, 2725, 3075), name='浴室底墙 75')
door_gap(P, R(2725, 3000, 3525, 3075), '浴室门 800')
wall(P, R(2000, 3075, 2075, 3600), name='浴室/主人房 间隔 75')
wall(P, R(3525, 3000, 3625, 5225), name='浴室/厨房 间隔 100')
wall(P, R(5320, 4725, 5420, 5325), name='厨房墙垛 100×600')
door_gap(P, R(2385, 2125, 2460, 3000), '主人房门 875')

# ---------- 门扇（按楼书图示开启方向，门扇宽为图上量得） ----------
doors += [
    dict(name='入户门', hinge=[6900, 5275], open=[-1, 0], closed=[0, -1], w=900),
    dict(name='主人房门', hinge=[2420, 2975], open=[-1, 0], closed=[0, -1], w=710),
    dict(name='书房门', hinge=[4150, 2090], open=[0, -1], closed=[-1, 0], w=700),
    dict(name='浴室门', hinge=[3500, 3040], open=[0, 1], closed=[-1, 0], w=640),
]
for d in doors: d.update(h=DOOR_H, t=45)

# ---------- 楼板 ----------
slabs.append(dict(name='室内楼板', k='floor', z=[-150, 0], pts=[
    [-457, -300], [7145, -300], [7145, 5625], [3300, 5625], [3300, 5525], [1925, 5525],
    [1925, 3900], [-250, 3900], [-250, 3400], [-133, 3376], [-457, 0]]))
slabs.append(dict(name='露台+工作平台', k='balcony', z=[-200, -50], pts=[
    [4250, -1678], [6375, -1678], [6375, -1145], [6620, -1145], [6620, -300], [4250, -300]]))
slabs.append(dict(name='冷气机平台（户外）', k='acp', z=[-200, -50], pts=R(3525, -1678, 4250, -300)))
# 露台栏河（高度为假设）
glass.append(dict(pts=R(4250, -1640, 6375, -1620), z=[-50, RAIL_H - 50], name='露台栏河（扶手高约 1150，立面图量得）'))
glass.append(dict(pts=R(4250, -1640, 4270, -300), z=[-50, RAIL_H - 50], name='露台左侧挡板（假设）'))

# ---------- 地面参考线 ----------
guides.append(dict(name='开放式厨房范围（楼书点划线）', pts=[[3625, 3575], [5320, 3575], [5320, 4725]]))
guides.append(dict(name='露台 / 工作平台 分界（楼书虚线）', pts=[[5132, -300], [5132, -1678]]))

# ---------- 房间 ----------
def area(p):
    return abs(sum(p[i][0]*p[(i+1) % len(p)][1] - p[(i+1) % len(p)][0]*p[i][1] for i in range(len(p)))) / 2e6
rooms = {
 '主人房 MBR': [[0, 0], [2050, 0], [2050, 2125], [2385, 2125], [2385, 3000], [2000, 3000], [2000, 3600], [0, 3600]],
 '书房 BR': R(2125, 0, 4175, 2050),
 '浴室 BATH': R(2075, 3075, 3525, 5225),
 '客饭厅+开放式厨房+走道': [[4250, 0], [6900, 0], [6900, 5325], [5420, 5325], [5420, 4725], [5320, 4725], [5320, 5325],
                    [3625, 5325], [3625, 3000], [2460, 3000], [2460, 2125], [4250, 2125]],
}
pos = {'主人房 MBR': [1000, 1500], '书房 BR': [3150, 1000], '浴室 BATH': [2800, 4300], '客饭厅+开放式厨房+走道': [4950, 2650]}   # 12-12 电视与沙发对调后，原位（5575, 1800）被新沙发盖住，挪到圆桌西边空地（V7 / 新方案都空）
for n, p in rooms.items():
    labels.append(dict(text='%s\n%.2f m²' % (n, area(p)), at=pos[n], area=round(area(p), 3)))
labels += [dict(text='开放式厨房 O.KIT', at=[4470, 4600]), dict(text='露台 BAL. 2.0 m²', at=[5900, -900]),
           dict(text='工作平台 U.P. 1.5 m²', at=[4690, -900]), dict(text='冷气机平台', at=[3890, -1000]),
           dict(text='入户门', at=[6700, 4775])]
# ---------- 尺寸标注（楼书原值） ----------
dims += [
    dict(a=[0, 700], b=[2050, 700], off=[0, -300], v=2050), dict(a=[2125, 700], b=[4175, 700], off=[0, -300], v=2050),
    dict(a=[4250, 700], b=[6900, 700], off=[0, -300], v=2650), dict(a=[400, 0], b=[400, 3600], off=[-150, 0], v=3600),
    dict(a=[2500, 0], b=[2500, 2050], off=[-150, 0], v=2050), dict(a=[6500, 0], b=[6500, 5325], off=[150, 0], v=5325),
    dict(a=[2075, 3500], b=[3525, 3500], off=[0, 200], v=1450), dict(a=[2300, 3075], b=[2300, 5225], off=[-100, 0], v=2150),
    dict(a=[3625, 5000], b=[5320, 5000], off=[0, 150], v=1695), dict(a=[5420, 5000], b=[6900, 5000], off=[0, 150], v=1480),
    dict(a=[0, 2600], b=[2385, 2600], off=[0, 150], v=2385), dict(a=[3000, 2125], b=[3000, 3000], off=[150, 0], v=875),
    dict(a=[0, 6000], b=[6900, 6000], off=[0, 250], v=6900),
]
out = dict(H=H, DOOR_H=DOOR_H, SILL=SILL, HEAD=HEAD, BATH_SILL=BATH_SILL, BATH_HEAD=BATH_HEAD, GLZ_HEAD=GLZ_HEAD, RAIL_H=RAIL_H, walls=walls, glass=glass, doors=doors, slabs=slabs,
           guides=guides, labels=labels, dims=dims, rooms={k: dict(pts=v, area=round(area(v), 3)) for k, v in rooms.items()})
here = os.path.dirname(os.path.abspath(__file__))
json.dump(out, open(os.path.join(here, 'hk69c_shell.json'), 'w'), ensure_ascii=False, indent=1)
tot = sum(area(v) for v in rooms.values())
print('rooms:', {k: round(area(v), 2) for k, v in rooms.items()}, '室内净面积合计 %.2f m²' % tot)
print('楼板外轮廓面积 %.2f m²（对照：实用面积 42.634 − 露台 2.0 − 工作平台 1.5 = 39.134）' % area(slabs[0]['pts']))
print('walls', len(walls), 'glass', len(glass), 'doors', len(doors))
