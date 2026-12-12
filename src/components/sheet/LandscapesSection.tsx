"use client";
import { useTranslation } from "react-i18next";
import { getScoringSteps } from "@/lib";
import { useActivePlayer, useGameSession } from "@/state";
import { NumberField } from "../NumberField";
import { TokenGroup } from "../TokenGroup";
import { Section } from "../ui";

export function LandscapesSection() {
  const { t } = useTranslation();
  const { session } = useGameSession();
  const steps = getScoringSteps(session);
  const { player, updateSheet } = useActivePlayer();
  const groups = ["grass", "mountain", "field", "building", "water"] as const;

  return (
    <Section title={t("landscapes.title")} description={t("landscapes.description")}>
      {groups.map((token) => (
        <TokenGroup key={token} kind={token}>
          {steps.filter((step) => step.token === token).map((step) => (
            <NumberField
              key={step.id}
              label={t(step.labelKey)}
              help={step.helpKey ? t(step.helpKey) : undefined}
              value={step.read(player.sheet)}
              min={step.min}
              onChange={(count) => updateSheet(step.write(count))}
            />
          ))}
        </TokenGroup>
      ))}
    </Section>
  );
}
