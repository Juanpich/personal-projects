import { useRef, useState, type FormEvent } from "react";
import { groupObservationsApi } from "../api/groupObservations";
import { animalsApi } from "../api/animals";
import { extractErrorMessage, getStatusCode } from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { AnimalDto, GroupObservationDto } from "../types";
import { Button, Banner, Field, inputClass } from "./ui";
import { DeleteButton } from "./DeleteButton";
import { AuditInfo } from "./AuditInfo";
import { StateBadge } from "./StateBadge";
import { AnimalNotFoundPrompt } from "./AnimalNotFoundPrompt";
import { CreateAnimalForm } from "./CreateAnimalForm";

interface Props {
  item: GroupObservationDto;
  onChanged: (updated: GroupObservationDto) => void;
  onDeleted: (id: number) => void;
}

export function GroupObservationItem({ item, onChanged, onDeleted }: Props) {
  const { can } = useAuth();
  const canEdit = can("groupObservation.edit");
  const canDelete = can("groupObservation.delete");
  const canManage = can("groupObservation.manageAnimals");
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [descripcion, setDescripcion] = useState(item.descripcion ?? "");
  const [caravan, setCaravan] = useState("");
  const [busy, setBusy] = useState(false);
  const [missingCaravan, setMissingCaravan] = useState<string | null>(null); // caravana leída que no existe
  const [creatingAnimal, setCreatingAnimal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const caravanRef = useRef<HTMLInputElement>(null);

  const id = item.idGroupObservation;

  // Asociar y desasociar responden solo texto: se vuelve a pedir el grupo
  // para mostrar la lista de animales actualizada.
  const run = async (action: () => Promise<void>, fallback: string) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      return true;
    } catch (err) {
      setError(extractErrorMessage(err, fallback));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const ok = await run(async () => {
      const updated = await groupObservationsApi.update(id, {
        title: title.trim(),
        descripcion: descripcion.trim() || null,
      });
      onChanged(updated);
    }, "No se pudo guardar la observación grupal");
    if (ok) setEditing(false);
  };

  const handleDelete = async () => {
    await run(async () => {
      await groupObservationsApi.remove(id);
      onDeleted(id);
    }, "No se pudo eliminar la observación grupal");
  };

  const handleAddAnimal = async () => {
    const number = Number(caravan);
    if (!caravan || Number.isNaN(number)) return;
    if (item.animales.some((a) => a.caravanNumber === number)) {
      setError("Ese animal ya está en el grupo");
      return;
    }
    setBusy(true);
    setError(null);
    setMissingCaravan(null);
    setCreatingAnimal(false);
    try {
      // Primero se verifica que el animal exista: así un 404 acá significa
      // inequívocamente "no existe esa caravana" y se ofrece crearla.
      try {
        await animalsApi.getByCaravan(number);
      } catch (err) {
        if (getStatusCode(err) === 404) {
          setMissingCaravan(caravan);
          return;
        }
        throw err;
      }
      await groupObservationsApi.associate(id, number);
      onChanged(await groupObservationsApi.getById(id));
      setCaravan("");
      caravanRef.current?.focus(); // listo para escanear el siguiente
    } catch (err) {
      setError(extractErrorMessage(err, "No se pudo agregar el animal"));
    } finally {
      setBusy(false);
    }
  };

  const dismissMissing = () => {
    setMissingCaravan(null);
    setCreatingAnimal(false);
    setCaravan("");
    caravanRef.current?.focus();
  };

  // Animal recién creado desde acá: se suma al grupo en el mismo paso.
  const handleAnimalCreated = async (animal: AnimalDto) => {
    setMissingCaravan(null);
    setCreatingAnimal(false);
    const ok = await run(async () => {
      await groupObservationsApi.associate(id, animal.caravanNumber);
      onChanged(await groupObservationsApi.getById(id));
    }, "El animal se creó, pero no se pudo agregar al grupo");
    if (ok) {
      setCaravan("");
      caravanRef.current?.focus();
    }
  };

  const handleRemoveAnimal = async (caravanNumber: number) => {
    await run(async () => {
      await groupObservationsApi.disassociate(id, caravanNumber);
      onChanged(await groupObservationsApi.getById(id));
    }, "No se pudo quitar el animal");
  };

  return (
    <li className="py-3">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-start justify-between gap-3 text-left"
      >
        <div className="min-w-0">
          <p className="font-medium">{item.title}</p>
          <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
            {item.animales.length} {item.animales.length === 1 ? "animal" : "animales"}
            {item.date && ` · ${item.date}`}
          </p>
        </div>
        <span className="text-[var(--color-text-muted)]">{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div className="mt-3 space-y-4">
          {editing ? (
            <form onSubmit={handleSave}>
              <Field label="Título">
                <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} />
              </Field>
              <Field label="Descripción">
                <textarea
                  className={inputClass}
                  rows={2}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                />
              </Field>
              <div className="flex gap-3">
                <Button type="submit" className="flex-1" disabled={busy || !title.trim()}>
                  {busy ? "Guardando…" : "Guardar"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={busy}
                  onClick={() => {
                    setEditing(false);
                    setTitle(item.title);
                    setDescripcion(item.descripcion ?? "");
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          ) : (
            <>
              <p className="text-sm">
                {item.descripcion || (
                  <span className="text-[var(--color-text-muted)]">Sin descripción.</span>
                )}
              </p>
              <AuditInfo entity={item} />
              <div className="flex items-center gap-3">
                <Button
                  variant="secondary"
                  className="!py-1.5 !px-3 text-sm"
                  onClick={() => setEditing(true)}
                  disabled={!canEdit || busy}
                  title={!canEdit ? "No tenés permiso para esta acción" : undefined}
                >
                  Editar
                </Button>
                <DeleteButton
                  label="Eliminar observación"
                  onConfirm={handleDelete}
                  disabled={!canDelete || busy}
                />
              </div>
            </>
          )}

          <div>
            <p className="text-sm font-medium mb-2">Animales</p>

            {/* Con el lector XRS2 en modo HID alcanza con escanear: tipea el número y manda Enter. */}
            <div className="flex gap-2 mb-3">
              <input
                ref={caravanRef}
                className={`${inputClass} font-mono`}
                value={caravan}
                onChange={(e) => setCaravan(e.target.value.replace(/[^0-9]/g, ""))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddAnimal();
                  }
                }}
                inputMode="numeric"
                autoComplete="off"
                placeholder="N° de caravana (escaneá o escribí)"
                disabled={!canManage || busy}
              />
              <Button
                type="button"
                variant="secondary"
                onClick={handleAddAnimal}
                disabled={!caravan || busy || !canManage}
              >
                Agregar
              </Button>
            </div>

            {missingCaravan && (
              <div className="mb-3">
                {creatingAnimal ? (
                  <CreateAnimalForm
                    caravanNumber={missingCaravan}
                    onCreated={handleAnimalCreated}
                    onCancel={dismissMissing}
                  />
                ) : (
                  <AnimalNotFoundPrompt
                    caravan={missingCaravan}
                    onCreate={() => setCreatingAnimal(true)}
                    onDismiss={dismissMissing}
                  />
                )}
              </div>
            )}

            {item.animales.length === 0 ? (
              <p className="text-sm text-[var(--color-text-muted)]">Todavía no tiene animales asociados.</p>
            ) : (
              <ul className="space-y-2">
                {item.animales.map((a) => (
                  <li
                    key={a.idAnimal}
                    className="flex items-center justify-between gap-2 bg-[var(--color-surface-2)] rounded-lg px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono">{a.caravanNumber}</span>
                      <StateBadge state={a.state} />
                    </div>
                    <DeleteButton
                      label="Quitar"
                      confirmLabel="Sí, quitar"
                      onConfirm={() => handleRemoveAnimal(a.caravanNumber)}
                      disabled={!canManage || busy}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {error && <Banner kind="error">{error}</Banner>}
        </div>
      )}
    </li>
  );
}
