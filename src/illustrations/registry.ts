import type { ComponentType, SVGProps } from "react";

import type { CharacterId } from "./roster";

import { AppleIllustration } from "./apple";
import { AvocadoIllustration } from "./avocado";
import { BasilIllustration } from "./basil";
import { BerryIllustration } from "./berry";
import { BowlIllustration } from "./bowl";
import { BroccoliIllustration } from "./broccoli";
import { CarrotIllustration } from "./carrot";
import { CherriesIllustration } from "./cherries";
import { CroissantIllustration } from "./croissant";
import { CupcakeIllustration } from "./cupcake";
import { DumplingIllustration } from "./dumpling";
import { EggIllustration } from "./egg";
import { GarlicIllustration } from "./garlic";
import { KettleIllustration } from "./kettle";
import { LemonIllustration } from "./lemon";
import { MelonIllustration } from "./melon";
import { MushroomIllustration } from "./mushroom";
import { PancakesIllustration } from "./pancakes";
import { PearIllustration } from "./pear";
import { PeasIllustration } from "./peas";
import { PotIllustration } from "./pot";
import { TacoIllustration } from "./taco";
import { ToastIllustration } from "./toast";
import { TomatoIllustration } from "./tomato";

/**
 * The registry beside the roster (decision-3): ids to components, for
 * consumers that render. It stays in its own module so the roster
 * remains importable with no artwork at all.
 */
export const ILLUSTRATION_REGISTRY: Record<
  CharacterId,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  apple: AppleIllustration,
  avocado: AvocadoIllustration,
  basil: BasilIllustration,
  berry: BerryIllustration,
  bowl: BowlIllustration,
  broccoli: BroccoliIllustration,
  carrot: CarrotIllustration,
  cherries: CherriesIllustration,
  croissant: CroissantIllustration,
  cupcake: CupcakeIllustration,
  dumpling: DumplingIllustration,
  egg: EggIllustration,
  garlic: GarlicIllustration,
  kettle: KettleIllustration,
  lemon: LemonIllustration,
  melon: MelonIllustration,
  mushroom: MushroomIllustration,
  pancakes: PancakesIllustration,
  pear: PearIllustration,
  peas: PeasIllustration,
  pot: PotIllustration,
  taco: TacoIllustration,
  toast: ToastIllustration,
  tomato: TomatoIllustration,
};

export type { CharacterId };
export { CHARACTER_IDS } from "./roster";
