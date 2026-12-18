import type { IngredientCatalogueGroup } from "@/components/IngredientPicker/IngredientPicker";

// These names are supplied as data, independent of the interface language.
const vegetables = ["Radish", "Peas", "Leek", "Beetroot", "Fennel"];
const fruits = ["Apple", "Orange", "Pear", "Lemon", "Fig"];
const herbs = ["Mint", "Sage", "Dill", "Basil"];

export const courseCatalogue: IngredientCatalogueGroup[] = [
  { category: "Vegetables", ingredients: vegetables },
  { category: "Fruits", ingredients: fruits },
  { category: "Herbs", ingredients: herbs },
];

export const fullSelection = ["Leek", "Peas", "Mint", "Sage", "Dill"];
