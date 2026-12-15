/* 海瑅灣 69C · 效果图清单（gallery.js 读这里）
 * V-Ray 渲 SketchUp 模型（sketchup/render/hk69c-vray.skp，全家具）。原来还有一套 D5 Lite，12-14 晚用户「网站上的d5lite删了」，图在 git 历史里。01–08 是模型的 8 个场景页；
 * 09 是 12-13 加的书房机位（看洞洞板与挂画）；10–15 是 12-14 加的主人房、书房机位（用户「卧室和书房各加两个」），
 * 12-15 凌晨 12、13 改拍客厅（用户「图12 13 能否从多角度展现客厅」）：12 电视前看沙发墙、13 走廊口斜看窗角。
 * 01–08、10–15 的相机在 sketchup/build_render.rb 的 CAMS，09 只在渲染机的场景里。
 * 挂画画芯是出图时在本机贴的（12-13 用户定：带挂画的效果图直接上网页），贴图文件本身不入库。
 * engines 按时段分三项：傍晚 vray、上午 vray_am（12-15 凌晨起）、下午 vray_pm；两项以上时网页显示时段切换按钮，某时段还没出的那张显示「待出」。
 * 图片放 renders/<引擎>/NN.jpg（原图长边缩到 2400），缩略图放 renders/<引擎>/thumb/NN.jpg（长边 480）；某张还没出就不写，网页上显示「待出」。
 * 效果图只看空间感、光线和材质方向；尺寸、净距以 3D 模型和 sketchup/ 为准。
 */
