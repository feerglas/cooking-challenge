import type { ComponentType, SVGProps } from "react";

import { AppleIllustration as apple } from "./apple";
import { AvocadoIllustration as avocado } from "./avocado";
import { BasilIllustration as basil } from "./basil";
import { BerryIllustration as berry } from "./berry";
import { BowlIllustration as bowl } from "./bowl";
import { BroccoliIllustration as broccoli } from "./broccoli";
import { CarrotIllustration as carrot } from "./carrot";
import { CherriesIllustration as cherries } from "./cherries";
import { CroissantIllustration as croissant } from "./croissant";
import { CupcakeIllustration as cupcake } from "./cupcake";
import { DumplingIllustration as dumpling } from "./dumpling";
import { EggIllustration as egg } from "./egg";
import { GarlicIllustration as garlic } from "./garlic";
import { KettleIllustration as kettle } from "./kettle";
import { LemonIllustration as lemon } from "./lemon";
import { MelonIllustration as melon } from "./melon";
import { MushroomIllustration as mushroom } from "./mushroom";
import { PancakesIllustration as pancakes } from "./pancakes";
import { PearIllustration as pear } from "./pear";
import { PeasIllustration as peas } from "./peas";
import { PotIllustration as pot } from "./pot";
import type { CharacterId } from "./roster";
import { TacoIllustration as taco } from "./taco";
import { ToastIllustration as toast } from "./toast";
import { TomatoIllustration as tomato } from "./tomato";

export { CHARACTER_IDS, type CharacterId } from "./roster";

type Drawing = ComponentType<SVGProps<SVGSVGElement>>;

// Course cards render synchronously, and the chooser displays the entire set.
export const ILLUSTRATION_REGISTRY: Record<CharacterId, Drawing> = {
  apple,
  avocado,
  basil,
  berry,
  bowl,
  broccoli,
  carrot,
  cherries,
  croissant,
  cupcake,
  dumpling,
  egg,
  garlic,
  kettle,
  lemon,
  melon,
  mushroom,
  pancakes,
  pear,
  peas,
  pot,
  taco,
  toast,
  tomato,
};
