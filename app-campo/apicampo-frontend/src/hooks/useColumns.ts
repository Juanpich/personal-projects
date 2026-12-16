import { useEffect, useState } from "react";

// Cantidad de columnas de la grilla de animales según el ancho de pantalla.
// Tiene que coincidir con los breakpoints de Tailwind usados en la grilla:
// md (768px) = 2 columnas, lg (1024px) = 3 columnas, menos = 1.
function currentColumns(): number {
  if (window.matchMedia("(min-width: 1024px)").matches) return 3;
  if (window.matchMedia("(min-width: 768px)").matches) return 2;
  return 1;
}

export function useColumns(): number {
  const [columns, setColumns] = useState(currentColumns);

  useEffect(() => {
    const queries = [window.matchMedia("(min-width: 768px)"), window.matchMedia("(min-width: 1024px)")];
    const onChange = () => setColumns(currentColumns());
    queries.forEach((q) => q.addEventListener("change", onChange));
    return () => queries.forEach((q) => q.removeEventListener("change", onChange));
  }, []);

  return columns;
}
