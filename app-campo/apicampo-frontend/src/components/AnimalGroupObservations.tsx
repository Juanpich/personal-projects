import { useEffect, useState } from "react";
import { groupObservationsApi } from "../api/groupObservations";
import type { GroupObservationDto } from "../types";
import { Card } from "./ui";

// Observaciones grupales en las que participa el animal (GET /groupObservation/animal/{caravana}).
export function AnimalGroupObservations({ caravanNumber }: { caravanNumber: number }) {
  const [items, setItems] = useState<GroupObservationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    groupObservationsApi
      .getByCaravan(caravanNumber)
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [caravanNumber]);

  return (
    <Card>
      <h3 className="font-semibold mb-3">Observaciones grupales</h3>
      {loading && <p className="text-sm text-[var(--color-text-muted)]">Cargando…</p>}
      {failed && (
        <p className="text-sm text-[var(--color-text-muted)]">
          No se pudieron cargar las observaciones grupales.
        </p>
      )}
      {!loading && !failed && items.length === 0 && (
        <p className="text-sm text-[var(--color-text-muted)]">Este animal no participa en ninguna.</p>
      )}
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.idGroupObservation}
            className="border-t border-[var(--color-border)] pt-3 first:border-0 first:pt-0"
          >
            <p className="text-sm font-medium">{item.title}</p>
            {item.descripcion && <p className="text-sm mt-0.5">{item.descripcion}</p>}
            {item.date && <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{item.date}</p>}
          </li>
        ))}
      </ul>
    </Card>
  );
}
