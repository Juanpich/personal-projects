import { useCallback, useEffect, useState, type FormEvent } from "react";
import { groupObservationsApi } from "../api/groupObservations";
import { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { GroupObservationDto } from "../types";
import { Button, Card, Banner, Field, inputClass } from "../components/ui";
import { GroupObservationItem } from "../components/GroupObservationItem";

export function GroupObservationsPage() {
  const { can } = useAuth();
  const canCreate = can("groupObservation.create");
  const [items, setItems] = useState<GroupObservationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await groupObservationsApi.getAll());
    } catch (err) {
      setError(extractErrorMessage(err, "No se pudieron cargar las observaciones grupales"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    setCreateError(null);
    try {
      await groupObservationsApi.create({
        title: title.trim(),
        descripcion: descripcion.trim() || null,
      });
      setTitle("");
      setDescripcion("");
      await load();
    } catch (err) {
      setCreateError(extractErrorMessage(err, "No se pudo crear la observación grupal"));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-lg font-semibold mb-3">Nueva observación grupal</h2>
        <form onSubmit={handleCreate}>
          <Field label="Título">
            <input
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={!canCreate}
            />
          </Field>
          <Field label="Descripción (opcional)">
            <textarea
              className={inputClass}
              rows={2}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              disabled={!canCreate}
            />
          </Field>
          <Button type="submit" className="w-full" disabled={creating || !title.trim() || !canCreate}>
            {creating ? "Creando…" : "Crear observación grupal"}
          </Button>
        </form>
        {createError && (
          <div className="mt-3">
            <Banner kind="error">{createError}</Banner>
          </div>
        )}
        {!canCreate && (
          <p className="text-xs text-[var(--color-text-muted)] mt-2">
            No tenés permiso para crear observaciones grupales.
          </p>
        )}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-3">Observaciones grupales</h2>
        {loading && <p className="text-sm text-[var(--color-text-muted)]">Cargando…</p>}
        {error && <Banner kind="error">{error}</Banner>}
        {!loading && !error && items.length === 0 && (
          <p className="text-sm text-[var(--color-text-muted)]">Todavía no hay observaciones grupales.</p>
        )}
        <ul className="divide-y divide-[var(--color-border)]">
          {items.map((item) => (
            <GroupObservationItem
              key={item.idGroupObservation}
              item={item}
              onChanged={(updated) =>
                setItems((prev) =>
                  prev.map((i) => (i.idGroupObservation === updated.idGroupObservation ? updated : i))
                )
              }
              onDeleted={(id) => setItems((prev) => prev.filter((i) => i.idGroupObservation !== id))}
            />
          ))}
        </ul>
      </Card>
    </div>
  );
}
