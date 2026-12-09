(function(){
const M = 0.001;   // mm → m
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 100);
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.495;

// ---------- 材质 ----------
function woodTexture(){
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#d9c3a2'; g.fillRect(0,0,1024,1024);
  const plankH = 128;
  for (let r=0; r<8; r++){
    const off = (r%2)*300;
    for (let x=-400; x<1400; x+=600){
      const hue = 32 + Math.random()*6, sat = 30 + Math.random()*8, lig = 68 + Math.random()*8;
      g.fillStyle = `hsl(${hue} ${sat}% ${lig}%)`; g.fillRect(x+off, r*plankH, 596, plankH-4);
      g.strokeStyle = 'rgba(80,50,20,.18)'; g.lineWidth = 1;
      for (let k=0;k<7;k++){ g.beginPath(); const y=r*plankH+8+k*17+Math.random()*4; g.moveTo(x+off,y); g.bezierCurveTo(x+off+150,y+3,x+off+400,y-3,x+off+596,y+2); g.stroke(); }
    }
  }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 2.2); t.anisotropy = 4; return t;
}
function movieTexture(){
  const c = document.createElement('canvas'); c.width = 1024; c.height = 576; const g = c.getContext('2d');
  const sky = g.createLinearGradient(0,0,0,576); sky.addColorStop(0,'#0e2340'); sky.addColorStop(.55,'#c8663b'); sky.addColorStop(.62,'#f2b56b'); sky.addColorStop(.7,'#284a63'); sky.addColorStop(1,'#0b1a28');
  g.fillStyle = sky; g.fillRect(0,0,1024,576);
  g.fillStyle = '#ffd89a'; g.beginPath(); g.arc(680,330,42,0,Math.PI*2); g.fill();
  g.fillStyle = 'rgba(255,200,120,.35)'; g.fillRect(560,352,240,6);
  g.fillStyle = '#0d1b26'; g.beginPath(); g.moveTo(0,420); g.lineTo(140,380); g.lineTo(300,410); g.lineTo(460,370); g.lineTo(640,400); g.lineTo(820,360); g.lineTo(1024,400); g.lineTo(1024,576); g.lineTo(0,576); g.fill();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '600 26px "Avenir Next", "PingFang SC", sans-serif'; g.textAlign='right'; g.fillText('100″ · 2214 × 1245 mm', 990, 548);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
function monitorTexture(i){
  const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d');
  g.fillStyle = i%2 ? '#1b1f2a' : '#141821'; g.fillRect(0,0,320,200);
  const cols = ['#5b8fb0','#b8752c','#7aa36b','#c9c2b3','#8b6fb0'];
  for (let r=0;r<11;r++){ g.fillStyle = cols[(r+i)%cols.length]; g.globalAlpha=.75; g.fillRect(14+(r%3)*10, 14+r*16, 60+((r*37+i*13)%180), 7); }
  g.globalAlpha=1; g.fillStyle='rgba(255,255,255,.08)'; g.fillRect(0,0,320,14);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
const mat = {
  floor: new THREE.MeshStandardMaterial({map: woodTexture(), roughness:.65, metalness:0}),
  wall: new THREE.MeshStandardMaterial({color:0xece7dd, roughness:.92}),
  wallCut: new THREE.MeshStandardMaterial({color:0x8a8580, roughness:.9}),
  ceil: new THREE.MeshStandardMaterial({color:0xf3f0ea, roughness:1, side:THREE.DoubleSide}),
  glass: new THREE.MeshPhysicalMaterial({color:0xbfd8e6, roughness:.05, metalness:0, transparent:true, opacity:.28, side:THREE.DoubleSide}),
  alu: new THREE.MeshStandardMaterial({color:0x8e9299, roughness:.5, metalness:.6}),
  fabric: new THREE.MeshStandardMaterial({color:0x6f8a6b, roughness:.95}),
  fabricD: new THREE.MeshStandardMaterial({color:0x5c765a, roughness:.95}),
  oak: new THREE.MeshStandardMaterial({color:0xb98d5c, roughness:.6}),
  oakD: new THREE.MeshStandardMaterial({color:0x8f6a42, roughness:.6}),
  cab: new THREE.MeshStandardMaterial({color:0xd8ccb6, roughness:.7}),
  cabD: new THREE.MeshStandardMaterial({color:0xc4b59b, roughness:.7}),
  black: new THREE.MeshStandardMaterial({color:0x17181b, roughness:.5}),
  dark: new THREE.MeshStandardMaterial({color:0x2a2d33, roughness:.6, metalness:.3}),
  steel: new THREE.MeshStandardMaterial({color:0x9aa1a8, roughness:.35, metalness:.7}),
  white: new THREE.MeshStandardMaterial({color:0xf4f4f2, roughness:.4}),
  server: new THREE.MeshStandardMaterial({color:0x3b4550, roughness:.5, metalness:.4}),
  net: new THREE.MeshStandardMaterial({color:0x40515f, roughness:.5, metalness:.3}),
  proj: new THREE.MeshStandardMaterial({color:0xf1f0ec, roughness:.4}),
  mattress: new THREE.MeshStandardMaterial({color:0xf0e9dc, roughness:.9}),
  concrete: new THREE.MeshStandardMaterial({color:0xcfd3d6, roughness:.9}),
  bal: new THREE.MeshStandardMaterial({color:0xd7dcdf, roughness:.8}),
  water: new THREE.MeshStandardMaterial({color:0xe6e6e6, roughness:.4, metalness:.2}),
};

// ---------- 几何辅助（世界 mm：x 右, y 离窗, z 高） ----------
const groups = { walls: new THREE.Group(), wallsCut: new THREE.Group(), ceil: new THREE.Group(), labels: new THREE.Group(), stuff: new THREE.Group(), tall: new THREE.Group(), tallCut: new THREE.Group() };
Object.values(groups).forEach(g => scene.add(g));
function box(x0,y0,z0,x1,y1,z1, m, parent, shadow=true){
  const geo = new THREE.BoxGeometry((x1-x0)*M, (z1-z0)*M, (y1-y0)*M);
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set((x0+x1)/2*M, (z0+z1)/2*M, -(y0+y1)/2*M);
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  (parent||groups.stuff).add(mesh); return mesh;
}
function tallBox(x0,y0,z0,x1,y1,z1,m){ box(x0,y0,z0,x1,y1,z1,m,groups.tall); box(x0,y0,z0,x1,y1,Math.min(z1,1600),m,groups.tallCut); }
function wall(x0,y0,x1,y1, h=2900){
  box(x0,y0,0,x1,y1,h, mat.wall, groups.walls);
  box(x0,y0,0,x1,y1,420, mat.wallCut, groups.wallsCut);
}
function label(text, x, y, z, scale=1){
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = '600 40px "Avenir Next","PingFang SC","Hiragino Sans GB",sans-serif';
  const w = Math.ceil(g.measureText(text).width) + 40; c.width = w; c.height = 72;
  g.font = '600 40px "Avenir Next","PingFang SC","Hiragino Sans GB",sans-serif';
  g.fillStyle = 'rgba(28,30,34,.82)'; roundRect(g, 0, 8, w, 56, 12); g.fill();
  g.fillStyle = '#f5f1e8'; g.textBaseline = 'middle'; g.fillText(text, 20, 37);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map:t, depthTest:false, depthWrite:false, sizeAttenuation:false}));
  s.scale.set(w/72*0.024*scale, 0.024*scale, 1); s.position.set(x*M, z*M, -y*M); s.renderOrder = 10; groups.labels.add(s);
}
function roundRect(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }

