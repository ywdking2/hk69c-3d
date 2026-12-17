/* 用假 DOM、假渲染器和真 Three.js 几何跑 V8 页面脚本。
 * 运行：node tests/validation.cjs
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

/* ---------------- 假 DOM ---------------- */

class Element {
  constructor(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.children = [];
    this.style = {};
    this.attrs = {};
    this.hidden = false;
    this.disabled = false;
    this.className = '';
    this.innerHTML = '';
    this.textContent = '';
    this.clientWidth = 1440;
    this.clientHeight = 900;
    this.span = { textContent: '' };
    const classes = new Set();
    this.classList = {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
      toggle: (name, force) => {
        const on = force === undefined ? !classes.has(name) : Boolean(force);
        if (on) classes.add(name); else classes.delete(name);
        return on;
      }
    };
  }
  get innerHTML() { return this._html; }
  set innerHTML(value) { this._html = String(value); this.children = []; }   // 同真 DOM：重写 innerHTML 会清掉子节点
  appendChild(child) {
    this.children.push(child);
    return child;
  }
  focus() { focused = this; }
  removeAttribute(key) { delete this.attrs[key]; }
  querySelector() {
    return this.span;
  }
  querySelectorAll() {
    return [];
  }
  setAttribute(key, value) {
    this.attrs[key] = String(value);
  }
  getAttribute(key) {
    return this.attrs[key];
  }
  addEventListener() {}
  removeEventListener() {}
  getContext() {
    const base = {
      measureText: (text) => ({ width: String(text).length * 22 }),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} })
    };
    return new Proxy(base, {
      get: (target, key) => (key in target ? target[key] : () => {}),
      set: (target, key, value) => { target[key] = value; return true; }
    });
  }
}

let focused = null;
const elements = {};
const document = {
  createElement: (tag) => new Element(tag),
  getElementById: (id) => elements[id] || (elements[id] = new Element('div'))
};

const listeners = {};
const windowObject = {
  devicePixelRatio: 1,
  addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
  removeEventListener() {},
  matchMedia: () => ({ matches: true }) // 测试里按「减少动态效果」直接跳视角
};
windowObject.window = windowObject;

const context = {
  console,
  document,
  window: windowObject,
  performance: { now: () => 0 },
  requestAnimationFrame() {},
  cancelAnimationFrame() {}
};
vm.createContext(context);

/* ---------------- 真 Three.js + 假渲染器 ---------------- */

vm.runInContext(read('vendor/three.min.js'), context, { filename: 'vendor/three.min.js' });
assert(context.THREE && context.THREE.REVISION, 'Three.js 没能加载');

context.THREE.WebGLRenderer = class {
  constructor() {
    this.domElement = new Element('canvas');
    this.shadowMap = {};
  }
  setPixelRatio() {}
  setSize() {}
  render() {}
};
context.THREE.OrbitControls = class {
  constructor() {
    this.target = new context.THREE.Vector3();
  }
  update() {}
};

vm.runInContext(read('data.js'), context, { filename: 'data.js' });
assert(windowObject.HK69C && windowObject.HK69C.shell, 'data.js 没能加载');

vm.runInContext(read('renders.js'), context, { filename: 'renders.js' });
const renders = windowObject.HK69C_RENDERS;
assert(renders && renders.shots && renders.engines, 'renders.js 没能加载');

vm.runInContext(read('app.js'), context, { filename: 'app.js' });
const app = windowObject.HK69C_APP;
assert(app, 'app.js 初始化后没有暴露 HK69C_APP');

vm.runInContext(read('gallery.js'), context, { filename: 'gallery.js' });
const gallery = windowObject.HK69C_GALLERY;
assert(gallery, 'gallery.js 初始化后没有暴露 HK69C_GALLERY');

vm.runInContext(read('plan.js'), context, { filename: 'plan.js' });
const plan = windowObject.HK69C_PLAN;
const planView = windowObject.HK69C_PLAN_VIEW;
assert(plan && planView, 'plan.js 没能加载（12-14 晚加方案要点）');

/* ---------------- 初始化与几何 ---------------- */

let meshes = 0;
let sprites = 0;
app.scene.traverse((object) => {
  if (object.isMesh) meshes++;
  if (object.isSprite) sprites++;
});
assert(meshes > 80, '场景里的网格太少，几何没有画出来：' + meshes);
assert(sprites > 15, '场景里的标注太少：' + sprites);
assert.strictEqual(app.state.cut, true, '默认应当是剖切');
assert.strictEqual(app.groups.cut.visible, true, '剖切组默认应可见');
assert.strictEqual(app.groups.full.visible, false, '完整层高组默认应隐藏');
assert.strictEqual(app.groups.ceil.visible, false, '剖切时不应显示天花');

/* ---------------- 默认 PC 方案 ---------------- */

assert.strictEqual(app.variant, 'PC', '默认方案应是 PC（V8 现行方案）');
assert.strictEqual(elements.views.children.length, 8, '应有 8 个视角按钮（12-13 加入户门顶吊柜那个视角；12-14 柜子取消，视角改看鞋柜墙）');
const variants = elements.variants.children;
assert.strictEqual(variants.length, 2, '应有 2 个方案按钮');
assert.strictEqual(variants[0].attrs['aria-pressed'], 'true', 'PC 方案按钮应按下');

assert(elements.clearances.innerHTML.includes('1,250'),
  'PC 净距应包含 BR 桌前沿到客厅共墙 1,250 mm');
assert(elements.clearances.innerHTML.includes('2,050'),
  'PC 净距应包含沙发眼位到电视面 2,050 mm（12-12 电视与沙发对调；12-14 电视墙改假墙 150，屏面从 4350 到 4400）');
