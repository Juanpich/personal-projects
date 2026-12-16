import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../api/auth";
import { extractErrorMessage } from "../api/client";
import { AuthShell } from "../components/AuthShell";
import { PasswordInput } from "../components/PasswordInput";
import { Button, Field, inputClass, Banner } from "../components/ui";

const linkClass = "underline text-[var(--color-text)]";

export function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await authApi.register(username.trim(), email.trim(), password);
      // 201: NO se loguea solo. Primero tiene que confirmar el email.
      setDone(true);
    } catch (err) {
      // 400 (email inválido / contraseña corta) y 409 (usuario o email ya
      // existen) traen el mensaje en el body.
      setError(extractErrorMessage(err, "No se pudo crear la cuenta"));
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <AuthShell title="Revisá tu email">
        <Banner kind="info">Revisá tu email para confirmar la cuenta.</Banner>
        <p className="text-sm text-center text-[var(--color-text-muted)] mt-4">
          ¿No te llegó?{" "}
          <Link to="/resend-verification" className={linkClass}>
            Reenviar el email
          </Link>
        </p>
        <p className="text-sm text-center text-[var(--color-text-muted)] mt-2">
          <Link to="/login" className={linkClass}>
            Ir al login
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Crear cuenta" subtitle="Te mandamos un email para confirmarla">
      <form onSubmit={handleSubmit}>
        <Field label="Usuario">
          <input
            className={inputClass}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            autoFocus
            required
          />
        </Field>
        <Field label="Email">
          <input
            type="email"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </Field>
        <Field label="Contraseña (mínimo 8 caracteres)">
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </Field>

        {error && (
          <div className="mb-4">
            <Banner kind="error">{error}</Banner>
          </div>
        )}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Creando cuenta…" : "Crear cuenta"}
        </Button>

        <p className="text-xs text-center text-[var(--color-text-muted)] mt-3">
          La cuenta se crea con permisos de solo lectura. Para permisos de escritura, pedile a un
          encargado que te los habilite.
        </p>
        <p className="text-sm text-center text-[var(--color-text-muted)] mt-4">
          ¿Ya tenés cuenta?{" "}
          <Link to="/login" className={linkClass}>
            Ingresá
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
