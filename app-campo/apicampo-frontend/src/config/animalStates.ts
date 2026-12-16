import type { AnimalState } from "../types";

// Valores tal como los maneja el backend. Para sumar un estado nuevo,
// alcanza con agregarlo acá y en el tipo AnimalState.
export const ANIMAL_STATES: { value: AnimalState; label: string }[] = [
  { value: "ACTIVO", label: "Activo" },
  { value: "VENTA", label: "Venta" },
  { value: "MUERTE", label: "Muerte" },
];

export const stateLabel = (state: string | null) =>
  ANIMAL_STATES.find((s) => s.value === state)?.label ?? state ?? "Sin asignar";
