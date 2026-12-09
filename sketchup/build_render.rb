# 海瑅灣 I 2A-69C —— 导出「渲染专用」模型（给 D5 用）
# 用法：先把 hk69c-furnished.skp 拷成 render/work.skp，再以 -RubyStartup <本文件> 打开 render/work.skp。
# 做的事：只留毛坯 + V8「电脑进睡房」方案的家具；删掉线缆、标注、尺寸、参考线、剖切面、另一套方案；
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
  DROP_OBJ = %w[电动沙发 餐椅 办公椅 圆餐桌 圆桌吊灯 床垫 床头软包].freeze
  CAMS = [['01 客厅·入户看窗', [6450, 5150, 1400], [5300, 300, 1100], 65],
          ['02 客厅·窗边看入户', [5750, 260, 1400], [5900, 5000, 1100], 65],
          ['03 客厅·沙发看电视墙', [4700, 1150, 1150], [6860, 1300, 1000], 68],
          ['04 主人房·门口看床头', [2300, 2600, 1450], [200, 1800, 600], 65],
          ['05 主人房·床尾看窗', [1850, 2750, 1400], [900, 0, 1100], 65],
          ['06 睡房电脑室·门口看窗', [3950, 1900, 1450], [2600, 300, 1000], 70]].freeze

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
    model.commit_operation
    model.layers.purge_unused
    model.definitions.purge_unused
    model.materials.purge_unused
    left = ents.grep(Sketchup::Group).group_by { |g| g.layer.name }.map { |k, v| [k, v.size] }.to_h
    log("pruned #{n0} -> #{ents.size}; dropped #{dropped.inspect}")
    log("kept #{left.inspect}")
    ok1 = model.save_copy(File.join(OUT, 'hk69c-render-open.skp'))
    # 天花：按室内楼板轮廓，完成面 2900，做到 3050 盖住墙顶
    slab = geo['slabs'].find { |s| s['k'] == 'floor' }
    m = model.materials['天花'] || model.materials.add('天花')
    m.color = Sketchup::Color.new(245, 245, 243)
    tag = model.layers['天花'] || model.layers.add('天花')
    g = ents.add_group
    g.name = '天花（完成面 2900）'
    f = g.entities.add_face(slab['pts'].map { |p| pt(p[0], p[1], 2900) })
    f.reverse! if f.normal.z < 0
    f.pushpull(150.mm)
    g.material = m
    g.layer = tag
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
