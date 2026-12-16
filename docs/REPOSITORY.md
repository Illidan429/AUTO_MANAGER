# Git 与交付检查

## 工作边界

1. 开工先核对 git status -sb、git log -5 --oneline 和 git diff --cached --stat。记录已有改动。一个工作目录只有一名游戏写入者。总控维护独立文档时先约定文件范围。
2. 并行写入或大规模改目录时，用独立工作树和 codex/ 前缀分支。不能在他人活跃目录切分支、清理、重置或重写历史。目录迁移和玩法变更分开提交。
3. 按目标提交代码、对应测试和必要文档。显式列出路径，审查暂存差异。共享暂存区使用 git commit -- 后跟本次文件路径，先确认这些文件内没有他人改动。禁止将个人存档、凭据、聊天原文、生成包、依赖和测试输出入库。
4. 改玩家规则时同步[设计决策](DECISIONS.md)、[验收场景](ROADMAP.md)和[交接](STATUS.md)。改路径、数据或迁移时同步[结构与存档](ARCHITECTURE.md)。总控验收后把准确提交写进[版本记录](CHANGELOG.md)。提交记录与玩家版本分开维护。
5. 已验收的可玩节点可加本地附注标签。预览使用 v主.次.补丁-preview.序号，正式版使用 v主.次.补丁。已有标签不移动。发布或推送前核对远端、授权范围和完整待发历史。共享窗口 ID、设备路径、内部调度记录需要单独审查。

## 从仓库根目录验收

首次检出先运行 npm ci。下列 PowerShell 命令使用独立候选路径，避免覆盖正在试玩的文件。缺少 Edge 时注明未完成浏览器验收。

~~~powershell
npm test
New-Item -ItemType Directory -Force output | Out-Null
node tools/build.cjs output/candidate.html
node tests/preparation-test.cjs output/candidate.html
node tests/bo3-test.cjs output/candidate.html
node tests/smoke.cjs output/candidate.html
git diff --cached --check
git diff --cached --stat
~~~

逐项确认成功才继续。规则测试不能代替对离线包的实际操作。检查输赢、刷新、迁移、连点、赛程变化与玩家能否读懂关键反馈。若候选文件名已被其他窗口占用，使用独立输出名。验证通过后保留旧包，再以候选包更新根目录同名试玩文件，比较 SHA-256。记录测试范围、未验证项和下一步。

## 找回旧版

用 git tag -n 和 git show --stat 查看候选恢复点。在独立目录用 git archive 导出目标提交，解包后按当时的依赖和构建命令生成旧包。不要覆盖当前工作区或玩家存档。本地提交和标签都依赖同一磁盘，不能代替异地备份。
总控在版本验收和派下一任务前查看[反馈跟踪表](FEEDBACK.md)与 npm test 输出。逐项对照当前版本的复查项，核实证据后更新状态。尚未被玩家验证的体验保持开放，不因版本切换删除。

## 验收版本同步

用户已授权将验收通过的代码和项目文档同步至 Illidan429/AUTO_MANAGER。远端 main 保留按版本整理的脱敏快照历史。本机原始 main 包含本地开发记录，禁止直接推送原始分支和本地标签。新版本先核对远端最新快照，再以其为父提交追加已验收源码与文档，去掉个人邮箱、内部对话标识、凭据及机器路径，逐项审查差异。仅快进同步目标分支和本次标签，重新获取后核实提交、构建和测试。远端如有其他变更先审查合并，不强制覆盖。
