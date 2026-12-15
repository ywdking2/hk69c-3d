/* 方案要点 + 最近改动（12-14 晚加：用户「网站上信息是不是有点太少」）。
 * 只写「现在定了什么」，经过和尺寸推导在 README；改了方案要同步改这里（tests/validation.cjs 会查几条关键事实）。
 * view：点房间时 3D 跳到第几个视角（app.js VIEWS 的序号，从 0 数）；shots：效果图机位号；pages：立面交底图页（drawings/v8/pNN.png）。
 */
window.HK69C_PLAN = {
  updated: '2026-12-15 下午',
  rooms: [
    {
      key: 'living', name: '客厅', view: 2, shots: ['01', '02', '03', '06', '12', '13'], pages: [['E1 电视墙', 4], ['E2 入户墙', 5]],
      points: [
        '电视墙：贴书房共墙做 150 厚假墙，面层浅灰哑光艺术漆（和发展商吊柜同色）；LG OLED 83 吋嵌在龛里、屏面和墙齐平，龛四周一圈灯带，单独一路、可调光；龛比电视四周各大 20（12-15 下午由 35 收窄，龛两边留墙从 5 / 4 mm 加到约 20，走廊端外转角才收得了边；电视型号定了按实物宽 + 2×20 定龛宽）。',
        '电视上方是开放橡木龛 + 八扇浅灰顶柜门；下方悬空矮柜离地 200，细竖格栅橡木门 + 洞石台面，两头放前置 HomePod 第二代。',
        '沙发：电动 wall-hugger 2.0 m，背靠入户墙；眼位到屏约 2.05 m，83 吋水平视角约 48°。',
        '沙发上方两张 60×120 画（古铜细框 + 白卡纸 + 无反光玻璃），两盏筒灯洗墙；画两边的搁板放后环绕 HomePod mini 2。',
        '窗帘单向开，收拢在入户墙结构柱前，窗帘盒里留两个电机电源位。',
        '客厅天花不做假天花，筒灯明装；走线槽还是做一条假天花带，收楼问装修公司。'
      ]
    },
    {
      key: 'entry', name: '入户 · 餐位', view: 7, shots: ['06', '07', '08'], pages: [['E2 入户墙', 5], ['E8 鞋柜墙', 11]],
      points: [
        '卡座沿入户墙 1120×520：橡木底座两个按弹抽屉，科技布座垫，靠背 930 和沙发齐；配方桌 1000×600、两把椅子。',
        '卡座上方挂第三张画、对桌心；正上方一盏筒灯照桌面（原来的吊灯取消）。',
        '回家角 400 宽（12-15 凌晨改，原来的钥匙龛 + 挂衣杆 + 圆角换鞋搁板取消）：拖鞋搁板（橡木格栅，离地 160–200，板下放常穿的拖鞋）、随手台（810–930，台面和卡座靠背一条线，一个按弹薄抽屉放钥匙门卡），墙上挂 HomeView。',
        'HomeView 壁挂款贴回家角墙（12-15 上午改）：屏幕中心离地 1450，挂座另买，背后预埋接线盒取电；随手台上方墙上一个 13A＋USB-C 给手机、手表充电。随手台底、拖鞋搁板底两条灯带接门磁或人体感应做「回家灯」。',
        '洞洞板挪到门后（12-15 上午改）：大门和鞋柜之间那段墙，400×900，贴鞋柜那头、离地 1200–2100；两只古铜钩 2000 挂外套（外套挂起来约 50 宽，靠柜那只离柜 27 cm 才不蹭柜）、一只 1650 挂包。大门装门吸限位 75°，开门时门扇挡住外套，门停住时会轻压靠合页那件的袖子；直着进门净宽约 62 cm（开到底 85 cm），搬大件时拆门吸。长大衣进卧室衣柜。',
        '入户门内天花一盏筒灯，对门洞中线，门边开关单独一路（12-14 晚加）。',
        '鞋柜墙：入口鞋柜 410×350 通顶（12-15 按示范单位视频改：大门旁是和大门同色（浅灰米木纹）的到顶高柜，柜门中间一条横拉手槽，里面鞋架 + 电箱；宽深收楼量），旁边门后洞洞板；门顶吊柜取消。'
      ]
    },
    {
      key: 'study', name: '书房', view: 4, shots: ['09', '14', '15'], pages: [['E3 书桌墙', 6], ['E4 洞洞板墙', 7], ['E5 房门墙', 8]],
      points: [
        '定做书桌 1800×800、面高 750，贴主人房共墙，桌下不落腿；六块 24 吋屏用双立杆支架，左右两列往里转 35°。',
        '桌下一排：窗端主机 + UPS，门端 T630 + 独立落地机架（光猫、路由、交换机）；12-15 下午主机、UPS 往窗端靠，T630 和机架往门端挪 70，中间全进深腿位 410 → 565（T630 背后留 100 排风）。',
        '桌上方吊柜 1800×350，底高 2.2 m，浅灰门，转角一扇小门；桌右端满宽书架四格，放书、游戏机、相机。',
        '屏幕对面那面墙：洞洞板 600×900 和 60×90 画并排对称，洞洞板后贴深色背衬、加背光。',
        '窗做落地帘（电动双轨：遮光＋纱），收拢在窗东边那段实墙前，整扇窗让得出来。',
        '待入住实听：T630 隔墙是主人房床尾，夜里硬盘声听不听得到。'
      ]
    },
    {
      key: 'mbr', name: '主人房', view: 5, shots: ['04', '05', '10', '11'], pages: [['E6 床头墙', 9], ['E7 衣柜', 10]],
      points: [
        '衣柜放门后壁龛（宽 2000）：上下六扇都是浅灰哑光实心门（12-15 下午定稿，下门原来是茶色玻璃门），门板开槽嵌入式拉手、不凸出；柜内深烟熏胡桃，两层短衣区、长衣区、拉出式西裤架、七个抽屉，开门感应灯带。',
        '房门装限位，开到 80°（开到 90° 把手会撞衣柜门）。',
        '床头：软包床屏到 1250 高；走道那侧 450 宽木背板 + 窄搁板代替床头柜，搁板底灯带。',
        '地台床，地台前沿灯带；床头挂一张 120×60 画。',
        '台灯放窗台床尾那头：蘑菇形、暖光可调，建议充电款（窗台边没插座）。'
      ]
    },
    {
      key: 'kitchen', name: '厨房洗衣', view: 6, shots: [], pages: [['点位表 1–30', 2], ['点位表 31–36', 3]],
      points: [
        '厨房电器都是发展商的：雪柜、双头电磁炉、拉出式抽油烟机、蒸焗炉、二合一洗衣乾衣机；没有洗碗碟机。',
        '过道一端加一格干衣机（选热泵式），洗衣机格、干衣机格都加门，跟发展商厨柜同款同色。',
        '干衣机冷凝水接洗衣机去水位（点位表第 31 项）。',
        '电器摆位按示范单位实拍推定，收楼核实。'
      ]
    },
    {
      key: 'bath', name: '浴室 · 露台', view: 0, shots: [], pages: [],
      points: [
        '浴室照发展商交楼不改：洗手盆柜、镜柜、坐厕、淋浴间，没有浴缸。',
        '露台放一把户外防水摇椅，在西段固定玻璃前、面朝海，进出那段空着。'
      ]
    },
    {
      key: 'finish', name: '颜色材质', view: null, shots: ['03', '10'], pages: [],
      points: [
        '大面浅、小件深：艺术漆和高柜门统一用发展商吊柜那种浅灰，门框、踢脚做墙色。',
        '木：客厅小件（矮柜、木龛、卡座底座、方桌、回家角）烟熏橡木；主人房、书房大件（地台、床头背板、书桌、书架、洞洞板）浅一档的自然橡木；衣柜内深胡桃。',
        '金属只用一种深古铜：画框、衣柜拉手和挂杆、门后洞洞板挂钩、门吸。',
        '石头只留电视矮柜的洞石台面。'
      ]
    },
    {
      key: 'power', name: '灯光与电', view: null, shots: [], pages: [['点位表 1–30', 2], ['点位表 31–36', 3]],
      points: [
        '客厅 6 盏明装筒灯（Ø80、2700 K、Ra≥90、深藏防眩）：洗画 2、基础照明 2、餐桌 1、入户 1。',
        '灯带全屋统一 2700–3000 K、可调光、Ra≥90，一律带乳白罩铝槽，看不到灯珠。',
        '插座、出线、电源位共 36 项，见立面交底图的点位表；标「待定」的收楼后再定。',
        '网线：书房机架 → 过道吸顶 AP 走 Cat6A；主机到电视用 HDMI 光纤线，经共墙低位穿墙，约 4.6 m。',
        '三台冷气挂机按示范单位推定位置画，收楼核实。'
      ]
    }
  ],
  changes: [
    { d: '12-15 下午', t: '主人房衣柜定稿（B 方案简化版）：下面三扇茶玻门改浅灰哑光实心门、开槽嵌入式拉手，门背挂篮不做，西裤架、七个抽屉、深胡桃内胆、开门感应灯带照旧；衣柜效果图（白天关门、傍晚关门、柜门全开）在重出。网页和模型说明里隐去楼层、座号和单位号。' },
    { d: '12-15 下午', t: '看了一份外部设计点评，先改两条 P0：① 电视龛四周余量 35 → 20，龛 1886×1102，两边留墙 5 / 4 → 20 / 19（电视位置不动）；② 书房桌下全进深腿位 410 → 565（主机、UPS 靠窗端，T630 和机架往门端挪 70）。效果图、立面交底图还是改前的样子，定了再重出。沙发和卡座之间 220 的空当照旧留着。' },
    { d: '12-15 上午', t: '洞洞板从回家角挪到门后（大门和鞋柜之间那段墙，400×900，贴鞋柜那头）：大门加门吸限位 75°，开门时门扇挡住外套；回家角墙上改挂 HomeView 壁挂款（屏幕中心 1.45 m）。入口鞋柜按示范单位视频改成通顶高柜（里面鞋架 + 电箱），外套钩往大门挪约 10 cm，不蹭柜。立面 E2、E8 和点位表已改；预算约 （金额已删）。入户几张效果图（01、02、06、07、08）还是旧回家角，重出后替换。' },
    { d: '12-15 早上', t: '上午 10 点效果图 15 张全部出齐。06 原来两件外套互相穿模（藏青外套里透出米色），把米色外套贴紧洞洞板、侧转 10°，藏青挪到挂钩外端，06、07 重出。下午一套接着出，傍晚的 01、02、06、07、08、12、13 最后重出。' },
    { d: '12-15 凌晨', t: '回家角改成洞洞板 + 随手台 + 拖鞋搁板：钥匙龛、挂衣杆取消，HomeView 挪到随手台上，外套挂洞洞板（上挂衣、下放 HomeView）；效果图 12、13 改拍客厅（电视前看沙发墙、走廊口斜看窗角），书房留 09、14、15。新图在出。效果图加上午 10 点一套（效果图上方按钮切换傍晚 / 上午 / 下午，出一张换一张）。' },
    { d: '12-15 凌晨', t: '傍晚效果图 15 张按最新模型全部出齐：HomePod 改成扁球 mini 和圆角二代；03 去掉天花两块暖色光斑；06 外套不投影，桌下暗斑去掉；01、02、07、08 换上新入户筒灯和圆角钥匙龛。上午、下午两套接着出。' },
    { d: '12-14 深夜', t: '预算按装修公司 12-12 报价的单价规则重算（柜体按立面面积、灯带按米、电位按个，数量从现行模型量）：合计约 （金额已删）。' },
    { d: '12-14 晚', t: '钥匙龛（R50）和换鞋搁板（R40）外壳改圆角，前角是球面；入户门内加一盏筒灯；效果图 06 改拍客厅入户墙（三张画 + 入户门）；网页效果图只留 V-Ray。' },
    { d: '12-14 傍晚', t: '书房做电动落地帘；衣柜玻璃门框改浅灰；电视龛一圈灯带保留、单独一路；餐桌吊灯取消改筒灯，卡座上方的画照挂。' },
    { d: '12-14 下午', t: '主人房衣柜改上实下茶玻，房门限位 80°；书房换 24 吋六屏（两侧内转 35°）、双立杆、吊柜门浅灰、转角加小门、屏幕挂灯；回家角挂钩改挂衣杆。' },
    { d: '12-14 中午', t: '美学调整：颜色统一到发展商浅灰、洗衣/干衣机格加门、客厅加 4 盏筒灯、卧室书房换浅橡木、挂画加古铜框、卡座靠背加高、顶柜门改八扇。' },
    { d: '12-14 上午', t: '入户门顶吊柜取消。' },
    { d: '12-14 凌晨', t: '电视墙改艺术漆假墙 + 83 吋嵌龛 + 上方橡木龛 + 格栅矮柜。' },
    { d: '12-13 晚', t: '入户边柜和圆桌改成卡座 + 方桌 + 回家角；书房门顶柜取消。' },
    { d: '12-13 下午', t: '三台冷气按示范单位推定位置画上。' },
    { d: '12-12', t: '电视和沙发对调（电视上书房共墙）；露台放摇椅；前置音箱定 HomePod 第二代。' }
  ]
};

