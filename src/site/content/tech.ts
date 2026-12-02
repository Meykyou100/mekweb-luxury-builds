/**
 * Technologies shown in the home page "Technologies" section. Edit freely: add, remove or move
 * entries between groups. Logos come from Simple Icons (CC0 icon data; each logo
 * remains its owner's trademark). Java is not in Simple Icons, so it uses the
 * OpenJDK logo.
 */
import {
  siCss,
  siDocker,
  siFigma,
  siFirebase,
  siGit,
  siGsap,
  siHtml5,
  siJavascript,
  siLaravel,
  siMongodb,
  siMysql,
  siN8n,
  siNextdotjs,
  siNodedotjs,
  siOpenjdk,
  siPhp,
  siPostgresql,
  siPython,
  siReact,
  siShopify,
  siSpringboot,
  siStripe,
  siSupabase,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siVite,
  siWoocommerce,
  siWordpress,
} from "simple-icons";

export type Tech = { name: string; path: string; hex: string };

const t = (icon: { title: string; path: string; hex: string }, name = icon.title): Tech => ({ name, path: icon.path, hex: `#${icon.hex}` });

/** Technologies grouped by role. Each group shows as one card in the home "Technologies" section. */
export const techGroups: { title: string; text: string; items: Tech[] }[] = [
  {
    title: "Interfaces & front-end",
    text: "Des sites rapides, accessibles et faciles à faire évoluer.",
    items: [t(siReact), t(siNextdotjs), t(siTypescript), t(siJavascript), t(siHtml5, "HTML5"), t(siCss, "CSS"), t(siTailwindcss)],
  },
  {
    title: "Design, motion & 3D",
    text: "Maquettes, animations et expériences 3D sur mesure.",
    items: [t(siFigma), t(siGsap, "GSAP"), t(siThreedotjs)],
  },
  {
    title: "Back-end & API",
    text: "La logique métier, les API et les espaces sécurisés.",
    items: [t(siNodedotjs), t(siOpenjdk, "Java"), t(siSpringboot), t(siPhp, "PHP"), t(siLaravel), t(siPython)],
  },
  {
    title: "Données & cloud",
    text: "Bases de données fiables, authentification et stockage.",
    items: [t(siPostgresql), t(siMysql, "MySQL"), t(siMongodb), t(siSupabase), t(siFirebase)],
  },
  {
    title: "E-commerce & CMS",
    text: "Boutiques en ligne, paiements et contenus modifiables.",
    items: [t(siWordpress), t(siShopify), t(siWoocommerce), t(siStripe)],
  },
  {
    title: "Outils & automatisation",
    text: "Déploiement, versionnage et workflows automatisés.",
    items: [t(siGit), t(siDocker), t(siVite), t(siN8n, "n8n")],
  },
];