// ---------- 结构 ----------
const CEIL = 2900;
// 地面
box(-4400,-300,-80,2900,3175,0, mat.floor, groups.stuff, false).receiveShadow = true;
box(-2325,3175,-80,2900,5500,0, mat.floor, groups.stuff, false).receiveShadow = true;
box(90,-1700,-80,2210,-300,0, mat.bal, groups.stuff, false);           // 露台
box(-650,-1400,-80,90,-300,0, mat.concrete, groups.stuff, false);      // 冷气机平台
// 天花（完整墙模式）
box(-4400,-300,CEIL,2900,3175,CEIL+40, mat.ceil, groups.ceil, false); box(-2325,3175,CEIL,2900,5500,CEIL+40, mat.ceil, groups.ceil, false);
// 墙
[[-4400,-300,-4200,0],[-2250,-300,-2075,0],[-125,-300,90,0],[2210,-300,2900,0],   // 窗墙实体段
 [-4400,0,-4250,3175],[-4400,3025,-2250,3175],[-2325,3100,-2250,5500],[-2325,5350,2900,5500],
 [2650,0,2900,4250],[2650,5350,2900,5500],[-2200,0,-2125,2200],[-2200,2950,-2125,3025],[-75,0,0,2050],
 [-2125,2050,-860,2150],[-175,2050,0,2150],[-2250,3025,-1490,3100],[-800,3025,-725,5350],[970,4750,1070,5350],
 [2210,-1700,2650,-300]].forEach(w => wall(...w));
