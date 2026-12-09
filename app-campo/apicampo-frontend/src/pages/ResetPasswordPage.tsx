import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../api/auth";
import { extractErrorMessage } from "../api/client";
import { AuthShell } from "../components/AuthShell";
import { PasswordInput } from "../components/PasswordInput";
import { Button, Field, Banner } from "../components/ui";

const MIN_LENGTH = 8;
const linkClass = "underline text-[var(--color-text)]";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // El token se lee una vez y se guarda en el estado, porque enseguida se
  // saca de la URL (para que no quede en el historial del navegador).
  const [token] = useState(() => searchParams.get("token"));
  const cleaned = useRef(false);
  useEffect(() => {
    if (cleaned.current) return;
    cleaned.current = true;
    navigate("/reset-password", { replace: true });
  }, [navigate]);

  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);

    if (newPassword.length < MIN_LENGTH) {
      setError(`La contraseña debe tener al menos ${MIN_LENGTH} caracteres.`);
      return;
    }
    if (newPassword !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setSubmitting(true);
    try {
      await authApi.resetPassword(token, newPassword);
      navigate("/login", {
        replace: true,
        state: { notice: "Contraseña actualizada. Iniciá sesión con la nueva." },
      });
    } catch (err) {
      // 400: link inválido o vencido, o contraseña de menos de 8 caracteres.
      setError(extractErrorMessage(err, "No se pudo actualizar la contraseña"));
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <AuthShell title="Link inválido">
        <Banner kind="error">El link para recuperar la contraseña no es válido o venció.</Banner>
        <Button className="w-full mt-4" onClick={() => navigate("/forgot-password")}>
          Pedir un link nuevo
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Nueva contraseña" subtitle="Elegí una contraseña de al menos 8 caracteres">
      <form onSubmit={handleSubmit}>
        <Field label="Nueva contraseña">
          <PasswordInput
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            minLength={MIN_LENGTH}
            autoFocus
            required
          />
        </Field>
        <Field label="Repetí la contraseña">
          <PasswordInput
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            required
          />
        </Field>

        {error && (
          <div className="mb-4">
            <Banner kind="error">{error}</Banner>
            <p className="text-sm text-[var(--color-text-muted)] mt-2">
              Si el link venció,{" "}
              <Link to="/forgot-password" className={linkClass}>
                pedí uno nuevo
              </Link>
              .
            </p>
          </div>
        )}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Guardando…" : "Cambiar contraseña"}
        </Button>
      </form>
    </AuthShell>
  );
}
