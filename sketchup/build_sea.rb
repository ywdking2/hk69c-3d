# 海瑅灣 I 2A-69C —— 窗外海面（给 D5 单独导入用，不并进房屋模型，免得把房屋的包围盒撑大）
# 用法：以 -RubyStartup <本文件> 打开 render/work.skp；产出 render/hk69c-sea.skp（一张 20 km 见方的面，原点居中，z=0）。
# D5 里导入后把位置 Z 设成 -225000（69 楼完成面约在海平面以上 225 m，按层高 3.15 m 估），再赋水材质。
module HK69CSea
  OUT = File.join(File.dirname(File.expand_path(__FILE__)), 'render')
  def self.run(tries = 0)
    m = Sketchup.active_model
    if m.nil? || m.path.to_s.empty?
      UI.start_timer(2, false) { run(tries + 1) } if tries < 300
      return
    end
    m.start_operation('sea', true)
    m.entities.clear!
    m.pages.to_a.each { |p| m.pages.erase(p) }
    mat = m.materials.add('海面')
    mat.color = Sketchup::Color.new(38, 86, 108)
    h = 10_000_000.mm
    g = m.entities.add_group
    g.name = '海面'
    f = g.entities.add_face([-h, -h, 0], [h, -h, 0], [h, h, 0], [-h, h, 0])
    f.reverse! if f.normal.z < 0
    g.material = mat
    m.commit_operation
    m.definitions.purge_unused; m.materials.purge_unused; m.layers.purge_unused
    ok = m.save_copy(File.join(OUT, 'hk69c-sea.skp'))
    File.write(File.join(OUT, 'sea_done'), ok.to_s)
  rescue => e
    File.write(File.join(OUT, 'sea_done'), "ERROR #{e.message}")
  end
end
UI.start_timer(3, false) { HK69CSea.run }