assert(elements.clearances.innerHTML.includes('mm'), '净距应带 mm 单位');
assert(!elements.clearances.innerHTML.includes('门顶吊柜'), 'PC 净距不应再有入户门顶吊柜（12-14 用户：「门顶柜不要了」）');
assert(!elements.clearances.innerHTML.includes('沙发上方吊柜'), 'PC 净距不应再有沙发上方吊柜（12-13 傍晚撤了）');
assert(elements.clearances.innerHTML.includes('电视上方木龛'), 'PC 净距应包含电视上方木龛 + 顶柜（12-14 换掉玻璃展示柜）');
assert(elements.clearances.innerHTML.includes('电视龛'), 'PC 净距应包含电视龛尺寸（12-14）');
assert(elements.clearances.innerHTML.includes('冷气挂机'), 'PC 净距应包含冷气挂机（12-13 傍晚按示范单位位置画上）');
// 12-14 晚：多值净距是字符串，原来一律显示成「—」（79 项里 43 项）
assert(!elements.clearances.innerHTML.includes('—<i>'), '净距不应再有显示成「—」的项');
assert(elements.clearances.innerHTML.includes('650 / 4,775'), '入户筒灯净距应显示 650 / 4,775');
assert(elements.clearances.innerHTML.includes('48.5<i>°</i>'), '83 吋水平视角单位应是 °');
assert(elements.clearances.innerHTML.includes('0.14<i>m³</i>'), '卡座抽屉容积应显示 0.14 m³');
assert(elements.clearances.innerHTML.includes('row stack'), '长的多值净距应换行显示');
{
  const fur = windowObject.HK69C.furniture;
  const pcTags = new Set(fur.variants.PC.tags);
  const pcObjs = fur.objects.filter(o => pcTags.has(o.tag));
  // 12-13 傍晚：电视上方吊柜先挪到沙发上方，用户又说「沙发上面放柜子是不是会影响空间感 还会把画挡住 且没有支撑」⇒ 撤掉
  // 12-13 晚用户「冷气在走廊口，参考视频吧。电视上放展示柜，沙发上不放了」⇒ 电视上方吊柜放回（玻璃门 + 柜内灯带），走廊端让冷气
  assert(!pcObjs.some(o => o.name.startsWith('沙发上方吊柜') || o.name.startsWith('灯带：沙发上方吊柜')), 'PC 方案不应有沙发上方吊柜');
  // 12-14 用户看了参考图那套的 V-Ray 看效果图（77 / 83 吋两版），回「83」：整面电视墙换成艺术漆假墙 + 83 吋电视龛齐平、
  //   上方开放橡木龛 + 闭门顶柜、悬空矮柜细竖格栅门 + 洞石台面；浅灰框玻璃展示柜和木格栅取消
  assert(!pcObjs.some(o => o.name.startsWith('电视上方吊柜') || o.name.startsWith('灯带：电视上方吊柜')), '玻璃展示柜（电视上方吊柜）应已取消');
  assert(!pcObjs.some(o => o.name.startsWith('灯带：电视矮柜台面后沿') || o.name.startsWith('灯带：电视凹槽背光')), '洗格栅的台面后沿灯带、凹槽背光应已取消');
  const tvu = pcObjs.find(o => o.name.startsWith('电视上方木龛'));
  assert(tvu, 'PC 方案应有电视上方木龛 + 闭门顶柜');
  assert(!tvu.parts.some(q => q.mat === '玻璃'), '电视上方不应再有玻璃门');
  assert(tvu.parts.some(q => q.mat === '橡木') && tvu.parts.some(q => q.mat === '吊柜浅灰') && !tvu.parts.some(q => q.mat === '艺术漆'), '电视上方应是橡木龛 + 发展商吊柜浅灰顶柜（12-14 中午起）');
  // 12-14 下午用户嫌左右不对称：开放木龛做到墙端 2125（和矮柜两头齐），2300 以上的顶柜仍到 1830 给冷气让位
  const oakMaxY = Math.max(...tvu.parts.filter(q => q.mat === '橡木').map(q => q.box[4]));
  assert(oakMaxY === 2125 - 18, '开放木龛应做到墙端（走廊端侧板 18 内侧 2107），实际 ' + oakMaxY);
  assert(Math.max(...tvu.parts.filter(q => q.box[2] >= 2300).map(q => q.box[4])) === 1830, '2300 以上的闭门顶柜应仍到 1830');
  const strip = pcObjs.find(o => o.name.startsWith('灯带：电视上方木龛'));
  assert(strip, '电视上方木龛应有顶板底灯带');
  assert(pcObjs.some(o => o.name.startsWith('灯带：电视龛四角') && o.parts.length === 4), '电视龛四个内角应各有一条灯带');
  // 12-13 深夜书房加天花灯（用户：「加」）
  // 12-15 凌晨回家角改「拖鞋搁板 + 随手台 + 洞洞板」（用户「就放点拖鞋 小物件 HomeView」「入户门右边的墙，是不是可以搞个洞洞板 可以挂外套」）
  const bbOf = (o) => o.parts.reduce((m, q) => [Math.min(m[0], q.box[0]), Math.min(m[1], q.box[1]), Math.min(m[2], q.box[2]), Math.max(m[3], q.box[3]), Math.max(m[4], q.box[4]), Math.max(m[5], q.box[5])], [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]).map(Math.round);
  ['钥匙龛', '换鞋搁板', '灯带：钥匙龛'].forEach((n) => assert(!pcObjs.some(o => o.name.startsWith(n)), '回家角改版后不应再有「' + n + '」'));
  assert(!pcObjs.some(o => o.name.startsWith('回家角') && o.name.includes('挂衣杆')), '回家角改版后不应再有挂衣杆');
  const shelf = pcObjs.find(o => o.name.startsWith('回家角 拖鞋搁板'));
  const ctab = pcObjs.find(o => o.name.startsWith('回家角 随手台'));
  assert(shelf && ctab, '回家角应有拖鞋搁板、随手台');
  // 12-15 上午洞洞板挪到门后（用户「洞洞板能否转移到大门和鞋柜夹着的那个墙上，这样开门时可以把洞洞板挡住」，选「靠鞋柜那头，门开75°」）
  assert(!pcObjs.some(o => o.name.startsWith('回家角 洞洞板')), '回家角不应再有洞洞板（12-15 上午挪到门后）');
  const peg = pcObjs.find(o => o.name.startsWith('入户洞洞板'));
  assert(peg, '门后（大门和鞋柜之间那段墙）应有入户洞洞板');
  assert.deepStrictEqual(bbOf(shelf), [6600, 3640, 160, 6900, 4040, 200], '拖鞋搁板应是 400×300、离地 160–200');
  assert.deepStrictEqual(bbOf(ctab), [6700, 3640, 810, 6900, 4040, 930], '随手台应是 400×200、810–930');
  const bench = pcObjs.find(o => o.name.startsWith('卡座'));
  assert.strictEqual(bbOf(ctab)[5], bbOf(bench)[5], '随手台台面应和卡座靠背顶一样高（930）');
  [shelf, ctab].forEach((o) => {
    const pts = o.parts[0].poly;
    assert(pts && pts.length > 8 && !pts.some(([x, y]) => x === bbOf(o)[0] && (y === 3640 || y === 4040)), o.name.slice(0, 10) + ' 朝外两角应是圆角，不是直角');
  });
  const board = peg.parts.find(q => q.mat === '橡木');   // 12-16 跟客厅小件改烟熏橡木（原浅橡木）
  // 12-15 下午用户「大门后的洞洞板 是不是可以大一点 居中」：600×1200 对那段墙（鞋柜 5850–入户墙 6900）居中
  assert.deepStrictEqual(board && Array.from(board.box), [6075, 5287, 900, 6675, 5305, 2100], '门后洞洞板应是 600×1200：x 6075–6675（对 5850–6900 居中）、900–2100、板面 y 5287');
  assert.strictEqual(board.box[0] + board.box[3], 5850 + 6900, '门后洞洞板应对那段墙居中');
  const hooks = peg.parts.filter(q => q.mat === '古铜');
  assert(hooks.length === 3 && hooks.every(q => q.box[0] >= 6075 && q.box[3] <= 6675 && q.box[4] === 5287), '门后洞洞板上三只古铜挂钩，都在板宽里、朝客厅那边伸出');
  const coatHooks = hooks.filter(q => q.box[5] >= 1900);
  assert(coatHooks.length === 2 && coatHooks.every(q => q.box[5] - 50 - 700 > 1100), '挂外套的两只钩要高到衣长 70 cm 的下摆过门把手（约 1000）');
  // 12-15 用户「进门的鞋柜是不是顶着天花板的 你看看YouTube视频」：示范单位是到顶高柜 ⇒ 模型改通顶；4U 量外套挂起来实宽 471–523（钩两边各约 230–270）⇒ 外套钩离柜侧板 ≥ 260
  const shoe = pcObjs.find(o => o.name.startsWith('入口鞋柜'));
  assert(shoe && bbOf(shoe)[5] === 3000 && bbOf(shoe)[3] === 5850, '入口鞋柜应通顶（到 3000）、门那侧在 x 5850');
  assert(coatHooks.every(q => (q.box[0] + q.box[3]) / 2 - 5850 >= 260), '外套钩离通顶鞋柜侧板应 ≥ 260（外套半宽约 250），外套不蹭柜');
  const bagHook = hooks.find(q => q.box[5] < 1900);
  assert(bagHook && (bagHook.box[0] + bagHook.box[3]) / 2 - 5850 >= 150, '包钩离鞋柜侧板 ≥ 150（30 宽的包不顶柜）');
  const door = windowObject.HK69C.shell.doors.find(d => d.name === '入户门');
  const dAng = Math.acos(door.open[0] * door.closed[0] + door.open[1] * door.closed[1]) * 180 / Math.PI;
  assert(Math.abs(dAng - 75) < 0.5, '入户门应限位开到 75°，实际 ' + dAng.toFixed(1));
  coatHooks.forEach(q => {
    const sAlong = (6900 - (q.box[0] + q.box[3]) / 2) / Math.sin(dAng * Math.PI / 180);   // 沿门扇离合页（钩的 x 投到门扇上）
    const gap = 5325 - 5275 - 45 + sAlong * Math.sin((90 - dAng) * Math.PI / 180);
    assert(gap - 38 >= 140, '大门停在 75° 时，外套钩处门扇离洞洞板面应 ≥ 140（外套中间厚约 150–190，门轻压可接受），实际 ' + Math.round(gap - 38));
  });
  {
    const sA = (6900 - board.box[3]) / Math.sin(dAng * Math.PI / 180);
    const gapEnd = 5325 - 5275 - 45 + sA * Math.sin((90 - dAng) * Math.PI / 180) - 38;
    assert(gapEnd >= 20, '大门停在 75° 时，洞洞板合页那头离门扇应 ≥ 20（再宽就顶门），实际 ' + Math.round(gapEnd));
    assert(board.box[0] >= 6900 - 900 * Math.sin(dAng * Math.PI / 180), '门停 75° 时整块洞洞板应在门扇后面（门边 x ≈ 6031）');
  }
  assert(pcObjs.some(o => o.name.startsWith('门吸')), '大门限位要有门吸');
  assert(!JSON.stringify(windowObject.HK69C.furniture).includes('洞洞板 40×90'), '3D 标注不应还写「门后洞洞板 40×90」（12-15 下午改 60×120）');
  assert(!(fur.conflicts || []).some(c => /入户洞洞板|门吸|HomeView/.test(c.a + c.b)), '门后洞洞板、门吸、HomeView 不应和门扇开启范围或别的家具冲突');
  const eaAll = pcObjs.filter(o => o.name.startsWith('回家角'));
  assert(Math.max(...eaAll.map(o => bbOf(o)[5])) <= 2100, '回家角最高到 2100（和门顶齐），上面刷墙');
  const hv = pcObjs.find(o => o.name.startsWith('HomeView'));
  const hvb = bbOf(hv);
  assert(hv.name.includes('壁挂') && hvb[3] === 6900 && hvb[0] >= 6860 && hvb[1] >= 3640 && hvb[4] <= 4040 && (hvb[2] + hvb[5]) / 2 === 1450 && hvb[2] > 930,
    'HomeView 应改壁挂贴回家角墙（屏幕中心 1450、在随手台面以上），实际 ' + hvb);
  const detE = JSON.parse(fs.readFileSync(path.join(root, 'sketchup/hk69c_detail.json'), 'utf8')).models['det-entry'];
  assert(!detE.some(m => m[0] === 'mesh' || /钥匙龛|换鞋搁板/.test(m[1])), 'det-entry 不应再有钥匙龛 / 换鞋搁板');
  assert(!detE.some(m => /^回家角 洞洞板/.test(m[1])), 'det-entry 回家角不应再有洞洞板');
  assert(detE.filter(m => /^入户洞洞板 孔/.test(m[1])).length > 100, 'det-entry 门后洞洞板应有孔');
  {
    const dHooks = detE.filter(m => /^入户挂钩 \d+$/.test(m[1]));
    const fHooks = Array.from(peg.parts.filter(q => q.mat === '古铜'), q => (q.box[0] + q.box[3]) / 2).sort();
    assert(dHooks.length === 3 && dHooks.every(m => m[3][0] >= 6075 && m[3][3] <= 6675), 'det-entry 三只挂钩都应在洞洞板宽里（12-15 下午板居中后包钩曾漏改、飘在墙上）');
    assert.deepStrictEqual(dHooks.map(m => (m[3][0] + m[3][3]) / 2).sort(), fHooks, 'det-entry 挂钩位置应和 gen_furniture 的 EPPEG 一致：' + JSON.stringify([dHooks.map(m => m[3]), fHooks]));
  }
  assert(detE.some(m => /^回家角 13A/.test(m[1])), 'det-entry 随手台上方墙上应有 13A＋USB-C 面板');
  const elevSrc = fs.readFileSync(path.join(root, 'sketchup/build_elev.rb'), 'utf8');
  // 12-15 凌晨改 build_elev.rb 漏了行末逗号：SketchUp 的 -RubyStartup 遇到语法错误不报错、日志一行不写，只表现为 150 秒超时 ⇒ 这里先用系统 ruby 查语法
  {
    const { execFileSync } = require('child_process');
    let rubyOk = true;
    try { execFileSync('ruby', ['-v'], { stdio: 'ignore' }); } catch (e) { rubyOk = false; }
    if (rubyOk) fs.readdirSync(path.join(root, 'sketchup')).filter((f) => /^build_.*\.rb$/.test(f)).forEach((f) => {
      try { execFileSync('ruby', ['-c', path.join(root, 'sketchup', f)], { stdio: 'pipe' }); } catch (e) { assert.fail(f + ' Ruby 语法错误：' + String(e.stderr).split('\n')[0]); }
    });
  }
  assert(/7 => '回家角宽 400[^\n]*洞洞板挪到门后/.test(elevSrc) && /'7', 'E2-⑧', '回家角墙上/.test(elevSrc), '立面 E2 图注、点位表第 7 项应写洞洞板挪到门后、HomeView 壁挂');
  assert(/5 => '门后洞洞板 600×1200/.test(elevSrc) && /6 => '门吸/.test(elevSrc) && /大门限位开到 75°/.test(elevSrc), '立面 E8 应画门后洞洞板、门吸和 75° 限位');
  assert(!/钥匙龛里/.test(elevSrc), '立面里不应再写「钥匙龛里」');
  const rnd = fs.readFileSync(path.join(root, 'sketchup/build_render.rb'), 'utf8');
  assert(/回家角\\ 拖鞋搁板 回家角\\ 随手台 回家角\\ 洞洞板 入户洞洞板/.test(rnd), '渲染应去掉回家角两件和门后洞洞板的网页近似、用 det-entry');
  assert(/rotation\(pt\(6900, 5275, 0\), Geom::Vector3d.new\(0, 0, 1\), 75.degrees\)/.test(rnd), '渲染里关大门要转回 75°（限位后壳体门扇画在 75°）');
  assert(/start_with\?\('入口鞋柜'\)[\s\S]{0,300}门扇-浅灰米/.test(rnd), '渲染导出时入口鞋柜柜身要换成和门扇同色（示范单位通顶柜和大门同色）');
  const brl = pcObjs.find(o => o.name.startsWith('书房吸顶灯'));
  assert(brl, 'PC 方案应有书房吸顶灯');
  assert.strictEqual(JSON.stringify(Array.from(brl.parts[0].box, Math.round)), '[3100,800,2940,3550,1250,3000]', '书房吸顶灯应在 (3325, 1025)、Ø450、贴天花');
  // 12-14 下午用户「24寸显示器 采纳」：六屏 24 吋，中列正对、两侧内转 35°，全在桌面窗端到书架之间；双立杆不露出屏顶；吊柜门墙色浅灰
  const six = pcObjs.find(o => o.name.startsWith('六屏'));
  assert(six && six.name.includes('24 吋'), 'PC 方案六屏应是 24 吋');
  const scr = six.parts.filter(q => q.mat === '黑');
  assert.strictEqual(scr.length, 6, '六屏应有 6 块屏');
  const sy0 = Math.min(...scr.map(q => q.box[1])), sy1 = Math.max(...scr.map(q => q.box[4]));
  assert(sy0 >= 250 && sy1 <= 1755 - 20, `六屏应在桌面窗端（250）到书架（1755）之间、离书架至少 20（现 ${sy0}–${sy1}）`);
  assert(scr.filter(q => q.poly).length === 4, '左右两列（4 块）应是斜放的多边形');
  const sTop = Math.max(...scr.map(q => q.box[5]));
  const pTop = Math.max(...six.parts.filter(q => q.box[5] - q.box[2] > 500).map(q => q.box[5]));
  assert(pTop < sTop, `立杆顶 ${pTop} 应低于上排屏顶 ${sTop}`);
  const brc = pcObjs.find(o => o.name.startsWith('桌上方吊柜'));
  assert(brc && brc.parts[0].mat === '吊柜浅灰', '书房桌上方吊柜门应是墙色浅灰（12-14 下午）');
  const brLed = pcObjs.find(o => o.name.startsWith('灯带：书房吊柜底'));
  assert(brLed && brLed.parts[0].box[3] <= 2125 + 40, '书房吊柜底灯带应贴墙（屏幕背光）');
  // 12-13 深夜三道室内门补门框（用户：「补」）
  const frames = windowObject.HK69C.shell.frames || [];
  assert.strictEqual(frames.length, 8, '门框应有 8 块（入户门 + 书房、主人房、浴室各两边）');
  ['书房 门框', '主人房 门框', '浴室 门框'].forEach(k => assert.strictEqual(frames.filter(f => f.name.startsWith(k)).length, 2, k + '应有两边'));
  assert(!frames.some(f => f.name.startsWith('主人房门')), '门框名不能以「主人房门」开头（渲染导出会按前缀去掉）');
  assert(!pcObjs.some(o => o.name.startsWith('灯带：电视墙格栅顶')), '格栅顶灯带应已取消（12-14 起没有格栅了）');
  // 12-14 上午用户「门顶柜不要了」：入户门顶吊柜整件取消（12-13 下午改过木门，见 git 历史 2849f09）
  assert(!pcObjs.some(o => o.name.includes('门顶吊柜')), '入户门顶吊柜应已取消');
  // 12-14：电视上方顶柜窗端贴帘盒（2700 起凸出约 2 m），留 40 固定收口板，靠窗那扇门才开得到 90°
  assert(tvu.name.includes('收口板 40'), '电视上方顶柜窗端应留 40 收口板');
  // 沙发上方吊柜撤掉后，入户墙三张画回到 1.3–2.5 m
  const zmin = o => Math.min(...o.parts.map(q => q.box[2]));
  const zmax = o => Math.max(...o.parts.map(q => q.box[5]));
  const posters = pcObjs.filter(o => o.name.startsWith('挂画') && o.parts.some(q => q.box[0] >= 6800));
  assert(posters.length === 3, '入户墙应有三张挂画，实际 ' + posters.length);
  // 12-14 中午（美学意见第 5 条）：古铜细框 12 + 白卡纸 60，画芯 600×1200 整体抬 50 到 1.35–2.55 m，外框 1278–2622
  posters.forEach(o => assert(zmin(o) === 1278 && zmax(o) === 2622, '入户墙挂画外框应在 1278–2622：' + o.name + ' ' + zmin(o) + '–' + zmax(o)));
  posters.forEach(o => {
    const art = o.parts.find(q => q.mat === '画芯');
    assert(art && art.box[2] === 1350 && art.box[5] === 2550 && art.box[4] - art.box[1] === 600, '画芯应 600×1200、1.35–2.55 m：' + o.name);
    assert(o.parts.some(q => q.mat === '古铜') && o.parts.some(q => q.mat === '白') && !o.parts.some(q => q.mat === '黑'), '入户墙挂画应是古铜细框 + 白卡纸，不再是黑框：' + o.name);
  });
  // 12-13 深夜用户「电动沙发 2米就行了 跟餐桌墙椅隔点空间」：沙发 y 300–2300，卡座不动（2520 起），中间空 220；沙发上两张画、两块搁板对新中线 1300
  const ymin = o => Math.min(...o.parts.map(q => q.box[1]));
  const ymax = o => Math.max(...o.parts.map(q => q.box[4]));
  const sofa = pcObjs.find(o => o.name.startsWith('电动沙发'));
  assert(sofa && sofa.name.startsWith('电动沙发 2.00 m'), 'PC 方案沙发应是 2.00 m：' + (sofa && sofa.name));
  assert(ymin(sofa) === 300 && ymax(sofa) === 2300, '沙发应占 y 300–2300：' + ymin(sofa) + '–' + ymax(sofa));
  const bq = pcObjs.find(o => o.name.startsWith('卡座'));
  assert(bq && ymin(bq) - ymax(sofa) === 220, '沙发门端到卡座应空 220：' + (bq && ymin(bq) - ymax(sofa)));
  const sp = posters.filter(o => o.name.includes('沙发上方')).map(o => (ymin(o) + ymax(o)) / 2).sort((x, y) => x - y);
  assert(sp.length === 2 && (sp[0] + sp[1]) / 2 === 1300, '沙发上两张画应对沙发中线 1300：' + sp.join(' / '));
  const shelves = pcObjs.filter(o => o.name.startsWith('后环绕搁板')).map(o => [ymin(o), ymax(o)]).sort((x, y) => x[0] - y[0]);
  assert(shelves.length === 2 && shelves[0][0] === 325 && shelves[1][1] === 2275, '两块后环绕搁板应在沙发两端正上方（y 325 / 2275）：' + JSON.stringify(shelves));
  // 12-13 傍晚用户「空调位置你得画上」：三台冷气室内机按示范单位位置画进 PC 方案，柜子给它让位
  const acs = pcObjs.filter(o => o.name.startsWith('冷气室内机'));
  assert(acs.length === 3, 'PC 方案应有三台冷气室内机，实际 ' + acs.length);
  assert(!acs.some(o => o.name.includes('推定位置')), 'PC 方案不应混进 V7 那台推定位置的冷气');
  const bb = o => [0, 1, 2].map(i => Math.min(...o.parts.map(q => q.box[i]))).concat([3, 4, 5].map(i => Math.max(...o.parts.map(q => q.box[i]))));
  const ov = (a, b) => [0, 1, 2].every(i => Math.min(a[i + 3], b[i + 3]) - Math.max(a[i], b[i]) > 0.5);
  const acL = acs.find(o => o.name.includes('客厅')), acR = acs.find(o => o.name.includes('书房')), acM = acs.find(o => o.name.includes('主人房'));
  assert(acL && acR && acM, '三台冷气应分别在客厅、书房、主人房');
  const bL = bb(acL);
  assert(bL[0] === 4250 && bL[4] <= 3000 && bL[1] < 2125, '客厅冷气应贴走廊口门楣客厅面（x 4250），厨房那头不过走廊口（y ≤ 3000），往电视墙这边伸');
  const tvw = pcObjs.find(o => o.name.startsWith('电视墙'));
  const ap = fur.objects.find(o => o.name.startsWith('吸顶 AP'));
  assert(tvw && ap, '应找到电视墙、吸顶 AP');
  assert(!tvw.parts.some(q => q.mat === '橡木') && tvw.parts.filter(q => q.mat === '艺术漆').length === 6, '电视墙应是艺术漆假墙（6 块），不再有木格栅');
  assert(bb(tvw)[0] === 4250 && bb(tvw)[3] === 4400, '假墙应是 x 4250–4400（厚 150）');
  const tv = pcObjs.find(o => o.name.startsWith('83 吋电视'));
  const tb = tv && tv.parts[0].box;
  assert(tb && tb[4] - tb[1] === 1846 && tb[3] === 4400 && tb[2] === 630, '83 吋电视应宽 1846、屏面和假墙面齐平（x 4400）、底边 630');
  assert(tb[1] - 35 >= 200 && tb[4] + 35 <= 2125, '电视龛（电视四周各大 35）应在窗帘位 200 和墙端 2125 之间');
  // 12-15 下午（外部点评 P0，用户「两个 P0 都试一下」）：龛四周余量 35 → 20，两边留墙从 5 / 4 加到约 20（走廊端外转角要能收边）
  const nb = tvw.parts.find(q => q.mat === '深灰').box;
  assert(nb[1] - 200 >= 15 && 2125 - nb[4] >= 15 && nb[1] === tb[1] - 20 && nb[4] === tb[4] + 20, '电视龛应比电视两边各大 20、两边留墙都 ≥ 15，实际龛 ' + nb[1] + '–' + nb[4]);
  // 同一份点评的书房 P0：桌下全进深腿位原来 410（UPS 730 到 T630 1140），主机、UPS 往窗端靠、T630 和机架往门端挪 70 ⇒ ≥ 500
  const ups = pcObjs.find(o => o.name.startsWith('UPS')), t630 = pcObjs.find(o => o.name.startsWith('T630')), rack = pcObjs.find(o => o.name.startsWith('机架层'));
  assert(ups && t630 && rack && bb(t630)[1] - bb(ups)[4] >= 500, '书房桌下全进深腿位（UPS 到 T630）应 ≥ 500，实际 ' + (t630 && ups ? bb(t630)[1] - bb(ups)[4] : '?'));
  assert(2020 - bb(t630)[4] >= 100 && bb(rack)[1] === bb(t630)[1], 'T630 背后到门端侧板应留 ≥ 100 排风，机架跟着 T630 走');
  const cab = pcObjs.find(o => o.name.startsWith('悬空电视矮柜'));
  assert(cab && cab.parts.some(q => q.mat === '洞石') && cab.parts.filter(q => q.mat === '橡木').length > 50, '悬空矮柜应是洞石台面 + 细竖格栅');
  assert(bb(cab)[2] === 200, '悬空矮柜应离地 200');
  // 12-14 中午用户逐条批美学意见（「1. 可以 2. 好的 都统一发展商这个色系 3.好 4. 好 5.可以 678ok」）
  assert(!pcObjs.some(o => o.name.startsWith('灯带：电视矮柜底')), '电视矮柜底灯带应已取消（第 3 条）');
  const dls = pcObjs.filter(o => o.name.startsWith('筒灯'));
  assert(dls.length === 6, '客厅应有 6 盏筒灯（第 3 条 4 盏 + 12-14 傍晚餐桌吊灯改筒灯 + 12-14 晚入户加一盏），实际 ' + dls.length);
  // 12-14 晚用户「入户加一盏筒灯吧」：门洞（离窗墙 4225–5325）中线、离入户墙 650
  const de = dls.find(o => o.name.includes('入户'));
  assert(de && Math.round(bb(de)[0] + bb(de)[3]) / 2 === 6250 && Math.round(bb(de)[1] + bb(de)[4]) / 2 === 4775, '入户筒灯应离入户墙 650、对门洞中线 y 4775');
  // 12-14 傍晚用户「4 我觉得可以挂啊 灯罩倒是可以不要吧」：画照挂、吊灯取消，原出线改筒灯，离墙 650 和洗墙灯一条线、对桌心
  assert(!fur.objects.some(o => o.name.startsWith('餐桌吊灯')), '餐桌吊灯应已取消');
  const dd = dls.find(o => o.name.includes('餐桌'));
  assert(dd && Math.round(bb(dd)[0] + bb(dd)[3]) / 2 === 6250 && Math.round(bb(dd)[1] + bb(dd)[4]) / 2 === 3080, '餐桌筒灯应离入户墙 650、对桌心 y 3080');
  assert(pcObjs.some(o => o.name.startsWith('挂画 60×120 卡座上方')), '卡座上方那张画应照挂');
  // 12-14 傍晚书房窗定落地帘：帘盒 y 60–250、2700 到顶，收拢在窗东边实墙前（窗 x 2125–3525）
  const bc = fur.objects.find(o => o.name.startsWith('书房窗帘盒'));
  assert(bc && bc.parts.some(q => q.box[1] === 60 && q.box[4] === 250 && q.box[2] === 2700 && q.box[5] === 3000), '书房应有窗帘盒（离窗墙 60–250、2700 到顶）');
  assert(bc.parts.some(q => q.mat === '帘' && q.box[0] >= 3525 && q.box[4] < 250), '书房窗帘应收拢在窗东边实墙前、不碰吊柜'); 
  // 12-15 下午灯光评审（用户「按评审意见改」）：离墙 650 那条线上四盏嵌进 800 宽走线假天花带（底 2900），基础两盏仍明装贴楼板
  const fcb = fur.objects.find(o => o.name.startsWith('客厅走线假天花带 800 宽'));
  assert(fcb && bb(fcb)[0] === 6100 && bb(fcb)[3] === 6900 && bb(fcb)[2] === 2900 && bb(fcb)[1] === 220 && bb(fcb)[4] === 5325, '客厅应有沿入户墙 800 宽、底 2900、窗帘盒到大门的走线假天花带');
  assert(dls.filter(o => o.name.includes('嵌入假天花带')).length === 4 && dls.filter(o => o.name.includes('嵌入假天花带')).every(o => zmax(o) === 2900 && bb(o)[0] >= 6100), '洗墙、餐桌、入户四盏应嵌进假天花带（顶 2900）');
  assert(dls.filter(o => o.name.includes('基础')).every(o => zmax(o) === 3000 && o.name.includes('明装')), '基础两盏应仍明装贴楼板');
  assert(dls.filter(o => o.name.includes('洗墙')).every(o => o.name.includes('可调角 ≥30°')), '洗墙两盏应可调角 ≥30°');
  assert(dls.every(o => o.name.includes('2700 K')) && !dls.some(o => o.name.includes('偏约 5°')), '客厅灯一律 2700 K，餐桌灯直下不调角');
  assert(fur.objects.filter(o => o.name.startsWith('走线细线槽')).length === 2, '基础两盏各有一段细线槽接到假天花带');
  assert(dls.filter(o => o.name.includes('洗墙')).every(o => Math.round(bb(o)[0] + bb(o)[3]) / 2 === 6250), '两盏洗墙筒灯应离入户墙 650');
  assert(tvw.parts.every(q => q.mat === '艺术漆' || q.mat === '深灰'), '电视假墙应只有艺术漆面层和深灰龛底');
  const seam = tvu.parts.find(q => q.mat === '深灰' && Math.abs((q.box[2] + q.box[5]) / 2 - 2598) < 0.01 && q.box[4] - q.box[1] > 1000);
  assert(!seam && tvu.name.includes('四扇通高') && !tvu.name.includes('八扇'), '顶柜门 12-15 傍晚改四扇通高门，不该再有 2598 那道横缝');
  assert(bq.parts.some(q => q.mat === '卡座面料') && zmax(bq) === 930 && zmax(bq) === zmax(sofa), '卡座靠背应 930、和沙发齐，面料用「卡座面料」（第 6 条）');
  const ldy = fur.objects.find(o => o.name.startsWith('洗衣机格门'));
  assert(ldy && ldy.parts.length === 2 && ldy.parts.every(q => q.mat === '柜体' && q.box[3] === 4275), '洗衣机格、干衣机格应各有一扇门、门面齐台面前沿 4275、跟发展商厨柜同材质（第 1 条）');
  ['地台床', '书桌 定做', '桌上书架', '床头柜方案 A', '电竞洞洞板墙'].forEach(k => {
    const o = fur.objects.find(x => x.name.startsWith(k));
    assert(o && o.parts.some(q => q.mat === '浅橡木') && !o.parts.some(q => q.mat === '橡木'), k + ' 应改浅橡木（第 4 条）');
  });
  // 12-14 下午用户发参考图「卧室衣柜按这个改」：上实下茶玻平开门，柜内深胡桃（「深木」），门面齐凹位口 3000，到顶
  assert(!fur.objects.some(o => o.name.startsWith('门后壁龛开放式立杆衣柜')), '开放式立杆衣柜应已换掉');
  const wr = pcObjs.find(o => o.name.startsWith('门后衣柜'));
  assert(wr, 'PC 方案主人房应有门后衣柜');
  const wrb = bb(wr);
  assert(wrb[0] === 0 && wrb[3] <= 2000 && wrb[1] === 2999.5 && wrb[4] === 3600 && wrb[5] === 3000, '衣柜应占满门后凹位 x 0–2000、y 3000–3600、到顶 3000（门面 3000，拉手开槽不凸出）');
  // 12-15 下午用户定稿「采用 B 方案简化版，保留西裤架」：下面三扇茶玻门改浅灰实心门、开槽嵌入式拉手，不做门篮
  assert(!wr.parts.some(q => q.mat === '茶玻' || q.mat === '古铜' && q.box[2] === 850), '衣柜下门应已不是茶玻、不再有凸出的古铜竖拉手');
  const lo = wr.parts.filter(q => q.mat === '吊柜浅灰' && q.box[2] === 32 && q.box[5] === 2376), up = wr.parts.filter(q => q.mat === '吊柜浅灰' && q.box[2] === 2382);
  assert(lo.length === 3 && up.length === 3, '衣柜应有上下各三扇吊柜浅灰实心门');
  lo.forEach(g => assert(up.some(u => u.box[0] === g.box[0] && u.box[3] === g.box[3]), '上下门应对齐'));
  assert(wr.parts.filter(q => q.mat === '深灰' && q.box[2] === 850 && q.box[1] < 3000).length === 3, '三扇下门应各有一条开槽拉手');
  assert(wr.parts.some(q => q.mat === '古铜' && q.box[2] === 1085), '西裤架应保留');
  assert(wr.parts.some(q => q.mat === '深木') && !wr.parts.some(q => q.mat === '石纹' || q.mat === '浅橡木' || q.mat === '玻璃'), '衣柜柜内应是深胡桃（深木），没有石纹、浅橡木、发光玻璃层板');
  const md = windowObject.HK69C.shell.doors.find(d => d.name === '主人房门');
  assert(md && Math.abs(Math.atan2(md.open[1], md.open[0]) * 180 / Math.PI + 170) < 0.5, '主人房门应限位开到 80°');
  ['矮柜', '方桌', '卡座'].forEach(k => {
    const o = pcObjs.find(x => x.name.includes(k) && (x.name.startsWith('悬空电视矮柜') || x.name.startsWith('方桌') || x.name.startsWith('卡座')));
    assert(o && o.parts.some(q => q.mat === '橡木'), k + ' 应仍是烟熏橡木（客厅小件）');
  });
  // 12-17 网页 3D 配色对齐效果图定稿：橡木 = 烟熏橡木 #786753，布艺 = 沙发灰褐丝绒（不再是 V7 的绿），卡座面料 #8f8072，床屏深棕
  {
    const rgb = (src => { const m = src.match(/var RGB = \{([\s\S]*?)\n  \};/); const o = {}; m[1].replace(/'([^']+)':\s*\[(\d+),\s*(\d+),\s*(\d+)/g, (_, k, r, g, b) => { o[k] = [+r, +g, +b]; }); return o; })(read('app.js'));
    assert.deepStrictEqual(rgb['橡木'], [120, 103, 83], '橡木应是烟熏橡木 #786753（12-16 定）');
    assert.deepStrictEqual(rgb['卡座面料'], [143, 128, 114], '卡座面料应是 V-Ray 定稿 #8f8072');
    assert.deepStrictEqual(rgb['床屏面料'], [93, 67, 56], '床屏应是深棕 #5d4338');
    ['布艺', '布艺深'].forEach(k => assert(rgb[k] && rgb[k][0] > rgb[k][1] && rgb[k][1] > rgb[k][2], k + ' 应是灰褐（R>G>B），不能是绿色'));
    const used = new Set(); fur.objects.forEach(o => o.parts.forEach(q => used.add(q.mat)));
    used.forEach(m => assert(rgb[m], '材质「' + m + '」在 app.js 颜色表里没有'));
    assert(peg.parts.some(q => q.mat === '橡木') && !peg.parts.some(q => q.mat === '浅橡木'), '门后洞洞板应是烟熏橡木（12-16）');
    const vanity = fur.objects.find(o => o.name.startsWith('浴室 洗手盆柜'));
    assert(vanity && vanity.parts.some(q => q.mat === '木纹胶板') && !vanity.parts.some(q => q.mat === '橡木'), '浴室发展商洗手盆柜应是木纹胶板，不跟客厅烟熏橡木');
    fur.objects.filter(o => o.name.startsWith('餐椅')).forEach(o => assert(o.parts.filter(q => q.mat !== '深灰').every(q => q.mat === '卡座面料'), o.name.slice(0, 6) + ' 面料应同卡座'));
    const hb = fur.objects.find(o => o.name.startsWith('床头软包床屏'));
    assert(hb && hb.parts.every(q => q.mat === '床屏面料'), '床屏应用「床屏面料」');
  }
  [tvw, tvu, strip, ap].forEach(o => acs.forEach(a => o.parts.forEach(q => a.parts.forEach(r =>
    assert(!ov(q.box, r.box), a.name.slice(0, 9) + ' 不应和 ' + o.name.slice(0, 8) + ' 重叠')))));
  // 12-14 下午开放木龛做到墙端、伸进冷气底下：侧向 50 只量 2300 以上的闭门顶柜；木龛顶板离机底至少 250
  const tvuTop = tvu.parts.filter(q => q.box[2] >= 2300);
  assert(bL[1] - Math.max(...tvuTop.map(q => q.box[4])) >= 50, '电视上方顶柜走廊端应离客厅冷气至少 50');
  assert(bL[2] - Math.max(...tvu.parts.filter(q => q.box[2] < 2300 && q.box[4] > bL[1]).map(q => q.box[5])) >= 250, '伸进冷气底下的木龛顶板应离机底至少 250');
  // 12-13 晚用户「书房不放了，榻榻米床坐台床下面的储物空间应该够了」：门顶柜取消
  assert(!fur.objects.some(o => o.name.startsWith('门顶柜')), '书房门顶柜应已取消');
  assert(bb(acM)[4] - bb(acM)[1] <= 875, '主人房冷气按门洞放得下的宽度画（≤ 875）');
  // 12-13 傍晚用户「卧室要做个有氛围感的台灯  别放床头柜上」：台灯在窗台上（y < 0），不在床头搁板上
  const lamp = pcObjs.find(o => o.name.startsWith('台灯'));
  assert(lamp, 'PC 方案主人房应有台灯');
  assert(Math.max(...lamp.parts.map(q => q.box[4])) <= 0 && zmin(lamp) === 380, '台灯应放在主人房窗台上（窗台面 380）');
  // 12-15 下午灯光评审（用户「按评审意见改」）：主人房不装顶灯，上照壁灯在挂画正上方；窗洞双层卷帘；投影机在床头搁板；背板做高藏线
  const upl = pcObjs.find(o => o.name.startsWith('上照壁灯 1200'));
  const mpic = pcObjs.find(o => o.name.startsWith('挂画 120×60 床头上方'));
  assert(upl && zmin(upl) === 2200 && zmin(upl) - zmax(mpic) === 150 && bb(upl)[1] === bb(mpic)[1] && bb(upl)[4] === bb(mpic)[4] && bb(upl)[0] === 0, '上照壁灯应在床头挂画正上方、同宽、灯底 2200（比画顶高 150）');
  assert(upl.parts.some(q => q.mat === '灯带' && q.box[2] >= zmax(upl) - 2), '上照壁灯的发光面应朝上（灯顶）');
  assert(!fur.objects.some(o => o.tag && o.tag.startsWith('新') && /主人房.*(吸顶|顶灯)|顶灯.*主人房/.test(o.name) && !o.name.includes('不装顶灯')), '主人房不应有顶灯');
  const rbl = pcObjs.find(o => o.name.startsWith('主人房窗洞卷帘'));
  assert(rbl && Math.max(...rbl.parts.map(q => q.box[4])) <= -100 && Math.min(...rbl.parts.map(q => q.box[1])) >= -190 && zmax(rbl) === 2500, '主人房应有窗洞卷帘（贴玻璃、在窗楣底 2500 下）');
  assert(Math.min(...lamp.parts.map(q => q.box[1])) >= Math.max(...rbl.parts.map(q => q.box[4])), '台灯应在卷帘前面（室内那侧）');
  const pj = pcObjs.find(o => o.name.startsWith('投影机（过道侧床头搁板'));
  assert(pj && zmin(pj) === 625 && bb(pj)[1] >= 1870 && bb(pj)[4] <= 2260 && bb(pj)[0] >= 18 && bb(pj)[3] <= 268, '投影机应放在过道侧床头搁板上（面高 625）');
  const bbd = pcObjs.find(o => o.name.startsWith('床头柜方案 A'));
  assert(bbd.parts.some(q => q.box[0] === 0 && q.box[5] === 2260 && Math.abs(zmax(upl) - 2260) <= 2), '床头木背板应做高到上照壁灯顶（西墙结构墙不开槽，线从背板后走）');
  // 12-15 下午用户「床头阅读灯，和走廊夜灯点位 都要」
  const rls = pcObjs.filter(o => o.name.startsWith('床头阅读灯'));
  const hbd = pcObjs.find(o => o.name.startsWith('床头软包床屏'));
  assert.strictEqual(rls.length, 2, '床头阅读灯应有两盏');
  rls.forEach((o) => {
    const b = bb(o), lit = o.parts.filter(q => q.mat === '灯带');
    assert(zmin(o) === zmax(hbd) && b[0] >= 0 && b[3] <= 300, o.name.slice(0, 12) + ' 应装在软包床屏顶沿、灯头伸到床面上方（不打西墙）');
    assert(b[4] <= bb(mpic)[1] || b[1] >= bb(mpic)[4], o.name.slice(0, 12) + ' 应在挂画两边、不挡画');
    assert(lit.length === 1 && lit[0].box[5] <= Math.min(...o.parts.filter(q => q.mat !== '灯带' && q.box[0] > 100).map(q => q.box[2])) && lit[0].box[2] > 570 + 600, o.name.slice(0, 12) + ' 的出光面应在灯头底、朝下照书');
  });
  const ry = rls.map(o => (bb(o)[1] + bb(o)[4]) / 2).sort((x, y) => x - y);
  assert(ry[0] < 10 + 915 && ry[1] > 915 && Math.abs((bb(mpic)[1] - ry[0]) - (ry[1] - bb(mpic)[4])) <= 1, '两盏阅读灯应一边一个枕头、对挂画左右对称');
  // 12-15 傍晚「01-07开工」：阅读灯伸出 150、离投影光束近边 ≥50；线槽改端盖；搁板缩到 2260；卷帘加侧轨；衣柜抽屉两侧垫板
  rls.forEach(o => assert(bb(o)[3] <= 150 + 22, o.name.slice(0, 12) + ' 往床里伸不应超过 150'));
  const beamX = 150 + (415 - 150) * (1423 - 725) / (3000 - 725);
  assert(beamX - Math.max(...rls.map(o => bb(o)[3])) >= 50, '阅读灯头离投影光束近边应 ≥50');
  const cap = pcObjs.find(o => o.name.startsWith('壁灯端盖 325'));
  assert(cap && !pcObjs.some(o => o.name.startsWith('壁灯走线细线槽')), '壁灯旁的明线槽应改成端盖');
  assert.deepStrictEqual([bb(cap)[1], bb(cap)[4], bb(cap)[2], bb(cap)[5]], [bb(upl)[4], 1850, zmin(upl), 2260], '端盖应从灯尾接到木背板、和灯体同高');
  assert(bb(cap)[3] < bb(upl)[3], '端盖应比灯体薄');
  assert(Math.max(...bbd.parts.filter(q => q.box[5] === 625).map(q => q.box[4])) === 2260, '床头搁板端头应缩到 2260（离衣柜西门开 90° 的门边 38）');
  assert(rbl.name.includes('侧轨') && rbl.parts.filter(q => q.box[5] - q.box[2] > 1500).length === 2, '主人房卷帘应有两条侧轨');
  const dws = wr.parts.filter(q => q.mat === '深木' && Math.abs(q.box[4] - q.box[1] - 18) < 0.01 && q.box[5] - q.box[2] > 100 && q.box[5] - q.box[2] < 250);
  assert(dws.length === 7 && dws.every(q => q.box[0] >= 48 + 30 - 0.01 || q.box[0] > 700) && dws.every(q => q.box[3] <= 1429 - 30 + 0.01 || (q.box[0] > 1440 && q.box[3] <= 1977 - 30 + 0.01)), '衣柜七个抽屉靠侧板那边都要让开 30 垫板');
  const nl = pcObjs.find(o => o.name.startsWith('走廊夜灯'));
  const nlb = nl && bb(nl);
  assert(nl && nlb[1] === 2125 && nlb[4] - nlb[1] <= 5 && nlb[0] >= 2460 && nlb[3] <= 3320, '走廊夜灯应嵌在主人房门和书房门之间那段墙的走廊面（y 2125、x 2460–3320）');
  assert(Math.abs((nlb[2] + nlb[5]) / 2 - 300) <= 1 && nl.parts.some(q => q.mat === '灯带'), '走廊夜灯应在离地 300 的低位、有出光面');
}
assert(elements.clearances.innerHTML.includes('1,130'), 'PC 净距应包含 MBR 走道 1,130 mm（地台抽屉面到衣柜门面，12-14 下午衣柜门面挪到凹位口 3000）');
assert(elements.conflicts.innerHTML.includes('无碰撞'), 'PC 方案应显示无碰撞');

function visibleCount() {
  let count = 0;
  app.scene.traverse((object) => {
    if (!object.isMesh && !object.isSprite) return;
    let node = object, visible = true;
    while (node && node !== app.scene) {
      if (!node.visible) { visible = false; break; }
      node = node.parent;
    }
    if (visible) count++;
  });
  return count;
}
const pcVisible = visibleCount();
assert(pcVisible > 100, 'PC 方案可见对象太少：' + pcVisible);

/* ---------------- 切到 V7，再切回 PC ---------------- */

variants[1].onclick();
assert.strictEqual(app.variant, 'V7', '点击后应切到 V7');
assert.strictEqual(variants[1].attrs['aria-pressed'], 'true', 'V7 方案按钮应按下');
assert(elements.clearances.innerHTML.includes('1,170'),
  'V7 净距应包含 MBR 地台前沿到挂区 1,170 mm');
assert(!elements.clearances.innerHTML.includes('1,250'), 'V7 不应显示 PC 的净距');
assert(elements.conflicts.innerHTML.includes('碰撞'), 'V7 应显示冲突提示');
assert(elements.conflicts.innerHTML.includes('书房门'), 'V7 冲突应点名书房门');
assert.notStrictEqual(visibleCount(), pcVisible, 'V7 的家具/线/标注可见集合应变化');

variants[0].onclick();
assert.strictEqual(app.variant, 'PC', '应能切回 PC');
assert(elements.conflicts.innerHTML.includes('无碰撞'), '切回 PC 后应显示无碰撞');

/* ---------------- 八个视角 ---------------- */

for (let i = 0; i < elements.views.children.length; i++) {
  elements.views.children[i].onclick();
  assert.strictEqual(app.currentView, i, '第 ' + (i + 1) + ' 个视角没有切过去');
  assert(elements.viewname.innerHTML.includes(app.views[i].name),
    '视角名没有更新：' + app.views[i].name);
  assert.strictEqual(app.state.cut, app.views[i].cut, '视角应带自己的剖切设置：' + app.views[i].name);
}
assert.strictEqual(app.groups.full.visible, true, '室内视角应显示完整层高');
elements.views.children[0].onclick();
assert.strictEqual(app.state.cut, true, '回到鸟瞰应恢复剖切');
// 键盘 1–8（12-13：按键一度只认 1–7，第 8 个视角按 8 没反应）
for (let i = 0; i < app.views.length; i++) {
  (listeners.keydown || []).forEach((fn) => fn({ key: app.views[i].k, target: { tagName: 'BODY' } }));
  assert.strictEqual(app.currentView, i, '按 ' + app.views[i].k + ' 应切到第 ' + (i + 1) + ' 个视角');
}
elements.views.children[0].onclick();

/* ---------------- 标签不出画面 ---------------- */
// 12-13：手机竖屏（画布约 375×420）上第 8 视角的门顶吊柜标签左半截被裁；锚点贴边时整条标签要留在画面里
{
  const aspect0 = app.camera.aspect;
  app.camera.aspect = 375 / 420;
  app.camera.updateProjectionMatrix();
  let shown = 0, shifted = 0;
  for (let i = 0; i < app.views.length; i++) {
    app.go(i, true);
    app.camera.lookAt(app.controls.target);   // 测试里的 OrbitControls 是假的，不会转相机
    app.camera.updateMatrixWorld();
    app.layoutLabels();
    const half = Math.tan(app.camera.fov * Math.PI / 360);
    app.groups.labels.children.filter((sp) => sp.visible).forEach((sp) => {
      const p = sp.position.clone().project(app.camera);
      const w = sp.scale.x / (half * app.camera.aspect), h = sp.scale.y / half;
      const l = p.x - w * sp.center.x, r = p.x + w * (1 - sp.center.x);
      const b = p.y - h * sp.center.y, t = p.y + h * (1 - sp.center.y);
      if (w < 2) assert(l >= -1.0001 && r <= 1.0001, '标签横向出画面：' + app.views[i].name + ' ' + l.toFixed(3) + '…' + r.toFixed(3));
      if (h < 2) assert(b >= -1.0001 && t <= 1.0001, '标签纵向出画面：' + app.views[i].name + ' ' + b.toFixed(3) + '…' + t.toFixed(3));
      shown++;
      if (sp.center.x !== 0.5 || sp.center.y !== 0.5) shifted++;
    });
  }
  assert(shown > 0 && shifted > 0, '窄屏下应有标签贴边被挪进画面（否则这项检查没测到东西）：显示 ' + shown + '、挪过 ' + shifted);
  app.camera.aspect = aspect0;
  app.camera.updateProjectionMatrix();
  app.go(0, true);
}

/* ---------------- 三个开关 ---------------- */

assert.strictEqual(elements.tWalls.attrs['aria-pressed'], 'true', '剖切开关默认应开');
elements.tWalls.onclick();
assert.strictEqual(app.state.cut, false, '剖切开关应能关');
assert.strictEqual(elements.tWalls.attrs['aria-pressed'], 'false', '剖切按钮状态应更新');
assert.strictEqual(app.groups.full.visible, true, '关剖切后应显示完整层高');
assert.strictEqual(app.groups.ceil.visible, true, '关剖切后应显示天花');
elements.tWalls.onclick();
assert.strictEqual(app.state.cut, true, '剖切开关应能再打开');

assert.strictEqual(elements.tLabels.attrs['aria-pressed'], 'true', '标注开关默认应开');
elements.tLabels.onclick();
assert.strictEqual(app.state.labels, false, '标注开关应能关');
assert.strictEqual(app.groups.labels.visible, false, '关闭标注后标注组应隐藏');
assert.strictEqual(elements.tLabels.attrs['aria-pressed'], 'false', '标注按钮状态应更新');

assert.strictEqual(elements.tCables.attrs['aria-pressed'], 'true', '预留线开关默认应开');
elements.tCables.onclick();
assert.strictEqual(app.state.cables, false, '预留线开关应能关');
assert.strictEqual(app.groups.cables.visible, false, '关闭预留线后线路组应隐藏');
assert.strictEqual(elements.tCables.attrs['aria-pressed'], 'false', '预留线按钮状态应更新');


/* ---------------- 效果图（12-13 加；01–08 对应 SketchUp 的 8 个场景，09 是另加的书房机位，10–15 是 12-14 加的；12-14 晚删了 D5 Lite，只剩 V-Ray） ---------------- */

assert.strictEqual(renders.shots.length, 16, '效果图应列 16 个机位（16 是 12-15 下午加的主人房·衣柜全开；01–08 对应 SketchUp 的 8 个场景，09 书房看洞洞板与挂画，10–15 是 12-14 加的主人房、书房机位）');
assert.strictEqual(renders.shots.map((s) => s.id).join(','), '01,02,03,04,05,06,07,08,09,10,11,12,13,14,15,16', '机位编号应是 01–16、按顺序');
// 12-14 晚删了旧的 D5 Lite；12-15 晚用户「D5现在就出」，D5 按新模型重出、作为 d5（傍晚）/ d5_am（上午）两套加回来，排在 V-Ray 三套后面
const ENGINE_ORDER = ['vray', 'vray_am', 'vray_pm', 'd5', 'd5_am'];
const ENGINE_NAME = { vray: '傍晚', vray_am: '上午', vray_pm: '下午', d5: 'D5 傍晚', d5_am: 'D5 上午' };
const engineKeys = renders.engines.map((e) => e.key);
const multi = renders.engines.length > 1;   // 12-15 起按时段分套：傍晚（vray）、上午（vray_am）、下午（vray_pm），再加 D5 两套
assert(engineKeys.every((k) => ENGINE_ORDER.includes(k)), '效果图只认这几套：' + ENGINE_ORDER.join('、') + '，实际 ' + engineKeys.join('、'));
assert.strictEqual(engineKeys.join(','), ENGINE_ORDER.filter((k) => engineKeys.includes(k)).join(','), '效果图各套应按 V-Ray 傍晚、上午、下午，再 D5 傍晚、上午 排');
assert.strictEqual(engineKeys[0], 'vray', '第一套应是 V-Ray 傍晚（最全的一套）');
if (multi) assert.strictEqual(renders.engines.map((e) => e.name).join(','), engineKeys.map((k) => ENGINE_NAME[k]).join(','), '多套时按钮应写时段名（D5 的带「D5」）');
renders.shots.forEach((s) => ['d5', 'd5_am'].forEach((k) => { if (s[k]) assert(engineKeys.includes(k), s.id + ' 有 ' + k + ' 图，engines 里应有这一套'); }));
assert.strictEqual(elements.shots.children.length, renders.shots.length, '面板里每个机位应有一个效果图缩略图格子');
renders.shots.forEach((s, i) => { if (!(s.vray && s.vray.file)) assert(elements.shots.children[i].disabled, s.id + ' 还没出图，格子应是「待出」'); });
if (!multi) {
  assert.strictEqual(elements.renderEngines.children.length, 0, '只有一套时面板里不放引擎按钮');
  assert.strictEqual(elements.renderEngines.hidden, true, '只有一套时引擎按钮那一行应隐藏');
} else {
  assert.strictEqual(elements.renderEngines.children.length, renders.engines.length, '多套时面板里每个时段一个按钮');
  assert.strictEqual(elements.renderEngines.hidden, false, '多套时时段按钮那一行应显示');
  assert.strictEqual(gallery.engine, 'vray', '多套时默认先看傍晚（最全的一套）');
}
let renderFiles = 0;
renders.shots.forEach((shot) => {
  renders.engines.forEach((en) => {
    const r = shot[en.key];
    if (!r || !r.file) return;
    [r.file, r.thumb].filter(Boolean).forEach((f) => {
      const full = path.join(root, f);
      assert(fs.existsSync(full), '效果图文件不存在：' + f);
      assert(fs.statSync(full).size < 1600 * 1024, '效果图太大（应压成 JPEG）：' + f);
      assert(/\.jpe?g$/i.test(f), '效果图应是 JPEG：' + f);
    });
    assert(r.thumb, '效果图缺缩略图：' + en.key + ' ' + shot.id);
    renderFiles++;
  });
});
const firstShot = renders.shots.findIndex((shot) => renders.engines.some((en) => shot[en.key] && shot[en.key].file));
if (renderFiles === 0) {
  assert.strictEqual(gallery.open(0), false, '还没有效果图时不应打开大图');
  assert.strictEqual(gallery.isOpen, false, '还没有效果图时大图应保持关闭');
  assert(elements.shots.children.every((b) => b.disabled), '还没有效果图时缩略图格子都应是「待出」');
} else {
  app.go(0, true);
  const enabled = elements.shots.children.filter((b) => !b.disabled);
  assert(enabled.length > 0, '有效果图时应有可点的缩略图');
  enabled[0].onclick();
  assert.strictEqual(gallery.isOpen, true, '点缩略图应打开大图');
  assert.strictEqual(elements.lightbox.hidden, false, '大图层应显示');
  const shot0 = renders.shots[gallery.index];
  assert.strictEqual(elements.lbImg.src, shot0[gallery.engine].file, '大图应显示对应文件');
  assert(elements.lbCap.innerHTML.includes(shot0.name), '大图标题应写机位名');
  assert.strictEqual(focused, elements.lbClose, '打开大图后焦点应在「关闭」上');
  // 大图开着时数字键归大图，3D 视角不动
  const view0 = app.currentView;
  const fire = (key) => (listeners.keydown || []).forEach((fn) => fn({ key, target: { tagName: 'BODY' }, preventDefault() {} }));
  const with3 = renders.shots.findIndex((s, i) => i === 2 && s[gallery.engine] && s[gallery.engine].file);
  fire('3');
  assert.strictEqual(app.currentView, view0, '大图开着时按数字键不应切 3D 视角');
  if (with3 === 2) assert.strictEqual(gallery.index, 2, '大图里按 3 应跳到 03 机位');
  const before = gallery.index;
  fire('ArrowRight');
  const have = renders.shots.map((s, i) => (s[gallery.engine] && s[gallery.engine].file ? i : -1)).filter((i) => i >= 0);
  assert.strictEqual(gallery.index, have[(have.indexOf(before) + 1) % have.length], '→ 应换到下一张');
  fire('ArrowLeft');
  assert.strictEqual(gallery.index, before, '← 应换回上一张');
  const engine0 = gallery.engine;
  if (!multi) {
    // 只有一套：按 E 不换引擎，大图里也不放引擎按钮
    fire('e');
    assert.strictEqual(gallery.engine, engine0, '只有一套时按 E 不应换引擎');
    assert.strictEqual(elements.lbEngines.children.length, 0, '只有一套时大图里不放引擎按钮');
    assert.strictEqual(elements.lbEngines.hidden, true, '只有一套时大图里引擎按钮那一行应隐藏');
  } else {
    // 多套：找一张傍晚和别的时段都有的，按 E 换到另一个时段，大图里每个时段一个按钮
    const both = renders.shots.findIndex((s) => s.vray && s.vray.file && renders.engines.slice(1).some((en) => s[en.key] && s[en.key].file));
    assert(both >= 0, '多套时至少应有一张两个时段都有');
    gallery.open(both, 'vray');
    assert.strictEqual(elements.lbEngines.children.length, renders.engines.length, '多套时大图里每个时段一个按钮');
    fire('e');
    assert.notStrictEqual(gallery.engine, 'vray', '多套时按 E 应换到另一个时段');
    assert.strictEqual(elements.lbImg.src, renders.shots[both][gallery.engine].file, '换时段后大图应换成该时段的文件');
    fire('e');
    gallery.open(both, 'vray');
  }
  // 两位机位：连按 1、2 跳到 12 号（12-16 审计：原来只认 1–9，10–16 号跳不过去）
  if (renders.shots[11] && renders.shots[11].vray && renders.shots[11].vray.file) {
    gallery.open(0, 'vray');
    fire('1'); fire('2');
    assert.strictEqual(gallery.index, 11, '大图里连按 1、2 应跳到 12 号机位');
  }
  // 只出傍晚的机位（16 号衣柜全开）在上午那套里标「只出傍晚」，不标「待出」
  {
    const k16 = renders.shots.findIndex((s) => s.only);
    if (k16 >= 0 && renders.engines.some((e) => e.key === 'vray_am')) {
      const eng0 = gallery.engine;
      gallery.setEngine('vray_am');
      const cell = elements.shots.children[k16];
      assert(cell.disabled && cell.innerHTML.includes(renders.shots[k16].onlyLabel) && !cell.innerHTML.includes('待出'), '16 号在上午那套里应标「只出傍晚」，不标「待出」');
      gallery.setEngine(eng0);
    }
  }
  // 09：按 9 应能跳过去
  if (renders.shots[8] && renders.shots[8].vray && renders.shots[8].vray.file) {
    gallery.open(0, 'vray');
    fire('9');
    assert.strictEqual(gallery.index, 8, '大图里按 9 应跳到 09 机位');
  }
  fire('Escape');
  assert.strictEqual(gallery.isOpen, false, 'Esc 应关闭大图');
  assert.strictEqual(elements.lightbox.hidden, true, '关闭后大图层应隐藏');
  assert.strictEqual(focused, enabled[0], '关闭后焦点应回到点开的缩略图');
  fire('2');
  assert.strictEqual(app.currentView, 1, '大图关了以后数字键应恢复切 3D 视角');
  app.go(0, true);
}

/* ---------------- 方案要点（12-14 晚：用户「网站上信息是不是有点太少」） ---------------- */

assert.strictEqual(plan.rooms.length, 8, '方案要点应有 8 个房间页签');
assert.strictEqual(elements.planTabs.children.length, 8, '页签按钮应有 8 个');
assert(elements.planBody.innerHTML.includes('83 吋'), '默认显示客厅，应提到 83 吋电视');
assert(elements.planBody.innerHTML.includes('drawings/v8/p04.png'), '客厅应链到立面 E1（第 4 页）');
planView.select(1, true);
assert(elements.planBody.innerHTML.includes('入户门内天花一盏筒灯'), '入户页应写入户筒灯（12-14 晚加）');
assert(elements.planBody.innerHTML.includes('门吸限位 75°') && elements.planBody.innerHTML.includes('HomeView 壁挂款'), '入户页应写门后洞洞板、门吸限位 75°、HomeView 壁挂');
assert.strictEqual(app.currentView, 7, '点「入户 · 餐位」3D 应跳到第 8 个视角');
// 12-15 凌晨用户「图12 13 能否从多角度展现客厅」：12、13 改拍客厅，书房只留 09、14、15
{
  const pl = plan.rooms;
  assert.strictEqual(pl.find(r => r.key === 'living').shots.join(), '01,02,03,06,12,13', '客厅应链 01、02、03、06、12、13');
  assert.strictEqual(pl.find(r => r.key === 'study').shots.join(), '09,14,15', '书房应只链 09、14、15');
  ['12', '13'].forEach((id) => assert(renders.shots.find(s => s.id === id).name.startsWith('客厅'), id + ' 应是客厅机位'));
  const camSrc = fs.readFileSync(path.join(root, 'sketchup/build_render.rb'), 'utf8');
  assert(/\['12 客厅·电视前看沙发墙'/.test(camSrc) && /\['13 客厅·走廊口斜看窗角'/.test(camSrc), 'CAMS 里 12、13 应改成客厅机位');
}
// 12-15 下午衣柜定稿后加 16 号机位「主人房·衣柜全开」：渲染模型里开门、关门两个衣柜各在一个标记上，16 号页只显示开门的
{
  const camSrc = fs.readFileSync(path.join(root, 'sketchup/build_render.rb'), 'utf8');
  assert(/\['16 主人房·衣柜全开', \[1430, 500, 1500\]/.test(camSrc), 'CAMS 里应有 16 主人房·衣柜全开（相机正对门 2 的门边 x 1430）');
  const vr = fs.readFileSync(path.join(root, 'sketchup/build_vray.rb'), 'utf8');
  assert(/DETS = %w\[det-wardrobe det-wardrobe-open /.test(vr) && /WR_OPEN_PAGE = '16 主人房·衣柜全开'/.test(vr), 'build_vray 应导入 det-wardrobe-open 并按 16 号页切换');
  assert(fs.existsSync(path.join(root, 'sketchup/render/det-wardrobe-open.skp')), '缺 render/det-wardrobe-open.skp');
  const el = fs.readFileSync(path.join(root, 'sketchup/build_elev.rb'), 'utf8');
  assert(/HIDE_NAMES = %w\[det-wardrobe-open /.test(el), '立面里不应画开门的衣柜');
}
// 入户页链 06/07/08 三张效果图：有图的按钮可点，还没出的标「待出」（12-15 凌晨傍晚整套重出齐了，就不该再有待出）
['06', '07', '08'].forEach((id) => {
  const i = renders.shots.findIndex((s) => s.id === id);
  const ready = renders.engines.some((en) => renders.shots[i][en.key] && renders.shots[i][en.key].file);
  const btn = new RegExp('class="plan-shot( pending)?" data-shot="' + i + '"').exec(elements.planBody.innerHTML);
  assert(btn, '入户页应有 ' + id + ' 的按钮');
  assert.strictEqual(!!btn[1], !ready, id + (ready ? ' 已出图，按钮不该标待出' : ' 待出时按钮应标待出'));
});
planView.select(7, true);
assert(elements.planBody.innerHTML.includes('客厅 6 盏筒灯') && elements.planBody.innerHTML.includes('主人房不装顶灯'), '灯光页应写 6 盏筒灯、主人房不装顶灯（12-15 下午灯光评审）');
assert(elements.planBody.innerHTML.includes('走廊夜灯') && elements.planBody.innerHTML.includes('共 41 项'), '灯光页应写走廊夜灯、点位共 41 项（12-15 下午）');
assert(plan.rooms.find(r => r.key === 'mbr').points.some(t => [].concat(t).join(' ').includes('床头阅读灯两盏')), '主人房要点应写床头阅读灯两盏');
assert.strictEqual(app.currentView, 7, '「灯光与电」不动相机');
plan.rooms.forEach((r) => {
  r.shots.forEach((id) => assert(renders.shots.some((x) => x.id === id), r.name + ' 引用了不存在的机位 ' + id));
  r.pages.forEach((pg) => assert(fs.existsSync(path.join(root, 'drawings/v8/p' + String(pg[1]).padStart(2, '0') + '.png')), r.name + ' 引用了不存在的立面页 ' + pg[1]));
  assert(r.view === null || (r.view >= 0 && r.view < app.views.length), r.name + ' 视角序号不对');
});
assert(elements.changes.innerHTML.includes('回家角改成洞洞板'), '最近改动应从 12-15 凌晨（回家角改洞洞板、12/13 改拍客厅）开始');
assert(plan.changes.length > 4 && elements.changes.innerHTML.includes('更早 ' + (plan.changes.length - 4) + ' 条'), '最近改动前 4 条直接显示，其余收起');
assert(elements.changes.innerHTML.includes('衣柜定稿'), '最近改动应有 12-15 下午衣柜定稿（B 方案简化版）');
// 12-17 用户「字太多了，总结下重点，需要看详情的可以再展开」
{
  plan.rooms.forEach((r) => r.points.forEach((p) => {
    if (Array.isArray(p)) {
      assert(p.length === 2 && p[0].length <= 42 && p[1].length > p[0].length, r.name + ' 的一句话重点应 ≤42 字、详情比它长：' + p[0]);
    } else {
      assert(p.length <= 60, r.name + ' 超过 60 字的要点要写成 [一句话重点, 原文]：' + p.slice(0, 20));
    }
  }));
  plan.changes.forEach((c) => assert(c.t.length <= 45 || (c.h && c.h.length <= 30), c.d + ' 超过 45 字的改动要有 ≤30 字的 h'));
  planView.select(0, false);
  const pb = elements.planBody.innerHTML;
  assert(pb.includes('class="pt-all"') && (pb.match(/<li class="pt"><details><summary>/g) || []).length === plan.rooms[0].points.filter(Array.isArray).length, '客厅要点应是一句话重点 + 点开看详情，带「全部展开」');
  assert(!/<details open/.test(pb), '要点详情默认收起');
  const sm = elements.summary.innerHTML;
  assert(plan.summary.length >= 6 && plan.summary.length <= 9 && plan.summary.every(r => r.length === 2 && r[1].length <= 55), '一页看懂应 6–9 行，每行 ≤55 字');
  assert(!sm.includes('预算'), '一页看懂不写预算（12-17 用户：让供应商报价，预算自己知道就行）');
  const cl = elements.clearances.innerHTML;
  const nGroups = (cl.match(/<details class="cl">/g) || []).length;
  const nRows = (cl.match(/<div class="row/g) || []).length;
  const nKeys = Object.keys(windowObject.HK69C.furniture.clearances).filter(k => k.startsWith('新 ')).length;
  assert(nGroups >= 5 && nRows === nKeys && !/<details class="cl" open/.test(cl), '净距应按房间分组、默认收起，项数不少（' + nRows + ' / ' + nKeys + '）');
  const htmlSrc = read('index.html');
  assert(htmlSrc.indexOf('id="summary"') < htmlSrc.indexOf('id="views"'), '一页看懂在最上');
}
{
  // 对外资料统一隐去楼层、座号、单位号（12-15 下午用户）。正则只写通用形态，不把具体号码写进仓库；扫全部入库文本文件，不只 index.html
  const unitRe = /[0-9]+ *[A-Z]? *座|[0-9]+ *[楼樓] *[A-Z]? *室|[A-Z] *室|[0-9][A-Z]-[0-9]+[A-Z]/;
  let files;
  try { files = require('child_process').execSync('git ls-files', { cwd: root, encoding: 'utf8' }).split('\n'); }
  catch (e) { files = ['index.html', 'app.js', 'data.js', 'plan.js', 'renders.js', 'gallery.js', 'README.md']; }
  files = files.filter((f) => /\.(html|js|cjs|json|md|py|rb|txt|svg|csv)$/.test(f) && !/^(vendor|tests)\//.test(f));
  const hits = files.filter((f) => unitRe.test(read(f)));
  assert.deepStrictEqual(hits, [], '对外文件不应写楼层、座号、单位号，命中：' + hits.join(', '));
}
{
  // 12-17 用户定点位：「客厅一个摄像头就行 书房要单独一路电 主人房可能还要有投影 要考虑供电 扫地机器人放餐桌旁边那个低架子下 5加上」
  const F = windowObject.HK69C.furniture;
  const box = (o) => { const b = o.parts.map((p) => p.box); return [Math.min(...b.map((x) => x[0])), Math.min(...b.map((x) => x[1])), Math.min(...b.map((x) => x[2])), Math.max(...b.map((x) => x[3])), Math.max(...b.map((x) => x[4])), Math.max(...b.map((x) => x[5]))]; };
  const cams = F.objects.filter((o) => /摄像机/.test(o.name));
  assert.strictEqual(cams.length, 1, '客厅只装一台摄像机');
  const cb = box(cams[0]);
  assert(cb[0] >= 4550 + 383 && cb[1] >= 220 && cb[5] <= 3000, '摄像机装窗帘盒正面、在电视墙顶柜第一扇门的开启范围（前沿外 383）以外');
  assert(F.cables.some((c) => /Cat6A/.test(c.name) && /摄像机/.test(c.name)), '摄像机要有一根从机架来的 Cat6A');
  const shelf = F.objects.find((o) => o.name.startsWith('回家角 拖鞋搁板'));
  const rv = F.objects.find((o) => /^扫地机/.test(o.name));
  assert(rv, '扫地机要画在模型里');
  const rb = box(rv), sb = box(shelf);
  assert(rb[5] < sb[2] && rb[1] >= sb[1] && rb[4] <= sb[4] && rb[3] === 6900, '扫地机和充电座停在拖鞋搁板下面（高度低于板底、宽度不出搁板、贴墙）');
  const elev = read('sketchup/build_elev.rb');
  const row = (n) => (elev.match(new RegExp("\\['" + n + "', [^\\n]*")) || [''])[0];
  assert(/双位 13A/.test(row(8)) && /扫地机/.test(row(8)), '点位表第 8 项改双位 13A、给扫地机充电座');
  assert(/IP66/.test(row(14)) && !/可选/.test(row(14)), '点位表第 14 项露台防水插座定加，不再写可选');
  assert(/客厅/.test(row(15)) && /PoE 摄像机 ×1/.test(row(15)) && /'已定（12-17 用户：按建议的装）'\],$/.test(row(15)), '点位表第 15 项是客厅一台 PoE 摄像机，位置已定（12-17 用户：按建议的装）');
  assert(/独立回路/.test(row(16)), '点位表第 16 项书房要独立回路');
  assert(/双位 13A/.test(row(24)) && /投影/.test(row(24)), '点位表第 24 项床头改双位 13A、给投影机');
  assert(!/板下净空 160 放常穿的拖鞋/.test(elev), '立面说明不应再写板下放拖鞋（改停扫地机）');
  // 点位表网页版（12-17：SketchUp 出不了 PDF，网页版从同一份 POINTS 生成）要和 build_elev.rb 一致
  const pblock = (elev.match(/POINTS = (\[[\s\S]*?\n  \])\.freeze/) || [])[1];
  const psha = require('crypto').createHash('sha256').update(pblock, 'utf8').digest('hex').slice(0, 12);
  const ph = read('drawings/points.html');
  assert(ph.includes('<meta name="points-sha256" content="' + psha + '">'), '点位表网页版和 build_elev.rb 的 POINTS 对不上：先跑 python3 -I sketchup/points_to_web.py');
  assert(read('index.html').includes('href="drawings/points.html"'), '侧栏要有点位表网页版入口');
  // 点位总数：入口上的「N 项」、灯光与电那句「共 N 项」都要和 POINTS 的条数一致（12-17 起按数据核对）
  const nPts = (pblock.match(/\n    \['[0-9]+', /g) || []).length;
  assert(nPts >= 41, '点位表至少 41 项');
  assert(read('index.html').includes('<span class="s">' + nPts + ' 项 · '), '点位表网页版入口上的项数应等于 POINTS 条数 ' + nPts);
  assert(read('plan.js').includes('共 ' + nPts + ' 项'), '灯光与电那句「共 N 项」应等于 POINTS 条数 ' + nPts);
  // 12-17 用户更正「电动窗帘 不是床垫 床垫普通的就行」
  assert(!/电动床垫/.test(pblock) && !/电动床垫/.test(read('plan.js')), '床垫是普通的，不留电动床垫电位');
  assert([12, 35, 39].every((n) => /电机电源位/.test(row(n))) && /收拢那头/.test(row(12)) && /收拢那头/.test(row(35)), '三处电动窗帘（客厅、书房、主人房卷帘）都要有电机电源位，客厅、书房写明放收拢那头');
  assert(/HomeView/.test(row(7)) && /HomePod/.test(row(2)) && /13A/.test(row(5)) && /电动沙发/.test(row(6)), 'HomeView、HomePod 前后、电动沙发都要有电位');
}
{
  // 12-17 用户「预算是不是不要写网页里 让供应商来报价。预算自己知道就行」：本仓是公开仓，预算和报价单价都不进来（预算表在私有 homelab-runbook）
  assert(!fs.existsSync(path.join(root, 'budget.json')), 'budget.json 不应再在公开仓里');
  assert(!('budget' in windowObject.HK69C), 'data.js 不应再带预算');
  assert(!/id="budget"|data-to="#budget"/.test(read('index.html')), '网页不应再有预算块和预算跳转');
  const moneyRe = /[0-9]+(\.[0-9]+)? *[–-] *[0-9]+(\.[0-9]+)? *万|[0-9]+(\.[0-9]+)? *万(港币|港元|元)|元\s*\/\s*(m²|米|个|套)|万港币/;
  let pub;
  try { pub = require('child_process').execSync('git ls-files', { cwd: root, encoding: 'utf8' }).split('\n'); }
  catch (e) { pub = ['index.html', 'app.js', 'data.js', 'plan.js', 'README.md', 'docs/web-v8-task.md', 'legacy/index-v7.html']; }
  pub = pub.filter((f) => /\.(html|js|cjs|json|md|py|rb|txt|svg|csv)$/.test(f) && !/^(vendor|tests)\//.test(f) && fs.existsSync(path.join(root, f)));
  const money = pub.filter((f) => moneyRe.test(read(f))).map((f) => f + '：' + read(f).match(moneyRe)[0]);
  assert.deepStrictEqual(money, [], '公开仓不应出现预算金额或报价单价，命中：' + money.join('；'));
}
assert(elements.changes.innerHTML.includes('先改两条 P0'), '最近改动应有 12-15 下午外部点评两条 P0（电视龛余量、书房腿位）');
assert(elements.changes.innerHTML.includes('上午 10 点效果图 15 张全部出齐'), '最近改动应有上午效果图出齐');
assert(elements.changes.innerHTML.includes('洞洞板从回家角挪到门后'), '最近改动第一条应是洞洞板挪到门后（12-15 上午）');
assert.strictEqual(elements.updated.textContent, plan.updated, '页脚更新日期应取 plan.updated');
assert(renders.shots.every((x) => x.note), '每个机位都应有一句「看什么」');
assert(!renders.engines.some((e) => /^d5/.test(e.key)) || /D5/.test(JSON.stringify(plan)), '网页有 D5 那两套时，最近改动应交代 D5 加回来（12-15 晚用户「D5现在就出」）');
planView.select(0, false);

/* ---------------- 渲染细节模型：HomePod 回转体（12-14 深夜） ---------------- */
{
  const det = JSON.parse(fs.readFileSync(path.join(root, 'sketchup/hk69c_detail.json'), 'utf8')).models['det-homepod'];
  const furn = JSON.parse(fs.readFileSync(path.join(root, 'sketchup/hk69c_furniture.json'), 'utf8')).objects;
  const white = furn.filter((o) => o.name.includes('HomePod')).map((o) => o.parts.find((q) => q.mat === '白').box).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const bb = det.map((m) => {
    const p = m[3];
    return [0, 1, 2].map((k) => Math.round(Math.min(...p.map((v) => v[k])))).concat([0, 1, 2].map((k) => Math.round(Math.max(...p.map((v) => v[k])))));
  }).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  assert(det.length === 4 && det.every((m) => m[0] === 'mesh'), 'det-homepod 应是 4 个网格');
  assert.deepStrictEqual(bb, white, 'det-homepod 四个网格的外包盒应和家具 json 里的 HomePod 圆柱一致');
  det.forEach((m) => {
    const e = new Map();
    m[4].forEach((t) => [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]].forEach(([a, b]) => { const k = Math.min(a, b) + ',' + Math.max(a, b); e.set(k, (e.get(k) || 0) + 1); }));
    assert([...e.values()].every((n) => n === 2), m[1] + ' 网格应封闭（每条边两个三角形）');
  });
  assert(/'后环绕搁板' => '家具-白'/.test(fs.readFileSync(path.join(root, 'sketchup/build_render.rb'), 'utf8')), '渲染模型应去掉搁板上的 mini 圆柱');
  assert(/det-homepod/.test(fs.readFileSync(path.join(root, 'sketchup/build_vray.rb'), 'utf8')), 'V-Ray 模型应导入 det-homepod');
}

/* ---------------- 页面接线 ---------------- */

const html = read('index.html');
// 12-17：脚本引用带内容版本号（?v=sha256 前 10 位），防 GitHub Pages 10 分钟缓存造成「新 HTML + 旧 JS」混搭
['vendor/three.min.js', 'vendor/OrbitControls.js', 'data.js', 'renders.js', 'app.js', 'gallery.js', 'plan.js', 'mobile.js'].forEach((script) => {
  const v = require('crypto').createHash('sha256').update(fs.readFileSync(path.join(root, script))).digest('hex').slice(0, 10);
  assert(html.includes('<script src="' + script + '?v=' + v + '"></script>'), 'index.html 引用 ' + script + ' 的版本号和文件内容对不上：先跑 python3 -I sketchup/stamp_assets.py');
});
assert(html.indexOf('src="renders.js?') < html.indexOf('src="gallery.js?'), 'renders.js 要在 gallery.js 之前加载');
assert(html.indexOf('src="gallery.js?') < html.indexOf('src="plan.js?'), 'plan.js 要在 gallery.js 之后加载（要用效果图列表）');
// 12-17 手机版（用户「注意手机端和 pc 端是不同的界面」）：跳转条、文字区放大、触屏提示，只在手机上出现
{
  assert(html.indexOf('src="plan.js?') < html.indexOf('src="mobile.js?'), 'mobile.js 要最后加载（要等方案要点的按钮生成）');
  const jumpHtml = (html.match(/<nav class="jump m-only" id="jump"[\s\S]*?<\/nav>/) || [''])[0];
  const targets = [...jumpHtml.matchAll(/data-to="([^"]+)">([^<]+)</g)].map((m) => [m[1], m[2]]);
  assert.deepStrictEqual(targets.map((t) => t[1]), ['重点', '视角', '要点', '改动', '效果图', '立面', '净距'], '手机跳转条应是 重点/视角/要点/改动/效果图/立面/净距（预算 12-17 下网页）');
  targets.forEach(([sel, name]) => {
    const ok = sel[0] === '#' ? html.includes('id="' + sel.slice(1) + '"') : html.includes('class="' + sel.slice(1) + '"');
    assert(ok, '跳转条「' + name + '」指向的 ' + sel + ' 在页面里不存在');
  });
  assert(html.indexOf('id="jump"') < html.indexOf('id="summary"'), '跳转条要在侧栏最上面');
  assert(/\.m-only,\.t-hint\{display:none\}/.test(html), '.m-only 默认（电脑）要隐藏');
  const mq = html.slice(html.indexOf('@media (max-width:720px){'));
  assert(/\.m-only\{display:block\}/.test(mq) && /\.jump\{display:flex\}/.test(mq), '手机宽度下才显示跳转条和 .m-only');
  assert(html.includes('id="mSize"') && /#app\.read\{grid-template-rows:30dvh auto\}/.test(mq), '手机上应能切换「展开文字」（文字区七成屏）');
  assert(/<div id="hint"><span class="k-hint">[^<]*滚轮[^<]*<\/span><span class="t-hint">[^<]*双指[^<]*<\/span><\/div>/.test(html), '3D 提示应分键盘版和触屏版');
  assert(/@media \(hover:none\) and \(pointer:coarse\)\{\.k-hint\{display:none\}\.t-hint\{display:inline\}\}/.test(html), '触屏设备显示手势提示、藏键盘提示');
  assert(/<span class="t-hint">[^<]*左右滑/.test(html), '效果图说明在触屏上应说「左右滑换图」');
  assert(/#app\{grid-template-columns:minmax\(0,1fr\)/.test(mq) && /#lightbox\{[^}]*grid-template-columns:minmax\(0,1fr\)/.test(html), '手机网格列和大图网格列要写 minmax(0,1fr)，写 1fr 会被横滑条撑宽（12-17 实测整页变 529 px）');
}
assert(!html.includes('E 换引擎'), '灯箱提示不应再写「E 换引擎」（12-14 晚删了 D5）');
assert.strictEqual(html.includes('E 换一套'), renders.engines.length > 1, '有多套时灯箱提示写「E 换一套」（12-15 晚加 D5 后从「换时段」改名），只有一套时不写');
assert(!html.includes('2026-12-09 · 方案验证'), '页脚日期不应停在 12-09');
assert(html.includes('点位表 1–27') && html.includes('点位表 28–41') && !html.includes('点位表 31–36'), '点位表页名应按实际分页（12-15 下午加到 41 项：第 2 页 1–27、第 3 页 28–41）');
['id="shots"', 'id="renderEngines"', 'id="lightbox"', 'id="lbImg"', 'id="lbClose"'].forEach((id) => {
  assert(html.includes(id), 'index.html 缺效果图元素 ' + id);
});
assert(html.includes('V8 · 电脑进书房'), 'index.html 标题没有改成 V8');
// 立面交底图入口（sketchup/elev_to_web.py 生成）：PDF 和每页大图都要真在仓库里
assert(html.includes('href="drawings/elev-v8.pdf"'), 'index.html 缺立面交底图 PDF 入口');
assert(fs.existsSync(path.join(root, 'drawings/elev-v8.pdf')), 'drawings/elev-v8.pdf 不存在');
const sheetLinks = [...html.matchAll(/href="(drawings\/v8\/p\d{2}\.png)"/g)].map((m) => m[1]);
assert.strictEqual(sheetLinks.length, 11, '立面交底图应有 11 页入口（封面、点位表两页、E1–E8）');
sheetLinks.forEach((f) => assert(fs.existsSync(path.join(root, f)), '缺立面交底图页图 ' + f));
assert.strictEqual(html.split('<!-- drawings:start').length - 1, 1, 'drawings:start 标记应恰好一个');
assert(html.includes('1–8 切换视角'), '底部提示应写 1–8 切换视角（12-13 加第 8 个视角）');

console.log('PASS: 初始化、PC/V7 方案切换（家具/线/标注可见集合变化）、净距 1,250 / 2,050 / 1,130 / 1,170、冲突与无碰撞、8 个视角（含键盘 1–8、窄屏标签不出画面）、剖切/标注/预留线三个开关、预算空数据与字段缺失、效果图（' + renderFiles + ' 张：缩略图、大图、← → / 数字键 / 只有一套时不显示引擎切换 / Esc、3D 快捷键让位）、index.html 脚本接线、立面交底图入口（PDF + 11 页）。DOM 和渲染器为替代实现，未做浏览器视觉验收。');
