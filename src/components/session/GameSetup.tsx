"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { BoardSide } from "@/types";
import { MAX_PLAYERS } from "@/types";
import { useGameState } from "@/state";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { BoardSideToggle, ConfirmDialog, Section } from "../ui";
import { DEFAULT_MODULES } from "@/lib";
import { AppHeader } from "./AppHeader";
import { ModuleOptions } from "./ModuleControls";

const PLAYER_COUNTS = Array.from({ length: MAX_PLAYERS }, (_, index) => index + 1);
const DEFAULT_PLAYERS = 2;

export function GameSetup() {
  const { t } = useTranslation();
  const { state, dispatch } = useGameState();
  const [playerCount, setPlayerCount] = useState(DEFAULT_PLAYERS);
  const [names, setNames] = useState<string[]>(() => Array(MAX_PLAYERS).fill(""));
  const [boardSide, setBoardSide] = useState<BoardSide>("A");

  const [modules, setModules] = useState(DEFAULT_MODULES);
  const [expanded, setExpanded] = useState(false);
  const [replace, setReplace] = useState(false);
  const summary = [
    (boardSide === "C" || boardSide === "D") && t("header.boardSide", { side: boardSide }),
    modules.sanctuaries && t("totals.sanctuaries"),
    modules.whispers && t("totals.whispers"),
  ].filter(Boolean).join(", ");

  const startSession = () =>
    dispatch({ type: "START_SESSION", names: names.slice(0, playerCount), boardSide, modules });

  const updateName = (index: number, name: string) =>
    setNames((current) => current.map((value, position) => (position === index ? name : value)));

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#fef3c7,#f8fafc_48%,#dbeafe)] px-4 py-8 text-slate-900">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <AppHeader>
          <LanguageSwitcher />
          <BoardSideToggle side={boardSide} onChange={setBoardSide} expanded={expanded} />
          <p aria-live="polite" className="max-w-xs text-sm text-slate-200">{t("crescendo." + boardSide)}</p>
        </AppHeader>

        <Section title={t("setup.title")} description={t("setup.description")}>
          <fieldset>
            <legend className="text-sm font-semibold text-slate-900">
              {t("setup.playerCount")}
            </legend>
            <div className="mt-3 inline-flex rounded-full border border-slate-200 bg-white p-1">
              {PLAYER_COUNTS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setPlayerCount(count)}
                  aria-pressed={playerCount === count}
                  className={`w-12 rounded-full py-2 text-sm font-semibold transition ${
                    playerCount === count
                      ? "bg-slate-950 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </fieldset>

          <details className="mt-4">
            <summary className="cursor-pointer py-3 text-sm font-semibold">{t("crescendo.names")}</summary>
            <div className="grid gap-3 sm:grid-cols-2">
              {names.slice(0, playerCount).map((name, index) => (
                <label
                  key={index}
                  className="grid gap-2 rounded-3xl border border-slate-200 bg-white p-4"
                >
                  <span className="text-sm font-semibold text-slate-900">
                    {t("setup.playerName", { index: index + 1 })}
                  </span>
                  <input
                    type="text"
                    value={name}
                    maxLength={20}
                    placeholder={t("players.defaultName", { index: index + 1 })}
                    onChange={(event) => updateName(index, event.target.value)}
                    className="h-11 min-w-0 rounded-2xl border border-slate-300 bg-white px-4 text-base text-slate-950 outline-none transition focus:border-amber-500"
                  />
                </label>
              ))}
            </div>
          </details>
          <div className="mt-4">
            <ModuleOptions group="base" modules={modules} onChange={setModules} />
          </div>
          <button
            type="button"
            aria-expanded={expanded}
            className="my-3 flex w-full items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 text-left"
            onClick={() => setExpanded(!expanded)}
          >
            <span>
              <strong>Crescendo</strong>
              <span aria-live="polite" className="block text-sm text-slate-500">
                {expanded ? t("crescendo.available") : summary || t("crescendo.options")}
              </span>
            </span>
            <span aria-hidden>{expanded ? "▴" : "▾"}</span>
          </button>
          {expanded && <ModuleOptions group="expansion" modules={modules} onChange={setModules} />}
          {state.unreadable && <p role="alert">{t("crescendo.unreadable")}</p>}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => state.unreadable ? setReplace(true) : startSession()}
              className="rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              {t("setup.start")}
            </button>
          </div>
        </Section>
        <ConfirmDialog
          open={replace}
          title={t("session.newGameTitle")}
          description={t("crescendo.unreadable")}
          confirmLabel={t("setup.start")}
          onCancel={() => setReplace(false)}
          onConfirm={startSession}
        />
      </div>
    </main>
  );
}
