import type { GameModules, ScoreBreakdown } from "@/types";

interface CategoryRow {
  labelKey: string;
  value: (score: ScoreBreakdown) => number;
  module?: keyof GameModules;
  emphasized?: boolean;
}

const CATEGORY_ROWS: CategoryRow[] = [
  { labelKey: "totals.trees", value: (score) => score.landscapes.trees },
  { labelKey: "totals.mountains", value: (score) => score.landscapes.mountains },
  { labelKey: "totals.fields", value: (score) => score.landscapes.fields },
  { labelKey: "totals.water", value: (score) => score.landscapes.water },
  { labelKey: "totals.buildings", value: (score) => score.landscapes.buildings },
  { labelKey: "totals.landscapes", value: (score) => score.landscapes.total, emphasized: true },
  { labelKey: "totals.animalCards", value: (score) => score.animals },
  { labelKey: "totals.natureSpirit", module: "natureSpirits", value: (score) => score.natureSpirits },
  { labelKey: "totals.sanctuaries", module: "sanctuaries", value: (score) => score.sanctuaries },
  { labelKey: "totals.whispers", module: "whispers", value: (score) => score.whispers },
  { labelKey: "totals.grandTotal", value: (score) => score.total, emphasized: true },
];

export function scoreRows(modules: GameModules) {
  return CATEGORY_ROWS.filter((row) => !row.module || modules[row.module]);
}
