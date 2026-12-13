import type { Lang } from '../i18n';
import type { Cat, Level } from './projects';
import type { Kind, Topic } from './resources';

export const LEARN_LABEL: Record<Lang, string> = { fr: 'Apprendre', en: 'Learn', de: 'Lernen', pt: 'Aprender', ar: 'تعلّم', sw: 'Jifunze', es: 'Aprender' };
export const PROJECTS_LABEL: Record<Lang, string> = { fr: 'Projets', en: 'Projects', de: 'Projekte', pt: 'Projetos', ar: 'مشاريع', sw: 'Miradi', es: 'Proyectos' };

type Two = { fr: string; en: string };
export const LEVEL: Record<Level, Two> = { 1: { fr: 'Débutant', en: 'Beginner' }, 2: { fr: 'Intermédiaire', en: 'Intermediate' }, 3: { fr: 'Avancé', en: 'Advanced' } };
export const KIND: Record<Kind, Two> = {
  docs: { fr: 'Documentation', en: 'Docs' }, tuto: { fr: 'Tutoriel', en: 'Tutorial' }, course: { fr: 'Cours', en: 'Course' }, video: { fr: 'Vidéo', en: 'Video' },
  github: { fr: 'GitHub', en: 'GitHub' }, community: { fr: 'Forum / communauté', en: 'Forum / community' }, chat: { fr: 'Discord / chat', en: 'Discord / chat' },
  projects: { fr: 'Galerie de projets', en: 'Project gallery' }, tool: { fr: 'Outil', en: 'Tool' },
};
export const TOPIC: Record<Topic, Two> = {
  basics: { fr: 'Bases de l\'électronique', en: 'Electronics basics' }, digital: { fr: 'Numérique et logique', en: 'Digital and logic' }, arduino: { fr: 'Arduino', en: 'Arduino' },
  micro: { fr: 'Pico / ESP32 / MicroPython', en: 'Pico / ESP32 / MicroPython' }, iot: { fr: 'Objets connectés', en: 'Connected devices' }, pcb: { fr: 'Circuit imprimé (PCB)', en: 'Printed circuit boards (PCB)' }, sim: { fr: 'Simulation', en: 'Simulation' },
};
export const CAT: Record<Cat, Two> = { basics: { fr: 'Fondamentaux', en: 'Fundamentals' }, arduino: { fr: 'Arduino', en: 'Arduino' }, micro: { fr: 'Pico / ESP32', en: 'Pico / ESP32' }, analog: { fr: 'Analogique et puissance', en: 'Analog and power' }, pcb: { fr: 'Conception de carte', en: 'Board design' } };
// Catégories de projets : fr/en dans CAT, les cinq autres langues ici (« Arduino » et « Pico / ESP32 » sont des noms propres).
const CAT_X: Record<'de' | 'pt' | 'ar' | 'sw' | 'es', Record<Cat, string>> = {
  de: { basics: 'Grundlagen', arduino: 'Arduino', micro: 'Pico / ESP32', analog: 'Analog und Leistung', pcb: 'Platinenentwurf' },
  pt: { basics: 'Fundamentos', arduino: 'Arduino', micro: 'Pico / ESP32', analog: 'Analógico e potência', pcb: 'Projeto de placa' },
  ar: { basics: 'الأساسيات', arduino: 'Arduino', micro: 'Pico / ESP32', analog: 'التماثلي والقدرة', pcb: 'تصميم الدارات' },
  sw: { basics: 'Misingi', arduino: 'Arduino', micro: 'Pico / ESP32', analog: 'Analogi na nguvu', pcb: 'Ubunifu wa bodi' },
  es: { basics: 'Fundamentos', arduino: 'Arduino', micro: 'Pico / ESP32', analog: 'Analógico y potencia', pcb: 'Diseño de placas' },
};
export const catName = (c: Cat, lang: Lang) => lang === 'fr' ? CAT[c].fr : lang === 'en' ? CAT[c].en : CAT_X[lang][c];
// Niveaux : fr/en dans LEVEL, les cinq autres langues ici.
const LEVEL_X: Record<'de' | 'pt' | 'ar' | 'sw' | 'es', Record<Level, string>> = {
  de: { 1: 'Einsteiger', 2: 'Fortgeschritten', 3: 'Experte' },
  pt: { 1: 'Iniciante', 2: 'Intermédio', 3: 'Avançado' },
  ar: { 1: 'مبتدئ', 2: 'متوسط', 3: 'متقدم' },
  sw: { 1: 'Anayeanza', 2: 'Kati', 3: 'Juu' },
  es: { 1: 'Principiante', 2: 'Intermedio', 3: 'Avanzado' },
};
export const levelName = (n: Level, lang: Lang) => lang === 'fr' ? LEVEL[n].fr : lang === 'en' ? LEVEL[n].en : LEVEL_X[lang][n];
export const two = (m: Two, lang: Lang) => lang === 'fr' ? m.fr : m.en;
