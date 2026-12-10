import { useAuth } from "../context/AuthContext";
import { Button, Card } from "./ui";

interface Props {
  caravan: string;
  onCreate: () => void;
  onDismiss: () => void;
}

// Se usa en cualquier lugar donde se lee una caravana (búsqueda, observaciones
// grupales, ...) y el animal no existe: ofrece crearlo o no hacer nada.
export function AnimalNotFoundPrompt({ caravan, onCreate, onDismiss }: Props) {
  const { can } = useAuth();
  const canCreate = can("animal.create");

  return (
    <Card>
      <p className="mb-4">
        No existe ningún animal con la caravana <strong className="font-mono">{caravan}</strong>.
      </p>
      <div className="flex gap-3">
        <Button
          className="flex-1"
          onClick={onCreate}
          disabled={!canCreate}
          title={!canCreate ? "No tenés permiso para esta acción" : undefined}
        >
          Crear animal
        </Button>
        <Button variant="secondary" onClick={onDismiss}>
          No hacer nada
        </Button>
      </div>
      {!canCreate && (
        <p className="text-xs text-[var(--color-text-muted)] mt-3">No tenés permiso para crear animales.</p>
      )}
    </Card>
  );
}
