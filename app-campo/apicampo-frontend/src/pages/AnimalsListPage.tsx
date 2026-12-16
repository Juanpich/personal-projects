import { Fragment, useEffect, useRef, useState } from "react";
import { animalsApi } from "../api/animals";
import { extractErrorMessage } from "../api/client";
import { useCategories } from "../hooks/useCategories";
import { useLotes } from "../hooks/useLotes";
import { useColumns } from "../hooks/useColumns";
import type { AnimalDto } from "../types";
import { Card, Banner } from "../components/ui";
import { AnimalPanel } from "../components/AnimalPanel";
import { CategorySelect } from "../components/CategorySelect";
import { LoteSelect } from "../components/LoteSelect";
import { StateSelect } from "../components/StateSelect";
import { StateBadge } from "../components/StateBadge";

export function AnimalsListPage() {
  const { nameOf } = useCategories();
  const { nameOf: loteNameOf } = useLotes();
  const [animals, setAnimals] = useState<AnimalDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loteFilter, setLoteFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const columns = useColumns();
  const panelRef = useRef<HTMLDivElement>(null);

  // Al abrir un animal, llevar la vista hasta su detalle.
  useEffect(() => {
    if (expandedId !== null) panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [expandedId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setExpandedId(null);
    animalsApi
      .getAll({ category: categoryFilter, lote: loteFilter, state: stateFilter })
      .then((data) => {
        if (!cancelled) setAnimals(data);
      })
      .catch((err) => {
        if (!cancelled) setError(extractErrorMessage(err, "No se pudieron cargar los animales"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [categoryFilter, loteFilter, stateFilter]);

  const updateAnimalInList = (updated: AnimalDto) => {
    setAnimals((prev) => prev.map((a) => (a.idAnimal === updated.idAnimal ? updated : a)));
  };

  // El detalle va debajo de la última tarjeta de la fila donde está el animal elegido.
  const expandedIndex = animals.findIndex((a) => a.idAnimal === expandedId);
  const panelAfterIndex =
    expandedIndex < 0
      ? -1
      : Math.min(animals.length - 1, (Math.floor(expandedIndex / columns) + 1) * columns - 1);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
        <CategorySelect
          value={categoryFilter}
          onChange={setCategoryFilter}
          emptyLabel="Todas las categorías"
          valueBy="name"
        />
        <LoteSelect
          value={loteFilter}
          onChange={setLoteFilter}
          emptyLabel="Todos los lotes"
          valueBy="name"
        />
        <div className="col-span-2 lg:col-span-1">
          <StateSelect value={stateFilter} onChange={setStateFilter} emptyLabel="Todos los estados" />
        </div>
      </div>

      {loading && <p className="text-sm text-[var(--color-text-muted)]">Cargando…</p>}
      {error && <Banner kind="error">{error}</Banner>}
      {!loading && !error && animals.length === 0 && (
        <Card>
          <p className="text-sm text-[var(--color-text-muted)]">
            {categoryFilter || loteFilter || stateFilter
              ? "No hay animales que coincidan con los filtros."
              : "Todavía no hay animales cargados. Escaneá una caravana para crear el primero."}
          </p>
        </Card>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {animals.map((animal, index) => {
            const isSelected = expandedId === animal.idAnimal;
            return (
              <Fragment key={animal.idAnimal}>
                <button
                  onClick={() => setExpandedId(isSelected ? null : animal.idAnimal)}
                  aria-expanded={isSelected}
                  className={`text-left bg-[var(--color-surface)] border rounded-2xl p-4 flex items-center
                              justify-between transition-colors hover:border-[var(--color-accent)] ${
                                isSelected ? "border-[var(--color-accent)]" : "border-[var(--color-border)]"
                              }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-xl font-bold">{animal.caravanNumber}</p>
                      <StateBadge state={animal.state} />
                    </div>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      {nameOf(animal.idCategory)} · {loteNameOf(animal.idLote)}
                    </p>
                  </div>
                  <span className="text-[var(--color-text-muted)]">{isSelected ? "▼" : "›"}</span>
                </button>

                {/* El detalle ocupa todo el ancho, justo debajo de la fila del animal elegido. */}
                {index === panelAfterIndex && (
                  <div ref={panelRef} className="col-span-full">
                    <AnimalPanel
                      animal={animals[expandedIndex]}
                      backLabel="Cerrar"
                      onBack={() => setExpandedId(null)}
                      onUpdated={updateAnimalInList}
                      onDeleted={(idAnimal) => {
                        setAnimals((prev) => prev.filter((a) => a.idAnimal !== idAnimal));
                        setExpandedId(null);
                      }}
                    />
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
}