// 门楣（门洞上方墙）
[[-2200,2200,-2125,2950],[-860,2050,-175,2150],[-1490,3025,-800,3100]].forEach(([a,b,c,d]) => box(a,b,2100,c,d,CEIL, mat.wall, groups.walls));
box(2650,4250,2100,2900,5350,CEIL, mat.wall, groups.walls);
// 窗：MBR/BR 铝窗（矮墙 600，窗到 2400，推测）；客厅落地玻璃/趟门
function windowUnit(x0,x1,sill,head){
  box(x0,-300,0,x1,0,sill, mat.wall, groups.walls); box(x0,-300,0,x1,0,Math.min(sill,420), mat.wallCut, groups.wallsCut);
  box(x0,-300,head,x1,0,CEIL, mat.wall, groups.walls);
  box(x0,-200,sill,x1,-100,head, mat.glass, groups.walls, false);
  box(x0,-220,sill-30,x1,-80,sill, mat.alu, groups.walls); box(x0,-220,head,x1,-80,head+30, mat.alu, groups.walls);
  const n = Math.round((x1-x0)/1000); for (let i=1;i<n;i++){ const xm = x0+(x1-x0)*i/n; box(xm-15,-220,sill,xm+15,-80,head, mat.alu, groups.walls); }
}
windowUnit(-4200,-2250,500,2500); windowUnit(-2075,-125,500,2500);
// 客厅：趟门 972-2210 + 固定玻璃 90-972，通高
box(90,-200,0,2210,-100,CEIL, mat.glass, groups.walls, false);
[90,972,1600,2210].forEach(x => box(x-15,-220,0,x+15,-80,CEIL, mat.alu, groups.walls));
box(90,-220,-10,2210,-80,40, mat.alu, groups.walls); box(90,-220,CEIL-40,2210,-80,CEIL, mat.alu, groups.walls);
[90,972,1600,2210].forEach(x => box(x-15,-220,0,x+15,-80,420, mat.alu, groups.wallsCut));
// 露台栏河（玻璃）+ 扶手
box(90,-1700,0,2210,-1620,1100, mat.glass, groups.stuff, false); box(90,-1710,1080,2210,-1610,1130, mat.alu);
box(-650,-1400,0,90,-1330,1100, mat.alu);   // 冷气机平台百叶（示意）
// 大门（1.1 m，开 60°）
{ const g = new THREE.Group(); g.position.set(2.65, 0, -5.35); const leaf = box(-1100,0,0,0,50,2100, mat.oakD, g); leaf.position.set(-0.55,1.05,-0.025); g.rotation.y = -Math.PI/3; groups.stuff.add(g); }
// 房门（示意，半开）
function doorLeaf(hx,hy,len,rotDeg,z=2050){ const g=new THREE.Group(); g.position.set(hx*M,0,-hy*M); const l=box(0,0,0,len,45,z, mat.cab, g); l.position.set(len/2*M, z/2*M, -22*M); g.rotation.y = rotDeg*Math.PI/180; groups.stuff.add(g); }
doorLeaf(-2162,2950,750,-110);   // MBR 门：向房内
doorLeaf(-860,2100,685,-70);     // BR 门
doorLeaf(-1490,3062,690,110);    // 浴室门

// 入口鞋柜（示範單位做法，薄 0.35 深，让开门扇开尽位）
box(1090,5000,0,1500,5350,1200, mat.cab);
// ---------- 客厅 ----------
box(0,200,120,1000,2100,450, mat.fabric); box(0,200,450,220,2100,930, mat.fabricD);
box(0,200,120,1000,320,660, mat.fabricD); box(0,1980,120,1000,2100,660, mat.fabricD);
box(220,320,450,1000,1980,540, mat.fabricD);
const deskStart = groups.stuff.children.length;
const deskTop = box(1750,2450,700,2650,4250,750, mat.oak);                                    // 桌面
box(1880,2520,0,1980,4180,700, mat.dark); box(2470,2520,0,2570,4180,700, mat.dark);   // 桌腿
[2900,3400,3900].forEach((yc,i)=>{ [850,1200].forEach((zb,j)=>{
  box(2600,yc-250,zb,2622,yc+250,zb+300, mat.black);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.487,0.274), new THREE.MeshBasicMaterial({map:monitorTexture(i*2+j)}));
  m.position.set(2.598, (zb+150)*M, -yc*M); m.rotation.y = -Math.PI/2; groups.stuff.add(m);
  box(2570,yc-20,zb+120,2600,yc+20,zb+200, mat.steel);   // 支臂
});});
box(1980,3820,560,2280,4120,640, mat.net);                                     // 桌下 PDU（随桌升降）
box(1790,2500,750,1990,2640,790, mat.net);                                     // Wi-Fi7 桌面路由器（AP 模式）
const deskItems = groups.stuff.children.slice(deskStart);
const deskOriginal = deskItems.map(o=>o.position.clone());
box(2350,50,2760,2500,2450,CEIL, mat.black);                                   // 幕壳
const screenGroup = new THREE.Group(); groups.stuff.add(screenGroup);
{ box(2382,140,650,2398,2360,1895, mat.black, screenGroup);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.214,1.245), new THREE.MeshBasicMaterial({map:movieTexture()}));
  s.position.set(2.381, 1.2725, -1.25); s.rotation.y = -Math.PI/2; screenGroup.add(s); }
