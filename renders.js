/* 海瑅灣 69C · 效果图清单（gallery.js 读这里）
 * 两套引擎渲同一个 SketchUp 模型（sketchup/render/hk69c-vray.skp，全家具），方便对比。01–08 是模型的 8 个场景页；
 * 09 是 12-13 加的书房机位（看洞洞板与挂画；8 个场景页都拍不到这面墙，出这张时书房门关着），相机见 README「效果图」一节。
 * 挂画画芯是出图时在本机贴的（12-13 用户定：带挂画的效果图直接上网页），贴图文件本身不入库。
 * 图片放 renders/<引擎>/NN.jpg（原图长边缩到 2400），缩略图放 renders/<引擎>/thumb/NN.jpg（长边 480）；某张还没出就不写，网页上显示「待出」。
 * 效果图只看空间感、光线和材质方向；尺寸、净距以 3D 模型和 sketchup/ 为准。
 */
window.HK69C_RENDERS = {
  model: "sketchup/render/hk69c-vray.skp（e5a6c9b，全家具；12-13 晚电视上方吊柜按 1610 宽放回（走廊端让冷气）、书房门顶柜取消、入户门补门框；三台冷气按示范单位位置画上，主人房窗台台灯）",
  engines: [
    { key: 'vray', name: 'V-Ray', note: "V-Ray 7 · Windows 电脑 CPU 渲染 · 酒店灰调轻奢定稿材质（烟熏橡木、灰米艺术涂料、古铜细边、灰褐丝绒、鱼肚白大理石）、傍晚 3000K · 沙发、餐椅、吊灯、床品、办公椅换真模型 · 玻璃真实折射、灯带发光 · 这栏正陆续换成酒店灰调这一套：01、04–09 已换；02、03 按 12-13 晚的模型（电视上方吊柜 1610、书房门顶柜取消）接着出，在那之前 02、03 还是旧模型的白天版（冷气在旧推定的电视墙上方，没有电视上方吊柜，02 的入户门顶吊柜还是玻璃门） · 01 边柜台面的木纹图里是前后向，按设计台面是横纹（出 01–03 时把这个木纹材质整个转了 90°，让入户吊柜门出竖纹，台面跟着转了） · 09 按 12-13 晚的模型出（书房门顶柜已取消）；书房没有天花灯，出这张时把细节件的灯带（书桌吊柜底、洞洞板背光，客厅电视柜和主人房衣柜的也一起）临时调亮 16 倍，实际傍晚会更暗；09 左边书房门扇边上的光斑：书房门也没画门框（门洞 855、门扇 700，合页那边空 25），门外的灯光从缝里漏进来，实际不会有 · 07 左边的蓝色竖条、08 右边门扇旁的亮缝：出这两张时模型里入户门还没画门框（门洞 1100、门扇 900），从门边缝透出门外的天色，实际不会有；12-13 晚已补上门框，下次重渲就没有 · 08 的入户吊柜门图里是横纹，按设计是竖纹" },
    { key: 'd5', name: 'D5 Lite', note: "D5 Lite · Mac 本机渲染 · 傍晚斜阳、暖色调 · 木作、地板、布、石材贴纹理（按模型原色）· 挂画贴画芯 · 灯带发光 · 01、03、09 按 12-13 晚的模型重渲（电视上方吊柜 1610 放回、书房门顶柜取消）；05 是傍晚那版（三台冷气、主人房台灯）；02、07、08 按 12-13 晚再补了入户门框的模型重渲" }
  ],
  shots: [
    { id: "01", name: "客厅 · 入户看窗", vray: { file: "renders/vray/01.jpg", thumb: "renders/vray/thumb/01.jpg", size: "原图 3200×2266", time: "渲染 26 分 23 秒" }, d5: { file: "renders/d5/01.jpg", thumb: "renders/d5/thumb/01.jpg", size: "原图 3840×2560", time: "渲染 4 分 42 秒" } },
    { id: "02", name: "客厅 · 窗边看入户", vray: { file: "renders/vray/02.jpg", thumb: "renders/vray/thumb/02.jpg", size: "原图 3200×2266", time: "渲染 30 分 19 秒" }, d5: { file: "renders/d5/02.jpg", thumb: "renders/d5/thumb/02.jpg", size: "原图 3840×2560", time: "渲染 4 分 45 秒" } },
    { id: "03", name: "客厅 · 沙发看电视墙", vray: { file: "renders/vray/03.jpg", thumb: "renders/vray/thumb/03.jpg", size: "原图 3200×2266", time: "渲染 1 小时 2 分" }, d5: { file: "renders/d5/03.jpg", thumb: "renders/d5/thumb/03.jpg", size: "原图 3840×2560", time: "渲染 5 分 34 秒" } },
    { id: "04", name: "主人房 · 门口看床头", vray: { file: "renders/vray/04.jpg", thumb: "renders/vray/thumb/04.jpg", size: "原图 3200×2266", time: "渲染 27 分 19 秒" }, d5: { file: "renders/d5/04.jpg", thumb: "renders/d5/thumb/04.jpg", size: "原图 3840×2560", time: "渲染 4 分 20 秒" } },
    { id: "05", name: "主人房 · 床尾看窗", vray: { file: "renders/vray/05.jpg", thumb: "renders/vray/thumb/05.jpg", size: "原图 3200×2266", time: "渲染 27 分 18 秒" }, d5: { file: "renders/d5/05.jpg", thumb: "renders/d5/thumb/05.jpg", size: "原图 3840×2560", time: "渲染 4 分 36 秒" } },
    { id: "06", name: "书房电脑室 · 门口看窗", vray: { file: "renders/vray/06.jpg", thumb: "renders/vray/thumb/06.jpg", size: "原图 3200×2266", time: "渲染 27 分 19 秒" }, d5: { file: "renders/d5/06.jpg", thumb: "renders/d5/thumb/06.jpg", size: "原图 3840×2560", time: "渲染 4 分 34 秒" } },
    { id: "07", name: "入户 · 雪柜前看边柜与圆桌", vray: { file: "renders/vray/07.jpg", thumb: "renders/vray/thumb/07.jpg", size: "原图 3200×2266", time: "渲染 27 分 18 秒" }, d5: { file: "renders/d5/07.jpg", thumb: "renders/d5/thumb/07.jpg", size: "原图 3840×2560", time: "渲染 4 分 46 秒" } },
    { id: "08", name: "入户 · 门顶吊柜", vray: { file: "renders/vray/08.jpg", thumb: "renders/vray/thumb/08.jpg", size: "原图 3200×2266", time: "渲染 27 分 15 秒" }, d5: { file: "renders/d5/08.jpg", thumb: "renders/d5/thumb/08.jpg", size: "原图 3840×2560", time: "渲染 4 分 14 秒" } },
    { id: "09", name: "书房电脑室 · 看洞洞板与挂画", vray: { file: "renders/vray/09.jpg", thumb: "renders/vray/thumb/09.jpg", size: "原图 3200×2266", time: "渲染 26 分 20 秒" }, d5: { file: "renders/d5/09.jpg", thumb: "renders/d5/thumb/09.jpg", size: "原图 3840×2560", time: "渲染 4 分 45 秒" } }
  ]
};
