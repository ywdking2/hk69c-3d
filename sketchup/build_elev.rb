# encoding: utf-8
# 立面交底图：在 V-Ray 拼好的完整模型 render/hk69c-vray.skp 上加 8 面墙的立面场景（竖向剖切、平行投影、
# 白底黑线、只标硬尺寸和点位）和一张平面索引，再用 LayOut 排成 A3 矢量 PDF（封面、点位表、8 张立面）。
# 用法：./su_run.sh build_elev.rb elev_done render/hk69c-vray.skp
#   出图要一两分钟，su_run 等 150 秒没等到会报 TIMEOUT，SketchUp 还在跑，接着等 render/elev_done 出现即可。
# 产物：render/hk69c-elev.skp（带立面场景，不进仓）；~/Documents/hk69c-renders/v8/elev/ 下的 .layout 和 .pdf（不进仓）。
# 原模型只读：改动都在内存里，最后 save_copy，不存回 hk69c-vray.skp。
# 尺寸取模型（hk69c_furniture.json / hk69c_detail.json 同一套坐标，mm）；点位和文字照装修方案文档，
# 位置没定的写「待定」，不编。
# 坐标：x 从主人房西墙往入户墙，y 从窗墙内面往里，z 从地面往上。立面横坐标 u：墙垂直 x 轴时 u = y，垂直 y 轴时 u = x。
require 'json'

