"use client";
import { useTranslation } from "react-i18next";
import type { BoardSide } from "@/types";

import { BOARD_SIDES } from "@/lib";

interface Props {
  expanded?: boolean;
  side: BoardSide;
  onChange: (side: BoardSide) => void;
}

export function BoardSideToggle({ side, onChange, expanded = true }: Props) {
  const { t } = useTranslation();

  const visible = BOARD_SIDES.filter((option) =>
    expanded || option === side || option === "A" || option === "B"
  );

  return (
    <div className={`inline-grid grid-cols-2 border border-white/20 bg-white/10 p-1 backdrop-blur ${
      visible.length > 2 ? "rounded-3xl" : "rounded-full"
    }`}>
      {visible.map((option) => (
        <button
          key={option}
          aria-pressed={side === option}
          type="button"
          onClick={() => onChange(option)}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
            side === option
              ? "bg-white text-slate-950 shadow-sm"
              : "text-slate-200 hover:text-white"
          }`}
        >
          {t("header.boardSide", { side: option })}
        </button>
      ))}
    </div>
  );
}
