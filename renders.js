/* 海瑅灣 69C · 效果图清单（gallery.js 读这里）
 * V-Ray 渲 SketchUp 模型（sketchup/render/hk69c-vray.skp，全家具）。原来还有一套 D5 Lite，12-14 晚用户「网站上的d5lite删了」，图在 git 历史里。01–08 是模型的 8 个场景页；
 * 09 是 12-13 加的书房机位（看洞洞板与挂画）；10–15 是 12-14 加的主人房、书房机位（用户「卧室和书房各加两个」），
 * 10–13 的相机在 sketchup/build_render.rb 的 CAMS，09、14、15 只在渲染机的场景里。
 * 挂画画芯是出图时在本机贴的（12-13 用户定：带挂画的效果图直接上网页），贴图文件本身不入库。
 * engines 现在只有 V-Ray 一项；只有一项时网页不显示切换按钮（上午、下午两套出齐后可按时段加项）。
 * 图片放 renders/<引擎>/NN.jpg（原图长边缩到 2400），缩略图放 renders/<引擎>/thumb/NN.jpg（长边 480）；某张还没出就不写，网页上显示「待出」。
 * 效果图只看空间感、光线和材质方向；尺寸、净距以 3D 模型和 sketchup/ 为准。
 */
window.HK69C_RENDERS = {
  model: "sketchup/render/hk69c-vray.skp（V-Ray 这栏 12-14 傍晚起按 4752e7b 的模型重出整套：15 个机位 × 傍晚 / 上午 / 下午三个时段，傍晚先出，出一张、看过一张、换一张）",
  engines: [
    { key: 'vray', name: 'V-Ray', note: "V-Ray 7 · Windows 电脑 CPU 渲染 · 酒店灰调轻奢材质、傍晚 3000K · 12-14 傍晚起按最新模型（4752e7b：83 吋电视墙 + 加长的橡木龛、书房 24 吋六屏、衣柜上实下茶玻 + 浅灰框、回家角挂衣杆、餐桌上方改筒灯、书房落地帘）重出整套，已换上：01、02、03、04、05、06、07、08、09、10、11、12、13、14、15（傍晚）；其余正在出，出一张看过一张再换。上午、下午两套出齐后这里加时段切换 · 06 12-14 晚改拍客厅（用户「找个角度把三张画和门边拍进来」，原来的书房门口看窗停用），待出；还没换的几张是旧版：04、08、09 是 12-14 凌晨那版（中午的美学调整和之后改的都还没有：电视墙和顶柜门浅灰、主人房书房浅橡木、书房六屏、新衣柜、回家角挂衣杆；08 鞋柜墙上方那排门顶吊柜已取消；09 的洞洞板背光调亮了 16 倍）；01、02、07 是 12-13 那版（入户墙还是边柜 + 圆桌，电视墙是旧做法，07 左边那条蓝色竖条是当时入户门没画门框透出的天色）" },
  ],
  shots: [
    { id: "01", name: "客厅 · 入户看窗", vray: { file: "renders/vray/01.jpg", thumb: "renders/vray/thumb/01.jpg", size: "原图 3200×2266", time: "傍晚 · 12-15 渲染 12 分 22 秒" }, note: "从入户往窗看整个客厅：电视墙、沙发和上方两张画、窗帘。" },
    { id: "02", name: "客厅 · 窗边看入户", vray: { file: "renders/vray/02.jpg", thumb: "renders/vray/thumb/02.jpg", size: "原图 3200×2266", time: "傍晚 · 12-15 渲染 12 分 29 秒" }, note: "从窗边往大门看：沙发、卡座和方桌、回家角、入户门。" },
    { id: "03", name: "客厅 · 沙发看电视墙", vray: { file: "renders/vray/03.jpg", thumb: "renders/vray/thumb/03.jpg", size: "原图 3200×2266", time: "傍晚 · 12-15 渲染 12 分 30 秒" }, note: "电视墙：83 吋嵌龛（四周一圈灯带）、上方开放橡木龛 + 浅灰顶柜、悬空格栅矮柜 + 洞石台面、两头 HomePod。" },
    { id: "04", name: "主人房 · 门口看床头", vray: { file: "renders/vray/04.jpg", thumb: "renders/vray/thumb/04.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 26 秒" }, note: "床头那面墙：软包床屏、走道侧木背板和窄搁板、地台床。" },
    { id: "05", name: "主人房 · 床尾看窗", note: "往窗看：窗台和床；台灯放在窗台床尾那头。", vray: { file: "renders/vray/05.jpg", thumb: "renders/vray/thumb/05.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" } },
    { id: "06", name: "客厅 · 窗角看入户墙（三张画 + 入户门）", vray: { file: "renders/vray/06.jpg", thumb: "renders/vray/thumb/06.jpg", size: "原图 3200×2266", time: "傍晚 · 12-15 渲染 12 分 28 秒" }, note: "入户墙一整面：沙发上两张画、卡座上方那张、回家角（钥匙龛 + 挂衣杆）、入户门和入户筒灯。" },
    { id: "07", name: "入户 · 雪柜前看餐位", vray: { file: "renders/vray/07.jpg", thumb: "renders/vray/thumb/07.jpg", size: "原图 3200×2266", time: "傍晚 · 12-15 渲染 12 分 23 秒" }, note: "餐位：卡座、方桌和两把椅子，卡座上方的画和筒灯。" },
    { id: "08", name: "入户 · 鞋柜墙", vray: { file: "renders/vray/08.jpg", thumb: "renders/vray/thumb/08.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" }, note: "大门和入口鞋柜那面墙；门顶吊柜已取消，门顶以上照常刷墙。" },
    { id: "09", name: "书房电脑室 · 看洞洞板与挂画", vray: { file: "renders/vray/09.jpg", thumb: "renders/vray/thumb/09.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" }, note: "屏幕对面那面墙：洞洞板（深色背衬 + 背光）和 60×90 画并排。" },
    { id: "10", name: "主人房 · 窗角看衣柜", vray: { file: "renders/vray/10.jpg", thumb: "renders/vray/thumb/10.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 27 秒" }, note: "门后衣柜：上面浅灰实心门、下面浅灰窄框茶色玻璃门，柜内深胡桃。" },
    { id: "11", name: "主人房 · 床头柜特写", vray: { file: "renders/vray/11.jpg", thumb: "renders/vray/thumb/11.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 27 秒" }, note: "床头走道侧的木背板和窄搁板（代替床头柜），搁板底灯带。" },
    { id: "12", name: "书房电脑室 · 窗边看书桌", vray: { file: "renders/vray/12.jpg", thumb: "renders/vray/thumb/12.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 21 秒" }, note: "书桌整体：六屏、桌上书架、桌下设备和机架。" },
    { id: "13", name: "书房电脑室 · 椅后看六屏", note: "坐的位置看六屏：24 吋、两侧往里转 35°，上排中屏顶的挂灯照键盘。", vray: { file: "renders/vray/13.jpg", thumb: "renders/vray/thumb/13.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 23 秒" } },
    { id: "14", name: "书房电脑室 · 窗角看桌上吊柜", vray: { file: "renders/vray/14.jpg", thumb: "renders/vray/thumb/14.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" }, note: "抬头看桌上方吊柜：浅灰门、转角小门、旁边的冷气挂机。" },
    { id: "15", name: "书房电脑室 · 正对书桌墙", note: "正对书桌那面墙：吊柜、六屏、书架、桌下设备一起看。", vray: { file: "renders/vray/15.jpg", thumb: "renders/vray/thumb/15.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" } }
  ]
};
