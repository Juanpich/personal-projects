import { stateLabel } from "../config/animalStates";
import type { AnimalState } from "../types";

const styles: Record<AnimalState, string> = {
  ACTIVO: "bg-[var(--color-success)]/15 text-[var(--color-success)] border-[var(--color-success)]/40",
  VENTA: "bg-[var(--color-info)]/15 text-[var(--color-info)] border-[var(--color-info)]/40",
  MUERTE: "bg-[var(--color-danger)]/15 text-[var(--color-danger)] border-[var(--color-danger)]/40",
};

// Animal sin estado (null): etiqueta amarilla "Sin asignar".
const unassigned =
  "bg-[var(--color-warning)]/15 text-[var(--color-warning)] border-[var(--color-warning)]/40";

export function StateBadge({ state }: { state: AnimalState | null }) {
  return (
    <span
      className={`inline-block text-xs font-medium rounded-full border px-2 py-0.5 ${
        state ? styles[state] : unassigned
      }`}
    >
      {stateLabel(state)}
    </span>
  );
}
