/* 海瑅灣 · V8 网页版 3D 户型
 * 所有墙体、门窗、家具、预留线、标注均来自 window.HK69C（data.js），
 * 本文件不写死任何户型坐标。坐标单位 mm，Three.js 世界坐标 =
 * (x·0.001, z·0.001, −y·0.001)。
 */
(function () {
  'use strict';

  var DATA = window.HK69C;
  var stage = document.getElementById('stage');
  var M = 0.001;

  function showStageMessage(text) {
    var el = document.getElementById('stage-msg');
    if (!el) return;
    el.textContent = text;
    el.hidden = false;
  }

  if (!DATA || !DATA.shell) {
    showStageMessage('缺少 data.js，无法绘制户型。');
    return;
  }

  var shell = DATA.shell || {};
  var furn = DATA.furniture || {};
  var SECTION = Number(furn.section_z) || 1550;
  var H = Number(shell.H) || 3000;

  var viewsEl = document.getElementById('views');
  var variantsEl = document.getElementById('variants');
  var viewNameEl = document.getElementById('viewname');
  var clearancesEl = document.getElementById('clearances');
  var clearanceCountEl = document.getElementById('clearanceCount');
  var conflictsEl = document.getElementById('conflicts');
  var budgetEl = document.getElementById('budget');
  var budgetMetaEl = document.getElementById('budgetMeta');
  var tWalls = document.getElementById('tWalls');
  var tLabels = document.getElementById('tLabels');
  var tCables = document.getElementById('tCables');

  /* ---------------- 渲染器 / 场景 ---------------- */

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (err) {
    showStageMessage('无法初始化 WebGL：' + (err && err.message ? err.message : err));
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'scene-canvas';
  stage.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, 1, 0.05, 90);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.minDistance = 0.4;
  controls.maxDistance = 40;

  /* ---------------- 材质 ---------------- */

  var RGB = {
    '布艺': [122, 106, 93],      // 12-17 沙发灰褐丝绒（H27/S24/V48），原 V7 的绿 111,138,107
    '布艺深': [106, 92, 81],     // 12-17 同上深一档（靠背、扶手），原 92,118,90
    '橡木': [120, 103, 83],      // 12-17 烟熏橡木 #786753（客厅、入户小件，12-16 定），原 185,141,92
    '木纹胶板': [185, 141, 92],  // 12-17 浴室发展商洗手盆柜（楼书：木纹胶板），沿用原橡木色
    '床屏面料': [93, 67, 56],    // 12-17 主人房软包床屏深棕 #5d4338（效果图定稿）
    '柜体': [216, 204, 182],
    '柜体深': [196, 181, 155],
    '黑': [30, 30, 34],
    '深灰': [60, 64, 72],
    '钢': [154, 161, 168],
    '白': [240, 240, 238],
    '服务器': [59, 69, 80],
    '设备': [64, 81, 95],
    '床垫': [240, 233, 220],
    '幕面': [235, 235, 240],
    '帘': [138, 127, 112],
    '玻璃': [120, 180, 230],
    '冲突': [230, 40, 40],
    '灯带': [255, 206, 120],
    '古铜': [122, 104, 84],
    '深木': [92, 64, 46],
    '石纹': [232, 229, 222],
    '吊柜浅灰': [214, 214, 212],  // 12-13 深夜电视上方展示柜：和发展商厨房吊柜同色（12-14 展示柜取消，留着无害）
    '艺术漆': [214, 214, 212],    // 12-14 电视墙假墙艺术漆；12-14 中午起改发展商吊柜浅灰（原暖米灰 222,214,201）
    '洞石': [221, 208, 188],      // 12-14 电视矮柜台面
    '浅橡木': [205, 172, 130],    // 12-14 中午：主人房、书房大件（床、书桌、书架、洞洞板、衣柜木件）
    '卡座面料': [143, 128, 114],  // 12-14 中午：卡座座垫和靠背（耐脏科技布）；12-17 按 V-Ray 定稿 #8f8072（原 128,150,122），餐椅同色
    '画芯': [205, 205, 205],      // 12-14 中午：客厅三张画的画芯（外面一圈白卡纸 + 古铜细框）
    '茶玻': [96, 88, 80]          // 12-14 下午：主人房衣柜玻璃门（浅灰茶玻，半透明看得到柜里）
  };

  function colorOf(rgb) {
    return new THREE.Color(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
  }

  var materials = {};
  Object.keys(RGB).forEach(function (name) {
    var opts = { color: colorOf(RGB[name]), roughness: 0.84, metalness: 0.02 };
    if (name === '钢') { opts.roughness = 0.34; opts.metalness = 0.62; }
    if (name === '古铜') { opts.roughness = 0.4; opts.metalness = 0.55; }
    if (name === '服务器') { opts.roughness = 0.5; opts.metalness = 0.38; }
    if (name === '设备') { opts.roughness = 0.55; opts.metalness = 0.3; }
    if (name === '黑') { opts.roughness = 0.55; }
    if (name === '白') { opts.roughness = 0.42; }
    if (name === '玻璃') {
      opts.roughness = 0.1; opts.metalness = 0.05;
      opts.transparent = true; opts.opacity = 0.35;
      opts.side = THREE.DoubleSide; opts.depthWrite = false;
    }
    if (name === '茶玻') {
      opts.roughness = 0.08; opts.metalness = 0.05;
      opts.transparent = true; opts.opacity = 0.5;
      opts.side = THREE.DoubleSide; opts.depthWrite = false;
    }
    if (name === '冲突') {
      opts.roughness = 0.6;
      opts.transparent = true; opts.opacity = 0.55;
      opts.depthWrite = false;
    }
    materials[name] = new THREE.MeshStandardMaterial(opts);
  });
  var matFallback = new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.9 });
  function matOf(name) { return materials[name] || matFallback; }

  var matWallS = new THREE.MeshStandardMaterial({ color: 0x9d978c, roughness: 0.95 });
  var matWallP = new THREE.MeshStandardMaterial({ color: 0xc4beb2, roughness: 0.95 });
  var matCeil = new THREE.MeshStandardMaterial({ color: 0xf3f0e9, roughness: 0.98 });
  var matBalcony = new THREE.MeshStandardMaterial({ color: 0xcfd3d1, roughness: 0.92 });
  var matAcp = new THREE.MeshStandardMaterial({ color: 0xc5c8c5, roughness: 0.95 });
  var matDoor = new THREE.MeshStandardMaterial({ color: 0xd9cfbc, roughness: 0.78 });
  var matArc = new THREE.LineBasicMaterial({ color: 0x7d766a, transparent: true, opacity: 0.8 });
  var cableMats = {
    '线-HDMI': new THREE.MeshStandardMaterial({ color: colorOf([220, 30, 30]), roughness: 0.5, metalness: 0.1 }),
    '线-预留': new THREE.MeshStandardMaterial({ color: colorOf([240, 140, 0]), roughness: 0.5, metalness: 0.1 })
  };
  cableMats.default = cableMats['线-预留'];

  function makeFloorTexture() {
    if (!document.createElement) return null;
    var canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    var g = canvas.getContext('2d');
    if (!g) return null;
    g.fillStyle = '#d8c6a8';
    g.fillRect(0, 0, 512, 512);
    var rows = 4, rowH = 512 / rows, plankW = 250;
    for (var r = 0; r < rows; r++) {
      var offset = (r % 2) ? 128 : 0;
      for (var x = -512; x < 1024; x += 256) {
        var tone = 0.94 + ((r * 3 + Math.abs(x / 256)) % 4) * 0.02;
        g.fillStyle = 'rgb(' + Math.round(214 * tone) + ',' + Math.round(194 * tone) + ',' + Math.round(162 * tone) + ')';
        g.fillRect(x + offset, r * rowH, plankW, rowH - 2);
      }
      g.strokeStyle = 'rgba(110,80,45,.14)';
      g.lineWidth = 1;
      for (var k = 0; k < 5; k++) {
        var y = r * rowH + 5 + k * (rowH / 5);
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(150, y + 2, 360, y - 2, 512, y + 1);
        g.stroke();
      }
      g.strokeStyle = 'rgba(90,64,36,.18)';
      g.beginPath();
      g.moveTo(0, r * rowH + rowH - 1);
      g.lineTo(512, r * rowH + rowH - 1);
      g.stroke();
    }
    var tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(0.9, 0.9);
    tex.anisotropy = 4;
    return tex;
  }

  var floorTex = makeFloorTexture();
  var matFloor = floorTex
    ? new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0 })
    : new THREE.MeshStandardMaterial({ color: 0xd8c6a8, roughness: 0.72, metalness: 0 });

  /* ---------------- 分组 ---------------- */

  var groups = {
    always: new THREE.Group(),
    full: new THREE.Group(),
    cut: new THREE.Group(),
    ceil: new THREE.Group(),
    cables: new THREE.Group(),
    labels: new THREE.Group()
  };
  Object.keys(groups).forEach(function (key) { scene.add(groups[key]); });

  var tracked = []; // 按 tag 控制显示的对象（家具 / 线 / 标注）

  function track(obj, tag, group) {
    if (tag) {
      obj.userData.tag = tag;
      tracked.push(obj);
    }
    group.add(obj);
    return obj;
  }

  /* ---------------- 几何辅助 ---------------- */

  function addPrism(pts, z0, z1, material, group, tag) {
    if (!pts || pts.length < 3 || !(z1 > z0)) return null;
    var shape = new THREE.Shape();
    for (var i = 0; i < pts.length; i++) {
      var x = pts[i][0] * M, y = pts[i][1] * M;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: (z1 - z0) * M,
      bevelEnabled: false,
      steps: 1,
      curveSegments: 1
    });
    geo.rotateX(-Math.PI / 2);
    var mesh = new THREE.Mesh(geo, material);
    mesh.position.y = z0 * M;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return track(mesh, tag, group);
  }

  function addBox(box, z0, z1, material, group, tag) {
    var x0 = Math.min(box[0], box[3]), x1 = Math.max(box[0], box[3]);
    var y0 = Math.min(box[1], box[4]), y1 = Math.max(box[1], box[4]);
    if (!(x1 > x0) || !(y1 > y0) || !(z1 > z0)) return null;
    var geo = new THREE.BoxGeometry((x1 - x0) * M, (z1 - z0) * M, (y1 - y0) * M);
    var mesh = new THREE.Mesh(geo, material);
    mesh.position.set((x0 + x1) / 2 * M, (z0 + z1) / 2 * M, -(y0 + y1) / 2 * M);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return track(mesh, tag, group);
  }

  // 剖面以上只画到 SECTION：低处共用 always，高处各有「完整 / 剖切」两份。
  function addClippedPrism(pts, z0, z1, material, tag) {
    if (!(z1 > z0)) return;
    if (z1 <= SECTION + 0.01) {
      addPrism(pts, z0, z1, material, groups.always, tag);
      return;
    }
    addPrism(pts, z0, z1, material, groups.full, tag);
    if (z0 < SECTION) addPrism(pts, z0, SECTION, material, groups.cut, tag);
  }

  function addClippedBox(box, z0, z1, material, tag) {
    if (!(z1 > z0)) return;
    if (z1 <= SECTION + 0.01) {
      addBox(box, z0, z1, material, groups.always, tag);
      return;
    }
    addBox(box, z0, z1, material, groups.full, tag);
    if (z0 < SECTION) addBox(box, z0, SECTION, material, groups.cut, tag);
  }

  /* ---------------- 结构 ---------------- */

  // 楼板 / 露台 / 冷气机平台
  (shell.slabs || []).forEach(function (slab) {
    var z = slab.z || [-150, 0];
    var material = slab.k === 'balcony' ? matBalcony : (slab.k === 'acp' ? matAcp : matFloor);
    addPrism(slab.pts, z[0], z[1], material, groups.always, null);
  });

  // 天花（仅完整层高模式）
  var floorSlab = null;
  (shell.slabs || []).forEach(function (slab) { if (!floorSlab && slab.k === 'floor') floorSlab = slab; });
  if (floorSlab) addPrism(floorSlab.pts, H, H + 60, matCeil, groups.ceil, null);

  // 墙：S 厚墙 / P 薄隔墙用不同灰度
  (shell.walls || []).forEach(function (wall) {
    var z = wall.z || [0, H];
    addClippedPrism(wall.pts, z[0], z[1], wall.k === 'P' ? matWallP : matWallS, null);
  });

  // 玻璃
  (shell.glass || []).forEach(function (pane) {
    var z = pane.z || [0, H];
    addClippedPrism(pane.pts, z[0], z[1], materials['玻璃'], null);
  });

  // 门扇（开到底）+ 地面开启弧线
  function addDoorLeaf(door, height, group) {
    var leafGroup = new THREE.Group();
    leafGroup.position.set(door.hinge[0] * M, 0, -door.hinge[1] * M);
    leafGroup.rotation.y = Math.atan2(door.open[1], door.open[0]);
    var w = (door.w || 700) * M;
    var t = (door.t || 45) * M;
    var geo = new THREE.BoxGeometry(w, height * M, t);
    var mesh = new THREE.Mesh(geo, matDoor);
    mesh.position.set(w / 2, height * M / 2, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    leafGroup.add(mesh);
    group.add(leafGroup);
  }

  function addDoorArc(door) {
    var hx = door.hinge[0] * M, hz = -door.hinge[1] * M;
    var r = (door.w || 700) * M;
    var closed = door.closed || [0, -1];
    var open = door.open || [-1, 0];
    var a0 = Math.atan2(-closed[1], closed[0]);
    var a1 = Math.atan2(-open[1], open[0]);
    var delta = a1 - a0;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    var pts = [];
    for (var i = 0; i <= 24; i++) {
      var a = a0 + delta * i / 24;
      pts.push(new THREE.Vector3(hx + Math.cos(a) * r, 0.012, hz + Math.sin(a) * r));
    }
    var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), matArc);
    groups.always.add(line);
  }

  (shell.doors || []).forEach(function (door) {
    var h = door.h || 2100;
    if (h <= SECTION + 0.01) addDoorLeaf(door, h, groups.always);
    else {
      addDoorLeaf(door, h, groups.full);
      if (SECTION > 0) addDoorLeaf(door, SECTION, groups.cut);
    }
    addDoorArc(door);
  });

  // 门框（12-13 晚补入户门两边，尺寸推定）
  (shell.frames || []).forEach(function (fr) {
    var z = fr.z || [0, 2100];
    addClippedPrism(fr.pts, z[0], z[1], matDoor, null);
  });

  /* ---------------- 家具 ---------------- */

  function addPart(part, tag) {
    if (!part || !part.box) return;
    var box = part.box;
    var z0 = box[2], z1 = box[5];
    var material = matOf(part.mat);
    var ranges = [];
    if (z1 <= SECTION + 0.01) ranges.push([z0, z1, groups.always]);
    else {
      ranges.push([z0, z1, groups.full]);
      if (z0 < SECTION) ranges.push([z0, SECTION, groups.cut]);
    }
    ranges.forEach(function (range) {
      if (!(range[1] > range[0])) return;
      if (part.poly && part.poly.length >= 3) {
        addPrism(part.poly, range[0], range[1], material, range[2], tag);
      } else {
        addBox(box, range[0], range[1], material, range[2], tag);
      }
    });
  }

  (furn.objects || []).forEach(function (obj) {
    (obj.parts || []).forEach(function (part) { addPart(part, obj.tag); });
  });

  /* ---------------- 预留线 ---------------- */

  function toVector(point) {
    return new THREE.Vector3(point[0] * M, point[2] * M, -point[1] * M);
  }

  function addCable(cable) {
    var pts = (cable.pts || []).map(toVector);
    var radius = Math.max((cable.d || 24) / 2 * M, 0.005);
    var material = cableMats[cable.mat] || cableMats.default;
    var up = new THREE.Vector3(0, 1, 0);
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      var dir = new THREE.Vector3().subVectors(b, a);
      var len = dir.length();
      if (len < 0.002) continue;
      var geo = new THREE.CylinderGeometry(radius, radius, len, 8, 1, false);
      var mesh = new THREE.Mesh(geo, material);
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(up, dir.normalize());
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      track(mesh, cable.tag, groups.cables);
    }
  }

  (furn.cables || []).forEach(addCable);

  /* ---------------- 标注 ---------------- */

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  var LABEL_FONT = '600 40px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif';

  function addLabel(text, at, tag, scale, room) {
    if (!text || !at) return;
    var canvas = document.createElement('canvas');
    var g = canvas.getContext('2d');
    var lines = String(text).split('\n');
    var pad = 22, lineH = 48;
    g.font = LABEL_FONT;
    var maxW = 0;
    lines.forEach(function (line) {
      maxW = Math.max(maxW, g.measureText(line).width);
    });
    canvas.width = Math.max(64, Math.ceil(maxW + pad * 2));
    canvas.height = Math.max(48, Math.ceil(lines.length * lineH + pad * 2 - 10));
    g.font = LABEL_FONT;
    g.textBaseline = 'middle';
    g.fillStyle = room ? 'rgba(250,248,243,.92)' : 'rgba(28,30,34,.82)';
    roundRect(g, 1, 1, canvas.width - 2, canvas.height - 2, 14);
    g.fill();
    g.fillStyle = room ? '#2a2c30' : '#f6f2e8';
    lines.forEach(function (line, i) {
      g.fillText(line, pad, pad + lineH * i + lineH / 2 - 5);
    });
    var tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.minFilter = THREE.LinearFilter;
    var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      sizeAttenuation: false
    }));
    var k = scale || 1;
    sprite.scale.set(0.026 * (canvas.width / 72) * k, 0.026 * (canvas.height / 72) * k, 1);
    sprite.position.set(at[0] * M, at[2] * M, -at[1] * M);
    sprite.renderOrder = 20;
    sprite.userData.base = [sprite.scale.x, sprite.scale.y];
    sprite.userData.room = !!room;
    groups.labels.add(sprite);
    if (tag) { sprite.userData.tag = tag; tracked.push(sprite); }
  }

  (shell.labels || []).forEach(function (label) {
    var z = label.text && label.text.indexOf('\n') >= 0 ? 120 : 160;
    addLabel(label.text, [label.at[0], label.at[1], z], null, 0.92, true);
  });
  (furn.labels || []).forEach(function (label) {
    addLabel(label.text, label.at, label.tag, 0.84);
  });

  /* ---------------- 灯光 ---------------- */

  var hemi = new THREE.HemisphereLight(0xffffff, 0x8f8779, 0.62);
  scene.add(hemi);

  var sun = new THREE.DirectionalLight(0xfff2df, 0.50);
  sun.position.set(5.2, 8.4, 6.2);
  sun.target.position.set(3.4, 0, -2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 26;
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 7;
  sun.shadow.camera.bottom = -7;
  sun.shadow.bias = -0.0008;
  scene.add(sun);
  scene.add(sun.target);

  var fill = new THREE.DirectionalLight(0xdbe6f2, 0.12);
  fill.position.set(-5, 4, -7);
  scene.add(fill);

  var ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({ color: 0xc9c1b3, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(3.4, -0.24, -2.6);
  ground.receiveShadow = true;
  scene.add(ground);

  /* ---------------- 方案 / 剖切 / 标注 / 线路 ---------------- */

  var state = { cut: true, labels: true, cables: true };
  var variant = 'PC';
  var VARIANT_LABEL = { PC: 'V8 现行方案', V7: 'V7 旧方案' };
  var variantButtons = {};

  function activeTags() {
    var variants = furn.variants || {};
    var def = variants[variant] || {};
    return new Set(Array.isArray(def.tags) ? def.tags : []);
  }

  function applyVisibility() {
    var tags = activeTags();
    tracked.forEach(function (obj) {
      obj.visible = obj.userData.tag ? tags.has(obj.userData.tag) : true;
    });
    groups.cables.visible = state.cables;
    groups.labels.visible = state.labels;
  }

  function applySection() {
    hemi.intensity = state.cut ? 0.62 : 0.92; /* 完整层高时天花挡住主光，补一点环境光 */
    groups.full.visible = !state.cut;
    groups.cut.visible = state.cut;
    groups.ceil.visible = !state.cut;
  }

  function setToggleUI(button, on, text) {
    if (!button) return;
    button.setAttribute('aria-pressed', String(on));
    button.classList.toggle('on', on);
    var stateEl = button.querySelector('.s');
    if (stateEl) stateEl.textContent = text;
  }

  function syncToggleUI() {
    setToggleUI(tWalls, state.cut, state.cut ? '剖切 ' + (SECTION / 1000).toFixed(2) + ' m' : '完整层高');
    setToggleUI(tLabels, state.labels, state.labels ? '显示' : '隐藏');
    setToggleUI(tCables, state.cables, state.cables ? '显示' : '隐藏');
  }

  function syncVariantUI() {
    Object.keys(variantButtons).forEach(function (key) {
      var button = variantButtons[key];
      button.setAttribute('aria-pressed', String(key === variant));
      button.classList.toggle('on', key === variant);
    });
  }

  /* ---------------- 面板内容 ---------------- */

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"]/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch];
    });
  }

  function groupThousands(text) {
    var parts = String(text).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.length > 1 ? parts[0] + '.' + parts[1] : parts[0];
  }

  function formatMM(value) {
    if (typeof value !== 'number' || !isFinite(value)) return '—';
    var num = Math.round(value * 10) / 10;
    return groupThousands(Number.isInteger(num) ? String(num) : String(num));
  }

  function formatWan(value) {
    if (typeof value !== 'number' || !isFinite(value)) return '—';
    return groupThousands((Math.round(value * 100) / 100).toFixed(2));
  }

  // 净距的单位：默认 mm；名字里写了「（度」「可开角度」的是角度，「m³」是体积，「mm / 度」两种混着的不标
  function clearanceUnit(key) {
    if (key.indexOf('mm / 度') >= 0) return '';
    if (key.indexOf('m³') >= 0) return 'm³';
    if (key.indexOf('（度') >= 0 || key.indexOf('可开角度') >= 0) return '°';
    return 'mm';
  }

  function renderClearances() {
    var clearances = furn.clearances || {};
    var prefix = variant === 'PC' ? '新 ' : 'V7 ';
    var rows = Object.keys(clearances).filter(function (key) { return key.indexOf(prefix) === 0; });
    if (!rows.length) {
      clearancesEl.innerHTML = '<p class="empty">当前方案暂无净距数据。</p>';
    } else {
      // 12-17 用户「字太多」：87 项原来平铺、占侧栏六成高度 ⇒ 按房间分组，默认收起，点开看
      var ROOM = { 'MBR': '主人房', 'BR': '书房', '客厅': '客厅', '入户': '入户', '厨房': '厨房', '露台': '露台' };
      var ORDER = ['客厅', '入户', '书房', '主人房', '厨房', '露台', '其他'];
      var groups = {};
      rows.forEach(function (key) {
        var rest = key.slice(prefix.length);
        var tok = rest.split(' ')[0];
        var room = ROOM[tok] || '其他';
        var label = ROOM[tok] ? rest.slice(tok.length + 1) : rest;
        var value = clearances[key];
        // 12-14 晚修：多值净距（如「650 / 4775」）是字符串，原来一律显示成「—」（79 项里 43 项）
        var unit = clearanceUnit(key);
        var text = typeof value === 'string' ? esc(value).replace(/\d{4,}/g, groupThousands)
          : (unit === 'm³' && typeof value === 'number' ? value.toFixed(2) : formatMM(value));
        var stack = typeof value === 'string' && value.length > 12;
        (groups[room] = groups[room] || []).push('<div class="row' + (stack ? ' stack' : '') + '"><span class="k">' + esc(label) +
          '</span><span class="v">' + text + (unit ? '<i>' + unit + '</i>' : '') + '</span></div>');
      });
      clearancesEl.innerHTML = ORDER.filter(function (r) { return groups[r]; }).map(function (r) {
        return '<details class="cl"><summary>' + r + '<span class="n">' + groups[r].length + ' 项</span></summary>' +
          groups[r].join('') + '</details>';
      }).join('');
    }
    if (clearanceCountEl) clearanceCountEl.textContent = rows.length ? rows.length + ' 项' : '';
  }

  function renderConflicts() {
    var list = (furn.conflicts || []).filter(function (conflict) {
      return conflict.variant === variant;
    });
    if (!list.length) {
      conflictsEl.innerHTML = '<p class="ok">无碰撞</p>';
      return;
    }
    conflictsEl.innerHTML = list.map(function (conflict) {
      var meta = [];
      if (typeof conflict.area_mm2 === 'number') meta.push('重叠 ' + formatMM(Math.round(conflict.area_mm2)) + ' mm²');
      if (Array.isArray(conflict.z)) meta.push('高 ' + formatMM(conflict.z[0]) + '–' + formatMM(conflict.z[1]) + ' mm');
      return '<div class="conflict"><p class="bad">碰撞：' + esc(conflict.a || '') + ' × ' + esc(conflict.b || '') +
        '</p><p class="meta">' + meta.join(' · ') + '</p></div>';
    }).join('');
  }

  function renderBudget() {
    var budget = DATA.budget || {};
    var groupsArr = Array.isArray(budget.groups) ? budget.groups : [];
    var optionsArr = Array.isArray(budget.options) ? budget.options : [];
    var meta = [];
    if (budget.version) meta.push('预算 ' + budget.version);
    if (budget.currency) meta.push(budget.currency);
    if (budgetMetaEl) budgetMetaEl.textContent = meta.join(' · ');

    var html = '';
    if (groupsArr.length) {
      // 12-17：总计放最上面，分项其次，600 多字的计价说明收进「怎么算的」
      if (budget.total) {
        html += '<div class="budget-total top"><span class="k">总计</span><span class="v">' +
          formatWan(budget.total.low) + '–' + formatWan(budget.total.high) + '<i>万</i></span></div>';
      }
      html += '<div class="budget-groups">';
      html += groupsArr.map(function (group) {
        return '<div class="row"><span class="k">' + esc(group.name || '') +
          '</span><span class="v">' + formatWan(group.low) + '–' + formatWan(group.high) +
          '<i>万</i></span></div>';
      }).join('');
      html += '</div>';
      if (optionsArr.length) {
        html += '<div class="lbl">可选未计入</div><ul class="budget-options">';
        html += optionsArr.map(function (option) {
          return '<li>' + esc(typeof option === 'string' ? option : (option.name || '')) + '</li>';
        }).join('');
        html += '</ul>';
      }
      if (budget.note) html += '<details class="cl"><summary>怎么算的</summary><p class="budget-note">' + esc(budget.note) + '</p></details>';
    } else {
      html = '<div class="budget-empty"><p class="bt">' + esc(budget.status || '预算待更新') + '</p>' +
        '<p class="bs">' + esc([budget.currency, budget.note].filter(Boolean).join(' · ')) + '</p></div>';
    }
    budgetEl.innerHTML = html;
  }

  function renderPanel() {
    renderClearances();
    renderConflicts();
  }

  function setVariant(key) {
    if (key !== 'PC' && key !== 'V7') return;
    variant = key;
    syncVariantUI();
    applyVisibility();
    renderPanel();
  }

  /* ---------------- 视角 ---------------- */

  var VIEWS = [
    { k: '1', name: '总览鸟瞰', pos: [3.45, 10.6, 7.2], target: [3.45, 0.05, -2.0], fov: 42, cut: true },
    { k: '2', name: '平面俯视', pos: [3.34, 21, -1.5], target: [3.34, 0, -1.98], fov: 28, cut: true },
    { k: '3', name: '客厅 · 窗边看入户', pos: [5.15, 1.62, 0.2], target: [6.45, 1.15, -4.55], fov: 72, cut: false },
    { k: '4', name: '客厅 · 入户看窗', pos: [6.35, 1.65, -4.75], target: [5.15, 1.15, -0.3], fov: 72, cut: false },
    { k: '5', name: '电脑室 BR', pos: [4.08, 1.62, -1.92], target: [2.3, 1.05, -1.0], fov: 76, cut: false },
    { k: '6', name: '主人房 MBR', pos: [2.3, 1.6, -2.6], target: [0.2, 1.0, -1.25], fov: 66, cut: false },
    { k: '7', name: '厨房洗衣角', pos: [6.65, 1.55, -2.35], target: [3.95, 1.2, -4.0], fov: 60, cut: false },
    // 8：12-13 晚门边改卡座 + 方桌后，原来的眼位 (5.6, 1.6, -2.7) 落在 1 号椅上、吊灯就在跟前（宽屏右边缘会露半个灯罩），
    //   挪到厨柜台面和椅背之间的过道上；看的点和视角不变（同渲染机位 08、预览 pc-entry）；12-14 门顶吊柜取消，改叫「鞋柜墙」
    { k: '8', name: '入户 · 鞋柜墙', pos: [5.3, 1.6, -3.0], target: [6.15, 1.85, -5.325], fov: 60, cut: false }
  ];
  var currentView = 0;
  var anim = null;

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function go(index, instant) {
    if (index < 0 || index >= VIEWS.length) return;
    var view = VIEWS[index];
    currentView = index;
    for (var i = 0; i < viewsEl.children.length; i++) {
      viewsEl.children[i].classList.toggle('on', i === index);
    }
    if (viewNameEl) viewNameEl.innerHTML = '<b>' + view.k + '</b>' + esc(view.name);
    if (typeof view.cut === 'boolean' && view.cut !== state.cut) { state.cut = view.cut; applySection(); syncToggleUI(); }

    var to = {
      p: new THREE.Vector3(view.pos[0], view.pos[1], view.pos[2]),
      t: new THREE.Vector3(view.target[0], view.target[1], view.target[2]),
      f: view.fov
    };
    if (instant || reducedMotion()) {
      anim = null;
      camera.position.copy(to.p);
      controls.target.copy(to.t);
      camera.fov = to.f;
      camera.updateProjectionMatrix();
      controls.update();
      return;
    }
    anim = {
      from: { p: camera.position.clone(), t: controls.target.clone(), f: camera.fov },
      to: to,
      t0: performance.now(),
      dur: 200
    };
  }

  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function resize() {
    var w = Math.max(1, stage.clientWidth || 1);
    var h = Math.max(1, stage.clientHeight || 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  /* 标注在屏幕上保持固定大小；互相压住时只留优先的那个（鸟瞰先留房间名，室内先留家具名） */
  var WALL_EDGES = [];
  (shell.walls || []).forEach(function (wall) {
    var pts = wall.pts || [], z = wall.z || [0, shell.H || 3000];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      WALL_EDGES.push([a[0], a[1], b[0], b[1], z[0], z[1]]);
    }
  });
  function blockedByWall(sp) {
    var top = state.cut ? SECTION : (shell.H || 3000);
    var cx = camera.position.x / M, cy = -camera.position.z / M, ch = camera.position.y / M;
    if (ch > top) return false;
    var lx = sp.position.x / M, ly = -sp.position.z / M, lh = sp.position.y / M;
    var dx = lx - cx, dy = ly - cy;
    for (var i = 0; i < WALL_EDGES.length; i++) {
      var e = WALL_EDGES[i];
      var ex = e[2] - e[0], ey = e[3] - e[1];
      var den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-6) continue;
      var t = ((e[0] - cx) * ey - (e[1] - cy) * ex) / den;
      var u = ((e[0] - cx) * dy - (e[1] - cy) * dx) / den;
      if (t <= 0.02 || t >= 0.96 || u < 0 || u > 1) continue;
      var h = ch + t * (lh - ch);
      if (h >= e[4] && h <= Math.min(e[5], top)) return true;
    }
    return false;
  }

  var labelProbe = new THREE.Vector3();
  var TAN_REF = Math.tan(21 * Math.PI / 180);
  function layoutLabels() {
    if (!groups.labels.visible) return;
    var tags = activeTags();
    var half = Math.tan(camera.fov * Math.PI / 360);
    var stageH = Math.max(1, stage.clientHeight || 800);
    var boost = Math.min(1.45, Math.max(1, 820 / stageH));
    var f = (half / TAN_REF) * boost;
    var aspect = camera.aspect || 1;
    var roomsFirst = camera.position.y > 5;
    var list = groups.labels.children.slice().sort(function (a, b) {
      var pa = a.userData.room === roomsFirst ? 0 : 1;
      var pb = b.userData.room === roomsFirst ? 0 : 1;
      return pa - pb;
    });
    var placed = [];
    list.forEach(function (sp) {
      var base = sp.userData.base;
      var on = !sp.userData.tag || tags.has(sp.userData.tag);
      if (!on || !base) { sp.visible = false; return; }
      sp.scale.set(base[0] * f, base[1] * f, 1);
      labelProbe.copy(sp.position).project(camera);
      if (labelProbe.z > 1 || Math.abs(labelProbe.x) > 1.05 || Math.abs(labelProbe.y) > 1.05) { sp.visible = false; return; }
      if (blockedByWall(sp)) { sp.visible = false; return; }
      // 标签宽高（NDC）。锚点贴近画面边缘时挪 Sprite 的 center，让整条标签留在画面里
      // （12-13：手机竖屏上第 8 视角的门顶吊柜标签左半截被裁掉）
      var w = sp.scale.x / (half * aspect), h = sp.scale.y / half;
      sp.center.set(fitCenter(labelProbe.x, w), fitCenter(labelProbe.y, h));
      var hw = w / 2 + 0.006;
      var hh = h / 2 + 0.008;
      var x = labelProbe.x + w * (0.5 - sp.center.x), y = labelProbe.y + h * (0.5 - sp.center.y);
      for (var i = 0; i < placed.length; i++) {
        var q = placed[i];
        if (Math.abs(x - q[0]) < hw + q[2] && Math.abs(y - q[1]) < hh + q[3]) { sp.visible = false; return; }
      }
      placed.push([x, y, hw, hh]);
      sp.visible = true;
    });
  }

  // 标签在某一轴上占 [p - size·c, p + size·(1 - c)]；在不出 [-1, 1] 的前提下 c 尽量取 0.5（居中）。
  // c 可以超出 [0, 1]：锚点本身略出画面（容差 1.05 以内）时，整条标签也挪进画面。
  function fitCenter(p, size) {
    if (!(size > 0) || size >= 2) return 0.5;
    return Math.min(Math.max(0.5, 1 - (1 - p) / size), (p + 1) / size);
  }

  function tick(now) {
    if (anim) {
      var k = Math.min(1, (now - anim.t0) / anim.dur);
      var e = ease(k);
      camera.position.lerpVectors(anim.from.p, anim.to.p, e);
      controls.target.lerpVectors(anim.from.t, anim.to.t, e);
      camera.fov = anim.from.f + (anim.to.f - anim.from.f) * e;
      camera.updateProjectionMatrix();
      if (k >= 1) anim = null;
    }
    controls.update();
    layoutLabels();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  /* ---------------- 控件 ---------------- */

  VIEWS.forEach(function (view, index) {
    var button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<b>' + view.k + '</b>' + esc(view.name);
    button.onclick = function () { go(index); };
    if (viewsEl) viewsEl.appendChild(button);
  });

  function addVariantButton(key) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'vbtn';
    button.setAttribute('aria-pressed', String(key === variant));
    button.innerHTML = VARIANT_LABEL[key];
    button.onclick = function () { setVariant(key); };
    if (key === variant) button.classList.add('on');
    if (variantsEl) variantsEl.appendChild(button);
    variantButtons[key] = button;
  }
  addVariantButton('PC');
  addVariantButton('V7');

  if (tWalls) tWalls.onclick = function () { state.cut = !state.cut; applySection(); syncToggleUI(); };
  if (tLabels) tLabels.onclick = function () { state.labels = !state.labels; applyVisibility(); syncToggleUI(); };
  if (tCables) tCables.onclick = function () { state.cables = !state.cables; applyVisibility(); syncToggleUI(); };

  window.addEventListener('keydown', function (event) {
    var tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (window.HK69C_GALLERY && window.HK69C_GALLERY.isOpen) return;   // 效果图大图开着时按键归 gallery.js
    for (var i = 0; i < VIEWS.length; i++) {
      if (VIEWS[i].k === event.key) { go(i); return; }
    }
    var key = (event.key || '').toLowerCase();
    if (key === 'w' && tWalls) tWalls.onclick();
    else if (key === 'l' && tLabels) tLabels.onclick();
    else if (key === 'c' && tCables) tCables.onclick();
  });

  window.addEventListener('resize', resize);

  /* ---------------- 启动 ---------------- */

  applySection();
  syncToggleUI();
  syncVariantUI();
  applyVisibility();
  renderPanel();
  renderBudget();
  var startView = 0;
  try {
    var hash = (typeof location !== 'undefined' && location.hash ? location.hash.slice(1) : '');
    hash.split('&').forEach(function (kv) {
      var pair = kv.split('=');
      if (pair[0] === 'view') {
        var n = parseInt(pair[1], 10);
        if (n >= 1 && n <= VIEWS.length) startView = n - 1;
      }
      if (pair[0] === 'variant' && variants[pair[1]]) setVariant(pair[1]);
    });
  } catch (err) { /* 忽略坏的网址参数 */ }
  go(startView, true);
  resize();
  requestAnimationFrame(tick);

  window.HK69C_APP = {
    scene: scene,
    camera: camera,
    renderer: renderer,
    controls: controls,
    groups: groups,
    state: state,
    views: VIEWS,
    go: go,
    setVariant: setVariant,
    renderBudget: renderBudget,
    get variant() { return variant; },
    layoutLabels: layoutLabels,
    get currentView() { return currentView; }
  };
})();
