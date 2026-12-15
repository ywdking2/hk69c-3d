# 海瑅灣 I 两房 —— 导出「渲染专用」模型（给 D5 用）
# 用法：先把 hk69c-furnished.skp 拷成 render/work.skp，再以 -RubyStartup <本文件> 打开 render/work.skp。
# 做的事：只留毛坯 + V8「电脑进书房」方案的家具；删掉线缆、标注、尺寸、参考线、剖切面、另一套方案；
#         全部标签设为可见；场景换成人眼高度的室内镜头；
#         存两份：render/hk69c-render-open.skp（无天花，出鸟瞰用）和 render/hk69c-render.skp（带天花，出室内图用）。
require 'json'
module HK69CRender
  DIR = File.dirname(File.expand_path(__FILE__))
  OUT = File.join(DIR, 'render')
  LOG = File.join(OUT, 'render.log')
  def self.log(s) File.open(LOG, 'a') { |f| f.puts("#{Time.now.strftime('%H:%M:%S')} #{s}") } end
  def self.pt(x, y, z) Geom::Point3d.new(x.mm, y.mm, z.mm) end
  SHELL_TAGS = %w[结构墙 间隔墙-薄墙 玻璃门窗 门扇 楼板 露台 冷气机平台].freeze
  DROP = ['新·预留线'].freeze
  # 这些方块在 D5 里换成素材库的真实家具，导出时去掉
  # 衣柜、主人房门、电脑桌全套另由 build_detail.rb 做成细节模型单独导入（det-*.skp），这里去掉原来的方块
  # 2026-12-10：书桌改定做（det-desk）；桌上方吊柜、门顶柜和柜底灯带改由 det-brcab / det-cabdoor 做；露台桌椅用 D5 素材（12-13 晚门顶柜取消）
  # 12-13 晚电视上方吊柜按 1610 宽放回：它和两条灯带由 det-tvupper 代替；格栅顶灯带取消（列表里那项留着无害）
  # 12-14 电视墙换成假墙 + 电视龛（用户定 83 吋）：整面假墙由 det-tvwall、上方木龛 + 顶柜由 det-tvupper、矮柜由 det-tvcab 代替，连同各自的灯带；
  #   原来的吊柜、格栅那几项名字留着无害
  DROP_OBJ = %w[电动沙发 餐椅 办公椅 圆餐桌 圆桌吊灯 床垫 床头软包 床头柜 灯带：床头柜底 六屏
                升降桌 书桌 主机 UPS T630 机架层 门后壁龛开放式立杆衣柜 灯带：衣柜发光层板 门后衣柜 灯带：衣柜内侧竖向 主人房门
                桌上方吊柜 门顶柜 灯带：书房吊柜底 户外桌椅 灯带：电视墙格栅顶 电视上方吊柜 灯带：电视上方吊柜 悬空电视矮柜 灯带：电视矮柜
                电视墙 电视上方木龛 灯带：电视龛 灯带：电视上方木龛
                电竞洞洞板墙 灯带：电竞墙板背 桌上书架 浴室\ 坐厕（ 浴室\ 镜柜（ 浴室\ 花洒套装（
                回家角\ 拖鞋搁板 回家角\ 随手台 回家角\ 洞洞板 入户洞洞板 HomePod\ 第二代].freeze   # 回家角三件（12-15 凌晨改版）、门后洞洞板（12-15 上午挪过去）家具 json 里是网页近似，渲染用 det-entry
  # 只去掉组里的某种材质的部件（洗衣机、干衣机的白方块换成 D5 素材，格子本身留着）
  # 2026-12-10：电视墙的底板 + 格栅在家具 json 里是实心方块，会盖住 det-tvwall 的竖条缝，只留后面那层 40 饰面板；12-13 傍晚沙发上方吊柜撤了，det-sofaupper 不再导入；12-13 晚电视上方吊柜放回，由 det-tvupper 导入
  # 12-14 电视墙整件进了 DROP_OBJ（假墙由 det-tvwall 做），这里不再只去橡木件
  # 12-14 深夜：后环绕搁板上的 HomePod mini 圆柱（家具-白）去掉、搁板留着；四个 HomePod 由 det-homepod 的回转体网格代替（前一对整件在 DROP_OBJ）
  PART_DROP = { '洗衣机格' => '家具-白', '干衣机格' => '家具-白', '后环绕搁板' => '家具-白' }.freeze
  CAMS = [['01 客厅·入户看窗', [6450, 5150, 1400], [5300, 300, 1100], 65],
          ['02 客厅·窗边看入户', [5750, 260, 1400], [5900, 5000, 1100], 65],
          # 12-12 对调：沙发在入户墙、电视在 BR 共墙。12-13 加电视上方吊柜后改站在沙发后面、眼高 1.6 m 平视，从地面拍到天花
          #   （原来坐姿 [6450, 1250, 1150] 看 [4350, 1138, 1000] 的机位在墙上只拍到约 2.4 m，吊柜只露一条边）；傍晚吊柜取消（先挪到沙发上方、又撤了），晚上按 1610 宽放回电视上方，机位照旧
          ['03 客厅·沙发看电视墙', [6850, 1138, 1600], [4350, 1138, 1600], 68],
          ['04 主人房·门口看床头', [2300, 2600, 1450], [200, 1800, 600], 65],
          ['05 主人房·床尾看窗', [1850, 2750, 1400], [900, 0, 1100], 65],
          # 06：12-14 晚用户「06的图 改拍客厅吧 找个角度把三张画和门边拍进来」⇒ 原来的书房门口看窗停用（书房还有 09 12–15 五个机位），
          #   改站在电视矮柜窗端前（矮柜前沿 x 4700、窗帘盒内侧 y 220）斜看入户墙，相机放平：右边沙发上两张画、中间偏左卡座那张画 + 回家角、左边入户门
          ['06 客厅·窗角看入户墙', [4780, 350, 1750], [6900, 1834, 1750], 56],
          ['07 入户·雪柜前看边柜与圆桌', [5000, 4500, 1650], [6650, 3500, 550], 50],   # 12-12 加
          # 08：12-13 凌晨加（吊柜试加，下午定要做）；12-13 晚改卡座 + 方桌后，原来的眼位 5600,2700 是 1 号椅、吊灯就在跟前（灯罩挡住右边），
          #   挪到厨柜台面和椅背之间的过道上 5300,3000，看的点和视角不变；场景页名不改（D5 出图脚本按名字选机位）
          ['08 入户·鞋柜墙', [5300, 3000, 1600], [6150, 5325, 1850], 60],
          # 10–13：12-14 中午用户在渲染机那边说「加更多角度，比如卧室和书房各加两个」，渲染机在 V-Ray 场景里先建好，这里照它的参数同步
          #   （09 书房看洞洞板与挂画只在渲染机的 V-Ray 场景里，这里没有）
          ['10 主人房·窗角看衣柜', [1720, 260, 1550], [250, 3600, 1100], 68],
          ['11 主人房·床头柜特写', [1050, 2700, 1400], [0, 1450, 1050], 60],
          # 12-15 凌晨用户「图12 13 能否从多角度展现客厅」：12、13 改拍客厅（原来书房的「窗边看书桌」「椅后看三屏」，书房留 09、14、15）。
          #   12 站在电视矮柜前（前沿 x 4700）正对沙发墙：沙发、上方两张画、两端 HomePod mini、右手窗帘和窗，左手边卡座那张画露一角；
          #   13 站在走廊口（电视假墙端头外）斜看窗角：左边沙发和画、中间窗和露台、右下角电视矮柜窗端；和 01（入户看窗）、02/06（窗边看入户）方向错开。
          ['12 客厅·电视前看沙发墙', [4750, 1300, 1500], [6900, 1300, 1250], 68],
          ['13 客厅·走廊口斜看窗角', [4480, 2950, 1550], [6700, 200, 1050], 64],
          # 12-14 下午用户看 06、09：「书房里上面的柜子 看不清」——06、原 12、13 视线都在吊柜（2200–3000）下面，加两个抬头的机位
          ['14 书房电脑室·窗角看桌上吊柜', [3950, 230, 1550], [2300, 1400, 1900], 72],
          ['15 书房电脑室·正对书桌墙', [4100, 1150, 1720], [2125, 1150, 1720], 85],
          # 16：12-15 下午衣柜定稿（下门改浅灰实心门）后用户要「衣柜全部打开，展示深胡桃木内胆和感应灯带的效果」。
          #   三扇下门、三扇上门开 90°（det-wardrobe-open），门扇伸进房间 700：中间那扇（门 2，铰链在东、开后在 x 1419–1437）
          #   从斜角看会挡住一侧格子，所以相机放在 x 1430 正对它的门边（只看见 18 厚一条线），门 1、门 3 在画面两边露出门内侧；
          #   站在床靠窗那头 y 500、眼高 1500 平视（竖线不歪），离门面 2500，竖向 66° 从地面拍到天花。
          ['16 主人房·衣柜全开', [1430, 500, 1500], [1012, 3300, 1500], 66]].freeze

  # 轴对齐方块（毫米），渲染专用的补充构件用
  def self.box(ents, name, b, mat, tag)
    x0, y0, z0, x1, y1, z1 = b
    g = ents.add_group
    g.name = name
    f = g.entities.add_face(pt(x0, y0, z0), pt(x1, y0, z0), pt(x1, y1, z0), pt(x0, y1, z0))
    f.reverse! if f.normal.z < 0
    f.pushpull((z1 - z0).mm)
    g.material = mat
    g.layer = tag
    g
  end

  # 竖直圆角矩形板（贴 x 向墙）：在 x0 平面上画圆角矩形（y、z 坐标），沿 +x 拉到 x1。渲染专用
  def self.xplate(ents, name, x0, x1, y0, y1, z0, z1, r, mat, tag, n = 8)
    pts = []
    [[y1 - r, z1 - r, 0], [y0 + r, z1 - r, 90], [y0 + r, z0 + r, 180], [y1 - r, z0 + r, 270]].each do |cy, cz, a0|
      (0..n).each do |k|
        a = (a0 + 90.0 * k / n) * Math::PI / 180
        pts << pt(x0, cy + r * Math.cos(a), cz + r * Math.sin(a))
      end
    end
    g = ents.add_group
    g.name = name
    f = g.entities.add_face(pts)
    f.reverse! if f.normal.x < 0
    f.pushpull((x1 - x0).mm)
    g.material = mat
    g.layer = tag
    g
  end

  # 渲染专用补充：门窗铝框、露台扶手。楼书没给型材尺寸，按常见 50 宽 × 70 深示意。
  # [名称, x0, x1, 窗台, 窗顶, 竖梃 x 列表, 横梃 z 列表]
  GLAZING = [['主人房窗', 0, 2050, 380, 2500, [683, 1367], [890]],
             ['书房窗', 2125, 3525, 380, 2500, [2825], [890]],
             ['客厅固定玻璃', 4250, 5440, 0, 2400, [], []],
             ['客厅趟门', 5440, 6620, 0, 2400, [6030], []]].freeze
  def self.extras(model)
    ents = model.entities
    # 壳体里门扇画在开启位置（入户门 12-15 上午起限位 75°，原来 90°）；入户门开着时门洞直通室外（窗边看入户看得到海），渲染里关上：绕合页逆时针转回 75°
    ents.grep(Sketchup::Group).select { |g| g.name == '入户门' }.each do |g|
      g.transform!(Geom::Transformation.rotation(pt(6900, 5275, 0), Geom::Vector3d.new(0, 0, 1), 75.degrees))
      log('entry door closed')
    end
    al = model.materials['铝框'] || model.materials.add('铝框')
    al.color = Sketchup::Color.new(58, 60, 64)
    wtag = model.layers['玻璃门窗'] || model.layers.add('玻璃门窗')
    btag = model.layers['露台'] || model.layers.add('露台')
    n = 0
    GLAZING.each do |nm, x0, x1, sill, head, muls, trans|
      parts = [[x0, sill, x1, sill + 50], [x0, head - 50, x1, head], [x0, sill + 50, x0 + 50, head - 50], [x1 - 50, sill + 50, x1, head - 50]]
      parts += muls.map { |x| [x - 25, sill + 50, x + 25, head - 50] }
      parts += trans.map { |z| [x0 + 50, z - 25, x1 - 50, z + 25] }
      parts.each { |xa, za, xb, zb| box(ents, "#{nm} 铝框", [xa, -235, za, xb, -165, zb], al, wtag); n += 1 }
    end
    box(ents, '露台扶手', [4250, -1660, 1100, 6375, -1600, 1150], al, btag)
    box(ents, '露台左挡板扶手', [4230, -1640, 1100, 4290, -300, 1150], al, btag)
    log("extras: #{n} frame members + 2 rails")
    kitchen_extras(model)
  end

  # 楼书「裝置、裝修物料及設備」（PDF 第 249、254 页）写明、毛坯模型里没有的饰面：
  # 开放式厨房外露墙面配镜（防溅板），厨柜亮光漆门板；客厅连开放式厨房、露台趟门一边，以及厨柜脚下，地板圆边是复合石。
  # 门板分缝、尺寸是示意（楼书不给），收楼以实物为准。
  def self.kitchen_extras(model)
    ents = model.entities
    mk = lambda do |nm, rgb|
      m = model.materials[nm] || model.materials.add(nm)
      m.color = Sketchup::Color.new(*rgb)
      m
    end
    tag = model.layers['厨卫·发展商（示意）'] || model.layers.add('厨卫·发展商（示意）')
    mirror = mk.call('厨房镜面', [200, 205, 210])
    door = mk.call('厨柜门-亮光', [238, 236, 232])
    stone = mk.call('复合石', [214, 208, 198])
    # 2026-12-10 晚补家电：浴室墙段柜子接长到过道口（蒸焗炉 + 洗衣机 + 上方干衣机格），复合石地边跟着到过道口
    # 镜面防溅板：台面 940 到吊柜底 2150；顶墙一段（转角到雪柜）、浴室墙一段（干衣机格立板到顶墙）
    # 2026-12-11 按示範單位实拍：吊柜底 1570（原推定 2150），防溅只到 1570；浴室墙这段吊柜一直做到蒸焗炉格（y 3642），洗衣机格上方切掉给干衣机
    box(ents, '厨房镜面防溅板 顶墙', [3625, 5317, 940, 4720, 5325, 1570], mirror, tag)
    box(ents, '厨房镜面防溅板 浴室墙', [3625, 3642, 940, 3633, 5317, 1570], mirror, tag)
    # 门板：18 厚，分缝 3
    [[4279, 4657, 100, 4717, 4675, 880], [4276, 4245, 100, 4294, 4672, 880],
     [3978, 4957, 1573, 4346, 4975, 2467], [4349, 4957, 1573, 4717, 4975, 2467],
     [3975, 3645, 1573, 3993, 4087, 2467], [3975, 4090, 1573, 3993, 4529, 2467], [3975, 4532, 1573, 3993, 4972, 2467],
     [4276, 3645, 100, 4294, 4239, 420],     # 蒸焗炉下抽屉
     [4723, 4647, 1883, 5317, 4665, 2467],   # 雪柜上方高柜（顶 2470，上面封板）
     [4276, 3021, 1853, 4294, 3621, 2897]].each_with_index do |b, i|   # 干衣机格上方吊柜
      box(ents, "厨柜门板 #{i + 1}", b, door, tag)
    end
    # 复合石地边（150 宽、3 高，压在木地板上）
    [[4276, 3000, 0, 4426, 4675, 3], [4426, 4525, 0, 4720, 4675, 3], [4720, 4515, 0, 5320, 4665, 3],
     [4250, -165, 0, 6620, -15, 3]].each_with_index do |b, i|
      box(ents, "复合石地边 #{i + 1}", b, stone, tag)
    end
    # 浴室镜柜门（2026-12-11 起镜柜整件去掉，D5 换素材库「带灯镜子」，这块镜面门不再放）
    # 浴室墙地砖（楼书装修物料：墙外露位置铺瓷砖、地面瓷砖及复合石；颜色款式楼书没写，按浅暖灰示意），贴在毛坯内表面上 5 厚，墙砖到假天花 2450
    # 2026-12-11 对照示范单位实拍（未改动交楼标准）：墙是浅灰大板砖、地是灰白云石纹砖
    tile = mk.call('浴室墙砖', [206, 206, 203])
    floor_tile = mk.call('浴室地砖', [224, 223, 220])
    [[2075, 3075, 0, 2080, 4625, 2450], [2075, 4625, 0, 2080, 5225, 900], [2075, 4625, 2400, 2080, 5225, 2450],   # 窗墙（窗 900–2400）
     [2075, 5220, 0, 3525, 5225, 2450],                                                                            # 顶墙（淋浴间里）
     [3520, 3075, 0, 3525, 5225, 2450],                                                                            # 浴室 / 厨房隔墙
     [2075, 3075, 0, 2725, 3080, 2450], [2725, 3075, 2100, 3525, 3080, 2450],                                     # 门那面（门洞 2725–3525，高 2100）
     [2080, 3080, 0, 3520, 5220, 3]].each_with_index do |b, i|                                                   # 地砖
      box(ents, "浴室瓷砖 #{i + 1}", b, i == 7 ? floor_tile : tile, tag)
    end
    # 2026-12-11 傍晚：示范单位是圆角背光镜（D5 素材库的圆角镜都是付费 PRO，自己画）。镜面 600×750、圆角 100，
    # 离墙砖 20；后面藏一块小一圈的发光板，光打在墙砖上成一圈光晕。洗手盆柜悬空（柜底离地 150），柜底前沿加一条灯带照地
    bled = mk.call('浴室灯带', [255, 226, 180])   # 单独一个材质槽：D5 里调得比厨房吊柜灯带亮，互不影响
    xplate(ents, '浴室背光镜 发光板', 2082, 2098, 3144, 3684, 1130, 1820, 80, bled, tag)
    xplate(ents, '浴室背光镜 镜面', 2100, 2106, 3114, 3714, 1100, 1850, 100, mk.call('浴室镜面', [205, 210, 214]), tag)
    box(ents, '灯带：浴室盆柜底', [2615, 3095, 144, 2635, 3733, 150], bled, tag)
    log("kitchen extras: mirror 2+1, doors 9, stone 4, appliances v2, bath v1 tiles 8, backlit mirror + vanity LED")
    match_show_flat(model, ents, mk, tag)
  end

  # 2026-12-11 用户看了「示范单位实拍 vs 渲染」对照后要求改材质（「改材质」）。示范单位是未改动的交楼标准：
  # 厨房地柜暖灰哑光、吊柜浅灰亮光且柜底有灯带、防溅是玻璃罩灰米色小砖；浴室盆柜浅褐木纹胶板 + 米色复合石台面。
  # 按部件高度分：顶不高过台面（940）的算地柜，其余（吊柜、通顶高柜、立板）算吊柜色。
  KIT_GROUPS = %w[厨柜 雪柜 洗衣机格 干衣机格].freeze
  def self.match_show_flat(model, ents, mk, tag)
    low = mk.call('厨柜-地柜哑光', [158, 150, 140])
    up = mk.call('厨柜-吊柜亮光', [214, 214, 212])
    n = Hash.new(0)
    pick = ->(bb) { bb.max.z.to_mm <= 941 ? low : up }
    ents.grep(Sketchup::Group).each do |g|
      nm = g.name.to_s
      if nm.start_with?('厨柜门板')
        g.material = pick.call(g.bounds); n[g.material.name] += 1
      elsif KIT_GROUPS.any? { |k| nm.start_with?(k) }
        g.entities.grep(Sketchup::Group).each do |c|
          next unless c.material && c.material.name == '家具-柜体'
          c.material = pick.call(c.bounds); n[c.material.name] += 1
        end
      elsif nm.start_with?('入口鞋柜')
        # 12-15 示范单位视频：大门旁通顶高柜和大门同色 ⇒ 柜身跟门扇一样用「门扇-浅灰米」（拉手槽保留深色）
        dmc = mk.call('门扇-浅灰米', [199, 192, 181])
        g.entities.grep(Sketchup::Group).each do |c|
          next unless c.material && c.material.name == '家具-柜体'
          c.material = dmc; n['入口鞋柜'] += 1
        end
      elsif nm.start_with?('浴室 洗手盆柜')
        body = mk.call('浴室柜-木纹胶板', [150, 133, 116])
        top = mk.call('浴室台面-复合石', [216, 206, 190])
        g.entities.grep(Sketchup::Group).each do |c|
          next unless c.material
          c.material = { '家具-橡木' => body, '家具-柜体深' => top }[c.material.name] || c.material
          n[c.material.name] += 1
        end
      elsif nm.start_with?('厨房镜面防溅板')
        g.material = mk.call('厨房防溅-玻璃砖', [192, 186, 176]); n['防溅'] += 1
      end
    end
    # 吊柜底灯带（6 厚、20 宽，贴吊柜底、靠柜门后 40）：顶墙一段、浴室墙一段
    led = model.materials['家具-灯带'] || mk.call('家具-灯带', [255, 236, 200])
    box(ents, '灯带：厨房吊柜底 顶墙', [3650, 4995, 1564, 4700, 5015, 1570], led, tag)
    box(ents, '灯带：厨房吊柜底 浴室墙', [3935, 3660, 1564, 3955, 4970, 1570], led, tag)
    # 室内门、入户门：示范单位是浅灰米色木纹饰面（平光），渲染原来是胡桃木偏红棕。换一个新材质名，D5 里就是新槽，不再沿用「门扇」的胡桃木
    dm = mk.call('门扇-浅灰米', [199, 192, 181])
    ents.grep(Sketchup::Group).select { |g| g.layer && g.layer.name == '门扇' && g.material && g.material.name == '门扇' }.each { |g| g.material = dm; n['门扇'] += 1 }
    log("match show flat: #{n.inspect} + 2 under-cabinet LED")
  end

  def self.build(model)
    fur = JSON.parse(File.read(File.join(DIR, 'hk69c_furniture.json'), encoding: 'utf-8'))
    geo = JSON.parse(File.read(File.join(DIR, 'hk69c_shell.json'), encoding: 'utf-8'))
    keep = SHELL_TAGS + fur['variants']['PC']['tags'].reject { |t| t.start_with?('标注', '冲突') || DROP.include?(t) }
    keep += keep.map { |t| "#{t}·高处" }
    model.start_operation('渲染专用导出', true)
    ents = model.entities
    ents.active_section_plane = nil
    n0 = ents.size
    dropped = Hash.new(0)
    ents.to_a.each do |e|
      next unless e.valid?
      ln = e.layer ? e.layer.name : ''
      junk = e.is_a?(Sketchup::Text) || e.is_a?(Sketchup::Dimension) || e.is_a?(Sketchup::SectionPlane) ||
             e.is_a?(Sketchup::ConstructionLine) || e.is_a?(Sketchup::ConstructionPoint)
      swap = e.respond_to?(:name) && DROP_OBJ.any? { |n| e.name.to_s.start_with?(n) }
      if junk || swap || !keep.include?(ln)
        dropped[junk ? e.class.name.split('::').last : (swap ? "换素材:#{e.name}" : ln)] += 1
        e.erase!
      end
    end
    ents.grep(Sketchup::Group).each do |g|
      key = PART_DROP.keys.find { |k| g.name.to_s.start_with?(k) }
      next unless key
      g.entities.grep(Sketchup::Group).each do |c|
        next unless c.valid? && c.material && c.material.name == PART_DROP[key]
        dropped["部件:#{g.name}"] += 1
        c.erase!
      end
    end
    model.layers.each { |l| l.visible = true }
    pages = model.pages
    pages.to_a.each { |p| pages.erase(p) }
    view = model.active_view
    CAMS.each do |nm, eye, tgt, fov|
      c = Sketchup::Camera.new(pt(*eye), pt(*tgt), Geom::Vector3d.new(0, 0, 1))
      c.perspective = true
      c.fov = fov
      view.camera = c
      pages.add(nm)
    end
    extras(model)
    model.commit_operation
    model.layers.purge_unused
    model.definitions.purge_unused
    model.materials.purge_unused
    left = ents.grep(Sketchup::Group).group_by { |g| g.layer.name }.map { |k, v| [k, v.size] }.to_h
    log("pruned #{n0} -> #{ents.size}; dropped #{dropped.inspect}")
    log("kept #{left.inspect}")
    ok1 = model.save_copy(File.join(OUT, 'hk69c-render-open.skp'))
    # 天花：按室内楼板轮廓，在结构天花 3000（12-12 深夜起通顶家具画到 3000，天花跟着抬；之前是完成面 2900），做到 3050 盖住墙顶
    slab = geo['slabs'].find { |s| s['k'] == 'floor' }
    m = model.materials['天花'] || model.materials.add('天花')
    m.color = Sketchup::Color.new(245, 245, 243)
    tag = model.layers['天花'] || model.layers.add('天花')
    g = ents.add_group
    g.name = '天花（3000）'
    f = g.entities.add_face(slab['pts'].map { |p| pt(p[0], p[1], 3000) })
    f.reverse! if f.normal.z < 0
    f.pushpull(150.mm)
    g.material = m
    g.layer = tag
    # 浴室假天花（楼书装修物料：金属及石膏板假天花；高度楼书没写，按浴室窗顶 2400 推定 2450），浴室寶和抽气扇风口挂在它底面
    box(ents, '浴室假天花（高度推定 2450）', [2075, 3075, 2450, 3525, 5225, 2470], m, tag)
    # 上层露台 / 冷气机平台的底板（立面图量得上层露台底 ≈ 2455）：挡掉一部分天光，露台才有顶
    geo['slabs'].select { |sl| %w[balcony acp].include?(sl['k']) }.each do |sl|
      ug = ents.add_group
      ug.name = "上层#{sl['name']}底板"
      uf = ug.entities.add_face(sl['pts'].map { |p| pt(p[0], p[1], 2455) })
      uf.reverse! if uf.normal.z < 0
      uf.pushpull(150.mm)
      ug.material = m
      ug.layer = tag
    end
    ok2 = model.save_copy(File.join(OUT, 'hk69c-render.skp'))
    bb = model.bounds
    st = { open: ok1, render: ok2, version: Sketchup.version, groups: ents.grep(Sketchup::Group).size,
           pages: pages.map(&:name), materials: model.materials.map(&:name),
           bounds_min_mm: [bb.min.x.to_mm.round, bb.min.y.to_mm.round, bb.min.z.to_mm.round],
           bounds_max_mm: [bb.max.x.to_mm.round, bb.max.y.to_mm.round, bb.max.z.to_mm.round] }
    File.write(File.join(OUT, 'render_status.json'), JSON.pretty_generate(st))
    log("saved open=#{ok1} render=#{ok2}")
    File.write(File.join(OUT, 'render_done'), Time.now.to_s)
  rescue => e
    log("ERROR #{e.class}: #{e.message}\n#{e.backtrace.first(8).join("\n")}")
  end

  def self.run(tries = 0)
    m = Sketchup.active_model
    if m.nil? || m.path.to_s.empty?
      log('waiting for the model window') if tries % 15 == 0
      UI.start_timer(2, false) { run(tries + 1) } if tries < 300
    else
      build(m)
    end
  end
end
FileUtils.mkdir_p(HK69CRender::OUT) rescue nil
File.write(HK69CRender::LOG, '')
UI.start_timer(3, false) { HK69CRender.run }
