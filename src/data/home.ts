import type { BusinessProblem, Capability, ProcessStage } from "@/types/content";

export const capabilities: Capability[] = [
  {
    id: "software",
    title: "Software & Development",
    description:
      "Construimos el software que tu operación necesita: sistemas a medida, plataformas web, apps móviles y comercio electrónico.",
    icon: "code",
    items: ["Software a medida", "Aplicaciones web empresariales", "Apps móviles", "E-commerce"],
    href: "/servicios/desarrollo-software",
  },
  {
    id: "automation-ai",
    title: "Automation & AI",
    description:
      "Eliminamos tareas repetitivas y conectamos tus sistemas para que la información fluya sola y las decisiones se tomen con datos.",
    icon: "workflow",
    items: ["Automatización de procesos", "Inteligencia artificial aplicada", "Integración de sistemas y APIs", "Digitalización"],
    href: "/soluciones/automatizacion",
  },
  {
    id: "infrastructure",
    title: "IT Infrastructure",
    description:
      "Diseñamos, protegemos y administramos la infraestructura que sostiene tu negocio, con soporte cuando lo necesitas.",
    icon: "server",
    items: ["Servidores y redes", "Ciberseguridad", "Nube y respaldos", "Soporte y mantenimiento"],
    href: "/servicios/infraestructura",
  },
];

export const problems: BusinessProblem[] = [
  {
    id: "manual",
    problem: "Procesos manuales",
    symptom: "Capturas repetidas, hojas de cálculo y correos para dar seguimiento a cada solicitud.",
    solution: "Automatizamos los flujos de trabajo para que las tareas avancen solas y con registro.",
    icon: "hand",
    href: "/soluciones/automatizacion",
  },
  {
    id: "scattered",
    problem: "Información dispersa",
    symptom: "Datos en archivos, equipos y sistemas distintos; nadie tiene la versión correcta.",
    solution: "Centralizamos la información en una plataforma única, segura y accesible.",
    icon: "file-stack",
    href: "/soluciones/digitalizacion",
  },
  {
    id: "control",
    problem: "Falta de control operativo",
    symptom: "Decisiones tomadas sin indicadores, con reportes que llegan tarde o incompletos.",
    solution: "Diseñamos tableros e indicadores en tiempo real para dirigir con datos.",
    icon: "eye-off",
    href: "/soluciones/inteligencia-empresarial",
  },
  {
    id: "disconnected",
    problem: "Sistemas desconectados",
    symptom: "ERP, ventas, facturación y almacén que no se comunican y obligan a recapturar.",
    solution: "Integramos tus sistemas mediante APIs para que compartan información automáticamente.",
    icon: "unplug",
    href: "/soluciones/integraciones",
  },
];

export const processStages: ProcessStage[] = [
  {
    step: 1,
    title: "Diagnóstico",
    description: "Entendemos tu operación, tus objetivos y las restricciones reales del negocio.",
    deliverable: "Mapa de procesos y prioridades",
    icon: "search",
  },
  {
    step: 2,
    title: "Diseño",
    description: "Definimos la solución, la arquitectura y la experiencia de quienes la usarán.",
    deliverable: "Propuesta funcional y prototipo",
    icon: "pen-tool",
  },
  {
    step: 3,
    title: "Desarrollo",
    description: "Construimos en iteraciones cortas, con entregas revisables y pruebas continuas.",
    deliverable: "Versiones funcionales incrementales",
    icon: "code",
  },
  {
    step: 4,
    title: "Implementación",
    description: "Ponemos la solución en marcha, migramos información y capacitamos a tu equipo.",
    deliverable: "Puesta en producción acompañada",
    icon: "rocket",
  },
  {
    step: 5,
    title: "Evolución",
    description: "Medimos resultados, damos soporte y mejoramos la solución conforme crece tu empresa.",
    deliverable: "Soporte y mejora continua",
    icon: "trending-up",
  },
];
