import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../api/auth";
import { extractErrorMessage } from "../api/client";
import { AuthShell } from "../components/AuthShell";
import { Button, Banner } from "../components/ui";

type Status = "loading" | "success" | "error";

const linkClass = "underline text-[var(--color-text)]";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");

  // El token es de un solo uso y React.StrictMode corre los efectos dos veces
  // en desarrollo: sin este guard la segunda llamada fallaría con "link
  // inválido" aunque la primera haya confirmado bien el email.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const token = searchParams.get("token");
    // Sacamos el token de la URL para que no quede en el historial.
    navigate("/verify-email", { replace: true });

    if (!token) {
      setStatus("error");
      setMessage("El link no es válido: falta el código de confirmación.");
      return;
    }

    authApi
      .verifyEmail(token)
      .then(() => setStatus("success"))
      .catch((err) => {
        setStatus("error");
        setMessage(extractErrorMessage(err, "El link es inválido o venció."));
      });
    // Se ejecuta una sola vez al cargar; los valores de arriba no cambian la intención.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (status === "loading") {
    return (
      <AuthShell title="Confirmando tu email">
        <p className="text-sm text-[var(--color-text-muted)] animate-pulse">Un momento…</p>
      </AuthShell>
    );
  }

  if (status === "success") {
    return (
      <AuthShell title="¡Email confirmado!">
        <Banner kind="info">Tu cuenta ya está activa. Ya podés iniciar sesión.</Banner>
        <Button className="w-full mt-4" onClick={() => navigate("/login")}>
          Ir al login
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="No pudimos confirmar tu email">
      <Banner kind="error">{message}</Banner>
      <Button className="w-full mt-4" onClick={() => navigate("/resend-verification")}>
        Reenviar email de confirmación
      </Button>
      <p className="text-sm text-center text-[var(--color-text-muted)] mt-4">
        <Link to="/login" className={linkClass}>
          Ir al login
        </Link>
      </p>
    </AuthShell>
  );
}
