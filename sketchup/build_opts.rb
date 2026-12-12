# 海瑅灣 I 2A-69C —— 给 D5 单独导入的「方案选项」小模型（床头三种做法、书房门顶吊柜）
# 用法：以 -RubyStartup <本文件> 打开 render/work.skp；产出 render/opt-*.skp。
# 每个文件都在房屋渲染模型包围盒的两个对角放一个 1 mm 小方块，包围盒和房屋一样 ⇒
# D5 里导入后位置填得和房屋模型一样（X 1965、Y 3344、Z -200）就严丝合缝；在场景资源里点眼睛切换方案。
module HK69COpts
  OUT = File.join(File.dirname(File.expand_path(__FILE__)), 'render')
  BB = [[-457, -1695, -200], [7145, 5625, 3050]].freeze   # = render_status.json 的 bounds
  def self.pt(x, y, z) Geom::Point3d.new(x.mm, y.mm, z.mm) end
  def self.box(ents, name, b, mat)
    x0, y0, z0, x1, y1, z1 = b
    g = ents.add_group
    g.name = name
    f = g.entities.add_face(pt(x0, y0, z0), pt(x1, y0, z0), pt(x1, y1, z0), pt(x0, y1, z0))
    f.reverse! if f.normal.z < 0
    f.pushpull((z1 - z0).mm)
    g.material = mat
    g
  end
  def self.mat(m, nm, rgb)
    x = m.materials[nm] || m.materials.add(nm)
    x.color = Sketchup::Color.new(*rgb)
    x
  end

  OPTS = {
    # 方案 B：清单 V8 的 400×400 墙挂小柜（离地 320，柜面齐床垫面）+ 柜底灯带
    'opt-ns-box' => [['床头柜 400×400 墙挂', [0, 1850, 320, 400, 2250, 570], '橡木'],
                     ['灯带：床头柜底', [20, 1870, 308, 380, 2230, 320], '灯带']],
    # 方案 A：床屏延伸一段木饰面背板 + 250 深窄台面（台面齐床垫面）+ 台面下灯带；壁灯在 D5 里放
    'opt-ns-ledge' => [['床头木饰面背板 450 宽', [0, 1850, 350, 18, 2300, 1050], '橡木'],
                       ['床头窄台面 250 深', [18, 1870, 595, 268, 2280, 625], '橡木'],
                       ['灯带：窄台面底', [30, 1885, 589, 250, 2265, 595], '灯带']],
    # 书房门顶吊柜（通到天花）：从桌上方吊柜的端头排到客厅共墙，底 2200（门洞顶 2100 + 门套）
    # 另给桌上方吊柜补门板分缝（原模型是一整块）
    'opt-br-cab' => [['门顶吊柜 柜体', [2475, 1720, 2200, 4175, 2050, 3000], '柜体'],
                     ['门顶吊柜 门板 1', [2478, 1702, 2203, 2898, 1720, 2897], '柜门'],
                     ['门顶吊柜 门板 2', [2901, 1702, 2203, 3321, 1720, 2897], '柜门'],
                     ['门顶吊柜 门板 3', [3324, 1702, 2203, 3746, 1720, 2897], '柜门'],
                     ['门顶吊柜 门板 4', [3749, 1702, 2203, 4172, 1720, 2897], '柜门'],
                     ['灯带：门顶吊柜底', [2490, 1730, 2194, 4160, 1745, 2200], '灯带'],
                     ['桌上方吊柜 门板 1', [2475, 253, 1953, 2493, 700, 2897], '柜门'],
                     ['桌上方吊柜 门板 2', [2475, 703, 1953, 2493, 1150, 2897], '柜门'],
                     ['桌上方吊柜 门板 3', [2475, 1153, 1953, 2493, 1600, 2897], '柜门'],
                     ['桌上方吊柜 门板 4', [2475, 1603, 1953, 2493, 2047, 2897], '柜门']]
  }.freeze
  COLORS = { '橡木' => [150, 104, 66], '灯带' => [255, 206, 120], '柜体' => [226, 218, 204], '柜门' => [232, 225, 212] }.freeze

  def self.run(tries = 0)
    m = Sketchup.active_model
    if m.nil? || m.path.to_s.empty?
      UI.start_timer(2, false) { run(tries + 1) } if tries < 300
      return
    end
    res = {}
    OPTS.each do |file, parts|
      m.start_operation(file, true)
      m.entities.clear!
      m.pages.to_a.each { |p| m.pages.erase(p) }
      anchor = mat(m, '锚点', [128, 128, 128])
      a, b = BB
      box(m.entities, '锚点 min', [a[0], a[1], a[2], a[0] + 1, a[1] + 1, a[2] + 1], anchor)
      box(m.entities, '锚点 max', [b[0] - 1, b[1] - 1, b[2] - 1, b[0], b[1], b[2]], anchor)
      parts.each { |nm, bx, mn| box(m.entities, nm, bx, mat(m, "选项-#{mn}", COLORS[mn])) }
      m.commit_operation
      m.definitions.purge_unused; m.materials.purge_unused
      bb = m.bounds
      res[file] = { ok: m.save_copy(File.join(OUT, "#{file}.skp")),
                    min: [bb.min.x.to_mm.round, bb.min.y.to_mm.round, bb.min.z.to_mm.round],
                    max: [bb.max.x.to_mm.round, bb.max.y.to_mm.round, bb.max.z.to_mm.round] }
    end
    File.write(File.join(OUT, 'opts_done'), res.inspect)
  rescue => e
    File.write(File.join(OUT, 'opts_done'), "ERROR #{e.message} #{e.backtrace.first(3).join(' | ')}")
  end
end
UI.start_timer(3, false) { HK69COpts.run }
