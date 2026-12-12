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
  appendChild(child) {
    this.children.push(child);
    return child;
  }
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

vm.runInContext(read('app.js'), context, { filename: 'app.js' });
const app = windowObject.HK69C_APP;
assert(app, 'app.js 初始化后没有暴露 HK69C_APP');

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
assert.strictEqual(elements.views.children.length, 8, '应有 8 个视角按钮（12-13 加入户门顶吊柜）');
const variants = elements.variants.children;
assert.strictEqual(variants.length, 2, '应有 2 个方案按钮');
assert.strictEqual(variants[0].attrs['aria-pressed'], 'true', 'PC 方案按钮应按下');

assert(elements.clearances.innerHTML.includes('1,250'),
  'PC 净距应包含 BR 桌前沿到客厅共墙 1,250 mm');
assert(elements.clearances.innerHTML.includes('2,100'),
  'PC 净距应包含沙发眼位到电视面 2,100 mm（12-12 电视与沙发对调后）');
assert(elements.clearances.innerHTML.includes('mm'), '净距应带 mm 单位');
assert(elements.clearances.innerHTML.includes('门顶吊柜'), 'PC 净距应包含入户门顶吊柜（12-13 加）');
assert(elements.clearances.innerHTML.includes('1,150'), 'PC 净距应包含 MBR 走道 1,150 mm（地台抽屉面到衣柜门面）');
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

/* ---------------- 预算字段缺失不报错 ---------------- */

const savedBudget = context.window.HK69C.budget;
context.window.HK69C.budget = { version: 'V8', currency: '港币', status: '重算中', note: '不含 PC、床垫', groups: [] };
app.renderBudget();
assert(elements.budget.innerHTML.includes('重算中'), '空预算组应显示 status');
assert(elements.budget.innerHTML.includes('港币'), '预算应显示币种');
context.window.HK69C.budget = {};
app.renderBudget();
assert(elements.budget.innerHTML.length > 0, '预算字段缺失时也不应报错');
context.window.HK69C.budget = savedBudget;
app.renderBudget();

/* ---------------- 页面接线 ---------------- */

const html = read('index.html');
['vendor/three.min.js', 'vendor/OrbitControls.js', 'data.js', 'app.js'].forEach((script) => {
  assert(html.includes(script), 'index.html 没有引用 ' + script);
});
assert(html.includes('V8 · 电脑进书房'), 'index.html 标题没有改成 V8');
assert(html.includes('1–8 切换视角'), '底部提示应写 1–8 切换视角（12-13 加第 8 个视角）');

console.log('PASS: 初始化、PC/V7 方案切换（家具/线/标注可见集合变化）、净距 1,250 / 2,100 / 1,150 / 1,170、冲突与无碰撞、8 个视角（含键盘 1–8、窄屏标签不出画面）、剖切/标注/预留线三个开关、预算空数据与字段缺失、index.html 脚本接线。DOM 和渲染器为替代实现，未做浏览器视觉验收。');
