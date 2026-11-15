import { THEME_STORAGE_KEY } from "./theme-constants";

/**
 * Aplica el tema antes del primer pintado para evitar el parpadeo claro→oscuro.
 * Va dentro de <head> en el layout raíz.
 */
const script = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
