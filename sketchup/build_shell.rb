# 海瑅灣 I 两房 毛坯户型 —— SketchUp 建模脚本
# 用法：SketchUp 启动参数 -RubyStartup <本文件>，或在 Ruby 控制台 load '<本文件>' 后执行 HK69C.run
# 几何真源：同目录 hk69c_shell.json（由 gen_geometry.py 生成，单位 mm）
require 'json'
module HK69C
  DIR = File.dirname(File.expand_path(__FILE__))
  LOG = File.join(DIR, 'build.log')
  STATUS = File.join(DIR, 'build_status.json')
  def self.log(s) File.open(LOG, 'a') { |f| f.puts("#{Time.now.strftime('%H:%M:%S')} #{s}") } end
  def self.pt(x, y, z) Geom::Point3d.new(x.mm, y.mm, z.mm) end

  def self.extrude(ents, polys, z0, z1, mat, tag, name)
    g = ents.add_group
    g.name = name
    polys.each { |pts| g.entities.add_face(pts.map { |p| pt(p[0], p[1], z0) }) }
    g.entities.grep(Sketchup::Edge).select { |e| e.faces.size > 1 }.each { |e| e.erase! if e.valid? }
    g.entities.grep(Sketchup::Face).each do |f|
      next unless f.valid?
      f.reverse! if f.normal.z < 0
      f.pushpull((z1 - z0).mm)
    end
    # 12-14 深夜加：相邻两个竖直侧面夹角 < 0.45 弧度（约 26°）的棱柔化 ⇒ 圆柱、圆角柜这类多边形拉伸体渲染出来是光滑曲面，不再一道道棱；直角不受影响
    g.entities.grep(Sketchup::Edge).each do |e|
      next unless e.valid? && e.faces.size == 2
      n0, n1 = e.faces[0].normal, e.faces[1].normal
      e.soft = e.smooth = true if n0.z.abs < 0.01 && n1.z.abs < 0.01 && n0.angle_between(n1) < 0.45
    end
    g.material = mat
    g.layer = tag
    g
  end

  SECTION_NORMAL_Z = -1   # 剖切面法线方向；出图发现切反了就改成 1
  FUR_MATS = { '布艺' => [122, 106, 93], '布艺深' => [106, 92, 81], '橡木' => [120, 103, 83], '木纹胶板' => [185, 141, 92], '床屏面料' => [93, 67, 56], '柜体' => [216, 204, 182],
               '柜体深' => [196, 181, 155], '黑' => [30, 30, 34], '深灰' => [60, 64, 72], '钢' => [154, 161, 168],
               '白' => [240, 240, 238], '服务器' => [59, 69, 80], '设备' => [64, 81, 95], '床垫' => [240, 233, 220],
               '幕面' => [235, 235, 240], '帘' => [138, 127, 112], '玻璃' => [120, 180, 230, 0.35],
               '冲突' => [230, 40, 40, 0.55], '灯带' => [255, 206, 120],
               '古铜' => [122, 104, 84], '深木' => [92, 64, 46], '石纹' => [232, 229, 222], '吊柜浅灰' => [214, 214, 212], '艺术漆' => [214, 214, 212], '洞石' => [221, 208, 188],
               '浅橡木' => [205, 172, 130], '卡座面料' => [143, 128, 114], '画芯' => [205, 205, 205], '茶玻' => [96, 88, 80, 0.55], '线-HDMI' => [220, 30, 30], '线-预留' => [240, 140, 0] }.freeze

  # 家具：每个物件一个组（里面每个部件一个子组），标签决定它属于哪套方案
  def self.furnish(model, fur, mk)
    ents = model.entities
    tag = ->(n) { model.layers[n] || model.layers.add(n) }
    mat = lambda do |n|
      c = FUR_MATS[n] || [200, 200, 200]
      mk.call(n == '玻璃' ? '玻璃' : "家具-#{n}", c[0, 3], c[3] || 1.0)
    end
    used = []
    zcut = fur['section_z'] - 1
    fur['objects'].each do |o|
      g = ents.add_group
      g.name = o['name']
      g.layer = tag.call(o['tag'])
      used << o['tag']
      # 高过剖切面的部件在剖切面下 1 mm 处分成两段：下段留在原标签，上段进「·高处」标签。
      # 这样剖切场景里高柜露出的是自己的顶面颜色，不会和墙一样被涂成剖面色。
      hi = nil
      o['parts'].each do |p|
        b = p['box']
        r = p['poly'] || [[b[0], b[1]], [b[3], b[1]], [b[3], b[4]], [b[0], b[4]]]
        m = mat.call(p['mat'])
        extrude(g.entities, [r], b[2], [b[5], zcut].min, m, g.layer, o['name']) if b[2] < zcut
        next unless b[5] > zcut
        unless hi
          hi = ents.add_group
          hi.name = "#{o['name']}（#{zcut + 1} 以上）"
          hi.layer = tag.call("#{o['tag']}·高处")
          used << "#{o['tag']}·高处"
          hi.set_attribute('hk69c', 'gen', true)
        end
        extrude(hi.entities, [r], [b[2], zcut].max, b[5], m, hi.layer, o['name'])
      end
      g.set_attribute('hk69c', 'gen', true)
    end
    fur['cables'].each do |c|
      g = ents.add_group
      g.name = "#{c['name']}（约 #{(c['len_from_pc_mm'] / 1000.0).round(1)} m）"
      g.layer = tag.call(c['tag'])
      used << c['tag']
      r = c['d'] / 2.0
      c['pts'].each_cons(2) do |a, b|
        ax = (0..2).select { |i| a[i] != b[i] }
        if ax.size == 1
          lo = (0..2).map { |i| [a[i], b[i]].min - r }
          hi = (0..2).map { |i| [a[i], b[i]].max + r }
          extrude(g.entities, [[[lo[0], lo[1]], [hi[0], lo[1]], [hi[0], hi[1]], [lo[0], hi[1]]]], lo[2], hi[2], mat.call(c['mat']), g.layer, c['name'])
        else
          g.entities.add_line(pt(*a), pt(*b))
        end
      end
      g.set_attribute('hk69c', 'gen', true)
    end
    zmax = fur['section_z'] - 50
    fur['labels'].each do |l|
      tx = ents.add_text(l['text'], pt(l['at'][0], l['at'][1], [l['at'][2], zmax].min))
      tx.layer = tag.call(l['tag'])
      used << l['tag']
      tx.set_attribute('hk69c', 'gen', true)
    end
    used.uniq
  end

  def self.build(model)
    geo = JSON.parse(File.read(File.join(DIR, 'hk69c_shell.json'), encoding: 'utf-8'))
    uo = model.options['UnitsOptions']
    uo['LengthFormat'] = Length::Decimal
    uo['LengthUnit'] = Length::Millimeter
    uo['LengthPrecision'] = 0
    model.start_operation('海瑅灣 两房毛坯', true)
    # 重建：删掉上次由本脚本生成的东西（带 hk69c/gen 标记），以及模板自带的比例人；手工加的内容不动
    model.entities.to_a.each { |e| e.erase! if e.valid? && e.get_attribute('hk69c', 'gen') }
    model.entities.clear! if model.entities.size <= 3
    # 旧版脚本建的模型没有标记：认出它（有名为「室内楼板」的组）就整体清掉
    model.entities.clear! if model.entities.grep(Sketchup::Group).any? { |g| g.name == '室内楼板' }
    ents = model.entities
    mats = model.materials
    mk = lambda do |n, rgb, a = 1.0|
      m = mats[n] || mats.add(n)
      m.color = Sketchup::Color.new(*rgb)
      m.alpha = a
      m
    end
    m_s = mk.call('结构墙', [150, 150, 150])
    m_p = mk.call('间隔墙', [235, 200, 140])
    m_g = mk.call('玻璃', [120, 180, 230], 0.35)
    m_f = mk.call('室内地面', [225, 215, 195])
    m_b = mk.call('露台地面', [185, 190, 195])
    m_a = mk.call('冷气机平台', [200, 200, 205])
    m_d = mk.call('门扇', [140, 95, 60])
    tags = {}
    %w[结构墙 间隔墙-薄墙 玻璃门窗 门扇 楼板 露台 冷气机平台 参考线 房间标注 尺寸].each { |n| tags[n] = model.layers[n] || model.layers.add(n) }

    # 墙：按（类型, z 范围）分组，同组内相邻多边形合并后拉伸
    geo['walls'].group_by { |w| [w['k'], w['z']] }.each do |(k, z), ws|
      full = (z == [0, geo['H']])
      nm = (k == 'S' ? '结构墙' : '间隔墙') + (full ? '' : " z#{z[0]}-#{z[1]}")
      extrude(ents, ws.map { |w| w['pts'] }, z[0], z[1], k == 'S' ? m_s : m_p, tags[k == 'S' ? '结构墙' : '间隔墙-薄墙'], nm)
    end
    geo['glass'].each { |g| extrude(ents, [g['pts']], g['z'][0], g['z'][1], m_g, tags['玻璃门窗'], g['name']) }
    geo['slabs'].each do |s|
      mat, tag = { 'floor' => [m_f, '楼板'], 'balcony' => [m_b, '露台'], 'acp' => [m_a, '冷气机平台'] }[s['k']]
      extrude(ents, [s['pts']], s['z'][0], s['z'][1], mat, tags[tag], s['name'])
    end
    # 门扇（开启 90° 位置）+ 地面开启弧
    geo['doors'].each do |d|
      h = d['hinge']; u = d['open']; c = d['closed']; w = d['w']; t = d['t']
      # 开启角不一定是 90°（12-14 主人房门限位 80°）：门扇厚度方向取「垂直于 u、偏向关门那边」，弧扫 u 到 c 的夹角
      dot = u[0] * c[0] + u[1] * c[1]
      px = c[0] - dot * u[0]; py = c[1] - dot * u[1]; pl = Math.hypot(px, py); px /= pl; py /= pl
      sweep = Math.acos([[dot, 1.0].min, -1.0].max)
      leaf = [h, [h[0] + u[0] * w, h[1] + u[1] * w], [h[0] + u[0] * w + px * t, h[1] + u[1] * w + py * t], [h[0] + px * t, h[1] + py * t]]
      extrude(ents, [leaf], 0, d['h'], m_d, tags['门扇'], d['name'])
      g = ents.add_group
      g.name = d['name'] + ' 开启弧'
      nz = (u[0] * c[1] - u[1] * c[0]) > 0 ? 1 : -1
      g.entities.add_arc(pt(h[0], h[1], 3), Geom::Vector3d.new(u[0], u[1], 0), Geom::Vector3d.new(0, 0, nz), w.mm, 0, sweep, 16)
      g.layer = tags['门扇']
    end
    # 门框（12-13 晚补入户门两边，尺寸推定）：和门扇同标签、同材质，渲染导出时跟着换成「门扇-浅灰米」
    (geo['frames'] || []).each { |f| extrude(ents, [f['pts']], f['z'][0], f['z'][1], m_d, tags['门扇'], f['name']) }
    geo['guides'].each do |gd|
      g = ents.add_group
      g.name = gd['name']
      g.entities.add_edges(gd['pts'].map { |p| pt(p[0], p[1], gd['pts'][0][1] < 0 ? -47 : 3) })
      g.layer = tags['参考线']
    end
    geo['labels'].each do |l|
      z = l['at'][1] < -300 ? 0 : 20
      tx = ents.add_text(l['text'], pt(l['at'][0], l['at'][1], z))
      tx.layer = tags['房间标注']
    end
    geo['dims'].each do |dm|
      a = dm['a']; b = dm['b']; o = dm['off']
      d = ents.add_dimension_linear(pt(a[0], a[1], 5), pt(b[0], b[1], 5), Geom::Vector3d.new(o[0].mm, o[1].mm, 0))
      d.layer = tags['尺寸']
    end
    ents.to_a.each { |e| e.set_attribute('hk69c', 'gen', true) }

    # 家具（可选）：同目录有 hk69c_furniture.json 就建，按标签分方案
    fpath = File.join(DIR, 'hk69c_furniture.json')
    fur = File.exist?(fpath) ? JSON.parse(File.read(fpath, encoding: 'utf-8')) : nil
    ftags = fur ? furnish(model, fur, mk) : []
    sp = nil
    if fur
      sp = ents.add_section_plane([pt(0, 0, fur['section_z']), Geom::Vector3d.new(0, 0, SECTION_NORMAL_Z)])
      sp.layer = model.layers['剖切面'] || model.layers.add('剖切面')
      sp.set_attribute('hk69c', 'gen', true)
    end
    model.commit_operation

    # 场景：[名称, 方案键或 nil（毛坯）, 相机, 出图文件名]
    model.options['PageOptions']['ShowTransition'] = false
    view = model.active_view
    bb = model.bounds
    ctr = bb.center
    pages = model.pages
    pages.to_a.each { |pg| pages.erase(pg) }
    ro = model.rendering_options
    set_ro = lambda do |cut|
      { 'DisplaySectionPlanes' => false, 'DisplaySectionCuts' => cut, 'SectionCutFilled' => true,
        'SectionDefaultFillColor' => Sketchup::Color.new(70, 70, 76) }.each do |k, v|
        begin; ro[k] = v; rescue StandardError; end
      end
    end
    top = lambda do
      cam = Sketchup::Camera.new(Geom::Point3d.new(ctr.x, ctr.y, 30000.mm), Geom::Point3d.new(ctr.x, ctr.y, 0), Geom::Vector3d.new(0, 1, 0))
      cam.perspective = false
      view.camera = cam
      view.zoom_extents
    end
    iso = lambda do |off|
      eye = Geom::Point3d.new(ctr.x + off[0].mm, ctr.y + off[1].mm, off[2].mm)
      c2 = Sketchup::Camera.new(eye, Geom::Point3d.new(ctr.x, ctr.y, 1000.mm), Geom::Vector3d.new(0, 0, 1))
      c2.perspective = true
      view.camera = c2
      view.zoom_extents
    end
    look = lambda do |eye, tgt, fov|
      c3 = Sketchup::Camera.new(pt(*eye), pt(*tgt), Geom::Vector3d.new(0, 0, 1))
      c3.perspective = true
      c3.fov = fov
      view.camera = c3
    end
    scenes = [['1 平面图', nil, -> { top.call }, 'view-1.png'],
              ['2 鸟瞰-窗侧', nil, -> { iso.call([-5000, -9000, 9000]) }, 'view-2.png'],
              ['3 鸟瞰-入户侧', nil, -> { iso.call([9000, 12000, 9000]) }, 'view-3.png']]
    if fur
      scenes += [['4 V7原样·平面', 'V7', -> { top.call }, 'v7-plan.png'],
                 ['5 V7原样·鸟瞰', 'V7', -> { iso.call([-2500, -7500, 11500]) }, 'v7-iso.png'],
                 ['6 V7原样·BR机房', 'V7', -> { look.call([4700, -2300, 5200], [3350, 1150, 500], 42) }, 'v7-br.png'],
                 ['7 电脑室方案·平面', 'PC', -> { top.call }, 'pc-plan.png'],
                 ['8 电脑室方案·鸟瞰', 'PC', -> { iso.call([-2500, -7500, 11500]) }, 'pc-iso.png'],
                 ['9 电脑室方案·电脑室', 'PC', -> { look.call([4700, -2300, 5200], [3350, 1150, 500], 42) }, 'pc-br.png']]
      # 人眼高度的客厅视角（不剖切，高柜和幕盒照常显示，标注隐藏），用来比两套方案的空间感
      va = -> { look.call([6450, 5150, 1550], [5300, 300, 1100], 58) }
      vb = -> { look.call([5750, 260, 1550], [5900, 5000, 1100], 58) }
      scenes += [['10 V7原样·客厅·入户看窗', 'V7', va, 'v7-living-a.png', :eye],
                 ['11 V7原样·客厅·窗边看入户', 'V7', vb, 'v7-living-b.png', :eye],
                 ['12 电脑室方案·客厅·入户看窗', 'PC', va, 'pc-living-a.png', :eye],
                 ['13 电脑室方案·客厅·窗边看入户', 'PC', vb, 'pc-living-b.png', :eye],
                 ['14 电脑室方案·洗衣角', 'PC', -> { look.call([6650, 2350, 1550], [3950, 4000, 1200], 60) }, 'pc-laundry.png', :eye],
                 ['15 电脑室方案·主人房床头', 'PC', -> { look.call([2300, 2600, 1600], [200, 1250, 1000], 62) }, 'pc-mbr.png', :eye],   # 12-12 深夜目标点抬高，看得到床头上方的挂画
                 # 2026-12-12 电视与沙发对调后加：沙发看电视墙、圆桌与入户边柜
                 # 12-13 加电视上方吊柜后改站在沙发后、眼高 1.6 m 平视（原来坐姿 1.15 m 的机位拍不到吊柜），和效果图 03 同一机位；
                 #   傍晚吊柜挪到沙发上方，机位照旧（从地面拍到天花，格栅顶灯带也在画里）
                 ['16 电脑室方案·客厅·沙发看电视墙', 'PC', -> { look.call([6850, 1138, 1600], [4350, 1138, 1600], 68) }, 'pc-tv.png', :eye],
                 ['17 电脑室方案·雪柜前看卡座与回家角', 'PC', -> { look.call([5000, 4500, 1650], [6650, 3500, 550], 45) }, 'pc-sideboard.png', :eye],
                 # 2026-12-12 晚加：主人房开放式立杆衣柜（站在窗边看，房门开着、挡住衣柜右端）、书房电竞墙（洞洞板靠窗、画靠门，门全开盖住画靠门那段）
                 ['18 电脑室方案·主人房衣柜', 'PC', -> { look.call([1000, 250, 1450], [1000, 3600, 1450], 56) }, 'pc-wardrobe.png', :eye],
                 ['19 电脑室方案·书房电竞墙', 'PC', -> { look.call([2950, 1025, 1650], [4175, 1025, 1650], 62) }, 'pc-gamewall.png', :eye],
                 # 2026-12-13 凌晨加：入户门顶吊柜（12-14 门顶吊柜取消，机位留着看鞋柜墙；站在沙发门端和餐椅之间往入户门看，右边是入户边柜和 HomeView；初版站得太近、仰得太厉害）
                 #   12-13 晚改卡座 + 方桌后那里是 1 号椅、吊灯就在跟前，眼位从 5600,2700 挪到过道上 5300,3000（同渲染机位 08）
                 ['20 电脑室方案·入户鞋柜墙', 'PC', -> { look.call([5300, 3000, 1600], [6150, 5325, 1850], 60) }, 'pc-entry.png', :eye]]
    end
    shots = []
    shell_skp = File.join(DIR, 'hk69c-shell.skp')
    skp = fur ? File.join(DIR, 'hk69c-furnished.skp') : shell_skp
    scenes.each do |nm, var, camf, file, mode|
      eye = mode == :eye
      cut = !var.nil? && !eye
      vis = var ? fur['variants'][var]['tags'] : []
      ftags.each do |t|
        base = t.sub(/·高处\z/, '')
        model.layers[t].visible = if eye then vis.include?(base) && !t.start_with?('标注')
                                  else vis.include?(t) end
      end
      model.layers['尺寸'].visible = var.nil? || nm.include?('平面')
      model.layers['房间标注'].visible = !eye
      model.layers['参考线'].visible = !eye
      if sp
        cut ? sp.activate : (ents.active_section_plane = nil)
      end
      set_ro.call(cut)
      camf.call
      pg = pages.add(nm)
      shots << [pg, file, cut]
    end
    ok = model.save(skp)
    st = { saved: ok, skp: skp, version: Sketchup.version, groups: ents.grep(Sketchup::Group).size,
           texts: ents.grep(Sketchup::Text).size, dims: ents.grep(Sketchup::DimensionLinear).size,
           bounds_mm: [bb.width.to_mm.round, bb.height.to_mm.round, bb.depth.to_mm.round],
           pages: pages.map(&:name), furniture_tags: ftags,
           solids: ents.grep(Sketchup::Group).map { |g| [g.name, g.manifold?, g.manifold? ? (g.volume * 25.4**3 / 1e9).round(3) : nil] } }
    File.write(STATUS, JSON.pretty_generate(st))
    log("built: #{st[:groups]} groups, #{pages.count} pages, saved=#{ok} -> #{File.basename(skp)}")
    # 逐个场景出图
    idx = 0
    step = lambda do
      if idx < shots.size
        pg, file, cut = shots[idx]
        pages.selected_page = pg
        set_ro.call(cut)
        UI.start_timer(1.5, false) do
          f = File.join(DIR, 'preview', file)
          model.active_view.write_image(filename: f, width: 2400, height: 1700, antialias: true)
          log("image #{f}")
          idx += 1
          step.call
        end
      else
        pages.selected_page = pages[fur ? 6 : 0]
        model.save(skp)
        File.write(File.join(DIR, 'build_done'), Time.now.to_s)
        log('done')
      end
    end
    step.call
  rescue => e
    log("ERROR #{e.class}: #{e.message}\n#{e.backtrace.first(8).join("\n")}")
    File.write(STATUS, JSON.pretty_generate(error: "#{e.class}: #{e.message}", backtrace: e.backtrace.first(8)))
  end

  def self.run(tries = 0)
    m = Sketchup.active_model
    if m.nil?
      log('waiting for a model window (welcome / sign-in screen?)') if tries % 15 == 0
      UI.start_timer(2, false) { run(tries + 1) } if tries < 900
    else
      build(m)
    end
  end
end
File.write(HK69C::LOG, '')
%w[build_status.json build_done].each { |f| p = File.join(HK69C::DIR, f); File.delete(p) if File.exist?(p) }
HK69C.log("script loaded, SketchUp #{Sketchup.version}")
UI.start_timer(3, false) { HK69C.run }
