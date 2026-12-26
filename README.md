# 灶台进化

面向厨房小白的炒菜技能路线。从安全开火开始，每关集中练习一个动作，通过观察信号判断结果，最后独立完成一桌三菜并记录下次的改进。现有 **5 个阶段、21 个技能关卡、61 道菜、5 个毕业挑战、12 张速查卡、12 项翻车急救指南**。菜谱分类包含 37 道中国家常菜、13 道西餐日常和 11 道日餐日常，支持全屏「灶台专注做菜模式」与 8 大饮食系列智能一周排菜。

全部菜谱均配有核验的高清成品图、分步图文要点、关键步骤高亮标注、步骤倒计时以及茶匙/汤匙对应的 `g / mL` 克重换算说明，零冗余视频包袱，加载轻快。

## 启动

环境需要 Node.js 20.9 或更新版本，以及 npm。

```bash
npm ci
npm run dev
```

开发地址为 `http://localhost:3000`。生产构建与类型检查可这样运行。

```bash
npm run build
npm run typecheck
npm run start
```

## GitHub Pages

推送到 `main` 后，GitHub Actions 会读取 Pages 的站点路径并生成静态站点，再将 `out/` 部署到 [GitHub Pages](https://xxzzh.github.io/cook/)。部署状态见 [Actions](https://github.com/xxzzh/cook/actions/workflows/deploy-pages.yml)。

## 目录

```text
app/
  page.tsx                   学习概览首页、今日目标、v2.0 厨房闭环入口与成长足迹
  roadmap/page.tsx           5 阶段学习路线、筛选与进度追踪
  skills/[id]/page.tsx       关卡详情与动作要点
  recipes/page.tsx           菜谱分类入口（支持搜索、难度、耗时与收藏筛选）
  recipes/category/[id]/     按菜系浏览菜谱
  recipes/[id]/page.tsx      菜谱详情、收藏、食材导入、克重换算、灶台专注模式与打卡分享图
  collections/page.tsx       4 大生活场景专题菜谱（快手菜、少油烟、高蛋白、周末硬菜）
  choose/page.tsx            冰箱现有食材反查选菜、缺料加购与「一桌三菜」搭配
  planner/page.tsx           一周菜单计划（Mon–Sun 排菜、一键模板、导入合并购物清单）
  my-recipes/page.tsx        我的私房菜谱本（支持自建菜谱、专注做菜模式与 JSON 备份）
  tools/page.tsx             厨房工具箱（多灶头计时、调味换算、份量缩放、安全温度与铁锅油量对照）
  pantry/page.tsx            厨房基础图鉴（锅具养护、基础调味品与备料保鲜）
  profile/page.tsx           我的厨房档案（28 天足迹热力图、徽章、收藏、足迹分享图与 JSON 备份恢复）
  challenges/[id]/page.tsx   阶段毕业挑战与评分表
  cards/                     火候、调味、替代食材速查卡 + 12 症状翻车急救箱
  reviews/                   写复盘、查历史、删除
  shopping/                  按超市分区智能合并食材 / 按菜谱分组双视图购物清单
  safety/                    厨房安全指南
  globals.css                模块化样式入口（引入 app/styles/{tokens,layout,features,v2-and-responsive}.css）
components/                  页面组件与客户端交互（含 planner/* 与 tools/* 子模块）
docs/project-intro.html      零外部依赖单文件 HTML 项目完整介绍文档
data/
  stages.ts                  阶段和关卡顺序
  skills.ts                  练习目标、步骤、成功标准和安全提示
  recipes-*.ts               分组存放的练习菜谱
  recipe-categories.ts       菜系标题、介绍与封面关联
  challenges.ts              挑战菜单、评分标准、复盘问题
  cards.ts                   速查卡内容和主题
  safety.ts                  安全内容、温度判断和参考来源
  action-illustrations.ts    关键动作的图示与图文对应关系
  tutorial-videos.json       配图、章节与视频清单
  index.ts                   课程索引和数据校验
lib/
  types.ts                   课程与本地记录的 TypeScript 类型
  storage.tsx                localStorage 状态和写入操作
public/stir-fry.webp          本地首页图片
public/tutorials/             本地 WebP、MP4 和 WebVTT
scripts/tutorials/            生成、更新与校验教程素材
```

## 数据模型

| 类型 | 关键字段 |
| --- | --- |
| `Stage` | `id`、`level`、`title`、`goal`、`description`、有序 `skillIds` |
| `Skill` | `id`、`stageId`、`goal`、`why`、`prerequisites`、`drills`、`recipeIds`、成功标准、易错点和安全提示 |
| `Recipe` | `id`、`categoryId`、`skillIds`、份数、时间、难度、工具、食材及用量、带成功信号的步骤、熟度、易错点和替代食材 |
| `RecipeCategory` | `id`、标题、描述、主题和可选的封面菜谱 ID |
| `Challenge` | `id`、`stageId`、按角色连接的三道菜、上菜顺序、评分和复盘问题 |
| `Card` | `id`、`type`、`title`、`content`、`action` |
| `Progress` | `completedSkillIds`、`completedRecipeIds`、`updatedAt` |
| `Review` | `id`、`date`、`recipeId`、做得好的、遇到的问题和下次改进 |
| `ShoppingItem` | `id`、`name`、`amount`、`checked`、`sourceRecipeId` |

## 新增关卡与菜谱

1. 在 `data/skills.ts` 增加唯一的英文 `id`，填写单个练习目标。把该 ID 插入 `data/stages.ts` 中对应阶段的 `skillIds`。前置关卡要排在新关卡之前。现有阶段请维持 3–5 个关卡。
2. 在适合的 `data/recipes-*.ts` 中新增菜谱 ID，填写 `skillIds`。`data/index.ts` 引入菜谱集合并赋予相应的 `categoryId`。如果要将菜谱设为某关的主练习，再加入该关的 `recipeIds`，每关仍提供 1–2 道主练习菜。
3. 为每份食材写明用量，保留 1–8 步。每步都写可观察的成功信号。提供工具、熟度判断、至少三条易错点及两种替换选项。有用时给步骤加正整数 `timerSeconds`。
4. 想把菜谱用于阶段挑战时，更新 `data/challenges.ts` 的 `dishes`，保持一荤、一素、一汤。运行构建以检查关联和生成详情页。现有动态路由按 ID 自动生成页面。

已有 `japanese` 分类。加入日餐时，在菜谱数据和媒体清单中登记，并为新菜谱赋予 `categoryId: "japanese"`。分类页会自动显示菜谱，封面和介绍在 `data/recipe-categories.ts` 更新。

## 校验图文与配图资源

菜谱的详细分步指南与关键步骤配图维护在 `data/recipe-guides-part1.ts` 和 `data/recipe-guides-part2.ts`，技能关卡的核验配图维护在 `data/skill-visuals.ts`，所有高清成品图与动作图存放在 `public/tutorials/illustrations/`。修改菜谱步骤或配图后，运行以下命令即可自动核验全部配图与文件格式：

```bash
npm run check:media
```

## 当前 MVP 范围

- 学习路线适配手机和桌面。可以自由打开任意关卡，建议顺序考虑已完成的前置技能。
- 技能和菜谱可完成、撤销。重置仅清空完成状态，复盘和购物清单保留。
- 复盘和购物清单保存在当前浏览器的 `localStorage`。同一菜谱的同一食材重复加入会去重。不同菜谱分组保留各自用量。
- 计时器可开始、暂停、重置，到点有视觉提示。计时和挑战自评分数随页面会话结束。
- 无账号、服务端写入、数据库或第三方 API。浏览器清除站点存储后，本地记录会清除。

## 内容安全

计时仅提示开始检查。练习肉菜使用干净食品温度计，探到食材最厚处中心，课程要求禽肉至少 74°C、猪牛绞肉至少 71°C、鱼片至少 63°C。生肉与熟食分区，备餐前洗手，离开灶台前关火。易腐食物分装浅盒及时冷藏，室温累计不超过 2 小时，在超过 32°C 的环境中不超过 1 小时。参见 [FoodSafety.gov 安全中心温度表](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)、[FDA 居家食品处理](https://www.fda.gov/food/buy-store-serve-safe-food/safe-food-handling) 与 [台湾食药署食品中毒预防](https://www.fda.gov.tw/tc/csmnewsContent.aspx?id=t624041&mid=267)。

油锅起火切勿泼水或移锅。火只在锅内且可以安全接近时，用合适的金属盖从侧方盖住，安全关火，待冷却再揭盖。火势蔓延、出现浓烟或无法安全接近，应立即撤离并从安全处拨打当地消防电话。参见 [基隆市消防局油锅起火指引](https://www.klfd.klcg.gov.tw/tw/klfd1/2024-317437.html)。