box(50,1150,2650,450,1550,2850, mat.proj); box(240,1340,2850,260,1360,CEIL, mat.steel);   // 大变焦4K机 距幕2.10-2.40
box(0,60,2700,2300,220,CEIL, mat.cab);                                         // 窗帘盒
// 窗帘（收在两侧）
{ const cm = new THREE.MeshStandardMaterial({color:0x8a7f70, roughness:1}); box(0,120,0,260,200,2700, cm, groups.walls); box(2040,120,0,2300,200,2700, cm, groups.walls); }
// 厨房
box(-725,4750,0,970,5350,900, mat.cab); box(-725,4740,900,970,5350,940, mat.cabD);
tallBox(370,4690,0,970,5350,1860, mat.white); box(380,4680,300,960,4700,1700, new THREE.MeshStandardMaterial({color:0xdcdcdc, roughness:.35, metalness:.5}));   // 雪柜（示範單位：靠大门端）
// 舱门：圆形玻璃门 + 深色圈，凸出前脸 2 cm；axis 'y'=门朝室内(-y)，'x'=门朝 +x
function porthole(cx, cy, cz, r, axis){
  const mk = (rad, th, m) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, th, 32), m); if (axis==='x') g.rotation.z = Math.PI/2; else g.rotation.x = Math.PI/2; return g; };
  const off = (d) => axis==='x' ? [ (cx+d)*M, cz*M, -cy*M ] : [ cx*M, cz*M, -(cy-d)*M ];
  const ring = mk(r, 0.03, mat.dark); ring.position.set(...off(15)); ring.castShadow = true; groups.stuff.add(ring);
  const glass = mk(r*0.78, 0.012, new THREE.MeshPhysicalMaterial({color:0x8fb3c9, roughness:.05, metalness:.1, transparent:true, opacity:.55})); glass.position.set(...off(32)); groups.stuff.add(glass);
  const drum = mk(r*0.7, 0.02, new THREE.MeshStandardMaterial({color:0x5c6670, roughness:.6, metalness:.5})); drum.position.set(...off(-10)); groups.stuff.add(drum);
}
const front = new THREE.MeshStandardMaterial({color:0xf7f7f5, roughness:.35});
// 洗衣机（嵌于 L 段柜下，门朝客厅 +x）—— 位置以开发商实际来去水位为准
box(-147,3720,120,-125,4320,880, front); porthole(-125, 4020, 500, 0.235, 'x'); box(-140,3760,820,-127,3900,860, mat.dark);
// 干衣机（放 L 段台面上、洗衣机正上方）
box(-700,3720,940,-100,4320,1790, mat.white); box(-100,3725,940,-88,4315,1790, front);
porthole(-88, 4020, 1330, 0.235, 'x'); box(-90,3760,1690,-70,3880,1740, mat.dark); box(-90,3900,1700,-70,4140,1730, mat.steel);
// 水槽（沿墙长段，紧邻转角）
box(-80,4880,900,380,5220,930, mat.steel);
box(-725,3700,0,-125,4690,900, mat.cab); box(-725,3690,900,-125,4700,940, mat.cabD);   // L 段柜体+台面（示範單位证实 L 形；V6 电磁炉保留）
box(-725,3800,2150,-125,4600,2900, mat.cab);                                  // L 段上柜
box(-725,4750,2150,970,5350,2900, mat.cab);                                   // 沿墙上柜
// ---------- BR ----------
box(-295,150,0,-75,890,440, mat.server); box(-292,150,20,-80,175,420, mat.dark);
box(-295,950,0,-75,1350,400, mat.net);
// 设备储物墙（客厅共墙，600 深，四层）——V6：MBR 共墙留白
{ const sh = mat.cab, shd = mat.cabD;
  box(-675,100,0,-75,1700,20, sh);                       // 底板
  box(-675,100,800,-75,1700,830, sh);                    // 0.8 层板（T630+UPS 之上）
  box(-675,100,1250,-75,1700,1280, sh);                  // 1.25 层板（机架之上）
  box(-675,100,1650,-75,1700,1680, sh);                  // 1.65 层板（配件层之上）
  box(-675,100,1680,-75,1700,CEIL, sh);                  // 1.65-顶 封闭吊柜（450 深段简化为整体）
  box(-675,90,1680,-665,1710,CEIL, shd);                 // 吊柜门缝暗示
  box(-675,1400,1680,-425,1700,CEIL, mat.dark);          // 梯位竖槽 0.25 宽
  box(-675,100,0,-665,1700,1680, shd);                   // 侧板
  box(-295,950,400,-75,1350,760, mat.net); }             // 机架层设备（ONT/路由/配线/交换）
