/* 海瑅灣 69C · 效果图清单（gallery.js 读这里）
 * 两套引擎渲同一个 SketchUp 模型（sketchup/render/hk69c-vray.skp，全家具），方便对比。01–08 是模型的 8 个场景页；
 * 09 是 12-13 加的书房机位（看洞洞板与挂画）；10–15 是 12-14 加的主人房、书房机位（用户「卧室和书房各加两个」），
 * 10–13 的相机在 sketchup/build_render.rb 的 CAMS，09、14、15 只在渲染机的场景里。D5 已停用，10–15 只出 V-Ray。
 * 挂画画芯是出图时在本机贴的（12-13 用户定：带挂画的效果图直接上网页），贴图文件本身不入库。
 * 图片放 renders/<引擎>/NN.jpg（原图长边缩到 2400），缩略图放 renders/<引擎>/thumb/NN.jpg（长边 480）；某张还没出就不写，网页上显示「待出」。
 * 效果图只看空间感、光线和材质方向；尺寸、净距以 3D 模型和 sketchup/ 为准。
 */
window.HK69C_RENDERS = {
  model: "sketchup/render/hk69c-vray.skp（V-Ray 这栏 12-14 傍晚起按 4752e7b 的模型重出整套：15 个机位 × 傍晚 / 上午 / 下午三个时段，傍晚先出，出一张、看过一张、换一张）",
  engines: [
    { key: 'vray', name: 'V-Ray', note: "V-Ray 7 · Windows 电脑 CPU 渲染 · 酒店灰调轻奢材质、傍晚 3000K · 12-14 傍晚起按最新模型（4752e7b：83 吋电视墙 + 加长的橡木龛、书房 24 吋六屏、衣柜上实下茶玻 + 浅灰框、回家角挂衣杆、餐桌上方改筒灯、书房落地帘）重出整套，已换上：03、05（傍晚）；其余正在出，出一张看过一张再换。上午、下午两套出齐后这里加时段切换 · 还没换的几张是旧版：04、06、08、09 是 12-14 凌晨那版（中午的美学调整和之后改的都还没有：电视墙和顶柜门浅灰、主人房书房浅橡木、书房六屏、新衣柜、回家角挂衣杆；08 鞋柜墙上方那排门顶吊柜已取消；09 的洞洞板背光调亮了 16 倍）；01、02、07 是 12-13 那版（入户墙还是边柜 + 圆桌，电视墙是旧做法，07 左边那条蓝色竖条是当时入户门没画门框透出的天色）" },
    { key: 'd5', name: 'D5 Lite', note: "D5 Lite · Mac 本机渲染 · 傍晚斜阳、暖色调 · 木作、地板、布、石材贴纹理（按模型原色）· 挂画贴画芯 · 灯带发光 · 01、02、03、06、07、09 按 12-13 深夜最新的模型重渲（沙发缩到 2.0 m，和卡座之间空 220；电视上方展示柜的框和端板改成发展商厨房吊柜那种浅灰；书房、主人房、浴室三道门补门框；书房加吸顶灯）；01、02、07、08 是 12-14 凌晨定的「回家角不做上柜」版（钥匙龛以上刷墙）；04、05 是傍晚那版（三台冷气、主人房台灯）；08 鞋柜墙上方的门顶吊柜 12-14 起不做了（D5 已停用，这张不再重出）· 12-14 中午的美学调整没进这套" }
  ],
  shots: [
    { id: "01", name: "客厅 · 入户看窗", vray: { file: "renders/vray/01.jpg", thumb: "renders/vray/thumb/01.jpg", size: "原图 3200×2266", time: "渲染 26 分 23 秒" }, d5: { file: "renders/d5/01.jpg", thumb: "renders/d5/thumb/01.jpg", size: "原图 3840×2560", time: "渲染 4 分 46 秒" } },
    { id: "02", name: "客厅 · 窗边看入户", vray: { file: "renders/vray/02.jpg", thumb: "renders/vray/thumb/02.jpg", size: "原图 3200×2266", time: "渲染 26 分 21 秒" }, d5: { file: "renders/d5/02.jpg", thumb: "renders/d5/thumb/02.jpg", size: "原图 3840×2560", time: "渲染 4 分 36 秒" } },
    { id: "03", name: "客厅 · 沙发看电视墙", vray: { file: "renders/vray/03.jpg", thumb: "renders/vray/thumb/03.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 19 秒" }, d5: { file: "renders/d5/03.jpg", thumb: "renders/d5/thumb/03.jpg", size: "原图 3840×2560", time: "渲染 5 分 28 秒" } },
    { id: "04", name: "主人房 · 门口看床头", vray: { file: "renders/vray/04.jpg", thumb: "renders/vray/thumb/04.jpg", size: "原图 3200×2266", time: "渲染 26 分 18 秒" }, d5: { file: "renders/d5/04.jpg", thumb: "renders/d5/thumb/04.jpg", size: "原图 3840×2560", time: "渲染 4 分 20 秒" } },
    { id: "05", name: "主人房 · 床尾看窗", vray: { file: "renders/vray/05.jpg", thumb: "renders/vray/thumb/05.jpg", size: "原图 3200×2266", time: "傍晚 · 12-14 渲染 12 分 24 秒" }, d5: { file: "renders/d5/05.jpg", thumb: "renders/d5/thumb/05.jpg", size: "原图 3840×2560", time: "渲染 4 分 36 秒" } },
    { id: "06", name: "书房电脑室 · 门口看窗", vray: { file: "renders/vray/06.jpg", thumb: "renders/vray/thumb/06.jpg", size: "原图 3200×2266", time: "渲染 26 分 18 秒" }, d5: { file: "renders/d5/06.jpg", thumb: "renders/d5/thumb/06.jpg", size: "原图 3840×2560", time: "渲染 4 分 45 秒" } },
    { id: "07", name: "入户 · 雪柜前看餐位", vray: { file: "renders/vray/07.jpg", thumb: "renders/vray/thumb/07.jpg", size: "原图 3200×2266", time: "渲染 27 分 18 秒" }, d5: { file: "renders/d5/07.jpg", thumb: "renders/d5/thumb/07.jpg", size: "原图 3840×2560", time: "渲染 4 分 33 秒" } },
    { id: "08", name: "入户 · 鞋柜墙", vray: { file: "renders/vray/08.jpg", thumb: "renders/vray/thumb/08.jpg", size: "原图 3200×2266", time: "渲染 26 分 19 秒" }, d5: { file: "renders/d5/08.jpg", thumb: "renders/d5/thumb/08.jpg", size: "原图 3840×2560", time: "渲染 4 分 12 秒" } },
    { id: "09", name: "书房电脑室 · 看洞洞板与挂画", vray: { file: "renders/vray/09.jpg", thumb: "renders/vray/thumb/09.jpg", size: "原图 3200×2266", time: "渲染 26 分 19 秒" }, d5: { file: "renders/d5/09.jpg", thumb: "renders/d5/thumb/09.jpg", size: "原图 3840×2560", time: "渲染 4 分 35 秒" } },
    { id: "10", name: "主人房 · 窗角看衣柜" },
    { id: "11", name: "主人房 · 床头柜特写" },
    { id: "12", name: "书房电脑室 · 窗边看书桌" },
    { id: "13", name: "书房电脑室 · 椅后看三屏" },
    { id: "14", name: "书房电脑室 · 窗角看桌上吊柜" },
    { id: "15", name: "书房电脑室 · 正对书桌墙" }
  ]
};
