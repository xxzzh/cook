import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { EmptyState, PageHeader } from "@/components/page-ui";
import { recipeCategories, recipes, skillsById } from "@/data";
import { getTutorial, tutorialIllustration } from "@/data/tutorials";
import type { RecipeCategory } from "@/lib/types";

function recipeCover(id: string) {
  return tutorialIllustration(getTutorial("recipe", id).illustration);
}

export function RecipeCatalog({ selected }: { selected: RecipeCategory }) {
  const categoryRecipes = recipes.filter((recipe) => recipe.categoryId === selected.id);

  return <div className="container inner-page">
    <PageHeader icon="utensils" title="菜谱分类" description="按菜系挑一道菜，跟着分步图解和视频练习。" />
    <nav className="cuisine-tabs" aria-label="按菜系浏览">
      {recipeCategories.map((category) => {
        const count = recipes.filter((recipe) => recipe.categoryId === category.id).length;
        return <Link key={category.id} href={`/recipes/category/${category.id}`} aria-current={category.id === selected.id ? "page" : undefined} className={`cuisine-tab ${category.theme}`}>
          <span className="cuisine-tab-photo">{category.coverRecipeId
            ? <Image src={recipeCover(category.coverRecipeId)} alt="" fill sizes="(max-width: 540px) 38px, 68px" />
            : <Icon name="bowl" size={24} />}</span>
          <span className="cuisine-tab-copy"><strong>{category.title}</strong><small>{count ? `${count} 道菜` : "后续开放"}</small></span>
        </Link>;
      })}
    </nav>
    <section aria-labelledby="cuisine-title">
      <header className="catalog-heading"><h2 id="cuisine-title">{selected.title}</h2>{categoryRecipes.length > 0 && <p>{selected.description}</p>}</header>
      {categoryRecipes.length > 0 ? <ul className="recipe-catalog-grid">
        {categoryRecipes.map((recipe) => <li key={recipe.id}>
          <Link className="catalog-card" href={`/recipes/${recipe.id}`}>
            <span className="catalog-card-photo"><Image src={recipeCover(recipe.id)} alt="" fill sizes="(max-width: 700px) 43vw, 310px" /></span>
            <span className="catalog-card-copy">
              <strong>{recipe.title}</strong>
              <span className="catalog-skill"><Icon name="target" size={15} />{skillsById.get(recipe.skillIds[0])?.title}</span>
              <span className="catalog-card-meta"><span><Icon name="clock" size={14} />{recipe.timeMinutes} 分钟</span><span>{recipe.difficulty}</span></span>
            </span>
          </Link>
        </li>)}
      </ul> : <div className="panel"><EmptyState icon="bowl" title={`${selected.title}后续开放`} description={selected.description} href="/recipes" action="浏览现有菜谱" /></div>}
    </section>
  </div>;
}
