import type { BoardSide, PlayerScoreSheet } from "./score-sheet.type";

export const MAX_PLAYERS = 4;

export const PLAYER_COLORS = ["teal", "amber", "rose", "violet"] as const;
export type PlayerColor = (typeof PLAYER_COLORS)[number];

export interface Player {
  id: string;
  /**
   * Nombre elegido por el anfitrión. Vacío significa "usar el nombre por defecto",
   * que se resuelve en la capa de UI para poder traducirlo.
   */
  name: string;
  color: PlayerColor;
  sheet: PlayerScoreSheet;
}

export type SessionStatus = "setup" | "scoring" | "finished";

/**
 * `by-player`: un jugador y sus campos activos.
 * `by-category`: una categoría y todos los jugadores.
 */
export type ScoringMode = "by-player" | "by-category";

export interface GameModules {
  natureSpirits: boolean;
  sanctuaries: boolean;
  whispers: boolean;
}

export interface ScoringConfig {
  boardSide: BoardSide;
  modules: GameModules;
}

export interface GameSession extends ScoringConfig {
  id: string;
  schemaVersion: number;
  /** Invariante I1: entre 1 y MAX_PLAYERS jugadores. */
  players: Player[];
  /** Invariante I2: siempre referencia a un jugador existente. */
  activePlayerId: string;
  scoringMode: ScoringMode;
  /** Paso activo del modo por categoría. */
  activeStepIndex: number;
  status: SessionStatus;
  createdAt: number;
  updatedAt: number;
}
