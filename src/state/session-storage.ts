import type { GameSession, PlayerScoreSheet } from "@/types";
import { MAX_PLAYERS, PLAYER_COLORS } from "@/types";
import {
  BOARD_SIDES, DEFAULT_MODULES, clampStepIndex, getScoringSteps,
  isCount, normalizeWaterForSide,
} from "@/lib";
import { SESSION_SCHEMA_VERSION } from "./game-session-reducer";

const STORAGE_KEY = "harmonies-points:session";

function validSheet(sheet: PlayerScoreSheet) {
  if (!sheet?.trees || !sheet.mountains || !sheet.water) return false;
  const { trees, mountains, water } = sheet;
  return [
    trees.greenOnly, trees.brownGreen, trees.doubleBrownGreen,
    mountains.height1, mountains.height2, mountains.height3,
    mountains.isolatedHeight1, mountains.isolatedHeight2, mountains.isolatedHeight3,
    water.longestRiver, water.islandCount, sheet.fieldGroups, sheet.validBuildings,
    sheet.animalPoints, sheet.natureSpiritPoints,
    sheet.sanctuaryMatches, sheet.soloWhispers, sheet.pairedWhispers,
  ].every(isCount);
}

export function restoreSession(candidate: unknown): GameSession | null {
  if (!candidate || typeof candidate !== "object") return null;
  const session = candidate as Partial<GameSession>;
  const { schemaVersion, boardSide, players, activePlayerId, status } = session;
  const legacy = schemaVersion === 1;
  const modules = legacy ? DEFAULT_MODULES : session.modules;
  if (
    (!legacy && schemaVersion !== SESSION_SCHEMA_VERSION) ||
    !boardSide || !BOARD_SIDES.includes(boardSide) ||
    (legacy && boardSide !== "A" && boardSide !== "B") ||
    !modules || typeof modules.natureSpirits !== "boolean" ||
    typeof modules.sanctuaries !== "boolean" || typeof modules.whispers !== "boolean" ||
    typeof session.id !== "string" || typeof activePlayerId !== "string" ||
    typeof session.createdAt !== "number" || typeof session.updatedAt !== "number" ||
    (status !== "scoring" && status !== "finished") ||
    !Array.isArray(players) || !players.length || players.length > MAX_PLAYERS ||
    !players.every((player) => typeof player?.id === "string" &&
      typeof player.name === "string" && PLAYER_COLORS.includes(player.color)) ||
    new Set(players.map((player) => player.id)).size !== players.length ||
    !players.some((player) => player.id === activePlayerId)
  ) return null;

  const restored = players.map((player) => ({
    ...player,
    sheet: legacy
      ? { ...player.sheet, sanctuaryMatches: 0, soloWhispers: 0, pairedWhispers: 0 }
      : player.sheet,
  }));
  if (!restored.every(({ sheet }) => validSheet(sheet))) return null;
  const steps = getScoringSteps({ boardSide, modules });
  return {
    id: session.id,
    schemaVersion: SESSION_SCHEMA_VERSION,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    status, boardSide, modules, activePlayerId,
    players: restored.map(({ sheet, ...player }) => ({
      ...player,
      sheet: { ...sheet, water: normalizeWaterForSide(sheet.water, boardSide) },
    })),
    scoringMode: session.scoringMode === "by-category" ? "by-category" : "by-player",
    activeStepIndex: clampStepIndex(session.activeStepIndex ?? 0, steps.length),
  };
}

export function loadSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { savedSession: null, unreadable: false };
    const savedSession = restoreSession(JSON.parse(raw));
    return { savedSession, unreadable: !savedSession };
  } catch {
    return { savedSession: null, unreadable: true };
  }
}

export function saveSession(session: GameSession): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Sin almacenamiento disponible se puede seguir puntuando en memoria.
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ver saveSession.
  }
}
