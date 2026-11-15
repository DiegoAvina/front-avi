"use client";

import { useSyncExternalStore } from "react";

/**
 * Tema claro/oscuro sin dependencias: la clase `dark` en <html> es la fuente
 * de verdad. La preferencia explícita se guarda en localStorage; sin ella se
 * sigue la del sistema operativo.
 */

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

/** `true` cuando el sitio está en modo oscuro (siempre `false` en el servidor). */
export function useIsDark() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}
