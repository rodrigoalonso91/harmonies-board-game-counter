"use client";
import { useTranslation } from "react-i18next";
import { Fragment } from "react";
import { scoreRows } from "@/lib/score-rows";
import { useActivePlayer, useGameSession } from "@/state";
import { ScoreRow, Section } from "../ui";

export function TotalsPanel() {
  const { t } = useTranslation();
  const { session } = useGameSession();
  const { score } = useActivePlayer();

  return (
    <Section tone="dark" title={t("totals.title")} description={t("totals.description")}>
      <dl className="grid gap-2.5">
        {scoreRows(session.modules).map((row) => (
          <Fragment key={row.labelKey}>
            {(row.labelKey === "totals.animalCards" || row.labelKey === "totals.grandTotal") &&
              <div aria-hidden className="my-1 h-px bg-white/10" />}
            <ScoreRow
              label={t(row.labelKey)}
              value={row.value(score)}
              emphasized={row.emphasized}
              grand={row.labelKey === "totals.grandTotal"}
            />
          </Fragment>
        ))}
      </dl>
    </Section>
  );
}
