import { IngredientArt } from "@/components/IngredientArt/IngredientArt";
import "./MenuList.css";

export interface MenuListProps {
  courses: readonly {
    name: string;
    ingredients: readonly { name: string; slug?: string }[];
  }[];
  compact?: boolean;
}

export function MenuList({ courses, compact }: MenuListProps) {
  const mode = compact ? "cc-menu-list--compact" : "cc-menu-list--viewer";
  return (
    <ol className={`cc-menu-list ${mode}`}>
      {courses.map((course, index) => (
        <li key={index}>
          <h2>
            <small aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </small>
            <bdi>{course.name}</bdi>
          </h2>
          <ul>
            {course.ingredients.map(({ name, slug }, position) => (
              <li key={position}>
                <IngredientArt slug={slug} name={name} />
                <bdi>{name}</bdi>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