box(-1500,1930,2300,-900,2050,2600, mat.white);                                // 冷气
// ---------- MBR ----------
box(-4250,0,0,-2200,1850,35, mat.cab);
box(-4250,0,35,-4230,1850,350,mat.cab);box(-2220,0,35,-2200,1850,350,mat.cab);
box(-3200,0,35,-3185,1835,350,mat.cab);box(-3200,0,325,-2200,1835,350,mat.cab); box(-4165,10,350,-2285,1840,570, mat.mattress);
// V7：左侧储物从上方取物，右侧两只独立浅抽屉。
const drawerParts=[];
for(const [x0,x1] of [[-3185,-2720],[-2680,-2220]]){
 const g=new THREE.Group(); groups.stuff.add(g); drawerParts.push(g);
 box(x0,1400,45,x1,1835,75,mat.cab,g);
 box(x0,1835,40,x1,1855,310,mat.oak,g);
 box(x0+25,1855,150,x1-25,1870,165,mat.steel,g);
}
const liftLid=new THREE.Group();liftLid.position.set(-4.25,.35,0);groups.stuff.add(liftLid);
box(0,0,0,1050,1850,25,mat.oak,liftLid);
const mattressMesh=groups.stuff.children.find(o=>o.material===mat.mattress);
// 开启演示隐藏床垫；实际需移开床垫，不代表带床垫整体升降。
// 床头侧墙 通顶趟门柜 1.1 长 × 0.65 深
tallBox(-4250,1850,0,-3600,2950,CEIL, mat.cab); tallBox(-3610,1850,0,-3600,2950,CEIL, mat.cabD);
// 顶墙 开放双杆挂区（B 案：退出转角，650 宽 × 杆深 550）——上顶板放行李箱
{ const G = groups.tall, Gc = groups.tallCut;
  // 完整层高版（剖切时隐藏）
  box(-3600,2450,0,-2950,3025,30, mat.cab, G);                    // 底
  box(-3600,2450,1100,-2950,3025,1130, mat.cab, G);               // 下杆层板
  box(-3600,2450,2150,-2950,3025,2180, mat.cab, G);               // 上杆层板
  box(-3600,2450,2600,-2950,3025,2630, mat.cab, G);               // 顶板（放行李箱）
  box(-3595,2700,1100,-2955,2740,1130, mat.steel, G);             // 下挂杆
  box(-3595,2700,2150,-2955,2740,2180, mat.steel, G);             // 上挂杆
  box(-3600,2440,30,-3590,3025,2600, mat.cabD, G); box(-2960,2440,30,-2950,3025,2600, mat.cabD, G);
  // 剖切版：只留 1.6 m 以下
  box(-3600,2450,0,-2950,3025,30, mat.cab, Gc);
  box(-3600,2450,1100,-2950,3025,1130, mat.cab, Gc);
  box(-3595,2700,1100,-2955,2740,1130, mat.steel, Gc);
  box(-3600,2440,30,-3590,3025,1600, mat.cabD, Gc); box(-2960,2440,30,-2950,3025,1600, mat.cabD, Gc); }
// ---------- 浴室 ----------
box(-2250,4400,0,-1300,5275,2050, mat.glass, groups.walls, false); box(-2200,3300,0,-1500,3800,850, mat.white);
box(-1200,3450,0,-850,3900,420, mat.white); box(-1150,3850,420,-900,3950,780, mat.white);
// ---------- 露台设备 ----------
box(100,-700,1200,450,-350,1900, mat.water); box(-600,-1300,0,-100,-400,800, mat.steel);

// 人形比例尺 1.78 m（站在入口区）
{ const pm = new THREE.MeshStandardMaterial({color:0x6b7a8a, roughness:.8});
  const g = new THREE.Group(); g.position.set(1.7, 0, -4.6);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.19,1.05,14), pm); body.position.y = 1.02; body.castShadow = true; g.add(body); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.19,14,10), pm); sh.position.y = 1.52; sh.scale.set(1,0.5,1); g.add(sh);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), pm); head.position.y = 1.67; head.castShadow = true; g.add(head);
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.13,0.5,12), pm); legs.position.y = 0.25; g.add(legs);
  groups.stuff.add(g); label('1.78 m 比例人', 1700, 4600, 1950, .8); }
// ---------- 标注 ----------
label('电动沙发 1.90 m wall-hugger · 背靠 BR 墙', 500, 1150, 1250);
label('100″ 电动幕 · 视距 2.0 m', 2380, 1250, 2150);
label('升降桌1800 · 800/900可比 · 六屏', 2200, 3400, 1900);
label('桌下 PDU 随桌升降 · ONT/路由/交换机全在 BR', 2100, 3950, 900);
label('投影吊装 · 机型待核', 550, 1350, 2500, .9);
label('T630 + UPS · 贴客厅共墙', -185, 750, 1000, .9);
label('设备储物墙 0.6 深 · 四层 · 梯位在吊柜内', -400, 900, 3050, .9);
label('地台深1850 · 左上翻 / 右两抽屉 · 床垫余量待核', -3225, 900, 1000);
label('侧柜 1.1×0.65 通顶 ＋ 顶墙开放双杆挂区（B案）', -3500, 2500, 3050, .9);
label('雪柜(靠门端)', 670, 5000, 2000, .8); label('洗衣机(嵌,门朝厅)', -125, 4020, 1000, .8); label('干衣机(台上)', -100, 4020, 1900, .8); label('水槽', 150, 5050, 1100, .8); label('L段灶具 / 干衣机 · 待交付图核对', -425, 4500, 1300, .8);
label('大门 1.1 m', 2500, 4800, 2350, .8);
label('露台 + 工作平台 · 不可封', 1150, -1000, 1400, .85);

