# 烛井·双曜 / Twin Suns

一套专家级原生 Canvas roguelike 地牢开发题。用有限的灯油穿过五层地牢，每层拿到日、月两印，再去青色阶梯。末层必须击败守井者。

## 起步

1. 开发者拿到 [原始委托](brief.md) 与 [starter/index.html](starter/index.html) 即可。双击起始页可在 2191 首层样图上移动。保留另外的文件供验收者使用。
2. 在同一解压目录打开 [game/index.html](game/index.html)。方向键、WASD 或触屏方向键移动，撞敌近战。点击目标地面可连走，遇敌、受伤、拾取或脉冲前停步。空格等待，F 焰环，Q 药剂，B 格挡，C 用古币补给。红格下一回合受击，紫色阵每六回合触发。每层选择遗物后再出发。
3. 点“回放”选择路线，拖动、单步或查看终局，退出回到自己的进度。点“输入和导出挑战码”可复核玩家自己的记录。TS1-2191-RB 表示从默认局右移一步，再格挡。U、L、D、R 是上下左右的对应首字母，点号是等候，F/Q/B/C 是四个动作，1–4 是遗物。最多 2400 个动作。数据仅在页面内存中使用，不上传或执行输入内容。

## 复现与验收

Windows，已用 Chromium 145.0.7632.6 检查桌面和竖屏模拟。浏览器需要 Canvas 2D、ES2022、原生 dialog。无第三方库、账户或网络依赖。浏览器若不允许本地脚本，在根目录使用 Python 3 执行 `python -m http.server 8018 --bind 127.0.0.1`，访问 http://127.0.0.1:8018/game/ 或 http://127.0.0.1:8018/starter/ 。

命令在解压根目录执行，使用 Node.js 26.15.1 内置模块，无需安装 npm 依赖。

- `node checks/verify.cjs --audit` 依 [来源清单](process.md) 核对除本记录外所有文件。请在无额外文件的原始解压目录复核。
- `node checks/verify.cjs` 预期 PASS 23/23。任一断言失败即非零退出，基准见 [results.txt](checks/results.txt)。
- `node checks/verify.cjs --matrix` 联结 T1–T8 需求、检查、试玩动作、阈值和分数。末行 MAPPED 8/8、CHECKS 23、MAX 100。按 [试玩表](rubric.md) 另行记录人工评分。
- `node checks/capture.cjs` 重算两胜一败。示例一有 350 次输入，含四次遗物选择，因此耗时 346 回合。示例三仅将示例一的 B 换成等待，直到角色死亡。加 --save 将重写 game/evidence.js。
- `node checks/atlas.cjs` 分开运行几何检查和完整对局。加 --save 会重写 [campaigns.csv](checks/campaigns.csv)。列含种子、策略、结果、层、回合、击杀、生命、两印数、格挡、拦截、补给支出和首领转阶段。日常验收无需 --save。

game/engine.js 是纯规则，atlas.js 绘制像素图与特效，ui.js 管理输入与对话框，evidence.js 只含路线标签、种子和按键。checks/traveler.cjs 是离线测试策略，不参与玩家输入。
