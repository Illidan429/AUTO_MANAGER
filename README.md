# 破晓战队

一款使用 Phaser 3 制作的中文单机电竞经理游戏。作为教练，从网吧队开始，签人、训练、建设基地，带队争夺世界冠军。当前为开发原型。

## 试玩

已有离线包时，双击根目录的「破晓战队.html」。按 F 切换全屏。浏览器按本地路径自动存档。请保持浏览器和文件路径不变，备份离线包不会备份生涯。

从源码构建需要 Node.js 和 npm。在仓库根目录运行以下命令。首次构建后打开生成的 HTML，开发调试可直接打开 [index.html](index.html)。

~~~sh
npm ci
node tools/build.cjs
~~~

已有可玩版本时，按[交付检查](docs/REPOSITORY.md)先构建候选包。游戏本身不需要模型密钥。

在根目录执行 npm test 检查仓库和比赛规则。npm run smoke 可用 Edge 复测开发入口，离线包验证步骤见[交付检查](docs/REPOSITORY.md)。

## 项目入口

- [当前能玩什么、测试结果与已知问题](docs/STATUS.md)
- [开发路线和验收场景](docs/ROADMAP.md)
- [版本记录与恢复点](docs/CHANGELOG.md)
- [文档索引和维护分工](docs/README.md)