// ---------- 灯光 ----------
const hemi = new THREE.HemisphereLight(0xdfe9f3, 0x8a7a66, 0.75); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1dc, 1.35); sun.position.set(2.5, 6.5, 6.5); sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.near = 1; sun.shadow.camera.far = 30;
sun.shadow.camera.left = -8; sun.shadow.camera.right = 8; sun.shadow.camera.top = 8; sun.shadow.camera.bottom = -8; sun.shadow.bias = -0.0008; scene.add(sun);
const evening = new THREE.DirectionalLight(0xffd6a8, 0.0); evening.position.set(-6, 5, 2); scene.add(evening);
[[1.3,-1.6],[1.6,-4.2],[-1.1,-1.0],[-3.2,-1.5],[-0.0,-4.4]].forEach(([x,z])=>{ const p = new THREE.PointLight(0xfff0dd, 0.28, 6, 2); p.position.set(x, 2.75, z); scene.add(p); });
const beam = new THREE.SpotLight(0xdfe9ff, 1.2, 4.5, 0.62, 0.55, 1.2); beam.position.set(0.55, 2.7, -1.35); beam.target.position.set(2.38, 1.27, -1.25); scene.add(beam); scene.add(beam.target);

// ---------- 视角 ----------
const VIEWS = [
  {k:'1', name:'全景轴测', pos:[-2.2, 9.2, 5.2], tgt:[-0.7, 0.2, -2.7], cut:true, fov:44,
   note:'<h3>全户型俯瞰</h3><ul><li>MBR（左）· BR 机房（中）· 客厅（右），窗墙在前，朝东南。</li><li>墙剖切到 0.4 m 便于看内部；切到「完整」可看真实层高。</li></ul>'},
  {k:'2', name:'客厅', pos:[-1.1, 4.3, 1.4], tgt:[1.5, 0.3, -2.7], cut:true, fov:50,
   note:'<h3>客厅一眼看全</h3><ul><li>沙发背靠 BR 墙，正对入户墙前的 100″ 幕；桌长1.8 m；幕壳、门洞与安装余量待实测。</li><li>ONT/路由/交换机全在 BR，桌下只有 PDU；大变焦 4K 机吊沙发上方，距幕 2.10–2.40 m。</li></ul>'},
  {k:'3', name:'沙发视角', pos:[0.28, 1.1, -1.2], tgt:[2.6, 1.05, -1.3], cut:false, fov:78, labels:false,
   note:'<h3>坐在沙发上</h3><ul><li>幕 2.0 m 外，正对零偏轴；100″水平视角约58°；90″或100″需模拟体验，投影机投射比需另核。</li><li>左手边是桌和 6 屏（在幕左缘之外，不挡）；右手边整面落地玻璃。</li></ul>'},
  {k:'4', name:'桌前', pos:[1.15, 1.55, -3.6], tgt:[2.65, 1.1, -3.35], cut:false, fov:70, labels:false,
   note:'<h3>工作位</h3><ul><li>3×2 六块 22″，外轮廓 1.35–1.45 m，向门侧偏置，与幕布留 ≥100–150 mm。</li><li>桌下只有 PDU（随桌升降）；100G 光纤从 BR 直连 PC，Wi-Fi 7 路由器摆桌面高处。</li></ul>'},
  {k:'5', name:'门口进来', pos:[2.35, 1.6, -5.0], tgt:[0.6, 0.9, -2.0], cut:false, fov:80, labels:false,
   note:'<h3>进门第一眼</h3><ul><li>请切换坐姿与退椅，检查工作位侧通行。标示为该截面模型净距，不代表全程最窄通道。</li><li>正前方是过道条 → 浴室/两房；右手就是桌和幕。</li></ul>'},
  {k:'6', name:'BR 机房', pos:[-0.3, 4.2, 0.6], tgt:[-1.15, 0.3, -1.1], cut:true, fov:48,
   note:'<h3>BR：机房 + 工作间</h3><ul><li>客厅共墙＝设备储物墙四层：0–0.8 T630+UPS ｜ 0.8–1.25 机架（ONT/路由/配线/交换）｜ 1.25–1.65 配件 ｜ 1.65–顶 封闭吊柜（含梯位竖槽）。</li><li>MBR 共墙留白；温湿度仅用于告警。关门运行的散热、空调控制及设备检修空间尚待设计。</li></ul>'},
  {k:'7', name:'MBR', pos:[-2.2, 4.0, 1.9], tgt:[-3.3, 0.3, -1.6], cut:true, fov:48,
   note:'<h3>MBR：地台床横放</h3><ul><li>地台深1850，床垫1830×1880横放；对应方向仅20 mm总余量，围边待定。左侧上翻、右侧两抽屉；长边上下床。</li><li>⚠ 床前净通道只剩 550–600；侧柜 1.1×0.65 与顶墙挂区争转角，本图画的是 B 案（挂区退到 650 宽）。</li></ul>'},
  {k:'8', name:'露台看进来', pos:[1.3, 1.5, 1.5], tgt:[0.5, 1.0, -2.6], cut:false, fov:75, labels:false,
   note:'<h3>从露台看客厅</h3><ul><li>幕布沿入户墙垂下，不挡露台趟门；放着幕也能出入。</li><li>露台+工作平台连通 ≈3.5 m²，热水炉挂墙，港例不可封。</li></ul>'},
];
let cur = 0, anim = null;
const viewsEl = document.getElementById('views'), noteEl = document.getElementById('note'), vn = document.getElementById('viewname');
VIEWS.forEach((v,i)=>{ const b=document.createElement('button'); b.innerHTML=`<b>${v.k}</b>${v.name}`; b.onclick=()=>go(i); viewsEl.appendChild(b); });
function go(i, instant){
  cur = i; const v = VIEWS[i];
  refreshValidation();
  [...viewsEl.children].forEach((b,j)=>b.classList.toggle('on', j===i));
  noteEl.innerHTML = v.note; vn.innerHTML = `<b>${v.k}</b>${v.name}`;
  setWalls(v.cut); setLabels(v.labels !== false);
  const from = {p:camera.position.clone(), t:controls.target.clone(), f:camera.fov};
  const to = {p:new THREE.Vector3(...v.pos), t:new THREE.Vector3(...v.tgt), f:v.fov};
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (instant || reduce){ camera.position.copy(to.p); controls.target.copy(to.t); camera.fov = to.f; camera.updateProjectionMatrix(); return; }
  const t0 = performance.now(); anim = {from,to,t0,dur:750};
}
function setWalls(cut){ groups.walls.visible = !cut; groups.ceil.visible = !cut; groups.wallsCut.visible = cut; groups.tall.visible = !cut; groups.tallCut.visible = cut; tW.classList.toggle('on', cut); tW.querySelector('.s').textContent = cut ? '剖切(墙0.4/高柜1.6)' : '完整层高'; }
const tS = document.getElementById('tScreen'), tW = document.getElementById('tWalls'), tL = document.getElementById('tLabels'), tSun = document.getElementById('tSun');
tS.onclick = ()=>{ screenGroup.visible = !screenGroup.visible; beam.visible = screenGroup.visible; tS.classList.toggle('on', screenGroup.visible); tS.querySelector('.s').textContent = screenGroup.visible ? '放下' : '收起'; };
tW.onclick = ()=> setWalls(!groups.wallsCut.visible);
function setLabels(on){ groups.labels.visible = on; tL.classList.toggle('on', on); tL.querySelector('.s').textContent = on ? '显示' : '隐藏'; }
tL.onclick = ()=> setLabels(!groups.labels.visible);
let day = true;
tSun.onclick = ()=>{ day = !day; sun.intensity = day ? 1.35 : 0.15; evening.intensity = day ? 0 : 0.5; hemi.intensity = day ? 0.75 : 0.35; renderer.toneMappingExposure = day ? 1.05 : 0.9; tSun.classList.toggle('on', day); tSun.querySelector('.s').textContent = day ? '上午·东南' : '傍晚·室内灯'; };
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const i = '12345678'.indexOf(e.key); if (i>=0) go(i);
  if (e.key==='s'||e.key==='S') tS.click(); if (e.key==='w'||e.key==='W') tW.click(); if (e.key==='l'||e.key==='L') tL.click();
});

