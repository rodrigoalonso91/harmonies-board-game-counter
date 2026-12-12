"use client";
import { useTranslation } from "react-i18next";
import { getScoringSteps } from "@/lib";
import { useGameSession, useActivePlayer } from "@/state";
import { Section } from "../ui";
import { TokenGroup } from "../TokenGroup";
import { NumberField } from "../NumberField";
import { AnimalsSection } from "./AnimalsSection";
import { LandscapesSection } from "./LandscapesSection";
import { NatureSpiritSection } from "./NatureSpiritSection";
import { TotalsPanel } from "./TotalsPanel";

/** Formulario y totales del jugador activo. */
export function PlayerScoreSheet() {
  const { t } = useTranslation();
  const { session } = useGameSession();
  const { player, score, updateSheet } = useActivePlayer();
  const steps = getScoringSteps(session);
  const groups = [
    { key: "sanctuaries", token: "sanctuary" },
    { key: "whispers", token: "whisper" },
  ] as const;
  return (
    <div className="grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
      <div className="flex flex-col gap-6">
        <LandscapesSection />
        <AnimalsSection />
        {session.modules.natureSpirits && <NatureSpiritSection />}
        {groups.map(({ key, token }) => session.modules[key] && (
          <Section key={key} title={t("totals." + key)} description={t("crescendo.subtotal", { points: score[key] })}>
            <TokenGroup kind={token}>
              {steps.filter((step) => step.token === token).map((step) => (
                <NumberField
                  key={step.id}
                  label={t(step.labelKey)}
                  help={step.helpKey ? t(step.helpKey) : undefined}
                  value={step.read(player.sheet)}
                  onChange={(count) => updateSheet(step.write(count))}
                />
              ))}
            </TokenGroup>
          </Section>
        ))}
      </div>

      <aside className="flex flex-col gap-6 xl:sticky xl:top-8 xl:self-start">
        <TotalsPanel />
      </aside>
    </div>
  );
}
