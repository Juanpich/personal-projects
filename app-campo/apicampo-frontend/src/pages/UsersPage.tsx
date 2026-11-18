import { useCallback, useEffect, useState, type FormEvent } from "react";
import { usersApi } from "../api/users";
import { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { ROLES, canManageUsers } from "../config/permissions";
import type { UserDto } from "../types";
import { Button, Card, Banner, Field, inputClass } from "../components/ui";

const roleLabel = (role: string) => ROLES.find((r) => r.value === role)?.label ?? role;

// Valor especial del selector: pasar a escribir el nombre a mano.
const OTHER = "__other__";

export function UsersPage() {
  const { roles } = useAuth();
  const allowed = canManageUsers(roles);

  const [users, setUsers] = useState<UserDto[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [selected, setSelected] = useState(""); // "" | username | OTHER
  const [manualName, setManualName] = useState("");
  const [role, setRole] = useState(ROLES[0].value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setUsersError(null);
    try {
      setUsers(await usersApi.getAll());
    } catch (err) {
      setUsersError(extractErrorMessage(err, "No se pudo cargar la lista de usuarios"));
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (allowed) loadUsers();
  }, [allowed, loadUsers]);

  if (!allowed) {
    return <Banner kind="info">Solo un encargado puede administrar usuarios.</Banner>;
  }

  // Si la lista no cargó o está vacía, se escribe a mano directamente.
  const manual = selected === OTHER || (!loadingUsers && users.length === 0);
  const name = (manual ? manualName : selected).trim();
  const selectedUser = users.find((u) => u.username === name);

  const handleSelect = (value: string) => {
    setSelected(value);
    // Al elegir un usuario, el selector de rol arranca en su rol actual.
    const match = users.find((u) => u.username === value);
    if (match && ROLES.some((r) => r.value === match.role)) setRole(match.role);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await usersApi.changeRole({ username: name, role });
      setSuccess(`Ahora ${name} tiene el rol ${roleLabel(role)}.`);
      setSelected("");
      setManualName("");
      await loadUsers();
    } catch (err) {
      setError(extractErrorMessage(err, "No se pudo cambiar el rol"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <h2 className="text-lg font-semibold mb-1">Cambiar rol de un usuario</h2>
      <p className="text-sm text-[var(--color-text-muted)] mb-4">
        El rol viaja dentro del token de sesión, así que el cambio se aplica cuando ese usuario
        vuelva a iniciar sesión.
      </p>

      {usersError && (
        <div className="mb-4">
          <Banner kind="error">
            {usersError}{" "}
            <button type="button" onClick={loadUsers} className="underline ml-1">
              reintentar
            </button>
          </Banner>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Field label="Usuario">
          <select
            className={inputClass}
            value={manual && users.length === 0 ? OTHER : selected}
            onChange={(e) => handleSelect(e.target.value)}
            disabled={loadingUsers}
          >
            <option value="">{loadingUsers ? "Cargando usuarios…" : "Elegí un usuario…"}</option>
            {users.map((u) => (
              <option key={u.idUser} value={u.username}>
                {u.username} · {roleLabel(u.role)}
              </option>
            ))}
            <option value={OTHER}>Otro (escribir el nombre)…</option>
          </select>
        </Field>

        {manual && (
          <Field label="Nombre de usuario">
            <input
              className={inputClass}
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              placeholder="Escribí el nombre exacto"
            />
            {!selectedUser && name && users.length > 0 && (
              <span className="block text-xs text-[var(--color-danger)] mt-1">
                No hay ningún usuario con ese nombre en la lista.
              </span>
            )}
          </Field>
        )}

        {selectedUser && (
          <p className="text-xs text-[var(--color-text-muted)] -mt-2 mb-4">
            Rol actual: {roleLabel(selectedUser.role)}
          </p>
        )}

        <Field label="Rol">
          <select className={inputClass} value={role} onChange={(e) => setRole(e.target.value)}>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </Field>

        {error && (
          <div className="mb-4">
            <Banner kind="error">{error}</Banner>
          </div>
        )}
        {success && (
          <div className="mb-4">
            <Banner kind="info">{success}</Banner>
          </div>
        )}

        <Button type="submit" className="w-full" disabled={saving || !name}>
          {saving ? "Guardando…" : "Cambiar rol"}
        </Button>
      </form>
    </Card>
  );
}
