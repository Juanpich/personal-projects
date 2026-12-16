import type { ReactNode } from "react";
import { Card } from "./ui";

// Contenedor de las pantallas públicas (login, registro, confirmar email,
// recuperar contraseña): tarjeta centrada con título y subtítulo.
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-1">{title}</h1>
        {subtitle && <p className="text-[var(--color-text-muted)] text-sm mb-6">{subtitle}</p>}
        {!subtitle && <div className="mb-6" />}
        {children}
      </Card>
    </div>
  );
}
