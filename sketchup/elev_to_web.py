# elev_to_web.py：把立面交底图（build_elev.rb 出的 PDF）放上网页。
#
# 用法（要系统自带的 /usr/bin/python3：它带 Quartz，用户目录里装了 PIL）：
#   /usr/bin/python3 sketchup/elev_to_web.py [PDF 路径]
# 不给路径就取 ~/Documents/hk69c-renders/v8/elev/ 里文件名日期最新的「立面交底图-V8-*.pdf」。
#
# 做三件事：
#   ① PDF 原样复制到 drawings/elev-v8.pdf（网址固定，重出不换链接）；
#   ② 每页渲成 2400 宽的 16 级灰度 PNG：drawings/v8/pNN.png（手机上点开能放大看字）；
#   ③ 改写 index.html 里 <!-- drawings:start --> 到 <!-- drawings:end --> 之间那段（页名、日期、大小）。
# 页名照 build_elev.rb 的出图顺序写在 PAGES 里；脚本逐页核对 PDF 文字里有这个名字，对不上就停，不写任何文件。
import glob
import html
import os
import re
import shutil
import sys
import tempfile
import unicodedata

import Quartz
from CoreFoundation import CFURLCreateFromFileSystemRepresentation
from PIL import Image

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.expanduser('~/Documents/hk69c-renders/v8/elev')
PDF_OUT = 'drawings/elev-v8.pdf'
PNG_DIR = 'drawings/v8'
WIDTH = 2400
# (按钮上的短号, 按钮上的页名, PDF 这一页里必须出现的字)
PAGES = [
    ('封', '封面 · 平面索引', '平面索引'),
    ('表', '点位表 1–27', '点位表(1/2)'),
    ('表', '点位表 28–41', '点位表(2/2)'),
    ('E1', '客厅 · 电视墙', 'E1 客厅·电视墙'),
    ('E2', '客厅 · 入户墙', 'E2 客厅·入户墙'),
    ('E3', '书房 · 书桌墙', 'E3 书房·书桌墙'),
    ('E4', '书房 · 洞洞板墙', 'E4 书房·洞洞板墙'),
    ('E5', '书房 · 房门墙', 'E5 书房·房门墙'),
    ('E6', '主人房 · 床头墙', 'E6 主人房·床头墙'),
    ('E7', '主人房 · 衣柜', 'E7 主人房·衣柜'),
    ('E8', '入户 · 鞋柜墙', 'E8 入户·鞋柜墙'),
]


RADICALS = str.maketrans('⻔⻚⻅⻆⻬⻛⻄⻓⻢⻋⻉⻜⻥⻘⻝⻰', '门页见角齐风西长马车贝飞鱼青食龙')


def cfurl(path):
    b = path.encode()
    return CFURLCreateFromFileSystemRepresentation(None, b, len(b), False)


def page_texts(pdf):
    from Foundation import NSURL
    doc = Quartz.PDFDocument.alloc().initWithURL_(NSURL.fileURLWithPath_(pdf))
    # PDF 抽出来的字里有部首兼容字形：康熙部首（⽅）NFKC 能归一；部首补充区（⻔⻚）NFKC 不管，查表换
    return [unicodedata.normalize('NFKC', doc.pageAtIndex_(i).string() or '').translate(RADICALS)
            for i in range(doc.pageCount())]


def render(pdf, page_no, out_png):
    doc = Quartz.CGPDFDocumentCreateWithURL(cfurl(pdf))
    pg = Quartz.CGPDFDocumentGetPage(doc, page_no)
    box = Quartz.CGPDFPageGetBoxRect(pg, Quartz.kCGPDFMediaBox)
    s = WIDTH / box.size.width
    w, h = WIDTH, int(round(box.size.height * s))
    ctx = Quartz.CGBitmapContextCreate(None, w, h, 8, 0, Quartz.CGColorSpaceCreateDeviceRGB(),
                                       Quartz.kCGImageAlphaPremultipliedLast)
    Quartz.CGContextSetRGBFillColor(ctx, 1, 1, 1, 1)
    Quartz.CGContextFillRect(ctx, Quartz.CGRectMake(0, 0, w, h))
    Quartz.CGContextScaleCTM(ctx, s, s)
    Quartz.CGContextDrawPDFPage(ctx, pg)
    img = Quartz.CGBitmapContextCreateImage(ctx)
    tmp = out_png + '.tmp.png'
    dest = Quartz.CGImageDestinationCreateWithURL(cfurl(tmp), 'public.png', 1, None)
    Quartz.CGImageDestinationAddImage(dest, img, None)
    if not Quartz.CGImageDestinationFinalize(dest):
        raise SystemExit('渲染失败：第 %d 页' % page_no)
    # 图纸只有黑、灰、白：转 16 级灰度调色板，体积约为 24 位 PNG 的 1/5，1:1 看字不糊
    Image.open(tmp).convert('L').quantize(16).save(out_png, optimize=True, bits=4)
    os.remove(tmp)
    return w, h


