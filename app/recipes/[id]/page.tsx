import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CookModeTrigger } from "@/components/cook-mode";
import { Icon } from "@/components/icon";
import { Breadcrumb, Panel, TextList } from "@/components/page-ui";
import { CompletionButton, FavoriteRecipeButton, RecipeEquipmentBanner, RecipeShoppingButton } from "@/components/recipe-actions";
import { RecipeSteps } from "@/components/recipe-steps";
import { ShareCardButton } from "@/components/share-card";
import { recipeCategoriesById, recipes, recipesById, skillsById } from "@/data";
import { getRecipeGuide } from "@/data/recipe-guides";
import { getRecipeIllustration, tutorialIllustration } from "@/data/tutorials";
import { estimateRecipeNutrition } from "@/lib/nutrition";
import { explainIngredientUnit } from "@/lib/units";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => recipes.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: recipesById.get((await params).id)?.title ?? "练习菜谱" };
}

export default async function RecipePage({ params }: Props) {
  const recipe = recipesById.get((await params).id);
  if (!recipe) notFound();
  const skill = skillsById.get(recipe.skillIds[0]);
  const category = recipeCategoriesById.get(recipe.categoryId)!;
  const guideSteps = getRecipeGuide(recipe.id);
  const coverSrc = tutorialIllustration(getRecipeIllustration(recipe.id));
  const keyStep = guideSteps.find((s) => s.isKeyStep);
  const nutrition = estimateRecipeNutrition(recipe.ingredients, recipe.servings);

  return (
    <div className="inner-page">
      <div className="recipe-breadcrumbs">
        <Breadcrumb label={category.title} href={`/recipes/category/${category.id}`} />
        {skill && (
          <Link className="breadcrumb" href={`/skills/${skill.id}`}>
            <Icon name="target" size={15} />
            {skill.title}
          </Link>
        )}
      </div>

      <header className="recipe-hero-card">
        <div className="recipe-hero-copy">
          <span className="stage-number">练习菜谱 · {category.title}</span>
          <h1>{recipe.title}</h1>
          <div className="recipe-meta">
            <span>
              <Icon name="clock" size={16} />
              {recipe.timeMinutes} 分钟
            </span>
            <span>
              <Icon name="utensils" size={16} />
              {recipe.servings} 人份
            </span>
            <span>
              <Icon name="sprout" size={16} />
              {recipe.difficulty}
            </span>
            <span>
              <Icon name="layers" size={16} />
              {guideSteps.length} 步做法
            </span>
          </div>
          {keyStep?.keyFocus && (
            <div className="recipe-hero-focus">
              <Icon name="flame" size={14} />
              <span>核心看点：{keyStep.keyFocus}</span>
            </div>
          )}
          <div className="recipe-hero-actions">
            <CookModeTrigger
              recipeId={recipe.id}
              title={recipe.title}
              ingredients={recipe.ingredients}
              steps={guideSteps}
              categoryTitle={category.title}
              timeMinutes={recipe.timeMinutes}
              difficulty={recipe.difficulty}
              coverSrc={coverSrc}
            />
          </div>
        </div>
        <div className="recipe-hero-photo">
          <Image src={coverSrc} alt={`${recipe.title}成品参考`} fill sizes="(max-width: 800px) 100vw, 360px" priority />
        </div>
      </header>

      <RecipeEquipmentBanner
        id={recipe.id}
        title={recipe.title}
        tools={recipe.tools}
        perServingKcal={nutrition.perServingKcal}
        perServingProteinG={nutrition.perServingProteinG}
      />

      <div className="recipe-grid">
        <div className="detail-stack recipe-prep">
          <Panel title="食材清单" icon="bag">
            {recipe.ingredients.some(({ amount }) => /茶匙|汤匙/.test(amount)) && (
              <p className="unit-legend-note">标准量勺：1 茶匙 = 5 mL · 1 汤匙 = 15 mL</p>
            )}
            <dl className="ingredient-list">
              {recipe.ingredients.map(({ name, amount }) => {
                const hint = explainIngredientUnit(name, amount);
                return (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>
                      <span>{amount}</span>
                      {hint && <small className="ingredient-unit-hint">{hint}</small>}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <RecipeShoppingButton
              id={recipe.id}
              title={recipe.title}
              tools={recipe.tools}
              ingredients={recipe.ingredients}
            />
          </Panel>
          <Panel title="所需工具" icon="utensils">
            <ul className="tag-list">
              {recipe.tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </Panel>
          <Panel title="熟度确认" icon="thermometer">
            <TextList items={recipe.donenessSignals} checked />
          </Panel>
        </div>

        <div className="detail-stack recipe-instructions">
          <Panel title="分步做法" icon="journal">
            <RecipeSteps steps={guideSteps} />
          </Panel>
          <div className="recipe-notes-split">
            <Panel title="常见避坑" icon="warning">
              <TextList items={recipe.commonMistakes} />
            </Panel>
            <Panel title="缺料怎么换" icon="swap">
              <dl className="substitutions">
                {recipe.substitutions.map(({ original, replacement, adjustment }) => (
                  <div key={`${original}-${replacement}`}>
                    <dt>
                      {original}
                      <Icon name="arrow" size={15} />
                      {replacement}
                    </dt>
                    <dd>{adjustment}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </div>
        </div>
      </div>

      <div className="action-bar">
        <div className="row-actions">
          <CompletionButton type="recipe" id={recipe.id} />
          <FavoriteRecipeButton id={recipe.id} />
          <ShareCardButton
            label="生成打卡图"
            data={{
              kind: "dish",
              title: recipe.title,
              categoryTitle: category.title,
              timeMinutes: recipe.timeMinutes,
              difficulty: recipe.difficulty,
              imageSrc: coverSrc,
            }}
          />
        </div>
        <Link className="button outline" href={`/reviews?recipe=${encodeURIComponent(recipe.id)}`}>
          <Icon name="journal" size={17} />
          写做菜复盘
        </Link>
      </div>
    </div>
  );
}
