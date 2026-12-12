"use client";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { GameModules, ScoringConfig } from "@/types";
import { useGameSession } from "@/state";
import { Token } from "../Token";

const options = [
  { key: "natureSpirits", token: "spirit", label: "totals.natureSpirit" },
  { key: "sanctuaries", token: "sanctuary", label: "totals.sanctuaries" },
  { key: "whispers", token: "whisper", label: "totals.whispers" },
] as const;

interface ModuleProps {
  modules: GameModules;
  onChange: (modules: GameModules) => void;
  group?: "base" | "expansion";
}

export function ModuleOptions({ modules, onChange, group }: ModuleProps) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-2">
      {options.map(({ key, token, label }) => {
        if (group && (group === "base") !== (key === "natureSpirits")) return null;
        return (
          <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-3xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-900">
            <span aria-hidden className="shrink-0"><Token kind={token} size={32} /></span>
            {t(label)}
            <input
              className="ml-auto size-5 shrink-0 accent-slate-950"
              type="checkbox"
              checked={modules[key]}
              onChange={(event) => onChange({ ...modules, [key]: event.target.checked })}
            />
          </label>
        );
      })}
    </div>
  );
}

export function ModuleSummary({ config }: { config: ScoringConfig }) {
  const { t } = useTranslation();
  const active = options.filter(({ key }) => config.modules[key]).map(({ label }) => t(label));
  return (
    <p className="text-sm leading-6 text-slate-600">
      <strong>{t("header.boardSide", { side: config.boardSide })}</strong>
      {" · "}{active.join(", ") || t("crescendo.none")}
    </p>
  );
}

export function ModuleEditor() {
  const { t } = useTranslation();
  const { session, dispatch } = useGameSession();
  const [draft, setDraft] = useState<GameModules | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setDraft(null);
    trigger.current?.focus();
  };
  const hidden = options.filter(({ key }) => draft && session.modules[key] && !draft[key] &&
    session.players.some(({ sheet }) => {
      if (key === "natureSpirits") return sheet.natureSpiritPoints > 0;
      if (key === "sanctuaries") return sheet.sanctuaryMatches > 0;
      return sheet.soloWhispers > 0 || sheet.pairedWhispers > 0;
    }));
  return (
    <div className="rounded-4xl border border-white/70 bg-white/80 px-6 py-3 shadow-[0_20px_60px_rgba(15,23,42,0.07)] backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ModuleSummary config={session} />
        <button
          type="button"
          className="min-h-11 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:border-slate-500"
          ref={trigger}
          aria-expanded={!!draft}
          onClick={() => setDraft(draft ? null : session.modules)}
        >
          {t("crescendo.edit")}
        </button>
      </div>
      {draft && (
        <div className="mt-3 grid gap-3">
          <ModuleOptions modules={draft} onChange={setDraft} />
          <div role="status" className="text-sm text-slate-700">
            {hidden.length > 0 && <p>{t("crescendo.hidden", {
              names: hidden.map(({ label }) => t(label)).join(", "),
            })}</p>}
            {session.modules.natureSpirits && !draft.natureSpirits &&
              session.players.some(({ sheet }) => sheet.pairedWhispers > 0) &&
              <p>{t("crescendo.review")}</p>}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700" onClick={close}>
              {t("common.cancel")}
            </button>
            <button type="button" className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              onClick={() => {
                dispatch({ type: "SET_MODULES", modules: draft });
                close();
              }}
            >
              {t("crescendo.save")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