module HK69CElev
  DIR = File.dirname(File.expand_path(__FILE__))
  RENDER = File.join(DIR, 'render')
  OUT = File.expand_path('~/Documents/hk69c-renders/v8/elev')
  SKP = File.join(RENDER, 'hk69c-elev.skp')
  LOG = File.join(RENDER, 'elev.log')
  DONE = File.join(RENDER, 'elev_done')
  DATE = Time.now.strftime('%Y-%m-%d')
  TITLE = '两房单位 V8 方案 · 立面交底图'
  FONT = 'PingFang SC'
  PW = 16.535 # A3 横放，英寸
  PH = 11.693
  STUB = 60.0 # 尺寸界线短线长度（模型 mm）
  CIRC = %w[⓪ ① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩ ⑪ ⑫ ⑬ ⑭ ⑮].freeze

  # ---------------- 立面数据 ----------------
  # axis/look：剖切面垂直哪根轴、往哪边看（剖切面法线 = 视线方向，保留视线前方）；sec：剖切位置
  # clip：视口裁剪 [u0, u1, z0, z1]（模型 mm）；v：竖向尺寸链 [u, [z...], 短线方向]；h/top：横向尺寸链 [z, [u...], 短线方向]
  # sockets：13A 面板 [u, z, 宽, 高]（中心）；zones：虚线范围 [u0, z0, u1, z1]；dashes：虚线折线；masks：白色遮挡 [u0, z0, u1, z1, 深度]
  # callouts：图注圈 [编号, [u, z], 引线目标或 nil]
  ELEVS = [
    {
      id: 'E1', name: '客厅·电视墙', scale: 20,
      view: '站在客厅看电视墙（书房共墙的客厅面）：左手窗、右手走廊口',
      axis: :x, look: -1, sec: 4760, clip: [-1050, 3420, -1250, 3400],   # 12-14 矮柜前沿到 4700（格栅凸到 4706），剖切面从 4700 挪到 4760
      v: [[-420, [0, 200, 440, 630, 1692, 1900, 2300, 3000]], [-660, [595, 1727]], [-900, [0, 3000]], [3260, [0, 2100, 2548, 2598, 2900]]],
      h: [[-330, [0, 240, 2086, 2125]], [-560, [205, 2121]], [-790, [0, 220, 463, 1863, 2125]], [-1020, [0, 2125]]],
      top: [[3200, [220, 1830, 1880, 2125, 3000]]],
      dashes: [[[25, 60], [25, 1100], [1163, 1100]]],
      callouts: [
        [1, [1800, 1450]], [2, [1163, 1000]], [3, [330, 850], [25, 850]], [4, [165, 110], [25, 60]],
        [5, [1650, 300]], [6, [1096, 300]], [7, [700, 520], [463, 520]], [8, [2000, 2150]],
        [9, [1096, 2700]], [10, [2330, 1300], [2117, 1300]], [10, [1500, 2120], [1500, 2279]], [11, [2440, 2750]],
        [12, [700, 2100]], [13, [2330, 1600], [2121, 1700]]
      ],
      cnotes: {
        1 => 'LG OLED 83 吋 G5（机身约 1846×1062×24），嵌在假墙电视龛里、屏面与假墙面齐平；电视中线离窗墙 1163，底边离地 630。',
        2 => '电视背后：双位 13A＋HDMI 出口＋Cat6A＋32 mm 空管出口，都开在挂架范围内、被机身挡住；按挂架孔距和接口位置定（图上位置示意）。',
        3 => 'BR 来线（虚线，走线示意）：HDMI 光纤成品线＋Cat6A×2（电视、Apple TV 各一）＋32 mm 空管＋牵引绳，另加一根备用空管；在假墙空腔里上行到电视背后。',
        4 => '共墙窗端低位穿墙孔（离地约 60，模型值）；有源 USB 3 线同路进矮柜。收楼确认墙体能否开孔。',
        5 => '悬空矮柜 1905×300×240（橡木柜身 220＋洞石台面 20），离地 200（扫地机能过），从假墙面起、前沿离共墙 450；正面细竖格栅门（条宽 10、凸 6、中距 20），三扇约 582 宽、缝 3，无拉手按弹：左右抽屉、中间下翻门；走廊端前角 R150 固定弧形板（不做格栅）。',
        6 => '中段下翻门内：2 个双位 13A（前置 HomePod×2、Apple TV、备用）＋USB hub＋Apple TV；柜背开散热孔。',
        7 => '前置 HomePod 第二代 ×2 放洞石台面上，对电视中线，中心距 1400（离窗墙 463 / 1863）；顶离电视底边 22。',
        8 => '假墙 150（轻钢龙骨＋双层板，面层艺术漆：12-14 中午起发展商吊柜浅灰，哑光、细腻低对比，或平涂）贴共墙到顶；1900 以上中间是上方木龛和顶柜（⑨⑫），窗端那 220 到顶，走廊端只剩木龛顶 2300 到 2548 一段（给冷气让位，见 ⑪）。线全走假墙空腔；假墙里做落地到顶钢架（上下打楼板），电视挂架、矮柜、顶柜都挂在钢架上。',
        9 => '闭门顶柜 1610 宽、2300 到顶，从共墙面做起、凸出假墙 150（深 300）：四列两排八扇吊柜浅灰哑光平板门（和假墙同色，按弹），横缝在 2598、和冷气机底齐（12-14 中午）；窗端贴帘盒，帘盒（2700 起）比柜面凸出约 2 m，所以窗端留 40 固定收口板（和门同色），靠窗那扇门开到 90° 不碰帘盒；走廊端侧板离冷气机身 50。柜子靠顶板吊在天花楼板上，并挂在假墙钢架上；上层要踩凳。',
        10 => '灯带：电视龛四个内角各一条（贴龛底，洗亮龛的四个侧面＝屏幕外一圈光，不照屏面）、上方木龛顶板底前沿往下照；两段都 2700–3000 K 可调光（矮柜底那条 12-14 中午取消）。驱动和开关回路强电阶段留（位置待定）。',
        11 => '客厅冷气室内机（发展商原装，按示范单位位置推定）：挂在走廊口门楣上（门楣底 2100，推定），靠厨房那头齐走廊口；按同代 CS-Z71TKR 约 1120×302×236，机底 2598、顶离天花 100。比走廊口宽 245，全伸到电视墙这边 ⇒ 假墙在走廊端顶部让出 295×452（离机身 50）；顶柜做到 1830，离机身 50；下面的开放木龛做到墙端 2125，顶板离机底 298。示范单位实拍里走廊口上方有一条白墙，冷气挂在上面、往电视墙这边伸过门边。收楼按实际位置调让位和顶柜长度；实际要是居中装，让位小一半、顶柜能长约 120，厨房那头碰干衣机格吊柜。',
        12 => '开放橡木龛 1905 宽（220–2125，和矮柜两头齐；12-14 下午用户嫌左右不对称，从 1830 加长到墙端，顶柜不动）、1900–2300（底板面 1925，净高约 357），深 300：橡木底板、背板、两侧内衬，侧板和墙同色；放摆件和书。和电视龛之间留 173 的墙。',
        13 => '电视龛 1916×1132（比电视四周各大 35，四个内角藏灯带），深 100（龛底深灰）：伸缩挂架收起约 60–70＋机身 24。83 吋占满整面墙：龛边到窗帘位只剩 5、到墙端只剩 4，龛边和假墙走廊端头用金属收边角条。'
      },
      notes: [
        '电视墙整段 2125（窗墙内面到墙端）；线全走假墙空腔，原墙不开槽。',
        '电视龛尺寸按 G5 机身（1846×1062×24）和挂架定，封板前拿实物核；挂架选伸缩款，电视要拉出来接线。',
        '挂墙：这面共墙约 75 厚，挂不住电视和柜子 ⇒ 假墙里的钢架落地到顶、上下打楼板，不靠原墙；收楼敲墙看原墙实心还是空心，决定钢架要不要和原墙拉结。',
        '墙另一面是书房洞洞板墙（E4），两边挂点错开，别对穿。',
        '电视型号封墙前锁定：重量、挂架孔距、接口在机身哪一侧，决定出线口开在哪。',
        '成品 HDMI 线穿管后先点亮测试再封板；HDMI 头约 20 mm，弯位做大弯半径或加过线盒。',
        '走廊端外角原来的 R40 实木圆角收口条做不了（龛边离墙端只有 4），改圆角金属收边条。左上角灰块是窗帘盒剖面；右边是走廊口（875）。'
      ]
    },
    {
      id: 'E2', name: '客厅·入户墙', scale: 25,
      view: '站在客厅看入户墙：左手大门、右手窗',
      axis: :x, look: 1, sec: 5860, clip: [-330, 6650, -1000, 3450],
      v: [[5850, [0, 150, 450, 1350, 1750, 2100, 3000]], [6150, [0, 3000]], [2700, [0, 1000, 1278, 2622, 3000], 1]],
      h: [[-330, [0, 300, 2300, 2520, 3640, 4040, 4225, 5325]], [-600, [0, 400, 1000, 1500, 2200, 3080]], [-870, [0, 4225, 5325]]],
      top: [[3280, [0, 325, 453, 1197, 1403, 2147, 2708, 3080, 3452, 3640, 4040, 4225]]],
      sockets: [[400, 1000, 86, 86], [2200, 1000, 86, 86]],
      zones: [[1000, 120, 1500, 930]],
      callouts: [
        [1, [800, 600]], [2, [1250, 600]], [3, [560, 1000]], [3, [2040, 1000]], [4, [400, 1320]], [4, [2200, 1320]],
        [5, [825, 1900]], [5, [1775, 1900]], [5, [3080, 1900]], [6, [3080, 250]], [7, [3840, 1000]], [8, [4130, 1550], [3960, 1450]],
        [9, [3350, 2780], [3080, 3000]], [10, [4825, 1050]], [11, [160, 2200]], [12, [3840, 70]], [12, [3580, 1745]],
        [13, [1100, 2780], [825, 2920]], [13, [2050, 2780], [1775, 2920]]
      ],
      cnotes: {
        1 => '电动 wall-hugger 沙发约 2.00 m，背靠入户墙：窗端离窗墙 300、门端 2300（和卡座空 220）；选圆角扶手。',
        2 => '沙发位双位 13A（电动沙发用）：入户墙、离窗墙 1000–1500，不用地插；高度按沙发电机线位定。',
        3 => '后环绕搁板下 13A ×2（单位）：搁板正下方，中心离窗墙 400 / 2200，中心离地约 1000（靠背顶 930 和搁板底 1080 之间）。',
        4 => '后环绕搁板 150×150，面高 1100，各放一个 HomePod mini 2（间距 1800）；搁板收楼后坐上去试了再装，1.1–1.3 m 都可。',
        5 => '挂画 60×120 ×3（12-14 中午改装裱）：古铜细框 12＋白卡纸 60＋无反光玻璃，外框 744×1344；画芯 1350–2550，外框底 1278、顶 2622（比原来抬 50，框底离两端 HomePod mini 顶 94）。沙发上两张对沙发中线，两框之间 206；卡座上方那张对桌心（外框离窗墙 2708–3452）。',
        6 => '卡座沿墙 1120×深 520（离窗墙 2520–3640）：橡木底座两个抽屉、按弹，踢脚凹 60；座垫面高 470、靠背顶 930（12-14 中午从 900 加到和沙发靠背齐）；面料和沙发同色系、换耐脏的科技布。方桌 1000×600、面高 750，靠卡座一边伸进座面 50（家具，本图只画卡座）。',
        7 => '回家角宽 400（离窗墙 3640–4040，门那侧离门洞 185 留门套和开关）：换鞋搁板悬空 150–450（深 320）、三个挂钩高 1280、钥匙龛 1350–1750（深 350）；龛顶以上不做柜、刷墙（12-14 定）。',
        8 => 'HomeView 桌面款放钥匙龛里靠门那半边：龛里 1 个 13A＋USB-C（HomeView、手机、手表）。',
        9 => '餐桌吊灯：天花出线和开关强电阶段留，出线对桌心（离入户墙 770、距窗墙 3080）；灯底离地 1500（用可调高度吊线）。',
        10 => '入户门：门洞 1100、门高 2100（模型值）；门扇 900（楼书图上量得），两边门框锁那边 150、合页那边 50（12-13 晚补，推定，收楼按实际改）。',
        11 => '窗帘单向开，收拢在入户墙结构柱前；窗帘盒内 2 个电机电源位（遮光＋纱），和窗帘商对图。',
        12 => '钥匙龛顶灯带、换鞋搁板底灯带（往下洗地）接门磁或人体感应做「回家灯」。',
        13 => '客厅明装筒灯（12-14 中午加，Ø80，2700 K、Ra≥90、深藏防眩、可调角度）：这两盏离入户墙 650、对沙发上两张画中线（离窗墙 825 / 1775），往墙上洗画；另两盏宽光束做基础照明，不在这面墙（点位表第 34 项）。客厅天花没有假天花：贴天花走明装线槽，或沿入户墙做一条 300 宽、降 80 的假天花带把这两盏嵌进去，收楼问装修公司。'
      },
      notes: [
        '入户墙从窗到大门：窗帘让位 300 → 沙发 2000 → 空 220 → 卡座 1120 → 回家角 400 → 门套＋开关 185 → 门洞 1100。',
        '入户墙 245 厚实墙，搁板、挂画用普通胀栓。',
        '原来留的入户墙双位 13A（离地 ≤600）原位保留（本图未画）：落在卡座后面的，卡座底座背板留检修口。',
        '钉挂画、装回家角之前用探测仪扫线管：两块搁板下、钥匙龛里、卡座底座里都有 13A。',
        '收楼核实：回家角那段墙（离窗墙 3640–4225）上有没有对讲机、开关、电掣箱；门边开关要落在门洞和回家角之间那 185 里。'
      ]
    },
    {
      id: 'E3', name: '书房·书桌墙', scale: 20,
      view: '站在书房看书桌墙（主人房共墙）：左手窗、右手房门那面墙',
      axis: :x, look: -1, sec: 2935, clip: [-1050, 2160, -1250, 3400],
      v: [[-420, [0, 750, 2200, 3000]], [-660, [0, 1000, 1330]], [-900, [0, 3000]]],
      h: [[-330, [0, 250, 2050]], [-560, [0, 380, 730, 1105, 1885, 2050]], [-790, [0, 600, 1700, 2050]],
          [1680, [0, 266, 724, 1264, 1722, 2050], -1]],
      top: [[3280, [0, 250, 740, 1230, 1720, 2050]]],
      dashes: [[[495, 60], [25, 60]]],
      callouts: [
        [1, [1000, 600], [1000, 735]], [2, [600, 800], [600, 750]], [2, [1700, 800], [1700, 750]], [3, [900, 150]],
        [4, [495, 240]], [5, [1495, 220]], [6, [1300, 615]], [7, [507, 1000]], [8, [495, 2600]],
        [9, [1950, 2750]], [10, [1900, 1450]], [11, [1000, 2105]], [12, [250, 160], [250, 60]]
      ],
      cnotes: {
        1 => '定做书桌 1800×800，台面 30 厚、面高 750；窗端侧板落地、门端侧板贴顶墙，两块侧板承重；台面下沿墙木方＋前沿退 60 一根 40×30 钢方管，中间不落腿。',
        2 => '桌面线孔 Ø60 ×2：离墙 65，距窗墙 600、1700。',
        3 => '主人房共墙桌下新增 1 个双位 13A（位置待定）：一路喂桌下 PDU（主机、六屏），一路喂机架 PDU（T630、网络设备）；PDU 带计量和远程开关。',
        4 => '窗一端：主机横放（机身深度朝房内）＋UPS。',
        5 => '门一端：T630 顺墙放，离墙 80，垫减振脚。',
        6 => 'T630 上方独立落地机架层（离地 500–680）：ONT、Router、Patch Panel、Switch；不挂在桌上。',
        7 => '六屏 3×2（24 吋，壳约 540×322；12-14 下午定）：三块平排要 1620，书架左边只有 1505 放不下 ⇒ 中间一列正对人，左右两列往里转 35°（正对坐着时的眼睛，支架上 31–40° 可调），图上两侧是斜着看的投影宽；外沿离窗墙 266、离书架 33；两排中心离地 1000 / 1330，上排屏顶 1491。双立杆 Ø50（藏在中间一列背后、离中线 ±190，穿桌面螺栓固定），杆顶 1450 不露出屏顶；左右两列挂在横梁两头的转臂上。六块约 27–30 kg。上排中屏顶夹一条屏幕挂灯照键盘。',
        8 => '桌上方吊柜 1800×350，底高 2200 做到顶；门 12-14 下午改墙色浅灰（和电视上方顶柜、洗衣格门、发展商吊柜同色）；三扇门各 490，门下沿 J 形拉手；最里面 330 转角：2540 以上固定封板，以下一扇左铰小门（2222–2538），门顶离书房冷气机底 67，开到 90° 也碰不到（通高开门会碰冷气；门顶柜 12-13 晚取消）。',
        9 => '书房冷气室内机（剖到；发展商原装，按示范单位位置推定）：贴房门那面墙，同代 CS-Z35TKR 约 919×295×194，机底 2605、顶离天花 100（门顶柜 12-13 晚取消，见 E5）。去客厅 AP 的 Cat6A 从吊柜转角格里贴背板上行（转角下半 12-14 下午改小门，线不挡门），贴天花从冷气机顶上过（离机顶 60）：收楼看能不能一起包进冷气喉管的假天花，包不进就用白色小线槽贴天花角。',
        10 => '桌上书架朝门那面的封板；书架见 E5。',
        11 => '吊柜底灯带 12-14 下午挪到贴墙（离墙 10–30），往下洗墙，给屏幕做背光（看屏不累眼）；缩到书架为止。桌面照明改由上排中屏顶的屏幕挂灯负责。',
        12 => 'BR 出线（虚线）：主机 → 窗墙踢脚 → 共墙窗端低位穿墙 → 电视墙（E1）。'
      },
      notes: [
        '墙上原有两个单位 13A，位置收楼确认。',
        '弱电：原弱电入线点 → BR：32 mm 空管＋牵引绳＋2×Cat6A，ONT 落 BR（要跟 ISP 提前讲）；BR → 主人房：2×Cat6A＋25 mm 空管。',
        '显示线、电源线从台面线孔下到桌下，挂在沿墙木方上的理线槽里。',
        '隔音：T630 贴的是主人房共墙，入住后夜里在床上实听，听得到再处理。',
        '窗朝东南，上午太阳斜照到这面墙；书房窗做全遮光帘。'
      ]
    },
    {
      id: 'E4', name: '书房·洞洞板墙', scale: 20,
      view: '站在书房看洞洞板墙（客厅共墙，屏幕对面）：左手房门、右手窗',
      axis: :x, look: 1, sec: 3325, clip: [-1050, 2140, -1250, 3400],
      v: [[-450, [0, 1300, 2200, 3000]], [-990, [0, 3000]]],
      h: [[-330, [0, 350, 950, 1100, 1700, 2050]], [-560, [0, 1390, 2090]], [-790, [0, 2050]]],
      masks: [[-1100, -1300, -310, 3450, nil]],
      dashes: [[[1390, 0], [1390, 2100], [2090, 2100], [2090, 0]]],
      hide_tags: ['立面隐藏·书房门扇'],
      callouts: [
        [1, [650, 2080]], [2, [180, 1390], [360, 1390]], [3, [1240, 1750]], [4, [1800, 1000]],
        [5, [1950, 2750]], [6, [180, 1900], [350, 1900]], [7, [1450, 150]]
      ],
      cnotes: {
        1 => '电竞洞洞板 600×900：18 厚木饰面（孔距 50，和全屋木纹一致），钉在 20 厚木方上，板面离墙 38；离窗墙 350–950，1.3–2.2 m。板后墙面贴一块深色背衬（黑毛毡或深色漆，四边比板缩进 50；12-14 下午加），孔里看进去是深色，不会一板亮点。',
        2 => '最下面一条 127 深搁板，面高约 1.4 m（鼠标、键帽罐、游戏机底座、小盆栽）。',
        3 => '挂画 60×90：离窗墙 1100–1700，1.3–2.2 m；顶边和吊柜底一条线。',
        4 => '房门全开（虚线）贴着这面墙，占离窗墙 1390–2090，盖住画靠门那 310；洞洞板门端离全开门扇 440，碰不到键盘。',
        5 => '书房冷气室内机（剖到，见 E5）：机底 2605、顶离天花 100；门顶柜 12-13 晚取消，冷气右边到这面墙是空的。',
        6 => '洞洞板背一圈灯带（约 2.8 m，2700K；要 RGB 只换这一段）；电源从板后走，强电阶段留位（位置待定）。',
        7 => '门后装门吸（墙脚或地上），门停在离墙几厘米；门把手约 1 m 高，碰不到画。'
      },
      notes: [
        '这面墙的客厅侧是电视墙（E1）：两边挂点错开、别对穿；客厅看电视的声音会透过 75 厚隔墙进书房。',
        '洞洞板和画对这面墙中线对称：两头各空 350、中间空 150。',
        '挂件：右手那列竖挂 4 把键盘（75 / 75 / 65 / 65，间隔 40）；左手那列上头戴耳机、下两个手柄。',
        '门铰链离墙 25（模型值）、画框厚 25，门开到 90° 门扇正好贴上画框；收楼量门铰链实际离墙多远。',
        '椅背到挂件约 470、到搁板前沿约 395。'
      ]
    },
    {
      id: 'E5', name: '书房·房门墙', scale: 20,
      view: '站在书房看房门那面墙：左手主人房共墙、右手客厅共墙',
      axis: :y, look: 1, sec: 1695, clip: [2040, 4260, -1250, 3400],
      v: [[3200, [0, 750, 2100, 2200, 2605, 2900], 1]],
      h: [[-330, [2125, 2925, 3320, 4175]], [-560, [2125, 2475, 4175]]],
      top: [[3280, [2475, 2581, 3320, 3500, 4175]]],
      zones: [[2525, 768, 2907, 1118]],
      masks: [[3320, 0, 4175, 2100, 2127]],
      hide_tags: ['立面隐藏·书桌设备'],
      callouts: [
        [1, [2525, 1830]], [2, [2716, 943]], [3, [3887, 2600]], [4, [2300, 2650]], [5, [3750, 1100]],
        [6, [3060, 1300]], [7, [2700, 400]], [8, [2640, 2140], [2445, 2197]], [9, [2800, 2750]]
      ],
      cnotes: {
        1 => '桌上书架 800×295（外宽 800、内净 764），立在台面 750 上、做到柜底 2200；开口朝显示器，背板贴房门那面墙，朝门口那面封板；不做门。',
        2 => '最下一格背板 13A＋USB：放外侧那一半（虚线范围），伸手拿得到。',
        3 => '门洞上方原来的门顶柜 12-13 晚取消（用户：储物靠主人房地台床下）；这段墙不做柜，照常刷墙。',
        4 => '桌上方吊柜（剖到）：最里面 330 转角 12-14 下午在 2540 分两段：上段固定封板，下段一扇左铰小门（门顶 2538，离冷气机底 2605 有 67，开到 90° 也碰不到；通高开门会碰冷气）。',
        5 => '房门洞 855（模型值），门头 2100；门扇 700（楼书图上量得），两边门框锁那边 130、合页那边 25（12-13 深夜补，推定，收楼按实际改）；门扇全开贴客厅共墙（E4），图上剖到。',
        6 => '原有电灯开关：位置收楼确认；书桌右端到门洞这段墙空着，不挡开关；示范单位的冷气就挂在开关上方。',
        7 => '书桌（剖到台面），后面是门端侧板（贴顶墙）。',
        8 => '吊柜底灯带缩到书架为止，12-14 下午挪到贴墙做屏幕背光（见 E3 ⑪）；门顶柜那段灯带随柜取消。',
        9 => '书房冷气室内机（发展商原装，按示范单位位置推定）：贴这面墙，横跨门框左上角（过门洞左边 180）和开关上方；同代 CS-Z35TKR 约 919×295×194，机底 2605、顶离天花 100；左边离吊柜 106，右边到客厅共墙空着（门顶柜取消）。'
      },
      notes: [
        '书架层板 25 厚（764 跨度放满书，18 厚会下垂），做活动层板；四格，每格净高 325–350。',
        '最下一格（台面高）放游戏机、音箱、无线充电板、移动硬盘；贴墙那一截（约 120 宽）在屏幕背后伸不进手，只放不常用的收纳盒。',
        '吊柜底 2200，书架顶贴齐。',
        '吊柜门 12-14 下午改墙色浅灰，和全屋高柜一致（原来木色）；门缝 3 看得出柜子轮廓；书桌、书架仍是橡木。',
        '冷气位置按示范单位推定（12-13 傍晚画上）：收楼看实际挂在哪、多宽（门顶柜已取消，冷气位置不再影响这面墙的木作）。',
        '书房天花灯（12-13 深夜加）：Ø450 超薄吸顶灯，中心离客厅共墙 850、离窗墙 1025（避开吊柜和冷气），接房门边原有开关（⑥）；不在这张图的视野里，见点位表第 33 项。'
      ]
    },
    {
      id: 'E6', name: '主人房·床头墙', scale: 20,
      view: '站在主人房看床头墙（西墙）：左手窗、右手衣柜方向',
      axis: :x, look: -1, sec: 2045, clip: [-1050, 2650, -1250, 3400],
      v: [[-420, [0, 350, 570, 1250, 1450, 2050, 3000]], [-660, [0, 380, 2500, 3000]], [-900, [0, 3000]],
          [2450, [0, 350, 625, 1050], -1]],
      h: [[-330, [0, 325, 1525, 1850, 2300]], [-560, [10, 1840]], [-790, [0, 2050]]],
      zones: [[1870, 640, 2280, 1040]],
      callouts: [[1, [900, 950]], [2, [925, 1750]], [3, [2075, 470]], [4, [2075, 840]], [5, [900, 175]]],
      cnotes: {
        1 => '软包床屏 1830 宽、厚约 60，从地台面做到离地 1250（高出床垫面约 680）；和地台一起订造。',
        2 => '横幅挂画 120×60：对床屏中线（离窗墙 325–1525），底边离地 1450、顶 2050；选没有玻璃的纹理面；西墙是结构墙，打实心墙两点挂。',
        3 => '床头方案 A：450 宽木饰面背板（离地 350–1050）＋410×250 深窄搁板，面高 625；搁板底灯带当夜灯。',
        4 => '床头电位：双控开关＋13A＋USB，在背板上、搁板上方（虚线范围），距窗墙约 2050；按床面高度 600–650 定高。',
        5 => '地台 350 高（剖到），床垫面约 570；地台前沿灯带。'
      },
      notes: [
        '卧室开关用单火版（免开槽拉零线）。',
        '钉挂画之前扫一下：床头开关插座在背板上，离画靠门那条边约 50 cm。',
        '主人房留一个 USB 电源位（红外伴侣控冷气），位置待定。',
        '主人房冷气按示范单位挂在房门门楣上（见 E7 虚线），不在这面墙；收楼核对。'
      ]
    },
    {
      id: 'E7', name: '主人房·衣柜', scale: 20,
      view: '站在主人房看门后衣柜（门拿掉、看柜内，门画虚线）：左手西墙、右手房门',
      axis: :y, look: 1, sec: 2990, clip: [-1350, 2470, -1250, 3400],
      hide_tags: ['立面隐藏·衣柜门'],
      v: [[-450, [0, 30, 450, 1400, 2380, 2980, 3000]], [-720, [0, 1340, 2300, 3000]], [-990, [0, 540, 1140, 2380, 3000]],
          [-1260, [0, 32, 2376, 2382, 2978, 3000]]],
      h: [[-330, [48, 1429]], [-330, [1447, 1977]], [-560, [0, 30, 732, 1437, 1995, 2000]], [-790, [0, 1721, 2000, 2420]]],
      dashes: [[[1721, 0], [1721, 2100], [2420, 2100], [2420, 0]],
               *[[30, 732], [735, 1437], [1440, 1995]].flat_map { |a, b|
                 [[[a, 32], [a, 2376], [b, 2376], [b, 32], [a, 32]], [[a, 2382], [a, 2978], [b, 2978], [b, 2382], [a, 2382]]] }],
      zones: [[2191, 2605, 2385, 2900]],
      callouts: [
        [1, [1000, 2700]], [2, [700, 1900]], [3, [700, 900]], [4, [700, 250]], [5, [1712, 1800]], [6, [1712, 850]],
        [7, [1712, 300]], [8, [1200, 1409]], [9, [200, 2000], [52, 2000]], [10, [2200, 1000]], [11, [2050, 2752], [2191, 2752]],
        [12, [1438, 1650]], [13, [1100, 520]]
      ],
      cnotes: {
        1 => '顶柜 2405–2962（净高约 560）放被子、行李；上面三扇平板门 2382–2978（和发展商吊柜同色浅灰哑光，按弹），门缝和下面玻璃门对齐；顶上 20 封顶条到天花（吃天花误差）。灯带驱动放顶柜里，从上门检修。',
        2 => '西边通宽两层短衣区，净宽 1381，中间不加立板：上挂杆 2300（衬衫、外套）。挂杆用椭圆加厚杆，跨中加一个吊托。',
        3 => '下挂杆 1340（中层板 1400）：短外套、半身裙、对折挂的裤子。',
        4 => '底下 2×2 宽抽屉（30–450，每个约 666 宽、195 高），阻尼全拉出。',
        5 => '东边窄列，净宽 530：长衣挂杆 2300，挂大衣、长裙（杆下净空约 1140）。',
        6 => '拉出式西裤架（558–1140，导轨 1100）。',
        7 => '三抽屉（30–540，每个约 165 高）。',
        8 => '柜内（背板、侧板、层板、抽屉）深烟熏胡桃：18 ENF 多层板，PUR／激光封边；背板 12 厚，后面贴防潮棉。',
        9 => '灯带：每个区左右内侧板、前端退 50 竖一条（45° 斜出光铝槽、乳白罩，照衣服不照眼），区顶前沿一条横的；24 V、3000 K、Ra ≥ 92，开门感应亮。',
        10 => '房门装限位开到 80°（虚线；门顶限位器，地上不留门吸）：开到 90° 房里那面把手会撞衣柜玻璃门；80° 时把手离玻璃 60，门扇挡在衣柜东端前面约 274（这时窄列那扇门开不了）。',
        11 => '主人房冷气室内机（虚线＝在剖切面后面的侧影；发展商原装，按示范单位位置推定）：挂在房门门楣房里那面，机底 2605、顶离天花 100。同代 CS-Z35TKR 919 宽，比门洞 875 还宽，这里按门洞放得下的宽度画（845）：收楼核对实际机型和位置。离衣柜约 200，不冲突。',
        12 => '下面三扇古铜窄框茶色玻璃平开门（虚线）：框面宽 20、深 45、壁厚 ≥ 1.8，5 钢化浅灰茶玻（透光 60–65%）＋防爆膜；西边两扇对开，东边那扇铰链靠浴室墙；竖拉手 850–1450，和框一体。门宽 702／702／555，门缝 3；上门同宽、对齐。',
        13 => '13A 双位（通宽区背板、抽屉顶上离地约 500）：插抽湿棒或小抽湿机。'
      },
      notes: [
        '衣柜 2000 宽×600 深、到顶，占满门后凹位（离窗墙 3000–3600）；门面齐凹位口，柜内净深约 563。',
        '12-14 下午用户按参考图改「上实下茶玻」。参数单按层高 3150、凹位 1750 写，这里按结构净高 3000、凹位 2000 改：多出的 250 加在通宽短衣区，顶柜矮 150，其余高度照单。',
        '平开、不做趟门：趟门轨道要 70–75，柜内只剩约 510；凸出凹位又顶到开着的房门。地台到门面 1130（到拉手 1115），开 702 宽的门够。',
        '窄列放东边（房门那头），和参考图左右对调：房门开着时挡住的是窄列（长衣、西裤），天天开的通宽区两扇不受影响。西门开到 90° 时门边离床头窄搁板端头 18。',
        '收楼核实：凹位净宽、净深，天花和地面平不平（封顶条、踢脚底座吃误差）；左上角 250/600 疑似结构柱。',
        '房门：门洞 875、门扇 710（楼书图上量得），两边门框锁那边 140、合页那边 25（12-13 深夜补，推定）；浴室门同样补了门框（门洞 800、门扇 640，锁那边 135、合页那边 25）。'
      ]
    },
    {
      id: 'E8', name: '入户·鞋柜墙', scale: 20,
      view: '站在入户看鞋柜那面墙：左手厨房、右手大门',
      axis: :y, look: 1, sec: 4600, clip: [5310, 7900, -1250, 3400],
      v: [[7400, [0, 1200, 2100, 3000]], [7650, [0, 3000]]],
      h: [[-330, [5420, 6900]], [-560, [5440, 5850]], [-790, [6000, 6900]]],
      dashes: [[[6000, 0], [6000, 2100], [6900, 2100], [6900, 0]]],
      callouts: [[1, [6160, 2550]], [2, [5645, 600]], [3, [6450, 1000]], [4, [7250, 1600], [6922, 1600]]],
      cnotes: {
        1 => '门顶以上这段墙不做柜，照常刷墙（12-14 门顶吊柜取消）。',
        2 => '入口鞋柜 410×350×1200（模型示意）。',
        3 => '大门开到底（虚线）贴着这面墙：门扇 900 止于离入户墙 900 处，和鞋柜之间空 150。',
        4 => '入户门（剖到），门洞 1100；合页那边门框 50（推定）。'
      },
      notes: [
        '收楼核实这面墙：有没有电箱、视像对讲机、冷气喉或假天花；入户门实际多高、闭门器装在哪；大门开到底有没有门吸、碰不碰鞋柜。',
        '入户洞洞板（挂帽子、包）放不了这面墙：大门开到底贴着这面墙；要不要、放哪，收楼前再定。'
      ]
    }
  ].freeze

  PLAN = { id: 'P', page: 'P 平面索引', clip: [-600, 7400, -450, 5800], scale: 50, z: 1200 }.freeze
  # 平面索引上的箭头：[立面, 箭尾 [x, y], 箭头 [x, y], 字的位置]
  ARROWS = [
    ['E1', [5350, 1062], [4760, 1062], :r], ['E2', [5250, 2750], [5820, 2750], :l],
    ['E3', [3650, 900], [3000, 900], :r], ['E4', [3300, 350], [3950, 350], :l],
    ['E5', [3150, 1350], [3150, 1850], :b], ['E6', [1750, 2250], [1150, 2250], :r],
    ['E7', [1000, 2500], [1000, 2950], :l], ['E8', [6150, 4350], [6150, 4900], :l]
  ].freeze

  NOTES = [
    '本套图由 SketchUp 模型（V8 方案）出图，尺寸单位 mm，均为模型值；收楼后激光复尺，以现场为准。',
    '结构净高按 3000 画（层高 3150 含楼板），收楼实测；门窗高度也是模型值。',
    '灰色填充＝剖到的墙、楼板、柜体；虚线＝被挡住的部件、走线、点位范围或门扇开启位置；圆圈数字见每页右栏图注。',
    '图上只标硬尺寸和点位。点位表里标「待定」的，位置还没定，水电进场前对图确认，不要按示意位置直接开孔。',
    '所有固定电力装置由注册电业承办商安排 A 级注册电业工程人员施工，完工交 WR1；强弱电分管。',
    'Cat6A 用 23AWG 纯铜（非 CCA），两端 Keystone / Patch Panel，Fluke 永久链路认证并编号。',
    '订造木作同一种橡木、两档颜色（收楼看过地板再定）：客厅小件（矮柜、木龛、卡座底座、方桌、回家角、搁板）烟熏橡木，去红去黄、带灰底；主人房、书房大件（地台床、床头背板和搁板、书桌、书架、洞洞板）浅一档的自然橡木（12-14 中午定；书房吊柜门 12-14 下午改墙色浅灰）；主人房衣柜柜内例外，深烟熏胡桃（12-14 下午按参考图定，隔着茶玻看）。台面和木龛横纹、柜门和电视矮柜细格栅竖纹（矮柜台面是洞石，全屋只这一处用石）；板材 ENF 多层实木夹板，激光或 PUR 封边，五金只用百隆或海蒂诗。',
    '灯带统一 2700–3000K、可调光、显色指数 90 以上；灯槽在木作阶段留，电源位和开关回路在强电阶段留。灯带一律装带乳白罩的铝槽，看不到灯珠；客厅筒灯 2700K。',
    '颜色（12-14 中午定，统一到发展商厨房那套）：电视假墙、电视上方顶柜门、洗衣机和干衣机格门、书房吊柜门（12-14 下午加）都和发展商吊柜同色（浅灰 214,214,212）；门框、踢脚做墙色（或隐形铝踢脚），不另做深色收边；金属只用一种深古铜（挂画框、挂钩、衣柜玻璃门框和挂杆、拉手）。',
    '厨房洗衣机格、干衣机格加门（12-14 中午定）：跟发展商厨柜同款同色（下门跟地柜、上门跟吊柜），暗铰链、铰链在过道端，门上下各留 15 通风缝；干衣机格是封闭格，选热泵（冷凝）式干衣机。'
  ].freeze

  # 点位表：[编号, 图上, 位置, 内容, 定位 / 高度, 状态]；[:sec, 标题] 是分组行
  POINTS = [
    [:sec, '客厅'],
    ['1', 'E1-②', '电视墙·电视背后', '双位 13A＋HDMI 出口＋Cat6A＋32 mm 空管出口', '开在挂架范围内、被机身挡住；按挂架孔距和接口位置定', '待定（封墙前锁定电视型号）'],
    ['2', 'E1-⑥', '电视矮柜·中段下翻门内', '2 个双位 13A（前置 HomePod×2、Apple TV、备用）＋USB hub', '矮柜中段（离窗墙 805–1387），柜背开散热孔', '区间已定'],
    ['3', 'E1-③④', '书房 → 电视墙走线', 'HDMI 2.1 光纤成品线（约 4.6 m，买 8–10 m）＋Cat6A×2（电视、Apple TV）＋32 mm 空管＋牵引绳（另加一根备用）＋有源 USB 3（进矮柜）', '书房窗墙踢脚 → 共墙窗端低位穿墙（离地约 60，模型值）→ 假墙空腔里上行', '路线已定，孔位收楼确认'],
    ['4', 'E1-⑩', '电视墙灯带', '电视龛四角（一圈）、上方木龛顶板底两段的驱动电源和开关回路（矮柜底那段 12-14 中午取消）', '驱动放矮柜里，电视龛和木龛两段的线在假墙空腔里走', '待定'],
    ['5', 'E2-③', '后环绕搁板下 ×2', '13A（单位）', '搁板正下方：中心离窗墙 400 / 2200，中心离地约 1000', '已定（搁板高度收楼试坐后定）'],
    ['6', 'E2-②', '入户墙·沙发位', '双位 13A（电动沙发）', '离窗墙 1000–1500；高度按沙发电机线位；不用地插', '区间已定'],
    ['7', 'E2-⑦', '回家角·钥匙龛里', '13A＋USB-C（HomeView、手机、手表）', '龛内（离窗墙 3640–4040，离地 1350–1750）', '区间已定'],
    ['8', 'E2-⑥', '卡座底座里（靠回家角那头）', '13A（两条回家灯带的驱动）', '底座内离窗墙约 3300–3640、离地 80–400，灯带线从回家角侧板里走（12-14 回家角上柜取消，从上柜挪来）', '区间已定'],
    ['9', '—', '入户墙（原来预留）', '双位 13A', '离地 ≤600，原位保留；落在卡座后面的，卡座底座背板留检修口', '按原图'],
    ['10', 'E2-⑨', '餐桌上方天花', '吊灯出线＋开关', '出线对桌心：离入户墙 770、距窗墙 3080；灯底离地 1500', '出线已定，开关待定'],
    ['11', 'E2-⑫', '钥匙龛顶、换鞋搁板底灯带', '接门磁或人体感应做回家灯（驱动在卡座底座里，见 8）', '—', '待定'],
    ['12', 'E2-⑪', '窗帘盒', '2 个电机电源位（遮光＋纱各一）', '窗帘盒内，和窗帘商对图', '待定'],
    ['13', '—', '客厅', 'USB 电源位（红外伴侣控冷气）', '—', '待定'],
    ['14', '—', '露台', 'IP66 防水插座（可选，建议保留：现在不做以后做不了）', '—', '待定'],
    ['15', '—', '全屋', '海康 PoE 摄像机点位', '入弱电图', '待定'],
    [:sec, '书房'],
    ['16', 'E3-③', '主人房共墙桌下', '新增双位 13A：一路喂桌下 PDU（主机、六屏），一路喂机架 PDU（T630、网络设备）', '桌下', '位置待定'],
    ['17', '—', '书房墙上', '原有单位 13A ×2', '—', '收楼确认位置'],
    ['18', 'E5-②', '桌上书架最下一格背板', '13A＋USB', '外侧那一半（离主人房共墙 400–782），台面高那一格', '区间已定'],
    ['19', 'E3-②', '书桌台面', '线孔 Ø60 ×2', '离墙 65，距窗墙 600、1700', '已定'],
    ['20', '—', '原弱电入线点 → 书房', '32 mm 空管＋牵引绳＋2×Cat6A；ONT 落书房', '入线点在哪收楼确认', '收楼确认'],
    ['21', 'E3-⑨', '书房 → 客厅天花 AP', 'Cat6A（PoE，吸顶 AP）', '从吊柜转角格里贴背板上行（转角下半 12-14 下午改小门，线不挡门），贴天花从书房冷气机顶上过，穿房门、走廊口两道门楣，到客厅天花（走廊口外约 0.5 m，离客厅冷气前面约 0.23 m），约 5.8 m', '路线已定（AP 12-13 傍晚为冷气往客厅挪 0.4 m）'],
    ['22', '—', '书房 → 主人房', '2×Cat6A＋25 mm 空管', '—', '待定'],
    ['23', 'E3-⑪ E4-⑥ E5-⑧', '书房灯带', '吊柜底（可单独中性色温）、洞洞板背一圈（电源从板后走）；门顶柜底那段随柜取消', '—', '待定'],
    [:sec, '主人房'],
    ['24', 'E6-④', '床头背板上、搁板上方', '双控开关＋13A＋USB（卧室用单火开关）', '距窗墙约 2050；按床面 600–650 定高', '区间已定'],
    ['25', 'E7-⑨⑬', '衣柜', '13A 双位（抽湿棒／小抽湿机）＋灯带电源位（驱动放顶柜里）；灯带开门感应亮，想当夜灯另加 1 路手动开关', '13A：通宽区背板、抽屉顶上离地约 500；灯带电源：顶柜里', '区间已定'],
    ['26', 'E6-③⑤', '主人房灯带', '地台前沿、床头搁板底', '—', '待定'],
    ['27', '—', '主人房', 'USB 电源位（红外伴侣控冷气）', '—', '待定'],
    ['28', '—', '主人房窗台床尾（台灯）', '13A（可选：台灯选插电款才要，选充电款就不用留）', '床尾那面隔墙贴窗那端，离地约 450（地台面以上，被床尾挡住）', '可选（看台灯选哪款）'],
    [:sec, '入户 · 厨房'],
    ['29', '—', '入户门顶吊柜', '不用留（12-14 整件取消）', '—', '取消'],
    ['30', '—', '厨房干衣机格', '13A', '放格子上方的柜内或侧板上，不放机身正后方；开关要够得着', '已定（具体位置按柜）'],
    ['31', '—', '厨房干衣机格', '冷凝水排水：台面后沿开 40–50 mm 孔，软管接洗衣机去水位（高位接入或加存水弯防返味）', '台面后沿', '已定（按选定型号复核）'],
    ['32', 'E1-⑪ E5-⑨ E7-⑪', '三台冷气室内机（发展商原装）', '不用留（电源、冷媒管、去水发展商已做）', '按示范单位推定：客厅走廊口门楣、书房门洞左上、主人房门楣；木作已让位', '收楼核对位置和尺寸'],
    ['33', 'E5 附注', '书房天花', '天花灯出线（Ø450 超薄吸顶灯；接房门边原有开关）', '中心离客厅共墙 850、离窗墙 1025（避开桌上方吊柜和冷气）；发展商原有灯位不在这里就移位', '位置推定，强电阶段定'],
    [:sec, '12-14 中午新增'],
    ['34', 'E2-⑬', '客厅天花筒灯 ×4（12-14 中午加）', '4 个灯位出线＋2 路可调光开关（洗墙两盏一路、基础两盏一路）', '洗墙：离入户墙 650、离窗墙 825 / 1775；基础：离入户墙 1500、离窗墙 1150，离入户墙 1650、离窗墙 2750（客厅到餐位的过道）', '位置已定，走线方式待定（明装线槽或假天花带）'],
  ].freeze

  # ---------------- 通用 ----------------
  def self.log(s) File.open(LOG, 'a') { |f| f.puts("#{Time.now.strftime('%H:%M:%S')} #{s}") } end
  def self.pt(x, y, z) Geom::Point3d.new(x.mm, y.mm, z.mm) end

  def self.mpt(e, u, z, w = nil)
    w ||= e[:ann]
    e[:axis] == :x ? pt(w, u, z) : pt(u, w, z)
  end

  def self.uvec(e, d)
    e[:axis] == :x ? Geom::Vector3d.new(0, d.mm, 0) : Geom::Vector3d.new(d.mm, 0, 0)
  end

  def self.run(tries = 0)
    m = Sketchup.active_model
    if m.nil? || m.path.to_s.empty?
      UI.start_timer(2, false) { run(tries + 1) } if tries < 60
      return
    end
    begin
      go(m)
    rescue => e
      log("ERROR #{e.class}: #{e.message}\n#{e.backtrace.first(10).join("\n")}")
    end
    File.write(DONE, 'ok')
  end

  # ---------------- SketchUp 端 ----------------
  def self.style(m)
    ro = m.rendering_options
    {
      'RenderMode' => 1, 'BackgroundColor' => Sketchup::Color.new(255, 255, 255), 'DrawHorizon' => false,
      'DrawGround' => false, 'DisplayFog' => false, 'DrawSilhouettes' => true, 'SilhouetteWidth' => 2,
      'SectionCutFilled' => true, 'SectionDefaultFillColor' => Sketchup::Color.new(185, 185, 185),
      'SectionCutWidth' => 3, 'DisplaySectionPlanes' => false, 'DisplaySectionCuts' => true,
      'EdgeColorMode' => 1, 'ForegroundColor' => Sketchup::Color.new(30, 30, 30), 'ExtendLines' => false,
      'DrawLineEnds' => false, 'JitterEdges' => false, 'DrawDepthQue' => false, 'DrawBackEdges' => false,
      'DrawHidden' => false, 'DisplayDims' => true, 'DisplayText' => true, 'DisplayWatermarks' => false
    }.each do |k, v|
      begin
        ro[k] = v
      rescue => e
        log("ro #{k}: #{e.message}")
      end
    end
    m.shadow_info['DisplayShadows'] = false
    m.options['UnitsOptions']['SuppressUnitsDisplay'] = true
    m.options['PageOptions']['ShowTransition'] = false
  end

  HIDE_NAMES = %w[开启弧 餐椅 方桌 办公椅 户外桌椅 冷气室外机 露台栏河 露台左侧挡板 露台扶手 露台左挡板扶手 露台+工作平台 冷气机平台（户外） 上层露台 上层冷气机平台].freeze
  HIDE_LAYERS = %w[露台 冷气机平台 户外设备（示意）].freeze

  def self.hide_global(m)
    n = 0
    m.entities.each do |en|
      next unless en.is_a?(Sketchup::Group) || en.is_a?(Sketchup::ComponentInstance)
      nm = en.name.to_s
      if HIDE_NAMES.any? { |k| nm.include?(k) } || HIDE_LAYERS.include?(en.layer.name)
        en.hidden = true
        n += 1
      end
    end
    n
  end

  # build_shell 把家具在 1549（平面剖切高度减 1）切成上下两个组，立面上会多出一条缝：把两边都在 1549 的边藏掉
  def self.hide_seams(m)
    groups = m.entities.grep(Sketchup::Group)
    highs = groups.select { |g| g.name.end_with?('（1550 以上）') }
    names = highs.map { |g| g.name.sub(/（1550 以上）\z/, '') }
    n = 0
    groups.each do |g|
      next unless highs.include?(g) || names.include?(g.name)
      n += seam_edges(g.entities, g.transformation)
    end
    n
  end

  def self.seam_edges(ents, tr)
    n = 0
    ents.each do |en|
      case en
      when Sketchup::Edge
        a = tr * en.start.position
        b = tr * en.end.position
        if (a.z.to_mm - 1549).abs < 0.6 && (b.z.to_mm - 1549).abs < 0.6
          en.hidden = true
          n += 1
        end
      when Sketchup::Group
        n += seam_edges(en.entities, tr * en.transformation)
      end
    end
    n
  end

  def self.retag(m)
    t_door = m.layers.add('立面隐藏·书房门扇')
    m.entities.grep(Sketchup::Group).each { |g| g.layer = t_door if g.name == '书房门' }
    t_desk = m.layers.add('立面隐藏·书桌设备')
    keys = %w[显示器 屏幕 VESA 主机 UPS T630 机架 交换机 配线架 路由器 ONT PDU 桌下 线槽]
    n = 0
    inst = m.entities.find { |en| (en.is_a?(Sketchup::ComponentInstance) || en.is_a?(Sketchup::Group)) && en.name == 'det-desk' }
    d = m.definitions['det-desk'] || (inst.is_a?(Sketchup::Group) ? inst : inst&.definition)
    if d
      d.entities.grep(Sketchup::Group).each do |g|
        next unless keys.any? { |k| g.name.start_with?(k) }
        g.layer = t_desk
        n += 1
      end
    end
    log("retag 书桌设备 #{n} 个")
    # 12-14 下午衣柜改上实下茶玻：E7 把门拿掉看柜内（门画虚线），剖切面留在门前 2990，房门和冷气照旧看得到
    t_wr = m.layers.add('立面隐藏·衣柜门')
    inst = m.entities.find { |en| (en.is_a?(Sketchup::ComponentInstance) || en.is_a?(Sketchup::Group)) && en.name == 'det-wardrobe' }
    d = m.definitions['det-wardrobe'] || (inst.is_a?(Sketchup::Group) ? inst : inst&.definition)
    k = 0
    if d
      d.entities.grep(Sketchup::Group).each do |g|
        next unless g.name.start_with?('衣柜 玻璃门', '衣柜 上门')
        g.layer = t_wr
        k += 1
      end
    end
    log("retag 衣柜门 #{k} 个")
    [t_door, t_desk, t_wr]
  end

  def self.add_dim(m, tag, a, b, off)
    d = m.entities.add_dimension_linear(a, b, off)
    d.layer = tag
    d.arrow_type = Sketchup::Dimension::ARROW_SLASH
    if d.respond_to?(:has_aligned_text=)
      d.has_aligned_text = true
      d.aligned_text_position = Sketchup::DimensionLinear::ALIGNED_TEXT_ABOVE
    end
    d
  end

  def self.hchain(m, e, tag, z, us, dir = nil)
    dir ||= (z < 1500 ? 1 : -1)
    us = us.sort
    us = us.reverse if e[:s] < 0
    us.each_cons(2) do |u1, u2|
      next if (u1 - u2).abs < 1
      add_dim(m, tag, mpt(e, u1, z + dir * STUB), mpt(e, u2, z + dir * STUB), Geom::Vector3d.new(0, 0, -dir * STUB.mm))
    end
  end

  def self.vchain(m, e, tag, u, zs, dir = nil)
    dir ||= (u < e[:mid] ? 1 : -1)
    zs.sort.each_cons(2) do |z1, z2|
      next if (z2 - z1).abs < 1
      add_dim(m, tag, mpt(e, u + dir * STUB, z1), mpt(e, u + dir * STUB, z2), uvec(e, -dir * STUB))
    end
  end

  def self.dashed(g, e, pts, dash = 45.0, gap = 30.0)
    pts.each_cons(2) do |(u1, z1), (u2, z2)|
      a = mpt(e, u1, z1)
      b = mpt(e, u2, z2)
      len = a.distance(b).to_mm
      next if len < 1
      v = b - a
      v.normalize!
      t = 0.0
      while t < len - 0.5
        t2 = [t + dash, len].min
        g.entities.add_line(a.offset(v, t.mm), a.offset(v, t2.mm))
        t += dash + gap
      end
    end
  end

  def self.annotate(m, e, tag)
    (e[:v] || []).each { |u, zs, dir| vchain(m, e, tag, u, zs, dir) }
    ((e[:h] || []) + (e[:top] || [])).each { |z, us, dir| hchain(m, e, tag, z, us, dir) }
    g = m.entities.add_group
    g.layer = tag
    g.name = "#{e[:id]} 标注线"
    (e[:sockets] || []).each do |u, z, w, h|
      p = [[u - w / 2.0, z - h / 2.0], [u + w / 2.0, z - h / 2.0], [u + w / 2.0, z + h / 2.0], [u - w / 2.0, z + h / 2.0]].map { |a, b| mpt(e, a, b) }
      4.times { |i| g.entities.add_line(p[i], p[(i + 1) % 4]) }
      g.entities.add_line(p[0], p[2])
      g.entities.add_line(p[1], p[3])
    end
    (e[:zones] || []).each { |u0, z0, u1, z1| dashed(g, e, [[u0, z0], [u1, z0], [u1, z1], [u0, z1], [u0, z0]]) }
    (e[:dashes] || []).each { |pts| dashed(g, e, pts) }
    (e[:masks] || []).each do |u0, z0, u1, z1, w|
      w ||= e[:sec] + e[:look] * 6
      mg = m.entities.add_group
      mg.layer = tag
      mg.name = "#{e[:id]} 遮挡"
      f = mg.entities.add_face([[u0, z0], [u1, z0], [u1, z1], [u0, z1]].map { |a, b| mpt(e, a, b, w) })
      f.edges.each { |ed| ed.hidden = true }
    end
  end

  def self.camera_for(e)
    u0, u1, z0, z1 = e[:clip]
    tgt = mpt(e, (u0 + u1) / 2.0, (z0 + z1) / 2.0, e[:sec])
    dir = e[:axis] == :x ? Geom::Vector3d.new(e[:look], 0, 0) : Geom::Vector3d.new(0, e[:look], 0)
    eye = tgt.offset(dir.reverse, 20_000.mm)
    c = Sketchup::Camera.new(eye, tgt, Geom::Vector3d.new(0, 0, 1))
    c.perspective = false
    c.height = (z1 - z0).mm
    c.aspect_ratio = (u1 - u0).to_f / (z1 - z0)
    c
  end

  def self.build_model(m)
    style(m)
    m.pages.to_a.each { |pg| m.pages.erase(pg) }
    log("hide_global #{hide_global(m)}  seams #{hide_seams(m)}")
    extra = retag(m)
    ents = m.entities
    specs = ELEVS.map { |x| x.dup }
    ann = {}
    specs.each do |e|
      e[:s] = e[:axis] == :x ? -e[:look] : e[:look]
      e[:ann] = e[:sec] + e[:look] * 3
      e[:mid] = (e[:clip][0] + e[:clip][1]) / 2.0
      ann[e[:id]] = m.layers.add("立面标注·#{e[:id]}")
      annotate(m, e, ann[e[:id]])
      nrm = e[:axis] == :x ? Geom::Vector3d.new(e[:look], 0, 0) : Geom::Vector3d.new(0, e[:look], 0)
      org = e[:axis] == :x ? pt(e[:sec], 0, 0) : pt(0, e[:sec], 0)
      e[:sp] = ents.add_section_plane([org, nrm])
      e[:sp].name = e[:id] if e[:sp].respond_to?(:name=)
    end
    plan_sp = ents.add_section_plane([pt(0, 0, PLAN[:z]), Geom::Vector3d.new(0, 0, -1)])
    plan_sp.name = 'P' if plan_sp.respond_to?(:name=)
    v = m.active_view
    specs.each do |e|
      ann.each { |id, t| t.visible = (id == e[:id]) }
      extra.each { |t| t.visible = !(e[:hide_tags] || []).include?(t.name) }
      ents.active_section_plane = e[:sp]
      v.camera = camera_for(e)
      e[:page] = "#{e[:id]} #{e[:name]}"
      m.pages.add(e[:page])
    end
    ann.each_value { |t| t.visible = false }
    extra.each { |t| t.visible = true }
    ents.active_section_plane = plan_sp
    x0, x1, y0, y1 = PLAN[:clip]
    c = Sketchup::Camera.new(pt((x0 + x1) / 2.0, (y0 + y1) / 2.0, 20_000), pt((x0 + x1) / 2.0, (y0 + y1) / 2.0, 0), Geom::Vector3d.new(0, 1, 0))
    c.perspective = false
    c.height = (y1 - y0).mm
    c.aspect_ratio = (x1 - x0).to_f / (y1 - y0)
    v.camera = c
    m.pages.add(PLAN[:page])
    m.save_copy(SKP)
    log("pages #{m.pages.map(&:name).inspect} -> #{SKP} #{File.size(SKP)}")
    specs
  end

  # ---------------- LayOut 端 ----------------
  BLACK = Sketchup::Color.new(0, 0, 0)
  WHITE = Sketchup::Color.new(255, 255, 255)
  GREY = Sketchup::Color.new(185, 185, 185)

  def self.add(en)
    @doc.add_entity(en, @lay, @page)
    en
  end

  def self.restyle(en)
    s = en.style
    yield s
    en.style = s
    en
  rescue => ex
    log("style #{en.class}: #{ex.message}")
    en
  end

  def self.line(p0, p1, w = 0.5)
    pa = add(Layout::Path.new(p0, p1))
    restyle(pa) { |s| s.stroke_width = w; s.stroke_color = BLACK }
  end

  def self.dline(p0, p1, w = 0.5, dash = 0.07, gap = 0.045)
    dx = p1.x - p0.x
    dy = p1.y - p0.y
    len = Math.hypot(dx, dy)
    t = 0.0
    while t < len - 0.005
      t2 = [t + dash, len].min
      line(Geom::Point2d.new(p0.x + dx * t / len, p0.y + dy * t / len), Geom::Point2d.new(p0.x + dx * t2 / len, p0.y + dy * t2 / len), w)
      t += dash + gap
    end
  end

  def self.rect(x, y, w, h, sw = 0.5, fill = nil)
    r = add(Layout::Rectangle.new(Geom::Bounds2d.new(x, y, w, h)))
    restyle(r) do |s|
      s.stroke_width = sw
      s.stroke_color = BLACK
      if fill
        s.solid_filled = true
        s.fill_color = fill
      else
        s.solid_filled = false
      end
    end
  end

  def self.circle(cx, cy, r, sw = 0.6, fill = WHITE)
    el = add(Layout::Ellipse.new(Geom::Bounds2d.new(cx - r, cy - r, 2 * r, 2 * r)))
    restyle(el) do |s|
      s.stroke_width = sw
      s.stroke_color = BLACK
      s.solid_filled = !fill.nil?
      s.fill_color = fill if fill
    end
  end

  ANCH = {
    tl: :ANCHOR_TYPE_TOP_LEFT, tc: :ANCHOR_TYPE_TOP_CENTER, tr: :ANCHOR_TYPE_TOP_RIGHT,
    cl: :ANCHOR_TYPE_CENTER_LEFT, cc: :ANCHOR_TYPE_CENTER_CENTER, cr: :ANCHOR_TYPE_CENTER_RIGHT,
    bl: :ANCHOR_TYPE_BOTTOM_LEFT, bc: :ANCHOR_TYPE_BOTTOM_CENTER
  }.freeze

  def self.text(str, x, y, size = 7.5, bold: false, anchor: :tl)
    t = add(Layout::FormattedText.new(str, Geom::Point2d.new(x, y), Layout::FormattedText.const_get(ANCH[anchor])))
    restyle(t) do |s|
      s.font_family = FONT
      s.font_size = size
      s.text_bold = bold
      s.text_color = BLACK
    end
  end

  # 中文、圈号、箭头按 1 个字宽，西文按 0.62 估；数字和英文单词不拆开；留 5% 余量
  def self.wrap(str, max_em)
    max_em *= 0.95
    lines = []
    cur = +''
    w = 0.0
    str.scan(/[A-Za-z0-9.\-–×\/~≈%°Ø+]+|\s|./).each do |tok|
      tw = tok.chars.sum { |c| (c.ord < 0x2000 || (0x2010..0x206F).cover?(c.ord)) ? 0.62 : 1.0 }
      if w + tw > max_em && !cur.strip.empty? && tok !~ /\A[，。、；：）」]\z/
        lines << cur.rstrip
        cur = +''
        w = 0.0
        next if tok =~ /\A\s\z/
      end
      cur << tok
      w += tw
    end
    lines << cur.rstrip unless cur.strip.empty?
    lines
  end

  def self.lh(size) size * 1.5 / 72.0 end

  # 一段文字（悬挂缩进），返回占用高度
  def self.para(prefix, body, x, y, width, size)
    em = size / 72.0
    lines = wrap(body, width / em - (prefix.empty? ? 0 : 1.2))
    return 0 if lines.empty?
    if prefix.empty?
      text(lines.join("\n"), x, y, size)
    else
      text(prefix, x, y, size)
      text(lines.join("\n"), x + em * 1.25, y, size)
    end
    lines.size * lh(size)
  end

  def self.para_h(prefix, body, width, size)
    em = size / 72.0
    wrap(body, width / em - (prefix.empty? ? 0 : 1.2)).size * lh(size)
  end

  def self.frame(page_title, scale_txt, no, total)
    rect(0.35, 0.35, PW - 0.7, PH - 0.7, 0.9)
    y = PH - 0.35 - 0.48
    line(Geom::Point2d.new(0.35, y), Geom::Point2d.new(PW - 0.35, y), 0.7)
    cells = [[0.35, 4.55, TITLE, 9, true], [4.55, 9.75, page_title, 10, true], [9.75, 11.75, scale_txt, 8, false],
             [11.75, 13.0, '单位 mm', 8, false], [13.0, 14.65, DATE, 8, false], [14.65, PW - 0.35, "第 #{no} / #{total} 页", 8, false]]
    cells.each_with_index do |(x0, x1, s, sz, b), i|
      line(Geom::Point2d.new(x0, y), Geom::Point2d.new(x0, PH - 0.35), 0.7) if i > 0
      text(s, x0 + 0.12, y + 0.24, sz, bold: b, anchor: :cl)
    end
  end

  def self.paper(e, u, z)
    k = 25.4 * e[:scale]
    u0, u1, _z0, z1 = e[:clip]
    x = e[:vx] + (e[:s] > 0 ? (u - u0) : (u1 - u)) / k
    Geom::Point2d.new(x, e[:vy] + (z1 - z) / k)
  end

  def self.callout(c, n, tgt = nil)
    r = 0.085
    if tgt
      dx = tgt.x - c.x
      dy = tgt.y - c.y
      d = Math.hypot(dx, dy)
      if d > r + 0.01
        line(Geom::Point2d.new(c.x + dx / d * r, c.y + dy / d * r), tgt, 0.45)
        circle(tgt.x, tgt.y, 0.018, 0.3, BLACK)
      end
    end
    circle(c.x, c.y, r, 0.6, WHITE)
    text(n.to_s, c.x, c.y, n > 9 ? 6 : 6.5, bold: true, anchor: :cc)
  end

  def self.viewport(scene_prefix, x, y, w, h, scale)
    vp = Layout::SketchUpModel.new(SKP, Geom::Bounds2d.new(x, y, w, h))
    i = vp.scenes.index { |n| n.to_s.start_with?(scene_prefix) }
    raise "场景 #{scene_prefix} 不在 #{vp.scenes.inspect}" unless i
    vp.current_scene = i
    vp.render_mode = Layout::SketchUpModel::VECTOR_RENDER
    vp.scale = 1.0 / scale
    begin
      vp.line_weight = 0.4
    rescue => ex
      log("line_weight #{ex.message}")
    end
    add(vp)
    vp.render if vp.render_needed?
    vp
  end

  def self.elev_page(e, no, total)
    frame("#{e[:id]} #{e[:name]}", "比例 1:#{e[:scale]}（A3）", no, total)
    line(Geom::Point2d.new(12.3, 0.35), Geom::Point2d.new(12.3, PH - 0.83), 0.7)
    k = 25.4 * e[:scale]
    u0, u1, z0, z1 = e[:clip]
    w = (u1 - u0) / k
    h = (z1 - z0) / k
    e[:vx] = 0.45 + (11.8 - w) / 2.0
    e[:vy] = 0.45 + (10.3 - h) / 2.0
    viewport("#{e[:id]} ", e[:vx], e[:vy], w, h, e[:scale])
    e[:callouts].each { |n, at, tg| callout(paper(e, *at), n, tg ? paper(e, *tg) : nil) }
    notes_column(e)
  end

  def self.notes_column(e)
    x = 12.45
    width = PW - 0.45 - x
    [7.5, 7.0, 6.5, 6.0].each do |size|
      need = 0.32 + para_h('', e[:view], width, size + 0.5) + 0.12 + lh(9) + 0.05
      e[:cnotes].each { |_, s| need += para_h('①', s, width, size) + 0.04 }
      need += 0.1 + lh(9) + 0.05
      e[:notes].each { |s| need += para_h('·', s, width, size) + 0.04 }
      next if need > 10.3 && size > 6.0
      y = 0.55
      text("#{e[:id]} #{e[:name]}", x, y, 13, bold: true)
      y += 0.32
      y += para('', e[:view], x, y, width, size + 0.5) + 0.12
      text('图注', x, y, 9, bold: true)
      y += lh(9) + 0.05
      e[:cnotes].each { |n, s| y += para(CIRC[n], s, x, y, width, size) + 0.04 }
      y += 0.1
      text('说明', x, y, 9, bold: true)
      y += lh(9) + 0.05
      e[:notes].each { |s| y += para('·', s, x, y, width, size) + 0.04 }
      log("#{e[:id]} 右栏字号 #{size}，估高 #{need.round(2)}")
      break
    end
  end

  def self.cover(specs, table_pages, total)
    frame('封面 · 目录 · 图例 · 总说明 · 平面索引', '平面索引 1:50（A3）', 1, total)
    text(TITLE, 0.75, 0.7, 22, bold: true)
    text("第一版 · #{DATE} · 单位 mm · 图中尺寸为模型值，收楼复尺后以现场为准", 0.75, 1.25, 10)
    y = 1.8
    text('目录', 0.75, y, 11, bold: true)
    y += 0.3
    rows = [['1', '封面（目录、图例、总说明、平面索引）'], [table_pages == 1 ? '2' : "2–#{1 + table_pages}", '点位表（强电、弱电、灯带）']]
    specs.each_with_index { |e, i| rows << [(2 + table_pages + i).to_s, "#{e[:id]} #{e[:name]}　1:#{e[:scale]}"] }
    rows.each do |pno, s|
      text("第 #{pno} 页", 0.8, y, 8.5)
      text(s, 1.75, y, 8.5)
      y += 0.21
    end
    y += 0.2
    text('图例', 0.75, y, 11, bold: true)
    y += 0.32
    rect(0.8, y, 0.45, 0.16, 0.5, GREY)
    text('剖到的墙、楼板、柜体', 1.45, y + 0.08, 8.5, anchor: :cl)
    y += 0.3
    dline(Geom::Point2d.new(0.8, y + 0.08), Geom::Point2d.new(1.25, y + 0.08), 0.6)
    text('被挡住的部件、走线、点位范围；门扇开启位置', 1.45, y + 0.08, 8.5, anchor: :cl)
    y += 0.3
    rect(0.93, y, 0.2, 0.16, 0.5)
    line(Geom::Point2d.new(0.93, y), Geom::Point2d.new(1.13, y + 0.16), 0.5)
    line(Geom::Point2d.new(0.93, y + 0.16), Geom::Point2d.new(1.13, y), 0.5)
    text('13A 插座面板（单位 86×86、双位 146×86，按实际大小画）', 1.45, y + 0.08, 8.5, anchor: :cl)
    y += 0.32
    callout(Geom::Point2d.new(1.03, y + 0.08), 3)
    text('图注编号，说明见每页右栏；点位表「图上」一列写成 E1-③', 1.45, y + 0.08, 8.5, anchor: :cl)
    y += 0.32
    text('尺寸线两端斜杠，数字单位 mm；高度从完成地面（模型 z=0）起算', 1.45, y + 0.08, 8.5, anchor: :cl)
    line(Geom::Point2d.new(0.8, y + 0.12), Geom::Point2d.new(1.25, y + 0.12), 0.5)
    [0.8, 1.25].each { |xx| line(Geom::Point2d.new(xx - 0.04, y + 0.16), Geom::Point2d.new(xx + 0.04, y + 0.08), 0.6) }
    y += 0.42
    text('总说明', 0.75, y, 11, bold: true)
    y += 0.32
    NOTES.each_with_index { |s, i| y += para("#{i + 1}.", s, 0.8, y, 8.2, 8) + 0.06 }
    # 平面索引
    x0, x1, y0, y1 = PLAN[:clip]
    k = 25.4 * PLAN[:scale]
    w = (x1 - x0) / k
    h = (y1 - y0) / k
    vx = PW - 0.55 - w
    vy = 0.75
    viewport('P ', vx, vy, w, h, PLAN[:scale])
    pp = ->(x, yy) { Geom::Point2d.new(vx + (x - x0) / k, vy + (y1 - yy) / k) }
    ARROWS.each do |id, tail, head, side|
      a = pp.call(*tail)
      b = pp.call(*head)
      line(a, b, 1.2)
      dx = b.x - a.x
      dy = b.y - a.y
      d = Math.hypot(dx, dy)
      ux = dx / d
      uy = dy / d
      s = 0.1
      p1 = Geom::Point2d.new(b.x - ux * s - uy * s * 0.45, b.y - uy * s + ux * s * 0.45)
      p2 = Geom::Point2d.new(b.x - ux * s + uy * s * 0.45, b.y - uy * s - ux * s * 0.45)
      begin
        tri = Layout::Path.new(b, p1)
        tri.append_point(p2)
        tri.close
        add(tri)
        restyle(tri) { |st| st.solid_filled = true; st.fill_color = BLACK; st.stroke_width = 0.5 }
      rescue => ex
        log("arrow #{ex.message}")
        line(b, p1, 1.0)
        line(b, p2, 1.0)
      end
      case side
      when :r then text(id, a.x + 0.06, a.y, 10, bold: true, anchor: :cl)
      when :l then text(id, a.x - 0.06, a.y, 10, bold: true, anchor: :cr)
      else text(id, a.x, a.y + 0.04, 10, bold: true, anchor: :tc)
      end
    end
    text('平面索引 1:50（剖切高度 1.2 m）：箭头＝站的位置和看的方向，对应各页立面', vx, vy + h + 0.12, 8.5)
  end

  TCOLS = [['编号', 0.45], ['图上', 1.35], ['位置', 2.3], ['内容', 4.6], ['定位 / 高度', 4.2], ['状态', 2.2]].freeze
  TSIZE = 7.5

  def self.table_layout
    pages = [[]]
    y = 1.35
    POINTS.each do |r|
      h = if r[0] == :sec
            0.27
          else
            em = TSIZE / 72.0
            r.each_with_index.map { |s, i| wrap(s, (TCOLS[i][1] - 0.12) / em).size }.max * lh(TSIZE) + 0.08
          end
      if y + h > 10.7
        pages << []
        y = 1.35
      end
      pages.last << [r, y, h]
      y += h
    end
    pages
  end

  def self.table_page(rows, no, total, part, parts)
    frame(parts > 1 ? "点位表（#{part}/#{parts}）" : '点位表', '—', no, total)
    text(parts > 1 && part > 1 ? '点位表（续）' : '点位表（强电、弱电、灯带）', 0.7, 0.6, 15, bold: true)
    text('位置写「待定」的还没定，水电进场前对图确认；「区间已定」＝只定了范围；尺寸为模型值。', 5.2, 0.72, 8.5, anchor: :cl)
    x0 = 0.7
    xs = [x0]
    TCOLS.each { |_, w| xs << xs.last + w }
    y = 1.05
    TCOLS.each_with_index { |(s, _), i| text(s, xs[i] + 0.06, y + 0.15, 8, bold: true, anchor: :cl) }
    line(Geom::Point2d.new(x0, y), Geom::Point2d.new(xs.last, y), 0.8)
    line(Geom::Point2d.new(x0, 1.35), Geom::Point2d.new(xs.last, 1.35), 0.8)
    em = TSIZE / 72.0
    bottom = 1.35
    rows.each do |r, ry, h|
      if r[0] == :sec
        text(r[1], x0 + 0.06, ry + h / 2, 8.5, bold: true, anchor: :cl)
      else
        r.each_with_index { |s, i| text(wrap(s, (TCOLS[i][1] - 0.12) / em).join("\n"), xs[i] + 0.06, ry + 0.05, TSIZE) }
      end
      line(Geom::Point2d.new(x0, ry + h), Geom::Point2d.new(xs.last, ry + h), r[0] == :sec ? 0.6 : 0.3)
      bottom = ry + h
    end
    xs.each_with_index { |xx, i| line(Geom::Point2d.new(xx, 1.05), Geom::Point2d.new(xx, bottom), (i.zero? || i == xs.size - 1) ? 0.8 : 0.3) }
  end

  def self.build_layout(specs)
    Dir.mkdir(OUT) unless File.directory?(OUT)
    @doc = Layout::Document.new
    pi = @doc.page_info
    pi.width = PW
    pi.height = PH
    @lay = @doc.layers.first
    tpages = table_layout
    total = 1 + tpages.size + specs.size
    @page = @doc.pages.first
    @page.name = '封面'
    cover(specs, tpages.size, total)
    log('cover ok')
    tpages.each_with_index do |rows, i|
      @page = @doc.pages.add("点位表 #{i + 1}")
      table_page(rows, 2 + i, total, i + 1, tpages.size)
    end
    log("table ok (#{tpages.size} 页)")
    specs.each_with_index do |e, i|
      @page = @doc.pages.add(e[:page])
      begin
        elev_page(e, 2 + tpages.size + i, total)
        log("#{e[:id]} ok")
      rescue => ex
        log("#{e[:id]} ERR #{ex.class}: #{ex.message}\n#{ex.backtrace.first(5).join("\n")}")
      end
    end
    base = File.join(OUT, "立面交底图-V8-#{DATE}")
    @doc.save("#{base}.layout")
    r = @doc.export("#{base}.pdf")
    log("pdf #{r.inspect} #{File.exist?("#{base}.pdf") ? File.size("#{base}.pdf") : 'none'}")
    begin
      r2 = @doc.export("#{base}.dwg")
      log("dwg #{r2.inspect} #{Dir.glob("#{base}*.dwg").map { |f| [File.basename(f), File.size(f)] }.inspect}")
    rescue => ex
      log("dwg 不支持：#{ex.class}: #{ex.message}")
    end
  end

  def self.go(m)
    log("start #{m.path}")
    specs = build_model(m)
    build_layout(specs)
    log('done')
  end
end

File.write(HK69CElev::LOG, '')
UI.start_timer(3, false) { HK69CElev.run }
