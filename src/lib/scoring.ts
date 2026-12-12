import type {
  BoardSide,
  ScoringConfig,
  LandscapeBreakdown,
  PlayerScoreSheet,
  ScoreBreakdown,
} from "@/types";

import { RULES } from "./rules";

const RIVER_SCORES: Record<number, number> = {
  0: 0,
  1: 0,
  2: 2,
  3: 5,
  4: 8,
  5: 11,
  6: 15,
};

export function scoreTrees(side: BoardSide, input: PlayerScoreSheet["trees"]): number {
  const [short, medium, tall] = RULES[side].trees;
  return input.greenOnly * short + input.brownGreen * medium + input.doubleBrownGreen * tall;
}

export function scoreMountains(input: PlayerScoreSheet["mountains"]): number {
  const scoringHeight1 = Math.max(0, input.height1 - input.isolatedHeight1);
  const scoringHeight2 = Math.max(0, input.height2 - input.isolatedHeight2);
  const scoringHeight3 = Math.max(0, input.height3 - input.isolatedHeight3);

  return (scoringHeight1 * 1) + (scoringHeight2 * 3) + (scoringHeight3 * 7);
}

export function scoreFields(side: BoardSide, fieldGroups: number): number {
  return fieldGroups * RULES[side].field;
}

export function scoreWater(side: BoardSide, water: PlayerScoreSheet["water"]): number {
  if (RULES[side].water === "islands") {
    return water.islandCount * 5;
  }

  if (water.longestRiver <= 6) {
    return RIVER_SCORES[water.longestRiver] ?? 0;
  }

  return 15 + ((water.longestRiver - 6) * 4);
}

export function scoreBuildings(side: BoardSide, validBuildings: number): number {
  return validBuildings * RULES[side].building;
}

export function calculateLandscapeBreakdown(
  sheet: PlayerScoreSheet,
  boardSide: BoardSide,
): LandscapeBreakdown {
  const trees = scoreTrees(boardSide, sheet.trees);
  const mountains = scoreMountains(sheet.mountains);
  const fields = scoreFields(boardSide, sheet.fieldGroups);
  const water = scoreWater(boardSide, sheet.water);
  const buildings = scoreBuildings(boardSide, sheet.validBuildings);

  return {
    trees,
    mountains,
    fields,
    water,
    buildings,
    total: trees + mountains + fields + water + buildings,
  };
}

export function calculateScore(
  sheet: PlayerScoreSheet,
  { boardSide, modules }: ScoringConfig,
): ScoreBreakdown {
  const landscapes = calculateLandscapeBreakdown(sheet, boardSide);
  const animals = sheet.animalPoints;
  const natureSpirits = modules.natureSpirits ? sheet.natureSpiritPoints : 0;
  const sanctuaries = modules.sanctuaries ? sheet.sanctuaryMatches * 3 : 0;
  const whispers = modules.whispers ? sheet.soloWhispers * 2 + sheet.pairedWhispers * 5 : 0;

  return {
    landscapes,
    animals,
    natureSpirits,
    sanctuaries,
    whispers,
    total: landscapes.total + animals + natureSpirits + sanctuaries + whispers,
  };
}
