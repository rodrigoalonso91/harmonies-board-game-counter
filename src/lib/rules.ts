import type { BoardSide, GameModules, GameSession } from "@/types";

export const DEFAULT_MODULES: GameModules = {
  natureSpirits: true,
  sanctuaries: false,
  whispers: false,
};

export const BOARD_SIDES = ["A", "B", "C", "D"] as const;

export const RULES = {
  A: { water: "river", trees: [1, 3, 7], field: 5, building: 5 },
  B: { water: "islands", trees: [1, 3, 7], field: 5, building: 5 },
  C: { water: "river", trees: [1, 3, 7], field: 5, building: 8 },
  D: { water: "river", trees: [2, 4, 9], field: 6, building: 5 },
} as const satisfies Record<BoardSide, {
  water: "river" | "islands";
  trees: readonly [number, number, number];
  field: number;
  building: number;
}>;

export function sideChanges(session: GameSession, next: BoardSide) {
  const from = session.boardSide;
  const water = RULES[from].water !== RULES[next].water;
  const buildings = (from === "C") !== (next === "C");
  const irrigation = (from === "D") !== (next === "D");
  const affected = {
    water: water && session.players.some(({ sheet }) =>
      sheet.water.longestRiver > 0 || sheet.water.islandCount > 1),
    buildings: buildings && session.players.some(({ sheet }) => sheet.validBuildings > 0),
    trees: irrigation && session.players.some(({ sheet }) => Object.values(sheet.trees).some(Boolean)),
    fields: irrigation && session.players.some(({ sheet }) => sheet.fieldGroups > 0),
  };
  return {
    water, buildings, irrigation,
    lost: Object.entries(affected).filter(([, changed]) => changed).map(([key]) => key),
  };
}

export function isCount(count: unknown): count is number {
  return typeof count === "number" && Number.isSafeInteger(count) && count >= 0;
}
