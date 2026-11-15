"use client";

import dynamic from "next/dynamic";
import { useIsDark } from "@/components/theme/theme";

/**
 * Fondo animado para encabezados (Three.js) con una paleta para cada tema. La escena
 * se carga solo en el cliente y de forma diferida; mientras tanto (o sin
 * WebGL) se ven los degradados CSS. Al cambiar de tema se vuelve a montar con
 * la paleta correspondiente.
 */
const TechScene = dynamic(() => import("./tech-scene").then((module) => module.TechScene), { ssr: false });

export function TechBackground() {
  const isDark = useIsDark();

  return (
    <div aria-hidden="true" className="absolute inset-0">
      {/* Modo claro */}
      <div className="absolute inset-0 dark:hidden">
        <div className="absolute inset-0 bg-[radial-gradient(55%_65%_at_75%_45%,rgb(54_169_225/0.14),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(45%_55%_at_5%_90%,rgb(124_58_237/0.08),transparent_70%)]" />
      </div>
      {/* Modo oscuro */}
      <div className="absolute inset-0 hidden bg-[#060a1f] dark:block">
        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_8%_85%,rgb(124_58_237/0.28),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(45%_60%_at_75%_40%,rgb(37_99_235/0.22),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(30%_40%_at_100%_100%,rgb(79_216_240/0.18),transparent_70%)]" />
      </div>

      <TechScene key={isDark ? "dark" : "light"} theme={isDark ? "dark" : "light"} />

      {/* Velo para asegurar el contraste del texto (sobre todo en pantallas angostas) */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/75 via-background/30 to-transparent lg:bg-gradient-to-r lg:from-background/85 lg:via-background/20 lg:to-transparent dark:from-[#060a1f]/70 lg:dark:from-[#060a1f]/80" />
    </div>
  );
}