window.HK69C_RENDERS = {
  model: "sketchup/render/hk69c-vray.skp（V-Ray 这栏 12-14 傍晚起按 4752e7b 的模型重出整套：15 个机位 × 傍晚 / 上午 / 下午三个时段，傍晚先出，出一张、看过一张、换一张）",
  engines: [
    { key: 'vray', name: '傍晚', note: "V-Ray 7 · Windows 电脑 CPU 渲染 · 酒店灰调轻奢材质、傍晚 3000K · 12-14 傍晚起按最新模型重出整套，已换上：01、02、03、04、05、06、07、08、09、10、11、14、15（傍晚）。12-15 凌晨两处改动还没进图：12、13 改拍客厅（用户「图12 13 能否从多角度展现客厅」，原来书房的「窗边看书桌」「椅后看六屏」停用，书房还有 09、14、15），待出；回家角改成洞洞板 + 随手台 + 拖鞋搁板，01、02、06、07、08 里还是旧的钥匙龛 + 挂衣杆，等重出" },
    { key: 'vray_am', name: '上午', note: "V-Ray 7 · 上午 10 点日光：太阳在东南（方位约 141°、高度约 34°），物理天空、中性白平衡；入户筒灯关，其余筒灯、洗墙、餐桌灯和灯带照开 · 已换上：01、02、03、04、05、06、07、08、09、10、11、12、13、14、15（上午）" },
    { key: 'vray_pm', name: '下午', note: "V-Ray 7 · 下午 2 点日光：太阳在南偏西（方位约 210°、高度约 38°），物理天空、中性白平衡；灯光同上午 · 已换上：03、04（下午）" }
  ],
  shots: [
    { id: "01", name: "客厅 · 入户看窗", vray: { file: "renders/vray/01.jpg", thumb: "renders/vray/thumb/01.jpg", size: "原图 3200×2266", time: "傍晚 · 12-15 渲染 12 分 22 秒" }, vray_am: { file: "renders/vray-am/01.jpg", thumb: "renders/vray-am/thumb/01.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 28 秒" }, note: "从入户往窗看整个客厅：电视墙、沙发和上方两张画、窗帘。" },
    { id: "02", name: "客厅 · 窗边看入户", vray: { file: "renders/vray/02.jpg", thumb: "renders/vray/thumb/02.jpg", size: "原图 3200×2266", time: "傍晚 · 12-15 渲染 12 分 29 秒" }, vray_am: { file: "renders/vray-am/02.jpg", thumb: "renders/vray-am/thumb/02.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 27 秒" }, note: "从窗边往大门看：沙发、卡座和方桌、回家角、入户门。" },
    { id: "03", name: "客厅 · 沙发看电视墙", vray: { file: "renders/vray/03.jpg", thumb: "renders/vray/thumb/03.jpg", size: "原图 3200×2266", time: "傍晚 · 12-15 渲染 12 分 30 秒" }, vray_am: { file: "renders/vray-am/03.jpg", thumb: "renders/vray-am/thumb/03.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 24 秒" }, vray_pm: { file: "renders/vray-pm/03.jpg", thumb: "renders/vray-pm/thumb/03.jpg", size: "原图 3200×2266", time: "下午 · 12-15 渲染 12 分 29 秒" }, note: "电视墙：83 吋嵌龛（四周一圈灯带）、上方开放橡木龛 + 浅灰顶柜、悬空格栅矮柜 + 洞石台面、两头 HomePod。" },
    { id: "04", name: "主人房 · 门口看床头", vray: { file: "renders/vray/04.jpg", thumb: "renders/vray/thumb/04.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 26 秒" }, vray_am: { file: "renders/vray-am/04.jpg", thumb: "renders/vray-am/thumb/04.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 22 秒" }, vray_pm: { file: "renders/vray-pm/04.jpg", thumb: "renders/vray-pm/thumb/04.jpg", size: "原图 3200×2266", time: "下午 · 12-15 渲染 12 分 28 秒" }, note: "床头那面墙：软包床屏、走道侧木背板和窄搁板、地台床。" },
    { id: "05", name: "主人房 · 床尾看窗", vray: { file: "renders/vray/05.jpg", thumb: "renders/vray/thumb/05.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" }, vray_am: { file: "renders/vray-am/05.jpg", thumb: "renders/vray-am/thumb/05.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 24 秒" }, note: "往窗看：窗台和床；台灯放在窗台床尾那头。" },
    { id: "06", name: "客厅 · 窗角看入户墙（三张画 + 入户门）", vray: { file: "renders/vray/06.jpg", thumb: "renders/vray/thumb/06.jpg", size: "原图 3200×2266", time: "傍晚 · 12-15 渲染 12 分 28 秒" }, vray_am: { file: "renders/vray-am/06.jpg", thumb: "renders/vray-am/thumb/06.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 29 秒" }, note: "入户墙一整面：沙发上两张画、卡座上方那张、回家角（洞洞板挂两件外套、随手台上放 HomeView、底下拖鞋搁板；傍晚那张还是旧的钥匙龛 + 挂衣杆，等重出）、入户门和入户筒灯。" },
    { id: "07", name: "入户 · 雪柜前看餐位", vray: { file: "renders/vray/07.jpg", thumb: "renders/vray/thumb/07.jpg", size: "原图 3200×2266", time: "傍晚 · 12-15 渲染 12 分 23 秒" }, vray_am: { file: "renders/vray-am/07.jpg", thumb: "renders/vray-am/thumb/07.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 27 秒" }, note: "餐位：卡座、方桌和两把椅子，卡座上方的画和筒灯；左边回家角的随手台和拖鞋搁板，搁板底灯带往下洗地（傍晚那张还是旧的钥匙龛，等重出）。" },
    { id: "08", name: "入户 · 鞋柜墙", vray: { file: "renders/vray/08.jpg", thumb: "renders/vray/thumb/08.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" }, vray_am: { file: "renders/vray-am/08.jpg", thumb: "renders/vray-am/thumb/08.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 27 秒" }, note: "大门和入口鞋柜那面墙；门顶吊柜已取消，门顶以上照常刷墙。" },
    { id: "09", name: "书房电脑室 · 看洞洞板与挂画", vray: { file: "renders/vray/09.jpg", thumb: "renders/vray/thumb/09.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" }, vray_am: { file: "renders/vray-am/09.jpg", thumb: "renders/vray-am/thumb/09.jpg", size: "原图 3200×2266", time: "上午（这张实际是 8:30 的低角度晨光，10 点版在重出）· 12-15 渲染 12 分 26 秒" }, note: "屏幕对面那面墙：洞洞板（深色背衬 + 背光）和 60×90 画并排。" },
    { id: "10", name: "主人房 · 窗角看衣柜", vray: { file: "renders/vray/10.jpg", thumb: "renders/vray/thumb/10.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 27 秒" }, vray_am: { file: "renders/vray-am/10.jpg", thumb: "renders/vray-am/thumb/10.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 25 秒" }, note: "门后衣柜：上面浅灰实心门、下面浅灰窄框茶色玻璃门，柜内深胡桃。" },
    { id: "11", name: "主人房 · 床头柜特写", vray: { file: "renders/vray/11.jpg", thumb: "renders/vray/thumb/11.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 27 秒" }, vray_am: { file: "renders/vray-am/11.jpg", thumb: "renders/vray-am/thumb/11.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 25 秒" }, note: "床头走道侧的木背板和窄搁板（代替床头柜），搁板底灯带。" },
    { id: "12", name: "客厅 · 电视前看沙发墙", vray_am: { file: "renders/vray-am/12.jpg", thumb: "renders/vray-am/thumb/12.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 27 秒" }, note: "站在电视矮柜前正对沙发墙：沙发、上方两张画、两端 HomePod mini，右手边窗帘和窗（12-15 凌晨改拍客厅，原来是书房窗边看书桌）。" },
    { id: "13", name: "客厅 · 走廊口斜看窗角", vray_am: { file: "renders/vray-am/13.jpg", thumb: "renders/vray-am/thumb/13.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 28 秒" }, note: "从走廊口斜看窗角：左边沙发和画，中间窗和露台，右下角电视矮柜窗端（12-15 凌晨改拍客厅，原来是书房椅后看六屏）。" },
    { id: "14", name: "书房电脑室 · 窗角看桌上吊柜", vray: { file: "renders/vray/14.jpg", thumb: "renders/vray/thumb/14.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" }, vray_am: { file: "renders/vray-am/14.jpg", thumb: "renders/vray-am/thumb/14.jpg", size: "原图 3200×2266", time: "上午 · 12-15 渲染 12 分 25 秒" }, note: "抬头看桌上方吊柜：浅灰门、转角小门、旁边的冷气挂机。" },
    { id: "15", name: "书房电脑室 · 正对书桌墙", vray: { file: "renders/vray/15.jpg", thumb: "renders/vray/thumb/15.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" }, vray_am: { file: "renders/vray-am/15.jpg", thumb: "renders/vray-am/thumb/15.jpg", size: "原图 3200×2266", time: "上午（这张实际是 8:30 的低角度晨光，10 点版在重出）· 12-15 渲染 12 分 28 秒" }, note: "正对书桌那面墙：吊柜、六屏、书架、桌下设备一起看。" }
  ]
};