def kb(path):
    return int(round(os.path.getsize(path) / 1024.0))


def main():
    if len(sys.argv) > 1:
        src = os.path.abspath(sys.argv[1])
    else:
        cands = sorted(glob.glob(os.path.join(SRC_DIR, '立面交底图-V8-*.pdf')))
        if not cands:
            raise SystemExit('找不到 PDF：' + SRC_DIR)
        src = cands[-1]
    m = re.search(r'(\d{4})-(\d{2})-(\d{2})', os.path.basename(src))
    if not m:
        raise SystemExit('PDF 文件名里没有日期：' + src)
    date_label = '%s-%s 版' % (m.group(2), m.group(3))

    texts = page_texts(src)
    if len(texts) != len(PAGES):
        raise SystemExit('PDF 有 %d 页，PAGES 列了 %d 页，先改 PAGES' % (len(texts), len(PAGES)))
    for i, (_, _, must) in enumerate(PAGES):
        if must not in texts[i]:
            raise SystemExit('第 %d 页里没找到「%s」，页序和 PAGES 对不上' % (i + 1, must))

    idx = os.path.join(REPO, 'index.html')
    page = open(idx, encoding='utf-8').read()
    start, end = '<!-- drawings:start', '<!-- drawings:end -->'
    if page.count(start) != 1 or page.count(end) != 1:
        raise SystemExit('index.html 里 drawings:start / drawings:end 标记各要恰好一个')

    os.makedirs(os.path.join(REPO, PNG_DIR), exist_ok=True)
    pdf_out = os.path.join(REPO, PDF_OUT)
    shutil.copyfile(src, pdf_out)
    old = set(glob.glob(os.path.join(REPO, PNG_DIR, 'p*.png')))
    links = []
    for i, (tag, name, _) in enumerate(PAGES):
        rel = '%s/p%02d.png' % (PNG_DIR, i + 1)
        w, h = render(src, i + 1, os.path.join(REPO, rel))
        old.discard(os.path.join(REPO, rel))
        print('%s  %d×%d  %d KB  %s' % (rel, w, h, kb(os.path.join(REPO, rel)), name))
        label = '%s %s，第 %d 页大图' % (tag, name, i + 1)
        links.append('        <a href="%s" target="_blank" rel="noopener" aria-label="%s"><b>%s</b>%s</a>'
                     % (rel, html.escape(label), html.escape(tag), html.escape(name)))
    for p in sorted(old):  # 页数变少时，删掉多出来的旧页图
        os.remove(p)
        print('删掉旧页图', os.path.relpath(p, REPO))

    block = '\n'.join([
        start + '（sketchup/elev_to_web.py 生成，别手改） -->',
        '      <div class="lbl">立面交底图 <span class="count">%s · %d 页</span></div>' % (date_label, len(PAGES)),
        '      <a class="pdf-link" href="%s" target="_blank" rel="noopener">打开 PDF <span class="s">A3 · 可打印 · %d KB</span></a>'
        % (PDF_OUT, kb(pdf_out)),
        '      <div class="sheets">',
    ] + links + [
        '      </div>',
        '      <p class="shots-note">从 SketchUp 模型剖切出的立面，尺寸是模型值；标「待定」的点位收楼或选型后再定。点页名看单页大图。</p>',
        '      ' + end,
    ])
    a = page.index(start)
    b = page.index(end) + len(end)
    page = page[:a] + block + page[b:]
    tmp = idx + '.tmp'
    open(tmp, 'w', encoding='utf-8').write(page)
    os.replace(tmp, idx)
    print('PDF', PDF_OUT, kb(pdf_out), 'KB；index.html 已更新（%s）' % date_label)


if __name__ == '__main__':
    main()
