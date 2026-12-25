"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { GoalRing } from "@/components/goal-ring";
import { Icon, type IconName } from "@/components/icon";
import { tutorialIllustration } from "@/data/tutorials";
import { summarizeEquipment } from "@/lib/equipment";
import { computeStreak, dayKeys, useKitchen } from "@/lib/storage";
import type { Stage } from "@/lib/types";

export type OverviewStage = Omit<Stage, "skillIds"> & {
  challengeId: string;
  challengeTitle: string;
  skills: {
    id: string;
    title: string;
    prerequisites: readonly string[];
    recipeTitle: string;
    illustration: string;
  }[];
};

export type FeaturedRecipe = {
  id: string;
  title: string;
  categoryTitle: string;
  theme: Stage["theme"];
  skillTitle: string;
  timeMinutes: number;
  difficulty: string;
  illustration: string;
};

type KitchenTip = {
  title: string;
  body: string;
  actionLabel: string;
  href: string;
  mark: string;
};

const kitchenTips: KitchenTip[] = [
  {
    title: "为什么炒青菜前一定要充分沥干水？",
    body: "带着积水的青菜下锅，会瞬间拉低油温、让锅底积水，把“快炒”变成“水煮”，也更容易引发热油飞溅。",
    actionLabel: "去练青菜快炒的节奏",
    href: "/skills/greens",
    mark: "火",
  },
  {
    title: "为什么肉类不能只看变色判断是否熟透？",
    body: "表皮焦黄或内部变白受火候和腌料影响，并不能可靠代表安全熟度。用食品温度计测最厚处中心（禽肉 ≥74°C、绞肉 ≥71°C）最稳妥。",
    actionLabel: "查看安全中心温度指南",
    href: "/safety",
    mark: "温",
  },
  {
    title: "为什么葱姜蒜下锅总容易糊？",
    body: "葱姜蒜含糖且切得细小，高温极易发苦变黑。改用中小火短炒，一闻到扑鼻香气就立刻下主料降温。",
    actionLabel: "打开爆香技能关卡",
    href: "/skills/aromatics",
    mark: "香",
  },
  {
    title: "为什么炒菜加盐最好“先放一半，尝过再补”？",
    body: "不同品牌的盐咸度、生抽含盐量和食材出水量都不同。分次调味能避免一次过咸无法挽回。",
    actionLabel: "看看调味公式速查卡",
    href: "/cards",
    mark: "味",
  },
  {
    title: "油锅万一起火，最关键的第一步是什么？",
    body: "切勿泼水或端锅！若火只在锅内且能安全靠近，从侧面滑盖金属锅盖并关掉热源，等完全冷却后再揭盖。",
    actionLabel: "先读厨房安全指南",
    href: "/safety",
    mark: "安",
  },
];

const stageIconNames: IconName[] = ["shield", "knife", "flame", "pot", "trophy"];

