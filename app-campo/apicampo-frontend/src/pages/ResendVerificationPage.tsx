import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../api/auth";
import { extractErrorMessage } from "../api/client";
import { AuthShell } from "../components/AuthShell";
import { Button, Field, inputClass, Banner } from "../components/ui";

const linkClass = "underline text-[var(--color-text)]";

export function ResendVerificationPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await authApi.resendVerification(email.trim());
      setSent(true);
    } catch (err) {
      // El backend siempre responde 200; esto solo ocurre si no hay conexión.
      setError(extractErrorMessage(err, "No se pudo enviar el pedido"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Reenviar confirmación" subtitle="Te mandamos un nuevo link a tu email">
      {sent ? (
        <Banner kind="info">Si el email existe, te enviamos un nuevo link.</Banner>
      ) : (
        <form onSubmit={handleSubmit}>
          <Field label="Email">
            <input
              type="email"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
              required
            />
          </Field>

          {error && (
            <div className="mb-4">
              <Banner kind="error">{error}</Banner>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Enviando…" : "Reenviar email"}
          </Button>
        </form>
      )}

      <p className="text-sm text-center text-[var(--color-text-muted)] mt-4">
        <Link to="/login" className={linkClass}>
          Volver al login
        </Link>
      </p>
    </AuthShell>
  );
}
