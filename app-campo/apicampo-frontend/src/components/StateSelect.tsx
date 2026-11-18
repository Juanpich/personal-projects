import { ANIMAL_STATES } from "../config/animalStates";
import { inputClass } from "./ui";

interface Props {
  value: string;
  onChange: (value: string) => void;
  // Si se pasa, agrega una opción vacía con esta etiqueta (filtro: "Todos los
  // estados"; animal sin estado: "Sin asignar").
  emptyLabel?: string;
  disabled?: boolean;
}

export function StateSelect({ value, onChange, emptyLabel, disabled = false }: Props) {
  return (
    <select
      className={inputClass}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    >
      {emptyLabel && <option value="">{emptyLabel}</option>}
      {ANIMAL_STATES.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}
