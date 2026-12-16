import { useCallback, useEffect, useState } from "react";

export type Theme = "dark" | "light";

const STORAGE_KEY = "theme";
// Mismo color que --color-bg de cada tema: tiñe la barra del navegador en el celular.
const THEME_COLOR: Record<Theme, string> = { dark: "#1c1b18", light: "#f6f3ec" };

// index.html ya aplicó el tema guardado antes de que cargue React; acá solo
// lo leemos de vuelta para que el estado arranque igual.
function readTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // sin storage (modo privado): el tema vale solo para esta sesión
    }
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);

  return { theme, toggle };
}
