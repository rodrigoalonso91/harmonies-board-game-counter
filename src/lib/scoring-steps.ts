import { RULES } from "./rules";
import type {
  BoardSide,
  ScoringConfig,
  PlayerScoreSheet,
  PlayerScoreSheetPatch,
  TokenKind,
} from "@/types";

/**
 * Un paso del modo por categoría: un campo concreto de la hoja, con los
 * accesores para leerlo y escribirlo. Así las vistas no conocen la forma de
 * `PlayerScoreSheet` y agregar un campo es una entrada más en el array.
 */
export interface ScoringStep {
  id: string;
  token: TokenKind;
  labelKey: string;
  helpKey?: string;
  min: number;
  read: (sheet: PlayerScoreSheet) => number;
  write: (value: number) => PlayerScoreSheetPatch;
}

/** El paso de agua depende del lado: río en A/C/D, islas en B. Nunca los dos. */
function waterStep(boardSide: BoardSide): ScoringStep {
  if (RULES[boardSide].water === "islands") {
    return {
      id: "water-islands",
      token: "water",
      labelKey: "landscapes.water.islandCount.label",
      helpKey: "landscapes.water.islandCount.help",
      min: 1,
      read: (sheet) => sheet.water.islandCount,
      write: (value) => ({ water: { islandCount: Math.max(1, value) } }),
    };
  }

  return {
    id: "water-river",
    token: "water",
    labelKey: "landscapes.water.longestRiver.label",
    helpKey: "landscapes.water.longestRiver.help",
    min: 0,
    read: (sheet) => sheet.water.longestRiver,
    write: (value) => ({ water: { longestRiver: value } }),
  };
}

export function getScoringSteps({ boardSide, modules }: ScoringConfig): ScoringStep[] {
  const steps: ScoringStep[] = [
    {
      id: "trees-green-only",
      token: "grass",
      labelKey: "landscapes.trees.greenOnly.label",
      helpKey: boardSide === "D" ? "crescendo.greenOnly" : "landscapes.trees.greenOnly.help",
      min: 0,
      read: (sheet) => sheet.trees.greenOnly,
      write: (greenOnly) => ({ trees: { greenOnly } }),
    },
    {
      id: "trees-brown-green",
      token: "grass",
      labelKey: "landscapes.trees.brownGreen.label",
      helpKey: boardSide === "D" ? "crescendo.brownGreen" : "landscapes.trees.brownGreen.help",
      min: 0,
      read: (sheet) => sheet.trees.brownGreen,
      write: (brownGreen) => ({ trees: { brownGreen } }),
    },
    {
      id: "trees-double-brown-green",
      token: "grass",
      labelKey: "landscapes.trees.doubleBrownGreen.label",
      helpKey: boardSide === "D" ? "crescendo.doubleBrownGreen" : "landscapes.trees.doubleBrownGreen.help",
      min: 0,
      read: (sheet) => sheet.trees.doubleBrownGreen,
      write: (doubleBrownGreen) => ({ trees: { doubleBrownGreen } }),
    },
    {
      id: "mountains-height-1",
      token: "mountain",
      labelKey: "landscapes.mountains.height1",
      min: 0,
      read: (sheet) => sheet.mountains.height1,
      write: (height1) => ({ mountains: { height1 } }),
    },
    {
      id: "mountains-height-2",
      token: "mountain",
      labelKey: "landscapes.mountains.height2",
      min: 0,
      read: (sheet) => sheet.mountains.height2,
      write: (height2) => ({ mountains: { height2 } }),
    },
    {
      id: "mountains-height-3",
      token: "mountain",
      labelKey: "landscapes.mountains.height3",
      min: 0,
      read: (sheet) => sheet.mountains.height3,
      write: (height3) => ({ mountains: { height3 } }),
    },
    {
      id: "field-groups",
      token: "field",
      labelKey: "landscapes.fields.groups.label",
      helpKey: boardSide === "D" ? "crescendo.fields" : "landscapes.fields.groups.help",
      min: 0,
      read: (sheet) => sheet.fieldGroups,
      write: (fieldGroups) => ({ fieldGroups }),
    },
    {
      id: "valid-buildings",
      token: "building",
      labelKey: "landscapes.buildings.valid.label",
      helpKey: boardSide === "C" ? "crescendo.buildings" : "landscapes.buildings.valid.help",
      min: 0,
      read: (sheet) => sheet.validBuildings,
      write: (validBuildings) => ({ validBuildings }),
    },
    waterStep(boardSide),
    {
      id: "animal-points",
      token: "animal",
      labelKey: "animals.totalPoints",
      helpKey: "animals.description",
      min: 0,
      read: (sheet) => sheet.animalPoints,
      write: (animalPoints) => ({ animalPoints }),
    },
  ];
  if (modules.natureSpirits) {
    steps.push({
      id: "nature-spirit-points",
      token: "spirit",
      labelKey: "natureSpirit.totalPoints",
      helpKey: "natureSpirit.description",
      min: 0,
      read: (sheet) => sheet.natureSpiritPoints,
      write: (natureSpiritPoints) => ({ natureSpiritPoints }),
    });
  }
  if (modules.sanctuaries) {
    steps.push({
      id: "sanctuary-matches",
      token: "sanctuary",
      labelKey: "crescendo.matches",
      helpKey: "crescendo.matchesHelp",
      min: 0,
      read: (sheet) => sheet.sanctuaryMatches,
      write: (sanctuaryMatches) => ({ sanctuaryMatches }),
    });
  }
  if (modules.whispers) {
    steps.push({
      id: "solo-whispers",
      token: "whisper",
      labelKey: "crescendo.solo",
      helpKey: "crescendo.soloHelp",
      min: 0,
      read: (sheet) => sheet.soloWhispers,
      write: (soloWhispers) => ({ soloWhispers }),
    }, {
      id: "paired-whispers",
      token: "whisper",
      labelKey: "crescendo.paired",
      helpKey: modules.natureSpirits ? "crescendo.pairedHelp" : "crescendo.animalHelp",
      min: 0,
      read: (sheet) => sheet.pairedWhispers,
      write: (pairedWhispers) => ({ pairedWhispers }),
    });
  }
  return steps;
}

export function clampStepIndex(index: number, count: number): number {
  if (!Number.isInteger(index)) return 0;
  return Math.min(count - 1, Math.max(0, index));
}