export function OverviewHome({
  stages,
  featuredRecipes,
  allRecipeIds,
  chineseCount,
  westernCount,
  japaneseCount,
}: {
  stages: OverviewStage[];
  featuredRecipes: FeaturedRecipe[];
  allRecipeIds: readonly string[];
  chineseCount: number;
  westernCount: number;
  japaneseCount: number;
}) {
  const {
    state: { progress, reviews, shopping, weeklyPlan, equipment },
  } = useKitchen();

  const plannedTotal = useMemo(
    () => dayKeys.reduce((sum, d) => sum + weeklyPlan[d].length, 0),
    [weeklyPlan],
  );

  const [tipIndex, setTipIndex] = useState(0);
  const [greeting, setGreeting] = useState("你好");

  useEffect(() => {
    const now = new Date();
    setTipIndex(now.getDate() % kitchenTips.length);
    const hour = now.getHours();
    setGreeting(hour < 11 ? "早上好" : hour < 14 ? "中午好" : hour < 18 ? "下午好" : "晚上好");
  }, []);

  const allSkills = useMemo(() => stages.flatMap((stage) => stage.skills.map((skill) => ({ ...skill, stage }))), [stages]);
  const completedSkills = useMemo(() => new Set(progress.completedSkillIds), [progress.completedSkillIds]);
  const completedRecipes = useMemo(() => new Set(progress.completedRecipeIds), [progress.completedRecipeIds]);

  const completedSkillCount = allSkills.filter((skill) => completedSkills.has(skill.id)).length;
  const completedRecipeCount = allRecipeIds.filter((id) => completedRecipes.has(id)).length;
  const overallPercent = allSkills.length ? Math.round((completedSkillCount / allSkills.length) * 100) : 0;
  const streakDays = computeStreak(progress.activityDates);
  const pendingShopping = shopping.filter((item) => !item.checked).length;

  const nextSkill =
    allSkills.find((skill) => !completedSkills.has(skill.id) && skill.prerequisites.every((id) => completedSkills.has(id))) ??
    allSkills.find((skill) => !completedSkills.has(skill.id));

  const activeStage = nextSkill?.stage ?? stages[stages.length - 1];
  const recommendedRecipe = featuredRecipes.find((r) => !completedRecipes.has(r.id)) ?? featuredRecipes[0];

  const tip = kitchenTips[tipIndex % kitchenTips.length];

  const todayTasks = [
    {
      title: nextSkill ? `主线：${nextSkill.title}` : "主线：21 个关卡已全部完成",
      detail: nextSkill
        ? `阶段 ${nextSkill.stage.level} · 练习菜：${nextSkill.recipeTitle}`
        : "可以去挑战一荤一素一汤或探索更多菜谱",
      done: !nextSkill,
      href: nextSkill ? `/skills/${nextSkill.id}` : "/roadmap",
    },
    {
      title: `试试这道菜：${recommendedRecipe.title}`,
      detail: `${recommendedRecipe.categoryTitle} · ${recommendedRecipe.timeMinutes} 分钟 · ${recommendedRecipe.difficulty}`,
      done: completedRecipes.has(recommendedRecipe.id),
      href: `/recipes/${recommendedRecipe.id}`,
    },
    {
      title: `阶段毕业挑战：${activeStage.challengeTitle}`,
      detail: `阶段 ${activeStage.level} · 一荤一素一汤实战排程`,
      done: false,
      href: `/challenges/${activeStage.challengeId}`,
    },
    pendingShopping > 0
      ? {
          title: `采购清单还有 ${pendingShopping} 项待买`,
          detail: "出门买菜前核对一遍，买到一项勾一项",
          done: false,
          href: "/shopping",
        }
      : {
          title: reviews.length > 0 ? `写一条新的做菜复盘` : "记下你的第一条做菜复盘",
          detail: reviews.length > 0 ? `已沉淀 ${reviews.length} 篇下厨心得` : "记录做得好的地方和下次一个小改动",
          done: reviews.length > 0,
          href: "/reviews",
        },
  ];

  return (
    <div className="overview-page">
      <div className="page-intro">
        <div>
          <div className="greeting">
            <span className="sun-mark">✳</span>
            {greeting}，爱下厨的你
          </div>
          <h1>
            让下厨，成为日常<span className="heading-dot">。</span>
          </h1>
          <p>
            当前装备：{summarizeEquipment(equipment)} · {equipment.servingsScale || 2} 人份（顶栏随时 1 秒切换）
          </p>
        </div>
        <Link href="/cards#rescue" className="intro-note intro-rescue-pill">
          <Icon name="warning" size={14} />
          炒翻车了？10 秒急救箱
        </Link>
      </div>

      {/* 3-Second Quick-Action Deck (Mobile-app style instant task launch) */}
      <section className="home-action-deck" aria-label="3 秒直达核心任务">
        <Link href="/choose" className="home-deck-card primary-deck">
          <span className="home-deck-icon sage">
            <Icon name="compass" size={20} />
          </span>
          <div>
            <strong>今晚做什么？</strong>
            <small>勾冰箱现有食材，秒挑能直接开炒的菜</small>
          </div>
          <Icon name="arrow" size={15} />
        </Link>
        <Link href="/planner" className="home-deck-card">
          <span className="home-deck-icon peach">
            <Icon name="calendar" size={20} />
          </span>
          <div>
            <strong>一周智能排菜</strong>
            <small>
              {plannedTotal > 0 ? `本周已排 ${plannedTotal} 道菜，点此查看或微调` : "减脂 / 控体重 / 少油 / 菜系一键排满 7 天"}
            </small>
          </div>
          <Icon name="arrow" size={15} />
        </Link>
        <Link href="/shopping" className="home-deck-card">
          <span className="home-deck-icon sand">
            <Icon name="bag" size={20} />
          </span>
          <div>
            <strong>超市买菜清单</strong>
            <small>
              {pendingShopping > 0 ? `还有 ${pendingShopping} 项待买 · 支持复制发微信` : "自动合并菜谱食材并隐藏家里常备油盐"}
            </small>
          </div>
          <Icon name="arrow" size={15} />
        </Link>
        <Link href={nextSkill ? `/skills/${nextSkill.id}` : "/roadmap"} className="home-deck-card">
          <span className="home-deck-icon teal">
            <Icon name="flame" size={20} />
          </span>
          <div>
            <strong>{completedSkillCount === 0 ? "零基础第 1 关" : "继续学炒菜"}</strong>
            <small>{nextSkill ? `下一关：${nextSkill.title}` : "21 个核心技能关卡已全通关"}</small>
          </div>
          <Icon name="arrow" size={15} />
        </Link>
      </section>

      {completedSkillCount === 0 && (
        <section className="starter-strip" aria-label="零基础三步上手">
          <div className="starter-strip-head">
            <span className="eyebrow">NEW HERE · 3 STEPS TO START</span>
            <h2>第一次进厨房？按这 3 步就能轻松开火</h2>
          </div>
          <div className="starter-steps">
            <Link href="/choose" className="starter-step-card">
              <span className="starter-step-num">01</span>
              <div>
                <strong>30 秒选今晚做什么菜</strong>
                <small>按手边食材、耗时与难度挑出最顺手的一道菜</small>
              </div>
              <Icon name="arrow" size={15} />
            </Link>
            <Link href="/skills/stove" className="starter-step-card">
              <span className="starter-step-num">02</span>
              <div>
                <strong>从第 1 关：炉灶与安全起步</strong>
                <small>先看 2 分钟图文清单，建立每次开火前的安全直觉</small>
              </div>
              <Icon name="arrow" size={15} />
            </Link>
            <Link href="/tools" className="starter-step-card">
              <span className="starter-step-num">03</span>
              <div>
                <strong>打开厨房工具箱辅助做菜</strong>
                <small>调味比例换算、多灶同步计时与安全温度一屏搞定</small>
              </div>
              <Icon name="arrow" size={15} />
            </Link>
          </div>
        </section>
      )}

      <div className="hero-grid">
        <section className="hero-card" aria-labelledby="hero-title">
          <div className="hero-copy">
            <span className="hero-kicker">
              <span />
              YOUR KITCHEN JOURNEY
            </span>
            <h2 id="hero-title">
              从第一次安全开火，
              <br />
              做出一桌热饭。
            </h2>
            <p>
              把火候交给眼睛和耳朵，把节奏交给手感。
              <br />
              每关练熟一个动作，慢慢端出一荤一素一汤。
            </p>
            <div className="hero-actions">
              <Link className="button dark" href={nextSkill ? `/skills/${nextSkill.id}` : "/roadmap"}>
                <Icon name="play" size={14} />
                {completedSkillCount === 0 ? "开始第一关" : nextSkill ? "继续我的学习" : "回顾学习路线"}
                <Icon name="arrow" size={15} />
              </Link>
              <Link className="button outline" href="/roadmap">
                查看 5 阶段路线
              </Link>
            </div>
            <div className="hero-caption">
              <span className="tiny-badge">
                <Icon name="flame" size={11} />
              </span>
              {nextSkill
                ? `阶段 ${nextSkill.stage.level} · ${nextSkill.title}（练习菜：${nextSkill.recipeTitle}）`
                : "恭喜！21 个基础烹饪关卡已全部完成"}
            </div>
          </div>

          <div className="hero-visual">
            <span className="hero-orbit orbit-one" />
            <span className="hero-orbit orbit-two" />
            <div className="hero-photo-frame">
              <Image
                src={`${process.env.NEXT_PUBLIC_BASE_PATH}/stir-fry.webp`}
                alt="铁锅里的彩椒、甜豆和鸡肉"
                fill
                sizes="(max-width: 900px) 100vw, 440px"
                priority
              />
            </div>
            <span className="hero-visual-label">ONE DISH AT A TIME</span>
          </div>
        </section>

        <section className="daily-card" aria-label="灶台进度与今日任务">
          <div className="section-top">
            <h3>今天的小目标</h3>
            <Link href="/roadmap" className="text-button">
              完整进度 <Icon name="chevron" size={13} />
            </Link>
          </div>

          <div className="daily-ring-row">
            <GoalRing percent={overallPercent} label="总掌握" accent="#4d6d56" />
            <div>
              <strong>
                {completedSkillCount}
                <span> / {allSkills.length} 关</span>
              </strong>
              <p>
                已练 {completedRecipeCount} / {allRecipeIds.length} 道菜
                {completedSkillCount > 0 ? " · 每一餐都算数" : " · 先点亮第一关"}
              </p>
            </div>
          </div>

          <div className="daily-tasks">
            {todayTasks.map((task) => (
              <Link key={task.title} href={task.href} className="daily-task-row">
                <span className={`task-check${task.done ? " checked" : ""}`}>
                  {task.done && <Icon name="check" size={10} />}
                </span>
                <span className="daily-task-copy">
                  <strong>{task.title}</strong>
                  <small>{task.detail}</small>
                </span>
                <Icon name="chevron" size={14} />
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="heritage-invitation">
        <div>
          <span className="eyebrow">THE FLAVORS OF HOME</span>
          <h2>你最想学会的家常菜，在这里。</h2>
          <p>
            {chineseCount} 道中国家常菜、{westernCount} 道西餐日常与 {japaneseCount} 道日餐料理，从白灼菜心、番茄炒蛋到照烧鸡腿和麻婆豆腐，配有清晰分步图解、克重换算与火候信号。
          </p>
        </div>
        <Link className="button dark" href="/recipes">
          浏览全部 {allRecipeIds.length} 道菜谱
          <Icon name="arrow" size={15} />
        </Link>
      </section>

      <section className="world-invitation">
        <span className="world-invitation-icon">
          <Icon name="compass" size={26} />
        </span>
        <div>
          <h2>今晚不知道做什么？先按手边食材和耗时挑一道。</h2>
          <p>支持 30 秒交互式选菜，也能一键生成「一荤一素一汤」搭配并同步加入购物清单。</p>
        </div>
        <Link className="text-button" href="/choose">
          去选今晚的菜
          <Icon name="arrow" size={15} />
        </Link>
      </section>

      <section className="section-block" aria-labelledby="featured-recipes-title">
        <div className="section-title">
          <div>
            <h2 id="featured-recipes-title">探索你的灶台菜单</h2>
            <p>挑一道眼馋的家常菜开始，把每一关的动作真正炒进盘子里。</p>
          </div>
          <Link className="text-button" href="/recipes">
            全部菜谱
            <Icon name="arrow" size={14} />
          </Link>
        </div>
        <div className="course-grid">
          {featuredRecipes.map((recipe, index) => {
            const done = completedRecipes.has(recipe.id);
            return (
              <Link key={recipe.id} href={`/recipes/${recipe.id}`} className={`course-card ${recipe.theme}`}>
                <div className="course-cover">
                  <Image
                    src={tutorialIllustration(recipe.illustration)}
                    alt={recipe.title}
                    fill
                    sizes="(max-width: 760px) 50vw, 280px"
                  />
                  <span className="cover-badge">{recipe.categoryTitle}</span>
                  <span className="cover-corner">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <div className="course-info">
                  <span className={`course-category ${recipe.theme}`}>
                    <Icon name="target" size={13} />
                    {recipe.skillTitle}
                  </span>
                  <h3>{recipe.title}</h3>
                  <div className="course-meta">
                    <span>
                      {recipe.timeMinutes} 分钟<span className="dot-separator">·</span>
                      {recipe.difficulty}
                    </span>
                    <span className={`card-arrow${done ? " done-arrow" : ""}`}>
                      <Icon name={done ? "check" : "arrow"} size={14} />
                    </span>
                  </div>
                  <div className="course-progress">
                    <span style={{ width: done ? "100%" : "0%" }} />
                  </div>
                  <div className="course-progress-caption">
                    <span>{done ? "已亲手完成" : "点开看分步图文与要点"}</span>
                    <span>{done ? "100%" : "待解锁"}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-block" aria-labelledby="stages-overview-title">
        <div className="section-title">
          <div>
            <h2 id="stages-overview-title">五个阶段，从容进阶</h2>
            <p>按阶段建立厨房习惯：先安全，再手感，后火候，最后独立张罗一桌饭。</p>
          </div>
          <Link className="text-button" href="/roadmap">
            打开详细学习路线
            <Icon name="arrow" size={14} />
          </Link>
        </div>
        <div className="stage-strip-grid">
          {stages.map((stage) => {
            const doneCount = stage.skills.filter((skill) => completedSkills.has(skill.id)).length;
            const stagePct = Math.round((doneCount / stage.skills.length) * 100);
            const isCurrent = stage.id === activeStage.id;
            return (
              <Link
                key={stage.id}
                href={`/roadmap#${stage.id}`}
                className={`stage-mini-card ${stage.theme}${isCurrent ? " current" : ""}`}
              >
                <div className="stage-mini-top">
                  <span className="stage-mini-badge">L{stage.level}</span>
                  <span className="stage-mini-icon">
                    <Icon name={stageIconNames[stage.level] ?? "map"} size={17} />
                  </span>
                </div>
                <h3>{stage.title}</h3>
                <p>{stage.goal}</p>
                <div className="stage-mini-foot">
                  <span>
                    {doneCount}/{stage.skills.length} 关
                  </span>
                  <span>{stagePct}%</span>
                </div>
                <div className="course-progress">
                  <span style={{ width: `${stagePct}%` }} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-block" aria-labelledby="daily-workflow-title">
        <div className="section-title">
          <div>
            <h2 id="daily-workflow-title">把每天买菜、做饭和记录串成顺手闭环</h2>
            <p>一周排菜自动合并清单、生活场景直接挑菜、炒翻车 10 秒急救，还能收藏自己的私房菜谱。</p>
          </div>
          <Link className="text-button" href="/planner">
            去排本周菜单
            <Icon name="arrow" size={14} />
          </Link>
        </div>
        <div className="v2-feature-strip">
          {[
            {
              href: "/planner",
              title: "一周菜单与清单合并",
              desc: "排好周一到周日菜单，一键合并鸡蛋、葱姜、番茄并按超市分区采购",
              icon: "calendar" as IconName,
              tone: "sage",
              badge: "买菜省一半时间",
            },
            {
              href: "/collections",
              title: "4 大场景专题菜谱",
              desc: "下班 15 分钟快手菜、租房少油烟、高蛋白减脂轻食与周末硬菜",
              icon: "sparkles" as IconName,
              tone: "peach",
              badge: "按场景秒选",
            },
            {
              href: "/cards#rescue",
              title: "翻车急救箱（12 症状）",
              desc: "炒太咸、铁锅粘底、青菜出水、豆腐炒碎？10 秒看第一行立刻救场",
              icon: "warning" as IconName,
              tone: "sand",
              badge: "灶台边救命卡",
            },
            {
              href: "/my-recipes",
              title: "我的私房菜谱本",
              desc: "录入家里常做的拿手菜，同样支持全屏灶台专注模式与 JSON 备份",
              icon: "journal" as IconName,
              tone: "teal",
              badge: "沉淀个人配方",
            },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="v2-feature-card">
              <div className="v2-feature-top">
                <span className={`tool-icon ${item.tone}`}>
                  <Icon name={item.icon} size={20} />
                </span>
                <span className="v2-feature-badge">{item.badge}</span>
              </div>
              <strong>{item.title}</strong>
              <p>{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block" aria-labelledby="tools-section-title">
        <div className="section-title">
          <div>
            <h2 id="tools-section-title">让下厨，轻一点</h2>
            <p>不用死记硬背，站在灶台边打开就能用。</p>
          </div>
          <Link className="text-button" href="/tools">
            进入厨房工具箱
            <Icon name="arrow" size={14} />
          </Link>
        </div>
        <div className="quick-tools">
          {[
            {
              href: "/tools?tab=timers",
              title: "多灶头同步计时器",
              desc: "同时管理焯水、煮蛋、焖汤多个倒计时，到点温和提醒",
              icon: "clock" as IconName,
              color: "sage",
              tag: "多任务不手忙脚乱",
            },
            {
              href: "/tools?tab=seasoning",
              title: "调味比例换算台",
              desc: "按食材克重自动换算清炒、咸鲜、酸甜、红烧起始勺数",
              icon: "scale" as IconName,
              color: "peach",
              tag: "告别盐多油少",
            },
            {
              href: "/tools?tab=temp",
              title: "安全温度与熟度表",
              desc: "禽肉 74°C、绞肉 71°C、鱼片 63°C 与火候视觉信号对照",
              icon: "thermometer" as IconName,
              color: "sand",
              tag: "科学确认熟透",
            },
          ].map((tool) => (
            <Link key={tool.href} href={tool.href} className="quick-tool">
              <span className={`tool-icon ${tool.color}`}>
                <Icon name={tool.icon} size={22} />
              </span>
              <span className="quick-tool-copy">
                <strong>{tool.title}</strong>
                <small>{tool.desc}</small>
                <em>
                  {tool.tag}
                  <Icon name="arrow" size={12} />
                </em>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="bottom-grid">
        <section className="daily-note" aria-label="每天懂一点下厨">
          <div className="daily-note-top">
            <div className="note-heading">
              <Icon name="sparkles" size={15} />
              <span>每天懂一点下厨</span>
            </div>
            <button
              type="button"
              className="note-shuffle"
              onClick={() => setTipIndex((prev) => (prev + 1) % kitchenTips.length)}
            >
              <Icon name="shuffle" size={13} /> 换一条
            </button>
          </div>
          <h3>{tip.title}</h3>
          <p>{tip.body}</p>
          <Link className="text-button" href={tip.href}>
            {tip.actionLabel}
            <Icon name="arrow" size={14} />
          </Link>
          <span className="note-decoration" aria-hidden="true">
            {tip.mark}
          </span>
        </section>

        <section className="journey-note" aria-label="厨房成长足迹">
          <div className="note-heading">
            <Icon name="chart" size={15} />
            <span>每一步，都算数</span>
          </div>
          <div className="mini-stats">
            <div>
              <strong>
                {completedSkillCount}
                <small>关</small>
              </strong>
              <span>已完成技能</span>
            </div>
            <div>
              <strong>
                {completedRecipeCount}
                <small>道</small>
              </strong>
              <span>已掌握菜谱</span>
            </div>
            <div>
              <strong>
                {reviews.length}
                <small>篇</small>
              </strong>
              <span>复盘记录</span>
            </div>
            <div>
              <strong>
                {streakDays}
                <small>天</small>
              </strong>
              <span>连续打卡</span>
            </div>
          </div>
          <Link className="text-button" href="/profile">
            看看我的厨房档案与收藏
            <Icon name="arrow" size={14} />
          </Link>
        </section>
      </div>
    </div>
  );
}
