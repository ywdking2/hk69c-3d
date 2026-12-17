# 海瑅灣 I 两房 —— 给 V-Ray 用的「全家具」渲染模型（2026-12-13 起，Windows 电脑上 V-Ray CPU 渲染）
# 用法：./su_run.sh build_vray.rb vray_done render/hk69c-render.skp（要在 build_render.rb、build_detail.rb 之后跑）
# 渲染模型 render/hk69c-render.skp（带天花、8 个机位）是给 D5 准备的：沙发、餐椅、吊灯、床垫等在 D5 里换素材库家具，
# 衣柜、书桌、书房柜、电视墙等由细节模型 det-*.skp 另外导入。V-Ray 没有这些素材，所以在这里拼成一个完整模型：
#   ① 导入细节模型（和房屋同一坐标，原点对原点放）；12-13 傍晚的 det-sofaupper（沙发上方吊柜）当晚撤了，不再导入；12-13 晚起含 det-tvupper（电视上方吊柜，1610 宽，走廊端让冷气；12-14 起 det-tvwall / det-tvupper / det-tvcab 换成艺术漆假墙 + 83 吋电视龛、开放橡木龛 + 闭门顶柜、细格栅矮柜 + 洞石台面）；不放 det-mbrdoor-open
#      （主人房门用关着的版本，和 D5 一致）；
#   ② D5 用素材代替的家具按 hk69c_furniture.json 补回方块，材质名和总模型一样是「家具-xx」，
#      V-Ray 里调一次材质（灯带开自发光等）就全部生效；
#   ③ 另存 render/hk69c-vray.skp（打开的 hk69c-render.skp 不改）；每个机位导一张 SketchUp 预览
#      render/vray-check-NN.png，核对细节件对没对齐（不进仓）。
require 'json'
require 'fileutils'
module HK69CVray
  DIR = File.dirname(File.expand_path(__FILE__))
  OUT = File.join(DIR, 'render')
  LOG = File.join(OUT, 'vray.log')
  # 12-15 下午加 det-wardrobe-open（衣柜六扇门开 90°）：放在标记「衣柜全开」上，只在 16 号页显示；
  #   关门的 det-wardrobe 放在标记「衣柜关门」上，16 号页隐藏、其余页显示（场景页记住各标记的显隐）。
  WR_OPEN_PAGE = '16 主人房·衣柜全开'
  DETS = %w[det-wardrobe det-wardrobe-open det-mbrdoor-shut det-desk det-brcab det-cabdoor det-tvwall det-tvcab det-tvupper det-gamewall det-entry det-homepod].freeze   # det-entry 12-14 晚加：钥匙龛圆角外壳；det-homepod 12-14 深夜加：四个 HomePod 回转体
  # 渲染模型里去掉、又没有细节模型代替的（D5 素材件）：整件补回
  ADD = ['电动沙发', '餐椅', '办公椅', '床垫', '床头柜', '床头软包', '灯带：床头柜底',
         '浴室 镜柜（', '浴室 坐厕（', '浴室 花洒套装（', '户外桌椅'].freeze
  # 只补某种材质的部件：洗衣机、干衣机那块白方块（格子本身渲染模型里有）
  ADD_PART = { '洗衣机格' => '白', '干衣机格' => '白' }.freeze
  # 和 build_shell.rb 的 FUR_MATS 一致（渲染模型清掉了没用到的材质，补回的件要用时按这里重建）
  FUR_MATS = { '布艺' => [122, 106, 93], '布艺深' => [106, 92, 81], '橡木' => [120, 103, 83], '木纹胶板' => [185, 141, 92], '床屏面料' => [93, 67, 56], '柜体' => [216, 204, 182],
               '柜体深' => [196, 181, 155], '黑' => [30, 30, 34], '深灰' => [60, 64, 72], '钢' => [154, 161, 168],
               '白' => [240, 240, 238], '服务器' => [59, 69, 80], '设备' => [64, 81, 95], '床垫' => [240, 233, 220],
               '幕面' => [235, 235, 240], '帘' => [138, 127, 112], '玻璃' => [120, 180, 230, 0.35],
               '冲突' => [230, 40, 40, 0.55], '灯带' => [255, 206, 120],
               '古铜' => [122, 104, 84], '深木' => [92, 64, 46], '石纹' => [232, 229, 222], '吊柜浅灰' => [214, 214, 212],
               '艺术漆' => [214, 214, 212], '洞石' => [221, 208, 188],
               '浅橡木' => [205, 172, 130], '卡座面料' => [143, 128, 114], '画芯' => [205, 205, 205],
               '茶玻' => [96, 88, 80, 0.55] }.freeze   # 12-14 下午：主人房衣柜玻璃门（浅灰茶玻）
  def self.log(s) File.open(LOG, 'a') { |f| f.puts("#{Time.now.strftime('%H:%M:%S')} #{s}") } end
  def self.pt(x, y, z) Geom::Point3d.new(x.mm, y.mm, z.mm) end

  def self.mat(model, n)
    nm = n == '玻璃' ? '玻璃' : "家具-#{n}"
    m = model.materials[nm]
    return m if m
    c = FUR_MATS[n] || [200, 200, 200]
    m = model.materials.add(nm)
    m.color = Sketchup::Color.new(*c[0, 3])
    m.alpha = c[3] if c[3]
    m
  end

  def self.extrude(ents, poly, z0, z1, m)
    g = ents.add_group
    f = g.entities.add_face(poly.map { |p| pt(p[0], p[1], z0) })
    f.reverse! if f.normal.z < 0
    f.pushpull((z1 - z0).mm)
    g.material = m
    g
  end

  def self.build(model)
    model.start_operation('V-Ray 全家具', true)
    ents = model.entities
    # ① 细节模型
    DETS.each do |n|
      d = model.definitions.load(File.join(OUT, "#{n}.skp"))
      i = ents.add_instance(d, Geom::Transformation.new)
      i.name = n
      if n == 'det-wardrobe' || n == 'det-wardrobe-open'
        tn = n == 'det-wardrobe' ? '衣柜关门' : '衣柜全开'
        i.layer = model.layers[tn] || model.layers.add(tn)
      end
      b = i.bounds
      log("#{n}: min #{[b.min.x, b.min.y, b.min.z].map { |v| v.to_mm.round }} max #{[b.max.x, b.max.y, b.max.z].map { |v| v.to_mm.round }}")
    end
    # ② 补回 D5 素材件的方块
    fur = JSON.parse(File.read(File.join(DIR, 'hk69c_furniture.json'), encoding: 'utf-8'))
    pc = fur['variants']['PC']['tags']
    added = []
    fur['objects'].each do |o|
      next unless pc.include?(o['tag'])
      whole = ADD.any? { |w| o['name'].start_with?(w) }
      pm = ADD_PART.find { |k, _| o['name'].include?(k) }
      next unless whole || pm
      g = ents.add_group
      g.name = "#{o['name']}（V-Ray 补回）"
      o['parts'].each do |p|
        next if !whole && p['mat'] != pm[1]
        b = p['box']
        next if b[5] <= b[2]
        r = p['poly'] || [[b[0], b[1]], [b[3], b[1]], [b[3], b[4]], [b[0], b[4]]]
        extrude(g.entities, r, b[2], b[5], mat(model, p['mat']))
      end
      added << o['name'][0, 24]
    end
    log("补回 #{added.size} 件：#{added.join(' / ')}")
    # 每个场景页记住两个衣柜标记的显隐（只更新「可见标记」这一项，机位不动）
    lc, lo = model.layers['衣柜关门'], model.layers['衣柜全开']
    model.pages.each do |pg|
      op = pg.name == WR_OPEN_PAGE
      lc.visible = !op
      lo.visible = op
      pg.use_hidden_layers = true
      pg.update(32)
    end
    lc.visible = true
    lo.visible = false
    log("衣柜标记：#{model.pages.map { |pg| pg.name[0, 2] + (pg.name == WR_OPEN_PAGE ? '开' : '关') }.join(' ')}")
    model.commit_operation
    ok = model.save_copy(File.join(OUT, 'hk69c-vray.skp'))
    log("saved vray=#{ok}")
    # ③ 逐个机位导 SketchUp 预览，核对位置
    pages = model.pages.to_a
    idx = 0
    step = lambda do
      if idx < pages.size
        model.pages.selected_page = pages[idx]
        UI.start_timer(1.5, false) do
          f = File.join(OUT, format('vray-check-%02d.png', idx + 1))
          model.active_view.write_image(filename: f, width: 1600, height: 1133, antialias: true)
          log("image #{File.basename(f)} #{pages[idx].name}")
          idx += 1
          step.call
        end
      else
        File.write(File.join(OUT, 'vray_done'), JSON.generate(saved: ok, dets: DETS, added: added.size, pages: pages.map(&:name)))
        log('done')
      end
    end
    step.call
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
FileUtils.mkdir_p(HK69CVray::OUT) rescue nil
File.write(HK69CVray::LOG, '')
UI.start_timer(3, false) { HK69CVray.run }
