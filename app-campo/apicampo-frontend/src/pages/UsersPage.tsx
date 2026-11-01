import { useCallback, useEffect, useState, type FormEvent } from "react";
import { usersApi } from "../api/users";
import { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { ROLES, canManageUsers } from "../config/permissions";
import type { UserDto } from "../types";
import { Button, Card, Banner, Field, inputClass } from "../components/ui";

const roleLabel = (role: string) => ROLES.find((r) => r.value === role)?.label ?? role;

export function UsersPage() {
  const { roles } = useAuth();
  const allowed = canManageUsers(roles);

  const [users, setUsers] = useState<UserDto[]>([]);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState(ROLES[0].value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setUsersError(null);
    try {
      setUsers(await usersApi.getAll());
    } catch (err) {
      // Si falla la lista, el campo sigue funcionando escribiendo a mano.
      setUsersError(extractErrorMessage(err, "No se pudo cargar la lista de usuarios"));
    }
  }, []);

  useEffect(() => {
    if (allowed) loadUsers();
  }, [allowed, loadUsers]);

  if (!allowed) {
    return <Banner kind="info">Solo un encargado puede administrar usuarios.</Banner>;
  }

  const name = username.trim();
  const selectedUser = users.find((u) => u.username === name);

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    // Al elegir un usuario existente, el selector de rol arranca en su rol actual.
    const match = users.find((u) => u.username === value.trim());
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
      setUsername("");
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

      <form onSubmit={handleSubmit}>
        <Field label="Usuario">
          {/* Un solo campo: se puede escribir o elegir de la lista de usuarios existentes. */}
          <input
            className={inputClass}
            list="users-list"
            value={username}
            onChange={(e) => handleUsernameChange(e.target.value)}
            placeholder="Escribí o elegí un usuario"
            autoComplete="off"
            autoCapitalize="none"
            required
          />
          <datalist id="users-list">
            {users.map((u) => (
              <option key={u.idUser} value={u.username} label={roleLabel(u.role)} />
            ))}
          </datalist>
          {selectedUser && (
            <span className="block text-xs text-[var(--color-text-muted)] mt-1">
              Rol actual: {roleLabel(selectedUser.role)}
            </span>
          )}
          {!selectedUser && name && users.length > 0 && (
            <span className="block text-xs text-[var(--color-danger)] mt-1">
              No hay ningún usuario con ese nombre en la lista.
            </span>
          )}
          {usersError && (
            <span className="block text-xs text-[var(--color-text-muted)] mt-1">{usersError}</span>
          )}
        </Field>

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
