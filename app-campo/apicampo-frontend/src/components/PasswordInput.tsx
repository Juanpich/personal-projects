import { useState, type InputHTMLAttributes } from "react";
import { inputClass } from "./ui";

// Campo de contraseña con botón para mostrar u ocultar lo escrito.
// Acepta las mismas props que un <input> (menos type, que lo maneja el botón).
export function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [visible, setVisible] = useState(false);
  const label = visible ? "Ocultar contraseña" : "Mostrar contraseña";

  return (
    <span className="relative block">
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={`${inputClass} pr-11 ${props.className ?? ""}`}
      />
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-pressed={visible}
        // Evita que el input pierda el foco (y que el teclado del celular se cierre) al tocar el ojo.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-0 right-0 w-11 flex items-center justify-center
                   text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
      >
        {visible ? (
          // Ojo tachado: la contraseña se ve, el botón ofrece ocultarla
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24" />
            <path d="M1 1l22 22" />
          </svg>
        ) : (
          // Ojo: la contraseña está oculta, el botón ofrece mostrarla
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </span>
  );
}