(function () {
  'use strict';
  var PLAN = window.HK69C_PLAN;
  var tabsEl = document.getElementById('planTabs');
  var bodyEl = document.getElementById('planBody');
  var changesEl = document.getElementById('changes');
  var footEl = document.getElementById('updated');
  if (!PLAN || !tabsEl || !bodyEl) return;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"]/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch];
    });
  }

  var current = 0;
  var buttons = [];

  function render() {
    var room = PLAN.rooms[current];
    buttons.forEach(function (b, i) {
      b.classList.toggle('on', i === current);
      b.setAttribute('aria-pressed', i === current ? 'true' : 'false');
    });
    var html = '<ul class="plan-points">' + room.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>';
    var links = [];
    var gallery = window.HK69C_GALLERY;
    (room.shots || []).forEach(function (id) {
      var idx = -1;
      if (gallery && gallery.shots) {
        for (var i = 0; i < gallery.shots.length; i++) if (gallery.shots[i].id === id) idx = i;
      }
      var ready = idx >= 0 && gallery.shots[idx].vray;
      links.push('<button type="button" class="plan-shot' + (ready ? '' : ' pending') + '" data-shot="' + idx + '"' +
        (ready ? '' : ' disabled') + ' title="' + (ready ? '看效果图 ' : '效果图待出 ') + esc(id) + '">' + esc(id) + '</button>');
    });
    (room.pages || []).forEach(function (pg) {
      var n = pg[1] < 10 ? '0' + pg[1] : String(pg[1]);
      links.push('<a class="plan-page" href="drawings/v8/p' + n + '.png" target="_blank" rel="noopener">' + esc(pg[0]) + '</a>');
    });
    if (links.length) html += '<div class="plan-links"><span>效果图 / 立面</span>' + links.join('') + '</div>';
    bodyEl.innerHTML = html;
    var shotBtns = bodyEl.querySelectorAll ? bodyEl.querySelectorAll('button[data-shot]') : [];
    Array.prototype.forEach.call(shotBtns, function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.getAttribute('data-shot'));
        if (i >= 0 && window.HK69C_GALLERY) window.HK69C_GALLERY.open(i);
      });
    });
  }

  function select(i, moveCamera) {
    if (i < 0 || i >= PLAN.rooms.length) return;
    current = i;
    render();
    var app = window.HK69C_APP;
    if (moveCamera && app && app.go && typeof PLAN.rooms[i].view === 'number') app.go(PLAN.rooms[i].view);
  }

  PLAN.rooms.forEach(function (room, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = room.name;
    b.addEventListener('click', function () { select(i, true); });
    tabsEl.appendChild(b);
    buttons.push(b);
  });
  select(0, false);

  if (changesEl) {
    var head = PLAN.changes.slice(0, 4);
    var rest = PLAN.changes.slice(4);
    var item = function (c) { return '<li><b>' + esc(c.d) + '</b>' + esc(c.t) + '</li>'; };
    changesEl.innerHTML = '<ul class="changes">' + head.map(item).join('') + '</ul>' +
      (rest.length ? '<details><summary>更早 ' + rest.length + ' 条</summary><ul class="changes">' + rest.map(item).join('') + '</ul></details>' : '');
  }
  if (footEl) footEl.textContent = PLAN.updated;

  window.HK69C_PLAN_VIEW = {
    select: select,
    get current() { return current; }
  };
})();
