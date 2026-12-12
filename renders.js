/* 海瑅灣 69C · 效果图清单（gallery.js 读这里）
 * 两套引擎渲同一个 SketchUp 模型（sketchup/render/hk69c-vray.skp，全家具）的同 8 个机位，方便对比。
 * 图片放 renders/<引擎>/NN.jpg（原图长边缩到 2400），缩略图放 renders/<引擎>/thumb/NN.jpg（长边 480）；某张还没出就不写，网页上显示「待出」。
 * 效果图只看空间感、光线和材质方向；尺寸、净距以 3D 模型和 sketchup/ 为准。
 */
window.HK69C_RENDERS = {
  model: "sketchup/render/hk69c-vray.skp（41dee2e，全家具）",
  engines: [
    { key: 'vray', name: 'V-Ray', note: "V-Ray 7 · Windows 电脑 CPU 渲染 · Sun & Sky 日光 · 玻璃换真实折射、灯带发光" },
    { key: 'd5', name: 'D5 Lite', note: "D5 Lite · Mac 本机渲染 · 傍晚斜阳、暖色调 · 木作、地板、布、石材贴纹理（按模型原色）· 灯带发光" }
  ],
  shots: [
    { id: "01", name: "客厅 · 入户看窗", d5: { file: "renders/d5/01.jpg", thumb: "renders/d5/thumb/01.jpg", size: "原图 3840×2560", time: "渲染 4 分 39 秒" } },
    { id: "02", name: "客厅 · 窗边看入户", d5: { file: "renders/d5/02.jpg", thumb: "renders/d5/thumb/02.jpg", size: "原图 3840×2560", time: "渲染 4 分 32 秒" } },
    { id: "03", name: "客厅 · 沙发看电视墙", d5: { file: "renders/d5/03.jpg", thumb: "renders/d5/thumb/03.jpg", size: "原图 3840×2560", time: "渲染 5 分 10 秒" } },
    { id: "04", name: "主人房 · 门口看床头", d5: { file: "renders/d5/04.jpg", thumb: "renders/d5/thumb/04.jpg", size: "原图 3840×2560", time: "渲染 4 分 14 秒" } },
    { id: "05", name: "主人房 · 床尾看窗", d5: { file: "renders/d5/05.jpg", thumb: "renders/d5/thumb/05.jpg", size: "原图 3840×2560", time: "渲染 4 分 12 秒" } },
    { id: "06", name: "书房电脑室 · 门口看窗", d5: { file: "renders/d5/06.jpg", thumb: "renders/d5/thumb/06.jpg", size: "原图 3840×2560", time: "渲染 4 分 34 秒" } },
    { id: "07", name: "入户 · 雪柜前看边柜与圆桌", d5: { file: "renders/d5/07.jpg", thumb: "renders/d5/thumb/07.jpg", size: "原图 3840×2560", time: "渲染 4 分 21 秒" } },
    { id: "08", name: "入户 · 门顶吊柜", d5: { file: "renders/d5/08.jpg", thumb: "renders/d5/thumb/08.jpg", size: "原图 3840×2560", time: "渲染 4 分 24 秒" } }
  ]
};
