import { useState, type FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthShell } from "../components/AuthShell";
import { PasswordInput } from "../components/PasswordInput";
import { Button, Field, inputClass, Banner } from "../components/ui";

const linkClass = "underline text-[var(--color-text)]";

export function LoginPage() {
  const { login, loading, error, emailNotVerified, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");

  const state = location.state as { from?: string; notice?: string } | null;
  const from = state?.from ?? "/";
  // Mensaje que dejan otras pantallas al redirigir acá (ej. "contraseña actualizada").
  const notice = state?.notice;

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await login(userName, password);
    if (ok) navigate(from, { replace: true });
  };

  return (
    <AuthShell title="Traza Campo" subtitle="Iniciá sesión para continuar">
      {sessionMessage && (
        <div className="mb-4">
          <Banner kind="info">
            {sessionMessage}{" "}
            <button onClick={clearSessionMessage} className="underline ml-1">
              cerrar
            </button>
          </Banner>
        </div>
      )}

      {notice && (
        <div className="mb-4">
          <Banner kind="info">{notice}</Banner>
        </div>
      )}

      <form onSubmit={handleLogin}>
        <Field label="Usuario">
          <input
            className={inputClass}
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            autoComplete="username"
            autoFocus
            required
          />
        </Field>
        <Field label="Contraseña">
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </Field>

        {error && (
          <div className="mb-4">
            <Banner kind="error">{error}</Banner>
          </div>
        )}

        {/* 403 en el login = email sin confirmar: se ofrece reenviar el link. */}
        {emailNotVerified && (
          <Button
            type="button"
            variant="secondary"
            className="w-full mb-3"
            onClick={() => navigate("/resend-verification")}
          >
            Reenviar email de confirmación
          </Button>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Ingresando…" : "Ingresar"}
        </Button>

        <p className="text-sm text-center text-[var(--color-text-muted)] mt-4">
          <Link to="/forgot-password" className={linkClass}>
            ¿Olvidaste tu contraseña?
          </Link>
        </p>
        <p className="text-sm text-center text-[var(--color-text-muted)] mt-2">
          ¿No tenés cuenta?{" "}
          <Link to="/register" className={linkClass}>
            Creá una
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