// V7 validation: all furniture envelopes are proposals, not certified clearances.
const validation={depth:800,chairOut:false,storage:false,standing:false,sofa:false,dimensions:true};
const chair=new THREE.Group();groups.stuff.add(chair);
box(-300,-300,420,300,300,490,mat.dark,chair);
box(-340,-300,490,-280,300,1030,mat.fabricD,chair);
box(-40,-40,100,40,40,420,mat.steel,chair);
box(-330,-270,60,330,270,100,mat.dark,chair);
const footrest=box(1000,340,240,1550,1960,440,mat.fabric);footrest.visible=false;
const measures=new THREE.Group();scene.add(measures);
const measureMaterial=new THREE.LineBasicMaterial({color:0x267d99,depthTest:false});
function clearMeasures(){
 for(const o of [...measures.children]){measures.remove(o);if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==measureMaterial){if(o.material.map)o.material.map.dispose();o.material.dispose();}}
}
function dimension(a,b,text){
 const pts=[new THREE.Vector3(a[0]/1000,a[2]/1000,-a[1]/1000),new THREE.Vector3(b[0]/1000,b[2]/1000,-b[1]/1000)];
 const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),measureMaterial);l.renderOrder=11;measures.add(l);
 const dx=Math.abs(a[0]-b[0])>Math.abs(a[1]-b[1]);
 for(const p of [a,b]){const q=dx?[0,70,0]:[70,0,0];const tick=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3((p[0]-q[0])/1000,p[2]/1000,-(p[1]-q[1])/1000),new THREE.Vector3((p[0]+q[0])/1000,p[2]/1000,-(p[1]+q[1])/1000)]),measureMaterial);tick.renderOrder=11;measures.add(tick);}
 label(text,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2+100,.88);
 measures.add(groups.labels.children[groups.labels.children.length-1]);
}
function setButton(id,active,text){const b=document.getElementById(id);b.setAttribute('aria-pressed',String(active));b.classList.toggle('on',active);b.querySelector('.s').textContent=text;}
function refreshValidation(){
 const v=validation,edge=2650-v.depth;
 // Keep monitors near the wall; only tabletop width and front support move.
 deskItems.forEach((o,i)=>{o.position.copy(deskOriginal[i]);o.position.y+=v.standing?.35:0;});
 deskTop.scale.x=v.depth/900;deskTop.position.x=(2650-v.depth/2)/1000;
 deskItems[1].position.x=deskOriginal[1].x+(900-v.depth)/1000;
 chair.position.set((edge-550-(v.chairOut?400:0))/1000,0,-3.35);
 footrest.visible=v.sofa;
 drawerParts.forEach(g=>g.position.z=v.storage?-.45:0);
 liftLid.rotation.x=v.storage?Math.PI*.32:0;
 mattressMesh.visible=!v.storage;
 setButton('depthToggle',v.depth===900,`${v.depth} mm · 方案 ${v.depth===800?'A':'B'}`);
 setButton('chairToggle',v.chairOut,v.chairOut?'后退 400 mm':'坐姿');
 setButton('storageToggle',v.storage,v.storage?'左上翻 / 右抽屉拉出':'关闭');
 setButton('deskToggle',v.standing,v.standing?'站姿 1100 mm':'坐姿 750 mm');
 setButton('sofaToggle',v.sofa,v.sofa?'展开至1550 · 假设':'收拢');
 setButton('measureToggle',v.dimensions,v.dimensions?'显示':'隐藏');
 document.getElementById('deskFact').textContent=`1.8 × ${(v.depth/1000).toFixed(1)} m`;
 const passage=edge-550-(v.chairOut?400:0)-340+125;
 const bedGap=2450-1870-(v.storage?450:0);
 const sofaGap=2382-(v.sofa?1550:1000);
 clearMeasures();measures.visible=v.dimensions;
 if([0,1,3,4,7].includes(cur))dimension([-125,3350,80],[edge-550-(v.chairOut?400:0)-340,3350,80],`椅背至厨房侧 ${passage} mm · 模型`);
 if([0,6].includes(cur))dimension([-3000,1870+(v.storage?450:0),150],[-3000,2450,150],`抽屉前至挂区 ${bedGap} mm`);
 if([0,1,2,7].includes(cur))dimension([v.sofa?1550:1000,1250,500],[2382,1250,500],`沙发前至幕 ${sofaGap} mm`);
 let notes=[];
 if(cur===6){notes=[`<b>右抽屉前余量 ${bedGap} mm</b>（挂衣区对应截面）。${v.storage?'抽屉已拉出450 mm；正前方不足站人，需从右侧取物。':'打开储物可检查抽屉取物空间。'}`,'左侧上翻盖避开衣柜；演示移开整块床垫，适合低频储物。上翻五金及承重待深化。','床垫对应方向总余量仅20 mm；此版未扩大床体，实物与围边仍待确认。'];}
 else if(cur===5){notes=['<b>机房尚未完成散热验证</b>','设备柜沿用V6。请补实际设备外形、功耗、风向和接线弯曲空间，再确认柜深及空调策略。'];}
 else{notes=[`<b>椅背至厨房侧 ${passage} mm</b>（y=3350截面，${v.chairOut?'退椅':'坐姿'}）。${passage<600?'低于本方案600 mm检查线，标为拥挤。':'不代表全程最窄通道；门扇、取衣及搬运需另核。'}`,`桌深800比900在此截面多100 mm；椅子外形为680×600假设。`,`沙发前至幕 ${sofaGap} mm；展开深1550为假设，须换成所选型号实测值。`];}
 document.getElementById('validation-result').innerHTML=notes.map(n=>`<p>${n}</p>`).join('');
}
for(const [id,key] of [['chairToggle','chairOut'],['storageToggle','storage'],['deskToggle','standing'],['sofaToggle','sofa'],['measureToggle','dimensions']]){
 document.getElementById(id).onclick=()=>{validation[key]=!validation[key];refreshValidation();};
}
document.getElementById('depthToggle').onclick=()=>{validation.depth=validation.depth===800?900:800;refreshValidation();};
refreshValidation();

window.__go = (p,t,f)=>{ anim=null; camera.position.set(...p); controls.target.set(...t); if(f){camera.fov=f; camera.updateProjectionMatrix();} };
function resize(){ const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize); resize();
go(0, true);
function ease(t){ return t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; }
function tick(now){
  if (anim){ const k = Math.min(1,(now-anim.t0)/anim.dur), e = ease(k);
    camera.position.lerpVectors(anim.from.p, anim.to.p, e); controls.target.lerpVectors(anim.from.t, anim.to.t, e);
    camera.fov = anim.from.f + (anim.to.f-anim.from.f)*e; camera.updateProjectionMatrix(); if (k>=1) anim = null; }
  controls.update(); renderer.render(scene, camera); requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();
