# 海瑅灣 I 2A-69C —— 衣柜、电脑房细节模型（给 D5 单独导入）
# 部件清单由 gen_detail.py 生成（hk69c_detail.json）；本脚本照清单建模，每个模型存一个 render/<名>.skp。
# 用法：先跑 python3 gen_detail.py，再以 -RubyStartup <本文件> 打开 render/work.skp。
# 和 build_opts.rb 一样，每个文件在房屋渲染模型包围盒两个对角各放一个 1 mm 锚点 ⇒ D5 里位置填 X 1965、Y 3344、Z -200 就和房屋对齐。
require 'json'
module HK69CDetail
  DIR = File.dirname(File.expand_path(__FILE__))
  OUT = File.join(DIR, 'render')
  BB = [[-457, -1695, -200], [7145, 5625, 3050]].freeze   # = render_status.json 的 bounds
  def self.pt(x, y, z) Geom::Point3d.new(x.mm, y.mm, z.mm) end

  def self.solid(ents, name, mat)
    g = ents.add_group
    g.name = name
    yield g.entities
    g.material = mat
    g
  end

  def self.box(ents, name, b, mat)
    x0, y0, z0, x1, y1, z1 = b
    solid(ents, name, mat) do |e|
      f = e.add_face(pt(x0, y0, z0), pt(x1, y0, z0), pt(x1, y1, z0), pt(x0, y1, z0))
      f.reverse! if f.normal.z < 0
      f.pushpull((z1 - z0).mm)
    end
  end

  def self.poly(ents, name, pts, z0, z1, mat)
    solid(ents, name, mat) do |e|
      f = e.add_face(pts.map { |x, y| pt(x, y, z0) })
      f.reverse! if f.normal.z < 0
      f.pushpull((z1 - z0).mm)
    end
  end

  def self.cyl(ents, name, axis, c, r, len, mat)
    v = { 'x' => [1, 0, 0], 'y' => [0, 1, 0], 'z' => [0, 0, 1] }[axis]
    nv = Geom::Vector3d.new(*v)
    solid(ents, name, mat) do |e|
      edges = e.add_circle(pt(*c), nv, r.mm, 24)
      f = e.add_face(edges)
      f.reverse! if f.normal.dot(nv) < 0
      f.pushpull(len.mm)
      e.grep(Sketchup::Edge).each { |ed| ed.soft = ed.smooth = true if ed.faces.size == 2 && ed.faces.map(&:normal).uniq.size == 2 && ed.faces[0].normal.angle_between(ed.faces[1].normal) < 0.5 }
    end
  end

  # 12-14 晚加：三角网格（钥匙龛圆角外壳），夹角 < 0.5 弧度的边柔化（同 cyl）
  def self.mesh(ents, name, pts, tris, mat)
    solid(ents, name, mat) do |e|
      pm = Geom::PolygonMesh.new(pts.size, tris.size)
      idx = pts.map { |x, y, z| pm.add_point(pt(x, y, z)) }
      tris.each do |a, b, c|
        ia, ib, ic = idx[a], idx[b], idx[c]
        next if ia == ib || ib == ic || ia == ic
        pm.add_polygon(ia, ib, ic)
      end
      e.add_faces_from_mesh(pm, 0)
      e.grep(Sketchup::Edge).each { |ed| ed.soft = ed.smooth = true if ed.faces.size == 2 && ed.faces[0].normal.angle_between(ed.faces[1].normal) < 0.5 }
    end
  end

  def self.run(tries = 0)
    m = Sketchup.active_model
    if m.nil? || m.path.to_s.empty?
      UI.start_timer(2, false) { run(tries + 1) } if tries < 300
      return
    end
    spec = JSON.parse(File.read(File.join(DIR, 'hk69c_detail.json'), encoding: 'utf-8'))
    res = {}
    spec['models'].each do |file, parts|
      m.start_operation(file, true)
      m.entities.clear!
      m.pages.to_a.each { |p| m.pages.erase(p) }
      mats = {}
      mat = lambda do |nm|
        mats[nm] ||= begin
          x = m.materials[nm] || m.materials.add(nm)
          c = spec['materials'][nm]
          x.color = Sketchup::Color.new(*c[0, 3])
          x.alpha = c[3] if c[3]   # 12-13 加：第 4 个数是不透明度（给清玻璃门、玻璃层板用；沙发上方吊柜撤了，眼下没有件用）
          x
        end
      end
      a, b = BB
      box(m.entities, '锚点 min', [a[0], a[1], a[2], a[0] + 1, a[1] + 1, a[2] + 1], mat.call('锚点'))
      box(m.entities, '锚点 max', [b[0] - 1, b[1] - 1, b[2] - 1, b[0], b[1], b[2]], mat.call('锚点'))
      parts.each do |p|
        case p[0]
        when 'box' then box(m.entities, p[1], p[3], mat.call(p[2]))
        when 'poly' then poly(m.entities, p[1], p[3], p[4], p[5], mat.call(p[2]))
        when 'cyl' then cyl(m.entities, p[1], p[3], p[4], p[5], p[6], mat.call(p[2]))
        when 'mesh' then mesh(m.entities, p[1], p[3], p[4], mat.call(p[2]))
        end
      end
      m.commit_operation
      m.definitions.purge_unused; m.materials.purge_unused; m.layers.purge_unused
      bb = m.bounds
      res[file] = { ok: m.save_copy(File.join(OUT, "#{file}.skp")), n: parts.size,
                    min: [bb.min.x.to_mm.round, bb.min.y.to_mm.round, bb.min.z.to_mm.round],
                    max: [bb.max.x.to_mm.round, bb.max.y.to_mm.round, bb.max.z.to_mm.round] }
    end
    File.write(File.join(OUT, 'detail_done'), res.inspect)
  rescue => e
    File.write(File.join(OUT, 'detail_done'), "ERROR #{e.message} #{e.backtrace.first(3).join(' | ')}")
  end
end
UI.start_timer(3, false) { HK69CDetail.run }
