#!/bin/bash
# su_run.sh <脚本.rb> <完成标记文件名> [打开的 skp，默认 render/work.skp]
# 关掉在跑的 SketchUp → 清掉残留的应用签名克隆 → 挪走崩溃恢复档（否则启动时弹「打开恢复版本？」窗，启动脚本不跑）→ 带 -RubyStartup 启动 → 等完成标记（最多 150 秒）。
# 例：./su_run.sh build_detail.rb detail_done
cd "$(dirname "$0")"
RB=$1; DONE=render/$2; SKP=${3:-render/work.skp}
APP="/Applications/SketchUp 2027/SketchUp.app"
REC="$HOME/Library/Application Support/SketchUp 2027/SketchUp/working"
if pgrep -x SketchUp >/dev/null; then pkill -9 -x SketchUp; perl -e 'sleep 3'; fi
# 每次 open -na，macOS 都会在临时目录旁的 X/ 下给应用留一份签名克隆，pkill -9 之后不回收：
# 2026-12-09～12-16 堆了 384 份、663 万个文件；du 显示 827 GB 是 APFS 共享块的假象，12-18 删掉后实测释放 5.1 GiB、少了 875 万个 inode。
# 走到这里已没有 SketchUp 在跑，旧克隆全是孤儿，启动前清掉。
CLONES="$(dirname "$(getconf DARWIN_USER_TEMP_DIR)")/X/com.sketchup.SketchUp.2027.code_sign_clone"
if ! pgrep -x SketchUp >/dev/null && [ -d "$CLONES" ]; then rm -rf "$CLONES"/code_sign_clone.*; fi
if ls "$REC"/*.skp >/dev/null 2>&1; then
  mkdir -p "${TMPDIR:-/tmp}/su-recovered" && mv "$REC"/*.skp "${TMPDIR:-/tmp}/su-recovered/"
fi
rm -f "$DONE"
open -na "$APP" "$PWD/$SKP" --args -RubyStartup "$PWD/$RB"
for _ in $(seq 1 50); do [ -f "$DONE" ] && break; perl -e 'sleep 3'; done
if [ -f "$DONE" ]; then cat "$DONE"; echo; else echo "TIMEOUT: $DONE 没出现"; exit 1; fi
