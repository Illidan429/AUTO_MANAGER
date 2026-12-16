# 破晓战队
Phaser 3 中文单机电竞经理原型。执行 npm ci 和 node build.cjs 后双击生成的 破晓战队.html。F 全屏。浏览器本地自动存档，换浏览器、文件路径或清除站点数据可能无法续玩。

开发时直接打开 index.html。安装 Edge 后运行 node smoke.cjs 或 node smoke.cjs 破晓战队.html 复测完整生涯，截图写入 output。规则位于 career.js，画面与交互位于 game.js。查看[制作路线](docs/ROADMAP.md)和[当前交接](docs/STATUS.md)。progress.md 保留历史记录。
broadcast.js 负责首发卡、比赛播报、复盘和赛程转场。转场期间不接收鼠标操作，结束后自动继续。
