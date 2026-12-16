# 结构与存档

## 当前模块

入口 [index.html](../index.html) 按顺序载入 Phaser、规则、播报、赛前界面和主场景。四个游戏脚本共享浏览器全局作用域。移动文件时同步修改入口、测试加载路径与本页链接。

| 路径 | 责任 |
| --- | --- |
| [career.js](../src/career.js) | 生涯、训练成长、禁选、对局、周结算和存档恢复 |
| [broadcast.js](../src/broadcast.js) | 首发卡、赛历、战况与复盘展示，驱动播报计时 |
| [preparation.js](../src/preparation.js) | 比赛日名单、选图、共享英雄池、部署和禁选回看 |
| [game.js](../src/game.js) | Phaser 场景、输入、界面、引导、存档读写 |
| [build.cjs](../tools/build.cjs) | 从入口内联脚本和引擎许可，生成单文件离线包 |
| [bo1-test.cjs](../tests/bo1-test.cjs) | 规则组合、确定性对照、旧档与重复结算测试 |
| [tests/bo3-test.cjs](../tests/bo3-test.cjs) | 系列赛枚举、旧城市赛存档与 Edge 离线路径测试 |
| [series-test.cjs](../tests/series-test.cjs) | 各级赛制、地图禁选、长系列赛结算、旧档与 Edge 离线路径测试 |
| [lineup-test.cjs](../tests/lineup-test.cjs) | 首发和训练的固定条件对照、跨周、系列赛名单锁定和 Edge 两周离线试玩 |
| [preparation-test.cjs](../tests/preparation-test.cjs) | 新比赛日、七人名单、红蓝禁选、独立部署及 Edge 离线验收 |
| [smoke.cjs](../tests/smoke.cjs) | Edge 实际操作和生涯回归 |

## 数据边界

生涯由浏览器 localStorage 的 dawn.career.v1 保存。引导偏好单独使用 dawn.career.v1.guide。游戏规则改变状态，界面负责显示和持久化，播报重复播放不能重复发奖。新字段应明确默认值、读旧档的处理方式和首次写入时机。

- 生涯保存周次、赛事、资金、基地、签约队员及战绩。`roster` 五个原始合同位保留各自的擅长角色，`reserve` 保留原斗士合同位；可选 `bench` 保存额外队员及其 `role`。俱乐部顺序为 roster、reserve、bench。斗士的 `drills` 默认为 0，最高为 3，`quickClear` 标记清线型斗士。
- 比赛保存阶段、地图、双方阵容、分数、核心状态和交锋记录。保留随机种子用于复现。
- 比赛日将签约队员索引写入 `lineupSlots`，锁定时写入 `lastLineup` 和整场的 `matchLineup` 快照。快照供禁选、实战和复盘使用。结算用合同位找到实际出场队员，结算后到下一周清除本场快照，默认按 `lastLineup` 选人。
- `prepVersion: 1` 标记新流程。整场 `mapDraft` 记录地图行动，每图 `draft` 记录有序英雄行动。`plan` 每项保存快照中的人员索引、英雄 ID 和线路，`opening` 保存部署的开局战术。单图结束时，多图赛把这些字段连同结果写入 `series.results`。交锋 `field` 保留执行选手、英雄和实际到场，战绩保留一次代表性行动。新英雄用五列 ID，旧选英雄档的三列 ID 独立读取。
- 新开的多图比赛保存 `series.bestOf`、地图顺序 `series.maps` 和逐图结果 `series.results`。局间留存上一图状态，切入下一图时重置核心、禁选与交锋。战绩仍是每场一行，多图战绩通过 `bestOf` 和 `mapsPlayed` 保存赛制、已打地图及终局核心。
- 既有 BO3 的系列赛和战绩缺少 `bestOf` 时按 3 读取。旧回合赛档案已进入地图禁选的，沿原规则打到周结算，再按赛事级别启用新赛制。已结算的档案保留原账。网吧旧禁选档继续转为 BO1，已指挥或已结算的旧回合赛保留原状态。
- 缺 `reserve` 的旧总部档首次读入时补一名斗士，旧组队档签满时补替补。缺 `prepVersion` 的在赛档沿用原禁选、阵容和计薪；0.4 已有快照的档保留该快照，0.3 更早的档可无快照。旧战报保留账目。旧档换周后才使用新流程。
- 临时界面状态包括鼠标悬停、播报剩余时间和复盘面板。恢复进度以已保存的规则状态为准。
- 切换浏览器、路径或清除站点数据可能导致原档不可见。旧版 HTML 和 Git 标签均不包含个人存档。

## 目录边界

游戏源码放 src/，规则与浏览器测试放 tests/，构建和开发脚本放 tools/。素材和授权记录随首批素材引入 assets/。本地构建、截图和恢复包归 output/。入口 HTML 路径保持不变。所有命令在仓库根目录执行。
