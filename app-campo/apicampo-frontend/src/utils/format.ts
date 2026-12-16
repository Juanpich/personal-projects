// El backend manda LocalDateTime con microsegundos y sin zona horaria
// ("2026-12-08T20:23:51.991918"). Safari no acepta más de 3 decimales, así que
// se recortan antes de convertir.
export function formatDateTime(iso: string): string {
  const date = new Date(iso.replace(/(\.\d{3})\d+/, "$1"));
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString("es-AR");
}
