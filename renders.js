/* 海瑅灣 69C · 效果图清单（gallery.js 读这里）
 * 两套引擎渲同一个 SketchUp 模型（sketchup/render/hk69c-vray.skp，全家具），方便对比。01–08 是模型的 8 个场景页；
 * 09 是 12-13 加的书房机位（看洞洞板与挂画；8 个场景页都拍不到这面墙，出这张时书房门关着），相机见 README「效果图」一节。
 * 挂画画芯是出图时在本机贴的（12-13 用户定：带挂画的效果图直接上网页），贴图文件本身不入库。
 * 图片放 renders/<引擎>/NN.jpg（原图长边缩到 2400），缩略图放 renders/<引擎>/thumb/NN.jpg（长边 480）；某张还没出就不写，网页上显示「待出」。
 * 效果图只看空间感、光线和材质方向；尺寸、净距以 3D 模型和 sketchup/ 为准。
 */
window.HK69C_RENDERS = {
  model: "sketchup/render/hk69c-vray.skp（V-Ray 这栏按 e5a6c9b 那版出，全家具；12-13 晚电视上方吊柜按 1610 宽放回（走廊端让冷气）、书房门顶柜取消、入户门补门框；三台冷气按示范单位位置画上，主人房窗台台灯；12-13 晚门边改成卡座 + 方桌 + 回家角；12-13 深夜沙发缩到 2.0 m、三道室内门补门框、书房加吸顶灯、电视上方展示柜改浅灰；仓库里的模型已跟上，V-Ray 图正在按新模型重出）",
  engines: [
    { key: 'vray', name: 'V-Ray', note: "V-Ray 7 · Windows 电脑 CPU 渲染 · 12-14 起整栏按新质感重出、出一张换一张（墙面纹理对比改对、地面换成浅灰米木纹地板、交付前降饱和；按 a535ada 的模型：沙发 2.0 m、三道室内门有门框、书房吸顶灯、展示柜浅灰、回家角不做上柜），已换上：04、05、06、09（09 书房吸顶灯开着、洞洞板背光仍调亮 16 倍）；08 今晚换；客厅 03、02、07、01 等电视墙方案定了再出。下面的说明是 12-13 那一版的，换掉的那几张不再适用 · 酒店灰调轻奢定稿材质（烟熏橡木、灰米艺术涂料、古铜细边、灰褐丝绒、鱼肚白大理石）、傍晚 3000K · 沙发、餐椅、吊灯、床品、办公椅换真模型 · 玻璃真实折射、灯带发光 · 整栏都是酒店灰调这一套（01–09；03 按 12-13 晚的模型出：电视上方 1610 展示柜、冷气在走廊口门楣上、书房门顶柜取消） · 01、02、07、08 入户墙靠门那段还是边柜 + 圆桌：12-13 晚改成了卡座 + 方桌 + 回家角（见 D5 那栏），V-Ray 下次重渲再换（08 要换成 D5 那张的新站位） · 01 边柜台面的木纹图里是前后向，按设计台面是横纹（出 01–03 时把这个木纹材质整个转了 90°，让入户吊柜门出竖纹，台面跟着转了） · 09 按 12-13 晚的模型出（书房门顶柜已取消）；书房没有天花灯，出这张时把细节件的灯带（书桌吊柜底、洞洞板背光，客厅电视柜和主人房衣柜的也一起）临时调亮 16 倍，实际傍晚会更暗；09 左边书房门扇边上的光斑：书房门也没画门框（门洞 855、门扇 700，合页那边空 25），门外的灯光从缝里漏进来，实际不会有 · 07 左边的蓝色竖条、08 右边门扇旁的亮缝：出这两张时模型里入户门还没画门框（门洞 1100、门扇 900），从门边缝透出门外的天色，实际不会有；12-13 晚已补上门框（02 就是按它出的），07、08 下次重渲就没有 · 08 的入户吊柜门图里是横纹，按设计是竖纹" },
    { key: 'd5', name: 'D5 Lite', note: "D5 Lite · Mac 本机渲染 · 傍晚斜阳、暖色调 · 木作、地板、布、石材贴纹理（按模型原色）· 挂画贴画芯 · 灯带发光 · 01、02、03、06、07、09 按 12-13 深夜最新的模型重渲（沙发缩到 2.0 m，和卡座之间空 220；电视上方展示柜的框和端板改成发展商厨房吊柜那种浅灰；书房、主人房、浴室三道门补门框；书房加吸顶灯）；01、02、07、08 是 12-14 凌晨定的「回家角不做上柜」版（钥匙龛以上刷墙）；04、05 是傍晚那版（三台冷气、主人房台灯）" }
  ],
  shots: [
    { id: "01", name: "客厅 · 入户看窗", vray: { file: "renders/vray/01.jpg", thumb: "renders/vray/thumb/01.jpg", size: "原图 3200×2266", time: "渲染 26 分 23 秒" }, d5: { file: "renders/d5/01.jpg", thumb: "renders/d5/thumb/01.jpg", size: "原图 3840×2560", time: "渲染 4 分 46 秒" } },
    { id: "02", name: "客厅 · 窗边看入户", vray: { file: "renders/vray/02.jpg", thumb: "renders/vray/thumb/02.jpg", size: "原图 3200×2266", time: "渲染 26 分 21 秒" }, d5: { file: "renders/d5/02.jpg", thumb: "renders/d5/thumb/02.jpg", size: "原图 3840×2560", time: "渲染 4 分 36 秒" } },
    { id: "03", name: "客厅 · 沙发看电视墙", vray: { file: "renders/vray/03.jpg", thumb: "renders/vray/thumb/03.jpg", size: "原图 3200×2266", time: "渲染 26 分 28 秒" }, d5: { file: "renders/d5/03.jpg", thumb: "renders/d5/thumb/03.jpg", size: "原图 3840×2560", time: "渲染 5 分 28 秒" } },
    { id: "04", name: "主人房 · 门口看床头", vray: { file: "renders/vray/04.jpg", thumb: "renders/vray/thumb/04.jpg", size: "原图 3200×2266", time: "渲染 26 分 18 秒" }, d5: { file: "renders/d5/04.jpg", thumb: "renders/d5/thumb/04.jpg", size: "原图 3840×2560", time: "渲染 4 分 20 秒" } },
    { id: "05", name: "主人房 · 床尾看窗", vray: { file: "renders/vray/05.jpg", thumb: "renders/vray/thumb/05.jpg", size: "原图 3200×2266", time: "渲染 26 分 16 秒" }, d5: { file: "renders/d5/05.jpg", thumb: "renders/d5/thumb/05.jpg", size: "原图 3840×2560", time: "渲染 4 分 36 秒" } },
    { id: "06", name: "书房电脑室 · 门口看窗", vray: { file: "renders/vray/06.jpg", thumb: "renders/vray/thumb/06.jpg", size: "原图 3200×2266", time: "渲染 26 分 18 秒" }, d5: { file: "renders/d5/06.jpg", thumb: "renders/d5/thumb/06.jpg", size: "原图 3840×2560", time: "渲染 4 分 45 秒" } },
    { id: "07", name: "入户 · 雪柜前看餐位", vray: { file: "renders/vray/07.jpg", thumb: "renders/vray/thumb/07.jpg", size: "原图 3200×2266", time: "渲染 27 分 18 秒" }, d5: { file: "renders/d5/07.jpg", thumb: "renders/d5/thumb/07.jpg", size: "原图 3840×2560", time: "渲染 4 分 33 秒" } },
    { id: "08", name: "入户 · 门顶吊柜", vray: { file: "renders/vray/08.jpg", thumb: "renders/vray/thumb/08.jpg", size: "原图 3200×2266", time: "渲染 27 分 15 秒" }, d5: { file: "renders/d5/08.jpg", thumb: "renders/d5/thumb/08.jpg", size: "原图 3840×2560", time: "渲染 4 分 12 秒" } },
    { id: "09", name: "书房电脑室 · 看洞洞板与挂画", vray: { file: "renders/vray/09.jpg", thumb: "renders/vray/thumb/09.jpg", size: "原图 3200×2266", time: "渲染 26 分 19 秒" }, d5: { file: "renders/d5/09.jpg", thumb: "renders/d5/thumb/09.jpg", size: "原图 3840×2560", time: "渲染 4 分 35 秒" } }
  ]
};
