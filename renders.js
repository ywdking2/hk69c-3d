/* 海瑅灣 69C · 效果图清单（gallery.js 读这里）
 * 两套引擎渲同一个 SketchUp 模型（sketchup/render/hk69c-vray.skp，全家具），方便对比。01–08 是模型的 8 个场景页；
 * 09 是 12-13 加的书房机位（看洞洞板与挂画；8 个场景页都拍不到这面墙，出这张时书房门关着），相机见 README「效果图」一节。
 * 挂画画芯是出图时在本机贴的（12-13 用户定：带挂画的效果图直接上网页），贴图文件本身不入库。
 * 图片放 renders/<引擎>/NN.jpg（原图长边缩到 2400），缩略图放 renders/<引擎>/thumb/NN.jpg（长边 480）；某张还没出就不写，网页上显示「待出」。
 * 效果图只看空间感、光线和材质方向；尺寸、净距以 3D 模型和 sketchup/ 为准。
 */
window.HK69C_RENDERS = {
  model: "sketchup/render/hk69c-vray.skp（422134c，全家具；12-13 傍晚客厅上方不做柜、三台冷气按示范单位位置画上、书房门顶柜缩到 575、主人房窗台台灯）",
  engines: [
    { key: 'vray', name: 'V-Ray', note: "V-Ray 7 · Windows 电脑 CPU 渲染 · Sun & Sky 日光、filmic 色调 · 沙发、餐椅、吊灯、床品、办公椅换真模型 · 玻璃真实折射、灯带发光 · 现有几张是旧模型：冷气还在旧推定的电视墙上方，02、08 的入户门顶吊柜还是玻璃门，05 没有台灯，09 待出；新的一套按 12-13 傍晚的模型、换上酒店灰调定稿材质在出，到了整栏替换" },
    { key: 'd5', name: 'D5 Lite', note: "D5 Lite · Mac 本机渲染 · 傍晚斜阳、暖色调 · 木作、地板、布、石材贴纹理（按模型原色）· 挂画贴画芯 · 灯带发光 · 01–03、05、09 按 12-13 傍晚的新模型重渲（客厅上方不做柜、三台冷气、书房门顶柜缩短、主人房台灯）" }
  ],
  shots: [
    { id: "01", name: "客厅 · 入户看窗", vray: { file: "renders/vray/01.jpg", thumb: "renders/vray/thumb/01.jpg", size: "原图 3200×2266", time: "渲染 29 分 44 秒" }, d5: { file: "renders/d5/01.jpg", thumb: "renders/d5/thumb/01.jpg", size: "原图 3840×2560", time: "渲染 4 分 33 秒" } },
    { id: "02", name: "客厅 · 窗边看入户", vray: { file: "renders/vray/02.jpg", thumb: "renders/vray/thumb/02.jpg", size: "原图 3200×2266", time: "渲染 30 分 19 秒" }, d5: { file: "renders/d5/02.jpg", thumb: "renders/d5/thumb/02.jpg", size: "原图 3840×2560", time: "渲染 4 分 20 秒" } },
    { id: "03", name: "客厅 · 沙发看电视墙", vray: { file: "renders/vray/03.jpg", thumb: "renders/vray/thumb/03.jpg", size: "原图 3200×2266", time: "渲染 1 小时 2 分" }, d5: { file: "renders/d5/03.jpg", thumb: "renders/d5/thumb/03.jpg", size: "原图 3840×2560", time: "渲染 5 分 0 秒" } },
    { id: "04", name: "主人房 · 门口看床头", vray: { file: "renders/vray/04.jpg", thumb: "renders/vray/thumb/04.jpg", size: "原图 3200×2266", time: "渲染 30 分 34 秒" }, d5: { file: "renders/d5/04.jpg", thumb: "renders/d5/thumb/04.jpg", size: "原图 3840×2560", time: "渲染 4 分 20 秒" } },
    { id: "05", name: "主人房 · 床尾看窗", vray: { file: "renders/vray/05.jpg", thumb: "renders/vray/thumb/05.jpg", size: "原图 3200×2266", time: "渲染 15 分 17 秒" }, d5: { file: "renders/d5/05.jpg", thumb: "renders/d5/thumb/05.jpg", size: "原图 3840×2560", time: "渲染 4 分 36 秒" } },
    { id: "06", name: "书房电脑室 · 门口看窗", vray: { file: "renders/vray/06.jpg", thumb: "renders/vray/thumb/06.jpg", size: "原图 3200×2266", time: "渲染 19 分 28 秒" }, d5: { file: "renders/d5/06.jpg", thumb: "renders/d5/thumb/06.jpg", size: "原图 3840×2560", time: "渲染 4 分 34 秒" } },
    { id: "07", name: "入户 · 雪柜前看边柜与圆桌", vray: { file: "renders/vray/07.jpg", thumb: "renders/vray/thumb/07.jpg", size: "原图 3200×2266", time: "渲染 30 分 16 秒" }, d5: { file: "renders/d5/07.jpg", thumb: "renders/d5/thumb/07.jpg", size: "原图 3840×2560", time: "渲染 4 分 16 秒" } },
    { id: "08", name: "入户 · 门顶吊柜", vray: { file: "renders/vray/08.jpg", thumb: "renders/vray/thumb/08.jpg", size: "原图 3200×2266" }, d5: { file: "renders/d5/08.jpg", thumb: "renders/d5/thumb/08.jpg", size: "原图 3840×2560", time: "渲染 4 分 11 秒" } },
    { id: "09", name: "书房电脑室 · 看洞洞板与挂画", d5: { file: "renders/d5/09.jpg", thumb: "renders/d5/thumb/09.jpg", size: "原图 3840×2560", time: "渲染 4 分 28 秒" } }
  ]
};
