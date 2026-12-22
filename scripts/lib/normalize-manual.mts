import type { PromptEntry, PromptLanguage } from '../../src/types/library.ts';
import { cleanText } from './text.mts';
import { SOURCE_IDS } from './paths.mts';

/**
 * Ajouts personnels (imports/ajouts/ajouts.json) : des prompts qui ne viennent d'aucune des deux sources importées.
 * Chaque champ est écrit tel que fourni ; rien n'est déduit ni inventé (pas d'auteur, pas de licence).
 */
export interface ManualEntry {
  /** Identifiant stable, toujours préfixé « carnet- » (ex. carnet-mosaique-galets). */
  id: string;
  title: string;
  prompt: string;
  description?: string;
  categories?: string[];
  tags?: string[];
  language?: PromptLanguage;
  requiresReference?: boolean;
  /** Date d'ajout (AAAA-MM-JJ). */
  addedAt: string;
}

export const MANUAL_LABEL = 'Ajout du Carnet';
export const MANUAL_ID = /^carnet-[a-z0-9][a-z0-9-]*$/;

export function normalizeManual(entries: readonly ManualEntry[]): { entry: PromptEntry }[] {
  const seen = new Set<string>();
  return entries.map((raw) => {
    if (!MANUAL_ID.test(raw.id)) throw new Error(`ajouts.json : identifiant invalide « ${raw.id} » (attendu : carnet-… en minuscules, chiffres et tirets).`);
    if (seen.has(raw.id)) throw new Error(`ajouts.json : identifiant en double « ${raw.id} ».`);
    seen.add(raw.id);
    const prompt = cleanText(raw.prompt);
    if (!prompt) throw new Error(`ajouts.json : « ${raw.id} » n'a pas de prompt.`);
    const description = cleanText(raw.description ?? '');
    const entry: PromptEntry = {
      id: raw.id,
      title: cleanText(raw.title) || raw.id,
      prompt,
      ...(description ? { description } : {}),
      status: 'to-confirm',
      categories: (raw.categories ?? []).map(cleanText).filter(Boolean),
      tags: (raw.tags ?? []).map(cleanText).filter(Boolean),
      ...(raw.language ? { language: raw.language } : {}),
      ...(raw.requiresReference !== undefined ? { requiresReference: raw.requiresReference } : {}),
      variants: [],
      source: { id: SOURCE_IDS.manual, label: MANUAL_LABEL, importedAt: `${raw.addedAt}T00:00:00.000Z` },
    };
    return { entry };
  });
}
