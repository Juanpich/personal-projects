import { useAuth } from "../context/AuthContext";
import type { AuditFields } from "../types";
import { formatDateTime } from "../utils/format";

// Quién creó el registro y quién/cuándo lo modificó por última vez.
// Solo lo ven los roles con la acción "audit.view" (ver config/permissions.ts);
// para el resto no se renderiza nada. Es de solo lectura: los campos los
// completa el backend.
export function AuditInfo({ entity, className = "" }: { entity: AuditFields; className?: string }) {
  const { can } = useAuth();
  if (!can("audit.view")) return null;

  const { createdBy, lastModifiedBy, lastModifiedAt } = entity;
  if (!createdBy && !lastModifiedBy && !lastModifiedAt) return null;

  return (
    <p className={`text-xs text-[var(--color-text-muted)] ${className}`}>
      {createdBy && <span className="block">Creado por {createdBy}</span>}
      {(lastModifiedAt || lastModifiedBy) && (
        <span className="block">
          Última modificación
          {lastModifiedAt && `: ${formatDateTime(lastModifiedAt)}`}
          {lastModifiedBy && ` · por ${lastModifiedBy}`}
        </span>
      )}
    </p>
  );
}
