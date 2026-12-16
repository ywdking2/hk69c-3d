> **历史文档（12-16 标注）**：这是 V8 早期的网页任务书，里面的电视位置、圆桌、绿色布艺、键盘 1–7、净距等都已过时；现行方案看网站「方案要点」和 README。

# 任务书：把网页版 3D 模型改成 V8 布局（数据驱动）

写于 2026-12-09。执行方：dsh 或 Antigravity。工作目录就是本仓库根目录，只在这里面改文件。

## 背景

`index.html` 是海瑅灣 的网页版 3D 户型模型（Three.js，无外部依赖，GitHub Pages 从 main 发布）。
它原来的场景是手写的 V7 布局：工作位在客厅、投影加幕布。方案已经改成 V8：

- 整套工作位（升降桌、六屏、主机、T630、UPS、机架层）进睡房 BR，贴主人房共墙；
- 客厅：98 吋电视挂入户墙、沙发、Ø900 圆餐桌，投影和幕布取消；
- 主人房：门后凹位通顶趟门衣柜、床头柜；
- 厨房：洗衣机格正上方做干衣机格。

V8 的几何已经有一份权威数据，是 SketchUp 模型用的同一份。**网页不要再手写任何家具或墙体坐标，全部从数据画。**

## 已经准备好的东西（不要改）

- `vendor/three.min.js`、`vendor/OrbitControls.js`：原来内嵌在页面里的库，已拆出来。`THREE.OrbitControls` 是全局的。
- `data.js`：`window.HK69C = { shell, furniture, budget }`，由 `sketchup/export_web.py` 生成，不要手改。
- `legacy/app-v7.js`、`legacy/index-v7.html`：旧版场景代码和旧页面，只作参考（材质、灯光、相机补间、面板样式、标注做法可以沿用），不要改、不要引用。
- `sketchup/` 目录整个不要动。
- `index.html` 现在末尾引用了 `vendor/three.min.js`、`vendor/OrbitControls.js`、`data.js`、`app.js` 四个脚本；`app.js` 还不存在，由你新写。

## 数据格式（单位都是 mm）

坐标：原点在主人房左墙内面 × 窗墙内面；x 向右；y 离开窗墙向屋里；z 向上。窗墙在 y=0。
旧代码的换算是 Three.js 位置 = (x·0.001, z·0.001, −y·0.001)，照用。

`HK69C.shell`
- `H`：结构净高 3000。
- `walls[]`：`{k, pts:[[x,y]…], z:[z0,z1], name}`，平面多边形拉伸成棱柱；`k` 是 `S`（厚墙）或 `P`（薄隔墙），两种给不同的灰度。
- `glass[]`：`{pts, z, name}`，半透明玻璃。
- `slabs[]`：`{k: floor|balcony|acp, pts, z, name}`，楼板、露台、冷气机平台。
- `doors[]`：`{name, hinge:[x,y], open:[dx,dy], closed:[dx,dy], w, h, t}`，门扇画成开到底的状态（从铰链沿 `open` 方向伸出 `w`，厚 `t`，高 `h`），地上画一条四分之一圆弧表示开启范围（从 `closed` 方向到 `open` 方向）。
- `rooms{}`：`名称 → {pts, area}`；`labels[]`：`{text, at:[x,y], area}` 房间名标注。
- `dims[]`、`guides[]` 可以不画。

`HK69C.furniture`
- `objects[]`：`{name, tag, parts:[{mat, box:[x0,y0,z0,x1,y1,z1], poly?:[[x,y]…]}]}`。有 `poly` 的部件是圆柱之类，用 `poly` 当底面、`box` 的 z0–z1 当高度拉伸；没有 `poly` 的就是长方体。
- `mat` 的颜色（RGB）：布艺 111,138,107｜布艺深 92,118,90｜橡木 185,141,92｜柜体 216,204,182｜柜体深 196,181,155｜黑 30,30,34｜深灰 60,64,72｜钢 154,161,168｜白 240,240,238｜服务器 59,69,80｜设备 64,81,95｜床垫 240,233,220｜幕面 235,235,240｜帘 138,127,112｜玻璃 120,180,230 透明度 0.35｜冲突 230,40,40 透明度 0.55。
- `cables[]`：`{name, tag, pts:[[x,y,z]…], d, mat, len_mm}`，沿折线画细管；`线-HDMI` 红 220,30,30，`线-预留` 橙 240,140,0。
- `labels[]`：`{text, at:[x,y,z], tag}`，家具标注。
- `variants`：`{PC:{title, tags:[…]}, V7:{title, tags:[…]}}`。一个物件、线、标注只在它的 `tag` 属于当前方案的 `tags` 时显示。**默认方案是 `PC`**（页面上叫「V8 现行方案」），`V7` 叫「V7 旧方案（工作位在客厅）」。
- `clearances`：`{说明文字: 数值mm}`。以「新 」开头的属于 PC 方案，以「V7 」开头的属于 V7 方案。
- `conflicts[]`：`{variant, a, b, area_mm2, bbox, z}`，该方案下的碰撞；PC 方案应当是 0 条。
- `section_z`：1550，剖切高度。

`HK69C.budget`：`{version, currency, status, note, groups:[{name, low, high, items:[…]}], total:{low, high}, options:[…]}`，金额单位万。`groups` 可能是空数组（还在重算），这时预算区块显示 `status` 那句话即可。字段缺失时不要报错。

## 要做的事

