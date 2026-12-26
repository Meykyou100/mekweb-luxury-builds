/**
 * Mohamed (MN Motors) thanked us with a WhatsApp voice message in darija and agreed to its publication.
 * The recording is cut only between words (reel/make_avis_site.py); the French is a faithful translation.
 * He gave no star rating, so none is shown: ratings come only from the reviews managed in /admin.
 */
export const voiceReview = {
  name: "Mohamed",
  company: "MN Motors",
  activity: "Concessionnaire de véhicules d’occasion, Belgique",
  url: "https://www.mynmotors.be/fr",
  domain: "mynmotors.be",
  logo: { light: "/clients/mn-motors.webp", dark: "/clients/mn-motors-dark.webp", width: 480, height: 220 },
  audio: "/clients/mohamed-mn-motors.m4a",
  seconds: 27.2,
  /** `at`: second at which he says it. `mark`: the words underlined in yellow. */
  phrases: [
    { at: 0, text: "Je voulais te remercier pour ce travail." },
    { at: 1.88, text: "Franchement, ", mark: "un travail superbe." },
    { at: 3.48, text: "Tu as respecté ", mark: "tous les délais," },
    { at: 4.82, text: "et tout ce que je voulais." },
    { at: 8.36, text: "Et tu es aussi très proactif." },
    { at: 9.88, text: "S’il y a un problème," },
    { at: 12.95, text: "ou une modification," },
    { at: 14.57, text: "tu la fais très vite, tout de suite." },
    { at: 16.79, text: "Vraiment, c’est incroyable." },
    { at: 18.82, text: "Même une fois le travail terminé," },
    { at: 21.38, text: "une fois payé, après le projet," },
    { at: 23.73, text: "s’il y a une modification, ", mark: "tu la fais." },
    { at: 25.67, text: "Donc je te remercie beaucoup." },
  ] as { at: number; text: string; mark?: string }[],
  /** Loudness of the voice, start to end, drawn as bars. */
  bars: [1, 0.7, 0.76, 0.74, 0.83, 0.76, 0.68, 0.48, 0.76, 0.8, 0.79, 0.75, 0.5, 0.69, 0.46, 0.37, 0.57, 0.76, 0.62, 0.4, 0.54, 0.77, 0.44, 0.67, 0.52, 0.45, 0.97, 0.4, 0.54, 0.81, 0.44, 0.65, 0.47, 0.93, 0.41, 0.52, 0.54, 0.67, 0.33, 0.95, 0.81, 0.56, 0.78, 0.68, 0.29, 0.58, 0.67, 0.59, 0.53, 0.55, 0.62, 0.61, 0.15, 0.77, 0.53, 0.69],
};