1. 新写 `app.js`：从 `window.HK69C` 画出整套户型和家具。
   - 方案切换按钮：V8 现行方案 / V7 旧方案。切换后家具、线、标注、净距列表、冲突提示都跟着变。
   - 墙体剖切开关：开的时候墙和高过 `section_z` 的家具只画到 `section_z`（能从上面看进屋里）；关的时候画全高并加天花。默认剖切。
   - 标注开关、预留线开关（显示或隐藏 `cables`）。
   - 视角按钮（键盘 1–7 也能切）：总览鸟瞰、平面俯视、客厅（从窗边看入户墙）、客厅（从入户看窗）、电脑室 BR、主人房、厨房洗衣角。相机位置自己按数据里的房间范围定，切换有补间；系统设了「减少动态效果」时直接跳。
   - 净距列表：当前方案的 `clearances`，每行「说明 + 数值 mm」，数值右对齐、等宽数字、千分位。
   - 冲突：当前方案有 `conflicts` 时红字列出，没有时写「无碰撞」。
   - 预算区块：从 `HK69C.budget` 渲染，不要把数字写死在 HTML 里。
2. 改 `index.html` 的面板和文字：
   - 标题改成「V8 · 电脑进睡房」，`<title>` 同步；副标题保留「楼书结构尺寸为底图，家具为方案假设」的意思。
   - 删掉 V7 专用的控件（桌深、办公椅、床下储物、升降桌、沙发、幕布、阳光）和写死的「关键数字」「预算 V6」内容，换成上面第 1 条的控件和区块。
   - 「尺寸依据 / 待确认项」折叠块保留，内容改成：楼书 2026-02-26 版第 49 页结构尺寸；结构净高 3000（层距 3150 − 楼板 150）；家具通顶按完成面 2900 画；洗衣机格位置是推定，收楼确认；厨房浴室洁具只作示意；净距是模型值，未扣饰面和公差；尚无实测。
   - 页脚改成「V8 · 2026-12-09 · 方案验证，非施工图。」
   - 手机上（宽度 ≤ 720px）面板和 3D 画面上下排，画面至少占半屏，控件能点到。
3. 重写 `tests/validation.cjs`（用 node 跑，沿用旧文件的做法：假 DOM、假渲染器，真 Three.js 几何）：
   - 加载 `vendor/three.min.js`、`data.js`、`app.js` 能初始化不报错；
   - 默认方案是 PC，净距列表里有「1,250」（BR 桌前沿到客厅共墙）和「2,190」（沙发眼位到电视面）；
   - 切到 V7 后净距列表里有「1,170」，并出现冲突提示；切回 PC 后显示「无碰撞」；
   - 七个视角按钮都能点；剖切、标注、预留线三个开关能切换。
4. 更新 `README.md` 开头到「## SketchUp 毛坯模型」之前的部分：标题改 V8，写清页面由 `data.js` 驱动、改数据后跑 `python3 -I sketchup/export_web.py`、测试命令、旧版在 `legacy/`。「## SketchUp 毛坯模型」及之后的内容不要动。

## 验收（自己先做一遍）

- `node tests/validation.cjs` 通过。
- 用无头 Chrome 截图自查，桌面和手机各一张，存到 `shots/`（这个目录不要提交）：
  ```bash
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --enable-unsafe-swiftshader --window-size=1440,900 --virtual-time-budget=8000 --screenshot=shots/desktop.png "file://$PWD/index.html"
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --enable-unsafe-swiftshader --window-size=500,1000 --virtual-time-budget=8000 --screenshot=shots/mobile.png "file://$PWD/index.html"
  ```
  看图确认：户型画出来了、家具在屋里、面板文字没有溢出。跑不了 Chrome 就在报告里说明，不要假装看过。

## 纪律

- 不联网下载任何库，不加外部字体、外链脚本、统计代码。
- 不执行 `git push`，不执行任何 `git commit`、`git add`，不改 git 历史；提交由派活的人做。
- 不动 `sketchup/`、`vendor/`、`legacy/`、`data.js`、`budget.json`。
- 不读、不输出任何凭据文件。
- 做完用中文写一段报告：改了哪些文件、测试结果、截图看到了什么、遗留问题。

## 设计清单（默认附件）

- **目标**：清楚、好用、耐看。先保证「一眼读懂数据」，不追求炫。
- **检查项**
  - 排版：字号层级最多 4 级；数字用等宽数字（`font-variant-numeric: tabular-nums`）；不加载网络字体，用系统中文字体栈。
  - 留白与层级：最重要的数字最大，也最先被看到；同类信息对齐，分组靠留白而不是边框堆叠。
  - 配色：最多 1 个强调色，外加语义上的涨跌红绿；文字对比度达到 WCAG AA；有深色模式的话两套都要验。
  - 动效：只用来反馈状态变化，每段不超过 200ms；用户系统设了「减少动态效果」（`prefers-reduced-motion`）时关掉。
  - 交互状态：悬停、点击、加载中、空数据、报错，每种都要有样式。
  - 数据：千分位，保留两位小数（净值、价格 4 位，百分比 0.00%），标明单位。
  - 性能：首屏不放大图，不加载大体积的库。
- **自审循环**：每改一轮，就用无头 Chrome 截整页图——手机 390 宽、桌面 1440 宽。对照上面的检查项逐项列出问题，改完再截。**最多 3 轮**，或者剩下的问题都只是主观偏好时就停，把最终截图和遗留问题清单交回。
- **参照对象**：Linear、Stripe 后台、Vercel 控制台、Apple 股市 App 这类以信息密度和读数为主的产品，不参照获奖展示站。
- 报告「改好了」之前要亲眼看过截图，桌面端和手机端分开验。
